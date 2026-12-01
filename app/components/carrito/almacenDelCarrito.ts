import { CLAVE_DEL_CARRITO, normalizarLineasDelCarrito } from "@/lib/dominio/carrito";
import type { LineaDeCarrito } from "@/lib/dominio/pedido";

/**
 * Almacén del carrito en el navegador (localStorage), escrito para
 * useSyncExternalStore: React lo lee con obtenerLineasGuardadas() y se entera
 * de los cambios con suscribirseAlCarrito(). Solo se importa desde componentes
 * cliente.
 *
 * Guarda únicamente { slug, cantidad }: el precio NUNCA viaja desde aquí.
 */

/** Mismo arreglo vacío siempre: React compara por referencia y no debe repintar sin motivo. */
export const LINEAS_VACIAS: LineaDeCarrito[] = [];

const oyentes = new Set<() => void>();

// Último texto leído y su traducción. Si el texto no cambió se devuelve la
// MISMA lista, porque useSyncExternalStore exige un valor estable entre lecturas.
let textoGuardado: string | null = null;
let lineasGuardadas: LineaDeCarrito[] = LINEAS_VACIAS;

function convertirTextoEnLineas(texto: string | null): LineaDeCarrito[] {
  if (!texto) return LINEAS_VACIAS;
  try {
    const lineas = normalizarLineasDelCarrito(JSON.parse(texto));
    return lineas.length > 0 ? lineas : LINEAS_VACIAS;
  } catch {
    // Texto corrupto: se trata como carrito vacío y se sobrescribe en el próximo cambio.
    return LINEAS_VACIAS;
  }
}

function leerTextoDelAlmacenamiento(): string | null {
  try {
    return window.localStorage.getItem(CLAVE_DEL_CARRITO);
  } catch {
    // El navegador puede bloquear localStorage (modo privado estricto): se usa lo último conocido.
    return textoGuardado;
  }
}

export function obtenerLineasGuardadas(): LineaDeCarrito[] {
  const texto = leerTextoDelAlmacenamiento();
  if (texto !== textoGuardado) {
    textoGuardado = texto;
    lineasGuardadas = convertirTextoEnLineas(texto);
  }
  return lineasGuardadas;
}

function avisarAlosOyentes() {
  oyentes.forEach((oyente) => oyente());
}

export function guardarLineas(lineas: LineaDeCarrito[]) {
  const texto = lineas.length > 0 ? JSON.stringify(lineas) : null;
  textoGuardado = texto;
  lineasGuardadas = lineas.length > 0 ? lineas : LINEAS_VACIAS;

  try {
    if (texto === null) window.localStorage.removeItem(CLAVE_DEL_CARRITO);
    else window.localStorage.setItem(CLAVE_DEL_CARRITO, texto);
  } catch {
    // Sin almacenamiento el carrito sigue funcionando mientras la pestaña esté abierta.
  }

  avisarAlosOyentes();
}

/** El evento "storage" avisa cuando OTRA pestaña cambia el carrito: así todas muestran lo mismo. */
function alCambiarElAlmacenamiento(evento: StorageEvent) {
  const cambioElCarrito = evento.key === CLAVE_DEL_CARRITO || evento.key === null;
  if (cambioElCarrito) avisarAlosOyentes();
}

export function suscribirseAlCarrito(oyente: () => void): () => void {
  if (oyentes.size === 0) window.addEventListener("storage", alCambiarElAlmacenamiento);
  oyentes.add(oyente);

  return () => {
    oyentes.delete(oyente);
    if (oyentes.size === 0) window.removeEventListener("storage", alCambiarElAlmacenamiento);
  };
}
