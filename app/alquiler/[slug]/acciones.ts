"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { obtenerUsuarioActual } from "@/lib/datos/sesion";
import { buscarProductoPorSlug } from "@/lib/datos/productos";
import { contarUnidadesLibres, crearReservaEnLaBase } from "@/lib/datos/reservas";
import type { EstadoDeFormulario } from "@/app/components/ui/estadoDeFormulario";
import type { ResultadoDeDisponibilidad } from "@/lib/dominio/alquilerDisponibilidad";
import {
  calcularRangoDeLaEleccion,
  describirProblemaDeLaEleccion,
  leerEleccionDeAlquiler,
  type EleccionDeAlquiler,
  type RangoDeAlquiler,
} from "@/lib/dominio/alquilerEleccion";
import {
  MENSAJE_DE_SESION_REQUERIDA,
  MENSAJE_GENERAL_DE_RESERVA,
  MENSAJE_SIN_UNIDAD_DISPONIBLE,
  traducirErrorDeReserva,
} from "@/lib/dominio/alquilerErrores";
import { CAMPOS_DE_ALQUILER } from "@/lib/dominio/camposDeFormulario";
import { esUuid } from "@/lib/dominio/identificadores";
import { convertirFormularioEnTextos, leerCampoDeTexto } from "@/lib/dominio/lectorDeFormularios";
import { sePuedeAlquilar } from "@/lib/dominio/producto";
import { fallo, ok, type Resultado } from "@/lib/dominio/resultado";
import { RUTAS, rutaDeReserva } from "@/lib/dominio/rutas";

const MENSAJE_BICICLETA_NO_ALQUILABLE = "Esta bicicleta no está disponible para alquiler.";
const MENSAJE_DE_INTENTO_INVALIDO = "No pudimos identificar tu reserva. Recarga la página e inténtalo de nuevo.";
const SIN_FECHA_POR_DEFECTO = "";

type SolicitudValidada = {
  productoId: string;
  eleccion: EleccionDeAlquiler;
  rango: RangoDeAlquiler;
};

/**
 * Lo que llega del navegador no es de fiar: se vuelve a buscar la bicicleta
 * y se vuelve a validar la elección. Devuelve la solicitud lista o el mensaje de por qué no.
 */
async function validarSolicitud(
  slugDeLaBicicleta: string,
  eleccion: EleccionDeAlquiler,
): Promise<Resultado<SolicitudValidada>> {
  const bicicleta = await buscarProductoPorSlug(slugDeLaBicicleta);
  if (!bicicleta || !sePuedeAlquilar(bicicleta)) return fallo(MENSAJE_BICICLETA_NO_ALQUILABLE);

  const problema = describirProblemaDeLaEleccion(eleccion, new Date());
  if (problema) return fallo(problema);

  const rango = calcularRangoDeLaEleccion(eleccion);
  if (!rango) return fallo(MENSAJE_GENERAL_DE_RESERVA);

  return ok({ productoId: bicicleta.id, eleccion, rango });
}

/** Lo inesperado (la red, la base) llega como excepción: se vuelve el mensaje general de la reserva. */
function traducirFalloInesperado(error: unknown): Resultado<never> {
  const mensajeDeLaBase = error instanceof Error ? error.message : "";
  return fallo(traducirErrorDeReserva(mensajeDeLaBase));
}

/**
 * Paso previo a confirmar: ¿queda una bici libre en ese horario? Se puede usar
 * sin sesión. Es solo una consulta; la reserva real vuelve a comprobarlo de
 * forma atómica en crear_reserva.
 *
 * La elección viaja como texto de URL ("fecha=...&hora=...") y se vuelve a leer
 * con el mismo lector que usa la página, así llega siempre normalizada.
 */
export async function comprobarDisponibilidad(
  slugDeLaBicicleta: string,
  parametrosDeLaEleccion: string,
): Promise<ResultadoDeDisponibilidad> {
  const eleccion = leerEleccionDeAlquiler(
    Object.fromEntries(new URLSearchParams(parametrosDeLaEleccion)),
    SIN_FECHA_POR_DEFECTO,
  );

  const disponibilidad = await consultarDisponibilidad(slugDeLaBicicleta, eleccion);
  if (!disponibilidad.ok) return { resultado: "error", mensaje: disponibilidad.mensaje };

  const hayUnaBiciLibre = disponibilidad.valor >= 1;
  if (!hayUnaBiciLibre) return { resultado: "no_disponible", mensaje: MENSAJE_SIN_UNIDAD_DISPONIBLE };
  return { resultado: "disponible" };
}

/** Unidades libres de la bici en el horario elegido, o el mensaje de por qué no se pudo saber. */
async function consultarDisponibilidad(
  slugDeLaBicicleta: string,
  eleccion: EleccionDeAlquiler,
): Promise<Resultado<number>> {
  try {
    const solicitud = await validarSolicitud(slugDeLaBicicleta, eleccion);
    if (!solicitud.ok) return solicitud;

    return await contarUnidadesLibres({
      productoId: solicitud.valor.productoId,
      inicioIso: solicitud.valor.rango.inicio.toISOString(),
      finIso: solicitud.valor.rango.fin.toISOString(),
    });
  } catch (error) {
    return traducirFalloInesperado(error);
  }
}

/** Crea la reserva si hay sesión y la solicitud es válida; devuelve su id o el mensaje de por qué no. */
async function reservarBicicleta(
  slugDeLaBicicleta: string,
  intentoId: string,
  eleccion: EleccionDeAlquiler,
): Promise<Resultado<string>> {
  try {
    const usuario = await obtenerUsuarioActual();
    if (!usuario) return fallo(MENSAJE_DE_SESION_REQUERIDA);

    const solicitud = await validarSolicitud(slugDeLaBicicleta, eleccion);
    if (!solicitud.ok) return solicitud;

    return await crearReservaEnLaBase({
      intentoId,
      productoId: solicitud.valor.productoId,
      inicioIso: solicitud.valor.rango.inicio.toISOString(),
      tipoDeTarifa: eleccion.tipoDeTarifa,
      cantidadDePeriodos: eleccion.cantidadDePeriodos,
    });
  } catch (error) {
    return traducirFalloInesperado(error);
  }
}

/** Confirma la reserva y lleva a /reservas/[id]. El intento_id estable hace que un doble clic no duplique nada. */
export async function confirmarReserva(
  _estadoAnterior: EstadoDeFormulario,
  datos: FormData,
): Promise<EstadoDeFormulario> {
  const slugDeLaBicicleta = leerCampoDeTexto(datos, CAMPOS_DE_ALQUILER.SLUG);
  const intentoId = leerCampoDeTexto(datos, CAMPOS_DE_ALQUILER.INTENTO_ID);
  const eleccion = leerEleccionDeAlquiler(convertirFormularioEnTextos(datos), SIN_FECHA_POR_DEFECTO);

  if (!esUuid(intentoId)) return { resultado: "error", mensaje: MENSAJE_DE_INTENTO_INVALIDO };

  const reserva = await reservarBicicleta(slugDeLaBicicleta, intentoId, eleccion);
  if (!reserva.ok) return { resultado: "error", mensaje: reserva.mensaje };

  // redirect() funciona lanzando una excepción especial: por eso va fuera de cualquier try.
  revalidatePath(RUTAS.cuenta);
  redirect(rutaDeReserva(reserva.valor));
}
