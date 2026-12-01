import { traducirPorFragmento, type TablaDeFragmentos } from "./traduccionDeErrores";

/**
 * ÚNICO lugar donde los errores de las funciones SQL del panel (0004 y 0006) se
 * convierten en texto para la persona: qué pasó y cómo solucionarlo.
 */

const MENSAJES_POR_CODIGO: TablaDeFragmentos = {
  sin_permiso: "Tu cuenta no tiene permiso para hacer este cambio. Inicia sesión con una cuenta de administración.",
  transicion_no_permitida:
    "Ese cambio de estado no está permitido: solo se puede entregar una reserva confirmada y recibir una que está en curso. Recarga la lista para ver el estado actual.",
  reserva_no_encontrada: "No encontramos esa reserva. Recarga la lista: puede que ya no exista.",
  unidad_no_encontrada: "No encontramos esa bicicleta de alquiler. Recarga la lista e inténtalo de nuevo.",
  producto_no_encontrado: "No encontramos ese producto. Recarga la lista e inténtalo de nuevo.",
  estado_invalido: "El estado elegido no es válido. Recarga la página e inténtalo de nuevo.",
  existencias_invalidas: "Las existencias deben ser un número entero igual o mayor que cero.",
  publicacion_invalida: "No se entendió si el producto debe publicarse u ocultarse. Inténtalo de nuevo.",
  rol_invalido: "El rol elegido no es válido. Recarga la página e inténtalo de nuevo.",
  usuario_no_existe: "No encontramos a ese usuario. Recarga la lista e inténtalo de nuevo.",
  no_puedes_cambiar_tu_rol: "No puedes cambiar tu propio rol. Pídeselo a otra persona administradora.",
  ultimo_administrador: "Debe quedar al menos una persona administradora. Recarga la lista para ver el estado actual.",
};

export const MENSAJE_DE_ERROR_DE_ADMIN_DESCONOCIDO =
  "No pudimos guardar el cambio por un problema de conexión con la base de datos. Inténtalo de nuevo en unos minutos.";

/** Recibe el mensaje que devolvió Postgres (por ejemplo "sin_permiso") y devuelve el texto para la persona. */
export function traducirErrorDeAdmin(mensajeDeLaBase: string): string {
  return traducirPorFragmento(MENSAJES_POR_CODIGO, mensajeDeLaBase, MENSAJE_DE_ERROR_DE_ADMIN_DESCONOCIDO);
}
