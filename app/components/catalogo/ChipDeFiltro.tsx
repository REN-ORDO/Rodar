import { X } from "lucide-react";

type PropiedadesDeChipDeFiltro = {
  /** Lo que dice el chip: "Montaña", "Hasta COP 2.000.000". */
  etiqueta: string;
  alQuitar: () => void;
};

/** Filtro puesto, con su botón para quitarlo. La "x" lleva el nombre del filtro para los lectores de pantalla. */
export default function ChipDeFiltro({ etiqueta, alQuitar }: PropiedadesDeChipDeFiltro) {
  return (
    <span className="inline-flex min-h-9 items-center gap-1 rounded-control border border-carbon bg-lima pl-3 text-sm font-semibold text-carbon">
      {etiqueta}
      <button
        type="button"
        onClick={alQuitar}
        aria-label={`Quitar filtro: ${etiqueta}`}
        // El chip se ve de 36 px de alto, pero el botón mide 44 px: el margen negativo lo deja sobresalir sin agrandar el chip.
        className="-my-1 inline-flex size-objetivo items-center justify-center rounded-control hover:bg-carbon/10"
      >
        <X aria-hidden="true" className="size-4" />
      </button>
    </span>
  );
}
