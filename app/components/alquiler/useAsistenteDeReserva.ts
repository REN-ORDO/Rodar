import { useState, useTransition } from "react";
import type { ComprobadorDeDisponibilidad } from "@/lib/dominio/alquilerDisponibilidad";
import {
  calcularRangoDeLaEleccion,
  convertirEleccionEnParametros,
  type EleccionDeAlquiler,
} from "@/lib/dominio/alquilerEleccion";
import { calcularTotalDeAlquiler, maximoDePeriodos, type TarifasDeAlquiler } from "@/lib/dominio/alquilerPrecio";
import { rutaDeAlquilerDeBicicleta, rutaDeInicioDeSesion, rutaDeRegistro } from "@/lib/dominio/rutas";
import type { TipoDeTarifa } from "@/lib/dominio/reserva";
import { PASO_DE_RESERVA, validarPaso, type NumeroDePaso } from "./pasosDeReserva";

type OpcionesDeAsistenteDeReserva = {
  slugDeLaBicicleta: string;
  tarifas: TarifasDeAlquiler;
  /** Lo que ya había elegido (por ejemplo antes de iniciar sesión) o los valores por defecto. */
  eleccionInicial: EleccionDeAlquiler;
  accionDeComprobarDisponibilidad: ComprobadorDeDisponibilidad;
};

/** Si ya hay hora elegida (volvió de iniciar sesión), el primer paso ya está hecho. */
function pasoInicial(eleccionInicial: EleccionDeAlquiler): NumeroDePaso {
  return eleccionInicial.hora ? PASO_DE_RESERVA.DURACION : PASO_DE_RESERVA.FECHA_Y_HORA;
}

/**
 * Estado y transiciones del flujo de reserva en tres pasos: guarda la
 * elección, calcula el total en vivo con funciones puras y deja que el
 * servidor decida si queda una bici libre. No pinta nada; el componente solo
 * decide qué paso mostrar con lo que este hook le entrega.
 */
export function useAsistenteDeReserva({
  slugDeLaBicicleta,
  tarifas,
  eleccionInicial,
  accionDeComprobarDisponibilidad,
}: OpcionesDeAsistenteDeReserva) {
  const [eleccion, setEleccion] = useState(eleccionInicial);
  const [paso, setPaso] = useState<NumeroDePaso>(() => pasoInicial(eleccionInicial));
  const [mensajeDeError, setMensajeDeError] = useState<string | null>(null);
  const [intentoId, setIntentoId] = useState<string | null>(null);
  const [estaComprobando, iniciarComprobacion] = useTransition();

  const rango = calcularRangoDeLaEleccion(eleccion);
  const total = calcularTotalDeAlquiler(tarifas, eleccion.tipoDeTarifa, eleccion.cantidadDePeriodos);

  // Ruta a la que volver tras iniciar sesión o registrarse, con la elección en la URL.
  const rutaDeRetorno = `${rutaDeAlquilerDeBicicleta(slugDeLaBicicleta)}?${convertirEleccionEnParametros(eleccion)}`;

  function cambiarEleccion(cambios: Partial<EleccionDeAlquiler>) {
    setEleccion((eleccionAnterior) => ({ ...eleccionAnterior, ...cambios }));
    setMensajeDeError(null);
  }

  // Al pasar de horas (hasta 12) a días (hasta 7) la cantidad podría quedar fuera de rango.
  function cambiarTarifa(tipoDeTarifa: TipoDeTarifa) {
    cambiarEleccion({
      tipoDeTarifa,
      cantidadDePeriodos: Math.min(eleccion.cantidadDePeriodos, maximoDePeriodos(tipoDeTarifa)),
    });
  }

  function irAlPaso(nuevoPaso: NumeroDePaso) {
    setMensajeDeError(null);
    setPaso(nuevoPaso);
  }

  // La hora actual se lee aquí, al pulsar, y no al dibujar: así el render es puro.
  function avanzarSiElPasoEsValido(avanzar: () => void) {
    const problema = validarPaso(paso, eleccion, new Date());
    if (problema) {
      setMensajeDeError(problema);
      return;
    }
    avanzar();
  }

  function pedirComprobacionDeDisponibilidad() {
    setMensajeDeError(null);
    iniciarComprobacion(async () => {
      const resultado = await accionDeComprobarDisponibilidad(
        slugDeLaBicicleta,
        convertirEleccionEnParametros(eleccion),
      );
      if (resultado.resultado !== "disponible") {
        setMensajeDeError(resultado.mensaje);
        return;
      }

      // Un intento nuevo por cada vez que se llega a confirmar; un reintento en este paso reutiliza el mismo.
      setIntentoId(crypto.randomUUID());
      setPaso(PASO_DE_RESERVA.CONFIRMACION);
    });
  }

  return {
    eleccion,
    paso,
    mensajeDeError,
    intentoId,
    estaComprobando,
    rango,
    total,
    rutaDeInicioDeSesionConLaEleccion: rutaDeInicioDeSesion(rutaDeRetorno),
    rutaDeRegistroConLaEleccion: rutaDeRegistro(rutaDeRetorno),
    cambiarEleccion,
    cambiarTarifa,
    irAlPaso,
    continuarDesdeFechaYHora: () => avanzarSiElPasoEsValido(() => irAlPaso(PASO_DE_RESERVA.DURACION)),
    comprobarDisponibilidadYContinuar: () => avanzarSiElPasoEsValido(pedirComprobacionDeDisponibilidad),
  };
}
