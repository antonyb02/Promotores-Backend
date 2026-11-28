export enum Monedas {
  Bs = "BS",
  Dolares = "USD",
  Pesos = "COP",
  BRL = "BRL",
  Euros = "EUR",
}

export enum RolesUsuario {
  SUPERADMIN = "SUPERADMIN",
  TECNICO = "TECNICO",
  ADMIN = "ADMIN",
  OPERADOR = "OPERADOR",
  CONSULTA = "CONSULTA",
}
export enum EstatusUsuario {
  ACTIVO = "ACTIVO",
  INACTIVO = "INACTIVO",
  SUSPENDIDO = "SUSPENDIDO",
}
export enum EstatusListas {
  ACTIVO = "ACTIVO",
  NULO = "NULO",
}
export interface UsuarioAuthInterface {
  id: number;
  usuario: string;
  rol: string;
  permisos: string[];
}
export enum TiposCedula {
  V = "V",
  E = "E",
}
