import type { NextRequest } from "next/server";
import { refrescarSesion } from "@/lib/supabase/refrescarSesion";

// En Next.js 16 "middleware" se llama "proxy". Solo mantiene viva la sesión.
export async function proxy(peticion: NextRequest) {
  return refrescarSesion(peticion);
}

export const config = {
  matcher: [
    // Todo menos archivos estáticos e imágenes optimizadas.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif)$).*)",
  ],
};
