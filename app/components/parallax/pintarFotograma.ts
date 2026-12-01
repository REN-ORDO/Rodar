import { anguloDeLaLlanta, type Fotograma, type FotoEnVuelo, type PosicionDeFoto } from "@/lib/dominio/parallax";

/**
 * Escribe en el DOM lo que calculó lib/dominio/parallax.ts. Es lo único del
 * parallax que toca estilos, y solo toca transform y opacity (más el atributo
 * transform de los trazos de las llantas): nada que obligue al navegador a
 * recalcular el diseño en cada cuadro.
 */

const NOMBRE_DE_LA_VARIABLE_DE_SOMBRA = "--opacidad-de-la-sombra";

type PartesDeLaCapa = {
  poseDeOrigen: HTMLElement;
  poseDeDestino: HTMLElement;
};

function buscarPartesDeLaCapa(capa: HTMLElement): PartesDeLaCapa | null {
  const [poseDeOrigen, poseDeDestino] = capa.querySelectorAll<HTMLElement>("[data-pose]");
  if (!poseDeOrigen || !poseDeDestino) return null;
  return { poseDeOrigen, poseDeDestino };
}

/** ¿Ya cargaron todas las imágenes de la capa? Mientras no, es mejor no mostrarla a medias. */
export function laCapaTieneSusImagenes(capa: HTMLElement): boolean {
  const imagenes = Array.from(capa.querySelectorAll("img"));
  return imagenes.length > 0 && imagenes.every((imagen) => imagen.complete && imagen.naturalWidth > 0);
}

/**
 * Cada pose mide lo mismo que su foto en la página y queda centrada en el
 * origen de la capa. Se hace al medir (no en cada cuadro) porque cambiar el
 * tamaño sí obliga a recalcular el diseño.
 */
export function ajustarTamanoDeLasPoses(capa: HTMLElement, origen: PosicionDeFoto, destino: PosicionDeFoto): void {
  const partes = buscarPartesDeLaCapa(capa);
  if (!partes) return;

  centrarPose(partes.poseDeOrigen, origen);
  centrarPose(partes.poseDeDestino, destino);
}

function centrarPose(pose: HTMLElement, foto: PosicionDeFoto): void {
  pose.style.width = `${foto.ancho}px`;
  pose.style.height = `${foto.alto}px`;
  pose.style.left = `${-foto.ancho / 2}px`;
  pose.style.top = `${-foto.alto / 2}px`;
}

function pintarPose(pose: HTMLElement, foto: FotoEnVuelo, fotograma: Fotograma): void {
  pose.style.opacity = String(foto.opacidad);
  pose.style.transform = `rotateY(${foto.giroEnY}deg) scale(${foto.escala})`;

  const llantas = pose.querySelector<SVGElement>("[data-llantas]");
  if (llantas) llantas.style.opacity = String(fotograma.opacidadDeLlantas);

  pose.querySelectorAll("[data-llanta]").forEach((rotor, posicionDeLaLlanta) => {
    const angulo = anguloDeLaLlanta(fotograma.anguloDeLlantas, posicionDeLaLlanta);
    rotor.setAttribute("transform", `rotate(${angulo})`);
  });
}

/** Mueve la capa a su sitio y deja cada foto como indica el fotograma. */
export function pintarFotograma(capa: HTMLElement, fotograma: Fotograma): void {
  const partes = buscarPartesDeLaCapa(capa);
  if (!partes) return;

  capa.style.opacity = "1";
  capa.style.transform = `translate3d(${fotograma.x}px, ${fotograma.y}px, 0) rotate(${fotograma.inclinacion}deg)`;
  capa.style.setProperty(NOMBRE_DE_LA_VARIABLE_DE_SOMBRA, String(fotograma.opacidadDeLaSombra));

  pintarPose(partes.poseDeOrigen, fotograma.fotoDeOrigen, fotograma);
  pintarPose(partes.poseDeDestino, fotograma.fotoDeDestino, fotograma);
}

export function ocultarCapa(capa: HTMLElement): void {
  capa.style.opacity = "0";
}
