import Link from "next/link";
import type { ReactNode } from "react";
import { formatearPrecio } from "@/lib/dominio/formato";
import FotoDeProducto from "./FotoDeProducto";
import Sobretitulo from "./Sobretitulo";
import Tarjeta from "./Tarjeta";

/** Tamaños de la foto según el ancho de pantalla (ayuda a next/image a elegir el archivo). */
const TAMANOS_DE_FOTO = "(min-width: 1280px) 380px, (min-width: 821px) 33vw, 100vw";

type PropiedadesDeTarjetaDeBicicleta = {
  nombre: string;
  /** Texto corto sobre el nombre, por ejemplo "Montaña · Rin 29". */
  especificacion: string;
  precio: number;
  /** Texto antes del precio ("Desde"). */
  prefijoDePrecio?: string;
  /** Texto después del precio ("/ día"). */
  sufijoDePrecio?: string;
  /** Ruta dentro de /public. Sin ella se muestra un icono de bicicleta. */
  rutaDeImagen: string | null;
  descripcionDeImagen?: string;
  /** Si existe, toda la tarjeta navega ahí. */
  href?: string;
  /** Etiquetas de estado (por ejemplo "Sin existencias") sobre la foto. */
  etiquetas?: ReactNode;
  /** Zona inferior para acciones (botón "Agregar"). Queda por encima del enlace de la tarjeta. */
  children?: ReactNode;
};

/** Tarjeta de producto: foto, nombre, especificación y precio. Presentacional: no sabe de datos ni rutas. */
export default function TarjetaDeBicicleta({
  nombre,
  especificacion,
  precio,
  prefijoDePrecio,
  sufijoDePrecio,
  rutaDeImagen,
  descripcionDeImagen,
  href,
  etiquetas,
  children,
}: PropiedadesDeTarjetaDeBicicleta) {
  const titulo = <h3 className="my-2 text-titulo-tarjeta">{nombre}</h3>;

  return (
    <Tarjeta
      como="article"
      relleno="ninguno"
      className="group relative flex flex-col overflow-hidden has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-carbon"
    >
      <FotoDeProducto
        variante="panoramica"
        rutaDeImagen={rutaDeImagen}
        descripcion={descripcionDeImagen ?? `${nombre}, vista lateral`}
        tamanosDeImagen={TAMANOS_DE_FOTO}
        conZoomAlPasarElCursor
      >
        {etiquetas && <div className="absolute top-3 left-3 flex flex-wrap gap-2">{etiquetas}</div>}
      </FotoDeProducto>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <Sobretitulo>{especificacion}</Sobretitulo>
          {href ? (
            // El pseudo-elemento ::after extiende el área de clic a toda la tarjeta.
            <Link href={href} className="after:absolute after:inset-0 focus-visible:outline-none">
              {titulo}
            </Link>
          ) : (
            titulo
          )}
          <p>
            {prefijoDePrecio && <span className="text-asfalto">{prefijoDePrecio} </span>}
            <span className="font-semibold">{formatearPrecio(precio)}</span>
            {sufijoDePrecio && <span className="text-asfalto"> {sufijoDePrecio}</span>}
          </p>
        </div>
        {children && <div className="relative mt-auto">{children}</div>}
      </div>
    </Tarjeta>
  );
}
