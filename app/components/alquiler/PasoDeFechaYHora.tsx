import Campo from "@/app/components/ui/Campo";
import CampoDeSeleccion from "@/app/components/ui/CampoDeSeleccion";
import { HORAS_DE_INICIO_OFRECIDAS, etiquetaDeHora } from "@/lib/dominio/alquilerFechas";
import type { EleccionDeAlquiler } from "@/lib/dominio/alquilerEleccion";
import { CAMPOS_DE_ALQUILER } from "@/lib/dominio/camposDeFormulario";
import PasoDeReserva from "./PasoDeReserva";
import PieDePaso from "./PieDePaso";

type PropiedadesDePasoDeFechaYHora = {
  eleccion: EleccionDeAlquiler;
  /** "2026-03-05": el día más temprano que se puede elegir. */
  fechaDeHoy: string;
  mensajeDeError: string | null;
  alCambiar: (cambios: Partial<EleccionDeAlquiler>) => void;
  alContinuar: () => void;
};

/** Paso 1: día y hora de recogida, siempre en hora de Bogotá. Presentacional. */
export default function PasoDeFechaYHora({
  eleccion,
  fechaDeHoy,
  mensajeDeError,
  alCambiar,
  alContinuar,
}: PropiedadesDePasoDeFechaYHora) {
  return (
    <PasoDeReserva
      titulo="¿Cuándo quieres rodar?"
      descripcion="Elige el día y la hora en que recoges la bicicleta. Los horarios son de Bogotá."
      mensajeDeError={mensajeDeError}
    >
      <form
        className="flex flex-col gap-6"
        onSubmit={(evento) => {
          evento.preventDefault();
          alContinuar();
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo
            etiqueta="Día"
            type="date"
            name={CAMPOS_DE_ALQUILER.FECHA}
            required
            min={fechaDeHoy}
            value={eleccion.fecha}
            onChange={(evento) => alCambiar({ fecha: evento.target.value })}
          />
          <CampoDeSeleccion
            etiqueta="Hora de recogida"
            name={CAMPOS_DE_ALQUILER.HORA}
            required
            value={eleccion.hora}
            onChange={(evento) => alCambiar({ hora: evento.target.value })}
          >
            <option value="">Elige una hora</option>
            {HORAS_DE_INICIO_OFRECIDAS.map((hora) => (
              <option key={hora} value={hora}>
                {etiquetaDeHora(hora)}
              </option>
            ))}
          </CampoDeSeleccion>
        </div>
        <PieDePaso textoDeContinuar="Continuar" />
      </form>
    </PasoDeReserva>
  );
}
