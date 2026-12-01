"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { crearClienteDeServidor } from "@/lib/supabase/servidor";
import { leerConfiguracionDeSupabase } from "@/lib/supabase/configuracion";
import { obtenerUsuarioActual } from "@/lib/datos/sesion";
import {
  respuestaDeCamposInvalidos,
  respuestaSiFaltaConfiguracion,
} from "@/app/components/autenticacion/respuestasDeAutenticacion";
import type { EstadoDeFormulario } from "@/app/components/ui/estadoDeFormulario";
import { hayErrores, validarNombreDelPerfil } from "@/lib/dominio/autenticacion";
import { CAMPOS_DE_AUTENTICACION } from "@/lib/dominio/camposDeFormulario";
import { leerCampoDeTexto } from "@/lib/dominio/lectorDeFormularios";
import { RUTAS } from "@/lib/dominio/rutas";

const MENSAJE_DE_REVISAR_EL_CAMPO = "Revisa el campo marcado.";
const MENSAJE_DE_SESION_VENCIDA = "Tu sesión terminó. Inicia sesión de nuevo para guardar el cambio.";
const MENSAJE_DE_FALLA_AL_GUARDAR = "No pudimos guardar tu nombre. Inténtalo de nuevo en unos minutos.";
const MENSAJE_DE_NOMBRE_GUARDADO = "Listo, guardamos tu nombre.";

/** Cierra la sesión y vuelve al inicio. */
export async function cerrarSesion(): Promise<void> {
  if (leerConfiguracionDeSupabase()) {
    const supabase = await crearClienteDeServidor();
    await supabase.auth.signOut();
  }
  redirect(RUTAS.inicio);
}

/** Cambia el nombre del perfil. RLS y los permisos de columna impiden tocar cualquier otro dato (como el rol). */
export async function actualizarNombre(
  _estadoAnterior: EstadoDeFormulario,
  datos: FormData,
): Promise<EstadoDeFormulario> {
  const nombre = leerCampoDeTexto(datos, CAMPOS_DE_AUTENTICACION.NOMBRE_COMPLETO);

  const errores = validarNombreDelPerfil(nombre);
  if (hayErrores(errores)) return respuestaDeCamposInvalidos(errores, MENSAJE_DE_REVISAR_EL_CAMPO);

  const faltaConfiguracion = respuestaSiFaltaConfiguracion();
  if (faltaConfiguracion) return faltaConfiguracion;

  const usuario = await obtenerUsuarioActual();
  if (!usuario) return { resultado: "error", mensaje: MENSAJE_DE_SESION_VENCIDA };

  const supabase = await crearClienteDeServidor();
  const { error } = await supabase.from("perfiles").update({ nombre_completo: nombre }).eq("id", usuario.id);
  if (error) return { resultado: "error", mensaje: MENSAJE_DE_FALLA_AL_GUARDAR };

  revalidatePath(RUTAS.cuenta);
  return { resultado: "exito", mensaje: MENSAJE_DE_NOMBRE_GUARDADO };
}
