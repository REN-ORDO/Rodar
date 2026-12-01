"use client";

import { useId, useRef, useState, type FocusEvent, type KeyboardEvent } from "react";
import { Search, X } from "lucide-react";
import { useAplicarFiltrosDelCatalogo } from "@/app/hooks/useAplicarFiltrosDelCatalogo";
import {
  FILTROS_VACIOS,
  LARGO_MAXIMO_DE_LA_BUSQUEDA,
  agregarFiltro,
  describirFiltro,
  listarFiltrosActivos,
  quitarFiltro,
  type FiltroDelCatalogo,
  type FiltrosDelCatalogo,
} from "@/lib/dominio/catalogo";
import type { ConteosDelCatalogo } from "@/lib/dominio/conteosDelCatalogo";
import { pluralizarCantidad } from "@/lib/dominio/formato";
import { sugerirFiltros, type SugerenciaDeFiltro } from "@/lib/dominio/sugerenciasDelCatalogo";
import ChipDeFiltro from "./ChipDeFiltro";
import ListaDeSugerencias, { idDeOpcionDeSugerencia } from "./ListaDeSugerencias";

type PropiedadesDeBarraDeFiltrosDelCatalogo = {
  filtros: FiltrosDelCatalogo;
  conteos: ConteosDelCatalogo;
};

const PRIMERA_SUGERENCIA = 0;

/**
 * Barra de búsqueda única: los filtros puestos son chips quitables y el campo
 * sigue disponible para agregar más. Al escribir se despliega una lista de
 * sugerencias agrupadas por tipo de filtro (patrón combobox con listbox:
 * flechas mueven, Enter agrega, Escape cierra, Retroceso en el campo vacío
 * quita el último chip). Cada cambio se aplica al instante en la dirección.
 */
