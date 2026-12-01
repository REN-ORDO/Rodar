import BotonEnlace from "@/app/components/ui/BotonEnlace";
import { cargarOMostrarError } from "@/app/components/ui/cargarOMostrarError";
import EstadoVacio from "@/app/components/ui/EstadoVacio";
import { contarProductosPorOpcion, listarProductosPublicados } from "@/lib/datos/productos";
import { contarFiltrosActivos, leerFiltrosDelCatalogo } from "@/lib/dominio/catalogo";
import { pluralizarCantidad } from "@/lib/dominio/formato";
import type { ParametrosDeLaDireccion } from "@/lib/dominio/lectorDeFormularios";
import { RUTAS } from "@/lib/dominio/rutas";
import BarraDeFiltrosDelCatalogo from "./BarraDeFiltrosDelCatalogo";
import BotonDeFiltros from "./BotonDeFiltros";
import CuadriculaDeProductos from "./CuadriculaDeProductos";
import PanelDeFiltrosDelCatalogo from "./PanelDeFiltrosDelCatalogo";

/** Escritorio: panel de filtros de 288 px (cabe una tarjeta de opción con su conteo en dos columnas) y el resto para resultados. */
const CLASES_DE_LA_DISPOSICION = "grid items-start gap-8 lg:grid-cols-[18rem_minmax(0,1fr)]";

type PropiedadesDeContenedorDelCatalogo = {
  /** La promesa de searchParams que entrega la página; se espera aquí, dentro de <Suspense>. */
  parametros: Promise<ParametrosDeLaDireccion>;
};

/**
 * Contenedor: lee los filtros de la dirección, consulta los productos y sus
 * conteos por opción (dos lecturas en paralelo) y decide qué mostrar (error,
 * sin resultados o la rejilla). La barra y el panel de filtros se ven siempre
 * para que la persona pueda cambiar la búsqueda aunque no haya resultados.
 */
export default async function ContenedorDelCatalogo({ parametros }: PropiedadesDeContenedorDelCatalogo) {
  const filtros = leerFiltrosDelCatalogo(await parametros);
  const cantidadDeFiltrosActivos = contarFiltrosActivos(filtros);

  const carga = await cargarOMostrarError(
    () => Promise.all([listarProductosPublicados(filtros), contarProductosPorOpcion(filtros)]),
    {
      titulo: "No pudimos cargar el catálogo",
      acciones: (
        <BotonEnlace href={RUTAS.catalogo} variante="secundario">
          Volver a intentar
        </BotonEnlace>
      ),
    },
  );
  if (!carga.ok) return carga.vistaDeError;

  const [productos, conteos] = carga.valor;
  const panelDeFiltros = <PanelDeFiltrosDelCatalogo filtros={filtros} conteos={conteos} />;

  return (
    <div className={CLASES_DE_LA_DISPOSICION}>
      <aside aria-label="Filtros del catálogo" className="hidden lg:sticky lg:top-6 lg:block">
        {panelDeFiltros}
      </aside>

      <div className="flex flex-col gap-6">
        <BarraDeFiltrosDelCatalogo filtros={filtros} conteos={conteos} />

        <div className="flex items-center justify-between gap-4">
          <p role="status" className="text-asfalto">
            {describirResultados(productos.length)}
          </p>
          <div className="lg:hidden">
            <BotonDeFiltros cantidadDeFiltrosActivos={cantidadDeFiltrosActivos} cantidadDeProductos={productos.length}>
              {panelDeFiltros}
            </BotonDeFiltros>
          </div>
        </div>

        {productos.length === 0 ? (
          <SinResultados hayFiltrosActivos={cantidadDeFiltrosActivos > 0} />
        ) : (
          <CuadriculaDeProductos productos={productos} />
        )}
      </div>
    </div>
  );
}

function describirResultados(cantidad: number): string {
  if (cantidad === 0) return "Sin resultados";
  return pluralizarCantidad(cantidad, "producto", "productos");
}

function SinResultados({ hayFiltrosActivos }: { hayFiltrosActivos: boolean }) {
  if (!hayFiltrosActivos) {
    return <EstadoVacio titulo="Pronto habrá bicicletas aquí" descripcion="Estamos preparando el catálogo." />;
  }

  return (
    <EstadoVacio
      titulo="No encontramos resultados"
      descripcion="Prueba con otra palabra o quita algún filtro para ver más productos."
    >
      <BotonEnlace href={RUTAS.catalogo}>Limpiar filtros</BotonEnlace>
    </EstadoVacio>
  );
}
