"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { confirmarCompra } from "@/app/checkout/acciones";
import {
  CAMPOS_DEL_CHECKOUT,
  ESTADO_INICIAL_DE_COMPRA,
  type EstadoDeCompra,
} from "@/app/checkout/estadoDeCompra";
import CompuertaDelCarrito from "@/app/components/carrito/CompuertaDelCarrito";
import Aviso from "@/app/components/ui/Aviso";
import Boton from "@/app/components/ui/Boton";
import BotonEnlace from "@/app/components/ui/BotonEnlace";
import EstadoDeError from "@/app/components/ui/EstadoDeError";
import EstadoVacio from "@/app/components/ui/EstadoVacio";
import { useCarrito } from "@/app/hooks/useCarrito";
import { useIntentoDeCompra } from "@/app/hooks/useIntentoDeCompra";
import { rutaDelCarritoConProblema } from "@/lib/dominio/carritoErrores";
import { TITULO_DE_SIN_COMPRAS } from "@/lib/dominio/copys";
import { RUTAS, rutaDePedido } from "@/lib/dominio/rutas";
import CamposDeContacto from "./CamposDeContacto";
import ResumenDeLaCompra from "./ResumenDeLaCompra";

type PropiedadesDeFormularioDeCompra = {
  nombreSugerido: string;
};

const VISTA_DE_CARRITO_VACIO = (
  <EstadoVacio titulo={TITULO_DE_SIN_COMPRAS} descripcion="Agrega una bicicleta al carrito para poder comprarla.">
    <BotonEnlace href={RUTAS.catalogo}>Ver el catálogo</BotonEnlace>
  </EstadoVacio>
);

function crearVistaDeError(volverAIntentar: () => void) {
  return (
    <EstadoDeError
      titulo="No pudimos preparar tu compra"
      descripcion="No logramos consultar los precios de tu carrito. Tus productos siguen guardados: revisa tu conexión e inténtalo de nuevo."
    >
      <BotonEnlace href={RUTAS.carrito} variante="secundario">
        Volver al carrito
      </BotonEnlace>
      <Boton onClick={volverAIntentar}>Intentar de nuevo</Boton>
    </EstadoDeError>
  );
}

/**
 * Contenedor del checkout: los campos de contacto y el envío de la compra. Qué
 * mostrar mientras el carrito carga, está vacío o falla lo decide
 * CompuertaDelCarrito. Al confirmarse, vacía el carrito (vive en localStorage) y abre el pedido.
 */
export default function FormularioDeCompra({ nombreSugerido }: PropiedadesDeFormularioDeCompra) {
  const router = useRouter();
  const { lineas, vaciar } = useCarrito();
  const intentoId = useIntentoDeCompra(lineas);

  /**
   * Envuelve la Server Action para reaccionar a su resultado en el navegador:
   * vaciar el carrito y navegar (solo el cliente puede hacerlo).
   */
  async function confirmarYContinuar(estadoAnterior: EstadoDeCompra, datos: FormData): Promise<EstadoDeCompra> {
    const nuevoEstado = await confirmarCompra(estadoAnterior, datos);

    if (nuevoEstado.pedidoId) {
      vaciar();
      router.push(rutaDePedido(nuevoEstado.pedidoId));
    } else if (nuevoEstado.productoConProblema) {
      const { problema, slug } = nuevoEstado.productoConProblema;
      router.push(rutaDelCarritoConProblema(problema, slug));
    }
    return nuevoEstado;
  }

  const [estado, ejecutarCompra] = useActionState(confirmarYContinuar, ESTADO_INICIAL_DE_COMPRA);

  // Tras confirmar, el carrito ya está vacío pero la página todavía no cambió: se muestra el éxito, no "carrito vacío".
  if (estado.resultado === "exito") {
    return <Aviso tono="exito" titulo="¡Compra confirmada!">Estamos abriendo tu pedido…</Aviso>;
  }

  return (
    <CompuertaDelCarrito vistaDeCarritoVacio={VISTA_DE_CARRITO_VACIO} vistaDeError={crearVistaDeError}>
      {(carrito) => (
        <form action={ejecutarCompra} className="grid items-start gap-8 lg:grid-cols-3">
          <input type="hidden" name={CAMPOS_DEL_CHECKOUT.intentoId} value={intentoId} />
          <input type="hidden" name={CAMPOS_DEL_CHECKOUT.lineas} value={JSON.stringify(lineas)} />

          <section aria-labelledby="titulo-de-contacto" className="flex flex-col gap-6 lg:col-span-2">
            <h2 id="titulo-de-contacto" className="text-2xl">
              Datos de contacto
            </h2>
            {estado.resultado === "error" && estado.mensaje && (
              <Aviso tono="error" titulo="No pudimos confirmar tu compra">
                {estado.mensaje}
              </Aviso>
            )}
            <CamposDeContacto valores={estado.valores ?? { nombre: nombreSugerido }} errores={estado.errores ?? {}} />
          </section>

          <ResumenDeLaCompra carrito={carrito} />
        </form>
      )}
    </CompuertaDelCarrito>
  );
}
