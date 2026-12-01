/**
 * Textos de la interfaz que se repiten en más de un lugar. Cada uno vive aquí
 * una sola vez para que cambiar una frase de marca sea tocar un solo archivo.
 * Los textos de un único componente se quedan junto a ese componente.
 */

/** Descripción de un error al LEER datos de la tienda (catálogo, pedidos, reservas, perfil). */
export const MENSAJE_DE_ERROR_DE_CARGA =
  "Hubo un problema al conectar con la tienda. Recarga la página en unos minutos.";

/** Descripción de un error al LEER datos en el panel de administración. */
export const MENSAJE_DE_ERROR_DE_CARGA_ADMIN =
  "Hubo un problema al consultar la base de datos. Recarga la página en unos minutos.";

/** Aviso bajo el total antes de comprar: el checkout es de práctica. */
export const AVISO_DE_COMPRA_SIMULADA = "Compra simulada: no se realiza ningún cobro real.";

/** El mismo aviso ya en pasado, para el pedido confirmado. */
export const AVISO_DE_COMPRA_SIMULADA_REALIZADA = "Compra simulada: no se realizó ningún cobro real.";

/** Título de los estados vacíos de compras (carrito, checkout, "Mis pedidos"). */
export const TITULO_DE_SIN_COMPRAS = "Todavía no has empezado a rodar.";

/** Mensaje general de un formulario cuando varios campos tienen error (cada uno lleva el suyo debajo). */
export const MENSAJE_DE_REVISAR_CAMPOS = "Revisa los campos marcados.";
