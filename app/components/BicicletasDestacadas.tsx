import BotonEnlace from "@/app/components/ui/BotonEnlace";
import EstadoVacio from "@/app/components/ui/EstadoVacio";
import Seccion from "@/app/components/ui/Seccion";
import TarjetaDeBicicleta from "@/app/components/ui/TarjetaDeBicicleta";
import { cargarOMostrarError } from "@/app/components/ui/cargarOMostrarError";
import { listarProductosPublicados } from "@/lib/datos/productos";
import { rutaDeBicicleta, RUTAS } from "@/lib/dominio/rutas";
import type { Producto } from "@/lib/dominio/producto";

const CANTIDAD_DE_DESTACADAS = 3;

/** Contenedor: lee los productos y decide qué mostrar. Si la base falla, la portada sigue en pie. */
export default async function BicicletasDestacadas() {
  const carga = await cargarOMostrarError(() => listarProductosPublicados({ tipo: "bicicleta" }), {
    titulo: "No pudimos cargar las bicicletas",
  });
  if (!carga.ok) return <SeccionDeDestacadas>{carga.vistaDeError}</SeccionDeDestacadas>;

  const destacadas = carga.valor.slice(0, CANTIDAD_DE_DESTACADAS);
  if (destacadas.length === 0) {
    return (
      <SeccionDeDestacadas>
        <EstadoVacio titulo="Pronto habrá bicicletas aquí" descripcion="Estamos preparando el catálogo." />
      </SeccionDeDestacadas>
    );
  }

  return (
    <SeccionDeDestacadas>
      <ListaDeDestacadas bicicletas={destacadas} />
    </SeccionDeDestacadas>
  );
}

function SeccionDeDestacadas({ children }: { children: React.ReactNode }) {
  return (
    <Seccion
      id="bicicletas"
      sobretitulo="Bicicletas Rodar"
      titulo="Encuentra tu ritmo."
      acciones={<BotonEnlace href={RUTAS.catalogo} variante="secundario">Ver catálogo</BotonEnlace>}
    >
      {children}
    </Seccion>
  );
}

function ListaDeDestacadas({ bicicletas }: { bicicletas: Producto[] }) {
  return (
    <ul className="grid gap-4 md:grid-cols-3">
      {bicicletas.map((bicicleta) => (
        <li key={bicicleta.id}>
          <TarjetaDeBicicleta
            nombre={bicicleta.nombre}
            especificacion={bicicleta.especificacion}
            precio={bicicleta.precio}
            rutaDeImagen={bicicleta.rutaDeImagen}
            href={rutaDeBicicleta(bicicleta.slug)}
          />
        </li>
      ))}
    </ul>
  );
}
