import type { ReactNode } from "react";
import { Bike } from "lucide-react";

type PropiedadesDeEstadoVacio = {
  titulo: string;
  descripcion?: string;
  /** Icono propio; por defecto, una bicicleta. */
  icono?: ReactNode;
  /** Acción sugerida (por ejemplo un BotonEnlace "Ver catálogo"). */
  children?: ReactNode;
};

/** "No hay nada aquí todavía": explica por qué está vacío y qué hacer. */
export default function EstadoVacio({ titulo, descripcion, icono, children }: PropiedadesDeEstadoVacio) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-tarjeta border border-dashed border-asfalto px-6 py-12 text-center">
      <div aria-hidden="true" className="text-asfalto">
        {icono ?? <Bike className="size-12" />}
      </div>
      <h2 className="text-2xl">{titulo}</h2>
      {descripcion && <p className="max-w-prose text-asfalto">{descripcion}</p>}
      {children}
    </div>
  );
}
