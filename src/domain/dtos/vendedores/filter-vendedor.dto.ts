import { EstatusUsuario, TiposCedula } from "../../../interfaces/generales";

export class FilterVendedorDto {
  private constructor(
    public readonly page: number,
    public readonly limit: number,
    public readonly nombre?: string,
    public readonly cedula?: string,
    public readonly tipoCedula?: TiposCedula,
    public readonly estatus?: EstatusUsuario,
    public readonly telefono?: string,
    public readonly creadoPorTaquillaId?: number,
    public readonly creadoPorUsuarioId?: number,
  ) {}

  static create(object: {
    [key: string]: any;
  }): [string | undefined, FilterVendedorDto | undefined] {
    const {
      cedula,
      nombre,
      estatus,
      tipoCedula,
      page = 1,
      limit = 10,
      creadoPorTaquillaId,
      creadoPorUsuarioId,
      telefono,
    } = object;
    let cleanNombre: string | undefined;
    if (nombre !== undefined) {
      if (typeof nombre !== "string")
        return ["El nombre del vendedor debe ser un texto", undefined];
      cleanNombre = nombre.trim() !== "" ? nombre.trim() : undefined;
    }
    let cleanCedula: string | undefined;
    if (cedula !== undefined) {
      if (typeof cedula !== "string" && typeof cedula !== "number")
        return ["La cédula debe ser un texto o número", undefined];

      const trimmedCedula = String(cedula).replace(/\./g, "").trim();
      if (trimmedCedula !== "") {
        if (!/^\d+$/.test(trimmedCedula)) {
          return ["La cédula debe contener solo números", undefined];
        }
        cleanCedula = trimmedCedula;
      }
    }
    let cleanTelefono: string | undefined;
    if (telefono !== undefined) {
      if (typeof telefono !== "string" && typeof telefono !== "number")
        return ["El telefono debe ser un texto o número", undefined];

      const trimmedTelefono = String(telefono)
        .replace(/[\s().+-]/g, "")
        .trim();
      if (trimmedTelefono !== "") {
        if (!/^\d+$/.test(trimmedTelefono)) {
          return ["El telefono debe contener solo números", undefined];
        }
        cleanTelefono = trimmedTelefono;
      }
    }

    let cleanTipoCedula: TiposCedula | undefined;

    if (tipoCedula !== undefined) {
      if (typeof tipoCedula !== "string") {
        return ["El tipo de cédula debe ser un texto", undefined];
      }
      const upperTipoCedula = tipoCedula.trim().toUpperCase();
      if (upperTipoCedula !== "") {
        if (
          !Object.values(TiposCedula).includes(upperTipoCedula as TiposCedula)
        ) {
          return [
            `Tipo de cédula no válido. Debe ser uno de: ${Object.values(TiposCedula).join(", ")}`,
            undefined,
          ];
        }
        cleanTipoCedula = upperTipoCedula as TiposCedula;
      }
    }

    let cleanStatus: EstatusUsuario | undefined;
    if (estatus !== undefined) {
      if (typeof estatus !== "string") {
        return ["El estatus debe ser un texto", undefined];
      }
      const upperEstatus = estatus.trim().toUpperCase();
      if (upperEstatus !== "") {
        if (
          !Object.values(EstatusUsuario).includes(
            upperEstatus as EstatusUsuario,
          )
        ) {
          return [
            `Estatus no válido. Debe ser uno de: ${Object.values(EstatusUsuario).join(", ")}`,
            undefined,
          ];
        }
        cleanStatus = upperEstatus as EstatusUsuario;
      }
    }

    const parseOptionalId = (
      val: unknown,
      label: string,
    ): [string | undefined, number | undefined] => {
      if (val === undefined || val === "") return [undefined, undefined];
      const num = Number(val);
      if (
        typeof val === "boolean" ||
        Array.isArray(val) ||
        !Number.isInteger(num) ||
        num <= 0
      ) {
        return [
          `El id de ${label} debe ser un número entero positivo`,
          undefined,
        ];
      }
      return [undefined, num];
    };

    const [errTaquilla, cleanTaquillaId] = parseOptionalId(
      creadoPorTaquillaId,
      "la taquilla",
    );
    if (errTaquilla) return [errTaquilla, undefined];

    const [errUsuario, cleanUsuarioId] = parseOptionalId(
      creadoPorUsuarioId,
      "el usuario",
    );
    if (errUsuario) return [errUsuario, undefined];

    const numPage = Number(page);
    const numLimit = Number(limit);
    if (!Number.isInteger(numPage) || numPage <= 0) {
      return ["La página debe ser un número entero mayor a 0", undefined];
    }
    if (!Number.isInteger(numLimit) || numLimit <= 0 || numLimit > 100) {
      return ["El límite debe ser un número entero entre 1 y 100", undefined];
    }
    return [
      undefined,
      new FilterVendedorDto(
        numPage,
        numLimit,
        cleanNombre,
        cleanCedula,
        cleanTipoCedula,
        cleanStatus,
        cleanTelefono,
        cleanTaquillaId,
        cleanUsuarioId,
      ),
    ];
  }
}
