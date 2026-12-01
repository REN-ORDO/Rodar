import { Check } from "lucide-react";
import { formatearPrecio } from "@/lib/dominio/formato";
import { tarifaDelPeriodo, type TarifasDeAlquiler } from "@/lib/dominio/alquilerPrecio";
import { TARIFAS } from "@/lib/dominio/alquilerTarifas";
import { CAMPOS_DE_ALQUILER } from "@/lib/dominio/camposDeFormulario";
import { TIPO_DE_TARIFA, type TipoDeTarifa } from "@/lib/dominio/reserva";

type PropiedadesDeSelectorDeTarifa = {
  tarifas: TarifasDeAlquiler;
  tipoSeleccionado: TipoDeTarifa;
  alCambiar: (tipoDeTarifa: TipoDeTarifa) => void;
};

/** Las tarifas en el orden en que se ofrecen: primero por hora y luego por día. */
const TIPOS_DE_TARIFA_OFRECIDOS: TipoDeTarifa[] = [TIPO_DE_TARIFA.POR_HORA, TIPO_DE_TARIFA.POR_DIA];

/** Dos tarjetas de selección única (hora o día). La elegida lleva check y borde grueso, no solo color. */
export default function SelectorDeTarifa({ tarifas, tipoSeleccionado, alCambiar }: PropiedadesDeSelectorDeTarifa) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-sm font-semibold">Tarifa</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {TIPOS_DE_TARIFA_OFRECIDOS.map((tipo) => (
          <label
            key={tipo}
            className="group relative flex min-h-objetivo cursor-pointer items-center justify-between gap-3 rounded-control border border-asfalto bg-white p-4 has-checked:border-carbon has-checked:bg-lima has-checked:ring-2 has-checked:ring-carbon has-focus-visible:outline-3 has-focus-visible:outline-offset-4 has-focus-visible:outline-carbon"
          >
            <input
              type="radio"
              name={CAMPOS_DE_ALQUILER.TARIFA}
              value={tipo}
              checked={tipoSeleccionado === tipo}
              onChange={() => alCambiar(tipo)}
              className="sr-only"
            />
            <span>
              <span className="block font-semibold">{TARIFAS[tipo].nombreDeLaOpcion}</span>
              <span className="block text-sm">
                {formatearPrecio(tarifaDelPeriodo(tarifas, tipo))} {TARIFAS[tipo].sufijoDelPrecio}
              </span>
            </span>
            <Check aria-hidden="true" className="size-5 shrink-0 opacity-0 group-has-checked:opacity-100" />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
