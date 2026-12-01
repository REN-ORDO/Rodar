import type { ComponentPropsWithoutRef } from "react";
import EnvolturaDeCampo from "./EnvolturaDeCampo";
import { useControlDeCampo } from "./useControlDeCampo";

type PropiedadesDeCampo = Omit<ComponentPropsWithoutRef<"input">, "id" | "className"> & {
  etiqueta: string;
  /** La etiqueta solo la oyen los lectores de pantalla (filtros y campos en línea). */
  ocultarEtiqueta?: boolean;
  ayuda?: string;
  /** Mensaje de error ya redactado para la persona (qué pasó y cómo arreglarlo). */
  error?: string;
};

/** Campo de texto con etiqueta, ayuda y error accesibles. Acepta todo lo de <input>. */
export default function Campo({
  etiqueta,
  ocultarEtiqueta,
  ayuda,
  error,
  required,
  ...propiedadesDelInput
}: PropiedadesDeCampo) {
  const { id, propiedadesDelControl } = useControlDeCampo({ ayuda, error });

  return (
    <EnvolturaDeCampo
      id={id}
      etiqueta={etiqueta}
      ocultarEtiqueta={ocultarEtiqueta}
      esObligatorio={required}
      ayuda={ayuda}
      error={error}
    >
      <input required={required} {...propiedadesDelControl} {...propiedadesDelInput} />
    </EnvolturaDeCampo>
  );
}
