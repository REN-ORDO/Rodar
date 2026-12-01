/**
 * ÚNICO lugar donde las filas de la base (snake_case) se convierten en tipos
 * del dominio (camelCase). Como la base ya está en español y comparte los
 * mismos valores de estado, la traducción es directa: solo cambia el estilo
 * de los nombres.
 */
import type {
  FilaDeIndicadores,
  FilaDeLineaDePedido,
  FilaDePedido,
  FilaDePedidoConCliente,
  FilaDePedidoConLineas,
  FilaDePerfil,
  FilaDeProducto,
  FilaDeReserva,
  FilaDeReservaConBicicleta,
  FilaDeReservaConDetalle,
  FilaDeUnidadConProducto,
  FilaDeUsuarioDeAdmin,
  NombreDeCliente,
} from "./filas";
import type { DetalleDeReserva } from "@/lib/dominio/alquilerReserva";
import type {
  IndicadoresDelPanel,
  PedidoDeAdmin,
  ReservaDeAdmin,
  UnidadDeAdmin,
  UsuarioDeAdmin,
} from "@/lib/dominio/administracion";
import type { PedidoDetallado } from "@/lib/dominio/pedidoDetallado";
import type { Producto } from "@/lib/dominio/producto";
import type { LineaDePedido, Pedido } from "@/lib/dominio/pedido";
import type { Reserva } from "@/lib/dominio/reserva";
import type { Perfil } from "@/lib/dominio/perfil";

/** Lo que se muestra cuando una fila del panel no trae el dato anidado (el perfil o la unidad se borraron). */
const NOMBRE_SI_FALTA_EL_PERFIL = "Cliente sin nombre";
const ETIQUETA_SI_FALTA_LA_UNIDAD_EN_ADMIN = "Unidad sin etiqueta";
const NOMBRE_SI_FALTA_EL_PRODUCTO_EN_ADMIN = "";
const NOMBRE_SI_EL_USUARIO_NO_TIENE_NOMBRE = "Sin nombre";
const CORREO_SI_EL_USUARIO_NO_TIENE_CORREO = "Sin correo";

/** Lo que ve el cliente en su reserva si no se puede leer la bicicleta o la unidad asignada. */
const NOMBRE_SI_NO_SE_PUEDE_LEER_LA_BICICLETA = "Bicicleta Rodar";
const ETIQUETA_SI_NO_SE_PUEDE_LEER_LA_UNIDAD = "Unidad asignada";

export function traducirProducto(fila: FilaDeProducto): Producto {
  return {
    id: fila.id,
    slug: fila.slug,
    nombre: fila.nombre,
    categoria: fila.categoria,
    tipo: fila.tipo,
    descripcion: fila.descripcion,
    especificacion: fila.especificacion,
    rutaDeImagen: fila.ruta_imagen,
    precio: fila.precio_cop,
    precioDeAlquilerPorHora: fila.precio_alquiler_por_hora_cop,
    precioDeAlquilerPorDia: fila.precio_alquiler_por_dia_cop,
    existencias: fila.existencias,
    estaPublicado: fila.esta_publicado,
  };
}

export function traducirLineaDePedido(fila: FilaDeLineaDePedido): LineaDePedido {
  return {
    id: fila.id,
    productoId: fila.producto_id,
    cantidad: fila.cantidad,
    precioUnitario: fila.precio_unitario_cop,
  };
}

/** Un pedido sin líneas: lo que necesitan los listados del panel, que no las leen. */
export function traducirPedidoSinLineas(fila: FilaDePedido): Pedido {
  return {
    id: fila.id,
    clienteId: fila.cliente_id,
    estado: fila.estado,
    total: fila.total_cop,
    creadoEn: fila.creado_en,
    lineas: [],
  };
}

export function traducirPedido(fila: FilaDePedido, filasDeLineas: FilaDeLineaDePedido[]): Pedido {
  return { ...traducirPedidoSinLineas(fila), lineas: filasDeLineas.map(traducirLineaDePedido) };
}

/** Pedido con el nombre y la foto de cada producto, para "Mis pedidos" y el detalle. */
export function traducirPedidoDetallado(fila: FilaDePedidoConLineas): PedidoDetallado {
  return {
    id: fila.id,
    estado: fila.estado,
    total: fila.total_cop,
    creadoEn: fila.creado_en,
    lineas: fila.lineas_de_pedido.map((linea) => ({
      id: linea.id,
      cantidad: linea.cantidad,
      precioUnitario: linea.precio_unitario_cop,
      producto: linea.productos
        ? { nombre: linea.productos.nombre, slug: linea.productos.slug, rutaDeImagen: linea.productos.ruta_imagen }
        : null,
    })),
  };
}

