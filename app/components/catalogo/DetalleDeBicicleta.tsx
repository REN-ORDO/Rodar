import type { ReactNode } from "react";
import BotonEnlace from "@/app/components/ui/BotonEnlace";
import Contenedor from "@/app/components/ui/Contenedor";
import EtiquetaDeEstado from "@/app/components/ui/EtiquetaDeEstado";
import FotoDeProducto from "@/app/components/ui/FotoDeProducto";
import Sobretitulo from "@/app/components/ui/Sobretitulo";
import Tarjeta from "@/app/components/ui/Tarjeta";
import { formatearPrecio } from "@/lib/dominio/formato";
import { ETIQUETA_DE_CATEGORIA, sePuedeAlquilar, type Producto, type ProductoAlquilable } from "@/lib/dominio/producto";
import { RUTAS, rutaDeAlquilerDeBicicleta } from "@/lib/dominio/rutas";

/** Por debajo de este número de unidades se avisa que quedan pocas, para decidir sin esperar. */
const UMBRAL_DE_POCAS_EXISTENCIAS = 3;

/** Foto grande: a partir de 1024 px ocupa la mitad del contenedor (1200 px). */
const TAMANOS_DE_LA_FOTO = "(min-width: 1024px) 600px, 100vw";

type PropiedadesDeDetalleDeBicicleta = {
  producto: Producto;
  /** Zona de compra (selector de cantidad y botón). Es interactiva, por eso la pone quien llama. */
  children: ReactNode;
};

/** Ficha de un producto: foto, especificación, descripción, precio y disponibilidad. Presentacional. */
export default function DetalleDeBicicleta({ producto, children }: PropiedadesDeDetalleDeBicicleta) {
  return (
    <Contenedor relleno="pagina">
      <BotonEnlace href={RUTAS.catalogo} variante="texto" className="mb-6">
        ← Volver al catálogo
      </BotonEnlace>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <FotoDeProducto
          variante="ficha"
          rutaDeImagen={producto.rutaDeImagen}
          descripcion={`${producto.nombre}, vista lateral`}
          tamanosDeImagen={TAMANOS_DE_LA_FOTO}
          esPrioritaria
        />

        <div className="flex flex-col gap-6">
          <header>
            <Sobretitulo>
              {ETIQUETA_DE_CATEGORIA[producto.categoria]} · {producto.especificacion}
            </Sobretitulo>
            <h1 className="mt-2 font-titulos text-titular">{producto.nombre}</h1>
            <p className="mt-4 text-3xl font-semibold">{formatearPrecio(producto.precio)}</p>
          </header>

          <p className="max-w-prose text-lg">{producto.descripcion}</p>

          <EtiquetaDeDisponibilidad existencias={producto.existencias} />

          {children}

          {sePuedeAlquilar(producto) && <InvitacionAlAlquiler producto={producto} />}
        </div>
      </div>
    </Contenedor>
  );
}

function EtiquetaDeDisponibilidad({ existencias }: { existencias: number }) {
  if (existencias < 1) return <EtiquetaDeEstado tono="aviso">Agotada</EtiquetaDeEstado>;
  if (existencias <= UMBRAL_DE_POCAS_EXISTENCIAS) {
    return <EtiquetaDeEstado tono="aviso">Quedan pocas unidades ({existencias})</EtiquetaDeEstado>;
  }
  return <EtiquetaDeEstado tono="exito">Disponible</EtiquetaDeEstado>;
}

function InvitacionAlAlquiler({ producto }: { producto: ProductoAlquilable }) {
  return (
    <Tarjeta como="aside" className="flex flex-col gap-3">
      <p className="font-semibold">¿Prefieres probarla primero?</p>
      <p className="text-asfalto">
        Alquílala desde {formatearPrecio(producto.precioDeAlquilerPorHora)} por hora o{" "}
        {formatearPrecio(producto.precioDeAlquilerPorDia)} por día.
      </p>
      <BotonEnlace href={rutaDeAlquilerDeBicicleta(producto.slug)} variante="secundario" className="self-start">
        Alquilar esta bicicleta
      </BotonEnlace>
    </Tarjeta>
  );
}
