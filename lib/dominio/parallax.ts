/**
 * Matemática de la bajada de la bicicleta en la portada (sin React ni DOM).
 *
 * La idea: a medida que la persona hace scroll, la bici del hero "baja" por
 * una loma, cruza de derecha a izquierda, gira y entra a la tarjeta de la
 * Trail X1. Todo se calcula desde UN número, el progreso (0 = arriba del
 * todo, 1 = ya está en la tarjeta), y desde dos medidas de la página: dónde
 * está la bici del hero y dónde la de la tarjeta. Replica Rodar_Parallax.html.
 *
 * Son funciones puras: mismas entradas, mismo resultado. Por eso se pueden
 * leer y probar sin abrir un navegador.
 */

/** Dónde está una foto y qué tan grande se ve: el centro, en coordenadas de la PÁGINA (no de la ventana). */
export type PosicionDeFoto = {
  x: number;
  y: number;
  ancho: number;
  alto: number;
};

/** Todo lo medido de la página que el cálculo necesita. */
export type Recorrido = {
  origen: PosicionDeFoto;
  destino: PosicionDeFoto;
  /** Posición de scroll (px) donde empieza la bajada y donde termina. */
  inicioDeScroll: number;
  finDeScroll: number;
  esMovil: boolean;
};

/**
 * Lo que la animación recuerda de un cuadro al siguiente: hacia dónde va el
 * scroll (para cambiar de orientación al subir) y cuánto han girado las llantas.
 */
export type EstadoDeAnimacion = {
  progresoAnterior: number;
  subiendo: boolean;
  /** 0 = bajando, 1 = subiendo. Cambia poco a poco para que el giro no sea brusco. */
  mezclaDeSubida: number;
  anguloDeLlantas: number;
  /** Instante del último cuadro dibujado; null si todavía no hay ninguno. */
  instanteDelUltimoCuadro: number | null;
};

/** Cómo se ve una de las dos fotos (la del hero o la de la tarjeta) en un instante. */
export type FotoEnVuelo = {
  opacidad: number;
  /** Giro alrededor del eje vertical, en grados: así "se da la vuelta" la bici. */
  giroEnY: number;
  /** Escala respecto al tamaño con que se midió esa foto. */
  escala: number;
};

/** Todo lo que hay que pintar en un cuadro. */
export type Fotograma = {
  /** Centro de la bici en coordenadas de la página. */
  x: number;
  y: number;
  /** Inclinación del conjunto, en grados. */
  inclinacion: number;
  fotoDeOrigen: FotoEnVuelo;
  fotoDeDestino: FotoEnVuelo;
  opacidadDeLlantas: number;
  anguloDeLlantas: number;
  /** Opacidad de la sombra bajo la bici; solo aparece al frenar frente a la tarjeta. */
  opacidadDeLaSombra: number;
};

/* ------------------------------------------------------------------ */
/* Herramientas matemáticas                                            */
/* ------------------------------------------------------------------ */

/** Mantiene un número entre 0 y 1. Sirve para que ningún progreso se salga de su rango. */
export function limitar(numero: number): number {
  return Math.min(1, Math.max(0, numero));
}

/** Punto intermedio entre a y b: con progreso 0 es a, con 1 es b. */
export function mezclar(a: number, b: number, progreso: number): number {
  return a + (b - a) * progreso;
}

/**
 * Curva en "S" (smoothstep): arranca y termina despacio. Evita que un
 * movimiento empiece o frene de golpe, que se ve mecánico.
 */
export function suavizar(numero: number): number {
  const limitado = limitar(numero);
  return limitado * limitado * (3 - 2 * limitado);
}

/** Suaviza el progreso solo dentro de un tramo: 0 antes de `desde`, 1 después de `hasta`. */
function suavizarTramo(progreso: number, desde: number, hasta: number): number {
  return suavizar((progreso - desde) / (hasta - desde));
}

/** Seno de una fracción de media vuelta: 0 al inicio, 1 a la mitad, 0 al final. Da "arcos" de ida y vuelta. */
function arco(fraccion: number): number {
  return Math.sin(fraccion * Math.PI);
}

/* ------------------------------------------------------------------ */
/* Ajustes del movimiento                                              */
/* ------------------------------------------------------------------ */

/**
 * En pantallas angostas la bici ocupa casi todo el ancho, así que cada
 * oscilación se reduce y el recorrido se ensancha para no salirse de la pantalla.
 */
