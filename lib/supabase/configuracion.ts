/**
 * Lectura de las variables de entorno de Supabase.
 *
 * Las dos variables empiezan con NEXT_PUBLIC_ porque la clave publicable está
 * pensada para el navegador (RLS protege los datos). Se leen escribiendo el
 * nombre completo: Next.js solo las incluye en el código del navegador si
 * aparecen literalmente, no con process.env[nombre].
 *
 * Nunca se usa la clave de servicio (service role) en este proyecto.
 */

export type ConfiguracionDeSupabase = {
  url: string;
  clavePublicable: string;
};

export const MENSAJE_FALTA_CONFIGURACION =
  "Falta configurar Supabase. Copia .env.example a .env.local y completa " +
  "NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.";

export function leerConfiguracionDeSupabase(): ConfiguracionDeSupabase | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const clavePublicable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !clavePublicable) return null;
  return { url, clavePublicable };
}

/** Igual que leerConfiguracionDeSupabase, pero falla con un mensaje claro. */
export function exigirConfiguracionDeSupabase(): ConfiguracionDeSupabase {
  const configuracion = leerConfiguracionDeSupabase();
  if (!configuracion) throw new Error(MENSAJE_FALTA_CONFIGURACION);
  return configuracion;
}
