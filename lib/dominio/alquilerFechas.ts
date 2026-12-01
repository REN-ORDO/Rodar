import { horasPorPeriodo } from "./alquilerTarifas";
import { ZONA_HORARIA } from "./constantes";
import { formatearFechaYHoraCorta } from "./formato";
import type { TipoDeTarifa } from "./reserva";

/**
 * Funciones puras para pasar de "lo que escribe la persona en hora de Bogotá"
 * a instantes con zona, que es lo que guarda Postgres (timestamptz).
 */

/**
 * Colombia no usa horario de verano, así que Bogotá siempre está 5 horas
 * detrás de UTC. Por eso se puede escribir el desfase fijo en vez de depender
 * del reloj del navegador de cada persona.
 */
const DESFASE_DE_BOGOTA_RESPECTO_A_UTC = "-05:00";

const MILISEGUNDOS_POR_HORA = 60 * 60 * 1000;

const FORMATO_DE_FECHA = /^\d{4}-\d{2}-\d{2}$/;
const FORMATO_DE_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

const PRIMERA_HORA_DE_INICIO = 6;
const ULTIMA_HORA_DE_INICIO = 20;

/**
 * Horas de inicio que ofrece el formulario: de 06:00 a 20:00, cada hora en
 * punto. Es una comodidad de la pantalla; la base solo exige que no sea pasado.
 */
export const HORAS_DE_INICIO_OFRECIDAS: string[] = Array.from(
  { length: ULTIMA_HORA_DE_INICIO - PRIMERA_HORA_DE_INICIO + 1 },
  (_, posicion) => `${String(PRIMERA_HORA_DE_INICIO + posicion).padStart(2, "0")}:00`,
);

const formatoDeFechaDeBogota = new Intl.DateTimeFormat("en-CA", {
  timeZone: ZONA_HORARIA,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

// Se formatea en UTC una fecha cualquiera: solo interesa la hora que se le dio.
const formatoDeHoraDelDia = new Intl.DateTimeFormat("es-CO", {
  hour: "numeric",
  minute: "2-digit",
  timeZone: "UTC",
});

export function esFechaConFormatoValido(fecha: string): boolean {
  return FORMATO_DE_FECHA.test(fecha);
}

export function esHoraConFormatoValido(hora: string): boolean {
  return FORMATO_DE_HORA.test(hora);
}

/** Instante → "2026-03-05", según el calendario de Bogotá. */
export function fechaDeBogota(instante: Date): string {
  return formatoDeFechaDeBogota.format(instante);
}

/**
 * ("2026-03-05", "15:00") escritos en Bogotá → el instante exacto.
 * Devuelve null si la fecha o la hora no existen (por ejemplo "2026-02-31").
 */
export function convertirHoraDeBogotaAInstante(fecha: string, hora: string): Date | null {
  if (!esFechaConFormatoValido(fecha) || !esHoraConFormatoValido(hora)) return null;

  const instante = new Date(`${fecha}T${hora}:00${DESFASE_DE_BOGOTA_RESPECTO_A_UTC}`);
  const esFechaInexistente = Number.isNaN(instante.getTime());
  if (esFechaInexistente) return null;

  // new Date("2026-02-31T...") "corrige" a marzo en vez de fallar; si al volver
  // a leer la fecha en Bogotá cambió, es porque no existía.
  return fechaDeBogota(instante) === fecha ? instante : null;
}

/** El fin es el inicio más la duración: horas exactas, y un día son 24 horas. */
export function calcularFinDeAlquiler(
  inicio: Date,
  tipoDeTarifa: TipoDeTarifa,
  cantidadDePeriodos: number,
): Date {
  const duracionEnMilisegundos = cantidadDePeriodos * horasPorPeriodo(tipoDeTarifa) * MILISEGUNDOS_POR_HORA;
  return new Date(inicio.getTime() + duracionEnMilisegundos);
}

export function inicioYaPaso(inicio: Date, ahora: Date): boolean {
  return inicio.getTime() < ahora.getTime();
}

/** Dos instantes ISO → "5 mar 2026, 3:00 p. m. – 5 mar 2026, 6:00 p. m." en hora de Bogotá, para listas. */
export function formatearRangoDeAlquiler(inicioIso: string, finIso: string): string {
  return `${formatearFechaYHoraCorta(inicioIso)} – ${formatearFechaYHoraCorta(finIso)}`;
}

/** "15:00" → "3:00 p. m.", para las opciones de la lista de horas. */
export function etiquetaDeHora(hora: string): string {
  const [horas, minutos] = hora.split(":").map(Number);
  return formatoDeHoraDelDia.format(new Date(Date.UTC(2000, 0, 1, horas, minutos)));
}

/** Cuántas horas o días hay entre dos instantes ISO (lo contrario de calcularFinDeAlquiler). */
export function contarPeriodosEntre(inicioIso: string, finIso: string, tipoDeTarifa: TipoDeTarifa): number {
  const horasEntreLosInstantes = (new Date(finIso).getTime() - new Date(inicioIso).getTime()) / MILISEGUNDOS_POR_HORA;
  return Math.round(horasEntreLosInstantes / horasPorPeriodo(tipoDeTarifa));
}
