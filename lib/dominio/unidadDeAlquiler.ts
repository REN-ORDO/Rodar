import { esUnoDe } from "./estados";

export const ESTADO_UNIDAD = {
  DISPONIBLE: "disponible",
  EN_MANTENIMIENTO: "en_mantenimiento",
} as const;

export type EstadoDeUnidad = (typeof ESTADO_UNIDAD)[keyof typeof ESTADO_UNIDAD];

export const esEstadoDeUnidad = esUnoDe(Object.values(ESTADO_UNIDAD));

/**
 * Una bicicleta física alquilable. El estado es solo el FÍSICO (¿está en
 * taller?); si está reservada o no lo dicen las reservas, no este campo.
 */
export type UnidadDeAlquiler = {
  id: string;
  productoId: string;
  etiqueta: string;
  estado: EstadoDeUnidad;
};
