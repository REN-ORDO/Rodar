/**
 * Datos de contacto del checkout. La compra es simulada: se piden para que el
 * flujo se parezca a uno real, pero no se guardan ni se cobra nada.
 */

export type ContactoDeEntrega = {
  nombre: string;
  telefono: string;
  direccion: string;
};

export type CampoDeContacto = keyof ContactoDeEntrega;

export type ErroresDeContacto = Partial<Record<CampoDeContacto, string>>;

const LARGO_MINIMO_DEL_NOMBRE = 3;
const LARGO_MINIMO_DE_LA_DIRECCION = 5;
const LARGO_MAXIMO_DE_UN_CAMPO = 120;
/** Un teléfono de Colombia (celular o fijo con indicativo) y los internacionales caben aquí. */
const DIGITOS_MINIMOS_DEL_TELEFONO = 7;
const DIGITOS_MAXIMOS_DEL_TELEFONO = 15;

const FORMATO_DE_TELEFONO = /^\+?[\d\s()-]+$/;

function contarDigitos(texto: string): number {
  return texto.replace(/\D/g, "").length;
}

function validarNombre(nombre: string): string | undefined {
  if (nombre.length < LARGO_MINIMO_DEL_NOMBRE) return `Escribe tu nombre completo (mínimo ${LARGO_MINIMO_DEL_NOMBRE} letras).`;
  if (nombre.length > LARGO_MAXIMO_DE_UN_CAMPO) return "El nombre es demasiado largo. Acórtalo un poco.";
  return undefined;
}

function validarTelefono(telefono: string): string | undefined {
  const digitos = contarDigitos(telefono);
  const tieneFormatoValido = FORMATO_DE_TELEFONO.test(telefono);
  const tieneLargoValido = digitos >= DIGITOS_MINIMOS_DEL_TELEFONO && digitos <= DIGITOS_MAXIMOS_DEL_TELEFONO;
  if (tieneFormatoValido && tieneLargoValido) return undefined;
  return "Escribe un teléfono válido, por ejemplo 300 123 4567.";
}

function validarDireccion(direccion: string): string | undefined {
  if (direccion.length < LARGO_MINIMO_DE_LA_DIRECCION) return "Escribe la dirección de entrega con calle y número.";
  if (direccion.length > LARGO_MAXIMO_DE_UN_CAMPO) return "La dirección es demasiado larga. Acórtala un poco.";
  return undefined;
}

/** Devuelve un mensaje por cada campo inválido; un objeto vacío significa que todo está bien. */
export function validarContactoDeEntrega(contacto: ContactoDeEntrega): ErroresDeContacto {
  const errores: ErroresDeContacto = {};

  const errorDelNombre = validarNombre(contacto.nombre);
  if (errorDelNombre) errores.nombre = errorDelNombre;

  const errorDelTelefono = validarTelefono(contacto.telefono);
  if (errorDelTelefono) errores.telefono = errorDelTelefono;

  const errorDeLaDireccion = validarDireccion(contacto.direccion);
  if (errorDeLaDireccion) errores.direccion = errorDeLaDireccion;

  return errores;
}
