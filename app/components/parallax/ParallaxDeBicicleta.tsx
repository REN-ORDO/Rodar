"use client";

import { useRef } from "react";
import { useProgresoDeScroll, type TramoDeScroll } from "@/app/hooks/useProgresoDeScroll";
import { usePrefiereMovimientoReducido } from "@/app/hooks/usePrefiereMovimientoReducido";
import {
  avanzarAnimacion,
  calcularFotograma,
  crearEstadoEnReposo,
  type EstadoDeAnimacion,
} from "@/lib/dominio/parallax";
import BandaDeLaBajada from "./BandaDeLaBajada";
import CapaDeBicicleta from "./CapaDeBicicleta";
import { medirEscena, type EscenaMedida } from "./medirEscena";
import { ajustarTamanoDeLasPoses, laCapaTieneSusImagenes, ocultarCapa, pintarFotograma } from "./pintarFotograma";

/** Un valor vacío le quita al elemento el estilo en línea y devuelve el control al CSS. */
const SIN_ESTILO_EN_LINEA = "";
const OCULTA = "0";

/**
 * La bici del hero baja por la página y entra a la tarjeta de la Trail X1.
 *
 * Contenedor: junta las piezas. Mide la página (medirEscena), traduce el scroll
 * en progreso (useProgresoDeScroll), calcula el cuadro (lib/dominio/parallax)
 * y lo pinta (pintarFotograma). Mientras la bici vuela, las dos fotos reales
 * se esconden con opacidad para no verla dos veces.
 *
 * Con movimiento reducido no se monta la capa ni la banda: las dos fotos quedan
 * quietas en su sitio, que es su posición final, y la página se lee igual.
 */
export default function ParallaxDeBicicleta() {
  const prefiereMovimientoReducido = usePrefiereMovimientoReducido();
  const capa = useRef<HTMLDivElement>(null);
  const escena = useRef<EscenaMedida | null>(null);
  const estadoDeAnimacion = useRef<EstadoDeAnimacion>(crearEstadoEnReposo(0));

  function medirTramo(): TramoDeScroll | null {
    const elementoDeLaCapa = capa.current;
    const escenaMedida = elementoDeLaCapa && laCapaTieneSusImagenes(elementoDeLaCapa) ? medirEscena() : null;
    if (!elementoDeLaCapa || !escenaMedida) {
      // Si algo dejó de estar listo, las fotos de la página no pueden quedar escondidas.
      mostrarLasFotosOriginales();
      escena.current = null;
      return null;
    }

    const { recorrido } = escenaMedida;
    ajustarTamanoDeLasPoses(elementoDeLaCapa, recorrido.origen, recorrido.destino);
    escena.current = escenaMedida;
    return { inicio: recorrido.inicioDeScroll, fin: recorrido.finDeScroll };
  }

  function obtenerElementosAObservar(): Element[] {
    if (!escena.current) return [];
    return [escena.current.fotoDeOrigen, escena.current.fotoDeDestino];
  }

  function mostrarLasFotosOriginales() {
    if (capa.current) ocultarCapa(capa.current);
    if (!escena.current) return;
    escena.current.fotoDeOrigen.style.opacity = SIN_ESTILO_EN_LINEA;
    escena.current.fotoDeDestino.style.opacity = SIN_ESTILO_EN_LINEA;
  }

  function dibujar(progreso: number | null, instante: number): boolean {
    const escenaActual = escena.current;
    const elementoDeLaCapa = capa.current;
    const noHayNadaQueAnimar = progreso === null || !escenaActual || !elementoDeLaCapa;
    if (noHayNadaQueAnimar) {
      mostrarLasFotosOriginales();
      return false;
    }

    const haEmpezado = progreso > 0;
    const haTerminado = progreso === 1;
    escenaActual.fotoDeOrigen.style.opacity = haEmpezado ? OCULTA : SIN_ESTILO_EN_LINEA;
    escenaActual.fotoDeDestino.style.opacity = haTerminado ? SIN_ESTILO_EN_LINEA : OCULTA;

    const estaEnVuelo = haEmpezado && !haTerminado;
    if (!estaEnVuelo) {
      ocultarCapa(elementoDeLaCapa);
      estadoDeAnimacion.current = crearEstadoEnReposo(progreso);
      return false;
    }

    const avance = avanzarAnimacion(estadoDeAnimacion.current, progreso, instante);
    estadoDeAnimacion.current = avance.estado;

    const anchoVisible = document.documentElement.clientWidth;
    pintarFotograma(elementoDeLaCapa, calcularFotograma(progreso, escenaActual.recorrido, anchoVisible, avance.estado));
    return avance.necesitaOtroCuadro;
  }

  useProgresoDeScroll({
    activo: !prefiereMovimientoReducido,
    medirTramo,
    obtenerElementosAObservar,
    alDibujar: dibujar,
    alDetener: mostrarLasFotosOriginales,
  });

  return (
    <>
      <BandaDeLaBajada />
      {!prefiereMovimientoReducido && <CapaDeBicicleta ref={capa} />}
    </>
  );
}
