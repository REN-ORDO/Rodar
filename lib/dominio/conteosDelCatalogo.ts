import { TOPES_DE_PRECIO_SUGERIDOS, type FiltrosDelCatalogo } from "./catalogo";
import {
  CATEGORIAS_DE_PRODUCTO,
  TIPOS_DE_PRODUCTO,
  type CategoriaDeProducto,
  type TipoDeProducto,
} from "./producto";

/** Lo mínimo de un producto que hace falta para contar: ya viene filtrado por la búsqueda de texto. */
export type ResumenDeProducto = {
  categoria: CategoriaDeProducto;
  tipo: TipoDeProducto;
  precio: number;
};

/**
 * Cuántos productos habría al elegir cada opción, manteniendo los demás filtros.
 * Cada conteo ignora el filtro de su propia faceta: así "Ruta (2)" dice cuántos
 * habría al elegir Ruta aunque ahora esté puesta Montaña.
 */
export type ConteosDelCatalogo = {
  /** Productos que cumplen todos los filtros puestos. */
  total: number;
  porCategoria: Record<CategoriaDeProducto, number>;
  porTipo: Record<TipoDeProducto, number>;
  porTopeDePrecio: { tope: number; cantidad: number }[];
};

type Condicion = (producto: ResumenDeProducto) => boolean;

function crearCondicionDeCategoria({ categoria }: FiltrosDelCatalogo): Condicion {
  return (producto) => categoria === undefined || producto.categoria === categoria;
}

function crearCondicionDeTipo({ tipo }: FiltrosDelCatalogo): Condicion {
  return (producto) => tipo === undefined || producto.tipo === tipo;
}

function crearCondicionDePrecio({ precioMinimo, precioMaximo }: FiltrosDelCatalogo): Condicion {
  return (producto) =>
    (precioMinimo === undefined || producto.precio >= precioMinimo) &&
    (precioMaximo === undefined || producto.precio <= precioMaximo);
}

function contarQueCumplen(productos: ResumenDeProducto[], ...condiciones: Condicion[]): number {
  return productos.filter((producto) => condiciones.every((cumple) => cumple(producto))).length;
}

function contarPorClave<Clave extends string>(
  claves: readonly Clave[],
  contarDeLaClave: (clave: Clave) => number,
): Record<Clave, number> {
  return Object.fromEntries(claves.map((clave) => [clave, contarDeLaClave(clave)])) as Record<Clave, number>;
}

export function calcularConteosDelCatalogo(productos: ResumenDeProducto[], filtros: FiltrosDelCatalogo): ConteosDelCatalogo {
  const cumpleCategoria = crearCondicionDeCategoria(filtros);
  const cumpleTipo = crearCondicionDeTipo(filtros);
  const cumplePrecio = crearCondicionDePrecio(filtros);
  // Al sugerir "Hasta X" el techo actual se reemplaza; el piso se conserva.
  const cumplePisoDePrecio = crearCondicionDePrecio({ ...filtros, precioMaximo: undefined });

  return {
    total: contarQueCumplen(productos, cumpleCategoria, cumpleTipo, cumplePrecio),
    porCategoria: contarPorClave(CATEGORIAS_DE_PRODUCTO, (categoria) =>
      contarQueCumplen(productos, cumpleTipo, cumplePrecio, (producto) => producto.categoria === categoria),
    ),
    porTipo: contarPorClave(TIPOS_DE_PRODUCTO, (tipo) =>
      contarQueCumplen(productos, cumpleCategoria, cumplePrecio, (producto) => producto.tipo === tipo),
    ),
    porTopeDePrecio: TOPES_DE_PRECIO_SUGERIDOS.map((tope) => ({
      tope,
      cantidad: contarQueCumplen(productos, cumpleCategoria, cumpleTipo, cumplePisoDePrecio, (producto) => producto.precio <= tope),
    })),
  };
}
