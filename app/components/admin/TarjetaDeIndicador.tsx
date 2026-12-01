import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import Tarjeta from "@/app/components/ui/Tarjeta";

type NivelDelTitulo = "h2" | "h3";

type PropiedadesDeTarjetaDeIndicador = {
  titulo: string;
  /** Ya formateado: "COP 4.200.000", "12". */
  valor: string;
  /** Qué cuenta exactamente esta cifra. */
  descripcion: string;
  Icono: LucideIcon;
  /**
   * Nivel del encabezado del título: debe seguir al de la página donde se use
   * (h2 si cuelga del h1 de la página, h3 si está dentro de un bloque con h2).
   */
  nivelDelTitulo?: NivelDelTitulo;
  /** Enlace o botón a la lista de donde sale la cifra. */
  children?: ReactNode;
};

/** Una cifra del panel con su título, su explicación y, si hay, el camino a su detalle. */
export default function TarjetaDeIndicador({
  titulo,
  valor,
  descripcion,
  Icono,
  nivelDelTitulo: Titulo = "h2",
  children,
}: PropiedadesDeTarjetaDeIndicador) {
  return (
    <Tarjeta como="article" className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        {/* Es el rótulo pequeño de una cifra, no un título de sección: se le quita el estilo de título que globals.css da a h1-h3. */}
        <Titulo className="font-cuerpo text-sm font-semibold tracking-normal text-asfalto">{titulo}</Titulo>
        <span aria-hidden="true" className="inline-flex size-objetivo items-center justify-center rounded-control bg-lima text-carbon">
          <Icono className="size-5" />
        </span>
      </div>
      <p className="font-titulos text-3xl font-bold tracking-tight">{valor}</p>
      <p className="text-sm text-asfalto">{descripcion}</p>
      {children && <div className="mt-auto pt-2">{children}</div>}
    </Tarjeta>
  );
}
