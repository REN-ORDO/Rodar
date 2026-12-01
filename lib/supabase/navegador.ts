import { createBrowserClient } from "@supabase/ssr";
import { exigirConfiguracionDeSupabase } from "./configuracion";

/**
 * Cliente de Supabase para Client Components ("use client").
 * Úsalo solo cuando haga falta en el navegador (por ejemplo, cerrar sesión);
 * lo normal es leer datos en el servidor.
 */
export function crearClienteDeNavegador() {
  const { url, clavePublicable } = exigirConfiguracionDeSupabase();
  return createBrowserClient(url, clavePublicable);
}
