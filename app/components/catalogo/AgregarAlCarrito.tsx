"use client";

import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import Boton from "@/app/components/ui/Boton";
import SelectorDeCantidad from "@/app/components/ui/SelectorDeCantidad";
import { useCarrito } from "@/app/hooks/useCarrito";
import { cantidadMaximaDe } from "@/lib/dominio/carrito";

type PropiedadesDeAgregarAlCarrito = {
  slug: string;
  nombre: string;
  existencias: number;
};

/**
 * Zona de compra de la ficha: elige cuántas y las agrega al carrito. El carrito
 * solo recibe slug y cantidad (el precio lo pone el servidor al comprar).
 * Al agregar, abre el panel del carrito para confirmar que quedó guardado.
 */
export default function AgregarAlCarrito({ slug, nombre, existencias }: PropiedadesDeAgregarAlCarrito) {
  const { agregar, abrirPanel } = useCarrito();
  const [cantidad, setCantidad] = useState(1);

  const estaAgotada = existencias < 1;
  const maximoDeUnidades = cantidadMaximaDe(existencias);

  function agregarYMostrarElCarrito() {
    agregar(slug, cantidad, existencias);
    abrirPanel();
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <SelectorDeCantidad
        valor={cantidad}
        alCambiar={setCantidad}
        etiqueta={`Cantidad de ${nombre}`}
        maximo={maximoDeUnidades}
        deshabilitado={estaAgotada}
      />
      <Boton tamano="grande" disabled={estaAgotada} onClick={agregarYMostrarElCarrito}>
        <ShoppingBag aria-hidden="true" className="size-5" />
        {estaAgotada ? "Agotada" : "Agregar al carrito"}
      </Boton>
    </div>
  );
}
