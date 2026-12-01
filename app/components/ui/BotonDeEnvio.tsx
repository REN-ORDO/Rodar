"use client";

import { useFormStatus } from "react-dom";
import Boton from "./Boton";
import type { VarianteDeBoton } from "./clasesDeBoton";

type PropiedadesDeBotonDeEnvio = {
  texto: string;
  textoEnCurso?: string;
  anchoCompleto?: boolean;
  variante?: VarianteDeBoton;
  /** Qué hace el botón, completo, para lectores de pantalla ("Guardar existencias de Trail X1"). */
  etiquetaAccesible?: string;
};

/** Botón de envío que se desactiva y muestra "cargando" mientras el <form> padre se está enviando. */
export default function BotonDeEnvio({
  texto,
  textoEnCurso = "Enviando…",
  anchoCompleto = false,
  variante,
  etiquetaAccesible,
}: PropiedadesDeBotonDeEnvio) {
  const { pending: estaEnviando } = useFormStatus();

  return (
    <Boton
      type="submit"
      variante={variante}
      cargando={estaEnviando}
      anchoCompleto={anchoCompleto}
      aria-label={etiquetaAccesible}
    >
      {estaEnviando ? textoEnCurso : texto}
    </Boton>
  );
}
