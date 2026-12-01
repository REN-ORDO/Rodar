import { listarUsuariosParaAdmin } from "@/lib/datos/admin";
import { exigirAdministrador } from "@/lib/datos/sesion";
import { pluralizarCantidad } from "@/lib/dominio/formato";
import { cargarOMostrarErrorDeAdmin } from "./cargarOMostrarErrorDeAdmin";
import TablaDeUsuarios from "./TablaDeUsuarios";

/** Contenedor de /admin/usuarios: comprueba el rol, lee los usuarios y pinta la tabla. */
export default async function ContenedorDeUsuarios() {
  // Defensa en profundidad: ver el porqué en ContenedorDeListadoAdmin.
  const administradorActual = await exigirAdministrador();

  const carga = await cargarOMostrarErrorDeAdmin(listarUsuariosParaAdmin, "No pudimos cargar los usuarios");
  if (!carga.ok) return carga.vistaDeError;
  const usuarios = carga.valor;

  return (
    <>
      <p role="status" className="mb-4 text-sm text-asfalto">
        {pluralizarCantidad(usuarios.length, "usuario", "usuarios")}.
      </p>
      <TablaDeUsuarios usuarios={usuarios} idDelUsuarioActual={administradorActual.id} />
    </>
  );
}
