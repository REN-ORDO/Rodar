"use server";

import { revalidatePath, updateTag } from "next/cache";
import type { EstadoDeFormulario } from "@/app/components/ui/estadoDeFormulario";
import { ETIQUETA_DE_CACHE_DE_PRODUCTOS } from "@/lib/datos/productos";
import { llamarFuncionDeAdmin } from "@/lib/datos/operacionesDeAdmin";
import { EXISTENCIAS_MAXIMAS_POR_PRODUCTO } from "@/lib/dominio/administracion";
import { CAMPOS_DEL_ADMIN } from "@/lib/dominio/camposDeFormulario";
import { esUuid } from "@/lib/dominio/identificadores";
import { leerCampoDeTexto } from "@/lib/dominio/lectorDeFormularios";
import { fallo, ok, type Resultado } from "@/lib/dominio/resultado";
import { RUTAS } from "@/lib/dominio/rutas";
import { ESTADO_UNIDAD, esEstadoDeUnidad, type EstadoDeUnidad } from "@/lib/dominio/unidadDeAlquiler";
import { aEstadoDeFormulario, estadoDeErrorDeFormulario } from "../resultadoDeAccion";

/**
 * Acciones del inventario. Son delgadas: validan lo que llega, llaman a la
 * función SQL (que vuelve a comprobar el rol) y refrescan lo que cambió.
 * Cada una separa en un `validar...` lo que puede salir mal con la entrada, para
 * que la acción solo cuente el camino feliz.
 */

const MENSAJE_DE_PRODUCTO_INVALIDO = "No se reconoció el producto. Recarga la página e inténtalo de nuevo.";
const MENSAJE_DE_UNIDAD_INVALIDA = "No se reconoció la bicicleta. Recarga la página e inténtalo de nuevo.";
const MENSAJE_DE_ESTADO_INVALIDO = "El estado elegido no es válido. Recarga la página e inténtalo de nuevo.";
const MENSAJE_DE_PUBLICACION_INVALIDA =
  "No se entendió si el producto debe publicarse u ocultarse. Recarga la página.";

/** Lo que el formulario de publicación envía en `publicar`: el valor que debe quedar (String(boolean)). */
const TEXTO_DE_PUBLICAR = "true";
const TEXTO_DE_OCULTAR = "false";

/** Las cifras del panel y las listas del inventario dependen de estos datos: se vuelven a leer. */
function refrescarVistasDeAdmin() {
  revalidatePath(RUTAS.admin, "layout");
}

type CambioDeExistencias = { productoId: string; existencias: number };

function validarCambioDeExistencias(datos: FormData): Resultado<CambioDeExistencias> {
  const productoId = leerCampoDeTexto(datos, CAMPOS_DEL_ADMIN.PRODUCTO_ID);
  const textoDeExistencias = leerCampoDeTexto(datos, CAMPOS_DEL_ADMIN.EXISTENCIAS);
  const existencias = Number(textoDeExistencias);

  if (!esUuid(productoId)) return fallo(MENSAJE_DE_PRODUCTO_INVALIDO);

  const esCantidadValida =
    textoDeExistencias !== "" &&
    Number.isInteger(existencias) &&
    existencias >= 0 &&
    existencias <= EXISTENCIAS_MAXIMAS_POR_PRODUCTO;
  if (!esCantidadValida) {
    return fallo(`Escribe un número entero de 0 a ${EXISTENCIAS_MAXIMAS_POR_PRODUCTO} para las existencias.`);
  }

  return ok({ productoId, existencias });
}

