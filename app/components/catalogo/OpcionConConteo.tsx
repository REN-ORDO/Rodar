import Insignia from "@/app/components/ui/Insignia";
import { unirClases } from "@/app/components/ui/unirClases";

type PropiedadesDeOpcionConConteo = {
  etiqueta: string;
  /** Productos que habría al elegirla. */
  cantidad: number;
  estaSeleccionada: boolean;
  alAlternar: () => void;
};

/**
 * Opción de filtro como tarjeta-botón (categoría, tipo). Quedar elegida se ve
 * con borde grueso y fondo lima y se anuncia con aria-pressed. Sin productos
 * y sin estar elegida se desactiva: no llevaría a ningún resultado.
 */
export default function OpcionConConteo({ etiqueta, cantidad, estaSeleccionada, alAlternar }: PropiedadesDeOpcionConConteo) {
  const noLlevaAResultados = cantidad === 0 && !estaSeleccionada;

  return (
    <button
      type="button"
      onClick={alAlternar}
      aria-pressed={estaSeleccionada}
      disabled={noLlevaAResultados}
      className={unirClases(
        "flex min-h-objetivo items-center justify-between gap-2 rounded-tarjeta border px-3 py-3 text-left text-sm font-semibold",
        "disabled:cursor-not-allowed disabled:opacity-50",
        estaSeleccionada ? "border-2 border-carbon bg-lima" : "border-asfalto bg-white hover:border-carbon",
      )}
    >
      {etiqueta}
      <Insignia tono={estaSeleccionada ? "carbon" : "concreto"}>{cantidad}</Insignia>
    </button>
  );
}
