import type { ProblemaDeLinea } from "./carrito";
import { RUTAS } from "./rutas";

/**
 * Traducción, en UN solo lugar, de los mensajes con los que la función SQL
 * crear_pedido rechaza una compra (supabase/migrations/0002_compra.sql).
 */

export type MotivoDeRechazoDeCompra =
  | "no_autenticado"
  | "carrito_vacio"
  | "cantidad_invalida"
  | "producto_no_encontrado"
  | "existencias_insuficientes"
  | "desconocido";

export type RechazoDeCompra = {
  motivo: MotivoDeRechazoDeCompra;
  /** Producto al que se refiere el rechazo, cuando el mensaje lo trae. */
  slug: string | null;
};

const MOTIVOS_CONOCIDOS: Exclude<MotivoDeRechazoDeCompra, "desconocido">[] = [
  "no_autenticado",
  "carrito_vacio",
  "cantidad_invalida",
  "producto_no_encontrado",
  "existencias_insuficientes",
];

const SEPARADOR_DE_SLUG = ":";

/** "existencias_insuficientes:trail-x1" → { motivo: "existencias_insuficientes", slug: "trail-x1" } */
export function interpretarRechazoDeCompra(mensajeDeLaBase: string): RechazoDeCompra {
  const [codigo, slug] = mensajeDeLaBase.trim().split(SEPARADOR_DE_SLUG);
  const motivo = MOTIVOS_CONOCIDOS.find((motivoConocido) => motivoConocido === codigo);
  if (!motivo) return { motivo: "desconocido", slug: null };
  return { motivo, slug: slug || null };
}

const PROBLEMAS_DEL_CARRITO_EN_LA_COMPRA = ["existencias_insuficientes", "producto_no_encontrado", "cantidad_invalida"] as const;

/** Motivos que se resuelven en el carrito (cambiar o quitar un producto). */
export type ProblemaDelCarritoEnLaCompra = (typeof PROBLEMAS_DEL_CARRITO_EN_LA_COMPRA)[number];

export const PARAMETRO_DE_PROBLEMA = "problema";
export const PARAMETRO_DE_PRODUCTO = "producto";

export function esProblemaDelCarritoEnLaCompra(valor: string | undefined): valor is ProblemaDelCarritoEnLaCompra {
  return PROBLEMAS_DEL_CARRITO_EN_LA_COMPRA.some((problema) => problema === valor);
}

/** Dirección del carrito que explica qué producto impidió la compra. */
export function rutaDelCarritoConProblema(problema: ProblemaDelCarritoEnLaCompra, slug: string): string {
  const parametros = new URLSearchParams({ [PARAMETRO_DE_PROBLEMA]: problema, [PARAMETRO_DE_PRODUCTO]: slug });
  return `${RUTAS.carrito}?${parametros.toString()}`;
}

const NOMBRE_DE_PRODUCTO_DESCONOCIDO = "un producto";

/**
 * Texto de cada problema de una línea del carrito. Es un Record sobre el tipo
 * cerrado ProblemaDeLinea: si se agrega un problema nuevo, TypeScript obliga a redactarlo aquí.
 */
const EXPLICACION_DE_PROBLEMA_DE_LINEA: Record<ProblemaDeLinea, (existencias: number) => string> = {
  no_disponible: () => "Este producto ya no está disponible. Quítalo para continuar.",
  agotado: () => "Este producto se agotó. Quítalo para continuar.",
  excede_existencias: (existencias) => `Solo quedan ${existencias} unidades. Baja la cantidad para continuar.`,
};

/** Qué le pasa a una línea del carrito y cómo arreglarlo. `existencias` solo importa si piden más de las que hay. */
export function explicarProblemaDeLinea(problema: ProblemaDeLinea, existencias: number): string {
  return EXPLICACION_DE_PROBLEMA_DE_LINEA[problema](existencias);
}

const MENSAJE_DE_COMPRA_RECHAZADA_POR_PROBLEMA: Record<ProblemaDelCarritoEnLaCompra, (nombre: string) => string> = {
  existencias_insuficientes: (nombre) =>
    `No quedan suficientes unidades de ${nombre}. Baja la cantidad o quítala y vuelve a intentarlo. No se cobró nada.`,
  producto_no_encontrado: (nombre) =>
    `${nombre} ya no está a la venta. Quítalo del carrito y vuelve a intentarlo. No se cobró nada.`,
  cantidad_invalida: (nombre) => `La cantidad de ${nombre} no es válida. Ajústala y vuelve a intentarlo. No se cobró nada.`,
};

/**
 * Por qué el checkout devolvió a la persona al carrito. `nombreDelProducto` es
 * undefined cuando el producto ya no está en el catálogo.
 */
export function redactarMensajeDeCompraRechazada(
  problema: ProblemaDelCarritoEnLaCompra,
  nombreDelProducto: string | undefined,
): string {
  return MENSAJE_DE_COMPRA_RECHAZADA_POR_PROBLEMA[problema](nombreDelProducto ?? NOMBRE_DE_PRODUCTO_DESCONOCIDO);
}
