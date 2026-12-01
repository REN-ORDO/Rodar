"use client";

import type { ReactNode } from "react";
import Boton from "@/app/components/ui/Boton";
import BotonEnlace from "@/app/components/ui/BotonEnlace";
import EstadoDeError from "@/app/components/ui/EstadoDeError";
import EstadoVacio from "@/app/components/ui/EstadoVacio";
import { useCarrito } from "@/app/hooks/useCarrito";
import { detectarProblemaDeLinea } from "@/lib/dominio/carrito";
import { explicarProblemaDeLinea } from "@/lib/dominio/carritoErrores";
import { TITULO_DE_SIN_COMPRAS } from "@/lib/dominio/copys";
import type { LineaDeCarrito } from "@/lib/dominio/pedido";
import type { Producto } from "@/lib/dominio/producto";
import { RUTAS } from "@/lib/dominio/rutas";
import CompuertaDelCarrito, { type CarritoListoParaMostrar } from "./CompuertaDelCarrito";
import LineaDelCarrito from "./LineaDelCarrito";
import ResumenDelCarrito from "./ResumenDelCarrito";

/** Las dos piezas del carrito ya armadas, para que cada envoltorio las acomode a su manera. */
export type PiezasDelCarrito = {
  listaDeLineas: ReactNode;
  resumen: ReactNode;
  carrito: CarritoListoParaMostrar;
};

type PropiedadesDeVistaDelCarrito = {
  /** Se avisa al navegar a otra ruta (el panel se cierra). */
  alNavegar?: () => void;
  /** Acomoda la lista y el resumen: columna en el panel, lado a lado en la página. */
  children: (piezas: PiezasDelCarrito) => ReactNode;
};

function describirProblemaDeLinea(linea: LineaDeCarrito, producto: Producto | undefined): string | null {
  const problema = detectarProblemaDeLinea(linea, producto);
  if (!problema) return null;
  return explicarProblemaDeLinea(problema, producto?.existencias ?? 0);
}

/**
 * Núcleo del carrito: pasa por la compuerta (cargando, vacío, error) y arma la
 * lista de líneas y el resumen con el total. NO decide la disposición: eso lo
 * hacen VistaDelCarritoEnPanel y VistaDelCarritoEnPagina con `children`.
 */
export default function VistaDelCarrito({ alNavegar, children }: PropiedadesDeVistaDelCarrito) {
  const { cantidadDeUnidades, cambiarCantidad, quitar } = useCarrito();

  const vistaDeCarritoVacio = (
    <EstadoVacio titulo={TITULO_DE_SIN_COMPRAS} descripcion="Cuando agregues una bicicleta, aparecerá aquí.">
      <BotonEnlace href={RUTAS.catalogo} onClick={alNavegar}>
        Ver el catálogo
      </BotonEnlace>
    </EstadoVacio>
  );

  const vistaDeError = (volverAIntentar: () => void) => (
    <EstadoDeError
      titulo="No pudimos cargar tu carrito"
      descripcion="Tus productos siguen guardados, pero no logramos consultar sus precios. Revisa tu conexión e inténtalo de nuevo."
    >
      <Boton onClick={volverAIntentar}>Intentar de nuevo</Boton>
    </EstadoDeError>
  );

  return (
    <CompuertaDelCarrito vistaDeCarritoVacio={vistaDeCarritoVacio} vistaDeError={vistaDeError}>
      {(carrito) => {
        const { lineas, productosPorSlug, total, hayProblemas } = carrito;

        const listaDeLineas = (
          <ul aria-label="Productos en tu carrito">
            {lineas.map((linea) => {
              const producto = productosPorSlug[linea.slug];
              return (
                <LineaDelCarrito
                  key={linea.slug}
                  linea={linea}
                  producto={producto}
                  textoDelProblema={describirProblemaDeLinea(linea, producto)}
                  alCambiarCantidad={(cantidad) => cambiarCantidad(linea.slug, cantidad)}
                  alQuitar={() => quitar(linea.slug)}
                  alNavegar={alNavegar}
                />
              );
            })}
          </ul>
        );

        const resumen = (
          <ResumenDelCarrito
            total={total}
            cantidadDeUnidades={cantidadDeUnidades}
            hayProblemas={hayProblemas}
            alNavegar={alNavegar}
          />
        );

        return children({ listaDeLineas, resumen, carrito });
      }}
    </CompuertaDelCarrito>
  );
}
