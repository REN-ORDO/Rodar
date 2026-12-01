import "server-only";
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { crearClienteDeServidor } from "@/lib/supabase/servidor";
import { leerConfiguracionDeSupabase } from "@/lib/supabase/configuracion";
import { esAdministrador, type Perfil, type UsuarioActual } from "@/lib/dominio/perfil";
import { RUTAS, rutaDeInicioDeSesion, rutaSeguraODefecto } from "@/lib/dominio/rutas";
import type { FilaDePerfil } from "./filas";
import { traducirPerfil } from "./traductores";

/**
 * Lecturas de la sesión. Leen cookies, así que son datos de petición: los
 * componentes que las llamen deben estar dentro de <Suspense> (Cache Components).
 * Cada función se calcula una sola vez por petición gracias a cache() de React.
 */

/**
 * Usuario verificado con el servidor de Auth (getUser), o null si no hay sesión
 * o Supabase no está configurado. Nunca confíes en getSession() para permisos.
 */
export const obtenerUsuarioActual = cache(async (): Promise<UsuarioActual | null> => {
  if (!leerConfiguracionDeSupabase()) return null;

  const supabase = await crearClienteDeServidor();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;

  return { id: data.user.id, correo: data.user.email ?? null };
});

/**
 * Perfil del usuario con sesión, o null si no hay sesión o no tiene fila de perfil.
 *
 * Si la base FALLA (red, caída) lanza el error en vez de devolver null: null
 * significa "no hay perfil", y confundirlo con un fallo transitorio haría que
 * un administrador reciba un 404 en exigirAdministrador por un simple corte.
 * Quien necesite tolerar el fallo (llamarFuncionDeAdmin) lo atrapa; el resto
 * deja que llegue a la página como un error de carga.
 */
export const obtenerPerfilActual = cache(async (): Promise<Perfil | null> => {
  const usuario = await obtenerUsuarioActual();
  if (!usuario) return null;

  const supabase = await crearClienteDeServidor();
  const { data, error } = await supabase
    .from("perfiles")
    .select("*")
    .eq("id", usuario.id)
    .maybeSingle<FilaDePerfil>();

  if (error) throw new Error(`No se pudo leer el perfil: ${error.message}`);

  return data ? traducirPerfil(data) : null;
});

/**
 * Exige sesión. Sin ella redirige a /login?siguiente=<ruta> para volver después.
 * `siguiente` es la ruta que se está visitando (por defecto /cuenta).
 */
export async function exigirUsuario(siguiente: string = RUTAS.cuenta): Promise<UsuarioActual> {
  const usuario = await obtenerUsuarioActual();
  if (usuario) return usuario;

  redirect(rutaDeInicioDeSesion(rutaSeguraODefecto(siguiente)));
}

/**
 * Exige rol de administrador verificado en el servidor. Sin sesión va al login;
 * con sesión de cliente responde 404 para no revelar que /admin existe.
 * (RLS vuelve a comprobarlo en cada consulta: esto es solo la primera barrera.)
 * Si la lectura del perfil falla por la base, el error se propaga (ver obtenerPerfilActual).
 */
export async function exigirAdministrador(): Promise<Perfil> {
  await exigirUsuario(RUTAS.admin);

  const perfil = await obtenerPerfilActual();
  if (!perfil || !esAdministrador(perfil)) notFound();
  return perfil;
}

/**
 * Para /login y /registro: quien ya tiene sesión no necesita ver el formulario,
 * así que se le lleva a `destino` antes de mostrar nada.
 */
export async function redirigirSiYaHaySesion(destino: string): Promise<void> {
  const usuario = await obtenerUsuarioActual();
  if (usuario) redirect(destino);
}
