import { DIAS_MAXIMOS_DE_ALQUILER, HORAS_MAXIMAS_DE_ALQUILER } from "./constantes";
import type { Producto } from "./producto";
import { TIPO_DE_TARIFA, type TipoDeTarifa } from "./reserva";

/**
 * TODO lo que cambia entre alquilar por hora y alquilar por día, en una sola
 * tabla. Antes estaba repartido en el selector de tarifa, el paso de duración,
 * las fechas y el cálculo de precios; si mañana hay una tarifa por semana, se
 * añade una fila aquí y el resto del código la sigue.
 */

const HORAS_POR_DIA = 24;

export type DatosDeTarifa = {
  /** Nombre corto de la tarifa en el resumen de la reserva: "Por hora". */
  etiqueta: string;
  /** Nombre de la opción en el selector de tarifa: "Por horas". */
  nombreDeLaOpcion: string;
  /** Va detrás del precio: "COP 25.000 por hora". */
  sufijoDelPrecio: string;
  /** Pregunta del selector de duración: "¿Cuántas horas?". */
  preguntaDeDuracion: string;
  /** Cómo se llama un periodo: "hora" / "horas". */
  nombreDelPeriodo: { singular: string; plural: string };
  horasPorPeriodo: number;
  /** Cuántos periodos se pueden alquilar de una vez con esta tarifa. */
  periodosMaximos: number;
  /** El precio de un periodo del producto, o null si el producto no se alquila con esta tarifa. */
  leerPrecio: (producto: Producto) => number | null;
};

export const TARIFAS: Record<TipoDeTarifa, DatosDeTarifa> = {
  [TIPO_DE_TARIFA.POR_HORA]: {
    etiqueta: "Por hora",
    nombreDeLaOpcion: "Por horas",
    sufijoDelPrecio: "por hora",
    preguntaDeDuracion: "¿Cuántas horas?",
    nombreDelPeriodo: { singular: "hora", plural: "horas" },
    horasPorPeriodo: 1,
    periodosMaximos: HORAS_MAXIMAS_DE_ALQUILER,
    leerPrecio: (producto) => producto.precioDeAlquilerPorHora,
  },
  [TIPO_DE_TARIFA.POR_DIA]: {
    etiqueta: "Por día",
    nombreDeLaOpcion: "Por días",
    sufijoDelPrecio: "por día",
    preguntaDeDuracion: "¿Cuántos días?",
    nombreDelPeriodo: { singular: "día", plural: "días" },
    horasPorPeriodo: HORAS_POR_DIA,
    periodosMaximos: DIAS_MAXIMOS_DE_ALQUILER,
    leerPrecio: (producto) => producto.precioDeAlquilerPorDia,
  },
};

/** Cuántas horas dura un periodo de la tarifa (1 para hora, 24 para día). Única definición. */
export function horasPorPeriodo(tipoDeTarifa: TipoDeTarifa): number {
  return TARIFAS[tipoDeTarifa].horasPorPeriodo;
}
