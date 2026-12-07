import { EstatusUsuario, TiposCedula } from "../../../interfaces/generales";

export class ModifyVendedorDto {
  private constructor(
    public readonly id: number,
    public readonly nombre?: string,
    public readonly cedula?: string,
    public readonly telefono?: string,
    public readonly tipoCedula?: TiposCedula,
    public readonly estatus?: EstatusUsuario,
  ) {}

  get valoresParaActualizar() {
    const returnObj: { [key: string]: any } = {};

    if (this.nombre !== undefined) returnObj.nombre = this.nombre;
    if (this.cedula !== undefined) returnObj.cedula = this.cedula;
    if (this.tipoCedula !== undefined) returnObj.tipoCedula = this.tipoCedula;
    if (this.estatus !== undefined) returnObj.estatus = this.estatus;
    if (this.telefono !== undefined) returnObj.telefono = this.telefono;

    return returnObj;
  }

  static create(object: {
    [key: string]: any;
  }): [string | undefined, ModifyVendedorDto | undefined] {
    const { id, nombre, tipoCedula, cedula, estatus, telefono } = object;
    if (
      typeof id === "boolean" ||
      Array.isArray(id) ||
      !Number.isInteger(Number(id)) ||
      Number(id) <= 0
    ) {
      return [
        "El Id del vendedor es obligatorio y debe ser un numero valido",
        undefined,
      ];
    }

    if (nombre !== undefined) {
      if (typeof nombre !== "string")
        return ["El nombre del vendedor debe ser un texto", undefined];
      if (nombre.trim() === "")
        return ["El nombre del vendedor no puede estar vacio", undefined];
    }
    let cleanCedula: undefined | string;
    if (cedula !== undefined) {
      if (typeof cedula !== "string" && typeof cedula !== "number")
        return ["La cedula debe ser un texto o numero", undefined];

      cleanCedula = String(cedula).replace(/\./g, "").trim();
      if (!cleanCedula) {
        return ["La cédula del vendedor no puede estar vacía", undefined];
      }
      if (!/^\d{5,12}$/.test(cleanCedula)) {
        return [
          "La cédula debe contener solo números (entre 5 y 12 dígitos)",
          undefined,
        ];
      }
    }
    let cleanTelefono: undefined | string;
    if (telefono !== undefined) {
      if (typeof telefono !== "string" && typeof telefono !== "number")
        return ["El telefono debe ser un texto o numero", undefined];

      cleanTelefono = String(telefono)
        .replace(/[\s().+-]/g, "")
        .trim();
      if (!cleanTelefono) {
        return ["El telefono del vendedor no puede estar vacío", undefined];
      }
      if (!/^\d{7,15}$/.test(cleanTelefono)) {
        return [
          "El telefono debe contener solo números (entre 7 y 15 dígitos)",
          undefined,
        ];
      }
    }
    let cleanTipoCedula: TiposCedula | undefined;

    if (tipoCedula !== undefined) {
      if (typeof tipoCedula !== "string") {
        return ["El tipo de cédula debe ser un texto", undefined];
      }
      cleanTipoCedula = tipoCedula.trim().toUpperCase() as TiposCedula;
      if (!Object.values(TiposCedula).includes(cleanTipoCedula)) {
        return [
          `Tipo de cédula no válido. Debe ser uno de: ${Object.values(TiposCedula).join(", ")}`,
          undefined,
        ];
      }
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
      new ModifyVendedorDto(
        Number(id),
        nombre ? String(nombre.trim()) : undefined,
        cleanCedula,
        cleanTelefono,
        cleanTipoCedula,
        cleanEstatus,
      ),
    ];
  }
}
