/**
 * Nombres (`name`) de los campos de cada formulario. Los escribe el formulario
 * que los pinta y los lee la Server Action que los recibe: con una constante
 * compartida, un error de dedo es un error de TypeScript y no un campo vacío.
 * (El checkout tiene el suyo: CAMPOS_DEL_CHECKOUT en app/checkout/estadoDeCompra.ts.)
 */

/** Inicio de sesión, registro y perfil. */
export const CAMPOS_DE_AUTENTICACION = {
  CORREO: "correo",
  CONTRASENA: "contrasena",
  NOMBRE_COMPLETO: "nombre_completo",
  /** Ruta a la que volver después de entrar. */
  SIGUIENTE: "siguiente",
} as const;

/**
 * Formulario de reserva y parámetros de la URL de /alquiler/[slug]: los de la
 * elección (fecha, hora, tarifa, periodos) más los que identifican la bici y el intento.
 */
export const CAMPOS_DE_ALQUILER = {
  FECHA: "fecha",
  HORA: "hora",
  TARIFA: "tarifa",
  PERIODOS: "periodos",
  SLUG: "slug",
  INTENTO_ID: "intento_id",
} as const;

/** Formularios en línea y filtros del panel de administración. */
export const CAMPOS_DEL_ADMIN = {
  PRODUCTO_ID: "productoId",
  EXISTENCIAS: "existencias",
  PUBLICAR: "publicar",
  UNIDAD_ID: "unidadId",
  RESERVA_ID: "reservaId",
  NUEVO_ESTADO: "nuevoEstado",
  USUARIO_ID: "usuarioId",
  NUEVO_ROL: "nuevoRol",
  BUSQUEDA: "busqueda",
  FILTRO: "filtro",
  ESTADO: "estado",
} as const;