export function traducirReserva(fila: FilaDeReserva): Reserva {
  return {
    id: fila.id,
    clienteId: fila.cliente_id,
    unidadDeAlquilerId: fila.unidad_de_alquiler_id,
    inicio: fila.inicia_en,
    fin: fila.termina_en,
    tipoDeTarifa: fila.tipo_de_tarifa,
    total: fila.total_cop,
    estado: fila.estado,
    creadoEn: fila.creado_en,
  };
}

export function traducirPerfil(fila: FilaDePerfil): Perfil {
  return {
    id: fila.id,
    nombreCompleto: fila.nombre_completo,
    rol: fila.rol,
    creadoEn: fila.creado_en,
  };
}

/** Reserva con la unidad y la bicicleta reservada, lista para mostrarse al cliente. */
export function traducirDetalleDeReserva(fila: FilaDeReservaConBicicleta): DetalleDeReserva {
  const unidad = fila.unidades_de_alquiler;
  const bicicleta = unidad?.productos ?? null;

  return {
    ...traducirReserva(fila),
    etiquetaDeLaUnidad: unidad?.etiqueta ?? ETIQUETA_SI_NO_SE_PUEDE_LEER_LA_UNIDAD,
    nombreDeLaBicicleta: bicicleta?.nombre ?? NOMBRE_SI_NO_SE_PUEDE_LEER_LA_BICICLETA,
    slugDeLaBicicleta: bicicleta?.slug ?? null,
    rutaDeImagenDeLaBicicleta: bicicleta?.ruta_imagen ?? null,
  };
}

/* ------------------------------------------------------------------ */
/* Panel de administración                                             */
/* ------------------------------------------------------------------ */

function traducirNombreDelCliente(perfil: NombreDeCliente): string {
  return perfil?.nombre_completo || NOMBRE_SI_FALTA_EL_PERFIL;
}

export function traducirPedidoDeAdmin(fila: FilaDePedidoConCliente): PedidoDeAdmin {
  return {
    pedido: traducirPedidoSinLineas(fila),
    nombreDelCliente: traducirNombreDelCliente(fila.perfiles),
  };
}

export function traducirReservaDeAdmin(fila: FilaDeReservaConDetalle): ReservaDeAdmin {
  return {
    reserva: traducirReserva(fila),
    nombreDelCliente: traducirNombreDelCliente(fila.perfiles),
    etiquetaDeLaUnidad: fila.unidades_de_alquiler?.etiqueta ?? ETIQUETA_SI_FALTA_LA_UNIDAD_EN_ADMIN,
    nombreDelProducto: fila.unidades_de_alquiler?.productos?.nombre ?? NOMBRE_SI_FALTA_EL_PRODUCTO_EN_ADMIN,
  };
}

export function traducirUnidadDeAdmin(fila: FilaDeUnidadConProducto): UnidadDeAdmin {
  return {
    id: fila.id,
    etiqueta: fila.etiqueta,
    nombreDelProducto: fila.productos?.nombre ?? NOMBRE_SI_FALTA_EL_PRODUCTO_EN_ADMIN,
    estado: fila.estado,
  };
}

export function traducirUsuarioDeAdmin(fila: FilaDeUsuarioDeAdmin): UsuarioDeAdmin {
  return {
    id: fila.id,
    nombreCompleto: fila.nombre_completo || NOMBRE_SI_EL_USUARIO_NO_TIENE_NOMBRE,
    correo: fila.correo || CORREO_SI_EL_USUARIO_NO_TIENE_CORREO,
    rol: fila.rol,
  };
}

export function traducirIndicadores(fila: FilaDeIndicadores): IndicadoresDelPanel {
  return {
    // Las sumas de dinero son bigint en la base: Number() asegura un número aunque el cliente las entregue como texto.
    ventasDelMes: Number(fila.ventas_del_mes_cop),
    pedidosDelMes: fila.pedidos_del_mes,
    reservasPorEntregar: fila.reservas_por_entregar,
    reservasActivas: fila.reservas_activas,
    reservasCompletadasDelMes: fila.reservas_completadas_del_mes,
    ingresosPorAlquilerDelMes: Number(fila.ingresos_por_alquiler_del_mes_cop),
    unidadesEnMantenimiento: fila.unidades_en_mantenimiento,
  };
}
