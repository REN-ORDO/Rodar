import { describirProblemaDeLaEleccion, type EleccionDeAlquiler } from "@/lib/dominio/alquilerEleccion";

/** Los tres pasos del formulario de reserva, en orden. */
export const PASO_DE_RESERVA = {
  FECHA_Y_HORA: 1,
  DURACION: 2,
  CONFIRMACION: 3,
} as const;

export type NumeroDePaso = (typeof PASO_DE_RESERVA)[keyof typeof PASO_DE_RESERVA];

export const NOMBRES_DE_PASOS_DE_RESERVA: string[] = ["Fecha y hora", "Duración", "Confirmar"];

/**
 * Por qué la persona no puede salir de este paso, o null si puede. Los dos
 * primeros pasos exigen la elección completa y válida (así un error de otro
 * paso se avisa antes de ir al servidor); la confirmación no tiene nada que
 * validar porque ya se comprobó la disponibilidad. `ahora` llega como
 * parámetro para que la función siga siendo pura.
 */
export function validarPaso(paso: NumeroDePaso, eleccion: EleccionDeAlquiler, ahora: Date): string | null {
  if (paso === PASO_DE_RESERVA.CONFIRMACION) return null;
  return describirProblemaDeLaEleccion(eleccion, ahora);
}
