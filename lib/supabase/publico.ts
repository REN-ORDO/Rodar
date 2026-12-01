import "server-only";
import { createClient } from "@supabase/supabase-js";
import { exigirConfiguracionDeSupabase } from "./configuracion";

/**
 * Cliente SIN sesión: ve solo lo que RLS permite al público (productos
 * publicados). No lee cookies, por eso se puede usar dentro de funciones con
 * "use cache" (el catálogo se cachea y se comparte entre visitantes).
 * Jamás lo uses para datos de una persona concreta.
 */
export function crearClientePublico() {
  const { url, clavePublicable } = exigirConfiguracionDeSupabase();
  return createClient(url, clavePublicable, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
