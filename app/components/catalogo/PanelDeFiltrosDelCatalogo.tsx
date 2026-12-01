"use client";

import SeccionColapsable from "@/app/components/ui/SeccionColapsable";
import { useAplicarFiltrosDelCatalogo } from "@/app/hooks/useAplicarFiltrosDelCatalogo";
import { ETIQUETA_DE_TIPO, hayFiltroDePrecio, type FiltrosDelCatalogo } from "@/lib/dominio/catalogo";
import type { ConteosDelCatalogo } from "@/lib/dominio/conteosDelCatalogo";
import { CATEGORIAS_DE_PRODUCTO, ETIQUETA_DE_CATEGORIA, TIPOS_DE_PRODUCTO } from "@/lib/dominio/producto";
import OpcionConConteo from "./OpcionConConteo";
import RangoDePrecio from "./RangoDePrecio";

type PropiedadesDePanelDeFiltrosDelCatalogo = {
  filtros: FiltrosDelCatalogo;
  conteos: ConteosDelCatalogo;
};

/**
 * Filtros en secciones colapsables: categoría y tipo como tarjetas con su
 * conteo, y precio con campos y rango. No hay botón "Aplicar": cada cambio se
 * aplica al instante en la dirección. Cada sección con un filtro puesto trae su "Limpiar".
 */
export default function PanelDeFiltrosDelCatalogo({ filtros, conteos }: PropiedadesDePanelDeFiltrosDelCatalogo) {
  const { aplicarFiltros, estaActualizando } = useAplicarFiltrosDelCatalogo();

  return (
    <div aria-busy={estaActualizando} className="flex flex-col">
      <SeccionColapsable
        titulo="Categoría"
        alLimpiar={filtros.categoria ? () => aplicarFiltros({ ...filtros, categoria: undefined }) : undefined}
      >
        <div className="grid grid-cols-2 gap-2">
          {CATEGORIAS_DE_PRODUCTO.map((categoria) => {
            const estaSeleccionada = filtros.categoria === categoria;
            return (
              <OpcionConConteo
                key={categoria}
                etiqueta={ETIQUETA_DE_CATEGORIA[categoria]}
                cantidad={conteos.porCategoria[categoria]}
                estaSeleccionada={estaSeleccionada}
                alAlternar={() => aplicarFiltros({ ...filtros, categoria: estaSeleccionada ? undefined : categoria })}
              />
            );
          })}
        </div>
      </SeccionColapsable>

      <SeccionColapsable
        titulo="Tipo"
        alLimpiar={filtros.tipo ? () => aplicarFiltros({ ...filtros, tipo: undefined }) : undefined}
      >
        <div className="grid grid-cols-2 gap-2">
          {TIPOS_DE_PRODUCTO.map((tipo) => {
            const estaSeleccionado = filtros.tipo === tipo;
            return (
              <OpcionConConteo
                key={tipo}
                etiqueta={ETIQUETA_DE_TIPO[tipo]}
                cantidad={conteos.porTipo[tipo]}
                estaSeleccionada={estaSeleccionado}
                alAlternar={() => aplicarFiltros({ ...filtros, tipo: estaSeleccionado ? undefined : tipo })}
              />
            );
          })}
        </div>
      </SeccionColapsable>

      <SeccionColapsable
        titulo="Precio"
        alLimpiar={
          hayFiltroDePrecio(filtros)
            ? () => aplicarFiltros({ ...filtros, precioMinimo: undefined, precioMaximo: undefined })
            : undefined
        }
      >
        {/* key = rango aplicado: si cambia desde un chip o "Limpiar", los campos y el rango se reinician. */}
        <RangoDePrecio
          key={`${filtros.precioMinimo}-${filtros.precioMaximo}`}
          precioMinimo={filtros.precioMinimo}
          precioMaximo={filtros.precioMaximo}
          alConfirmar={(rango) => aplicarFiltros({ ...filtros, ...rango })}
        />
      </SeccionColapsable>
    </div>
  );
}
