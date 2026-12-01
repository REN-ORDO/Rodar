import Aviso from "@/app/components/ui/Aviso";

type PropiedadesDeAvisoDeProblemaDeCompra = {
  /** Ya redactado (ver redactarMensajeDeCompraRechazada en lib/dominio/carritoErrores.ts). */
  mensaje: string;
};

/** Explica por qué el checkout devolvió a la persona al carrito. Presentacional. */
export default function AvisoDeProblemaDeCompra({ mensaje }: PropiedadesDeAvisoDeProblemaDeCompra) {
  return (
    <Aviso tono="error" titulo="No pudimos confirmar tu compra">
      {mensaje}
    </Aviso>
  );
}
