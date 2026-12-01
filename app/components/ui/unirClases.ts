type ClaseOpcional = string | false | null | undefined;

/** Une clases de Tailwind ignorando las vacías: unirClases("a", esActivo && "b"). */
export function unirClases(...clases: ClaseOpcional[]): string {
  return clases.filter(Boolean).join(" ");
}
