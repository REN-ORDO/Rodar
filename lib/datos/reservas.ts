import "server-only";
import { crearClienteDeServidor } from "@/lib/supabase/servidor";
import type { DetalleDeReserva, ResumenDeReserva } from "@/lib/dominio/alquilerReserva";
import { traducirErrorDeReserva } from "@/lib/dominio/alquilerErrores";
import { esUuid } from "@/lib/dominio/identificadores";
import type { TipoDeTarifa } from "@/lib/dominio/reserva";
import { fallo, ok, type Resultado } from "@/lib/dominio/resultado";
import { consultarFilasDelUsuarioActual } from "./consultaDelUsuario";
import type { FilaDeReservaConBicicleta } from "./filas";
import { traducirDetalleDeReserva } from "./traductores";

/**
 * Lecturas y escrituras del alquiler. Todas usan la sesión de quien consulta
 * (cookies), así que deben llamarse dentro de <Suspense>. RLS garantiza que
 * cada persona solo ve SUS reservas, aunque escriba el id de otra.
 *
 * Política de errores (ver lib/dominio/resultado.ts):
 * - Las LECTURAS (buscarReservaDelUsuarioPorId, listarReservasDelUsuario)
 *   devuelven null o lista vacía si Supabase no está configurado (así la app se
 *   ve sin base de datos) y LANZAN un Error con mensaje claro si la consulta
 *   falla de verdad, para que quien las llama muestre un EstadoDeError.
 * - Las dos llamadas a funciones SQL que aplican reglas de negocio
 *   (contarUnidadesLibres, crearReservaEnLaBase) DEVUELVEN un Resultado: que no
 *   quede una bici libre o que el rango sea inválido es una respuesta esperada,
 *   no una excepción. Su `mensaje` ya está traducido para la persona. Solo lo
 *   inesperado (no se pudo crear el cliente de Supabase) se lanza.
 */

const COLUMNAS_DE_RESERVA_CON_BICICLETA =
  "*, unidades_de_alquiler(etiqueta, productos(nombre, slug, ruta_imagen))";

/** La reserva de la persona con sesión, o null si no existe o es de otra persona. */
export async function buscarReservaDelUsuarioPorId(reservaId: string): Promise<DetalleDeReserva | null> {
  // Un id mal escrito en la URL haría fallar a Postgres; para la persona es "no existe".
  if (!esUuid(reservaId)) return null;

  const filasDelUsuario = await consultarFilasDelUsuarioActual("reservas", COLUMNAS_DE_RESERVA_CON_BICICLETA);
  if (!filasDelUsuario) return null;

  const { data, error } = await filasDelUsuario.consulta.eq("id", reservaId).maybeSingle<FilaDeReservaConBicicleta>();

  if (error) throw new Error(`No se pudo leer la reserva: ${error.message}`);
  return data ? traducirDetalleDeReserva(data) : null;
}

/** Reservas de la persona con sesión, la más próxima primero. */
export async function listarReservasDelUsuario(): Promise<ResumenDeReserva[]> {
  const filasDelUsuario = await consultarFilasDelUsuarioActual("reservas", COLUMNAS_DE_RESERVA_CON_BICICLETA);
  if (!filasDelUsuario) return [];

  const { data, error } = await filasDelUsuario.consulta
    .order("inicia_en", { ascending: false })
    .overrideTypes<FilaDeReservaConBicicleta[], { merge: false }>();

  if (error) throw new Error(`No se pudieron leer las reservas: ${error.message}`);

  return data.map(traducirDetalleDeReserva).map(({ id, inicio, fin, total, estado, nombreDeLaBicicleta }) => ({
    id,
    inicio,
    fin,
    total,
    estado,
    nombreDeLaBicicleta,
  }));
}

export type ConsultaDeDisponibilidad = {
  productoId: string;
  inicioIso: string;
  finIso: string;
};

/** Cuántas unidades del producto están libres en el rango (se puede consultar sin sesión). */
export async function contarUnidadesLibres(consulta: ConsultaDeDisponibilidad): Promise<Resultado<number>> {
  const supabase = await crearClienteDeServidor();
  const { data, error } = await supabase.rpc("contar_unidades_libres", {
    p_producto_id: consulta.productoId,
    p_inicia_en: consulta.inicioIso,
    p_termina_en: consulta.finIso,
  });

  // El mensaje de la base (por ejemplo "rango_invalido") se traduce aquí, en el único lugar que sabe leerlo.
  if (error) return fallo(traducirErrorDeReserva(error.message));
  return ok(Number(data));
}

export type SolicitudDeReserva = {
  intentoId: string;
  productoId: string;
  inicioIso: string;
  tipoDeTarifa: TipoDeTarifa;
  cantidadDePeriodos: number;
};

/**
 * Pide a la base crear la reserva. La función SQL calcula el fin y el total,
 * asigna la unidad y es idempotente por intentoId. Devuelve el id de la reserva.
 */
export async function crearReservaEnLaBase(solicitud: SolicitudDeReserva): Promise<Resultado<string>> {
  const supabase = await crearClienteDeServidor();
  const { data, error } = await supabase.rpc("crear_reserva", {
    p_intento_id: solicitud.intentoId,
    p_producto_id: solicitud.productoId,
    p_inicia_en: solicitud.inicioIso,
    p_tipo_de_tarifa: solicitud.tipoDeTarifa,
    p_cantidad_de_periodos: solicitud.cantidadDePeriodos,
  });

  // El mensaje de la base (por ejemplo "sin_unidad_disponible") se traduce aquí, en el único lugar que sabe leerlo.
  if (error) return fallo(traducirErrorDeReserva(error.message));
  return ok(String(data));
}
