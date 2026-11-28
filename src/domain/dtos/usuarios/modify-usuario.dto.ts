import { EstatusUsuario, RolesUsuario } from "../../../interfaces/generales";

export class ModifyUsuarioDto {
  private constructor(
    public readonly id: number,
    public readonly nombre?: string,
    public readonly apellido?: string,
    public readonly correo?: string,
    public readonly usuario?: string,
    public readonly password?: string,
    public readonly rol?: RolesUsuario,
    public readonly permisos?: string[],
    public readonly estatus?: EstatusUsuario,
  ) {}

  get valoresParaActualizar() {
    const returnObj: { [key: string]: any } = {};

    if (this.nombre !== undefined) returnObj.nombre = this.nombre;
    if (this.apellido !== undefined) returnObj.apellido = this.apellido;
    if (this.correo !== undefined) returnObj.correo = this.correo;
    if (this.usuario !== undefined) returnObj.usuario = this.usuario;
    if (this.password !== undefined) returnObj.contrasena = this.password;
    if (this.rol !== undefined) returnObj.rol = this.rol;
    if (this.permisos !== undefined) returnObj.permisos = this.permisos;
    if (this.estatus !== undefined) returnObj.estatus = this.estatus;

    return returnObj;
  }

  static create(object: {
    [key: string]: any;
  }): [string | undefined, ModifyUsuarioDto | undefined] {
    const {
      id,
      nombre,
      apellido,
      correo,
      usuario,
      password,
      rol,
      permisos,
      estatus,
    } = object;
    if (!id || isNaN(Number(id)))
      return [
        "El Id del usuario es obligatorio y debe ser un numero valido",
        undefined,
      ];
    if (correo !== undefined && !String(correo).includes("@")) {
      return ["El correo proporcionado no es válido", undefined];
    }

    if (password !== undefined && String(password).length < 6) {
      return [
        "La nueva contraseña debe tener al menos 6 caracteres",
        undefined,
      ];
    }

    if (rol !== undefined && !Object.values(RolesUsuario).includes(rol)) {
      return [
        `Rol no válido. Debe ser uno de: ${Object.values(RolesUsuario).join(", ")}`,
        undefined,
      ];
    }

    if (
      estatus !== undefined &&
      !Object.values(EstatusUsuario).includes(estatus)
    ) {
      return [
        `Estatus no válido. Debe ser uno de: ${Object.values(EstatusUsuario).join(", ")}`,
        undefined,
      ];
    }

    if (permisos !== undefined && !Array.isArray(permisos)) {
      return [
        "Los permisos deben enviarse como un arreglo de textos",
        undefined,
      ];
    }

    return [
      undefined,
      new ModifyUsuarioDto(
        Number(id),
        nombre !== undefined ? String(nombre).trim() : undefined,
        apellido !== undefined ? String(apellido).trim() : undefined,
        correo !== undefined ? String(correo).trim().toLowerCase() : undefined,
        usuario !== undefined
          ? String(usuario).trim().toLowerCase()
          : undefined,
        password !== undefined ? String(password) : undefined,
        rol as RolesUsuario | undefined,
        permisos as string[] | undefined,
        estatus as EstatusUsuario | undefined,
      ),
    ];
  }
}
