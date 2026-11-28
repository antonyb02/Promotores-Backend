import { EstatusUsuario, RolesUsuario } from "../../../interfaces/generales";

export interface WhereUsuariosInterface {
  id?: number;
  apellido?: string;
  nombre?: string;
  correo?: string;
  rol?: RolesUsuario;
  permiso?: string;
  estatus?: EstatusUsuario;
  usuario?: string;
  page?: number;
  limit?: number;
}
