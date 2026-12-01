/**
 * Datos fijos de las dos fotos que protagonizan la bajada: la bici del hero y
 * la de la tarjeta de la Trail X1. Los círculos de las llantas están medidos
 * sobre cada foto (en píxeles de la foto original), no sobre la pantalla.
 */

/** Atributo que marca la foto de la que sale la bici (la pone el Hero). */
export const SELECTOR_DE_LA_FOTO_DE_ORIGEN = '[data-parallax="origen"]';

/** Foto de la primera tarjeta de "Bicicletas Rodar" (la Trail X1, la primera del catálogo). */
export const SELECTOR_DE_LA_FOTO_DE_DESTINO = "#bicicletas ul img";

/** Un óvalo sobre una llanta: la rueda se ve achatada por la perspectiva de la foto. */
export type GeometriaDeLlanta = {
  centroX: number;
  centroY: number;
  radioHorizontal: number;
  radioVertical: number;
};

export type FotoDelParallax = {
  ruta: string;
  /** Tamaño de la foto original: el SVG de las llantas usa el mismo sistema de coordenadas. */
  anchoOriginal: number;
  altoOriginal: number;
  /** Mismos tamaños que usa la foto de la página, para que el navegador reutilice la que ya descargó. */
  tamanosDeImagen: string;
  llantas: GeometriaDeLlanta[];
};

export const FOTO_DE_ORIGEN: FotoDelParallax = {
  ruta: "/bicicletas/Rodar_Hero_Transparente.webp",
  anchoOriginal: 1536,
  altoOriginal: 1024,
  tamanosDeImagen: "(min-width: 1280px) 650px, (min-width: 821px) 55vw, 100vw",
  llantas: [
    { centroX: 270, centroY: 668, radioHorizontal: 235, radioVertical: 280 },
    { centroX: 1194, centroY: 700, radioHorizontal: 255, radioVertical: 296 },
  ],
};

export const FOTO_DE_DESTINO: FotoDelParallax = {
  ruta: "/bicicletas/gris-grafito.webp",
  anchoOriginal: 1774,
  altoOriginal: 887,
  tamanosDeImagen: "(min-width: 1280px) 380px, (min-width: 821px) 33vw, 100vw",
  llantas: [
    { centroX: 365, centroY: 580, radioHorizontal: 281, radioVertical: 281 },
    { centroX: 1406, centroY: 580, radioHorizontal: 281, radioVertical: 281 },
  ],
};