type AjustesPorDispositivo = {
  /** Scroll (px) a partir del cual empieza a moverse la bici. */
  inicioDeScroll: number;
  /** Cuánto crece de más la bici a mitad de camino (fracción del tamaño). */
  ensanchamientoDelTamano: number;
  /** Desvío horizontal (px) al salir, para no cruzar justo sobre el texto. */
  desvioDeSalida: number;
  /** Distancia (px) a la izquierda de la tarjeta hasta donde llega antes de volver. */
  distanciaALaIzquierdaDelDestino: number;
  /** Cuánto se eleva (px) a mitad de camino, como en un salto. */
  elevacionDelSalto: number;
  /** Cuánto se eleva (px) al acercarse a la tarjeta. */
  elevacionDeLaAproximacion: number;
  /** Vaivén vertical (px) del pedaleo al subir. */
  oscilacionDelPedaleo: number;
  /** Grados que se inclina al bajar. */
  inclinacionDeLaBajada: number;
  /** Grados que se inclina al llegar a la tarjeta. */
  inclinacionDeLaAproximacion: number;
  /** Grados que se inclina hacia delante al esforzarse subiendo. */
  inclinacionDelEsfuerzo: number;
};

const AJUSTES_DE_ESCRITORIO: AjustesPorDispositivo = {
  inicioDeScroll: 8,
  ensanchamientoDelTamano: 0,
  desvioDeSalida: 0,
  distanciaALaIzquierdaDelDestino: 155,
  elevacionDelSalto: 34,
  elevacionDeLaAproximacion: 20,
  oscilacionDelPedaleo: 4,
  inclinacionDeLaBajada: 16,
  inclinacionDeLaAproximacion: 9,
  inclinacionDelEsfuerzo: 5,
};

const AJUSTES_DE_MOVIL: AjustesPorDispositivo = {
  inicioDeScroll: 18,
  ensanchamientoDelTamano: 0.13,
  desvioDeSalida: 41,
  distanciaALaIzquierdaDelDestino: 74,
  elevacionDelSalto: 16,
  elevacionDeLaAproximacion: 11,
  oscilacionDelPedaleo: 2.5,
  inclinacionDeLaBajada: 10,
  inclinacionDeLaAproximacion: 5,
  inclinacionDelEsfuerzo: 3,
};

/** Ancho de ventana (px) desde el que la portada se ve en dos columnas (breakpoint md de Tailwind). */
export const ANCHO_MINIMO_DE_ESCRITORIO = 768;

export function esAnchoDeMovil(anchoDeVentana: number): boolean {
  return anchoDeVentana < ANCHO_MINIMO_DE_ESCRITORIO;
}

function elegirAjustes(esMovil: boolean): AjustesPorDispositivo {
  return esMovil ? AJUSTES_DE_MOVIL : AJUSTES_DE_ESCRITORIO;
}

/* Tramos del progreso (0 a 1) donde ocurre cada parte de la coreografía. */

/** Hasta aquí la bici baja por la loma; desde aquí gira y se aproxima a la tarjeta. */
const INICIO_DE_LA_APROXIMACION = 0.68;
const TRAMO_PARA_ENCARAR_LA_LOMA = { desde: 0.03, hasta: 0.24 };
const TRAMO_PARA_ENCARAR_LA_TARJETA = { desde: 0.57, hasta: 0.85 };
const TRAMO_DEL_CAMBIO_DE_FOTO = { desde: 0.51, hasta: 0.75 };
const TRAMO_DEL_GIRO_AL_SUBIR = { desde: 0.56, hasta: 0.81 };
/**
 * Últimos metros antes de la tarjeta. Aquí pasan dos cosas distintas que
 * coinciden a propósito: la bici frena (llantas y sombra) y, si venía subiendo,
 * termina de enderezarse. Comparten tramo para que lleguen quietas y derechas
 * al mismo tiempo; si algún día deben separarse, basta con darles valores propios.
 */
const TRAMO_DE_LA_LLEGADA = { desde: 0.86, hasta: 1 };
const TRAMO_DEL_FIN_DEL_GIRO_AL_SUBIR = TRAMO_DE_LA_LLEGADA;
const TRAMO_DEL_FRENADO = TRAMO_DE_LA_LLEGADA;
const TRAMO_DEL_INICIO_DEL_ESFUERZO = { desde: 0, hasta: 0.2 };
const TRAMO_DEL_FIN_DEL_ESFUERZO = { desde: 0.47, hasta: 0.68 };
const TRAMO_DE_APARICION_DE_LLANTAS = { desde: 0, hasta: 0.15 };

