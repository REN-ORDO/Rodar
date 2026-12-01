import { esUnoDe } from "./estados";

export const ESTADO_RESERVA = {
  CONFIRMADA: "confirmada",
  ACTIVA: "activa",
  COMPLETADA: "completada",
  CANCELADA: "cancelada",
} as const;

export type EstadoDeReserva = (typeof ESTADO_RESERVA)[keyof typeof ESTADO_RESERVA];

export const esEstadoDeReserva = esUnoDe(Object.values(ESTADO_RESERVA));

export const TIPO_DE_TARIFA = {
  POR_HORA: "hora",
  POR_DIA: "dia",
} as const;

export type TipoDeTarifa = (typeof TIPO_DE_TARIFA)[keyof typeof TIPO_DE_TARIFA];

export type Reserva = {
  id: string;
  clienteId: string;
  unidadDeAlquilerId: string;
  /** Instantes ISO. El rango es semiabierto: incluye el inicio, no el fin. */
  inicio: string;
  fin: string;
  tipoDeTarifa: TipoDeTarifa;
  total: number;
  estado: EstadoDeReserva;
  creadoEn: string;
};

export const ETIQUETA_DE_ESTADO_DE_RESERVA: Record<EstadoDeReserva, string> = {
  confirmada: "Confirmada",
  activa: "En curso",
  completada: "Completada",
  cancelada: "Cancelada",
};

/** Una reserva ocupa la unidad solo mientras está confirmada o activa. */
export function reservaOcupaLaUnidad(estado: EstadoDeReserva): boolean {
  return estado === ESTADO_RESERVA.CONFIRMADA || estado === ESTADO_RESERVA.ACTIVA;
}
