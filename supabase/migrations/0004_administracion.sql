-- =====================================================================
-- 0004_administracion.sql
-- Funciones que usa el panel de administración: entregar y recibir
-- bicicletas, cambiar el estado físico de una unidad, editar existencias,
-- publicar o despublicar un producto y calcular los indicadores del panel.
--
-- Se puede ejecutar más de una vez sin romper nada (es idempotente):
-- todas las funciones usan CREATE OR REPLACE.
--
-- Reglas comunes a todas las funciones de este archivo:
--   - Son SECURITY DEFINER: escriben en tablas donde los usuarios no tienen
--     permiso de escritura (0001 se lo quitó a propósito). Por eso la PRIMERA
--     instrucción de cada una comprueba es_administrador() y, si no lo es,
--     rechaza con el error 'sin_permiso'.
--   - Fijan search_path = '' para que nadie pueda engañarlas creando un objeto
--     con el mismo nombre en otro esquema. Por eso todo va con "public.".
--   - Solo las puede ejecutar un usuario con sesión (authenticated). Un
--     visitante sin sesión ni siquiera puede llamarlas.
--   - Los errores son mensajes cortos en español que la aplicación traduce a
--     texto para la persona en un solo lugar (lib/dominio/erroresDeAdmin.ts).
-- =====================================================================


