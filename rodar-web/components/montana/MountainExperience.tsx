"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/home/Reveal";

const MountainScene = dynamic(() => import("./MountainScene"), { ssr: false });

const container = "mx-auto w-full max-w-[1200px] px-5 md:px-8 xl:px-0";

/**
 * Historia por scroll sobre la escena 3D de montaña.
 * Cada capítulo ocupa una pantalla; la cámara cambia de plano
 * según el avance (0 → 1) dentro de `story`.
 */
export function MountainExperience() {
  const reduce = useReducedMotion() ?? false;
  const story = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const mouse = useRef({ x: 0, y: 0 });
  const hud = useRef<HTMLElement | null>(null);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const onHud = useCallback((text: string) => {
    if (hud.current) hud.current.textContent = text;
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const el = story.current;
      if (!el) return;
      const max = el.offsetHeight - window.innerHeight;
      progress.current = Math.min(1, Math.max(0, (window.scrollY - el.offsetTop + 64) / max));
    };
    const onMove = (e: PointerEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <>
      <div
        aria-hidden="true"
        style={{ opacity: ready ? 1 : 0, transition: "opacity 900ms cubic-bezier(0.23, 1, 0.32, 1)" }}
      >
        <MountainScene progress={progress} mouse={mouse} reduce={reduce} onHud={onHud} onReady={onReady} />
      </div>

      {/* mientras se prepara la escena: aviso con barra de progreso indeterminada */}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed top-1/2 right-[12%] z-[2] hidden w-64 -translate-y-1/2 lg:block"
        style={{ opacity: ready ? 0 : 1, transition: "opacity 300ms ease-out" }}
      >
        <p className="text-[15px] font-medium text-carbon">
          {ready ? "Ruta lista." : "Preparando la ruta…"}
        </p>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-concrete">
          <div className="loader-bar h-full w-1/3 rounded-full bg-carbon" />
        </div>
      </div>

      {/* velo claro a la izquierda para que el texto se lea sobre la escena */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-y-0 left-0 z-[1] w-[52%]"
        style={{
          background:
            "linear-gradient(90deg, rgba(245,245,240,0.92) 0%, rgba(245,245,240,0.7) 45%, rgba(245,245,240,0) 100%)",
        }}
      />

      <div ref={story} className="relative z-10">
        {/* ── 1. Vista general ─────────────────────────── */}
        <section
          aria-labelledby="titulo-montana"
          className="flex min-h-[calc(100svh-64px)] items-center"
        >
          <div className={container}>
            <div className="max-w-xl">
              <h1
                id="titulo-montana"
                className="display text-[clamp(64px,8vw,128px)] font-bold"
              >
                <Reveal onLoad>La montaña</Reveal>
                <Reveal onLoad delay={0.08}>
                  te llama.
                </Reveal>
              </h1>
              <Reveal onLoad delay={0.16}>
                <p className="mt-8 max-w-md text-lg leading-relaxed md:text-xl">
                  Bicicletas de montaña para subir con fuerza y bajar con
                  control. Cómprala o alquílala para tu próxima ruta.
                </p>
              </Reveal>
              <Reveal onLoad delay={0.24} className="mt-10 flex flex-wrap gap-3">
                <a
                  href="#ruta"
                  className="btn inline-flex items-center gap-2 rounded-lg bg-carbon px-6 py-4 text-base font-semibold text-chalk"
                >
                  Ver la Trail X1
                  <ArrowUpRight size={20} className="arrow" />
                </a>
                <a
                  href="#finde"
                  className="btn inline-flex items-center gap-2 rounded-lg bg-lime px-6 py-4 text-base font-semibold text-carbon"
                >
                  Alquilar para la ruta
                </a>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ── 2. Persecución: subida ────────────────────── */}
        <section id="ruta" aria-labelledby="titulo-sube" className="flex min-h-[130svh] items-center">
          <div className={container}>
            <Reveal className="max-w-md">
              <h2 id="titulo-sube" className="display text-[clamp(44px,5.5vw,84px)] font-bold">
                Sube sin pelear con la bici.
              </h2>
              <p className="mt-6 text-lg leading-relaxed">
                Transmisión 1×12 y llantas de taco de 2,4&quot; que agarran en
                tierra suelta, raíces y piedra.
              </p>
            </Reveal>
          </div>
        </section>

        {/* ── 3. De lado: bajada ───────────────────────── */}
        <section aria-labelledby="titulo-baja" className="flex min-h-[130svh] items-center">
          <div className={container}>
            <Reveal className="max-w-md">
              <h2 id="titulo-baja" className="display text-[clamp(44px,5.5vw,84px)] font-bold">
                Baja con control.
              </h2>
              <p className="mt-6 text-lg leading-relaxed">
                Suspensión delantera de 120 mm y frenos de disco hidráulicos
                para que cada curva sea tuya.
              </p>
            </Reveal>
          </div>
        </section>

        {/* ── 4. Aérea: llamado a la acción ─────────────── */}
        <section id="finde" aria-labelledby="titulo-finde" className="flex min-h-[120svh] scroll-mt-16 items-center">
          <div className={container}>
            <Reveal className="max-w-lg rounded-lg bg-carbon p-8 text-chalk md:p-12">
              <h2 id="titulo-finde" className="display text-[clamp(40px,4.5vw,68px)] font-bold">
                Tu ruta, este fin de semana.
              </h2>
              <p className="mt-6 text-lg leading-relaxed text-chalk/85">
                Trail X1 · MTB · Rin 29. Alquílala por días o llévatela a casa.
              </p>
              <dl className="mt-8 grid grid-cols-2 gap-6">
                <div>
                  <dt className="text-[15px] text-chalk/70">Alquiler</dt>
                  <dd className="display mt-1 text-3xl font-bold text-lime tabular-nums">$35.000</dd>
                  <dd className="text-[15px] text-chalk/70">por día</dd>
                </div>
                <div>
                  <dt className="text-[15px] text-chalk/70">Compra</dt>
                  <dd className="display mt-1 text-3xl font-bold tabular-nums">$1.850.000</dd>
                  <dd className="text-[15px] text-chalk/70">COP</dd>
                </div>
              </dl>
              <div className="mt-10 flex flex-wrap gap-3">
                <a
                  href="#"
                  className="btn inline-flex items-center gap-2 rounded-lg bg-lime px-6 py-4 text-base font-semibold text-carbon"
                >
                  Reservar
                  <ArrowUpRight size={20} className="arrow" />
                </a>
                <Link
                  href="/#comprar"
                  className="btn inline-flex items-center gap-2 rounded-lg bg-white/10 px-6 py-4 text-base font-semibold text-chalk hover:bg-white/15"
                >
                  Comprar
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      </div>

      {/* indicador en vivo de la ruta */}
      <p
        ref={(el) => {
          hud.current = el;
        }}
        aria-hidden="true"
        className="pointer-events-none fixed right-8 bottom-6 z-10 hidden rounded-md bg-carbon px-3 py-2 text-[14px] font-medium text-chalk tabular-nums lg:block"
      >
        Altitud — · Pendiente —
      </p>
    </>
  );
}
