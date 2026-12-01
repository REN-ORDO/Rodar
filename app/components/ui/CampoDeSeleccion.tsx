import type { ComponentPropsWithoutRef } from "react";
import EnvolturaDeCampo from "./EnvolturaDeCampo";
import { useControlDeCampo } from "./useControlDeCampo";

type PropiedadesDeCampoDeSeleccion = Omit<ComponentPropsWithoutRef<"select">, "id" | "className"> & {
  etiqueta: string;
  /** La etiqueta solo la oyen los lectores de pantalla (filtros y campos en línea). */
  ocultarEtiqueta?: boolean;
  ayuda?: string;
  error?: string;
};

/** Lista desplegable con la misma etiqueta, ayuda y error que Campo. Las <option> van como children. */
export default function CampoDeSeleccion({
  etiqueta,
  ocultarEtiqueta,
  ayuda,
  error,
  required,
  children,
  ...propiedadesDelSelect
}: PropiedadesDeCampoDeSeleccion) {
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
      <select required={required} {...propiedadesDelControl} {...propiedadesDelSelect}>
        {children}
      </select>
    </EnvolturaDeCampo>
  );
}
