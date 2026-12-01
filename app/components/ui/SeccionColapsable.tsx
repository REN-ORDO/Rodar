"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { unirClases } from "./unirClases";

type PropiedadesDeSeccionColapsable = {
  titulo: string;
  /** Empieza abierta o cerrada; después la persona decide. */
  abiertaAlInicio?: boolean;
  /** Si se pasa, aparece el botón "Limpiar" junto al título. Pásalo solo cuando hay algo que limpiar. */
  alLimpiar?: () => void;
  children: ReactNode;
};

/**
 * Sección que se pliega y despliega (panel de filtros). El título es un botón
 * con aria-expanded; el contenido plegado se oculta del todo, así sus controles
 * no reciben el foco. El chevron indica el estado y gira solo con transform.
 */
export default function SeccionColapsable({ titulo, abiertaAlInicio = true, alLimpiar, children }: PropiedadesDeSeccionColapsable) {
  const [estaAbierta, setEstaAbierta] = useState(abiertaAlInicio);
  const idDelContenido = useId();

  return (
    <section className="flex flex-col gap-3 border-b border-concreto py-4 first:pt-0 last:border-b-0">
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex-1 text-base tracking-normal">
          <button
            type="button"
            onClick={() => setEstaAbierta(!estaAbierta)}
            aria-expanded={estaAbierta}
            aria-controls={idDelContenido}
            className="flex min-h-objetivo w-full items-center justify-between gap-2 rounded-control text-left font-semibold"
          >
            {titulo}
            <ChevronDown
              aria-hidden="true"
              className={unirClases("size-5 shrink-0 transition-transform", estaAbierta && "rotate-180")}
            />
          </button>
        </h3>
        {alLimpiar && (
          <button
            type="button"
            onClick={alLimpiar}
            className="inline-flex min-h-objetivo items-center rounded-control px-2 text-sm font-semibold underline underline-offset-4 hover:no-underline"
          >
            Limpiar
            <span className="sr-only">: {titulo}</span>
          </button>
        )}
      </div>
      <div id={idDelContenido} hidden={!estaAbierta}>
        {children}
      </div>
    </section>
  );
}
