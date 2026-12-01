-- =====================================================================
-- 0002_compra.sql
-- Función crear_pedido(): la ÚNICA forma de comprar.
--
-- Se puede ejecutar más de una vez sin romper nada (CREATE OR REPLACE).
-- Requiere 0001_cimientos.sql (tablas productos, pedidos y lineas_de_pedido).
--
-- Nota: la restricción UNIQUE (cliente_id, intento_id) de pedidos ya existe
-- en 0001 (pedidos_intento_unico_por_cliente), por eso no se vuelve a crear.
--
-- Qué garantiza la función, todo en una sola transacción:
--   1. Quien compra tiene sesión (auth.uid()).
--   2. Los precios salen de la tabla productos, nunca del navegador.
--   3. Las existencias se bloquean, se validan y se descuentan.
--   4. Un reintento con el mismo intento_id devuelve el mismo pedido.
--   5. Si algo falla, no queda nada a medias: se deshace todo.
--
-- Errores (mensaje exacto que traduce el código TypeScript):
--   no_autenticado
--   carrito_vacio
--   cantidad_invalida:<slug>
--   producto_no_encontrado:<slug>
--   existencias_insuficientes:<slug>
--
-- Formato de p_lineas (jsonb): [ { "slug": "trail-x1", "cantidad": 2 } ]
-- =====================================================================


-- ---------------------------------------------------------------------
-- Función crear_pedido(p_intento_id, p_lineas) → id del pedido
--
-- Por qué es SECURITY DEFINER: el cliente no puede escribir en pedidos,
-- lineas_de_pedido ni productos (0001 le quitó esos permisos). La función
-- escribe con los permisos de su dueño, pero solo después de comprobar
-- quién es el cliente y qué compra.
--
-- Por qué search_path vacío: evita que alguien cree un objeto con el mismo
-- nombre en otro esquema y engañe a la función. Por eso todo va con "public.".
--
-- Por qué FOR UPDATE: bloquea la fila del producto mientras se valida y se
-- descuenta, así dos compras simultáneas de la última unidad no pueden
-- vender de más. Los productos se recorren ordenados por slug para que dos
-- pedidos que comparten productos nunca se bloqueen entre sí (interbloqueo).
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.crear_pedido(p_intento_id uuid, p_lineas jsonb)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  -- Debe coincidir con CANTIDAD_MAXIMA_POR_LINEA de lib/dominio/constantes.ts.
  c_cantidad_maxima_por_linea  CONSTANT integer := 10;

  v_cliente_id  uuid := (SELECT auth.uid());
  v_pedido_id   uuid;
  v_total       integer := 0;
  v_linea       record;
  v_producto    record;
BEGIN
  -- 1. Solo compra quien tiene sesión.
  IF v_cliente_id IS NULL THEN
    RAISE EXCEPTION 'no_autenticado';
  END IF;

  -- Un intento sin identificador no se puede reintentar de forma segura.
  IF p_intento_id IS NULL THEN
    RAISE EXCEPTION 'carrito_vacio';
  END IF;

  -- 2. Intentos idénticos se atienden de uno en uno. Sin este candado, un doble
  -- clic podría pasar la búsqueda del paso 3 dos veces a la vez y la segunda
  -- chocaría con la restricción UNIQUE en lugar de devolver el pedido existente.
  -- El candado se suelta solo al terminar la transacción.
  PERFORM pg_advisory_xact_lock(hashtextextended(v_cliente_id::text || p_intento_id::text, 0));

  -- 3. Idempotencia: si este intento ya generó un pedido, se devuelve el mismo.
  SELECT id
  INTO v_pedido_id
  FROM public.pedidos
  WHERE cliente_id = v_cliente_id
    AND intento_id = p_intento_id;

  IF FOUND THEN
    RETURN v_pedido_id;
  END IF;

  -- 4. El carrito debe ser una lista con al menos una línea.
  IF p_lineas IS NULL
     OR jsonb_typeof(p_lineas) <> 'array'
     OR jsonb_array_length(p_lineas) = 0 THEN
    RAISE EXCEPTION 'carrito_vacio';
  END IF;

  -- 5. Se crea el pedido con total 0; el total real se calcula con los precios
  -- de la base y se escribe al final, cuando ya se conocen todas las líneas.
  INSERT INTO public.pedidos (cliente_id, intento_id, total_cop)
  VALUES (v_cliente_id, p_intento_id, 0)
  RETURNING id INTO v_pedido_id;

  -- 6. Se agrupa por slug (por si llega repetido) y se ordena para bloquear
  -- siempre en el mismo orden.
  FOR v_linea IN
    SELECT
      l.slug,
      SUM(l.cantidad)::integer AS cantidad
    FROM jsonb_to_recordset(p_lineas) AS l(slug text, cantidad integer)
    GROUP BY l.slug
    ORDER BY l.slug
  LOOP
    IF v_linea.cantidad IS NULL
       OR v_linea.cantidad < 1
       OR v_linea.cantidad > c_cantidad_maxima_por_linea THEN
      RAISE EXCEPTION 'cantidad_invalida:%', COALESCE(v_linea.slug, '');
    END IF;

    -- Solo se vende lo publicado. El precio y las existencias vienen de aquí.
    SELECT id, precio_cop, existencias
    INTO v_producto
    FROM public.productos
    WHERE slug = v_linea.slug
      AND esta_publicado
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'producto_no_encontrado:%', COALESCE(v_linea.slug, '');
    END IF;

    IF v_producto.existencias < v_linea.cantidad THEN
      RAISE EXCEPTION 'existencias_insuficientes:%', v_linea.slug;
    END IF;

    -- Se guarda el precio del momento: un cambio de precio posterior no
    -- altera pedidos antiguos.
    INSERT INTO public.lineas_de_pedido (pedido_id, producto_id, cantidad, precio_unitario_cop)
    VALUES (v_pedido_id, v_producto.id, v_linea.cantidad, v_producto.precio_cop);

    UPDATE public.productos
    SET existencias = existencias - v_linea.cantidad
    WHERE id = v_producto.id;

    v_total := v_total + v_producto.precio_cop * v_linea.cantidad;
  END LOOP;

  -- 7. Ahora sí se conoce el total real.
  UPDATE public.pedidos
  SET total_cop = v_total
  WHERE id = v_pedido_id;

  RETURN v_pedido_id;
END;
$$;

-- Solo las personas con sesión pueden comprar: los visitantes sin sesión
-- quedan fuera aunque llamen a la función directamente.
REVOKE ALL ON FUNCTION public.crear_pedido(uuid, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.crear_pedido(uuid, jsonb) TO authenticated;
