"use server";

import { revalidatePath } from "next/cache";
import type { EstadoDeFormulario } from "@/app/components/ui/estadoDeFormulario";
import { llamarFuncionDeAdmin } from "@/lib/datos/operacionesDeAdmin";
import { CAMPOS_DEL_ADMIN } from "@/lib/dominio/camposDeFormulario";
import { esUuid } from "@/lib/dominio/identificadores";
import { leerCampoDeTexto } from "@/lib/dominio/lectorDeFormularios";
import { esRolDeUsuario, type RolDeUsuario } from "@/lib/dominio/perfil";
import { fallo, ok, type Resultado } from "@/lib/dominio/resultado";
import { RUTAS } from "@/lib/dominio/rutas";
import { aEstadoDeFormulario, estadoDeErrorDeFormulario } from "../resultadoDeAccion";

const MENSAJE_DE_USUARIO_INVALIDO = "No se reconoció al usuario. Recarga la página e inténtalo de nuevo.";
const MENSAJE_DE_ROL_INVALIDO = "El rol elegido no es válido. Recarga la página e inténtalo de nuevo.";

const MENSAJE_DE_EXITO_POR_ROL: Record<RolDeUsuario, string> = {
  administrador: "Ahora es administrador.",
  cliente: "Ya no es administrador.",
};

type CambioDeRol = { usuarioId: string; nuevoRol: RolDeUsuario };

function validarCambioDeRol(datos: FormData): Resultado<CambioDeRol> {
  const usuarioId = leerCampoDeTexto(datos, CAMPOS_DEL_ADMIN.USUARIO_ID);
  const nuevoRol = leerCampoDeTexto(datos, CAMPOS_DEL_ADMIN.NUEVO_ROL);

  if (!esUuid(usuarioId)) return fallo(MENSAJE_DE_USUARIO_INVALIDO);
  if (!esRolDeUsuario(nuevoRol)) return fallo(MENSAJE_DE_ROL_INVALIDO);

  return ok({ usuarioId, nuevoRol });
}

/**
 * Delgada a propósito: valida lo que llega y pide el cambio a la base, que es
 * quien decide los permisos (solo administradores, nunca el propio rol, siempre
 * queda al menos un administrador).
 */
export async function cambiarRolDeUsuario(
  _estadoAnterior: EstadoDeFormulario,
  datos: FormData,
): Promise<EstadoDeFormulario> {
  const validacion = validarCambioDeRol(datos);
  if (!validacion.ok) return estadoDeErrorDeFormulario(validacion.mensaje);

  const { usuarioId, nuevoRol } = validacion.valor;
  const resultado = await llamarFuncionDeAdmin("admin_cambiar_rol", {
    p_usuario_id: usuarioId,
    p_rol: nuevoRol,
  });

  if (resultado.fueExitosa) revalidatePath(RUTAS.admin, "layout");
  return aEstadoDeFormulario(resultado, MENSAJE_DE_EXITO_POR_ROL[nuevoRol]);
}
