import EtiquetaDeEstado from "@/app/components/ui/EtiquetaDeEstado";
import TarjetaDeBicicleta from "@/app/components/ui/TarjetaDeBicicleta";
import { hayExistencias, type Producto } from "@/lib/dominio/producto";
import { rutaDeBicicleta } from "@/lib/dominio/rutas";

type PropiedadesDeCuadriculaDeProductos = {
  productos: Producto[];
};

/** Rejilla de tarjetas del catálogo. Presentacional: solo recibe productos. */
export default function CuadriculaDeProductos({ productos }: PropiedadesDeCuadriculaDeProductos) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {productos.map((producto) => (
        <li key={producto.id}>
          <TarjetaDeBicicleta
            nombre={producto.nombre}
            especificacion={producto.especificacion}
            precio={producto.precio}
            rutaDeImagen={producto.rutaDeImagen}
            href={rutaDeBicicleta(producto.slug)}
            etiquetas={!hayExistencias(producto) && <EtiquetaDeEstado tono="aviso">Agotada</EtiquetaDeEstado>}
          />
        </li>
      ))}
    </ul>
  );
}
