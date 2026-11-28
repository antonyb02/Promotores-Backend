import { EstatusUsuario } from "../../../interfaces/generales";

export class ModifyTaquillaDto {
  private constructor(
    public readonly id: number,
    public readonly nombreTaquilla?: string,
    public readonly usuario?: string,
    public readonly password?: string,
    public readonly estatus?: EstatusUsuario,
  ) {}

  get valoresParaActualizar() {
    const returnObj: { [key: string]: any } = {};

    if (this.nombreTaquilla !== undefined)
      returnObj.nombreTaquilla = this.nombreTaquilla;
    if (this.usuario !== undefined) returnObj.usuario = this.usuario;
    if (this.password !== undefined) returnObj.password = this.password;
    if (this.estatus !== undefined) returnObj.estatus = this.estatus;

    return returnObj;
  }

  static create(object: {
    [key: string]: any;
  }): [string | undefined, ModifyTaquillaDto | undefined] {
    const { id, nombreTaquilla, usuario, password, estatus } = object;
    if (
      typeof id === "boolean" ||
      Array.isArray(id) ||
      !Number.isInteger(Number(id)) ||
      Number(id) <= 0
    ) {
      return [
        "El Id de la taquilla es obligatorio y debe ser un numero valido",
        undefined,
      ];
    }

    if (nombreTaquilla !== undefined) {
      if (typeof nombreTaquilla !== "string")
        return ["El nombre de la taquilla debe ser un texto", undefined];
      if (nombreTaquilla.trim() === "")
        return ["El nombre de la taquilla no puede estar vacio", undefined];
    }
    if (usuario !== undefined) {
      if (typeof usuario !== "string")
        return ["El usuario debe ser un texto", undefined];

      if (usuario.trim() === "")
        return ["El usuario no puede estar vacio", undefined];
      if (!/^[a-z0-9._-]+$/.test(usuario.toLowerCase().trim()))
        return [
          "El usuario solo puede contener letras, números, puntos, guiones o guion bajo",
          undefined,
        ];
    }

    if (password !== undefined) {
      if (typeof password !== "string")
        return ["La contraseña debe ser un texto", undefined];
      if (password.length < 6)
        return [
          "La nueva contraseña debe tener al menos 6 caracteres",
          undefined,
        ];
    }
    let cleanEstatus: EstatusUsuario | undefined;
    if (estatus !== undefined) {
      if (typeof estatus !== "string") {
        return ["El estatus debe ser un texto", undefined];
      }
      cleanEstatus = estatus.trim().toUpperCase() as EstatusUsuario;
      if (!Object.values(EstatusUsuario).includes(cleanEstatus)) {
        return [
          `Estatus no válido. Debe ser uno de: ${Object.values(EstatusUsuario).join(", ")}`,
          undefined,
        ];
      }
    }

    return [
      undefined,
      new ModifyTaquillaDto(
        Number(id),
        nombreTaquilla !== undefined
          ? String(nombreTaquilla).trim()
          : undefined,
        usuario !== undefined
          ? String(usuario).trim().toLowerCase()
          : undefined,
        password !== undefined ? String(password) : undefined,
        cleanEstatus,
      ),
    ];
  }
}