/** Una vuelta completa en radianes: lo que recorre `Math.sin` para dar un ciclo entero. */
const VUELTA_COMPLETA = 2 * Math.PI;
const GRADOS_DE_MEDIA_VUELTA = 180;
/** Cuánto se separa del borde izquierdo de la bici más ancha al llegar al punto más a la izquierda (px). */
const MARGEN_AL_PUNTO_MAS_A_LA_IZQUIERDA = 12;
/** Ondulación de la caída: la bici baja a ratos más rápido y a ratos más lento. */
const AMPLITUD_DE_LA_ONDULACION_DE_CAIDA = 0.035;
/** Pedaleadas completas a lo largo de todo el recorrido (5,5 ciclos del seno). */
const PEDALEADAS_POR_RECORRIDO = 5.5;
const FUERZA_DEL_PEDALEO_EN_LA_INCLINACION = 0.24;
/** Cada foto se gira un poco en sentido contrario al cruzarse para que el cambio de una a otra se note menos. */
const GIRO_EXTRA_DE_LA_FOTO_DE_ORIGEN = -12;
const GIRO_EXTRA_DE_LA_FOTO_DE_DESTINO = 14;
const OPACIDAD_MAXIMA_DE_LAS_LLANTAS = 0.56;
const OPACIDAD_MAXIMA_DE_LA_SOMBRA = 0.27;

/* Cálculo del tramo de scroll y de las llantas. */

/** Scroll (px) donde termina la bajada, como mínimo tantos px después del inicio para que no sea un tirón. */
const DISTANCIA_MINIMA_DE_SCROLL = 490;
/** La bici debe llegar a la tarjeta cuando esta aún está a esta fracción de pantalla bajo el borde superior. */
const FRACCION_DE_PANTALLA_ANTES_DEL_DESTINO = 0.62;
/** Margen para que el progreso llegue a 1 antes del tope de la página. */
const MARGEN_AL_FINAL_DE_LA_PAGINA = 2;

const GRADOS_DE_LLANTA_AL_BAJAR = 1420;
const GRADOS_DE_LLANTA_AL_SUBIR = 1730;
/** Una rueda va adelantada respecto a la otra para que no giren idénticas. */
const DESFASE_ENTRE_LLANTAS = 45;
const GRADOS_DE_UNA_VUELTA = 360;

/** Cambio mínimo de progreso que cuenta como "hay movimiento" (evita confundir vibración con subir). */
const CAMBIO_MINIMO_PARA_DETECTAR_SENTIDO = 0.0003;
/** Tiempo (ms) en que el cambio de orientación recorre ~63 % de su camino. */
const CONSTANTE_DE_TIEMPO_DEL_GIRO_MS = 85;
/** Si la pestaña estuvo detenida, no se cuenta más que esto como "un cuadro". */
const MAXIMO_DE_MS_POR_CUADRO = 50;
const MS_DEL_PRIMER_CUADRO = 16;
/** Por debajo de esta diferencia se da el giro por terminado y se deja de pedir cuadros. */
const DIFERENCIA_MINIMA_DE_MEZCLA = 0.01;

/* ------------------------------------------------------------------ */
/* Progreso y recorrido                                                */
/* ------------------------------------------------------------------ */

/** Fracción del recorrido ya hecha para una posición de scroll: 0 antes del inicio, 1 después del fin. */
export function calcularProgreso(scroll: number, inicioDeScroll: number, finDeScroll: number): number {
  return limitar((scroll - inicioDeScroll) / (finDeScroll - inicioDeScroll));
}

type MedidasDeLaPagina = {
  origen: PosicionDeFoto;
  destino: PosicionDeFoto;
  alturaDeLaVentana: number;
  anchoDeLaVentana: number;
  /** Scroll máximo posible: alto total de la página menos el de la ventana. */
  scrollMaximo: number;
};

/**
 * Decide en qué scroll empieza y termina la bajada. Devuelve null si la página
 * es tan corta que no hay recorrido que animar.
 */
