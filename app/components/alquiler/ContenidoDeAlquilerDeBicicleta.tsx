import { notFound } from "next/navigation";
import BotonEnlace from "@/app/components/ui/BotonEnlace";
import ContenedorDePagina from "@/app/components/ui/ContenedorDePagina";
import { cargarOMostrarError } from "@/app/components/ui/cargarOMostrarError";
import { buscarProductoPorSlug } from "@/lib/datos/productos";
import { obtenerUsuarioActual } from "@/lib/datos/sesion";
import { comprobarDisponibilidad, confirmarReserva } from "@/app/alquiler/[slug]/acciones";
import { fechaDeBogota } from "@/lib/dominio/alquilerFechas";
import { leerEleccionDeAlquiler } from "@/lib/dominio/alquilerEleccion";
import { leerTarifasDeAlquiler } from "@/lib/dominio/alquilerPrecio";
import { RUTAS } from "@/lib/dominio/rutas";
import AsistenteDeReserva from "./AsistenteDeReserva";

type PropiedadesDeContenidoDeAlquilerDeBicicleta = {
  params: PageProps<"/alquiler/[slug]">["params"];
  searchParams: PageProps<"/alquiler/[slug]">["searchParams"];
};

/**
 * Contenedor de /alquiler/[slug]: busca la bicicleta, mira si hay sesión y lee
 * la elección guardada en la URL; luego entrega todo al formulario de reserva.
 */
export default async function ContenidoDeAlquilerDeBicicleta({
  params,
  searchParams,
}: PropiedadesDeContenidoDeAlquilerDeBicicleta) {
  const { slug } = await params;

  const carga = await cargarOMostrarError(() => buscarProductoPorSlug(slug), {
    titulo: "No pudimos cargar esta bicicleta",
    acciones: <BotonEnlace href={RUTAS.alquiler}>Volver a las bicis</BotonEnlace>,
  });
  if (!carga.ok) return <ContenedorDePagina titulo="Reserva tu bici">{carga.vistaDeError}</ContenedorDePagina>;

  const bicicleta = carga.valor;
  const tarifas = bicicleta ? leerTarifasDeAlquiler(bicicleta) : null;
  if (!bicicleta || !tarifas) notFound();

  const usuario = await obtenerUsuarioActual();
  const parametrosDeLaUrl = await searchParams;
  // La fecha de hoy se calcula después de leer datos de la petición: así la página no se prerenderiza con un "hoy" viejo.
  const fechaDeHoy = fechaDeBogota(new Date());

  return (
    <ContenedorDePagina
      sobretitulo={`Alquiler · ${bicicleta.especificacion}`}
      titulo={bicicleta.nombre}
      descripcion={bicicleta.descripcion}
      acciones={
        <BotonEnlace href={RUTAS.alquiler} variante="secundario">
          Ver otras bicis
        </BotonEnlace>
      }
    >
      <AsistenteDeReserva
        slugDeLaBicicleta={bicicleta.slug}
        nombreDeLaBicicleta={bicicleta.nombre}
        rutaDeImagen={bicicleta.rutaDeImagen}
        tarifas={tarifas}
        eleccionInicial={leerEleccionDeAlquiler(parametrosDeLaUrl, fechaDeHoy)}
        fechaDeHoy={fechaDeHoy}
        haySesion={usuario !== null}
        accionDeComprobarDisponibilidad={comprobarDisponibilidad}
        accionDeConfirmar={confirmarReserva}
      />
    </ContenedorDePagina>
  );
}
