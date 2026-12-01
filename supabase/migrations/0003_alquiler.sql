-- =====================================================================
-- 0003_alquiler.sql
-- Funciones del alquiler: contar_unidades_libres() y crear_reserva().
--
-- Se puede ejecutar más de una vez sin romper nada (es idempotente):
-- usa CREATE OR REPLACE y vuelve a conceder los permisos cada vez.
--
-- Qué NO hace falta crear aquí: la tabla reservas, su restricción
-- UNIQUE (cliente_id, intento_id) y la restricción de exclusión que impide
-- solapamientos ya existen en 0001_cimientos.sql.
--
-- Regla de oro: el navegador solo PIDE una reserva (producto, inicio, tipo
-- de tarifa y cantidad de periodos). El fin, el total y la unidad asignada
-- los decide siempre esta función, nunca el cliente.
-- =====================================================================


-- ---------------------------------------------------------------------
-- contar_unidades_libres(): cuántas bicicletas de un producto están libres
-- en el rango [p_inicia_en, p_termina_en).
--
-- Una unidad está libre si su estado físico es 'disponible' y no tiene
-- ninguna reserva confirmada o activa que se solape con el rango.
--
-- Por qué es SECURITY DEFINER: el público no puede leer unidades_de_alquiler
-- ni reservas (RLS), pero sí debe poder consultar la disponibilidad antes de
-- crear una cuenta. La función devuelve solo un número, nunca el inventario
-- interno ni los datos de otras personas.
--
-- Por qué search_path vacío: evita que alguien cree un objeto con el mismo
-- nombre en otro esquema y engañe a la función. Por eso todo va con "public.".
--
-- Por qué se concede también a anon: ver la disponibilidad no compromete
-- nada, y así quien aún no inicia sesión puede comprobar su horario.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.contar_unidades_libres(
  p_producto_id  uuid,
  p_inicia_en    timestamptz,
  p_termina_en   timestamptz
)
RETURNS integer
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_unidades_libres integer;
BEGIN
  IF p_inicia_en IS NULL OR p_termina_en IS NULL OR p_termina_en <= p_inicia_en THEN
    RAISE EXCEPTION 'rango_invalido';
  END IF;

  SELECT count(*)
  INTO v_unidades_libres
  FROM public.unidades_de_alquiler u
  WHERE u.producto_id = p_producto_id
    AND u.estado = 'disponible'
    AND NOT EXISTS (
      SELECT 1
      FROM public.reservas r
      WHERE r.unidad_de_alquiler_id = u.id
        AND r.estado IN ('confirmada', 'activa')
        -- Rangos semiabiertos: una reserva puede empezar justo cuando
        -- termina la anterior sin contarse como solapamiento.
        AND tstzrange(r.inicia_en, r.termina_en, '[)')
            && tstzrange(p_inicia_en, p_termina_en, '[)')
    );

  RETURN v_unidades_libres;
END;
$$;

REVOKE ALL ON FUNCTION public.contar_unidades_libres(uuid, timestamptz, timestamptz) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.contar_unidades_libres(uuid, timestamptz, timestamptz) TO anon, authenticated;


