import type { ReactNode } from "react";
import { TriangleAlert } from "lucide-react";

type PropiedadesDeEstadoDeError = {
  titulo?: string;
  /** Qué pasó y cómo solucionarlo, en lenguaje de persona. */
  descripcion: string;
  /** Acción para reintentar o volver. */
  children?: ReactNode;
};

/** Error que ocupa el lugar del contenido que no se pudo cargar. */
export default function EstadoDeError({
  titulo = "Algo salió mal",
  descripcion,
  children,
}: PropiedadesDeEstadoDeError) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-4 rounded-tarjeta border border-error bg-error-suave px-6 py-12 text-center text-error"
    >
      <TriangleAlert aria-hidden="true" className="size-12" />
      <h2 className="text-2xl">{titulo}</h2>
      <p className="max-w-prose">{descripcion}</p>
      {children}
    </div>
  );
}
