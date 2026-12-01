import Aviso from "@/app/components/ui/Aviso";
import Boton from "@/app/components/ui/Boton";
import BotonEnlace from "@/app/components/ui/BotonEnlace";
import Formulario from "@/app/components/ui/Formulario";
import type { AccionDeFormulario } from "@/app/components/ui/estadoDeFormulario";
import type { EleccionDeAlquiler } from "@/lib/dominio/alquilerEleccion";
import { MENSAJE_DE_SESION_REQUERIDA } from "@/lib/dominio/alquilerErrores";
import { CAMPOS_DE_ALQUILER } from "@/lib/dominio/camposDeFormulario";
import PasoDeReserva from "./PasoDeReserva";

type PropiedadesDePasoDeConfirmacion = {
  slugDeLaBicicleta: string;
  eleccion: EleccionDeAlquiler;
  /** Identificador estable de este intento: un doble clic o reintento no crea otra reserva. */
  intentoId: string;
  haySesion: boolean;
  /** Rutas de /login y /registro que vuelven a este formulario con la elección conservada. */
  rutaDeInicioDeSesion: string;
  rutaDeRegistro: string;
  accionDeConfirmar: AccionDeFormulario;
  alVolver: () => void;
};

/** Paso 3: avisa que hay bici libre y confirma (con sesión) o lleva a iniciarla (sin sesión). Presentacional. */
export default function PasoDeConfirmacion({
  slugDeLaBicicleta,
  eleccion,
  intentoId,
  haySesion,
  rutaDeInicioDeSesion,
  rutaDeRegistro,
  accionDeConfirmar,
  alVolver,
}: PropiedadesDePasoDeConfirmacion) {
  const botonDeVolver = (
    <Boton variante="secundario" onClick={alVolver}>
      Cambiar la duración
    </Boton>
  );

  return (
    <PasoDeReserva
      titulo="Revisa y confirma"
      descripcion="Comprueba el resumen. Al confirmar, la bicicleta queda reservada para ti."
    >
      <Aviso tono="exito" titulo="Hay una bici libre en ese horario.">
        Confírmala ahora para asegurar tu lugar.
      </Aviso>

      {haySesion ? (
        <Formulario
          accion={accionDeConfirmar}
          textoDeEnvio="Confirmar reserva"
          textoDeEnvioEnCurso="Reservando…"
          pie={botonDeVolver}
        >
          <input type="hidden" name={CAMPOS_DE_ALQUILER.SLUG} value={slugDeLaBicicleta} />
          <input type="hidden" name={CAMPOS_DE_ALQUILER.INTENTO_ID} value={intentoId} />
          <input type="hidden" name={CAMPOS_DE_ALQUILER.FECHA} value={eleccion.fecha} />
          <input type="hidden" name={CAMPOS_DE_ALQUILER.HORA} value={eleccion.hora} />
          <input type="hidden" name={CAMPOS_DE_ALQUILER.TARIFA} value={eleccion.tipoDeTarifa} />
          <input type="hidden" name={CAMPOS_DE_ALQUILER.PERIODOS} value={eleccion.cantidadDePeriodos} />
        </Formulario>
      ) : (
        <div className="flex flex-col gap-4">
          <Aviso tono="informacion">{MENSAJE_DE_SESION_REQUERIDA} Guardamos lo que elegiste para que vuelvas aquí.</Aviso>
          <div className="flex flex-wrap gap-3">
            <BotonEnlace href={rutaDeInicioDeSesion}>Iniciar sesión</BotonEnlace>
            <BotonEnlace href={rutaDeRegistro} variante="secundario">
              Crear cuenta
            </BotonEnlace>
            {botonDeVolver}
          </div>
        </div>
      )}
    </PasoDeReserva>
  );
}