export function calcularRecorrido(medidas: MedidasDeLaPagina): Recorrido | null {
  const esMovil = esAnchoDeMovil(medidas.anchoDeLaVentana);
  const inicioDeScroll = elegirAjustes(esMovil).inicioDeScroll;

  const scrollParaLlegarALaTarjeta = medidas.destino.y - medidas.alturaDeLaVentana * FRACCION_DE_PANTALLA_ANTES_DEL_DESTINO;
  const finDeseado = Math.max(inicioDeScroll + DISTANCIA_MINIMA_DE_SCROLL, scrollParaLlegarALaTarjeta);
  const finDeScroll = Math.min(medidas.scrollMaximo - MARGEN_AL_FINAL_DE_LA_PAGINA, finDeseado);

  const hayRecorrido = finDeScroll > inicioDeScroll;
  if (!hayRecorrido) return null;

  return { origen: medidas.origen, destino: medidas.destino, inicioDeScroll, finDeScroll, esMovil };
}

/* ------------------------------------------------------------------ */
/* Estado entre cuadros                                                */
/* ------------------------------------------------------------------ */

/** Estado cuando la bici no está en vuelo: queda "mirando" hacia donde terminó el recorrido. */
export function crearEstadoEnReposo(progreso: number): EstadoDeAnimacion {
  const estaEnLaTarjeta = progreso === 1;
  return {
    progresoAnterior: progreso,
    subiendo: estaEnLaTarjeta,
    mezclaDeSubida: Number(estaEnLaTarjeta),
    anguloDeLlantas: 0,
    instanteDelUltimoCuadro: null,
  };
}

export type AvanceDeAnimacion = {
  estado: EstadoDeAnimacion;
  /** true si el giro de orientación aún no terminó y hay que dibujar otro cuadro aunque no haya scroll. */
  necesitaOtroCuadro: boolean;
};

/**
 * Pasa del cuadro anterior al actual: detecta si se sube o se baja, suaviza el
 * cambio de orientación con el tiempo real transcurrido y hace girar las
 * llantas en proporción a lo que se avanzó (no al tiempo): si el scroll se
 * detiene, las llantas también.
 */
export function avanzarAnimacion(estado: EstadoDeAnimacion, progreso: number, instante: number): AvanceDeAnimacion {
  const avance = progreso - estado.progresoAnterior;
  const hayMovimiento = Math.abs(avance) > CAMBIO_MINIMO_PARA_DETECTAR_SENTIDO;
  const subiendo = hayMovimiento ? avance < 0 : estado.subiendo;

  const msTranscurridos =
    estado.instanteDelUltimoCuadro === null
      ? MS_DEL_PRIMER_CUADRO
      : Math.min(MAXIMO_DE_MS_POR_CUADRO, instante - estado.instanteDelUltimoCuadro);
  const mezclaDeseada = Number(subiendo);
  // Aproximación exponencial: igual de suave en pantallas de 60 y de 144 Hz.
  const pasoDeLaMezcla = 1 - Math.exp(-msTranscurridos / CONSTANTE_DE_TIEMPO_DEL_GIRO_MS);
  const mezclaDeSubida = mezclar(estado.mezclaDeSubida, mezclaDeseada, pasoDeLaMezcla);

  const gradosPorRecorrido = mezclar(GRADOS_DE_LLANTA_AL_BAJAR, GRADOS_DE_LLANTA_AL_SUBIR, mezclaDeSubida);
  const anguloDeLlantas = (estado.anguloDeLlantas + Math.abs(avance) * gradosPorRecorrido) % GRADOS_DE_UNA_VUELTA;

  return {
    estado: { progresoAnterior: progreso, subiendo, mezclaDeSubida, anguloDeLlantas, instanteDelUltimoCuadro: instante },
    necesitaOtroCuadro: Math.abs(mezclaDeseada - mezclaDeSubida) > DIFERENCIA_MINIMA_DE_MEZCLA,
  };
}

/** Ángulo de cada llanta: la segunda va adelantada para que no giren idénticas. */
export function anguloDeLaLlanta(anguloBase: number, posicionDeLaLlanta: number): number {
  return anguloBase + posicionDeLaLlanta * DESFASE_ENTRE_LLANTAS;
}

/* ------------------------------------------------------------------ */
/* El fotograma                                                        */
/* ------------------------------------------------------------------ */

type TamanoDeBici = { ancho: number; alto: number };

/**
 * Qué fracción del camino entre el tamaño del hero y el de la tarjeta lleva la
 * bici en `progreso`: la curva suave más un "inflado" a mitad de camino que solo
 * existe en móvil. El tamaño de la bici y la posición horizontal usan la MISMA
 * fórmula (esta), así no pueden desincronizarse.
 */
