export const ROL = {
  CLIENTE: "cliente",
  ADMINISTRADOR: "administrador",
} as const;

export type RolDeUsuario = (typeof ROL)[keyof typeof ROL];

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
