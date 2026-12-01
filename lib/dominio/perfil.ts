import { esUnoDe } from "./estados";

export const ROL = {
  CLIENTE: "cliente",
  ADMINISTRADOR: "administrador",
} as const;

export type RolDeUsuario = (typeof ROL)[keyof typeof ROL];

export const esRolDeUsuario = esUnoDe(Object.values(ROL));

export const ETIQUETA_DE_ROL: Record<RolDeUsuario, string> = {
  cliente: "Cliente",
  administrador: "Administrador",
};

export type Perfil = {
  id: string;
  nombreCompleto: string;
  rol: RolDeUsuario;
  creadoEn: string;
};

/** Datos mínimos de la sesión (verificada con el servidor de Auth). */
export type UsuarioActual = {
  id: string;
  correo: string | null;
};

export function esAdministrador(perfil: Perfil | null): boolean {
  return perfil?.rol === ROL.ADMINISTRADOR;
}
