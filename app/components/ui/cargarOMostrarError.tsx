import type { ReactElement, ReactNode } from "react";
import { unstable_rethrow } from "next/navigation";
import { MENSAJE_DE_ERROR_DE_CARGA } from "@/lib/dominio/copys";
import EstadoDeError from "./EstadoDeError";

type VistaDeErrorDeCarga = {
  titulo: string;
  /** Por defecto: MENSAJE_DE_ERROR_DE_CARGA. */
  descripcion?: string;
  /** Botón o enlace para reintentar o volver. */
  acciones?: ReactNode;
};

type ResultadoDeCarga<Valor> = { ok: true; valor: Valor } | { ok: false; vistaDeError: ReactElement };

/**
 * Ejecuta una lectura de datos y, si falla, devuelve la vista de error ya armada
 * en vez de tirar la página. Es una función (no un componente) a propósito: así
 * sirve igual con envolturas distintas, con notFound() después y con retornos
 * tempranos, y funciona en Server Components dentro de <Suspense>.
 *
 *   const carga = await cargarOMostrarError(() => listarPedidosDelCliente(), {
 *     titulo: "No pudimos cargar tus pedidos",
 *   });
 *   if (!carga.ok) return <ContenedorDePagina titulo="Mis pedidos">{carga.vistaDeError}</ContenedorDePagina>;
 *   const pedidos = carga.valor;
 *
 * Los errores de control de Next (redirect, notFound, "esta ruta es dinámica")
 * NO se tragan: se relanzan para que el framework los atienda.
 */
export async function cargarOMostrarError<Valor>(
  cargar: () => Promise<Valor>,
  { titulo, descripcion = MENSAJE_DE_ERROR_DE_CARGA, acciones }: VistaDeErrorDeCarga,
): Promise<ResultadoDeCarga<Valor>> {
  try {
    return { ok: true, valor: await cargar() };
  } catch (error) {
    unstable_rethrow(error);
    return {
      ok: false,
      vistaDeError: (
        <EstadoDeError titulo={titulo} descripcion={descripcion}>
          {acciones}
        </EstadoDeError>
      ),
    };
  }
}
