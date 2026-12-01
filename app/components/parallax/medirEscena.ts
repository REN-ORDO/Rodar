import { calcularRecorrido, type PosicionDeFoto, type Recorrido } from "@/lib/dominio/parallax";
import {
  FOTO_DE_DESTINO,
  SELECTOR_DE_LA_FOTO_DE_DESTINO,
  SELECTOR_DE_LA_FOTO_DE_ORIGEN,
} from "./fotosDelParallax";

/** Lo medido de la página: el recorrido (números) y las dos fotos reales (para esconderlas mientras vuela la bici). */
export type EscenaMedida = {
  recorrido: Recorrido;
  fotoDeOrigen: HTMLImageElement;
  fotoDeDestino: HTMLImageElement;
};

function estaCargada(imagen: HTMLImageElement): boolean {
  return imagen.complete && imagen.naturalWidth > 0;
}

/**
 * La capa dibuja siempre la Trail X1. Si la primera tarjeta es otra bicicleta
 * (el catálogo cambió), la bici "aterrizaría" en una foto distinta: no se anima.
 */
function esLaFotoEsperada(imagen: HTMLImageElement, rutaEsperada: string): boolean {
  return imagen.currentSrc.includes(encodeURIComponent(rutaEsperada));
}

/**
 * Centro y tamaño de la bici tal como se ve (la foto cabe entera en su caja,
 * como object-fit: contain). La Y se mide desde el tope de la PÁGINA, no de la
 * ventana, porque la capa flotante vive en coordenadas de página.
 */
function leerPosicionDeFoto(imagen: HTMLImageElement): PosicionDeFoto {
  const caja = imagen.getBoundingClientRect();
  const escala = Math.min(caja.width / imagen.naturalWidth, caja.height / imagen.naturalHeight);

  return {
    x: caja.left + window.scrollX + caja.width / 2,
    y: caja.top + window.scrollY + caja.height / 2,
    ancho: imagen.naturalWidth * escala,
    alto: imagen.naturalHeight * escala,
  };
}

/** Busca las dos fotos en la página y calcula el recorrido. Devuelve null si falta algo o aún no cargó. */
export function medirEscena(): EscenaMedida | null {
  const fotoDeOrigen = document.querySelector<HTMLImageElement>(SELECTOR_DE_LA_FOTO_DE_ORIGEN);
  const fotoDeDestino = document.querySelector<HTMLImageElement>(SELECTOR_DE_LA_FOTO_DE_DESTINO);
  if (!fotoDeOrigen || !fotoDeDestino) return null;
  if (!estaCargada(fotoDeOrigen) || !estaCargada(fotoDeDestino)) return null;
  if (!esLaFotoEsperada(fotoDeDestino, FOTO_DE_DESTINO.ruta)) return null;

  const recorrido = calcularRecorrido({
    origen: leerPosicionDeFoto(fotoDeOrigen),
    destino: leerPosicionDeFoto(fotoDeDestino),
    alturaDeLaVentana: window.innerHeight,
    anchoDeLaVentana: window.innerWidth,
    scrollMaximo: document.documentElement.scrollHeight - window.innerHeight,
  });
  if (!recorrido) return null;

  return { recorrido, fotoDeOrigen, fotoDeDestino };
}
