import FotoDeProducto from "./FotoDeProducto";

/** Tamaño real en pantalla (96 px): le dice a next/image qué archivo pedir. */
const TAMANO_DE_MINIATURA = "96px";

type PropiedadesDeMiniaturaDeProducto = {
  /** Ruta dentro de /public. Sin ella se muestra un icono de bicicleta. */
  rutaDeImagen: string | null;
  /** Descripción para lectores de pantalla; vacía si el nombre ya está al lado. */
  descripcion?: string;
};

/** Foto pequeña de un producto en listas (carrito, resumen, pedido). */
export default function MiniaturaDeProducto({ rutaDeImagen, descripcion = "" }: PropiedadesDeMiniaturaDeProducto) {
  return (
    <FotoDeProducto
      variante="miniatura"
      rutaDeImagen={rutaDeImagen}
      descripcion={descripcion}
      tamanosDeImagen={TAMANO_DE_MINIATURA}
    />
  );
}
