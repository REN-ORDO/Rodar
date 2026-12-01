"use client";

import { useActionState, type ReactNode } from "react";
import Aviso from "./Aviso";
import BotonDeEnvio from "./BotonDeEnvio";
import {
  ESTADO_INICIAL_DE_FORMULARIO,
  type AccionDeFormulario,
  type EstadoDeFormulario,
} from "./estadoDeFormulario";

type PropiedadesDeFormulario = {
  /** Server Action: valida, llama a la base y devuelve un EstadoDeFormulario. */
  accion: AccionDeFormulario;
  textoDeEnvio: string;
  textoDeEnvioEnCurso?: string;
  /**
   * Los campos. Si es una función recibe el estado, para pintar los errores por
   * campo: {(estado) => <Campo name="correo" error={estado.errores?.correo} />}
   */
  children: ReactNode | ((estado: EstadoDeFormulario) => ReactNode);
  /** Texto o enlaces bajo el botón ("¿Ya tienes cuenta?"). */
  pie?: ReactNode;
};

/**
 * Formulario con los cuatro estados del flujo: inicial, enviando (botón en
 * carga), error y éxito (aviso con icono y texto). No sabe qué datos envía.
 */
export default function Formulario({
  accion,
  textoDeEnvio,
  textoDeEnvioEnCurso,
  children,
  pie,
}: PropiedadesDeFormulario) {
  const [estado, ejecutarAccion] = useActionState(accion, ESTADO_INICIAL_DE_FORMULARIO);
  const campos = typeof children === "function" ? children(estado) : children;

  return (
    <form action={ejecutarAccion} className="flex flex-col gap-4">
      {estado.resultado === "error" && estado.mensaje && <Aviso tono="error">{estado.mensaje}</Aviso>}
      {estado.resultado === "exito" && estado.mensaje && <Aviso tono="exito">{estado.mensaje}</Aviso>}
      {campos}
      <BotonDeEnvio texto={textoDeEnvio} textoEnCurso={textoDeEnvioEnCurso} anchoCompleto />
      {pie}
    </form>
  );
}
