/**
 * Traducción de mensajes técnicos (de Postgres o de Supabase Auth) a texto para
 * la persona. Cada área tiene su tabla de fragmentos y su mensaje general;
 * esta función es la única que sabe buscar.
 */

/**
 * Tabla "fragmento del mensaje técnico → texto para la persona". Se recorre en
 * el orden en que está escrita y gana la primera coincidencia: pon primero los
 * fragmentos específicos y al final los generales (como "password").
 */
export type TablaDeFragmentos = Readonly<Record<string, string>>;

/**
 * Devuelve el texto de la primera entrada de la tabla cuyo fragmento aparece en
 * el mensaje técnico, o `valorPorDefecto` si ninguna coincide. Ignora mayúsculas
 * porque Supabase Auth no garantiza cómo escribe sus mensajes.
 *
 *   traducirPorFragmento({ sin_permiso: "No tienes permiso." }, error.message, "Algo salió mal.")
 */
export function traducirPorFragmento(tabla: TablaDeFragmentos, mensaje: string, valorPorDefecto: string): string {
  const mensajeEnMinusculas = mensaje.toLowerCase();
  const fragmentoEncontrado = Object.keys(tabla).find((fragmento) =>
    mensajeEnMinusculas.includes(fragmento.toLowerCase()),
  );
  return fragmentoEncontrado ? tabla[fragmentoEncontrado] : valorPorDefecto;
}
