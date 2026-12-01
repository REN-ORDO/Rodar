import type { Reserva } from "./reserva";

/** Una reserva con los datos de la bicicleta reservada, lista para mostrarse. */
export type DetalleDeReserva = Reserva & {
  etiquetaDeLaUnidad: string;
  nombreDeLaBicicleta: string;
  slugDeLaBicicleta: string | null;
  rutaDeImagenDeLaBicicleta: string | null;
};

/** Lo mínimo de cada reserva para la lista de "Mis reservas". */
export type ResumenDeReserva = Pick<
  DetalleDeReserva,
  "id" | "inicio" | "fin" | "total" | "estado" | "nombreDeLaBicicleta"
>;