function calcularAvanceDelTamano(progreso: number, ajustes: AjustesPorDispositivo): number {
  return limitar(suavizar(progreso) + arco(progreso) * ajustes.ensanchamientoDelTamano);
}

/** Tamaño de la bici en vuelo: va de la medida de la foto del hero a la de la tarjeta, con un leve "inflado" en móvil. */
function calcularTamano(progreso: number, recorrido: Recorrido, ajustes: AjustesPorDispositivo): TamanoDeBici {
  const avanceDelTamano = calcularAvanceDelTamano(progreso, ajustes);
  return {
    ancho: mezclar(recorrido.origen.ancho, recorrido.destino.ancho, avanceDelTamano),
    alto: mezclar(recorrido.origen.alto, recorrido.destino.alto, avanceDelTamano),
  };
}

type EntradasDeLaRuta = {
  progreso: number;
  bajada: number;
  aproximacion: number;
  tamano: TamanoDeBici;
  recorrido: Recorrido;
  ajustes: AjustesPorDispositivo;
  anchoDeLaVentana: number;
};

/**
 * Posición horizontal del centro. Primero cruza de derecha a izquierda hasta
 * el "punto más a la izquierda" (junto a la tarjeta) y luego vuelve hacia la
 * derecha para entrar a la tarjeta por su lado. Nunca se sale de la ventana.
 */
function calcularXDelCentro({ progreso, bajada, aproximacion, tamano, recorrido, ajustes, anchoDeLaVentana }: EntradasDeLaRuta): number {
  const { origen, destino } = recorrido;

  const avanceDelTamanoAlEmpezarLaAproximacion = calcularAvanceDelTamano(INICIO_DE_LA_APROXIMACION, ajustes);
  const anchoAlEmpezarLaAproximacion = mezclar(origen.ancho, destino.ancho, avanceDelTamanoAlEmpezarLaAproximacion);
  const puntoMasALaIzquierda = Math.max(
    anchoAlEmpezarLaAproximacion / 2 + MARGEN_AL_PUNTO_MAS_A_LA_IZQUIERDA,
    destino.x - ajustes.distanciaALaIzquierdaDelDestino,
  );

  const desvioDeSalida = arco(bajada) * ajustes.desvioDeSalida;
  const xDeLaRuta =
    progreso <= INICIO_DE_LA_APROXIMACION
      ? mezclar(origen.x, puntoMasALaIzquierda, suavizar(bajada)) + desvioDeSalida
      : mezclar(puntoMasALaIzquierda, destino.x, suavizar(aproximacion));

  const mitadDelAncho = tamano.ancho / 2;
  return Math.max(mitadDelAncho, Math.min(anchoDeLaVentana - mitadDelAncho, xDeLaRuta));
}

/**
 * Calcula todo lo que se ve en un instante del recorrido. `progreso` va de 0
 * (bici en el hero) a 1 (bici en la tarjeta); `estado` aporta el sentido del
 * movimiento y el giro de las llantas.
 */
