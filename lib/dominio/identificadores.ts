/**
 * Ids (uuid) de la base de datos: cómo comprobarlos y cómo mostrarlos a una
 * persona. Es el ÚNICO lugar donde viven esas dos reglas.
 */

/** Cuántos caracteres del uuid ve la persona: suficiente para leerlo o dictarlo por teléfono. */
export const LARGO_DEL_IDENTIFICADOR_CORTO = 8;

const FORMATO_DE_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Comprueba la forma de un id antes de enviarlo a la base: un texto cualquiera haría fallar a Postgres con un error técnico. */
export function esUuid(texto: string): boolean {
  return FORMATO_DE_UUID.test(texto);
}

/**
 * "3f2a9c1e-…" → "#3F2A9C1E". Reemplaza a los cuatro `id.slice(0, 8).toUpperCase()`
 * sueltos (pedidos, reservas, admin). Ya incluye el "#": escribe
 * `Pedido {identificadorCorto(id)}` y no `Pedido #{...}`.
 */
export function identificadorCorto(id: string): string {
  return `#${id.slice(0, LARGO_DEL_IDENTIFICADOR_CORTO).toUpperCase()}`;
}
