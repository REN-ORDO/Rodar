"use client";

import { ArrowUpRight } from "lucide-react";

/** hex = pintura del cuadro · glow = luz/ambiente de la escena con ese color */
export const COLORS = [
  { id: "negra", name: "Negra", hex: "#1c1c1c", glow: "#d4fa38", file: "negra.webp" },
  { id: "naranja", name: "Naranja", hex: "#e8661c", glow: "#f2601a", file: "naranja.webp" },
  { id: "verde-lima", name: "Verde lima", hex: "#c8e43a", glow: "#d4fa38", file: "verde-lima.webp" },
  { id: "azul-petroleo", name: "Azul petróleo", hex: "#1f4e5a", glow: "#2fa3c0", file: "azul-petroleo.webp" },
  { id: "gris-grafito", name: "Gris grafito", hex: "#4a4d52", glow: "#a9b2bd", file: "gris-grafito.webp" },
  { id: "blanca", name: "Blanca", hex: "#f2f2ee", glow: "#f5f5f0", file: "blanca-rodar.webp" },
];

/** Ficha de la bicicleta con el selector de color. */
export function ColorDetails({
  active,
  onChange,
}: {
  active: number;
  onChange: (i: number) => void;
}) {
  const color = COLORS[active];

  return (
    <div>
      <p className="text-[15px] font-medium text-asphalt">Urbana · Rin 28</p>
      <p className="display mt-2 text-5xl font-bold">Urban One</p>
      <p className="mt-3 text-2xl font-semibold tabular-nums">
        $1.450.000 <span className="text-base font-medium">COP</span>
      </p>

      <fieldset className="mt-8">
        <legend className="text-[15px] font-medium">
          Color: <span className="font-semibold">{color.name}</span>
        </legend>
        <div className="mt-3 flex flex-wrap gap-3" role="radiogroup">
          {COLORS.map((c, i) => (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={i === active}
              aria-label={c.name}
              onClick={() => onChange(i)}
              className={`btn grid size-11 place-items-center rounded-full ${
                i === active ? "bg-carbon" : "bg-concrete"
              }`}
            >
              <span
                className="size-7 rounded-full"
                style={{ backgroundColor: c.hex }}
              />
            </button>
          ))}
        </div>
      </fieldset>

      <a
        href="#"
        className="btn mt-8 inline-flex items-center gap-2 rounded-lg bg-lime px-6 py-4 text-base font-semibold text-carbon"
      >
        Agregar a la bolsa
        <ArrowUpRight size={20} className="arrow" />
      </a>
    </div>
  );
}
