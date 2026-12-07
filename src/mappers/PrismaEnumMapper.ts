import {
  EstatusListas,
  LetrasListas,
  Monedas,
  RolesUsuario,
  TiposCedula,
} from "../interfaces/generales";
import {
  Estatus,
  Moneda as PrismaMoneda,
  Estatus as PrismaEstatus,
  RolUsuario as PrismaRolUsuario,
  TipoCedula,
  EstatusLista,
  LetraLista,
} from "@prisma/client";

const MAPA_MONEDA: Record<Monedas, PrismaMoneda> = {
  [Monedas.Pesos]: PrismaMoneda.COP,
  [Monedas.Dolares]: PrismaMoneda.USD,
  [Monedas.Bs]: PrismaMoneda.BS,
  [Monedas.Euros]: PrismaMoneda.EUR,
  [Monedas.BRL]: PrismaMoneda.BRL,
};

const MAPA_ROLES: Record<RolesUsuario, PrismaRolUsuario> = {
  [RolesUsuario.SUPERADMIN]: PrismaRolUsuario.SUPERADMIN,
  [RolesUsuario.TECNICO]: PrismaRolUsuario.TECNICO,
  [RolesUsuario.ADMIN]: PrismaRolUsuario.ADMIN,
  [RolesUsuario.CONSULTA]: PrismaRolUsuario.CONSULTA,
  [RolesUsuario.OPERADOR]: PrismaRolUsuario.OPERADOR,
};
const MAPA_ESTATUS_USUARIO: Record<Estatus, PrismaEstatus> = {
  [Estatus.ACTIVO]: PrismaEstatus.ACTIVO,
  [Estatus.INACTIVO]: PrismaEstatus.INACTIVO,
  [Estatus.SUSPENDIDO]: PrismaEstatus.SUSPENDIDO,
};
const MAPA_ESTATUS_LISTA: Record<EstatusLista, EstatusListas> = {
  [EstatusLista.ACTIVO]: EstatusListas.ACTIVO,
  [EstatusLista.NULO]: EstatusListas.NULO,
};
const MAPA_TIPO_CEDULA: Record<TiposCedula, TipoCedula> = {
  [TipoCedula.V]: TipoCedula.V,
  [TipoCedula.E]: TipoCedula.E,
};
const MAPA_LETRA_LISTA: Record<LetrasListas, LetraLista> = {
  [LetrasListas.A]: LetraLista.A,
  [LetrasListas.B]: LetraLista.B,
  [LetrasListas.C]: LetraLista.C,
};

export class PrismaEnumMapper {
  static toMoneda(m: Monedas): PrismaMoneda {
    return MAPA_MONEDA[m];
  }

  static toRolUsuario(rol: RolesUsuario): PrismaRolUsuario {
    return MAPA_ROLES[rol];
  }

  static toEstatusUsuario(estatus: Estatus): PrismaEstatus {
    return MAPA_ESTATUS_USUARIO[estatus];
  }
  static toEstatusLista(estatus: EstatusLista): EstatusListas {
    return MAPA_ESTATUS_LISTA[estatus];
  }
  static toTipoCedula(tipo: TiposCedula): TipoCedula {
    return MAPA_TIPO_CEDULA[tipo];
  }
  static toLetraLista(letra: LetrasListas): LetraLista {
    return MAPA_LETRA_LISTA[letra];
  }
}
