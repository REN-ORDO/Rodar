import { cargarOMostrarError } from "@/app/components/ui/cargarOMostrarError";
import EstadoDeError from "@/app/components/ui/EstadoDeError";
import BotonEnlace from "@/app/components/ui/BotonEnlace";
import { obtenerPerfilActual, obtenerUsuarioActual } from "@/lib/datos/sesion";
import { esAdministrador } from "@/lib/dominio/perfil";
import { RUTAS } from "@/lib/dominio/rutas";
import { actualizarNombre } from "@/app/cuenta/acciones";
import BloqueDeCuenta from "./BloqueDeCuenta";
import DatosDelPerfil from "./DatosDelPerfil";

const TITULO_DE_ERROR_DE_PERFIL = "No pudimos cargar tu perfil";
const DESCRIPCION_DE_ERROR_DE_PERFIL =
  "Recarga la página en unos minutos. Si el problema sigue, cierra sesión y vuelve a entrar.";

/** Contenedor: lee el perfil y el correo de la sesión y se los pasa al presentacional. */
export default async function SeccionDePerfil() {
  // obtenerPerfilActual lanza si la base falla y devuelve null si no hay perfil: ambos casos muestran el mismo error.
  const carga = await cargarOMostrarError(() => Promise.all([obtenerUsuarioActual(), obtenerPerfilActual()]), {
    titulo: TITULO_DE_ERROR_DE_PERFIL,
    descripcion: DESCRIPCION_DE_ERROR_DE_PERFIL,
  });

  const [usuario, perfil] = carga.ok ? carga.valor : [null, null];

  return (
    <BloqueDeCuenta id="perfil" titulo="Mi perfil">
      {!carga.ok && carga.vistaDeError}
      {carga.ok && !perfil && (
        <EstadoDeError titulo={TITULO_DE_ERROR_DE_PERFIL} descripcion={DESCRIPCION_DE_ERROR_DE_PERFIL} />
      )}
      {perfil && (
        <DatosDelPerfil
          nombre={perfil.nombreCompleto}
          correo={usuario?.correo ?? null}
          accionDeActualizarNombre={actualizarNombre}
        />
      )}
      {esAdministrador(perfil) && (
        <BotonEnlace href={RUTAS.admin} variante="secundario" className="mt-6">
          Ir al panel de administración
        </BotonEnlace>
      )}
    </BloqueDeCuenta>
  );
}
