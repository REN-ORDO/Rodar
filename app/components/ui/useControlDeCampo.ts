import { useId } from "react";
import { idDeAyuda, idDeError } from "./EnvolturaDeCampo";
import { clasesDeControl } from "./clasesDeControl";

type OpcionesDeControlDeCampo = { ayuda?: string; error?: string };

/**
 * Lo que comparten todos los controles de formulario (input, select...): el id
 * que enlaza la etiqueta, el aria que apunta a la ayuda y al error, y las clases.
 * Se esparce sobre el control: `<input {...propiedadesDelControl} />`.
 */
export function useControlDeCampo({ ayuda, error }: OpcionesDeControlDeCampo) {
  const id = useId();
  const idsQueLoDescriben = [ayuda && idDeAyuda(id), error && idDeError(id)].filter(Boolean).join(" ");

  return {
    id,
    propiedadesDelControl: {
      id,
      "aria-invalid": error ? true : undefined,
      "aria-describedby": idsQueLoDescriben || undefined,
      className: clasesDeControl(Boolean(error)),
    },
  };
}