-- ---------------------------------------------------------------------
-- crear_reserva(): reserva UNA bicicleta libre y devuelve el id de la reserva.
--
-- Pasos, siempre en este orden (todo ocurre en una sola transacción):
--   1. Exigir sesión: sin auth.uid() no se reserva.
--   2. Idempotencia: si ya existe una reserva de esta persona con el mismo
--      p_intento_id, se devuelve esa y no se crea otra (doble clic, reintento).
--   3. Validar la tarifa y la cantidad de periodos.
--   4. Verificar que el producto sea una bicicleta publicada y alquilable.
--   5. Calcular el fin y el total con las tarifas guardadas en la base.
--   6. Validar que el inicio no esté en el pasado.
--   7. Tomar con bloqueo una unidad libre.
--   8. Insertar la reserva.
--
-- Errores (mensaje exacto que traduce el código TypeScript):
--   sesion_requerida, rango_invalido, alquiler_no_ofrecido, sin_unidad_disponible.
--
-- Por qué es SECURITY DEFINER: los clientes no pueden escribir en reservas
-- (se les quitó INSERT en 0001); esta función es la única puerta de entrada
-- y por eso hace todas las validaciones ella misma.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.crear_reserva(
  p_intento_id             uuid,
  p_producto_id            uuid,
  p_inicia_en              timestamptz,
  p_tipo_de_tarifa         text,
  p_cantidad_de_periodos   integer
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  -- Límites del alquiler: los mismos de lib/dominio/constantes.ts
  -- (HORAS_MAXIMAS_DE_ALQUILER y DIAS_MAXIMOS_DE_ALQUILER).
  c_horas_maximas  CONSTANT integer := 12;
  c_dias_maximos   CONSTANT integer := 7;
  c_horas_por_dia  CONSTANT integer := 24;

  v_cliente_id         uuid := auth.uid();
  v_reserva_id         uuid;
  v_tarifa_por_hora    integer;
  v_tarifa_por_dia     integer;
  v_tarifa_por_periodo integer;
  v_horas_de_duracion  integer;
  v_termina_en         timestamptz;
  v_total              integer;
  v_unidad_id          uuid;
BEGIN
  -- 1. Sin sesión no hay reserva.
  IF v_cliente_id IS NULL THEN
    RAISE EXCEPTION 'sesion_requerida';
  END IF;

  -- Un intento sin identificador no se puede reintentar de forma segura.
  IF p_intento_id IS NULL THEN
    RAISE EXCEPTION 'rango_invalido';
  END IF;

  -- 2. Intentos idénticos se atienden de uno en uno (igual que en crear_pedido).
  -- Sin este candado, un doble clic con una sola unidad libre haría que el
  -- segundo intento viera la unidad ocupada por el primero y devolviera
  -- "sin unidad" aunque la reserva sí se creó. El candado se suelta solo al
  -- terminar la transacción.
  PERFORM pg_advisory_xact_lock(hashtextextended(v_cliente_id::text || p_intento_id::text, 0));

  -- Reintento del mismo intento: devolver la reserva que ya existe.
  SELECT r.id
  INTO v_reserva_id
  FROM public.reservas r
  WHERE r.cliente_id = v_cliente_id
    AND r.intento_id = p_intento_id;

  IF FOUND THEN
    RETURN v_reserva_id;
  END IF;

  -- 3. Validar tarifa y cantidad de periodos.
  IF p_tipo_de_tarifa IS NULL
     OR p_tipo_de_tarifa NOT IN ('hora', 'dia')
     OR p_cantidad_de_periodos IS NULL
     OR p_cantidad_de_periodos < 1
     OR (p_tipo_de_tarifa = 'hora' AND p_cantidad_de_periodos > c_horas_maximas)
     OR (p_tipo_de_tarifa = 'dia' AND p_cantidad_de_periodos > c_dias_maximos)
     OR p_inicia_en IS NULL THEN
    RAISE EXCEPTION 'rango_invalido';
  END IF;

  -- 4. El producto debe ser una bicicleta publicada con las dos tarifas.
  -- Se comprueba aquí porque la función salta RLS (SECURITY DEFINER).
  SELECT p.precio_alquiler_por_hora_cop, p.precio_alquiler_por_dia_cop
  INTO v_tarifa_por_hora, v_tarifa_por_dia
  FROM public.productos p
  WHERE p.id = p_producto_id
    AND p.tipo = 'bicicleta'
    AND p.esta_publicado
    AND p.precio_alquiler_por_hora_cop IS NOT NULL
    AND p.precio_alquiler_por_dia_cop IS NOT NULL;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'alquiler_no_ofrecido';
  END IF;

  -- 5. Fin y total calculados en el servidor. El día se cuenta como 24 horas
  -- exactas para que el resultado no dependa de la zona horaria de la sesión.
  IF p_tipo_de_tarifa = 'hora' THEN
    v_tarifa_por_periodo := v_tarifa_por_hora;
    v_horas_de_duracion  := p_cantidad_de_periodos;
  ELSE
    v_tarifa_por_periodo := v_tarifa_por_dia;
    v_horas_de_duracion  := p_cantidad_de_periodos * c_horas_por_dia;
  END IF;

  v_termina_en := p_inicia_en + make_interval(hours => v_horas_de_duracion);
  v_total      := v_tarifa_por_periodo * p_cantidad_de_periodos;

  -- 6. No se puede reservar en el pasado.
  IF p_inicia_en < now() THEN
    RAISE EXCEPTION 'rango_invalido';
  END IF;

  -- 7. Reservar la misma bicicleta se atiende de una persona a la vez: el
  -- candado es por producto y se suelta solo al terminar la transacción. Así,
  -- quien llega segundo ve las reservas del primero ya confirmadas y elige otra
  -- unidad libre, en vez de recibir un "sin unidad" falso. (Antes se usaba
  -- SKIP LOCKED, que saltaba unidades que sí estaban libres en otro horario.)
  PERFORM pg_advisory_xact_lock(hashtextextended(p_producto_id::text, 0));

  -- Tomar una unidad libre; FOR UPDATE evita que un administrador la pase a
  -- mantenimiento justo mientras se reserva.
  SELECT u.id
  INTO v_unidad_id
  FROM public.unidades_de_alquiler u
  WHERE u.producto_id = p_producto_id
    AND u.estado = 'disponible'
    AND NOT EXISTS (
      SELECT 1
      FROM public.reservas r
      WHERE r.unidad_de_alquiler_id = u.id
        AND r.estado IN ('confirmada', 'activa')
        AND tstzrange(r.inicia_en, r.termina_en, '[)')
            && tstzrange(p_inicia_en, v_termina_en, '[)')
    )
  ORDER BY u.etiqueta
  LIMIT 1
  FOR UPDATE OF u;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'sin_unidad_disponible';
  END IF;

  -- 8. Insertar. La restricción de exclusión de 0001 es la red de seguridad
  -- final: si aun así otra reserva se coló en el mismo rango, la base la
  -- rechaza y lo traducimos al mismo error. El candado del intento (paso 2)
  -- ya evita los reintentos simultáneos; la restricción UNIQUE queda como red.
  BEGIN
    INSERT INTO public.reservas (
      cliente_id, unidad_de_alquiler_id, inicia_en, termina_en,
      tipo_de_tarifa, total_cop, intento_id
    )
    VALUES (
      v_cliente_id, v_unidad_id, p_inicia_en, v_termina_en,
      p_tipo_de_tarifa, v_total, p_intento_id
    )
    RETURNING id INTO v_reserva_id;
  EXCEPTION
    WHEN exclusion_violation THEN
      RAISE EXCEPTION 'sin_unidad_disponible';
    WHEN unique_violation THEN
      SELECT r.id
      INTO v_reserva_id
      FROM public.reservas r
      WHERE r.cliente_id = v_cliente_id
        AND r.intento_id = p_intento_id;
  END;

  RETURN v_reserva_id;
END;
$$;

-- Solo personas con sesión pueden reservar.
REVOKE ALL ON FUNCTION public.crear_reserva(uuid, uuid, timestamptz, text, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.crear_reserva(uuid, uuid, timestamptz, text, integer) TO authenticated;
