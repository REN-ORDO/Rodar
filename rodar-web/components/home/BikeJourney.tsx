"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import dynamic from "next/dynamic";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { COLORS } from "./ColorPicker";
import { BikePhoto, ColorShowcase } from "./ColorShowcase";
import type { BikePose, PoseFn } from "./Bike3D";

// La escena 3D solo existe en el navegador
const Bike3D = dynamic(() => import("./Bike3D"), { ssr: false });

const container = "mx-auto w-full max-w-[1200px] px-5 md:px-8 xl:px-0";

type Box = { cx: number; cy: number; w: number; h: number };
/** a.cy = centro en pantalla del hero fijo · pin = px que el hero se queda fijo */
type Geo = { a: Box; b: Box; pin: number; end: number };

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/* ── Título que entra letra por letra al cargar la página ────── */

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

/**
 * Cada letra sube y aparece en cascada. Las letras de una palabra van
 * dentro de un bloque sin salto de línea, así "camino" nunca se parte.
 */
function LoadLine({ text, delay, reduce }: { text: string; delay: number; reduce: boolean }) {
  let n = 0;
  return (
    <span aria-hidden="true" className="block whitespace-nowrap">
      {text.split(" ").map((word, w) => (
        <span key={w} className="inline-block whitespace-nowrap">
          {w > 0 && " "}
          {[...word].map((ch, i) => {
            const d = delay + n++ * 0.035;
            return (
              <motion.span
                key={i}
                className="inline-block"
                initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(45%)" }}
                animate={reduce ? { opacity: 1 } : { opacity: 1, transform: "translateY(0%)" }}
                transition={{ duration: reduce ? 0.2 : 0.55, ease: EASE_OUT, delay: reduce ? 0 : d }}
              >
                {ch}
              </motion.span>
            );
          })}
        </span>
      ))}
    </span>
  );
}

function FadeIn({
  delay,
  reduce,
  className,
  children,
}: {
  delay: number;
  reduce: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <motion.div
      className={className}
      initial={reduce ? { opacity: 0 } : { opacity: 0, transform: "translateY(24px)" }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, transform: "translateY(0px)" }}
      transition={{ duration: reduce ? 0.2 : 0.6, ease: EASE_OUT, delay: reduce ? 0 : delay }}
    >
      {children}
    </motion.div>
  );
}


/**
 * Hero + "Hazla tuya": una bicicleta 3D que se presenta en el hero
 * (girando suave y siguiendo el mouse) y, con el scroll, baja por la
 * página — rodando, inclinándose y mostrando otros ángulos — hasta
 * quedar de perfil junto a su ficha, donde se le cambia el color.
 */
