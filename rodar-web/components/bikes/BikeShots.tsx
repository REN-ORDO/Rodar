"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import dynamic from "next/dynamic";
export type Variant = "mtb" | "road" | "urban";

/**
 * Fotos de producto generadas desde el modelo 3D.
 * Un solo "estudio" WebGL fuera de pantalla dibuja cada bici una vez
 * y guarda la imagen; las tarjetas muestran ese <img> (liviano) en vez
 * de tener un 3D por tarjeta.
 */

export type ShotSpec = { key: string; variant: Variant; color: string };

// caché compartida: memoria + sessionStorage (sobrevive recargas de la pestaña).
// Subir SHOTS_VERSION cuando cambie el modelo 3D para regenerar las fotos.
const SHOTS_VERSION = "v1";
const STORE_KEY = `rodar-shots-${SHOTS_VERSION}`;
const shots = new Map<string, string>();
if (typeof window !== "undefined") {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORE_KEY) ?? "{}") as Record<string, string>;
    Object.entries(saved).forEach(([k, v]) => shots.set(k, v));
  } catch {
    /* sin almacenamiento: se generan de nuevo */
  }
}
const listeners = new Set<() => void>();
let version = 0;
const emit = () => {
  version++;
  listeners.forEach((l) => l());
};

export function saveShot(key: string, url: string) {
  shots.set(key, url);
  try {
    sessionStorage.setItem(STORE_KEY, JSON.stringify(Object.fromEntries(shots)));
  } catch {
    /* cuota llena o bloqueado: solo queda en memoria */
  }
  emit();
}

function useShotsVersion() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => version,
    () => 0,
  );
}

const Studio = dynamic(() => import("./ShotStudio"), { ssr: false });

/** Genera (si faltan) las imágenes pedidas y avisa cuando están listas. */
export function ShotProvider({
  specs,
  enabled = true,
  children,
}: {
  specs: ShotSpec[];
  /** false = todavía no generar (p. ej. la sección aún está lejos) */
  enabled?: boolean;
  children?: ReactNode;
}) {
  useShotsVersion();
  const hydrated = useHydrated();
  const pending = hydrated && enabled ? specs.filter((s) => !shots.has(s.key)) : [];
  // el estudio se desmonta cuando ya no hay nada pendiente (libera WebGL)
  return (
    <>
      {children}
      {pending.length > 0 && <Studio specs={pending} />}
    </>
  );
}

const noop = () => () => {};
/** false en el servidor y durante la hidratación; true después. */
function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}

/** Imagen generada para `key` (o null mientras se dibuja). */
export function useShot(key: string) {
  useShotsVersion();
  const hydrated = useHydrated();
  return hydrated ? (shots.get(key) ?? null) : null;
}

/** <img> del render con fundido de entrada; placeholder mientras tanto. */
export function BikeShot({
  shotKey,
  alt,
  className = "",
}: {
  shotKey: string;
  alt: string;
  className?: string;
}) {
  const url = useShot(shotKey);
  const [loaded, setLoaded] = useState(false);
  const img = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (img.current?.complete) setLoaded(true);
  }, [url]);

  if (!url) {
    return <div role="img" aria-label={alt} className={`animate-pulse rounded-lg bg-white/5 ${className}`} />;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- imagen generada en el navegador (data URL)
    <img
      ref={img}
      src={url}
      alt={alt}
      onLoad={() => setLoaded(true)}
      className={`transition-opacity duration-500 ease-out ${loaded ? "opacity-100" : "opacity-0"} ${className}`}
      draggable={false}
    />
  );
}