export default function BarraDeFiltrosDelCatalogo({ filtros, conteos }: PropiedadesDeBarraDeFiltrosDelCatalogo) {
  const idDeLaLista = useId();
  const idDelCampo = useId();
  const referenciaDelContenedor = useRef<HTMLDivElement>(null);
  const { aplicarFiltros, estaActualizando } = useAplicarFiltrosDelCatalogo();

  const [texto, setTexto] = useState("");
  const [estaAbierta, setEstaAbierta] = useState(false);
  const [indiceResaltado, setIndiceResaltado] = useState(PRIMERA_SUGERENCIA);

  const filtrosActivos = listarFiltrosActivos(filtros);
  const sugerencias = sugerirFiltros(texto, filtros, conteos);
  const estaLaListaVisible = estaAbierta && sugerencias.length > 0;
  // Al aplicar un filtro las sugerencias cambian de largo; el índice nunca debe quedar fuera.
  const indiceVigente = Math.min(indiceResaltado, sugerencias.length - 1);
  const sugerenciaResaltada: SugerenciaDeFiltro | undefined = sugerencias[indiceVigente];
  const hayAlgoQueLimpiar = filtrosActivos.length > 0 || texto !== "";

  function cerrarLaLista() {
    setEstaAbierta(false);
    setIndiceResaltado(PRIMERA_SUGERENCIA);
  }

  function agregarSugerencia(sugerencia: SugerenciaDeFiltro) {
    aplicarFiltros(agregarFiltro(filtros, sugerencia.filtro));
    setTexto("");
    cerrarLaLista();
  }

  function quitarUnFiltro(filtro: FiltroDelCatalogo) {
    aplicarFiltros(quitarFiltro(filtros, filtro));
  }

  function limpiarTodo() {
    aplicarFiltros(FILTROS_VACIOS);
    setTexto("");
    cerrarLaLista();
  }

  function moverResaltado(paso: 1 | -1) {
    if (!estaLaListaVisible) {
      setEstaAbierta(true);
      return;
    }
    setIndiceResaltado((indiceVigente + paso + sugerencias.length) % sugerencias.length);
  }

  function alEscribir(valor: string) {
    setTexto(valor);
    setEstaAbierta(valor.trim() !== "");
    setIndiceResaltado(PRIMERA_SUGERENCIA);
  }

  function alPulsarUnaTecla(evento: KeyboardEvent<HTMLInputElement>) {
    const quitarUltimoChip = evento.key === "Backspace" && texto === "" && filtrosActivos.length > 0;

    if (evento.key === "ArrowDown") {
      evento.preventDefault();
      moverResaltado(1);
    } else if (evento.key === "ArrowUp") {
      evento.preventDefault();
      moverResaltado(-1);
    } else if (evento.key === "Enter" && estaLaListaVisible && sugerenciaResaltada) {
      evento.preventDefault();
      agregarSugerencia(sugerenciaResaltada);
    } else if (evento.key === "Escape" && estaLaListaVisible) {
      evento.preventDefault();
      cerrarLaLista();
    } else if (quitarUltimoChip) {
      quitarUnFiltro(filtrosActivos[filtrosActivos.length - 1]);
    }
  }

  // El foco puede pasar de un hijo a otro (campo, fila, botón); solo se cierra al salir de toda la barra.
  function alPerderElFoco(evento: FocusEvent<HTMLDivElement>) {
    const sigueDentro = referenciaDelContenedor.current?.contains(evento.relatedTarget);
    if (!sigueDentro) cerrarLaLista();
  }

  return (
    <div ref={referenciaDelContenedor} onBlur={alPerderElFoco} className="relative">
      <div
        aria-busy={estaActualizando}
        className="relative flex flex-wrap items-center gap-2 rounded-tarjeta border border-carbon bg-white py-2 pr-14 pl-3 has-focus-visible:outline-3 has-focus-visible:outline-offset-4 has-focus-visible:outline-carbon"
      >
        <Search aria-hidden="true" className="size-5 shrink-0 text-asfalto" />

        {filtrosActivos.length > 0 && (
          <ul aria-label="Filtros puestos" className="contents">
            {filtrosActivos.map((filtro) => (
              <li key={filtro.clase}>
                <ChipDeFiltro etiqueta={describirFiltro(filtro)} alQuitar={() => quitarUnFiltro(filtro)} />
              </li>
            ))}
          </ul>
        )}

        <label htmlFor={idDelCampo} className="sr-only">
          {filtrosActivos.length > 0 ? "Agregar otro filtro" : "Buscar por nombre, categoría o precio"}
        </label>
        <input
          id={idDelCampo}
          type="text"
          role="combobox"
          aria-expanded={estaLaListaVisible}
          aria-controls={estaLaListaVisible ? idDeLaLista : undefined}
          aria-autocomplete="list"
          aria-activedescendant={estaLaListaVisible ? idDeOpcionDeSugerencia(idDeLaLista, indiceVigente) : undefined}
          autoComplete="off"
          maxLength={LARGO_MAXIMO_DE_LA_BUSQUEDA}
          value={texto}
          onChange={(evento) => alEscribir(evento.target.value)}
          onKeyDown={alPulsarUnaTecla}
          placeholder={filtrosActivos.length > 0 ? "Agregar otro filtro" : "Busca por nombre, categoría o precio"}
          className="min-h-objetivo min-w-24 flex-1 bg-transparent text-base outline-none placeholder:text-asfalto"
        />

        {hayAlgoQueLimpiar && (
          <button
            type="button"
            onClick={limpiarTodo}
            aria-label="Quitar todos los filtros"
            className="absolute top-1/2 right-1 inline-flex size-objetivo -translate-y-1/2 items-center justify-center rounded-control hover:bg-concreto"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        )}
      </div>

      {estaLaListaVisible && (
        <ListaDeSugerencias
          idDeLaLista={idDeLaLista}
          sugerencias={sugerencias}
          indiceResaltado={indiceVigente}
          alElegir={agregarSugerencia}
          alResaltar={setIndiceResaltado}
          cantidadDeProductos={sugerenciaResaltada?.cantidad}
          alMostrarProductos={() => sugerenciaResaltada && agregarSugerencia(sugerenciaResaltada)}
        />
      )}

      <p role="status" className="sr-only">
        {estaLaListaVisible ? pluralizarCantidad(sugerencias.length, "sugerencia disponible", "sugerencias disponibles") : ""}
      </p>
    </div>
  );
}
