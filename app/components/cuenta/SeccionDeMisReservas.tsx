import { cargarOMostrarError } from "@/app/components/ui/cargarOMostrarError";
import { listarReservasDelUsuario } from "@/lib/datos/reservas";
import BloqueDeCuenta from "./BloqueDeCuenta";
import ListaDeReservas from "./ListaDeReservas";

/** Contenedor: lee las reservas de la persona; si la base falla, solo esta sección muestra el error. */
export default async function SeccionDeMisReservas() {
  const carga = await cargarOMostrarError(() => listarReservasDelUsuario(), {
    titulo: "No pudimos cargar tus reservas",
  });

  return (
    <BloqueDeCuenta id="reservas" titulo="Mis reservas">
      {carga.ok ? <ListaDeReservas reservas={carga.valor} /> : carga.vistaDeError}
    </BloqueDeCuenta>
  );
}
