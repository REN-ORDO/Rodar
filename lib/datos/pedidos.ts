import "server-only";
import { crearClienteDeServidor } from "@/lib/supabase/servidor";
import type { LineaDeCarrito } from "@/lib/dominio/pedido";
import { esUuid } from "@/lib/dominio/identificadores";
import type { PedidoDetallado } from "@/lib/dominio/pedidoDetallado";
import { interpretarRechazoDeCompra, type RechazoDeCompra } from "@/lib/dominio/carritoErrores";
import { consultarFilasDelUsuarioActual } from "./consultaDelUsuario";
import type { FilaDePedidoConLineas } from "./filas";
import { traducirPedidoDetallado } from "./traductores";

/**
 * Pedidos del cliente con sesión. Leen cookies (RLS necesita saber quién
 * pregunta), así que quien las llame debe estar dentro de <Suspense>.
 * Un cliente solo ve SUS pedidos: lo que no es suyo llega como "no existe".
 */

const CONSULTA_DE_PEDIDO_CON_LINEAS = "*, lineas_de_pedido(*, productos(nombre, slug, ruta_imagen))";

/** El pedido con sus líneas, o null si no existe o no es del cliente con sesión. */
export async function buscarPedidoDelClientePorId(pedidoId: string): Promise<PedidoDetallado | null> {
  // Un texto que no es uuid haría fallar a Postgres; para la persona es simplemente "no existe".
  if (!esUuid(pedidoId)) return null;

  const filasDelUsuario = await consultarFilasDelUsuarioActual("pedidos", CONSULTA_DE_PEDIDO_CON_LINEAS);
  if (!filasDelUsuario) return null;

  const { data, error } = await filasDelUsuario.consulta.eq("id", pedidoId).maybeSingle<FilaDePedidoConLineas>();

  if (error) throw new Error(`No se pudo leer el pedido: ${error.message}`);
  return data ? traducirPedidoDetallado(data) : null;
}

/** Pedidos del cliente con sesión, del más reciente al más antiguo. */
export async function listarPedidosDelCliente(): Promise<PedidoDetallado[]> {
  const filasDelUsuario = await consultarFilasDelUsuarioActual("pedidos", CONSULTA_DE_PEDIDO_CON_LINEAS);
  if (!filasDelUsuario) return [];

  const { data, error } = await filasDelUsuario.consulta
    .order("creado_en", { ascending: false })
    .overrideTypes<FilaDePedidoConLineas[], { merge: false }>();

  if (error) throw new Error(`No se pudieron leer los pedidos: ${error.message}`);
  return data.map(traducirPedidoDetallado);
}

export type ResultadoDeCrearPedido = { fueCreado: true; pedidoId: string } | { fueCreado: false; rechazo: RechazoDeCompra };

/**
 * Llama a la función SQL crear_pedido. El precio nunca viaja: solo slug y
 * cantidad; la base recalcula todo, valida existencias y descuenta en una
 * transacción. El mismo `intentoId` devuelve siempre el mismo pedido.
 */
export async function crearPedido(intentoId: string, lineas: LineaDeCarrito[]): Promise<ResultadoDeCrearPedido> {
  const supabase = await crearClienteDeServidor();
  const { data, error } = await supabase.rpc("crear_pedido", {
    p_intento_id: intentoId,
    p_lineas: lineas,
  });

  if (error) return { fueCreado: false, rechazo: interpretarRechazoDeCompra(error.message) };
  return { fueCreado: true, pedidoId: String(data) };
}
