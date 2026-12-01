import { esProblemaDelCarritoEnLaCompra, PARAMETRO_DE_PROBLEMA, PARAMETRO_DE_PRODUCTO } from "@/lib/dominio/carritoErrores";
import { tomarPrimerValor, type ParametrosDeLaDireccion } from "@/lib/dominio/lectorDeFormularios";
import VistaDelCarritoEnPagina from "./VistaDelCarritoEnPagina";

type PropiedadesDeContenedorDelCarrito = {
  /** La promesa de searchParams que entrega la página; se espera aquí, dentro de <Suspense>. */
  parametros: Promise<ParametrosDeLaDireccion>;
};

/**
 * Contenedor de la página /carrito: si el checkout devolvió a la persona con un
 * problema (?problema=existencias_insuficientes&producto=trail-x1), se lo pasa a la vista
 * para que explique qué producto fue.
 */
export default async function ContenedorDelCarrito({ parametros }: PropiedadesDeContenedorDelCarrito) {
  const direccion = await parametros;
  const problema = tomarPrimerValor(direccion[PARAMETRO_DE_PROBLEMA]);
  const slug = tomarPrimerValor(direccion[PARAMETRO_DE_PRODUCTO]);

  const problemaDeCompra =
    esProblemaDelCarritoEnLaCompra(problema) && slug ? { problema, slug } : undefined;

  return <VistaDelCarritoEnPagina problemaDeCompra={problemaDeCompra} />;
}