-- ---------------------------------------------------------------------
-- admin_cambiar_estado_de_reserva
-- Entrega (confirmada -> activa) y recepción (activa -> completada) de una
-- bicicleta alquilada. Cualquier otro salto se rechaza: no se puede recibir
-- algo que nunca se entregó ni reactivar una reserva ya completada.
--
-- FOR UPDATE bloquea la fila mientras se decide, así dos administradores que
-- pulsan "Entregar" a la vez no pueden aplicar la misma transición dos veces.
-- Cuando la reserva pasa a 'completada' deja de ocupar la unidad (la
-- restricción anti-solapamiento solo cuenta confirmada y activa), y la
-- unidad queda libre para el siguiente turno.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_cambiar_estado_de_reserva(
  p_reserva_id    uuid,
  p_nuevo_estado  text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_estado_actual  text;
BEGIN
  IF NOT public.es_administrador() THEN
    RAISE EXCEPTION 'sin_permiso';
  END IF;

  SELECT r.estado
  INTO v_estado_actual
  FROM public.reservas r
  WHERE r.id = p_reserva_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'reserva_no_encontrada';
  END IF;

  IF NOT (
    (v_estado_actual = 'confirmada' AND p_nuevo_estado = 'activa')
    OR (v_estado_actual = 'activa' AND p_nuevo_estado = 'completada')
  ) THEN
    RAISE EXCEPTION 'transicion_no_permitida';
  END IF;

  UPDATE public.reservas
  SET estado = p_nuevo_estado
  WHERE id = p_reserva_id;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_cambiar_estado_de_reserva(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_cambiar_estado_de_reserva(uuid, text) TO authenticated;


-- ---------------------------------------------------------------------
-- admin_cambiar_estado_de_unidad
-- Cambia el estado FÍSICO de una bicicleta de alquiler (disponible o en
-- mantenimiento). No toca las reservas: que la bici esté en el taller y que
-- esté reservada son dos hechos distintos y viven en tablas distintas.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_cambiar_estado_de_unidad(
  p_unidad_id     uuid,
  p_nuevo_estado  text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT public.es_administrador() THEN
    RAISE EXCEPTION 'sin_permiso';
  END IF;

  IF p_nuevo_estado NOT IN ('disponible', 'en_mantenimiento') THEN
    RAISE EXCEPTION 'estado_invalido';
  END IF;

  UPDATE public.unidades_de_alquiler
  SET estado = p_nuevo_estado
  WHERE id = p_unidad_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'unidad_no_encontrada';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_cambiar_estado_de_unidad(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_cambiar_estado_de_unidad(uuid, text) TO authenticated;


-- ---------------------------------------------------------------------
-- admin_cambiar_existencias
-- Fija la cantidad de unidades disponibles para VENDER de un producto.
-- Se valida aquí (además de la restricción CHECK de la tabla) para devolver
-- un mensaje claro en lugar de un error genérico de la base.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_cambiar_existencias(
  p_producto_id         uuid,
  p_nuevas_existencias  integer
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT public.es_administrador() THEN
    RAISE EXCEPTION 'sin_permiso';
  END IF;

  IF p_nuevas_existencias IS NULL OR p_nuevas_existencias < 0 THEN
    RAISE EXCEPTION 'existencias_invalidas';
  END IF;

  UPDATE public.productos
  SET existencias = p_nuevas_existencias
  WHERE id = p_producto_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'producto_no_encontrado';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_cambiar_existencias(uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_cambiar_existencias(uuid, integer) TO authenticated;


-- ---------------------------------------------------------------------
-- admin_cambiar_publicacion
-- Publica un producto en el catálogo o lo oculta sin borrarlo. Ocultarlo no
-- afecta a los pedidos y reservas que ya lo incluyen.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_cambiar_publicacion(
  p_producto_id     uuid,
  p_esta_publicado  boolean
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT public.es_administrador() THEN
    RAISE EXCEPTION 'sin_permiso';
  END IF;

  IF p_esta_publicado IS NULL THEN
    RAISE EXCEPTION 'publicacion_invalida';
  END IF;

  UPDATE public.productos
  SET esta_publicado = p_esta_publicado
  WHERE id = p_producto_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'producto_no_encontrado';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_cambiar_publicacion(uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_cambiar_publicacion(uuid, boolean) TO authenticated;


-- ---------------------------------------------------------------------
-- admin_obtener_indicadores
-- Calcula de una sola vez los números del panel. Solo cuenta registros
-- confirmados: un pedido cancelado no es una venta y una reserva cancelada
-- no es un alquiler. Por eso las cifras cambian al registrarse una venta
-- (pedido 'confirmado') o al completarse una reserva (pasa de 'activa' a
-- 'completada').
--
-- "El mes" empieza a las 00:00 del día 1 en hora de Bogotá, no en la hora del
-- servidor (UTC): una venta hecha a las 11 p. m. del último día del mes debe
-- contar en ese mes.
--
-- Las reservas completadas del mes se ubican por su fecha de inicio porque la
-- tabla no guarda cuándo se recibió la bicicleta.
--
-- Se hace con una función y no con consultas sueltas desde la aplicación
-- para sumar en la base (sin traer todos los pedidos al servidor web) y para
-- que el control de acceso sea explícito: solo el administrador la ejecuta.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_obtener_indicadores()
RETURNS TABLE (
  ventas_del_mes_cop                  bigint,
  pedidos_del_mes                     integer,
  reservas_por_entregar               integer,
  reservas_activas                    integer,
  reservas_completadas_del_mes        integer,
  ingresos_por_alquiler_del_mes_cop   bigint,
  unidades_en_mantenimiento           integer
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_inicio_del_mes  timestamptz;
BEGIN
  IF NOT public.es_administrador() THEN
    RAISE EXCEPTION 'sin_permiso';
  END IF;

  v_inicio_del_mes := date_trunc('month', now() AT TIME ZONE 'America/Bogota')
                      AT TIME ZONE 'America/Bogota';

  RETURN QUERY
  SELECT
    (SELECT COALESCE(SUM(p.total_cop), 0)::bigint
       FROM public.pedidos p
       WHERE p.estado = 'confirmado'
         AND p.creado_en >= v_inicio_del_mes),
    (SELECT COUNT(*)::integer
       FROM public.pedidos p
       WHERE p.estado = 'confirmado'
         AND p.creado_en >= v_inicio_del_mes),
    (SELECT COUNT(*)::integer
       FROM public.reservas r
       WHERE r.estado = 'confirmada'),
    (SELECT COUNT(*)::integer
       FROM public.reservas r
       WHERE r.estado = 'activa'),
    (SELECT COUNT(*)::integer
       FROM public.reservas r
       WHERE r.estado = 'completada'
         AND r.inicia_en >= v_inicio_del_mes),
    (SELECT COALESCE(SUM(r.total_cop), 0)::bigint
       FROM public.reservas r
       WHERE r.estado = 'completada'
         AND r.inicia_en >= v_inicio_del_mes),
    (SELECT COUNT(*)::integer
       FROM public.unidades_de_alquiler u
       WHERE u.estado = 'en_mantenimiento');
END;
$$;

REVOKE ALL ON FUNCTION public.admin_obtener_indicadores() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_obtener_indicadores() TO authenticated;
