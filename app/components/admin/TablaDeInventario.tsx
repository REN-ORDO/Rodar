import EstadoVacio from "@/app/components/ui/EstadoVacio";
import EtiquetaDeEstado from "@/app/components/ui/EtiquetaDeEstado";
import TablaResponsiva, { type ColumnaDeTabla } from "@/app/components/ui/TablaResponsiva";
import { formatearPrecio } from "@/lib/dominio/formato";
import { ETIQUETA_DE_CATEGORIA, type Producto } from "@/lib/dominio/producto";
import ControlDePublicacion from "./ControlDePublicacion";
import FormularioDeExistencias from "./FormularioDeExistencias";

const COLUMNAS: ColumnaDeTabla<Producto>[] = [
  {
    clave: "producto",
    titulo: "Producto",
    celda: (producto) => (
      <div>
        <p>{producto.nombre}</p>
        <p className="text-sm font-normal text-asfalto">
          {ETIQUETA_DE_CATEGORIA[producto.categoria]} · {producto.slug}
        </p>
      </div>
    ),
  },
  {
    clave: "precio",
    titulo: "Precio",
    celda: (producto) => formatearPrecio(producto.precio),
  },
  {
    clave: "existencias",
    titulo: "Existencias",
    celda: (producto) => (
      <div className="flex flex-col items-start gap-2">
        {producto.existencias === 0 && <EtiquetaDeEstado tono="aviso">Agotado</EtiquetaDeEstado>}
        <FormularioDeExistencias
          productoId={producto.id}
          nombreDelProducto={producto.nombre}
          existenciasActuales={producto.existencias}
        />
      </div>
    ),
  },
  {
    clave: "publicacion",
    titulo: "Catálogo",
    celda: (producto) => (
      <div className="flex flex-col items-start gap-2">
        <EtiquetaDeEstado tono={producto.estaPublicado ? "exito" : "neutro"}>
          {producto.estaPublicado ? "Publicado" : "Sin publicar"}
        </EtiquetaDeEstado>
        <ControlDePublicacion
          productoId={producto.id}
          nombreDelProducto={producto.nombre}
          estaPublicado={producto.estaPublicado}
        />
      </div>
    ),
  },
];

/** Lista de productos con sus existencias y su publicación editables. */
export default function TablaDeInventario({ productos }: { productos: Producto[] }) {
  return (
    <TablaResponsiva
      descripcion="Productos del inventario"
      columnas={COLUMNAS}
      filas={productos}
      obtenerClave={(producto) => producto.id}
      estadoVacio={
        <EstadoVacio
          titulo="Ningún producto coincide"
          descripcion="Prueba con otra palabra o quita los filtros para ver todo el inventario."
        />
      }
    />
  );
}
