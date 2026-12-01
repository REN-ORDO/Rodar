import { notFound } from "next/navigation";
import BotonEnlace from "@/app/components/ui/BotonEnlace";
import ContenedorDePagina from "@/app/components/ui/ContenedorDePagina";
import { cargarOMostrarError } from "@/app/components/ui/cargarOMostrarError";
import { buscarReservaDelUsuarioPorId } from "@/lib/datos/reservas";
import { exigirUsuario } from "@/lib/datos/sesion";
import { RUTAS, rutaDeReserva } from "@/lib/dominio/rutas";
import ConfirmacionDeReserva from "./ConfirmacionDeReserva";

/**
 * Contenedor de /reservas/[id]. Sin sesión lleva al login y vuelve aquí.
 * Si la reserva no existe o es de otra persona, RLS no la devuelve y la página
 * responde 404: no se revela que ese id existe.
 */
export default async function ContenidoDeReserva({ params }: { params: PageProps<"/reservas/[id]">["params"] }) {
  const { id: reservaId } = await params;
  await exigirUsuario(rutaDeReserva(reservaId));

  const carga = await cargarOMostrarError(() => buscarReservaDelUsuarioPorId(reservaId), {
    titulo: "No pudimos cargar tu reserva",
    acciones: <BotonEnlace href={RUTAS.cuenta}>Ir a mi cuenta</BotonEnlace>,
  });
  if (!carga.ok) return <ContenedorDePagina titulo="Tu reserva">{carga.vistaDeError}</ContenedorDePagina>;

  const reserva = carga.valor;
  if (!reserva) notFound();
  return <ConfirmacionDeReserva reserva={reserva} />;
}
