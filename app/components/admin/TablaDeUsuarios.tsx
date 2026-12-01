import EstadoVacio from "@/app/components/ui/EstadoVacio";
import EtiquetaDeEstadoPorTabla from "@/app/components/ui/EtiquetaDeEstadoPorTabla";
import TablaResponsiva, { type ColumnaDeTabla } from "@/app/components/ui/TablaResponsiva";
import type { Tono } from "@/app/components/ui/tonos";
import type { UsuarioDeAdmin } from "@/lib/dominio/administracion";
import { ETIQUETA_DE_ROL, type RolDeUsuario } from "@/lib/dominio/perfil";
import ControlDeRol from "./ControlDeRol";

const TONO_POR_ROL: Record<RolDeUsuario, Tono> = {
  cliente: "neutro",
  administrador: "informacion",
};

type PropiedadesDeTablaDeUsuarios = {
  usuarios: UsuarioDeAdmin[];
  /** Esa fila no tiene botón: nadie cambia su propio rol. */
  idDelUsuarioActual: string;
};

/** Usuarios con su rol y el botón para dar o quitar el rol de administrador. */
export default function TablaDeUsuarios({ usuarios, idDelUsuarioActual }: PropiedadesDeTablaDeUsuarios) {
  const columnas: ColumnaDeTabla<UsuarioDeAdmin>[] = [
    {
      clave: "nombre",
      titulo: "Nombre",
      celda: (usuario) => usuario.nombreCompleto,
    },
    {
      clave: "correo",
      titulo: "Correo",
      celda: (usuario) => <span className="break-all">{usuario.correo}</span>,
    },
    {
      clave: "rol",
      titulo: "Rol",
      celda: (usuario) => (
        <EtiquetaDeEstadoPorTabla estado={usuario.rol} tonoPorEstado={TONO_POR_ROL} etiquetaPorEstado={ETIQUETA_DE_ROL} />
      ),
    },
    {
      clave: "accion",
      titulo: "Acción",
      celda: (usuario) =>
        usuario.id === idDelUsuarioActual ? (
          <span className="text-sm text-asfalto">Eres tú</span>
        ) : (
          <ControlDeRol usuarioId={usuario.id} nombreDelUsuario={usuario.nombreCompleto} rolActual={usuario.rol} />
        ),
    },
  ];

  return (
    <TablaResponsiva
      descripcion="Usuarios y su rol"
      columnas={columnas}
      filas={usuarios}
      obtenerClave={(usuario) => usuario.id}
      estadoVacio={
        <EstadoVacio titulo="Aún no hay usuarios" descripcion="Cuando alguien se registre aparecerá aquí." />
      }
    />
  );
}
