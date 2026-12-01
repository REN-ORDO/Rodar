import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { leerConfiguracionDeSupabase } from "@/lib/supabase/configuracion";
import { crearClientePublico } from "@/lib/supabase/publico";
import type { FiltrosDelCatalogo } from "@/lib/dominio/catalogo";
import { calcularConteosDelCatalogo, type ConteosDelCatalogo, type ResumenDeProducto } from "@/lib/dominio/conteosDelCatalogo";
import { sePuedeAlquilar, type CategoriaDeProducto, type Producto, type TipoDeProducto } from "@/lib/dominio/producto";
import type { FilaDeProducto } from "./filas";
import { traducirProducto } from "./traductores";

/**
 * Lecturas del catálogo. Son públicas (RLS solo deja ver productos
 * publicados), por eso usan el cliente sin sesión y se cachean un minuto: el
 * catálogo no cambia por visitante.
 *
 * Para refrescar antes (por ejemplo tras confirmar un pedido o editar existencias)
 * llama a updateTag(ETIQUETA_DE_CACHE_DE_PRODUCTOS) desde la Server Action.
 *
 * Sin variables de entorno de Supabase devuelven vacío (lista vacía o null) en
 * lugar de fallar: así la app compila y se ve sin base de datos. Si la consulta
 * falla de verdad, LANZAN un error con mensaje claro para que quien las llama
 * lo muestre (EstadoDeError).
 */
export const ETIQUETA_DE_CACHE_DE_PRODUCTOS = "productos";

export type FiltrosDeProductos = {
  categoria?: CategoriaDeProducto;
  tipo?: TipoDeProducto;
  /** Texto libre; se busca en nombre y descripción. */
  busqueda?: string;
  /** Pesos, inclusivo. */
  precioMinimo?: number;
  /** Pesos, inclusivo. */
  precioMaximo?: number;
};

/** Deja solo letras, números, espacios y guiones: evita romper el filtro .or() de PostgREST. */
function limpiarBusqueda(texto: string): string {
  return texto.replace(/[^\p{L}\p{N}\s-]/gu, " ").trim();
}

/** Condición .or() de PostgREST para la búsqueda de texto, o undefined si no hay nada que buscar. */
function crearCondicionDeBusqueda(texto: string | undefined): string | undefined {
  const busqueda = limpiarBusqueda(texto ?? "");
  if (!busqueda) return undefined;
  return `nombre.ilike.%${busqueda}%,descripcion.ilike.%${busqueda}%`;
}

export async function listarProductosPublicados(
  filtros: FiltrosDeProductos = {},
): Promise<Producto[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(ETIQUETA_DE_CACHE_DE_PRODUCTOS);

  if (!leerConfiguracionDeSupabase()) return [];

  const supabase = crearClientePublico();
  let consulta = supabase
    .from("productos")
    .select("*")
    .eq("esta_publicado", true)
    .order("creado_en", { ascending: true })
    .order("nombre", { ascending: true });

  if (filtros.categoria) consulta = consulta.eq("categoria", filtros.categoria);
  if (filtros.tipo) consulta = consulta.eq("tipo", filtros.tipo);
  if (filtros.precioMinimo !== undefined) consulta = consulta.gte("precio_cop", filtros.precioMinimo);
  if (filtros.precioMaximo !== undefined) consulta = consulta.lte("precio_cop", filtros.precioMaximo);

  const condicionDeBusqueda = crearCondicionDeBusqueda(filtros.busqueda);
  if (condicionDeBusqueda) consulta = consulta.or(condicionDeBusqueda);

  const { data, error } = await consulta.overrideTypes<FilaDeProducto[], { merge: false }>();
  if (error) throw new Error(`No se pudieron leer los productos: ${error.message}`);
  return data.map(traducirProducto);
}

/**
 * Una sola consulta liviana con los productos que coinciden con el texto
 * buscado. El texto es lo único que cambia la consulta; el resto de los
 * filtros se aplican en memoria al contar, así que los conteos de todas las
 * opciones comparten esta lectura (y su caché).
 */
async function leerResumenesDeProductos(busqueda: string): Promise<ResumenDeProducto[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(ETIQUETA_DE_CACHE_DE_PRODUCTOS);

  if (!leerConfiguracionDeSupabase()) return [];

  let consulta = crearClientePublico().from("productos").select("categoria, tipo, precio_cop").eq("esta_publicado", true);

  const condicionDeBusqueda = crearCondicionDeBusqueda(busqueda);
  if (condicionDeBusqueda) consulta = consulta.or(condicionDeBusqueda);

  const { data, error } = await consulta.overrideTypes<Pick<FilaDeProducto, "categoria" | "tipo" | "precio_cop">[], { merge: false }>();
  if (error) throw new Error(`No se pudieron contar los productos: ${error.message}`);
  return data.map((fila) => ({ categoria: fila.categoria, tipo: fila.tipo, precio: fila.precio_cop }));
}

/** Cuántos productos publicados habría al elegir cada categoría, tipo y techo de precio. */
export async function contarProductosPorOpcion(filtros: FiltrosDelCatalogo): Promise<ConteosDelCatalogo> {
  const resumenes = await leerResumenesDeProductos(filtros.busqueda);
  return calcularConteosDelCatalogo(resumenes, filtros);
}

export async function buscarProductoPorSlug(slug: string): Promise<Producto | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(ETIQUETA_DE_CACHE_DE_PRODUCTOS);

  if (!leerConfiguracionDeSupabase()) return null;

  const supabase = crearClientePublico();
  const { data, error } = await supabase
    .from("productos")
    .select("*")
    .eq("slug", slug)
    .eq("esta_publicado", true)
    .maybeSingle<FilaDeProducto>();

  if (error) throw new Error(`No se pudo leer el producto "${slug}": ${error.message}`);
  return data ? traducirProducto(data) : null;
}

/** Bicicletas publicadas que tienen tarifas de alquiler. */
export async function listarProductosAlquilables(): Promise<Producto[]> {
  const bicicletas = await listarProductosPublicados({ tipo: "bicicleta" });
  return bicicletas.filter(sePuedeAlquilar);
}
