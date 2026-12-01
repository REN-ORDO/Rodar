import EstadoVacio from "@/app/components/ui/EstadoVacio";
import { cargarOMostrarError } from "@/app/components/ui/cargarOMostrarError";
import { listarProductosAlquilables } from "@/lib/datos/productos";
import ListaDeBicicletasAlquilables from "./ListaDeBicicletasAlquilables";

/** Contenedor de /alquiler: lee las bicicletas alquilables y decide si mostrar la lista, el vacío o el error. */
export default async function ListadoDeAlquiler() {
  const carga = await cargarOMostrarError(() => listarProductosAlquilables(), {
    titulo: "No pudimos cargar las bicicletas",
  });
  if (!carga.ok) return carga.vistaDeError;

  const bicicletas = carga.valor;
  if (bicicletas.length === 0) {
    return (
      <EstadoVacio
        titulo="Pronto habrá bicis para alquilar"
        descripcion="Estamos preparando la flota. Vuelve en unos días y reserva tu próxima aventura."
      />
    );
  }

  return <ListaDeBicicletasAlquilables bicicletas={bicicletas} />;
}
