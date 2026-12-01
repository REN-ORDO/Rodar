"use client";

import type { AccionDeFormulario } from "@/app/components/ui/estadoDeFormulario";
import type { ComprobadorDeDisponibilidad } from "@/lib/dominio/alquilerDisponibilidad";
import type { EleccionDeAlquiler } from "@/lib/dominio/alquilerEleccion";
import type { TarifasDeAlquiler } from "@/lib/dominio/alquilerPrecio";
import IndicadorDePasos from "./IndicadorDePasos";
import PasoDeConfirmacion from "./PasoDeConfirmacion";
import PasoDeDuracion from "./PasoDeDuracion";
import PasoDeFechaYHora from "./PasoDeFechaYHora";
import ResumenDeAlquiler from "./ResumenDeAlquiler";
import { NOMBRES_DE_PASOS_DE_RESERVA, PASO_DE_RESERVA } from "./pasosDeReserva";
import { useAsistenteDeReserva } from "./useAsistenteDeReserva";

type PropiedadesDeAsistenteDeReserva = {
  slugDeLaBicicleta: string;
  nombreDeLaBicicleta: string;
  rutaDeImagen: string | null;
  tarifas: TarifasDeAlquiler;
  /** Lo que ya había elegido (por ejemplo antes de iniciar sesión) o los valores por defecto. */
  eleccionInicial: EleccionDeAlquiler;
  /** "2026-03-05": el día más temprano que se puede reservar. */
  fechaDeHoy: string;
  haySesion: boolean;
  accionDeComprobarDisponibilidad: ComprobadorDeDisponibilidad;
  accionDeConfirmar: AccionDeFormulario;
};

/**
 * Flujo de reserva en tres pasos: fecha y hora, duración y tarifa,
 * confirmación. El estado y las transiciones viven en useAsistenteDeReserva;
 * aquí solo se elige qué paso pintar.
 */
export default function AsistenteDeReserva({
  slugDeLaBicicleta,
  nombreDeLaBicicleta,
  rutaDeImagen,
  tarifas,
  eleccionInicial,
  fechaDeHoy,
  haySesion,
  accionDeComprobarDisponibilidad,
  accionDeConfirmar,
}: PropiedadesDeAsistenteDeReserva) {
  const asistente = useAsistenteDeReserva({
    slugDeLaBicicleta,
    tarifas,
    eleccionInicial,
    accionDeComprobarDisponibilidad,
  });
  const { eleccion, paso, mensajeDeError, intentoId, rango } = asistente;

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="flex flex-col gap-6 lg:col-span-2">
        <IndicadorDePasos nombresDePasos={NOMBRES_DE_PASOS_DE_RESERVA} pasoActual={paso} />

        {paso === PASO_DE_RESERVA.FECHA_Y_HORA && (
          <PasoDeFechaYHora
            eleccion={eleccion}
            fechaDeHoy={fechaDeHoy}
            mensajeDeError={mensajeDeError}
            alCambiar={asistente.cambiarEleccion}
            alContinuar={asistente.continuarDesdeFechaYHora}
          />
        )}

        {paso === PASO_DE_RESERVA.DURACION && (
          <PasoDeDuracion
            eleccion={eleccion}
            tarifas={tarifas}
            mensajeDeError={mensajeDeError}
            estaComprobando={asistente.estaComprobando}
            alCambiarTarifa={asistente.cambiarTarifa}
            alCambiarCantidad={(cantidadDePeriodos) => asistente.cambiarEleccion({ cantidadDePeriodos })}
            alVolver={() => asistente.irAlPaso(PASO_DE_RESERVA.FECHA_Y_HORA)}
            alContinuar={asistente.comprobarDisponibilidadYContinuar}
          />
        )}

        {paso === PASO_DE_RESERVA.CONFIRMACION && intentoId && (
          <PasoDeConfirmacion
            slugDeLaBicicleta={slugDeLaBicicleta}
            eleccion={eleccion}
            intentoId={intentoId}
            haySesion={haySesion}
            rutaDeInicioDeSesion={asistente.rutaDeInicioDeSesionConLaEleccion}
            rutaDeRegistro={asistente.rutaDeRegistroConLaEleccion}
            accionDeConfirmar={accionDeConfirmar}
            alVolver={() => asistente.irAlPaso(PASO_DE_RESERVA.DURACION)}
          />
        )}
      </div>

      <div className="lg:sticky lg:top-6 lg:col-span-1 lg:self-start">
        <ResumenDeAlquiler
          nombreDeLaBicicleta={nombreDeLaBicicleta}
          rutaDeImagen={rutaDeImagen}
          inicioIso={rango ? rango.inicio.toISOString() : null}
          finIso={rango ? rango.fin.toISOString() : null}
          tipoDeTarifa={eleccion.tipoDeTarifa}
          cantidadDePeriodos={eleccion.cantidadDePeriodos}
          total={asistente.total}
        />
      </div>
    </div>
  );
}
