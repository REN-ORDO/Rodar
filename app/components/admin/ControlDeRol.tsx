"use client";

import { cambiarRolDeUsuario } from "@/app/admin/usuarios/acciones";
import FormularioEnLinea from "@/app/components/ui/FormularioEnLinea";
import { CAMPOS_DEL_ADMIN } from "@/lib/dominio/camposDeFormulario";
import { ROL, type RolDeUsuario } from "@/lib/dominio/perfil";

type PropiedadesDeControlDeRol = {
  usuarioId: string;
  nombreDelUsuario: string;
  rolActual: RolDeUsuario;
};

/** Ofrece el cambio contrario al rol actual: hacer administrador a un cliente o quitarle el rol a un administrador. */
export default function ControlDeRol({ usuarioId, nombreDelUsuario, rolActual }: PropiedadesDeControlDeRol) {
  const esAdministrador = rolActual === ROL.ADMINISTRADOR;
  const rolNuevo = esAdministrador ? ROL.CLIENTE : ROL.ADMINISTRADOR;
  const textoDelCambio = esAdministrador ? "Quitar administrador" : "Hacer administrador";

  return (
    <FormularioEnLinea
      accion={cambiarRolDeUsuario}
      textoDeEnvio={textoDelCambio}
      textoDeEnvioEnCurso="Guardando…"
      descripcionDelEnvio={`${textoDelCambio}: ${nombreDelUsuario}`}
    >
      <input type="hidden" name={CAMPOS_DEL_ADMIN.USUARIO_ID} value={usuarioId} />
      <input type="hidden" name={CAMPOS_DEL_ADMIN.NUEVO_ROL} value={rolNuevo} />
    </FormularioEnLinea>
  );
}
