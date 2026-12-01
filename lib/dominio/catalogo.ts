import {
  ETIQUETA_DE_CATEGORIA,
  esCategoriaDeProducto,
  esTipoDeProducto,
  type CategoriaDeProducto,
  type TipoDeProducto,
} from "./producto";
import { formatearPrecio } from "./formato";
import { tomarPrimerValor, type ParametrosDeLaDireccion } from "./lectorDeFormularios";
import { RUTAS } from "./rutas";

/**
 * Filtros del catálogo tal como viajan en la dirección:
 * /catalogo?q=trail&categoria=montana&tipo=bicicleta&precio_min=500000&precio_max=2000000
 */
export type FiltrosDelCatalogo = {
  busqueda: string;
  categoria: CategoriaDeProducto | undefined;
  tipo: TipoDeProducto | undefined;
  /** Inclusivo. undefined = sin piso. */
  precioMinimo: number | undefined;
  /** Inclusivo. undefined = sin techo. */
  precioMaximo: number | undefined;
};

export const FILTROS_VACIOS: FiltrosDelCatalogo = {
  busqueda: "",
  categoria: undefined,
  tipo: undefined,
  precioMinimo: undefined,
  precioMaximo: undefined,
};

export const PARAMETRO_DE_BUSQUEDA = "q";
export const PARAMETRO_DE_CATEGORIA = "categoria";
export const PARAMETRO_DE_TIPO = "tipo";
export const PARAMETRO_DE_PRECIO_MINIMO = "precio_min";
export const PARAMETRO_DE_PRECIO_MAXIMO = "precio_max";

export const LARGO_MAXIMO_DE_LA_BUSQUEDA = 80;

/** Un precio en la dirección por encima de esto se ignora: es un error o un intento de abuso, no una búsqueda real. */
const PRECIO_MAXIMO_ACEPTADO_EN_LA_DIRECCION = 1_000_000_000;

/** Límite superior del control de rango: con el tirador al tope no hay techo ("3.000.000+"). */
export const PRECIO_MAXIMO_DEL_RANGO = 3_000_000;
export const PASO_DEL_RANGO_DE_PRECIO = 50_000;

/** Techos que se sugieren como "Hasta COP X". */
export const TOPES_DE_PRECIO_SUGERIDOS = [100_000, 500_000, 1_500_000, 2_000_000, 2_500_000] as const;

export const ETIQUETA_DE_TIPO: Record<TipoDeProducto, string> = {
  bicicleta: "Bicicletas",
  accesorio: "Accesorios",
};

/** Un filtro por vez: lo que se muestra como chip y lo que se sugiere al escribir. */
export type FiltroDelCatalogo =
  | { clase: "categoria"; categoria: CategoriaDeProducto }
  | { clase: "tipo"; tipo: TipoDeProducto }
  | { clase: "precio"; precioMinimo: number | undefined; precioMaximo: number | undefined }
  | { clase: "busqueda"; texto: string };

export type ClaseDeFiltro = FiltroDelCatalogo["clase"];

export const CLASES_DE_FILTRO: readonly ClaseDeFiltro[] = ["categoria", "tipo", "precio", "busqueda"];

export const ETIQUETA_DE_CLASE_DE_FILTRO: Record<ClaseDeFiltro, string> = {
  categoria: "Categoría",
  tipo: "Tipo",
  precio: "Precio",
  busqueda: "Nombre",
};

function leerPrecio(valor: string | undefined): number | undefined {
  if (valor === undefined || !/^\d+$/.test(valor)) return undefined;
  const precio = Number(valor);
  const esPrecioValido = precio > 0 && precio <= PRECIO_MAXIMO_ACEPTADO_EN_LA_DIRECCION;
  return esPrecioValido ? precio : undefined;
}

/** Si el mínimo quedó por encima del máximo, los intercambia en vez de dejar un rango imposible. */
export function ordenarRangoDePrecio(
  precioMinimo: number | undefined,
  precioMaximo: number | undefined,
): Pick<FiltrosDelCatalogo, "precioMinimo" | "precioMaximo"> {
  const estaInvertido = precioMinimo !== undefined && precioMaximo !== undefined && precioMinimo > precioMaximo;
  return estaInvertido ? { precioMinimo: precioMaximo, precioMaximo: precioMinimo } : { precioMinimo, precioMaximo };
}

/**
 * Lee los filtros de la dirección. Todo lo que no se reconoce (una categoría
 * inventada, un texto larguísimo, un precio que no es número) se ignora en vez
 * de romper la página.
 */
export function leerFiltrosDelCatalogo(parametros: ParametrosDeLaDireccion): FiltrosDelCatalogo {
  const categoria = tomarPrimerValor(parametros[PARAMETRO_DE_CATEGORIA]);
  const tipo = tomarPrimerValor(parametros[PARAMETRO_DE_TIPO]);
  const busqueda = tomarPrimerValor(parametros[PARAMETRO_DE_BUSQUEDA]) ?? "";
  const rangoDePrecio = ordenarRangoDePrecio(
    leerPrecio(tomarPrimerValor(parametros[PARAMETRO_DE_PRECIO_MINIMO])),
    leerPrecio(tomarPrimerValor(parametros[PARAMETRO_DE_PRECIO_MAXIMO])),
  );

  return {
    busqueda: busqueda.trim().slice(0, LARGO_MAXIMO_DE_LA_BUSQUEDA),
    categoria: esCategoriaDeProducto(categoria) ? categoria : undefined,
    tipo: esTipoDeProducto(tipo) ? tipo : undefined,
    ...rangoDePrecio,
  };
}

