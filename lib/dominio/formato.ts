import { ZONA_HORARIA } from "./constantes";

const formatoDePrecio = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  currencyDisplay: "code",
  maximumFractionDigits: 0,
});

const formatoDeFecha = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "long",
  timeZone: ZONA_HORARIA,
});

const formatoDeFechaYHora = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "long",
  timeStyle: "short",
  timeZone: ZONA_HORARIA,
});

/** Versión corta para listas y rangos, donde el mes entero no cabe. */
const formatoCortoDeFechaYHora = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: ZONA_HORARIA,
});

const formatoDeCantidad = new Intl.NumberFormat("es-CO");

/** 1850000 → "COP 1.850.000" */
export function formatearPrecio(valorEnPesos: number): string {
  return formatoDePrecio.format(valorEnPesos);
}

/** Instante ISO → "5 de marzo de 2026", en hora de Bogotá. */
export function formatearFecha(instanteIso: string): string {
  return formatoDeFecha.format(new Date(instanteIso));
}

/** Instante ISO → "5 de marzo de 2026, 3:30 p. m.", en hora de Bogotá. */
export function formatearFechaYHora(instanteIso: string): string {
  return formatoDeFechaYHora.format(new Date(instanteIso));
}

/** Instante ISO → "5 mar 2026, 3:30 p. m.", en hora de Bogotá. */
export function formatearFechaYHoraCorta(instanteIso: string): string {
  return formatoCortoDeFechaYHora.format(new Date(instanteIso));
}

/** 12500 → "12.500": una cantidad (no dinero) con el separador de miles de Colombia. */
export function formatearCantidad(cantidad: number): string {
  return formatoDeCantidad.format(cantidad);
}

/**
 * (1, "reserva", "reservas") → "1 reserva"; (3, ...) → "3 reservas"; (0, ...) → "0 reservas".
 * Único helper de plurales: reemplaza a describirCantidad (catálogo), al
 * "1 unidad" / "n unidades" del carrito y al que cuenta filas en el panel.
 */
export function pluralizarCantidad(cantidad: number, singular: string, plural: string): string {
  return `${cantidad} ${cantidad === 1 ? singular : plural}`;
}
