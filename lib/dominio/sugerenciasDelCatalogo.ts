import {
  CLASES_DE_FILTRO,
  ETIQUETA_DE_CLASE_DE_FILTRO,
  ETIQUETA_DE_TIPO,
  LARGO_MAXIMO_DE_LA_BUSQUEDA,
  TOPES_DE_PRECIO_SUGERIDOS,
  describirFiltro,
  type ClaseDeFiltro,
  type FiltroDelCatalogo,
  type FiltrosDelCatalogo,
} from "./catalogo";
import type { ConteosDelCatalogo } from "./conteosDelCatalogo";
import { CATEGORIAS_DE_PRODUCTO, ETIQUETA_DE_CATEGORIA, TIPOS_DE_PRODUCTO } from "./producto";

export type SugerenciaDeFiltro = {
  id: string;
  filtro: FiltroDelCatalogo;
  /** Lo que se lee en la fila: "Montaña", "Hasta COP 2.000.000". */
  etiqueta: string;
  /** Productos que habría al elegirla. undefined cuando no se puede saber (búsqueda por nombre, precio escrito a mano). */
  cantidad: number | undefined;
};

export type GrupoDeSugerencias = {
  clase: ClaseDeFiltro;
  etiqueta: string;
  sugerencias: SugerenciaDeFiltro[];
};

/** Palabras que anuncian un filtro de precio: "has" ya sugiere los techos. */
const PALABRAS_DE_PRECIO = ["hasta", "precio", "menos"];

/** Precio escrito a mano: por debajo de esto es casi seguro que la persona sigue escribiendo la cifra. */
const PRECIO_MINIMO_ESCRITO_A_MANO = 1_000;

/** Minúsculas y sin tildes: "Montaña" se encuentra con "montana" y con "MONTAÑA". */
export function normalizarTexto(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

function extraerDigitos(texto: string): string {
  return texto.replace(/\D/g, "");
}

function coincideConLaEtiqueta(etiqueta: string, textoNormalizado: string): boolean {
  return normalizarTexto(etiqueta).includes(textoNormalizado);
}

function sugerirCategorias(textoNormalizado: string, filtros: FiltrosDelCatalogo, conteos: ConteosDelCatalogo): SugerenciaDeFiltro[] {
  return CATEGORIAS_DE_PRODUCTO.filter((categoria) => categoria !== filtros.categoria)
    .filter((categoria) => coincideConLaEtiqueta(ETIQUETA_DE_CATEGORIA[categoria], textoNormalizado))
    .map((categoria) => ({
      id: `categoria-${categoria}`,
      filtro: { clase: "categoria", categoria },
      etiqueta: ETIQUETA_DE_CATEGORIA[categoria],
      cantidad: conteos.porCategoria[categoria],
    }));
}

function sugerirTipos(textoNormalizado: string, filtros: FiltrosDelCatalogo, conteos: ConteosDelCatalogo): SugerenciaDeFiltro[] {
  return TIPOS_DE_PRODUCTO.filter((tipo) => tipo !== filtros.tipo)
    .filter((tipo) => coincideConLaEtiqueta(ETIQUETA_DE_TIPO[tipo], textoNormalizado))
    .map((tipo) => ({
      id: `tipo-${tipo}`,
      filtro: { clase: "tipo", tipo },
      etiqueta: ETIQUETA_DE_TIPO[tipo],
      cantidad: conteos.porTipo[tipo],
    }));
}

function crearSugerenciaDeTope(tope: number, cantidad: number | undefined): SugerenciaDeFiltro {
  const filtro: FiltroDelCatalogo = { clase: "precio", precioMinimo: undefined, precioMaximo: tope };
  return { id: `precio-${tope}`, filtro, etiqueta: describirFiltro(filtro), cantidad };
}

/** Con cifra, se sugieren los techos que empiezan igual ("2" → 2.000.000, 2.500.000); sin cifra, los que anuncia la palabra. */
function coincideElTopeConElTexto(tope: number, textoNormalizado: string): boolean {
  if (textoNormalizado === "") return true;
  const digitos = extraerDigitos(textoNormalizado);
  if (digitos !== "") return String(tope).startsWith(digitos);
  return PALABRAS_DE_PRECIO.some((palabra) => palabra.startsWith(textoNormalizado));
}

function sugerirPrecios(textoNormalizado: string, filtros: FiltrosDelCatalogo, conteos: ConteosDelCatalogo): SugerenciaDeFiltro[] {
  const sugerencias = conteos.porTopeDePrecio
    .filter(({ tope }) => tope !== filtros.precioMaximo)
    .filter(({ tope }) => coincideElTopeConElTexto(tope, textoNormalizado))
    .map(({ tope, cantidad }) => crearSugerenciaDeTope(tope, cantidad));

  const precioEscrito = Number(extraerDigitos(textoNormalizado));
  const esTopeSugerido = (TOPES_DE_PRECIO_SUGERIDOS as readonly number[]).includes(precioEscrito);
  const esPrecioEscritoAManoValido = precioEscrito >= PRECIO_MINIMO_ESCRITO_A_MANO && !esTopeSugerido;
  if (esPrecioEscritoAManoValido) sugerencias.push(crearSugerenciaDeTope(precioEscrito, undefined));

  return sugerencias;
}

function sugerirBusquedaPorNombre(texto: string): SugerenciaDeFiltro {
  const textoRecortado = texto.trim().slice(0, LARGO_MAXIMO_DE_LA_BUSQUEDA);
  return {
    id: "busqueda",
    filtro: { clase: "busqueda", texto: textoRecortado },
    etiqueta: `Buscar «${textoRecortado}»`,
    cantidad: undefined,
  };
}

/**
 * Sugerencias para lo que la persona escribe, ordenadas por tipo de filtro
 * (categoría, tipo, precio). Con texto, la última siempre es buscarlo por
 * nombre: así lo escrito nunca queda sin salida. Sin texto se ofrecen todas las
 * opciones que aún no están puestas.
 */
export function sugerirFiltros(texto: string, filtros: FiltrosDelCatalogo, conteos: ConteosDelCatalogo): SugerenciaDeFiltro[] {
  const textoNormalizado = normalizarTexto(texto);
  const sugerencias = [
    ...sugerirCategorias(textoNormalizado, filtros, conteos),
    ...sugerirTipos(textoNormalizado, filtros, conteos),
    ...sugerirPrecios(textoNormalizado, filtros, conteos),
  ];

  const hayTexto = textoNormalizado !== "";
  if (hayTexto) sugerencias.push(sugerirBusquedaPorNombre(texto));
  return sugerencias;
}

/** Junta las sugerencias por tipo de filtro, conservando el orden en que llegan. */
export function agruparSugerencias(sugerencias: SugerenciaDeFiltro[]): GrupoDeSugerencias[] {
  return CLASES_DE_FILTRO.map((clase) => ({
    clase,
    etiqueta: ETIQUETA_DE_CLASE_DE_FILTRO[clase],
    sugerencias: sugerencias.filter((sugerencia) => sugerencia.filtro.clase === clase),
  })).filter((grupo) => grupo.sugerencias.length > 0);
}
