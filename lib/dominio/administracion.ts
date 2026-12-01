import { esUnoDe } from "./estados";
import { pluralizarCantidad } from "./formato";
import type { Pedido } from "./pedido";
import type { RolDeUsuario } from "./perfil";
import type { Reserva } from "./reserva";
import type { EstadoDeUnidad } from "./unidadDeAlquiler";

/** Reglas y tipos del panel de administración (sin React ni Supabase). */

/** Tope razonable para una cifra de existencias escrita a mano: evita errores de dedo como 1000000. */
export const EXISTENCIAS_MAXIMAS_POR_PRODUCTO = 10_000;

/** Un listado del panel muestra como máximo estas filas; para más, se afina con los filtros. */
export const FILAS_MAXIMAS_EN_LISTADO_DE_ADMIN = 100;

/** "3 reservas." / "1 reserva." — y avisa cuando el listado se topó con el límite de filas. */
export function describirCantidadDeFilas(cantidad: number, singular: string, plural: string): string {
  const seTopoConElLimite = cantidad >= FILAS_MAXIMAS_EN_LISTADO_DE_ADMIN;
  if (seTopoConElLimite) return `Mostrando ${cantidad} ${plural}, las más recientes. Filtra por estado para afinar.`;
  return `${pluralizarCantidad(cantidad, singular, plural)}.`;
}

/** Números del panel principal. Todos salen de registros confirmados (ver admin_obtener_indicadores). */
export type IndicadoresDelPanel = {
  ventasDelMes: number;
  pedidosDelMes: number;
  reservasPorEntregar: number;
  reservasActivas: number;
  reservasCompletadasDelMes: number;
  ingresosPorAlquilerDelMes: number;
  unidadesEnMantenimiento: number;
};

export type PedidoDeAdmin = {
  pedido: Pedido;
  nombreDelCliente: string;
};

export type ReservaDeAdmin = {
  reserva: Reserva;
  nombreDelCliente: string;
  etiquetaDeLaUnidad: string;
  nombreDelProducto: string;
};

export type UnidadDeAdmin = {
  id: string;
  etiqueta: string;
  nombreDelProducto: string;
  estado: EstadoDeUnidad;
};

export type UsuarioDeAdmin = {
  id: string;
  nombreCompleto: string;
  correo: string;
  rol: RolDeUsuario;
};

/** Filtro de la lista de inventario: cada opción responde a una pregunta del administrador. */
export const FILTRO_DE_INVENTARIO = {
  TODOS: "todos",
  PUBLICADOS: "publicados",
  SIN_PUBLICAR: "sin_publicar",
  AGOTADOS: "agotados",
} as const;

export type FiltroDeInventario = (typeof FILTRO_DE_INVENTARIO)[keyof typeof FILTRO_DE_INVENTARIO];

export const ETIQUETA_DE_FILTRO_DE_INVENTARIO: Record<FiltroDeInventario, string> = {
  todos: "Todos los productos",
  publicados: "Publicados",
  sin_publicar: "Sin publicar",
  agotados: "Agotados",
};

export const esFiltroDeInventario = esUnoDe(Object.values(FILTRO_DE_INVENTARIO));

export const ETIQUETA_DE_ESTADO_DE_UNIDAD: Record<EstadoDeUnidad, string> = {
  disponible: "Disponible",
  en_mantenimiento: "En mantenimiento",
};

/** Quita tildes y mayúsculas para que "montana" encuentre "Montaña". */
function normalizarTextoParaBuscar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

/** ¿Alguno de los textos contiene lo que escribió la persona? Sin búsqueda, todo coincide. */
export function coincideConLaBusqueda(busqueda: string, ...textos: string[]): boolean {
  const buscado = normalizarTextoParaBuscar(busqueda);
  if (!buscado) return true;
  return textos.some((texto) => normalizarTextoParaBuscar(texto).includes(buscado));
}

type ProductoParaFiltrar = { estaPublicado: boolean; existencias: number };

export function cumpleElFiltroDeInventario(producto: ProductoParaFiltrar, filtro: FiltroDeInventario): boolean {
  if (filtro === FILTRO_DE_INVENTARIO.PUBLICADOS) return producto.estaPublicado;
  if (filtro === FILTRO_DE_INVENTARIO.SIN_PUBLICAR) return !producto.estaPublicado;
  if (filtro === FILTRO_DE_INVENTARIO.AGOTADOS) return producto.existencias === 0;
  return true;
}
