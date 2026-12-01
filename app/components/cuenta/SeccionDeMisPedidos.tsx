import { cargarOMostrarError } from "@/app/components/ui/cargarOMostrarError";
import { listarPedidosDelCliente } from "@/lib/datos/pedidos";
import BloqueDeCuenta from "./BloqueDeCuenta";
import ListaDePedidos from "./ListaDePedidos";

/** Contenedor: lee los pedidos de la persona; si la base falla, solo esta sección muestra el error. */
export default async function SeccionDeMisPedidos() {
  const carga = await cargarOMostrarError(() => listarPedidosDelCliente(), {
    titulo: "No pudimos cargar tus pedidos",
  });

  return (
    <BloqueDeCuenta id="pedidos" titulo="Mis pedidos">
      {carga.ok ? <ListaDePedidos pedidos={carga.valor} /> : carga.vistaDeError}
    </BloqueDeCuenta>
  );
}
