import "server-only";
import { crearClienteDeServidor } from "@/lib/supabase/servidor";
import { leerConfiguracionDeSupabase } from "@/lib/supabase/configuracion";
import { obtenerUsuarioActual } from "./sesion";

/** Tablas que tienen la columna `cliente_id` (de quién es cada fila). */
type TablaDelCliente = "pedidos" | "reservas";

/**
 * Empieza una consulta a una tabla "del cliente" ya filtrada por la persona con
 * sesión: `select(columnas)` + `.eq("cliente_id", usuario.id)`. Después se le
 * encadena lo que falte (`.eq("id", ...)`, `.order(...)`, `.overrideTypes(...)`).
 *
 * Se filtra por cliente A PROPÓSITO aunque RLS ya lo haga: RLS deja a un
 * administrador leer todas las filas, pero estas pantallas son "mis pedidos" y
 * "mis reservas", no el panel de administración.
 *
 * Devuelve null si Supabase no está configurado o no hay sesión: quien llama
 * responde con "vacío" (lista vacía o null) en esos casos. La consulta va dentro
 * de un objeto porque una función async "esperaría" el constructor de consultas
 * (que es thenable) y lo ejecutaría antes de poder encadenarle nada. Lee cookies, así que
 * debe ejecutarse dentro de <Suspense>.
 *
 *   const filasDelUsuario = await consultarFilasDelUsuarioActual("pedidos", "*");
 *   if (!filasDelUsuario) return [];
 *   const { data, error } = await filasDelUsuario.consulta.order("creado_en", { ascending: false });
 */
export async function consultarFilasDelUsuarioActual(tabla: TablaDelCliente, columnas: string) {
  if (!leerConfiguracionDeSupabase()) return null;

  const usuario = await obtenerUsuarioActual();
  if (!usuario) return null;

  const supabase = await crearClienteDeServidor();
  // El tipo de `select` intenta leer la lista de columnas como literal; con un texto
  // cualquiera falla. Las filas se tipan después con `.overrideTypes` / `.maybeSingle<T>()`.
  return { consulta: supabase.from(tabla).select(columnas as "*").eq("cliente_id", usuario.id) };
}
