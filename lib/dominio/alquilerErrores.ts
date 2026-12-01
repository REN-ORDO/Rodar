import { traducirPorFragmento, type TablaDeFragmentos } from "./traduccionDeErrores";

/**
 * Los errores de las funciones SQL llegan como un código en español (el
 * mensaje de RAISE EXCEPTION). Este es el ÚNICO lugar donde se convierten en
 * texto para la persona.
 */

export const ERROR_DE_RESERVA = {
  SIN_UNIDAD_DISPONIBLE: "sin_unidad_disponible",
  RANGO_INVALIDO: "rango_invalido",
  ALQUILER_NO_OFRECIDO: "alquiler_no_ofrecido",
  SESION_REQUERIDA: "sesion_requerida",
} as const;

export const MENSAJE_SIN_UNIDAD_DISPONIBLE =
  "Ya no queda una bici libre en ese horario: prueba otra hora u otro día.";

export const MENSAJE_DE_SESION_REQUERIDA = "Inicia sesión para confirmar tu reserva.";

const MENSAJE_DE_RESERVA_POR_CODIGO: TablaDeFragmentos = {
  [ERROR_DE_RESERVA.SIN_UNIDAD_DISPONIBLE]: MENSAJE_SIN_UNIDAD_DISPONIBLE,
  [ERROR_DE_RESERVA.RANGO_INVALIDO]:
    "El horario elegido no es válido: debe empezar a partir de ahora y respetar la duración máxima.",
  [ERROR_DE_RESERVA.ALQUILER_NO_OFRECIDO]: "Esta bicicleta no está disponible para alquiler.",
  [ERROR_DE_RESERVA.SESION_REQUERIDA]: MENSAJE_DE_SESION_REQUERIDA,
};

export const MENSAJE_GENERAL_DE_RESERVA =
  "No pudimos completar tu reserva por un problema de conexión. Inténtalo de nuevo en unos minutos.";

/** Mensaje de error de la base → texto claro para la persona. */
export function traducirErrorDeReserva(mensajeDeLaBase: string): string {
  return traducirPorFragmento(MENSAJE_DE_RESERVA_POR_CODIGO, mensajeDeLaBase, MENSAJE_GENERAL_DE_RESERVA);
}
