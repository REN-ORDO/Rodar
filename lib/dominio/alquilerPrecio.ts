import { TARIFAS } from "./alquilerTarifas";
import { pluralizarCantidad } from "./formato";
import { sePuedeAlquilar, type Producto } from "./producto";
import { TIPO_DE_TARIFA, type TipoDeTarifa } from "./reserva";

/** Las dos tarifas de una bicicleta alquilable, en pesos. */
export type TarifasDeAlquiler = {
  porHora: number;
  porDia: number;
};

type ProductoAlquilable = Producto & { precioDeAlquilerPorHora: number; precioDeAlquilerPorDia: number };

/**
 * `sePuedeAlquilar` es la única regla de "se alquila"; esta guarda solo se la
 * enseña a TypeScript para poder leer los dos precios sin comprobar null otra vez.
 */
function esAlquilable(producto: Producto): producto is ProductoAlquilable {
  return sePuedeAlquilar(producto);
}

/** Las tarifas del producto, o null si no se alquila. */
export function leerTarifasDeAlquiler(producto: Producto): TarifasDeAlquiler | null {
  if (!esAlquilable(producto)) return null;
  return { porHora: producto.precioDeAlquilerPorHora, porDia: producto.precioDeAlquilerPorDia };
}

/** Cuántos periodos (horas o días) se pueden alquilar de una vez con esa tarifa. */
export function maximoDePeriodos(tipoDeTarifa: TipoDeTarifa): number {
  return TARIFAS[tipoDeTarifa].periodosMaximos;
}

export function esCantidadDePeriodosValida(tipoDeTarifa: TipoDeTarifa, cantidadDePeriodos: number): boolean {
  const esEntero = Number.isInteger(cantidadDePeriodos);
  return esEntero && cantidadDePeriodos >= 1 && cantidadDePeriodos <= maximoDePeriodos(tipoDeTarifa);
}

export function tarifaDelPeriodo(tarifas: TarifasDeAlquiler, tipoDeTarifa: TipoDeTarifa): number {
  return tipoDeTarifa === TIPO_DE_TARIFA.POR_HORA ? tarifas.porHora : tarifas.porDia;
}

/**
 * Total que se muestra mientras la persona elige. Es solo informativo: el
 * total que se cobra lo recalcula la función SQL crear_reserva con las
 * tarifas de la base.
 */
export function calcularTotalDeAlquiler(
  tarifas: TarifasDeAlquiler,
  tipoDeTarifa: TipoDeTarifa,
  cantidadDePeriodos: number,
): number {
  return tarifaDelPeriodo(tarifas, tipoDeTarifa) * cantidadDePeriodos;
}

/** (hora, 3) → "3 horas"; (dia, 1) → "1 día". */
export function describirDuracion(tipoDeTarifa: TipoDeTarifa, cantidadDePeriodos: number): string {
  const { singular, plural } = TARIFAS[tipoDeTarifa].nombreDelPeriodo;
  return pluralizarCantidad(cantidadDePeriodos, singular, plural);
}
