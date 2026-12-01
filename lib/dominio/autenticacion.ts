import { CAMPOS_DE_AUTENTICACION } from "./camposDeFormulario";
import { tomarPrimerValor } from "./lectorDeFormularios";
import { rutaSeguraODefecto } from "./rutas";
import { traducirPorFragmento, type TablaDeFragmentos } from "./traduccionDeErrores";

/** Reglas puras de los formularios de acceso: sin React ni Supabase. */

export const MINIMO_DE_CARACTERES_DE_CONTRASENA = 8;

const MINIMO_DE_CARACTERES_DEL_NOMBRE = 2;
const MAXIMO_DE_CARACTERES_DEL_NOMBRE = 80;

/** Revisión básica de forma: algo@algo.algo. Supabase hace la validación final. */
const FORMATO_DE_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function esCorreoValido(correo: string): boolean {
  return FORMATO_DE_CORREO.test(correo);
}

export function esNombreValido(nombre: string): boolean {
  return nombre.length >= MINIMO_DE_CARACTERES_DEL_NOMBRE && nombre.length <= MAXIMO_DE_CARACTERES_DEL_NOMBRE;
}

export function esContrasenaValida(contrasena: string): boolean {
  return contrasena.length >= MINIMO_DE_CARACTERES_DE_CONTRASENA;
}

export const MENSAJE_DE_CORREO_INVALIDO = "Escribe un correo válido, por ejemplo nombre@correo.com.";

export const MENSAJE_DE_NOMBRE_INVALIDO =
  `Escribe tu nombre completo (entre ${MINIMO_DE_CARACTERES_DEL_NOMBRE} y ${MAXIMO_DE_CARACTERES_DEL_NOMBRE} letras).`;

export const MENSAJE_DE_CONTRASENA_CORTA =
  `La contraseña debe tener al menos ${MINIMO_DE_CARACTERES_DE_CONTRASENA} caracteres.`;

export const MENSAJE_DE_CONTRASENA_VACIA = "Escribe tu contraseña.";

export const MENSAJE_DE_CORREO_YA_REGISTRADO = "Ya existe una cuenta con ese correo. Inicia sesión o usa otro correo.";

export const MENSAJE_SIN_CONFIGURACION =
  "Todavía no podemos conectar con la cuenta: falta configurar el servicio. Inténtalo más tarde.";

/** Errores por campo: la clave es el `name` del campo (CAMPOS_DE_AUTENTICACION). */
export type ErroresPorCampo = Record<string, string>;

export function validarInicioDeSesion(correo: string, contrasena: string): ErroresPorCampo {
  const errores: ErroresPorCampo = {};
  if (!esCorreoValido(correo)) errores[CAMPOS_DE_AUTENTICACION.CORREO] = MENSAJE_DE_CORREO_INVALIDO;
  if (!contrasena) errores[CAMPOS_DE_AUTENTICACION.CONTRASENA] = MENSAJE_DE_CONTRASENA_VACIA;
  return errores;
}

export function validarRegistro(nombre: string, correo: string, contrasena: string): ErroresPorCampo {
  const errores: ErroresPorCampo = {};
  if (!esNombreValido(nombre)) errores[CAMPOS_DE_AUTENTICACION.NOMBRE_COMPLETO] = MENSAJE_DE_NOMBRE_INVALIDO;
  if (!esCorreoValido(correo)) errores[CAMPOS_DE_AUTENTICACION.CORREO] = MENSAJE_DE_CORREO_INVALIDO;
  if (!esContrasenaValida(contrasena)) errores[CAMPOS_DE_AUTENTICACION.CONTRASENA] = MENSAJE_DE_CONTRASENA_CORTA;
  return errores;
}

export function validarNombreDelPerfil(nombre: string): ErroresPorCampo {
  return esNombreValido(nombre) ? {} : { [CAMPOS_DE_AUTENTICACION.NOMBRE_COMPLETO]: MENSAJE_DE_NOMBRE_INVALIDO };
}

export function hayErrores(errores: ErroresPorCampo): boolean {
  return Object.keys(errores).length > 0;
}

/**
 * A dónde ir después de entrar: la ruta pedida si es interna y segura (evita
 * "open redirect") y, si no, la cuenta.
 */
export function rutaDeDestinoTrasAcceder(siguiente: string | null | undefined): string {
  return rutaSeguraODefecto(siguiente);
}

/** Valor crudo del parámetro ?siguiente= de la URL → destino seguro. */
export function leerRutaSiguiente(valor: string | string[] | undefined): string {
  return rutaDeDestinoTrasAcceder(tomarPrimerValor(valor));
}

/**
 * Texto de Supabase Auth → mensaje claro. Se reconoce por fragmentos del
 * mensaje (en inglés) porque Auth no devuelve un código estable en todos los casos.
 */
const MENSAJES_DE_AUTENTICACION: TablaDeFragmentos = {
  "invalid login credentials": "El correo o la contraseña no coinciden. Revísalos e inténtalo otra vez.",
  "email not confirmed": "Aún no has confirmado tu correo. Abre el mensaje que te enviamos y pulsa el enlace.",
  "already registered": MENSAJE_DE_CORREO_YA_REGISTRADO,
  "rate limit": "Hiciste muchos intentos seguidos. Espera unos minutos e inténtalo de nuevo.",
  // El más general va al final: "password" aparece en muchos mensajes.
  password: MENSAJE_DE_CONTRASENA_CORTA,
};

const MENSAJE_GENERAL_DE_AUTENTICACION =
  "No pudimos completar la solicitud. Revisa tu conexión e inténtalo de nuevo.";

export function traducirErrorDeAutenticacion(mensajeDeAuth: string): string {
  return traducirPorFragmento(MENSAJES_DE_AUTENTICACION, mensajeDeAuth, MENSAJE_GENERAL_DE_AUTENTICACION);
}
