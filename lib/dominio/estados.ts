/**
 * Fabrica de guardas de tipo para uniones de textos (estados, categorías,
 * filtros). Una guarda responde "¿este texto que llegó de la URL, de un
 * formulario o de la base es de verdad uno de los valores conocidos?" y le
 * enseña a TypeScript el tipo exacto.
 *
 * Uso, junto a la definición del tipo:
 *
 *   export const ESTADO_PEDIDO = { CONFIRMADO: "confirmado", CANCELADO: "cancelado" } as const;
 *   export type EstadoDePedido = (typeof ESTADO_PEDIDO)[keyof typeof ESTADO_PEDIDO];
 *   export const esEstadoDePedido = esUnoDe(Object.values(ESTADO_PEDIDO));
 *
 *   if (esEstadoDePedido(textoDeLaUrl)) { ...textoDeLaUrl ya es EstadoDePedido... }
 */
export function esUnoDe<Valor extends string>(
  valoresPermitidos: readonly Valor[],
): (candidato: string | undefined) => candidato is Valor {
  return (candidato): candidato is Valor => valoresPermitidos.some((valor) => valor === candidato);
}
