/**
 * Lectura segura de lo que llega del navegador: campos de un FormData y
 * parámetros de la dirección (searchParams). ÚNICO lugar de estas lecturas.
 *
 * Un campo de formulario puede ser texto o un archivo, y un parámetro de la
 * dirección puede venir repetido o ausente. Las acciones y páginas de Rodar
 * solo esperan texto, así que todo lo demás se trata como vacío en vez de romper.
 */

/** Lo que Next entrega de la dirección (searchParams): cada parámetro puede venir repetido (lista) o ausente. */
export type ParametrosDeLaDireccion = Record<string, string | string[] | undefined>;

/** Texto del campo sin espacios sobrantes en los extremos, o "" si no existe. */
export function leerCampoDeTexto(datos: FormData, nombre: string): string {
  return leerCampoDeTextoExacto(datos, nombre).trim();
}

/** Igual, pero sin recortar: una contraseña puede llevar espacios a propósito. */
export function leerCampoDeTextoExacto(datos: FormData, nombre: string): string {
  const valor = datos.get(nombre);
  return typeof valor === "string" ? valor : "";
}

/** Todos los campos de texto del formulario como un objeto simple. */
export function convertirFormularioEnTextos(datos: FormData): Record<string, string> {
  const textos: Record<string, string> = {};
  datos.forEach((valor, nombre) => {
    if (typeof valor === "string") textos[nombre] = valor;
  });
  return textos;
}

/** Si un parámetro viene repetido (?estado=a&estado=b) se toma el primero. */
export function tomarPrimerValor(valor: string | string[] | undefined): string | undefined {
  return Array.isArray(valor) ? valor[0] : valor;
}
