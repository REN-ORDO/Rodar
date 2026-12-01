import type { ParametrosDeLaDireccion } from "@/lib/dominio/lectorDeFormularios";

/** Lo que Next.js 16 entrega a una página como searchParams: una promesa de los parámetros de la dirección. */
export type ParametrosDeBusqueda = Promise<ParametrosDeLaDireccion>;
