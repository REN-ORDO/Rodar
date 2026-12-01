import { CANTIDAD_MAXIMA_POR_LINEA } from "./constantes";
import type { LineaDeCarrito } from "./pedido";
import type { Producto } from "./producto";

/** Clave bajo la que el navegador guarda el carrito. */
export const CLAVE_DEL_CARRITO = "rodar.carrito";

/** Tope de productos distintos: protege la lectura de productos y el envío al servidor. */
export const MAXIMO_DE_LINEAS_EN_EL_CARRITO = 20;

/** Un slug es texto en minúscula con guiones ("trail-x1"); nada más entra al carrito. */
const FORMATO_DE_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type ProductosPorSlug = Record<string, Producto>;

/** Por qué una línea del carrito no se puede comprar tal como está. */
export type ProblemaDeLinea = "no_disponible" | "agotado" | "excede_existencias";

/**
 * Cuántas unidades de un producto caben en una línea del carrito: las que hay en
 * existencias, sin pasar de CANTIDAD_MAXIMA_POR_LINEA. Úsala para el máximo del
 * selector de cantidad en lugar de repetir el Math.min.
 */
export function cantidadMaximaDe(existencias: number): number {
  return Math.min(existencias, CANTIDAD_MAXIMA_POR_LINEA);
}

function limitarCantidad(cantidad: number, tope: number): number {
  return Math.min(Math.max(cantidad, 1), tope);
}

function esLineaDeCarrito(valor: unknown): valor is LineaDeCarrito {
  if (typeof valor !== "object" || valor === null) return false;
  const { slug, cantidad } = valor as Record<string, unknown>;
  return (
    typeof slug === "string" &&
    FORMATO_DE_SLUG.test(slug) &&
    typeof cantidad === "number" &&
    Number.isInteger(cantidad) &&
    cantidad >= 1
  );
}

/**
 * Convierte lo que haya en el almacenamiento en líneas válidas. Es defensiva
 * porque el navegador guarda texto que la persona (o una versión anterior de la
 * app) pudo alterar: lo inválido se descarta y las cantidades se limitan.
 */
export function normalizarLineasDelCarrito(valor: unknown): LineaDeCarrito[] {
  if (!Array.isArray(valor)) return [];

  const cantidadPorSlug = new Map<string, number>();
  for (const elemento of valor) {
    if (!esLineaDeCarrito(elemento)) continue;
    const cantidadAcumulada = cantidadPorSlug.get(elemento.slug) ?? 0;
    cantidadPorSlug.set(elemento.slug, limitarCantidad(cantidadAcumulada + elemento.cantidad, CANTIDAD_MAXIMA_POR_LINEA));
  }

  return [...cantidadPorSlug]
    .slice(0, MAXIMO_DE_LINEAS_EN_EL_CARRITO)
    .map(([slug, cantidad]) => ({ slug, cantidad }));
}

/**
 * Suma `cantidad` a la línea del producto (o la crea). El tope es lo que haya en
 * existencias, sin pasar de CANTIDAD_MAXIMA_POR_LINEA.
 */
export function agregarAlCarrito(
  lineas: LineaDeCarrito[],
  slug: string,
  cantidad: number,
  existencias: number,
): LineaDeCarrito[] {
  const tope = cantidadMaximaDe(existencias);
  const lineaExistente = lineas.find((linea) => linea.slug === slug);

  if (lineaExistente) {
    return lineas.map((linea) =>
      linea.slug === slug ? { slug, cantidad: limitarCantidad(linea.cantidad + cantidad, tope) } : linea,
    );
  }

  const hayLugarParaOtroProducto = lineas.length < MAXIMO_DE_LINEAS_EN_EL_CARRITO;
  if (!hayLugarParaOtroProducto || tope < 1) return lineas;
  return [...lineas, { slug, cantidad: limitarCantidad(cantidad, tope) }];
}

export function cambiarCantidadEnElCarrito(lineas: LineaDeCarrito[], slug: string, cantidad: number): LineaDeCarrito[] {
  return lineas.map((linea) =>
    linea.slug === slug ? { slug, cantidad: limitarCantidad(cantidad, CANTIDAD_MAXIMA_POR_LINEA) } : linea,
  );
}

export function quitarDelCarrito(lineas: LineaDeCarrito[], slug: string): LineaDeCarrito[] {
  return lineas.filter((linea) => linea.slug !== slug);
}

export function contarUnidadesDelCarrito(lineas: LineaDeCarrito[]): number {
  return lineas.reduce((unidades, linea) => unidades + linea.cantidad, 0);
}

export function indexarProductosPorSlug(productos: Producto[]): ProductosPorSlug {
  return Object.fromEntries(productos.map((producto) => [producto.slug, producto]));
}

/** null cuando la línea se puede comprar tal cual. */
export function detectarProblemaDeLinea(linea: LineaDeCarrito, producto: Producto | undefined): ProblemaDeLinea | null {
  if (!producto) return "no_disponible";
  if (producto.existencias < 1) return "agotado";
  if (linea.cantidad > producto.existencias) return "excede_existencias";
  return null;
}

export function hayProblemasEnElCarrito(lineas: LineaDeCarrito[], productosPorSlug: ProductosPorSlug): boolean {
  return lineas.some((linea) => detectarProblemaDeLinea(linea, productosPorSlug[linea.slug]) !== null);
}

/**
 * Total para mostrar en pantalla con los precios leídos del servidor. Es solo
 * informativo: al comprar, el servidor vuelve a calcularlo con la base de datos.
 * Las líneas con problema no suman.
 */
export function calcularTotalDelCarrito(lineas: LineaDeCarrito[], productosPorSlug: ProductosPorSlug): number {
  return lineas.reduce((total, linea) => {
    const producto = productosPorSlug[linea.slug];
    if (!producto) return total;
    return total + producto.precio * linea.cantidad;
  }, 0);
}
