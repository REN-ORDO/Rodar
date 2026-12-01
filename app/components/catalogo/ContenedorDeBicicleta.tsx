import { notFound } from "next/navigation";
import BotonEnlace from "@/app/components/ui/BotonEnlace";
import Contenedor from "@/app/components/ui/Contenedor";
import { cargarOMostrarError } from "@/app/components/ui/cargarOMostrarError";
import { buscarProductoPorSlug } from "@/lib/datos/productos";
import { RUTAS } from "@/lib/dominio/rutas";
import AgregarAlCarrito from "./AgregarAlCarrito";
import DetalleDeBicicleta from "./DetalleDeBicicleta";

type PropiedadesDeContenedorDeBicicleta = {
  /** La promesa de params que entrega la página; se espera aquí, dentro de <Suspense>. */
  parametros: Promise<{ slug: string }>;
};

/**
 * Contenedor: busca el producto por su slug. Si no existe responde 404; si la
 * base falla, muestra un error amable (no un 404, porque la bicicleta sí podría existir).
 */
export default async function ContenedorDeBicicleta({ parametros }: PropiedadesDeContenedorDeBicicleta) {
  const { slug } = await parametros;

  const carga = await cargarOMostrarError(() => buscarProductoPorSlug(slug), {
    titulo: "No pudimos cargar esta bicicleta",
    acciones: (
      <BotonEnlace href={RUTAS.catalogo} variante="secundario">
        Volver al catálogo
      </BotonEnlace>
    ),
  });
  if (!carga.ok) return <Contenedor relleno="pagina">{carga.vistaDeError}</Contenedor>;

  const producto = carga.valor;
  if (!producto) notFound();

  return (
    <DetalleDeBicicleta producto={producto}>
      <AgregarAlCarrito slug={producto.slug} nombre={producto.nombre} existencias={producto.existencias} />
    </DetalleDeBicicleta>
  );
}
