import { CircleAlert, CircleCheck, CircleDot, Info, TriangleAlert, type LucideIcon } from "lucide-react";

/**
 * Los cuatro tonos de estado más el neutro. Cada tono combina color + icono +
 * texto: el significado nunca depende solo del color.
 */
export type Tono = "exito" | "error" | "aviso" | "informacion" | "neutro";

export const CLASES_DE_TONO: Record<Tono, string> = {
  exito: "border-exito bg-exito-suave text-exito",
  error: "border-error bg-error-suave text-error",
  aviso: "border-aviso bg-aviso-suave text-aviso",
  informacion: "border-informacion bg-informacion-suave text-informacion",
  neutro: "border-concreto bg-white text-asfalto",
};

export const ICONO_DE_TONO: Record<Tono, LucideIcon> = {
  exito: CircleCheck,
  error: CircleAlert,
  aviso: TriangleAlert,
  informacion: Info,
  neutro: CircleDot,
};
