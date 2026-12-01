"use client";

import { useEffect, useRef, type MouseEvent } from "react";

/**
 * Conecta un <dialog> nativo con un estado "abierto" controlado desde fuera.
 * El <dialog> modal ya resuelve lo difícil: atrapa el foco, cierra con Escape
 * y marca el resto de la página como inerte para lectores de pantalla.
 *
 * Devuelve la referencia que va en el <dialog> y los manejadores que hay que
 * pasarle (`alCancelar`, `alHacerClicEnElFondo`).
 */
export function useDialogoModal(abierto: boolean, alCerrar: () => void) {
  const referenciaDelDialogo = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialogo = referenciaDelDialogo.current;
    if (!dialogo) return;

    if (abierto && !dialogo.open) dialogo.showModal();
    if (!abierto && dialogo.open) dialogo.close();
  }, [abierto]);

  // Mientras el diálogo está abierto la página de fondo no debe desplazarse.
  useEffect(() => {
    if (!abierto) return;
    const desbordamientoAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = desbordamientoAnterior;
    };
  }, [abierto]);

  // Escape dispara "cancel": se avisa al padre en lugar de cerrar por cuenta propia,
  // así el estado "abierto" nunca queda desincronizado.
  function alCancelar(evento: React.SyntheticEvent<HTMLDialogElement>) {
    evento.preventDefault();
    alCerrar();
  }

  // El fondo oscuro (::backdrop) cuenta como clic sobre el propio <dialog>.
  function alHacerClicEnElFondo(evento: MouseEvent<HTMLDialogElement>) {
    const fueClicEnElFondo = evento.target === evento.currentTarget;
    if (fueClicEnElFondo) alCerrar();
  }

  return { referenciaDelDialogo, alCancelar, alHacerClicEnElFondo };
}
