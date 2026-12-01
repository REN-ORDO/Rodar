import { X } from "lucide-react";

type PropiedadesDeCabeceraDeDialogo = {
  /** Id del título; el diálogo lo usa en aria-labelledby. */
  idDelTitulo: string;
  titulo: string;
  alCerrar: () => void;
};

/** Título + botón de cerrar de PanelLateral y Modal. */
export default function CabeceraDeDialogo({ idDelTitulo, titulo, alCerrar }: PropiedadesDeCabeceraDeDialogo) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-concreto px-6 py-4">
      <h2 id={idDelTitulo} className="text-2xl">
        {titulo}
      </h2>
      <button
        type="button"
        onClick={alCerrar}
        aria-label="Cerrar"
        className="inline-flex size-objetivo items-center justify-center rounded-control hover:bg-concreto"
      >
        <X aria-hidden="true" className="size-5" />
      </button>
    </div>
  );
}