export function BikeJourney() {
  const [active, setActive] = useState(2); // verde lima
  const [ready, setReady] = useState(false);

  // la escena 3D se monta cuando el navegador queda libre (después de pintar
  // la página), así el primer momento no se traba
  const [mount3D, setMount3D] = useState(false);
  useEffect(() => {
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setMount3D(true), { timeout: 800 });
      return () => w.cancelIdleCallback?.(id);
    }
    const t = window.setTimeout(() => setMount3D(true), 250);
    return () => window.clearTimeout(t);
  }, []);
  const reduce = useReducedMotion();

  const heroRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const slotA = useRef<HTMLDivElement>(null);
  const slotB = useRef<HTMLDivElement>(null);
  const geo = useRef<Geo | null>(null);
  const mouse = useRef({ x: 0, y: 0 });

  // "Desliza" se desvanece apenas empiezas a bajar
  const { scrollY } = useScroll();
  const hintOpacity = useTransform(scrollY, [0, 140], [1, 0]);

  // Medidas: el hero queda fijo `pin` px; luego la bici viaja a la ficha
  useLayoutEffect(() => {
    if (reduce) return;
    const measure = () => {
      const hero = heroRef.current;
      const rs = stickyRef.current?.getBoundingClientRect();
      const ra = slotA.current?.getBoundingClientRect();
      const rb = slotB.current?.getBoundingClientRect();
      if (!hero || !rs || !ra || !rb || ra.width === 0) return;
      const sy = window.scrollY;
      const pin = Math.max(0, hero.offsetHeight - rs.height);
      // posición del slot dentro del hero fijo (constante mientras está fijo)
      const a: Box = {
        cx: ra.left + ra.width / 2,
        cy: 64 + (ra.top - rs.top) + ra.height / 2,
        w: ra.width,
        h: ra.height,
      };
      const b: Box = {
        cx: rb.left + rb.width / 2,
        cy: rb.top + sy + rb.height / 2,
        w: rb.width,
        h: rb.height,
      };
      // el viaje termina cuando la ficha de compra queda centrada
      const end = Math.max(pin + 1, b.cy - window.innerHeight / 2);
      geo.current = { a, b, pin, end };
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [reduce]);

  // Mouse para la inclinación en el hero
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // Pose de la bici para cada cuadro (la llama la escena 3D)
  const smooth = useRef({ mx: 0, my: 0 });
  // Solo lee refs, así que se crea una vez y nunca cambia
  const getPose = useRef<PoseFn>((t: number): BikePose => {
    const g = geo.current;
    if (!g) {
      return { x: 0, y: 0, width: 0, yaw: 0, pitch: 0, roll: 0, spin: 0, visible: false };
    }
    const sy = window.scrollY;
    const hp = g.pin ? clamp(sy / g.pin) : 0; // fase del hero fijo (sin fase fija = 0)
    const p = clamp((sy - g.pin) / (g.end - g.pin)); // fase del viaje
    const e = easeInOut(p);
    const hero = 1 - e;
    const arc = Math.sin(Math.PI * p); // 0 → 1 → 0 durante el viaje

    // mouse suavizado
    smooth.current.mx += (mouse.current.x - smooth.current.mx) * 0.06;
    smooth.current.my += (mouse.current.y - smooth.current.my) * 0.06;

    const width = lerp(g.a.w * 0.94, g.b.w * 0.84, e);
    const x = lerp(g.a.cx, g.b.cx, e);
    // el hero sale de pantalla al terminar la fase fija
    const yA = g.a.cy - Math.max(0, sy - g.pin);
    const yB = g.b.cy - sy;
    const y = lerp(yA, yB, e) + Math.sin(t * 1.3) * 8 * hero;

    // orientación: 3/4 en el hero (gira un poco mientras se arma el título)
    // → gira mientras baja → perfil en la ficha
    const yaw =
      lerp(lerp(-0.62, -0.3, hp), -0.14, e) +
      arc * 0.85 +
      (Math.sin(t * 0.45) * 0.1 + smooth.current.mx * 0.35) * hero;
    const pitch = lerp(0.2, 0.06, e) + smooth.current.my * 0.12 * hero;
    const roll = -0.2 * arc; // nariz hacia abajo: "de bajada"

    const spin = sy / Math.max(40, width * 0.19);
    const bottom = y + g.b.h;
    return { x, y, width, yaw, pitch, roll, spin, visible: bottom > -50 };
  });

  const onReady = useCallback(() => setReady(true), []);

  // Cambio de color con dirección: la bici 3D da una vuelta hacia ese lado
  const [turn, setTurn] = useState(0);
  const select = useCallback(
    (i: number) => {
      if (i === active) return;
      const n = COLORS.length;
      const forward = (i - active + n) % n <= n / 2;
      setTurn((t) => t + (forward ? 1 : -1));
      setActive(i);
    },
    [active],
  );
  const use3D = !reduce;

  return (
    <div className="relative">
      {/* ── Hero: aparece al cargar con una entrada animada ─────── */}
      <section
        ref={heroRef}
        id="inicio"
        aria-labelledby="titulo-inicio"
        className="relative bg-carbon text-chalk"
      >
        <div ref={stickyRef} className="relative overflow-hidden lg:h-[calc(100svh-64px)]">
          <div className={`${container} relative grid h-full items-center lg:grid-cols-12`}>
            <div className="relative z-30 py-16 lg:col-span-5 lg:py-24">
              <h1 id="titulo-inicio" className="display text-[clamp(56px,7.2vw,108px)] font-bold">
                <span className="sr-only">El camino es tuyo.</span>
                <LoadLine text="El camino" delay={0.15} reduce={!!reduce} />
                <LoadLine text="es tuyo." delay={0.45} reduce={!!reduce} />
              </h1>
              <FadeIn delay={0.8} reduce={!!reduce}>
                <p className="mt-8 max-w-sm text-lg leading-relaxed md:text-xl">
                  Compra o alquila tu próxima bicicleta y sal a descubrir la
                  ciudad.
                </p>
              </FadeIn>
              <FadeIn delay={0.95} reduce={!!reduce} className="mt-10 flex flex-wrap gap-3">
                <a
                  href="#comprar"
                  className="btn inline-flex items-center gap-2 rounded-lg bg-lime px-6 py-4 text-base font-semibold text-carbon"
                >
                  Comprar
                  <ArrowUpRight size={20} className="arrow" />
                </a>
                <a
                  href="#categorias"
                  className="btn inline-flex items-center gap-2 rounded-lg bg-white/10 px-6 py-4 text-base font-semibold text-chalk hover:bg-white/15"
                >
                  Ver categorías
                </a>
              </FadeIn>
            </div>

            {/* Lugar de la bici en el hero */}
            <div className="relative pb-16 lg:col-span-7 lg:pb-0">
              {/* luz de piso: se enciende con el texto y "espera" a la bici */}
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute top-[78%] left-1/2 h-24 w-[70%] -translate-x-1/2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1.2, ease: EASE_OUT, delay: reduce ? 0 : 0.3 }}
              >
                <div
                  className="h-full w-full rounded-[50%] opacity-25 blur-[60px] transition-colors duration-700 ease-out"
                  style={{ backgroundColor: COLORS[active].glow }}
                />
              </motion.div>
              <div ref={slotA} className="relative aspect-[16/10] w-full lg:ml-[-4%] lg:w-[112%]">
                {!use3D && <BikePhoto active={active} />}
              </div>
            </div>
          </div>

          {/* invitación a bajar (se va al empezar el scroll) */}
          {use3D && (
            <motion.p
              aria-hidden="true"
              style={{ opacity: hintOpacity }}
              className="pointer-events-none absolute bottom-8 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center gap-1 text-[15px] font-medium text-chalk/80"
            >
              Desliza
              <ChevronDown size={22} className="animate-bounce" />
            </motion.p>
          )}

          <p className="pointer-events-none absolute right-8 bottom-6 z-30 hidden text-[15px] font-medium text-chalk/70 lg:block">
            Urban One · {COLORS[active].name}
          </p>
        </div>
      </section>

      {/* ── Comprar: vitrina que cambia con el color ───────── */}
      <ColorShowcase active={active} setActive={select} slotRef={slotB} use3D={use3D} />

      {use3D && mount3D && (
        <div
          style={{
            opacity: ready ? 1 : 0,
            transition: "opacity 600ms cubic-bezier(0.23, 1, 0.32, 1)",
          }}
        >
          <Bike3D
            getPose={getPose}
            color={COLORS[active].hex}
            accent={COLORS[active].glow}
            turn={turn}
            onReady={onReady}
          />
        </div>
      )}
    </div>
  );
}
