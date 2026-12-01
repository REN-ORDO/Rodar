/**
 * Resultado de una operación que puede fallar por una razón de NEGOCIO.
 *
 * Política de errores de Rodar:
 * - Lo INESPERADO (la red cayó, la consulta a la base falló, falta configuración)
 *   se LANZA con `throw new Error("mensaje claro")`. Quien lo captura decide qué
 *   mostrar; en una página, `cargarOMostrarError` lo convierte en un EstadoDeError.
 * - Lo ESPERADO por las reglas del negocio (no hay bici libre, existencias
 *   insuficientes, nombre inválido) se DEVUELVE como `Resultado<T>`. No es una
 *   excepción: es una respuesta posible, y el tipo obliga a quien llama a
 *   manejarla antes de usar el valor.
 *
 * El `mensaje` ya está redactado para la persona (qué pasó y cómo seguir).
 *
 *   const resultado = await reservarBicicleta(solicitud);
 *   if (!resultado.ok) return fallo(resultado.mensaje);
 *   const reservaId = resultado.valor;
 */
export type Resultado<Valor> = { ok: true; valor: Valor } | { ok: false; mensaje: string };

/** Éxito sin nada que devolver: `ok()`. Con valor: `ok(reservaId)`. */
export function ok(): Resultado<void>;
export function ok<Valor>(valor: Valor): Resultado<Valor>;
export function ok(valor?: unknown): Resultado<unknown> {
  return { ok: true, valor };
}

/** Falla por una razón de negocio; `mensaje` es lo que leerá la persona. */
export function fallo(mensaje: string): Resultado<never> {
  return { ok: false, mensaje };
}
