import type { CategoriaDeProducto, TipoDeProducto } from "@/lib/dominio/producto";
import type { EstadoDeUnidad } from "@/lib/dominio/unidadDeAlquiler";
import type { EstadoDePedido } from "@/lib/dominio/pedido";
import type { EstadoDeReserva, TipoDeTarifa } from "@/lib/dominio/reserva";
import type { RolDeUsuario } from "@/lib/dominio/perfil";

/**
 * Forma EXACTA de las filas tal como las devuelve la base de datos
 * (snake_case, en español). Los valores de estado, categoría, tipo y rol son
 * los mismos que usa el dominio, así que solo cambia el estilo de los nombres
 * (snake_case → camelCase) en traductores.ts.
 */

export type FilaDePerfil = {
  id: string;
  nombre_completo: string;
  rol: RolDeUsuario;
  creado_en: string;
};

export type FilaDeProducto = {
  id: string;
  slug: string;
  nombre: string;
  categoria: CategoriaDeProducto;
  tipo: TipoDeProducto;
  descripcion: string;
  especificacion: string;
  ruta_imagen: string | null;
  precio_cop: number;
  precio_alquiler_por_hora_cop: number | null;
  precio_alquiler_por_dia_cop: number | null;
  existencias: number;
  esta_publicado: boolean;
  creado_en: string;
};

export type FilaDeUnidadDeAlquiler = {
  id: string;
  producto_id: string;
  etiqueta: string;
  estado: EstadoDeUnidad;
};

export type FilaDeLineaDePedido = {
  id: string;
  pedido_id: string;
  producto_id: string;
  cantidad: number;
  precio_unitario_cop: number;
};

export type FilaDePedido = {
  id: string;
  cliente_id: string;
  estado: EstadoDePedido;
  total_cop: number;
  intento_id: string;
  creado_en: string;
};

export type FilaDeReserva = {
  id: string;
  cliente_id: string;
  unidad_de_alquiler_id: string;
  inicia_en: string;
  termina_en: string;
  tipo_de_tarifa: TipoDeTarifa;
  total_cop: number;
  estado: EstadoDeReserva;
  intento_id: string;
  creado_en: string;
};

/* ------------------------------------------------------------------ */
/* Filas con datos anidados (embebidos con select("*, tabla(columnas)")) */
/* ------------------------------------------------------------------ */

type FilaDeProductoDeUnaLinea = {
  nombre: string;
  slug: string;
  ruta_imagen: string | null;
};

export type FilaDeLineaConProducto = FilaDeLineaDePedido & { productos: FilaDeProductoDeUnaLinea | null };

export type FilaDePedidoConLineas = FilaDePedido & { lineas_de_pedido: FilaDeLineaConProducto[] };

/** La reserva con la unidad y la bicicleta anidadas, tal como las devuelve PostgREST. */
export type FilaDeReservaConBicicleta = FilaDeReserva & {
  unidades_de_alquiler: {
    etiqueta: string;
    productos: FilaDeProductoDeUnaLinea | null;
  } | null;
};

/** Datos del panel de administración: cada fila trae el nombre del cliente o del producto. */
export type NombreDeCliente = { nombre_completo: string } | null;

export type FilaDePedidoConCliente = FilaDePedido & { perfiles: NombreDeCliente };

export type FilaDeReservaConDetalle = FilaDeReserva & {
  perfiles: NombreDeCliente;
  unidades_de_alquiler: { etiqueta: string; productos: { nombre: string } | null } | null;
};

export type FilaDeUnidadConProducto = FilaDeUnidadDeAlquiler & { productos: { nombre: string } | null };

/** Fila que devuelve la función SQL admin_listar_usuarios (el correo viene de auth.users). */
export type FilaDeUsuarioDeAdmin = {
  id: string;
  nombre_completo: string;
  correo: string | null;
  rol: RolDeUsuario;
  creado_en: string;
};

/** Fila única que devuelve la función SQL admin_obtener_indicadores. */
export type FilaDeIndicadores = {
  ventas_del_mes_cop: number;
  pedidos_del_mes: number;
  reservas_por_entregar: number;
  reservas_activas: number;
  reservas_completadas_del_mes: number;
  ingresos_por_alquiler_del_mes_cop: number;
  unidades_en_mantenimiento: number;
};
