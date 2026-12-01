/** Respuesta de la Server Action que comprueba si queda una bici libre en el horario elegido. */
export type ResultadoDeDisponibilidad =
  | { resultado: "disponible" }
  | { resultado: "no_disponible"; mensaje: string }
  | { resultado: "error"; mensaje: string };

/**
 * Forma de la Server Action de comprobación, para pasarla como prop al
 * formulario. La elección viaja como texto de URL (convertirEleccionEnParametros).
 */
export type ComprobadorDeDisponibilidad = (
  slugDeLaBicicleta: string,
  parametrosDeLaEleccion: string,
) => Promise<ResultadoDeDisponibilidad>;
