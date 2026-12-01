"use client";

import { useActionState, type ReactNode } from "react";
import BotonDeEnvio from "./BotonDeEnvio";
import type { VarianteDeBoton } from "./clasesDeBoton";
import { ESTADO_INICIAL_DE_FORMULARIO, type AccionDeFormulario } from "./estadoDeFormulario";
import { ICONO_DE_TONO } from "./tonos";
import { unirClases } from "./unirClases";

const CLASE_DE_TEXTO_DEL_RESULTADO = { exito: "text-exito", error: "text-error" } as const;

type PropiedadesDeFormularioEnLinea = {
  /** Server Action: valida, llama a la base y devuelve un EstadoDeFormulario. */
  accion: AccionDeFormulario;
  textoDeEnvio: string;
  textoDeEnvioEnCurso: string;
  /** Qué hace el botón, completo, para lectores de pantalla ("Guardar existencias de Trail X1"). */
  descripcionDelEnvio: string;
  variante?: VarianteDeBoton;
  /** Campos (inputs, incluidos los ocultos) que viajan con el envío. */
  children?: ReactNode;
};

/**
 * Formulario de una sola línea para editar un valor dentro de una fila o
 * tarjeta: campos + botón + el resultado ("Guardado" o el error) justo debajo.
 * Es la versión compacta de <Formulario>, con los mismos estados.
 */
export default function FormularioEnLinea({
  accion,
  textoDeEnvio,
  textoDeEnvioEnCurso,
  descripcionDelEnvio,
  variante = "secundario",
  children,
}: PropiedadesDeFormularioEnLinea) {
  const [estado, ejecutarAccion] = useActionState(accion, ESTADO_INICIAL_DE_FORMULARIO);
  const hayResultado = estado.resultado !== "inicial" && Boolean(estado.mensaje);
  const tono = estado.resultado === "error" ? "error" : "exito";
  const Icono = ICONO_DE_TONO[tono];

  return (
    <form action={ejecutarAccion} className="flex flex-wrap items-center gap-2">
      {children}
      <BotonDeEnvio
        texto={textoDeEnvio}
        textoEnCurso={textoDeEnvioEnCurso}
        etiquetaAccesible={descripcionDelEnvio}
        variante={variante}
      />
      {/* La región está siempre en el DOM: los lectores de pantalla solo anuncian cambios en regiones que ya existían. */}
      <p
        role={tono === "error" ? "alert" : "status"}
        className={unirClases(
          hayResultado ? "flex basis-full items-start gap-1 text-sm font-semibold" : "sr-only",
          hayResultado && CLASE_DE_TEXTO_DEL_RESULTADO[tono],
        )}
      >
        {hayResultado && <Icono aria-hidden="true" className="mt-0.5 size-4 shrink-0" />}
        {estado.mensaje}
      </p>
    </form>
  );
}
