import { obtenerIndicadoresDelPanel } from "@/lib/datos/admin";
import { exigirAdministrador } from "@/lib/datos/sesion";
import { cargarOMostrarErrorDeAdmin } from "./cargarOMostrarErrorDeAdmin";
import RejillaDeIndicadores from "./RejillaDeIndicadores";

/** Contenedor: comprueba el rol, lee los indicadores y decide qué mostrar. */
export default async function ContenedorDeIndicadores() {
  // Defensa en profundidad: ver el porqué en ContenedorDeListadoAdmin.
  await exigirAdministrador();

  const carga = await cargarOMostrarErrorDeAdmin(obtenerIndicadoresDelPanel, "No pudimos calcular las cifras");
  if (!carga.ok) return carga.vistaDeError;

  return <RejillaDeIndicadores indicadores={carga.valor} />;
}