export async function cambiarExistencias(
  _estadoAnterior: EstadoDeFormulario,
  datos: FormData,
): Promise<EstadoDeFormulario> {
  const validacion = validarCambioDeExistencias(datos);
  if (!validacion.ok) return estadoDeErrorDeFormulario(validacion.mensaje);

  const { productoId, existencias } = validacion.valor;
  const resultado = await llamarFuncionDeAdmin("admin_cambiar_existencias", {
    p_producto_id: productoId,
    p_nuevas_existencias: existencias,
  });

  if (resultado.fueExitosa) {
    updateTag(ETIQUETA_DE_CACHE_DE_PRODUCTOS);
    refrescarVistasDeAdmin();
  }
  return aEstadoDeFormulario(resultado, "Existencias guardadas.");
}

type CambioDePublicacion = { productoId: string; estaPublicado: boolean };

function validarCambioDePublicacion(datos: FormData): Resultado<CambioDePublicacion> {
  const productoId = leerCampoDeTexto(datos, CAMPOS_DEL_ADMIN.PRODUCTO_ID);
  const accionPedida = leerCampoDeTexto(datos, CAMPOS_DEL_ADMIN.PUBLICAR);

  if (!esUuid(productoId)) return fallo(MENSAJE_DE_PRODUCTO_INVALIDO);
  if (accionPedida !== TEXTO_DE_PUBLICAR && accionPedida !== TEXTO_DE_OCULTAR) {
    return fallo(MENSAJE_DE_PUBLICACION_INVALIDA);
  }

  return ok({ productoId, estaPublicado: accionPedida === TEXTO_DE_PUBLICAR });
}

export async function cambiarPublicacion(
  _estadoAnterior: EstadoDeFormulario,
  datos: FormData,
): Promise<EstadoDeFormulario> {
  const validacion = validarCambioDePublicacion(datos);
  if (!validacion.ok) return estadoDeErrorDeFormulario(validacion.mensaje);

  const { productoId, estaPublicado } = validacion.valor;
  const resultado = await llamarFuncionDeAdmin("admin_cambiar_publicacion", {
    p_producto_id: productoId,
    p_esta_publicado: estaPublicado,
  });

  if (resultado.fueExitosa) {
    updateTag(ETIQUETA_DE_CACHE_DE_PRODUCTOS);
    refrescarVistasDeAdmin();
  }
  return aEstadoDeFormulario(
    resultado,
    estaPublicado ? "Producto publicado en el catálogo." : "Producto oculto del catálogo.",
  );
}

type CambioDeEstadoDeUnidad = { unidadId: string; nuevoEstado: EstadoDeUnidad };

function validarCambioDeEstadoDeUnidad(datos: FormData): Resultado<CambioDeEstadoDeUnidad> {
  const unidadId = leerCampoDeTexto(datos, CAMPOS_DEL_ADMIN.UNIDAD_ID);
  const nuevoEstado = leerCampoDeTexto(datos, CAMPOS_DEL_ADMIN.NUEVO_ESTADO);

  if (!esUuid(unidadId)) return fallo(MENSAJE_DE_UNIDAD_INVALIDA);
  if (!esEstadoDeUnidad(nuevoEstado)) return fallo(MENSAJE_DE_ESTADO_INVALIDO);

  return ok({ unidadId, nuevoEstado });
}

export async function cambiarEstadoDeUnidad(
  _estadoAnterior: EstadoDeFormulario,
  datos: FormData,
): Promise<EstadoDeFormulario> {
  const validacion = validarCambioDeEstadoDeUnidad(datos);
  if (!validacion.ok) return estadoDeErrorDeFormulario(validacion.mensaje);

  const { unidadId, nuevoEstado } = validacion.valor;
  const resultado = await llamarFuncionDeAdmin("admin_cambiar_estado_de_unidad", {
    p_unidad_id: unidadId,
    p_nuevo_estado: nuevoEstado,
  });

  if (resultado.fueExitosa) refrescarVistasDeAdmin();
  return aEstadoDeFormulario(
    resultado,
    nuevoEstado === ESTADO_UNIDAD.EN_MANTENIMIENTO
      ? "La bicicleta quedó en mantenimiento."
      : "La bicicleta quedó disponible.",
  );
}
