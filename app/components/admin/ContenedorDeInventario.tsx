import type { ParametrosDeBusqueda } from "@/app/admin/parametrosDeBusqueda";
import Campo from "@/app/components/ui/Campo";
import CampoDeSeleccion from "@/app/components/ui/CampoDeSeleccion";
import { listarProductosParaInventario, listarUnidadesParaInventario } from "@/lib/datos/admin";
import { exigirAdministrador } from "@/lib/datos/sesion";
import {
  coincideConLaBusqueda,
  cumpleElFiltroDeInventario,
  esFiltroDeInventario,
  ETIQUETA_DE_FILTRO_DE_INVENTARIO,
  FILTRO_DE_INVENTARIO,
  type FiltroDeInventario,
} from "@/lib/dominio/administracion";
import { CAMPOS_DEL_ADMIN } from "@/lib/dominio/camposDeFormulario";
import { tomarPrimerValor } from "@/lib/dominio/lectorDeFormularios";
import { ETIQUETA_DE_CATEGORIA } from "@/lib/dominio/producto";
import { RUTAS } from "@/lib/dominio/rutas";
import { cargarOMostrarErrorDeAdmin } from "./cargarOMostrarErrorDeAdmin";
import FiltrosDeListado from "./FiltrosDeListado";
import SeccionDeListado from "./SeccionDeListado";
import TablaDeInventario from "./TablaDeInventario";
import TablaDeUnidades from "./TablaDeUnidades";

/**
 * Contenedor de /admin/inventario: comprueba el rol, lee productos y unidades,
 * aplica la búsqueda y el filtro de la dirección y pinta las dos listas.
 */
export default async function ContenedorDeInventario({ parametros }: { parametros: ParametrosDeBusqueda }) {
  // Defensa en profundidad: ver el porqué en ContenedorDeListadoAdmin.
  await exigirAdministrador();

  const parametrosDeLaDireccion = await parametros;
  const busqueda = tomarPrimerValor(parametrosDeLaDireccion[CAMPOS_DEL_ADMIN.BUSQUEDA]) ?? "";
  const textoDelFiltro = tomarPrimerValor(parametrosDeLaDireccion[CAMPOS_DEL_ADMIN.FILTRO]);
  const filtro = esFiltroDeInventario(textoDelFiltro) ? textoDelFiltro : FILTRO_DE_INVENTARIO.TODOS;

  const carga = await cargarOMostrarErrorDeAdmin(
    () => Promise.all([listarProductosParaInventario(), listarUnidadesParaInventario()]),
    "No pudimos cargar el inventario",
  );
  if (!carga.ok) return carga.vistaDeError;
  const [productos, unidades] = carga.valor;

  const productosVisibles = productos.filter(
    (producto) =>
      cumpleElFiltroDeInventario(producto, filtro) &&
      coincideConLaBusqueda(busqueda, producto.nombre, producto.slug, ETIQUETA_DE_CATEGORIA[producto.categoria]),
  );
  // Las unidades pertenecen a un modelo: el filtro de publicación no aplica, la búsqueda sí.
  const unidadesVisibles = unidades.filter((unidad) =>
    coincideConLaBusqueda(busqueda, unidad.etiqueta, unidad.nombreDelProducto),
  );

  return (
    <>
      <FormularioDeFiltros busqueda={busqueda} filtro={filtro} />

      <div className="flex flex-col gap-12">
        <SeccionDeListado
          id="productos"
          titulo="Productos"
          resumen={`${productosVisibles.length} de ${productos.length} productos.`}
        >
          <TablaDeInventario productos={productosVisibles} />
        </SeccionDeListado>

        <SeccionDeListado
          id="unidades"
          titulo="Bicicletas de alquiler"
          descripcion="El estado físico es independiente de las reservas: una bicicleta en mantenimiento no se puede entregar."
          resumen={`${unidadesVisibles.length} de ${unidades.length} bicicletas.`}
        >
          <TablaDeUnidades unidades={unidadesVisibles} />
        </SeccionDeListado>
      </div>
    </>
  );
}

const OPCIONES_DE_FILTRO = Object.values(FILTRO_DE_INVENTARIO);

function FormularioDeFiltros({ busqueda, filtro }: { busqueda: string; filtro: FiltroDeInventario }) {
  return (
    <FiltrosDeListado descripcion="Buscar y filtrar el inventario" rutaSinFiltros={RUTAS.adminInventario}>
      <div className="min-w-48 flex-1 sm:max-w-sm">
        <Campo
          etiqueta="Buscar"
          name={CAMPOS_DEL_ADMIN.BUSQUEDA}
          type="search"
          defaultValue={busqueda}
          placeholder="Nombre, categoría o unidad"
        />
      </div>
      <div className="min-w-48 flex-1 sm:max-w-xs">
        <CampoDeSeleccion etiqueta="Mostrar" name={CAMPOS_DEL_ADMIN.FILTRO} defaultValue={filtro}>
          {OPCIONES_DE_FILTRO.map((opcion) => (
            <option key={opcion} value={opcion}>
              {ETIQUETA_DE_FILTRO_DE_INVENTARIO[opcion]}
            </option>
          ))}
        </CampoDeSeleccion>
      </div>
    </FiltrosDeListado>
  );
}
