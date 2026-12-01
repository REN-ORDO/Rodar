/**
 * Posiciones 1..cantidad para pintar esqueletos repetidos con una `key` estable:
 *
 *   {crearPosicionesDeEsqueletos(3).map((posicion) => <EsqueletoDeTarjetaDeBicicleta key={posicion} />)}
 */
export function crearPosicionesDeEsqueletos(cantidad: number): number[] {
  return Array.from({ length: cantidad }, (_, indice) => indice + 1);
}
