-- =====================================================================
-- 0005_nombre_desde_google.sql
-- Al entrar con Google no existe 'nombre_completo' en los datos del usuario:
-- Google envía 'full_name' (y a veces solo 'name'). El perfil toma el primero
-- que encuentre, en este orden: el del formulario de registro, 'full_name', 'name'.
-- Se puede ejecutar varias veces.
-- =====================================================================

CREATE OR REPLACE FUNCTION public.crear_perfil_al_registrarse()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.perfiles (id, nombre_completo)
  VALUES (
    NEW.id,
    COALESCE(
      NULLIF(NEW.raw_user_meta_data ->> 'nombre_completo', ''),
      NULLIF(NEW.raw_user_meta_data ->> 'full_name', ''),
      NULLIF(NEW.raw_user_meta_data ->> 'name', ''),
      ''
    )
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.crear_perfil_al_registrarse() FROM PUBLIC, anon, authenticated;
