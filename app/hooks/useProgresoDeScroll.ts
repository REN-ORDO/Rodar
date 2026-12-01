"use client";

import { useEffect, useEffectEvent } from "react";
import { calcularProgreso } from "@/lib/dominio/parallax";

export type TramoDeScroll = {
  inicio: number;
  fin: number;
};

type OpcionesDeProgresoDeScroll = {
  /** Si es false el hook no escucha nada (por ejemplo, con movimiento reducido). */
  activo: boolean;
  /** Mide la página y devuelve el tramo de scroll a seguir, o null si todavía no se puede animar. */
  medirTramo: () => TramoDeScroll | null;
  /** Elementos que, si cambian de tamaño, obligan a medir de nuevo. Pueden aparecer más tarde en la página. */
  obtenerElementosAObservar: () => Element[];
  /**
   * Pinta un cuadro. Recibe el progreso (0 a 1) o null si no hay tramo medido.
   * Devuelve true si necesita otro cuadro aunque el scroll se detenga (una transición en curso).
   */
  alDibujar: (progreso: number | null, instante: number) => boolean;
  /** Se llama al dejar de seguir el scroll (desmontar o desactivar): aquí se deja todo como estaba. */
  alDetener: () => void;
};

/**
 * Convierte el scroll en un progreso de 0 a 1 y avisa en cada cuadro de
 * animación. Mide de nuevo cuando cambia el tamaño de la ventana, cuando carga
 * una imagen o cuando cambia el tamaño de los elementos observados.
 *
 * Solo programa un cuadro por vez con requestAnimationFrame: aunque el scroll
 * dispare cientos de eventos, se dibuja como mucho una vez por cuadro de pantalla.
 * Todo lo que registra se limpia al desmontar.
 */
export function useProgresoDeScroll({
  activo,
  medirTramo,
  obtenerElementosAObservar,
  alDibujar,
  alDetener,
}: OpcionesDeProgresoDeScroll): void {
  // Los eventos de efecto siempre ven las funciones más recientes sin obligar a re-suscribir todo.
  const medirElTramo = useEffectEvent(medirTramo);
  const obtenerElementos = useEffectEvent(obtenerElementosAObservar);
  const dibujarCuadro = useEffectEvent(alDibujar);
  const detener = useEffectEvent(alDetener);

  useEffect(() => {
    if (!activo) return;

    let estaMontado = true;
    let tramo: TramoDeScroll | null = null;
    let cuadroPendiente = 0;

    function programarCuadro() {
      if (cuadroPendiente === 0) cuadroPendiente = requestAnimationFrame(dibujar);
    }

    function dibujar(instante: number) {
      cuadroPendiente = 0;
      const progreso = tramo ? calcularProgreso(window.scrollY, tramo.inicio, tramo.fin) : null;
      const necesitaOtroCuadro = dibujarCuadro(progreso, instante);
      if (necesitaOtroCuadro) programarCuadro();
    }

    const observadorDeTamano = new ResizeObserver(medir);

    function medir() {
      tramo = medirElTramo();
      obtenerElementos().forEach((elemento) => observadorDeTamano.observe(elemento));
      programarCuadro();
    }

    // El <body> cambia de alto cuando llega contenido por streaming (por ejemplo la tarjeta de la Trail X1).
    observadorDeTamano.observe(document.body);
    window.addEventListener("scroll", programarCuadro, { passive: true });
    window.addEventListener("resize", medir);
    // Los eventos "load" de las imágenes no burbujean: solo se ven en la fase de captura.
    document.addEventListener("load", medir, true);
    // Al cargar las fuentes el texto del hero puede cambiar de alto y mover la foto.
    document.fonts.ready.then(() => {
      if (estaMontado) medir();
    });
    medir();

    return () => {
      estaMontado = false;
      cancelAnimationFrame(cuadroPendiente);
      observadorDeTamano.disconnect();
      window.removeEventListener("scroll", programarCuadro);
      window.removeEventListener("resize", medir);
      document.removeEventListener("load", medir, true);
      detener();
    };
  }, [activo]);
}
