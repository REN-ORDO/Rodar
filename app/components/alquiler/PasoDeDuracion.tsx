import CampoDeSeleccion from "@/app/components/ui/CampoDeSeleccion";
import type { EleccionDeAlquiler } from "@/lib/dominio/alquilerEleccion";
import { describirDuracion, maximoDePeriodos, type TarifasDeAlquiler } from "@/lib/dominio/alquilerPrecio";
import { TARIFAS } from "@/lib/dominio/alquilerTarifas";
import { CAMPOS_DE_ALQUILER } from "@/lib/dominio/camposDeFormulario";
import type { TipoDeTarifa } from "@/lib/dominio/reserva";
import PasoDeReserva from "./PasoDeReserva";
import PieDePaso from "./PieDePaso";
import SelectorDeTarifa from "./SelectorDeTarifa";

type PropiedadesDePasoDeDuracion = {
  eleccion: EleccionDeAlquiler;
  tarifas: TarifasDeAlquiler;
  mensajeDeError: string | null;
  /** True mientras el servidor comprueba si queda una bici libre. */
  estaComprobando: boolean;
  alCambiarTarifa: (tipoDeTarifa: TipoDeTarifa) => void;
  alCambiarCantidad: (cantidadDePeriodos: number) => void;
  alVolver: () => void;
  alContinuar: () => void;
};

/** Opciones 1..máximo, cada una escrita como "3 horas" o "2 días". */
function opcionesDeCantidad(tipoDeTarifa: TipoDeTarifa): number[] {
  return Array.from({ length: maximoDePeriodos(tipoDeTarifa) }, (_, posicion) => posicion + 1);
}

/** Paso 2: tarifa (hora o día) y duración. El total se ve en vivo en el resumen. Presentacional. */
export default function PasoDeDuracion({
  eleccion,
  tarifas,
  mensajeDeError,
  estaComprobando,
  alCambiarTarifa,
  alCambiarCantidad,
  alVolver,
  alContinuar,
}: PropiedadesDePasoDeDuracion) {
  return (
    <PasoDeReserva
      titulo="¿Por cuánto tiempo?"
      descripcion="Elige cómo quieres pagar y cuánto tiempo la necesitas. El total se actualiza al instante."
      mensajeDeError={mensajeDeError}
    >
      <form
        className="flex flex-col gap-6"
        onSubmit={(evento) => {
          evento.preventDefault();
          alContinuar();
        }}
      >
        <SelectorDeTarifa tarifas={tarifas} tipoSeleccionado={eleccion.tipoDeTarifa} alCambiar={alCambiarTarifa} />
        <CampoDeSeleccion
          etiqueta={TARIFAS[eleccion.tipoDeTarifa].preguntaDeDuracion}
          name={CAMPOS_DE_ALQUILER.PERIODOS}
          value={eleccion.cantidadDePeriodos}
          onChange={(evento) => alCambiarCantidad(Number(evento.target.value))}
        >
          {opcionesDeCantidad(eleccion.tipoDeTarifa).map((cantidad) => (
            <option key={cantidad} value={cantidad}>
              {describirDuracion(eleccion.tipoDeTarifa, cantidad)}
            </option>
          ))}
        </CampoDeSeleccion>
        <PieDePaso
          textoDeContinuar="Comprobar disponibilidad"
          textoDeContinuarEnCurso="Comprobando…"
          estaOcupado={estaComprobando}
          alVolver={alVolver}
        />
      </form>
    </PasoDeReserva>
  );
}
