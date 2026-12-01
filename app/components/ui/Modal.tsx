"use client";

import { useId, type ReactNode } from "react";
import { useDialogoModal } from "@/app/hooks/useDialogoModal";
import CabeceraDeDialogo from "./CabeceraDeDialogo";
import { unirClases } from "./unirClases";

type PropiedadesDeModal = {
  abierto: boolean;
  alCerrar: () => void;
  titulo: string;
  children: ReactNode;
};

/**
 * Ventana centrada para confirmar o completar algo sin salir de la página.
 * Es un <dialog> modal (foco atrapado, Escape y clic en el fondo lo cierran).
 */
export default function Modal({ abierto, alCerrar, titulo, children }: PropiedadesDeModal) {
  const idDelTitulo = useId();
  const { referenciaDelDialogo, alCancelar, alHacerClicEnElFondo } = useDialogoModal(abierto, alCerrar);

  return (
    <dialog
      ref={referenciaDelDialogo}
      aria-labelledby={idDelTitulo}
      onCancel={alCancelar}
      onClick={alHacerClicEnElFondo}
      className={unirClases(
        "m-auto w-modal rounded-tarjeta bg-tiza p-0 text-carbon opacity-0 backdrop:bg-carbon/50",
        "open:opacity-100 starting:open:opacity-0",
        "transition-[opacity,display,overlay] transition-discrete duration-200",
      )}
    >
      <CabeceraDeDialogo idDelTitulo={idDelTitulo} titulo={titulo} alCerrar={alCerrar} />
      <div className="p-6">{children}</div>
    </dialog>
  );
}
