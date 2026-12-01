import Image from "next/image";
import type { ReactNode } from "react";
import { Bike } from "lucide-react";
import { unirClases } from "./unirClases";

type VarianteDeFoto = "miniatura" | "panoramica" | "ficha";

type EstiloDeFoto = { marco: string; tamanoDelIcono: string };

const ESTILO_POR_VARIANTE: Record<VarianteDeFoto, EstiloDeFoto> = {
  // Listas (carrito, resumen, pedido): 96 px de ancho.
  miniatura: { marco: "aspect-2/1 w-24 shrink-0 rounded-control", tamanoDelIcono: "size-6" },
  // Tarjeta de catálogo: ocupa todo el ancho de la tarjeta.
  panoramica: { marco: "aspect-2/1", tamanoDelIcono: "size-16" },
  // Ficha de producto: más alta en escritorio.
  ficha: { marco: "aspect-2/1 rounded-tarjeta lg:aspect-4/3", tamanoDelIcono: "size-24" },
};

const CLASES_DEL_ZOOM = "motion-safe:transition-transform motion-safe:duration-250 motion-safe:group-hover:scale-105";

type PropiedadesDeFotoDeProducto = {
  variante: VarianteDeFoto;
  /** Ruta dentro de /public. Sin ella se muestra un icono de bicicleta. */
  rutaDeImagen: string | null;
  /** Texto alternativo; vacío si el nombre ya está al lado. */
  descripcion: string;
  /** Tamaño real en pantalla: le dice a next/image qué archivo pedir. */
  tamanosDeImagen: string;
  /** Imagen de la que depende el primer pintado (la de la ficha). */
  esPrioritaria?: boolean;
  /** Acerca la foto al pasar el cursor; el padre debe tener la clase `group`. */
  conZoomAlPasarElCursor?: boolean;
  /** Se pinta encima de la foto (etiquetas de estado). */
  children?: ReactNode;
  className?: string;
};

/** Marco con la foto de un producto o, si no hay, un icono de bicicleta. Única definición del marco y del fallback. */
export default function FotoDeProducto({
  variante,
  rutaDeImagen,
  descripcion,
  tamanosDeImagen,
  esPrioritaria = false,
  conZoomAlPasarElCursor = false,
  children,
  className,
}: PropiedadesDeFotoDeProducto) {
  const estilo = ESTILO_POR_VARIANTE[variante];

  return (
    <div className={unirClases("relative overflow-hidden bg-concreto", estilo.marco, className)}>
      {rutaDeImagen ? (
        <Image
          src={rutaDeImagen}
          alt={descripcion}
          fill
          sizes={tamanosDeImagen}
          priority={esPrioritaria}
          className={unirClases("object-cover", conZoomAlPasarElCursor && CLASES_DEL_ZOOM)}
        />
      ) : (
        <div className="flex size-full items-center justify-center text-asfalto">
          <Bike aria-hidden="true" className={estilo.tamanoDelIcono} />
        </div>
      )}
      {children}
    </div>
  );
}
