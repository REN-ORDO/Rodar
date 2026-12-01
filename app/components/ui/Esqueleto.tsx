import { unirClases } from "./unirClases";

/** Bloque gris que late suavemente (solo opacidad). Dale el tamaño con className: "h-6 w-40". */
export default function Esqueleto({ className }: { className: string }) {
  return <div aria-hidden="true" className={unirClases("animate-pulse rounded-control bg-concreto", className)} />;
}
