import { connection } from "next/server";
import { cargarOMostrarError } from "@/app/components/ui/cargarOMostrarError";
import { obtenerPerfilActual, exigirUsuario } from "@/lib/datos/sesion";
import { RUTAS } from "@/lib/dominio/rutas";
import FormularioDeCompra from "./FormularioDeCompra";

/**
 * Contenedor de /checkout: exige sesión (sin ella manda a /login y vuelve aquí).
 * Lee la sesión (cookies), por eso la página lo pinta dentro de <Suspense>.
 * El identificador del intento de compra lo gestiona el formulario en el navegador.
 */
export default async function ContenedorDelCheckout() {
  // Siempre se resuelve por petición: sin esto, un build sin Supabase configurado
  // dejaría grabada en la página la redirección al login.
  await connection();
  await exigirUsuario(RUTAS.checkout);
  // El nombre es solo una sugerencia: si el perfil no se puede leer, el checkout sigue con el campo vacío.
  // cargarOMostrarError relanza los errores de control de Next, así que no se traga ninguna redirección.
  const cargaDelPerfil = await cargarOMostrarError(() => obtenerPerfilActual(), { titulo: "No pudimos cargar tu perfil" });
  const nombreSugerido = cargaDelPerfil.ok ? (cargaDelPerfil.valor?.nombreCompleto ?? "") : "";

  return <FormularioDeCompra nombreSugerido={nombreSugerido} />;
}
