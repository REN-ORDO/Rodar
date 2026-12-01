import type { EstadoDeReserva } from "./reserva";

/** Rutas de la aplicación en un solo lugar: nadie escribe "/catalogo" a mano. */

export const RUTAS = {
  inicio: "/",
  catalogo: "/catalogo",
  alquiler: "/alquiler",
  carrito: "/carrito",
  checkout: "/checkout",
  inicioDeSesion: "/login",
  registro: "/registro",
  /** A donde Google devuelve a la persona para que Supabase termine de iniciar su sesión. */
  retornoDeGoogle: "/auth/callback",
  cuenta: "/cuenta",
  admin: "/admin",
  adminInventario: "/admin/inventario",
  adminVentas: "/admin/ventas",
  adminReservas: "/admin/reservas",
  adminUsuarios: "/admin/usuarios",
} as const;

export function rutaDeBicicleta(slug: string): string {
  return `/bicicletas/${slug}`;
}

export function rutaDeAlquilerDeBicicleta(slug: string): string {
  return `/alquiler/${slug}`;
}

export function rutaDePedido(pedidoId: string): string {
  return `/pedidos/${pedidoId}`;
}

export function rutaDeReserva(reservaId: string): string {
  return `/reservas/${reservaId}`;
}

/** Lista de reservas del panel ya filtrada por un estado: /admin/reservas?estado=activa */
export function rutaDeReservasConEstado(estado: EstadoDeReserva): string {
  return `${RUTAS.adminReservas}?estado=${estado}`;
}

/** Ruta de login que recuerda a dónde volver después de entrar. */
export function rutaDeInicioDeSesion(siguiente: string): string {
  return `${RUTAS.inicioDeSesion}?siguiente=${encodeURIComponent(siguiente)}`;
}

/** Ruta de registro que recuerda a dónde volver, igual que rutaDeInicioDeSesion. */
export function rutaDeRegistro(siguiente: string): string {
  return `${RUTAS.registro}?siguiente=${encodeURIComponent(siguiente)}`;
}

/** Tabulaciones, saltos de línea y demás caracteres invisibles, más la barra invertida. */
const CARACTERES_QUE_EL_NAVEGADOR_ELIMINA_O_CONVIERTE = /[\u0000-\u001f\u007f\\]/;

/** Origen inventado (".invalid" nunca resuelve): solo sirve para que `new URL` resuelva la ruta y comparar su origen. */
const ORIGEN_DE_PRUEBA = "http://rodar.invalid";

/**
 * Evita "open redirect": después de iniciar sesión solo se vuelve a rutas
 * internas. "//otro-sitio.com" y "https://..." se rechazan.
 *
 * Los navegadores eliminan tabulaciones y saltos de línea al interpretar una
 * URL, así que "/<tab>/otro-sitio.com" acabaría siendo "//otro-sitio.com".
 * Por eso se rechazan los caracteres de control y la barra invertida, y se
 * comprueba además que la URL resuelta siga en el mismo origen.
 */
export function esRutaInternaSegura(ruta: string | null | undefined): ruta is string {
  if (!ruta) return false;
  if (!ruta.startsWith("/") || ruta.startsWith("//")) return false;
  if (CARACTERES_QUE_EL_NAVEGADOR_ELIMINA_O_CONVIERTE.test(ruta)) return false;

  return new URL(ruta, ORIGEN_DE_PRUEBA).origin === ORIGEN_DE_PRUEBA;
}

/**
 * La ruta pedida si es interna y segura; si no, la de reemplazo (por defecto
 * /cuenta). Es la regla única para cualquier "vuelve a donde estabas" que venga
 * de la URL o de un formulario: después de iniciar sesión, en exigirUsuario, etc.
 */
export function rutaSeguraODefecto(ruta: string | null | undefined, rutaPorDefecto: string = RUTAS.cuenta): string {
  return esRutaInternaSegura(ruta) ? ruta : rutaPorDefecto;
}
