import { esUnoDe } from "./estados";

export const CATEGORIAS_DE_PRODUCTO = ["montana", "ruta", "urbana"] as const;
export type CategoriaDeProducto = (typeof CATEGORIAS_DE_PRODUCTO)[number];

export const ETIQUETA_DE_CATEGORIA: Record<CategoriaDeProducto, string> = {
  montana: "Montaña",
  ruta: "Ruta",
  urbana: "Urbana",
};

export const TIPOS_DE_PRODUCTO = ["bicicleta", "accesorio"] as const;
export type TipoDeProducto = (typeof TIPOS_DE_PRODUCTO)[number];

export type Producto = {
  id: string;
  slug: string;
  nombre: string;
  categoria: CategoriaDeProducto;
  tipo: TipoDeProducto;
  descripcion: string;
  /** Texto corto bajo el nombre, por ejemplo "Montaña · Rin 29". */
  especificacion: string;
  /** Ruta dentro de /public, o null si todavía no hay foto. */
  rutaDeImagen: string | null;
  precio: number;
  /** null cuando el producto no se alquila. */
  precioDeAlquilerPorHora: number | null;
  precioDeAlquilerPorDia: number | null;
  /** Unidades disponibles para vender (las de alquiler se cuentan aparte). */
  existencias: number;
  estaPublicado: boolean;
};

export const esCategoriaDeProducto = esUnoDe(CATEGORIAS_DE_PRODUCTO);

export const esTipoDeProducto = esUnoDe(TIPOS_DE_PRODUCTO);

export function hayExistencias(producto: Producto): boolean {
  return producto.existencias > 0;
}

/** Producto que se alquila: las dos tarifas son números (no null). */
export type ProductoAlquilable = Producto & { precioDeAlquilerPorHora: number; precioDeAlquilerPorDia: number };

/**
 * Única regla de "se alquila": tiene las dos tarifas. Úsala en lugar de comparar los precios a mano.
 * Al ser un type guard, dentro del `if` TypeScript ya sabe que las tarifas no son null.
 */
export function sePuedeAlquilar(producto: Producto): producto is ProductoAlquilable {
  return producto.precioDeAlquilerPorHora !== null && producto.precioDeAlquilerPorDia !== null;
}
