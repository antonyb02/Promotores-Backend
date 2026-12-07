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
export enum LetrasListas {
  A = "A",
  B = "B",
  C = "C",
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
export enum DiasSemana {
  LUNES = "LUNES",
  MARTES = "MARTES",
  MIERCOLES = "MIERCOLES",
  JUEVES = "JUEVES",
  VIERNES = "VIERNES",
  SABADO = "SABADO",
  DOMINGO = "DOMINGO",
}
