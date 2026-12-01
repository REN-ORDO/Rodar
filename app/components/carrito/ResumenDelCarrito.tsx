import Boton from "@/app/components/ui/Boton";
import BotonEnlace from "@/app/components/ui/BotonEnlace";
import FilaDeTotal from "@/app/components/ui/FilaDeTotal";
import { AVISO_DE_COMPRA_SIMULADA } from "@/lib/dominio/copys";
import { pluralizarCantidad } from "@/lib/dominio/formato";
import { RUTAS } from "@/lib/dominio/rutas";

type PropiedadesDeResumenDelCarrito = {
  total: number;
  cantidadDeUnidades: number;
  /** Hay líneas agotadas, retiradas o con más unidades de las que existen. */
  hayProblemas: boolean;
  /** Se avisa al navegar (el panel se cierra). */
  alNavegar?: () => void;
};

/** Total y salidas del carrito: finalizar compra o seguir mirando. Presentacional. */
export default function ResumenDelCarrito({
  total,
  cantidadDeUnidades,
  hayProblemas,
  alNavegar,
}: PropiedadesDeResumenDelCarrito) {
  const textoDeUnidades = pluralizarCantidad(cantidadDeUnidades, "unidad", "unidades");

  return (
    <div className="flex flex-col gap-4">
      <dl>
        <FilaDeTotal etiqueta={`Total (${textoDeUnidades})`} valor={total} />
      </dl>
      <p className="text-sm text-asfalto">{AVISO_DE_COMPRA_SIMULADA}</p>

      {hayProblemas ? (
        <Boton disabled anchoCompleto tamano="grande">
          Finalizar compra
        </Boton>
      ) : (
        <BotonEnlace href={RUTAS.checkout} onClick={alNavegar} anchoCompleto tamano="grande">
          Finalizar compra
        </BotonEnlace>
      )}
      {hayProblemas && <p className="text-sm font-semibold">Resuelve los avisos de arriba para poder continuar.</p>}
      <BotonEnlace href={RUTAS.catalogo} onClick={alNavegar} variante="secundario" anchoCompleto>
        Seguir mirando bicicletas
      </BotonEnlace>
    </div>
  );
}