export function calcularFotograma(
  progreso: number,
  recorrido: Recorrido,
  anchoDeLaVentana: number,
  estado: EstadoDeAnimacion,
): Fotograma {
  const { origen, destino } = recorrido;
  const ajustes = elegirAjustes(recorrido.esMovil);

  const bajada = limitar(progreso / INICIO_DE_LA_APROXIMACION);
  const aproximacion = limitar((progreso - INICIO_DE_LA_APROXIMACION) / (1 - INICIO_DE_LA_APROXIMACION));
  const tamano = calcularTamano(progreso, recorrido, ajustes);
  const x = calcularXDelCentro({ progreso, bajada, aproximacion, tamano, recorrido, ajustes, anchoDeLaVentana });

  // Al subir cuesta pedalear: la bici se inclina y vibra, pero solo en la parte empinada.
  const esfuerzo =
    estado.mezclaDeSubida *
    suavizarTramo(progreso, TRAMO_DEL_INICIO_DEL_ESFUERZO.desde, TRAMO_DEL_INICIO_DEL_ESFUERZO.hasta) *
    (1 - suavizarTramo(progreso, TRAMO_DEL_FIN_DEL_ESFUERZO.desde, TRAMO_DEL_FIN_DEL_ESFUERZO.hasta));
  const pedaleo = Math.sin(progreso * PEDALEADAS_POR_RECORRIDO * VUELTA_COMPLETA);

  const caida = progreso + Math.sin(progreso * VUELTA_COMPLETA) * AMPLITUD_DE_LA_ONDULACION_DE_CAIDA;
  const y =
    mezclar(origen.y, destino.y, caida) -
    arco(progreso) * ajustes.elevacionDelSalto -
    arco(aproximacion) * ajustes.elevacionDeLaAproximacion +
    pedaleo * esfuerzo * ajustes.oscilacionDelPedaleo;

  const inclinacion =
    -arco(bajada) * ajustes.inclinacionDeLaBajada +
    arco(aproximacion) * ajustes.inclinacionDeLaAproximacion -
    esfuerzo * ajustes.inclinacionDelEsfuerzo * (1 + pedaleo * FUERZA_DEL_PEDALEO_EN_LA_INCLINACION);

  const giroEnY = calcularGiroEnY(progreso, estado.mezclaDeSubida);
  const cambioDeFoto = suavizarTramo(progreso, TRAMO_DEL_CAMBIO_DE_FOTO.desde, TRAMO_DEL_CAMBIO_DE_FOTO.hasta);
  const frenado = suavizarTramo(progreso, TRAMO_DEL_FRENADO.desde, TRAMO_DEL_FRENADO.hasta);

  return {
    x,
    y,
    inclinacion,
    fotoDeOrigen: {
      opacidad: 1 - cambioDeFoto,
      giroEnY: giroEnY + GIRO_EXTRA_DE_LA_FOTO_DE_ORIGEN * cambioDeFoto,
      escala: calcularEscala(tamano, origen),
    },
    fotoDeDestino: {
      opacidad: cambioDeFoto,
      giroEnY: giroEnY + GIRO_EXTRA_DE_LA_FOTO_DE_DESTINO * (1 - cambioDeFoto),
      escala: calcularEscala(tamano, destino),
    },
    opacidadDeLlantas:
      OPACIDAD_MAXIMA_DE_LAS_LLANTAS *
      suavizarTramo(progreso, TRAMO_DE_APARICION_DE_LLANTAS.desde, TRAMO_DE_APARICION_DE_LLANTAS.hasta) *
      (1 - frenado),
    anguloDeLlantas: estado.anguloDeLlantas,
    opacidadDeLaSombra: OPACIDAD_MAXIMA_DE_LA_SOMBRA * frenado * (1 - progreso),
  };
}

/**
 * Cada foto conserva su proporción: se escala lo justo para caber en el
 * tamaño de la bici en vuelo (equivale al "object-fit: contain" de CSS).
 * Se usa escala y no ancho/alto porque cambiar el tamaño obligaría al
 * navegador a recalcular el diseño en cada cuadro; la escala es solo transform.
 */
function calcularEscala(tamano: TamanoDeBici, foto: PosicionDeFoto): number {
  return Math.min(tamano.ancho / foto.ancho, tamano.alto / foto.alto);
}

/**
 * Orientación de la bici. Al bajar: de perfil mirando a la derecha, se da la
 * vuelta para encarar la loma (hacia la izquierda) y, ya cerca de la tarjeta,
 * se endereza. Al subir cambia de orientación: encara la loma de nuevo para
 * volver a trepar. `mezclaDeSubida` elige entre las dos coreografías.
 */
function calcularGiroEnY(progreso: number, mezclaDeSubida: number): number {
  const encararLaLoma = suavizarTramo(progreso, TRAMO_PARA_ENCARAR_LA_LOMA.desde, TRAMO_PARA_ENCARAR_LA_LOMA.hasta);
  const encararLaTarjeta = suavizarTramo(progreso, TRAMO_PARA_ENCARAR_LA_TARJETA.desde, TRAMO_PARA_ENCARAR_LA_TARJETA.hasta);
  const giroAlBajar = -GRADOS_DE_MEDIA_VUELTA * encararLaLoma * (1 - encararLaTarjeta);

  const giroAlSubir =
    -GRADOS_DE_MEDIA_VUELTA *
    suavizarTramo(progreso, TRAMO_DEL_GIRO_AL_SUBIR.desde, TRAMO_DEL_GIRO_AL_SUBIR.hasta) *
    (1 - suavizarTramo(progreso, TRAMO_DEL_FIN_DEL_GIRO_AL_SUBIR.desde, TRAMO_DEL_FIN_DEL_GIRO_AL_SUBIR.hasta));

  return mezclar(giroAlBajar, giroAlSubir, mezclaDeSubida);
}
