import { esCantidadDePeriodosValida } from "./alquilerPrecio";
import { calcularFinDeAlquiler, convertirHoraDeBogotaAInstante, inicioYaPaso } from "./alquilerFechas";
import { CAMPOS_DE_ALQUILER } from "./camposDeFormulario";
import { tomarPrimerValor, type ParametrosDeLaDireccion } from "./lectorDeFormularios";
import { TIPO_DE_TARIFA, type TipoDeTarifa } from "./reserva";

/**
 * Lo que la persona eligió en el formulario de alquiler. Se guarda como texto
 * (tal como lo escribió, en hora de Bogotá) y se convierte en instantes solo
 * cuando hace falta, siempre con las mismas funciones puras.
 */
export type EleccionDeAlquiler = {
  /** "2026-03-05" */
  fecha: string;
  /** "15:00"; vacío mientras no la haya elegido. */
  hora: string;
  tipoDeTarifa: TipoDeTarifa;
  cantidadDePeriodos: number;
};

export type RangoDeAlquiler = {
  inicio: Date;
  fin: Date;
};

const CANTIDAD_INICIAL_DE_PERIODOS = 1;

function leerTipoDeTarifa(texto: string): TipoDeTarifa {
  return texto === TIPO_DE_TARIFA.POR_DIA ? TIPO_DE_TARIFA.POR_DIA : TIPO_DE_TARIFA.POR_HORA;
}

/**
 * Lee la elección desde parámetros de URL o campos de formulario. Lo que no
 * sirva se reemplaza por un valor inicial razonable en vez de fallar.
 */
export function leerEleccionDeAlquiler(valores: ParametrosDeLaDireccion, fechaPorDefecto: string): EleccionDeAlquiler {
  const leerTexto = (campo: string) => tomarPrimerValor(valores[campo]) ?? "";

  const tipoDeTarifa = leerTipoDeTarifa(leerTexto(CAMPOS_DE_ALQUILER.TARIFA));
  const periodosLeidos = Number(leerTexto(CAMPOS_DE_ALQUILER.PERIODOS));
  const cantidadDePeriodos = esCantidadDePeriodosValida(tipoDeTarifa, periodosLeidos)
    ? periodosLeidos
    : CANTIDAD_INICIAL_DE_PERIODOS;

  return {
    fecha: leerTexto(CAMPOS_DE_ALQUILER.FECHA) || fechaPorDefecto,
    hora: leerTexto(CAMPOS_DE_ALQUILER.HORA),
    tipoDeTarifa,
    cantidadDePeriodos,
  };
}

/** Elección → "fecha=...&hora=..." para volver a ella después de iniciar sesión. */
export function convertirEleccionEnParametros(eleccion: EleccionDeAlquiler): string {
  const parametros = new URLSearchParams({
    [CAMPOS_DE_ALQUILER.FECHA]: eleccion.fecha,
    [CAMPOS_DE_ALQUILER.HORA]: eleccion.hora,
    [CAMPOS_DE_ALQUILER.TARIFA]: eleccion.tipoDeTarifa,
    [CAMPOS_DE_ALQUILER.PERIODOS]: String(eleccion.cantidadDePeriodos),
  });
  return parametros.toString();
}

/** Inicio y fin de la elección, o null si la fecha u hora no son válidas. */
export function calcularRangoDeLaEleccion(eleccion: EleccionDeAlquiler): RangoDeAlquiler | null {
  const inicio = convertirHoraDeBogotaAInstante(eleccion.fecha, eleccion.hora);
  if (!inicio) return null;

  const fin = calcularFinDeAlquiler(inicio, eleccion.tipoDeTarifa, eleccion.cantidadDePeriodos);
  return { inicio, fin };
}

/**
 * Mensaje para la persona si la elección no se puede reservar, o null si está
 * bien. Replica las reglas de crear_reserva para avisar antes de ir al servidor.
 */
export function describirProblemaDeLaEleccion(eleccion: EleccionDeAlquiler, ahora: Date): string | null {
  if (!eleccion.fecha) return "Elige el día en que quieres recoger la bicicleta.";
  if (!eleccion.hora) return "Elige la hora en que quieres recogerla.";

  const rango = calcularRangoDeLaEleccion(eleccion);
  if (!rango) return "Esa fecha u hora no es válida. Revisa los datos e inténtalo otra vez.";

  if (inicioYaPaso(rango.inicio, ahora)) {
    return "Ese horario ya pasó. Elige una hora a partir de ahora.";
  }

  if (!esCantidadDePeriodosValida(eleccion.tipoDeTarifa, eleccion.cantidadDePeriodos)) {
    return "La duración elegida no está disponible. Elige una más corta.";
  }

  return null;
}
