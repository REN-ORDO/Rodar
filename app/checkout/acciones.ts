"use server";

import { updateTag } from "next/cache";
import { buscarProductoPorSlug, ETIQUETA_DE_CACHE_DE_PRODUCTOS } from "@/lib/datos/productos";
import { crearPedido } from "@/lib/datos/pedidos";
import { obtenerUsuarioActual } from "@/lib/datos/sesion";
import { normalizarLineasDelCarrito } from "@/lib/dominio/carrito";
import type { RechazoDeCompra } from "@/lib/dominio/carritoErrores";
import { validarContactoDeEntrega, type ContactoDeEntrega } from "@/lib/dominio/contactoDeEntrega";
import { MENSAJE_DE_REVISAR_CAMPOS } from "@/lib/dominio/copys";
import { esUuid } from "@/lib/dominio/identificadores";
import { leerCampoDeTexto } from "@/lib/dominio/lectorDeFormularios";
import type { LineaDeCarrito } from "@/lib/dominio/pedido";
import { CAMPOS_DEL_CHECKOUT, type EstadoDeCompra } from "./estadoDeCompra";

const MENSAJE_SIN_SESION = "Tu sesión terminó. Inicia sesión de nuevo para confirmar la compra. Tu carrito sigue guardado.";
const MENSAJE_DE_CARRITO_VACIO = "Tu carrito está vacío. Agrega una bicicleta para poder comprar.";
const MENSAJE_DE_FALLO_GENERAL =
  "No pudimos confirmar tu compra. No se cobró nada: espera un momento y vuelve a intentarlo.";

function leerLineasDelCarrito(datos: FormData): LineaDeCarrito[] {
  try {
    return normalizarLineasDelCarrito(JSON.parse(leerCampoDeTexto(datos, CAMPOS_DEL_CHECKOUT.lineas)));
  } catch {
    return [];
  }
}

function crearError(mensaje: string, valores: ContactoDeEntrega): EstadoDeCompra {
  return { resultado: "error", mensaje, valores };
}

/** El estado de error con los problemas por campo, o null si el contacto está bien. */
function validarContacto(contacto: ContactoDeEntrega): EstadoDeCompra | null {
  const errores = validarContactoDeEntrega(contacto);
  if (Object.keys(errores).length === 0) return null;
  return { resultado: "error", mensaje: MENSAJE_DE_REVISAR_CAMPOS, errores, valores: contacto };
}

async function leerNombreDelProducto(slug: string): Promise<string> {
  try {
    const producto = await buscarProductoPorSlug(slug);
    return producto?.nombre ?? slug;
  } catch {
    return slug;
  }
}

/**
 * Traduce un rechazo de la base a un mensaje claro. Los problemas de un producto
 * se devuelven con `productoConProblema` para que la página lleve a la persona
 * al carrito, donde puede arreglarlo.
 */
async function explicarRechazo(rechazo: RechazoDeCompra, valores: ContactoDeEntrega): Promise<EstadoDeCompra> {
  const { motivo, slug } = rechazo;

  if (motivo === "no_autenticado") return crearError(MENSAJE_SIN_SESION, valores);
  if (motivo === "carrito_vacio") return crearError(MENSAJE_DE_CARRITO_VACIO, valores);

  const esProblemaDeUnProducto =
    slug !== null &&
    (motivo === "existencias_insuficientes" || motivo === "producto_no_encontrado" || motivo === "cantidad_invalida");
  if (!esProblemaDeUnProducto) return crearError(MENSAJE_DE_FALLO_GENERAL, valores);

  // Si faltan existencias, el catálogo en caché quedó desactualizado: se refresca
  // para que el carrito muestre las existencias reales al volver.
  updateTag(ETIQUETA_DE_CACHE_DE_PRODUCTOS);

  const nombre = await leerNombreDelProducto(slug);
  return {
    resultado: "error",
    mensaje: `No pudimos confirmar tu compra por ${nombre}. Te llevamos al carrito para que lo ajustes. No se cobró nada.`,
    valores,
    productoConProblema: { slug, problema: motivo },
  };
}

/**
 * Confirma la compra (simulada): valida la entrada, llama a la función SQL
 * crear_pedido (que recalcula precios y descuenta existencias en una sola
 * transacción) y devuelve el id del pedido. El mismo intento_id devuelve
 * siempre el mismo pedido, así un doble clic o un reintento no duplica la compra.
 *
 * No redirige: devuelve el resultado y el formulario vacía el carrito del
 * navegador y navega, porque el carrito vive en localStorage y solo el cliente lo puede limpiar.
 */
export async function confirmarCompra(_estadoAnterior: EstadoDeCompra, datos: FormData): Promise<EstadoDeCompra> {
  const contacto: ContactoDeEntrega = {
    nombre: leerCampoDeTexto(datos, CAMPOS_DEL_CHECKOUT.nombre),
    telefono: leerCampoDeTexto(datos, CAMPOS_DEL_CHECKOUT.telefono),
    direccion: leerCampoDeTexto(datos, CAMPOS_DEL_CHECKOUT.direccion),
  };

  // Una Server Action se puede llamar sin pasar por la página: se comprueba la sesión aquí también.
  const usuario = await obtenerUsuarioActual();
  if (!usuario) return crearError(MENSAJE_SIN_SESION, contacto);

  const estadoDeContactoInvalido = validarContacto(contacto);
  if (estadoDeContactoInvalido) return estadoDeContactoInvalido;

  const intentoId = leerCampoDeTexto(datos, CAMPOS_DEL_CHECKOUT.intentoId);
  if (!esUuid(intentoId)) return crearError(MENSAJE_DE_FALLO_GENERAL, contacto);

  const lineas = leerLineasDelCarrito(datos);
  if (lineas.length === 0) return crearError(MENSAJE_DE_CARRITO_VACIO, contacto);

  try {
    const resultado = await crearPedido(intentoId, lineas);
    if (!resultado.fueCreado) return await explicarRechazo(resultado.rechazo, contacto);

    // Las existencias cambiaron: el catálogo debe mostrarlas al día en la próxima visita.
    updateTag(ETIQUETA_DE_CACHE_DE_PRODUCTOS);
    return { resultado: "exito", mensaje: "¡Compra confirmada!", pedidoId: resultado.pedidoId };
  } catch {
    return crearError(MENSAJE_DE_FALLO_GENERAL, contacto);
  }
}
