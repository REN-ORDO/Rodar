"use client";

import { useId, type ReactNode } from "react";
import { useDialogoModal } from "@/app/hooks/useDialogoModal";
import CabeceraDeDialogo from "./CabeceraDeDialogo";
import { unirClases } from "./unirClases";

type LadoDelPanel = "derecha" | "izquierda";

const CLASES_POR_LADO: Record<LadoDelPanel, string> = {
  derecha: "ml-auto translate-x-full starting:open:translate-x-full",
  izquierda: "mr-auto -translate-x-full starting:open:-translate-x-full",
};

type PropiedadesDePanelLateral = {
  abierto: boolean;
  alCerrar: () => void;
  titulo: string;
  lado?: LadoDelPanel;
  children: ReactNode;
};

/**
 * Panel que se desliza desde un borde (carrito, menú móvil). Es un <dialog>
 * modal: foco atrapado, Escape y clic en el fondo lo cierran. Entra y sale con
 * transform durante 300 ms (sin movimiento si la persona lo pidió así).
 */
export default function PanelLateral({ abierto, alCerrar, titulo, lado = "derecha", children }: PropiedadesDePanelLateral) {
  const idDelTitulo = useId();
  const { referenciaDelDialogo, alCancelar, alHacerClicEnElFondo } = useDialogoModal(abierto, alCerrar);

  return (
    <dialog
      ref={referenciaDelDialogo}
      aria-labelledby={idDelTitulo}
      onCancel={alCancelar}
      onClick={alHacerClicEnElFondo}
      className={unirClases(
        "m-0 h-dvh max-h-dvh w-full max-w-md flex-col bg-tiza p-0 text-carbon backdrop:bg-carbon/50 open:flex open:translate-x-0",
        "transition-[translate,display,overlay] transition-discrete duration-300 ease-out",
        CLASES_POR_LADO[lado],
      )}
    >
      <CabeceraDeDialogo idDelTitulo={idDelTitulo} titulo={titulo} alCerrar={alCerrar} />
      <div className="flex-1 overflow-y-auto p-6">{children}</div>
    </dialog>
  );
}
