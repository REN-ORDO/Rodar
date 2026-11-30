"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { ScrollReveal } from "./ScrollReveal";
import { COLORS } from "./ColorPicker";

const container = "mx-auto w-full max-w-[1200px] px-5 md:px-8 xl:px-0";

// Datos de ejemplo de la Urban One
const STATS = [
  { value: "11,2", unit: "kg", label: "Peso" },
  { value: "10", unit: "", label: "Velocidades" },
  { value: "28", unit: "\"", label: "Rin" },
];

const luminance = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => c / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** Letra del nombre gigante: sube y aparece en cascada según el scroll. */
function TitleLetter({
  ch,
  index,
  p,
  reduce,
}: {
  ch: string;
  index: number;
  p: MotionValue<number>;
  reduce: boolean;
}) {
  const start = 0.15 + index * 0.045;
  const opacity = useTransform(p, [start, start + 0.3], [0, 1]);
  const transform = useTransform(p, [start, start + 0.3], ["translateY(55%)", "translateY(0%)"]);
  return (
    <motion.span className="inline-block" style={reduce ? undefined : { opacity, transform }}>
      {ch === " " ? " " : ch}
    </motion.span>
  );
}

/** Foto del color activo (respaldo sin 3D y bicis laterales). */
export function BikePhoto({ active }: { active: number }) {
  return (
    <>
      {COLORS.map((c, i) => (
        <Image
          key={c.id}
          src={`/bicicletas/${c.file}`}
          alt={i === active ? `Bicicleta Urban One color ${c.name.toLowerCase()}` : ""}
          fill
          sizes="(min-width: 1024px) 800px, 100vw"
          className={`object-contain transition-opacity duration-300 ease-out ${
            i === active ? "opacity-100" : "opacity-0"
          }`}
          aria-hidden={i !== active}
        />
      ))}
    </>
  );
}

/** Bici lateral atenuada (color anterior / siguiente). Al hacer clic se elige. */
/**
 * Carrusel continuo: las 6 bicis viven en un anillo. Cada una se ubica
 * según su distancia al color activo (−1 izquierda, 0 centro, +1
 * derecha, ±2 fuera de pantalla). Al cambiar de color todas se deslizan
 * a su nuevo lugar, así la de la derecha avanza al centro (donde la
 * reemplaza la bici 3D) y la del centro sale hacia la izquierda.
 */
function Carousel({ active, onPick }: { active: number; onPick: (i: number) => void }) {
  const n = COLORS.length;
  return (
    <div className="pointer-events-none absolute inset-x-0 top-[40%] z-0 hidden lg:block">
      {COLORS.map((c, i) => {
        const offset = ((i - active + n + Math.floor(n / 2)) % n) - Math.floor(n / 2);
        const side = Math.abs(offset) === 1;
        const scale = offset === 0 ? 2.1 : side ? 1 : 0.8;
        return (
          <button
            key={c.id}
            type="button"
            tabIndex={side ? 0 : -1}
            onClick={() => onPick(i)}
            aria-label={`Ver color ${c.name.toLowerCase()}`}
            aria-hidden={!side}
            className={`group absolute top-0 left-1/2 aspect-[2/1] w-[30%] ${side ? "pointer-events-auto" : ""}`}
            style={{
              transform: `translateX(calc(-50% + ${offset * 147}%)) scale(${scale})`,
              opacity: side ? 1 : 0,
              transition:
                "transform 1000ms cubic-bezier(0.77, 0, 0.175, 1), opacity 900ms cubic-bezier(0.77, 0, 0.175, 1)",
            }}
          >
            <Image
              src={`/bicicletas/${c.file}`}
              alt=""
              fill
              sizes="420px"
              className="object-contain transition-[filter] duration-700 ease-out"
              style={{
                filter: side ? "brightness(0.32) saturate(0.8)" : "brightness(0.9)",
              }}
            />
          </button>
        );
      })}
    </div>
  );
}

