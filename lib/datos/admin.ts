import "server-only";
import { crearClienteDeServidor } from "@/lib/supabase/servidor";
import {
  FILAS_MAXIMAS_EN_LISTADO_DE_ADMIN,
  type IndicadoresDelPanel,
  type PedidoDeAdmin,
  type ReservaDeAdmin,
  type UnidadDeAdmin,
  type UsuarioDeAdmin,
} from "@/lib/dominio/administracion";
import type { EstadoDePedido } from "@/lib/dominio/pedido";
import type { Producto } from "@/lib/dominio/producto";
import type { EstadoDeReserva } from "@/lib/dominio/reserva";
import type {
  FilaDeIndicadores,
  FilaDePedidoConCliente,
  FilaDeProducto,
  FilaDeReservaConDetalle,
  FilaDeUnidadConProducto,
  FilaDeUsuarioDeAdmin,
} from "./filas";
import {
  traducirIndicadores,
  traducirPedidoDeAdmin,
  traducirProducto,
  traducirReservaDeAdmin,
  traducirUnidadDeAdmin,
  traducirUsuarioDeAdmin,
} from "./traductores";

/**
 * Lecturas del panel de administración. Corren con la sesión de quien visita
 * (cookies), así que RLS decide qué ve: solo el administrador lee todos los
 * pedidos, reservas y unidades. Quien las llame debe haber pasado antes por
 * exigirAdministrador() y estar dentro de <Suspense>.
 *
 * Si una consulta falla LANZAN un error con mensaje claro para que la página
 * muestre un EstadoDeError.
 */

export async function obtenerIndicadoresDelPanel(): Promise<IndicadoresDelPanel> {
  const supabase = await crearClienteDeServidor();
  const { data, error } = await supabase.rpc("admin_obtener_indicadores");

  if (error) throw new Error(`No se pudieron calcular los indicadores: ${error.message}`);

  // La función devuelve una tabla de una sola fila; el cliente sin tipos la entrega como any.
  const filas: FilaDeIndicadores[] = data ?? [];
  const fila = filas[0];
  if (!fila) throw new Error("No se pudieron calcular los indicadores: la base no devolvió datos.");

  return traducirIndicadores(fila);
}

export async function listarUsuariosParaAdmin(): Promise<UsuarioDeAdmin[]> {
  const supabase = await crearClienteDeServidor();
  const { data, error } = await supabase.rpc("admin_listar_usuarios");

  if (error) throw new Error(`No se pudieron leer los usuarios: ${error.message}`);

  // Como en los indicadores: la función devuelve una tabla y el cliente sin tipos la entrega como any.
  const filas: FilaDeUsuarioDeAdmin[] = data ?? [];
  return filas.map(traducirUsuarioDeAdmin);
}

/** Todos los productos, publicados o no. La búsqueda y los filtros se aplican después, en lib/dominio. */
export async function listarProductosParaInventario(): Promise<Producto[]> {
  const supabase = await crearClienteDeServidor();
  const { data, error } = await supabase
    .from("productos")
    .select("*")
    .order("nombre", { ascending: true })
    .overrideTypes<FilaDeProducto[], { merge: false }>();

  if (error) throw new Error(`No se pudo leer el inventario: ${error.message}`);
  return data.map(traducirProducto);
}

export async function listarUnidadesParaInventario(): Promise<UnidadDeAdmin[]> {
  const supabase = await crearClienteDeServidor();
  const { data, error } = await supabase
    .from("unidades_de_alquiler")
    .select("*, productos(nombre)")
    .order("etiqueta", { ascending: true })
    .overrideTypes<FilaDeUnidadConProducto[], { merge: false }>();

  if (error) throw new Error(`No se pudieron leer las unidades de alquiler: ${error.message}`);

  return data.map(traducirUnidadDeAdmin);
}

export async function listarPedidosParaAdmin(estado?: EstadoDePedido): Promise<PedidoDeAdmin[]> {
  const supabase = await crearClienteDeServidor();
  let consulta = supabase
    .from("pedidos")
    .select("*, perfiles(nombre_completo)")
    .order("creado_en", { ascending: false })
    .limit(FILAS_MAXIMAS_EN_LISTADO_DE_ADMIN);

  if (estado) consulta = consulta.eq("estado", estado);

  const { data, error } = await consulta.overrideTypes<FilaDePedidoConCliente[], { merge: false }>();
  if (error) throw new Error(`No se pudieron leer los pedidos: ${error.message}`);

  return data.map(traducirPedidoDeAdmin);
}

export async function listarReservasParaAdmin(estado?: EstadoDeReserva): Promise<ReservaDeAdmin[]> {
  const supabase = await crearClienteDeServidor();
  let consulta = supabase
    .from("reservas")
    .select("*, perfiles(nombre_completo), unidades_de_alquiler(etiqueta, productos(nombre))")
    .order("inicia_en", { ascending: false })
    .limit(FILAS_MAXIMAS_EN_LISTADO_DE_ADMIN);

  if (estado) consulta = consulta.eq("estado", estado);

  const { data, error } = await consulta.overrideTypes<FilaDeReservaConDetalle[], { merge: false }>();
  if (error) throw new Error(`No se pudieron leer las reservas: ${error.message}`);

  return data.map(traducirReservaDeAdmin);
}
