/** Resultado que devuelve la Server Action de un <Formulario>. */
export type EstadoDeFormulario = {
  resultado: "inicial" | "error" | "exito";
  /** Mensaje general ya redactado para la persona. */
  mensaje?: string;
  /** Errores por campo: { correo: "Escribe un correo válido." } (la clave es el name del campo). */
  errores?: Record<string, string>;
};

export const ESTADO_INICIAL_DE_FORMULARIO: EstadoDeFormulario = { resultado: "inicial" };

/** Forma de una Server Action compatible con <Formulario>. */
export type AccionDeFormulario = (
  estadoAnterior: EstadoDeFormulario,
  datos: FormData,
) => Promise<EstadoDeFormulario>;
