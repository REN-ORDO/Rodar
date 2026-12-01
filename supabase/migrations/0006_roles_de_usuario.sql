-- =====================================================================
-- 0006_roles_de_usuario.sql
-- Funciones para que un administrador vea a los usuarios y le dé o le quite
-- el rol de administrador a otras personas.
--
-- Se puede ejecutar más de una vez sin romper nada (es idempotente):
-- todas las funciones usan CREATE OR REPLACE.
--
-- Reglas comunes (las mismas de 0004_administracion.sql):
--   - Son SECURITY DEFINER: leen auth.users y escriben perfiles.rol, algo que
--     los usuarios no pueden hacer (0001 les dejó editar solo nombre_completo).
--     Por eso NO se agrega ningún permiso de UPDATE sobre perfiles.rol: el rol
--     se sigue cambiando únicamente con esta función.
--   - La PRIMERA instrucción de cada función comprueba es_administrador() y, si
--     no lo es, rechaza con 'sin_permiso' (el mismo código de 0004, que la
--     aplicación ya traduce).
--   - Fijan search_path = '' y por eso todo va con esquema ("public.", "auth.").
--   - Solo las ejecuta un usuario con sesión (authenticated).
--   - Los errores son códigos cortos que la aplicación traduce a texto en un
--     solo lugar (lib/dominio/erroresDeAdmin.ts).
-- =====================================================================


-- ---------------------------------------------------------------------
-- admin_listar_usuarios
-- Entrega cada usuario con su nombre, correo y rol. El correo vive en
-- auth.users, que ningún cliente puede leer: por eso se entrega con una función
-- y solo al administrador.
-- Las columnas van con alias de tabla (p., u.) porque los nombres de la tabla
-- que devuelve la función (id, rol...) chocarían con las columnas reales.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_listar_usuarios()
RETURNS TABLE (
  id               uuid,
  nombre_completo  text,
  correo           text,
  rol              text,
  creado_en        timestamptz
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT public.es_administrador() THEN
    RAISE EXCEPTION 'sin_permiso';
  END IF;

  RETURN QUERY
  SELECT
    p.id,
    p.nombre_completo,
    u.email::text,
    p.rol,
    p.creado_en
  FROM public.perfiles p
  JOIN auth.users u ON u.id = p.id
  ORDER BY p.creado_en DESC;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_listar_usuarios() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_listar_usuarios() TO authenticated;


-- ---------------------------------------------------------------------
-- admin_cambiar_rol
-- Da o quita el rol de administrador. Dos reglas protegen el acceso:
--   1. Nadie cambia su propio rol: así un administrador no se deja fuera por
--      un clic equivocado.
--   2. El sistema nunca se queda sin administradores. La regla 1 casi lo
--      garantiza (quien actúa es administrador y no es el afectado), pero dos
--      administradores que se quitan el rol el uno al otro AL MISMO TIEMPO
--      se saltarían esa lógica. El candado de aviso (advisory lock) hace que
--      los cambios de rol se apliquen de uno en uno, y la comprobación de
--      "queda otro administrador" se hace DESPUÉS del candado, cuando ya se
--      ve el resultado del cambio anterior.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.admin_cambiar_rol(
  p_usuario_id  uuid,
  p_rol         text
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

  IF p_rol IS NULL OR p_rol NOT IN ('cliente', 'administrador') THEN
    RAISE EXCEPTION 'rol_invalido';
  END IF;

  IF p_usuario_id IS NULL THEN
    RAISE EXCEPTION 'usuario_no_existe';
  END IF;

  IF p_usuario_id = (SELECT auth.uid()) THEN
    RAISE EXCEPTION 'no_puedes_cambiar_tu_rol';
  END IF;

  -- Se libera solo al terminar la transacción.
  PERFORM pg_advisory_xact_lock(hashtext('admin_cambiar_rol'));

  IF p_rol = 'cliente' AND NOT EXISTS (
    SELECT 1
    FROM public.perfiles p
    WHERE p.rol = 'administrador'
      AND p.id <> p_usuario_id
  ) THEN
    RAISE EXCEPTION 'ultimo_administrador';
  END IF;

  UPDATE public.perfiles
  SET rol = p_rol
  WHERE id = p_usuario_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'usuario_no_existe';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_cambiar_rol(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_cambiar_rol(uuid, text) TO authenticated;