/** Avance automático: cada 4,5 s con la vitrina en pantalla; se pausa con el foco del teclado. */
function useAutoplay(
  section: RefObject<HTMLElement | null>,
  active: number,
  advance: () => void,
  enabled: boolean,
) {
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.55 });
    io.observe(el);
    return () => io.disconnect();
  }, [section]);

  useEffect(() => {
    if (!enabled || !inView || paused) return;
    // se reinicia con cada cambio de color (manual o automático)
    const id = window.setTimeout(advance, 4500);
    return () => window.clearTimeout(id);
  }, [enabled, inView, paused, active, advance]);

  return {
    onFocusCapture: () => setPaused(true),
    onBlurCapture: () => setPaused(false),
  };
}

/**
 * Vitrina estilo "ficha de lanzamiento": nombre gigante detrás de la
 * bici, ambiente iluminado con el color elegido, modelos atenuados a
 * los lados y datos grandes abajo. Todo cambia con el color.
 */
export function ColorShowcase({
  active,
  setActive,
  slotRef,
  use3D,
}: {
  active: number;
  setActive: (i: number) => void;
  slotRef: RefObject<HTMLDivElement | null>;
  use3D: boolean;
}) {
  const c = COLORS[active];
  const ctaInk = luminance(c.glow) > 0.5 ? "#151515" : "#f5f5f0";
  const colorFade = "transition-colors duration-700 ease-out";
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const advance = useCallback(() => setActive((active + 1) % COLORS.length), [active, setActive]);
  const pauseHandlers = useAutoplay(sectionRef, active, advance, !reduce);

  // Entrada ligada al scroll: 0 cuando la sección asoma abajo → 1 cuando llega arriba
  const { scrollYProgress: enter } = useScroll({ target: sectionRef, offset: ["start end", "start 10%"] });
  const glowOpacity = useTransform(enter, [0.2, 0.9], [0, 0.34]);
  const floorOpacity = useTransform(enter, [0.45, 1], [0, 0.3]);
  // las bicis laterales llegan desde los bordes (el carrusel "se cierra")
  const sideScale = useTransform(enter, [0.35, 0.95], [1.35, 1]);
  const sideOpacity = useTransform(enter, [0.35, 0.8], [0, 1]);
  const sideTransform = useTransform(sideScale, (s) => `scale(${s})`);

  return (
    <section
      ref={sectionRef}
      id="comprar"
      aria-labelledby="titulo-comprar"
      aria-roledescription="carrusel"
      className="relative scroll-mt-16 overflow-hidden bg-[#0c0c0c] text-chalk"
      {...pauseHandlers}
    >
      {/* ambiente: resplandor del color + piso iluminado */}
      <div className="pointer-events-none absolute top-[48%] left-1/2 -translate-x-1/2 -translate-y-1/2">
        <motion.div
          aria-hidden="true"
          className={`h-[46vw] max-h-[640px] w-[72vw] max-w-[1080px] rounded-full blur-[130px] ${colorFade}`}
          style={{ backgroundColor: c.glow, opacity: reduce ? 0.34 : glowOpacity }}
        />
      </div>
      <div className="pointer-events-none absolute bottom-[12%] left-1/2 -translate-x-1/2">
        <motion.div
          aria-hidden="true"
          className={`h-24 w-[60vw] rounded-[50%] blur-[60px] ${colorFade}`}
          style={{ backgroundColor: c.glow, opacity: reduce ? 0.3 : floorOpacity }}
        />
      </div>

      {/* nombre gigante detrás de la bici: sube letra por letra con el scroll */}
      <p
        aria-hidden="true"
        className={`display pointer-events-none absolute inset-x-0 top-[15%] text-center text-[clamp(120px,18.5vw,300px)] leading-none font-bold tracking-[-0.06em] whitespace-nowrap uppercase select-none ${colorFade}`}
        style={{
          color: c.glow,
          opacity: 0.92,
          WebkitMaskImage: "linear-gradient(180deg, #000 25%, transparent 92%)",
          maskImage: "linear-gradient(180deg, #000 25%, transparent 92%)",
        }}
      >
        {[..."Urban One"].map((ch, i) => (
          <TitleLetter key={i} ch={ch} index={i} p={enter} reduce={!!reduce} />
        ))}
      </p>

      <div className="relative flex min-h-[calc(100svh-64px)] flex-col">
        {/* esquinas: frases cortas */}
        <div className={`${container} relative z-30 flex justify-between gap-8 pt-10`}>
          <ScrollReveal className="max-w-[240px]">
            <h2 id="titulo-comprar" className="display text-3xl font-bold">
              Hazla tuya.
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-chalk/75">
              Un mismo cuadro liviano en seis colores. Elige el tuyo.
            </p>
          </ScrollReveal>
          <ScrollReveal lag={0.15} className="max-w-[240px] text-right">
            <p className="text-[15px] leading-relaxed text-chalk/75">
              Transmisión de 10 velocidades y frenos de disco para moverte por
              la ciudad sin esfuerzo.
            </p>
          </ScrollReveal>
        </div>

        {/* bici central + laterales */}
        <div className="relative flex-1">
          <motion.div
            className="absolute inset-0"
            style={reduce ? undefined : { opacity: sideOpacity, transform: sideTransform }}
          >
            <Carousel active={active} onPick={setActive} />
          </motion.div>
          <div
            ref={slotRef}
            className="relative z-10 mx-auto mt-4 aspect-[16/10] w-[min(980px,68%)] max-lg:w-[92%]"
          >
            {!use3D && <BikePhoto active={active} />}
          </div>
        </div>

        {/* datos y compra (suben con el scroll) */}
        <ScrollReveal lag={0.1} className={`${container} relative z-30 grid items-end gap-10 pt-6 pb-14 lg:grid-cols-12`}>
          {/* colores */}
          <fieldset className="lg:col-span-4">
            <legend className="text-[15px] text-chalk/75">
              Color: <span className="font-semibold text-chalk">{c.name}</span>
            </legend>
            <div className="mt-3 flex gap-2" role="radiogroup">
              {COLORS.map((col, i) => (
                <button
                  key={col.id}
                  type="button"
                  role="radio"
                  aria-checked={i === active}
                  aria-label={col.name}
                  onClick={() => setActive(i)}
                  className={`btn grid size-11 place-items-center rounded-full ${
                    i === active ? "bg-chalk" : "bg-white/10 hover:bg-white/20"
                  }`}
                >
                  <span className="size-7 rounded-full" style={{ backgroundColor: col.hex }} />
                </button>
              ))}
            </div>
          </fieldset>

          {/* datos grandes con arco punteado */}
          <dl className="relative grid grid-cols-3 text-center lg:col-span-5">
            <svg
              aria-hidden="true"
              viewBox="0 0 200 100"
              className={`pointer-events-none absolute -top-10 left-1/2 w-44 -translate-x-1/2 ${colorFade}`}
              style={{ color: c.glow }}
            >
              <path
                d="M10 95 A90 90 0 0 1 190 95"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray="0.5 9"
                opacity="0.8"
              />
            </svg>
            {STATS.map((s) => (
              <div key={s.label}>
                <dd
                  className={`display text-[clamp(44px,4.6vw,72px)] leading-none font-bold tabular-nums ${colorFade}`}
                  style={{ color: c.glow }}
                >
                  {s.value}
                  <span className="text-[0.45em]">{s.unit}</span>
                </dd>
                <dt className="mt-2 text-[15px] text-chalk/75">{s.label}</dt>
              </div>
            ))}
          </dl>

          {/* precio + compra */}
          <div className="lg:col-span-3 lg:justify-self-end lg:text-right">
            <p className="text-[15px] text-chalk/75">Urban One · Rin 28</p>
            <p className="mt-1 text-3xl font-semibold tabular-nums">
              $1.450.000 <span className="text-base font-medium text-chalk/75">COP</span>
            </p>
            <a
              href="#"
              className={`btn mt-5 inline-flex items-center gap-2 rounded-lg px-6 py-4 text-base font-semibold ${colorFade}`}
              style={{ backgroundColor: c.glow, color: ctaInk }}
            >
              Agregar a la bolsa
              <ArrowUpRight size={20} className="arrow" />
            </a>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
