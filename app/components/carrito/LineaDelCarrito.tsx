import Link from "next/link";
import Aviso from "@/app/components/ui/Aviso";
import Boton from "@/app/components/ui/Boton";
import MiniaturaDeProducto from "@/app/components/ui/MiniaturaDeProducto";
import SelectorDeCantidad from "@/app/components/ui/SelectorDeCantidad";
import { cantidadMaximaDe } from "@/lib/dominio/carrito";
import { CANTIDAD_MAXIMA_POR_LINEA } from "@/lib/dominio/constantes";
import { formatearPrecio } from "@/lib/dominio/formato";
import type { LineaDeCarrito } from "@/lib/dominio/pedido";
import type { Producto } from "@/lib/dominio/producto";
import { rutaDeBicicleta } from "@/lib/dominio/rutas";

type PropiedadesDeLineaDelCarrito = {
  linea: LineaDeCarrito;
  /** undefined cuando el producto ya no está publicado. */
  producto: Producto | undefined;
  /** Qué le pasa a la línea y cómo arreglarlo (ya redactado), o null si se puede comprar tal cual. */
  textoDelProblema: string | null;
  alCambiarCantidad: (nuevaCantidad: number) => void;
  alQuitar: () => void;
  /** Se avisa al navegar al detalle (el panel se cierra). */
  alNavegar?: () => void;
};

/** Una línea del carrito: foto, nombre, cantidad editable, subtotal y quitar. Presentacional. */
export default function LineaDelCarrito({
  linea,
  producto,
  textoDelProblema,
  alCambiarCantidad,
  alQuitar,
  alNavegar,
}: PropiedadesDeLineaDelCarrito) {
  const nombre = producto?.nombre ?? "Producto no disponible";
  const maximoDeUnidades = producto ? cantidadMaximaDe(producto.existencias) : CANTIDAD_MAXIMA_POR_LINEA;

  return (
    <li className="flex flex-col gap-3 border-b border-concreto py-4 first:pt-0">
      <div className="flex gap-4">
        <MiniaturaDeProducto rutaDeImagen={producto?.rutaDeImagen ?? null} />
        <div className="min-w-0 flex-1">
          {producto ? (
            <Link
              href={rutaDeBicicleta(producto.slug)}
              onClick={alNavegar}
              className="font-titulos text-xl font-bold tracking-tight hover:underline"
            >
              {nombre}
            </Link>
          ) : (
            <p className="font-titulos text-xl font-bold tracking-tight">{nombre}</p>
          )}
          {producto && <p className="text-sm text-asfalto">{formatearPrecio(producto.precio)} c/u</p>}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <SelectorDeCantidad
          valor={linea.cantidad}
          alCambiar={alCambiarCantidad}
          etiqueta={`Cantidad de ${nombre}`}
          maximo={maximoDeUnidades}
        />
        {producto && <p className="font-semibold">{formatearPrecio(producto.precio * linea.cantidad)}</p>}
        <Boton variante="texto" onClick={alQuitar} aria-label={`Quitar ${nombre} del carrito`}>
          Quitar
        </Boton>
      </div>

      {textoDelProblema && <Aviso tono="aviso">{textoDelProblema}</Aviso>}
    </li>
  );
}
