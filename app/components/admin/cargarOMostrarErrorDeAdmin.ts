import { cargarOMostrarError } from "@/app/components/ui/cargarOMostrarError";
import { MENSAJE_DE_ERROR_DE_CARGA_ADMIN } from "@/lib/dominio/copys";

/**
 * cargarOMostrarError con el mensaje del panel ("...consultar la base de datos"):
 * los contenedores del admin solo ponen el título de lo que no pudieron cargar.
 */
export function cargarOMostrarErrorDeAdmin<Valor>(cargar: () => Promise<Valor>, tituloDelError: string) {
  return cargarOMostrarError(cargar, { titulo: tituloDelError, descripcion: MENSAJE_DE_ERROR_DE_CARGA_ADMIN });
}