/** /catalogo con los filtros en la dirección; sin filtros, /catalogo a secas. */
export function construirRutaDelCatalogo(filtros: FiltrosDelCatalogo): string {
  const parametros = new URLSearchParams();
  if (filtros.busqueda) parametros.set(PARAMETRO_DE_BUSQUEDA, filtros.busqueda);
  if (filtros.categoria) parametros.set(PARAMETRO_DE_CATEGORIA, filtros.categoria);
  if (filtros.tipo) parametros.set(PARAMETRO_DE_TIPO, filtros.tipo);
  if (filtros.precioMinimo !== undefined) parametros.set(PARAMETRO_DE_PRECIO_MINIMO, String(filtros.precioMinimo));
  if (filtros.precioMaximo !== undefined) parametros.set(PARAMETRO_DE_PRECIO_MAXIMO, String(filtros.precioMaximo));

  const consulta = parametros.toString();
  return consulta ? `${RUTAS.catalogo}?${consulta}` : RUTAS.catalogo;
}

export function hayFiltroDePrecio(filtros: FiltrosDelCatalogo): boolean {
  return filtros.precioMinimo !== undefined || filtros.precioMaximo !== undefined;
}

/** Los filtros puestos, en orden fijo. El precio (mínimo y máximo) cuenta como uno solo. */
export function listarFiltrosActivos(filtros: FiltrosDelCatalogo): FiltroDelCatalogo[] {
  const activos: FiltroDelCatalogo[] = [];
  if (filtros.categoria) activos.push({ clase: "categoria", categoria: filtros.categoria });
  if (filtros.tipo) activos.push({ clase: "tipo", tipo: filtros.tipo });
  if (hayFiltroDePrecio(filtros)) {
    activos.push({ clase: "precio", precioMinimo: filtros.precioMinimo, precioMaximo: filtros.precioMaximo });
  }
  if (filtros.busqueda) activos.push({ clase: "busqueda", texto: filtros.busqueda });
  return activos;
}

export function contarFiltrosActivos(filtros: FiltrosDelCatalogo): number {
  return listarFiltrosActivos(filtros).length;
}

/** Agrega un filtro. Categoría, tipo y búsqueda reemplazan al anterior; en el precio solo cambia el extremo que trae. */
export function agregarFiltro(filtros: FiltrosDelCatalogo, filtro: FiltroDelCatalogo): FiltrosDelCatalogo {
  switch (filtro.clase) {
    case "categoria":
      return { ...filtros, categoria: filtro.categoria };
    case "tipo":
      return { ...filtros, tipo: filtro.tipo };
    case "busqueda":
      return { ...filtros, busqueda: filtro.texto.trim().slice(0, LARGO_MAXIMO_DE_LA_BUSQUEDA) };
    case "precio":
      return {
        ...filtros,
        ...ordenarRangoDePrecio(
          filtro.precioMinimo ?? filtros.precioMinimo,
          filtro.precioMaximo ?? filtros.precioMaximo,
        ),
      };
  }
}

export function quitarFiltro(filtros: FiltrosDelCatalogo, filtro: FiltroDelCatalogo): FiltrosDelCatalogo {
  switch (filtro.clase) {
    case "categoria":
      return { ...filtros, categoria: undefined };
    case "tipo":
      return { ...filtros, tipo: undefined };
    case "busqueda":
      return { ...filtros, busqueda: "" };
    case "precio":
      return { ...filtros, precioMinimo: undefined, precioMaximo: undefined };
  }
}

function describirRangoDePrecio(precioMinimo: number | undefined, precioMaximo: number | undefined): string {
  if (precioMinimo !== undefined && precioMaximo !== undefined) {
    return `${formatearPrecio(precioMinimo)} – ${formatearPrecio(precioMaximo)}`;
  }
  if (precioMaximo !== undefined) return `Hasta ${formatearPrecio(precioMaximo)}`;
  if (precioMinimo !== undefined) return `Desde ${formatearPrecio(precioMinimo)}`;
  return "";
}

/** Texto del chip: "Montaña", "Hasta COP 2.000.000", "Nombre: «trail»". */
export function describirFiltro(filtro: FiltroDelCatalogo): string {
  switch (filtro.clase) {
    case "categoria":
      return ETIQUETA_DE_CATEGORIA[filtro.categoria];
    case "tipo":
      return ETIQUETA_DE_TIPO[filtro.tipo];
    case "precio":
      return describirRangoDePrecio(filtro.precioMinimo, filtro.precioMaximo);
    case "busqueda":
      return `${ETIQUETA_DE_CLASE_DE_FILTRO.busqueda}: «${filtro.texto}»`;
  }
}
