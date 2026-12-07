import { TiposCedula } from "../../../interfaces/generales";

export class CreateVendedorDto {
  private constructor(
    public readonly nombre: string,
    public readonly cedula: string,
    public readonly tipoCedula: TiposCedula,
    public readonly telefono: string,
    public readonly creadoPorUsuarioId?: number,
    public readonly creadoPorTaquillaId?: number,
  ) {}

  static create(props: {
    [key: string]: any;
  }): [string | undefined, CreateVendedorDto | undefined] {
    const {
      nombre,
      cedula,
      tipoCedula = TiposCedula.V,
      creadoPorUsuarioId,
      creadoPorTaquillaId,
      telefono,
    } = props;
    if (typeof nombre !== "string") {
      return ["El nombre del vendedor es obligatorio", undefined];
    }

    const cleanNombre = nombre.trim();
    if (!cleanNombre) {
      return ["El nombre del vendedor no puede estar vacío", undefined];
    }
    if (typeof cedula !== "string" && typeof cedula !== "number") {
      return ["La cédula es obligatoria", undefined];
    }
    const cleanCedula = String(cedula).replace(/\./g, "").trim();
    if (!cleanCedula) {
      return ["La cédula del vendedor no puede estar vacía", undefined];
    }
    if (!/^\d{5,12}$/.test(cleanCedula)) {
      return [
        "La cédula debe contener solo números (entre 5 y 12 dígitos)",
        undefined,
      ];
    }
    if (typeof telefono !== "string" && typeof telefono !== "number") {
      return ["El teléfono del vendedor es obligatorio", undefined];
    }
    const cleanTelefono = String(telefono)
      .replace(/[\s().+-]/g, "")
      .trim();
    if (!cleanTelefono) {
      return ["El teléfono del vendedor no puede estar vacío", undefined];
    }
    if (!/^\d{7,15}$/.test(cleanTelefono)) {
      return [
        "El teléfono debe contener solo números (entre 7 y 15 dígitos)",
        undefined,
      ];
    }

    if (creadoPorTaquillaId !== undefined && creadoPorUsuarioId !== undefined) {
      return [
        "Un vendedor solo puede ser creado por un ente a la vez",
        undefined,
      ];
    }
    let cleanCreadoPorUsuarioId: number | undefined;
    let cleanCreadoPorTaquillaId: number | undefined;
    if (creadoPorTaquillaId !== undefined) {
      if (
        typeof creadoPorTaquillaId === "boolean" ||
        Array.isArray(creadoPorTaquillaId) ||
        !Number.isInteger(Number(creadoPorTaquillaId)) ||
        Number(creadoPorTaquillaId) <= 0
      ) {
        return ["El creador debe ser un numero valido entero", undefined];
      }
      cleanCreadoPorTaquillaId = Number(creadoPorTaquillaId);
    }
    if (creadoPorUsuarioId !== undefined) {
      if (
        typeof creadoPorUsuarioId === "boolean" ||
        Array.isArray(creadoPorUsuarioId) ||
        !Number.isInteger(Number(creadoPorUsuarioId)) ||
        Number(creadoPorUsuarioId) <= 0
      ) {
        return ["El creador debe ser un numero valido entero", undefined];
      }
      cleanCreadoPorUsuarioId = Number(creadoPorUsuarioId);
    }

    if (typeof tipoCedula !== "string") {
      return ["El tipo de cédula debe ser un texto", undefined];
    }
    const cleanTipoCedula = tipoCedula.trim().toUpperCase() as TiposCedula;
    if (!Object.values(TiposCedula).includes(cleanTipoCedula)) {
      return [
        `Tipo de cédula no válido. Debe ser uno de: ${Object.values(TiposCedula).join(", ")}`,
        undefined,
      ];
    }
    if (
      cleanCreadoPorTaquillaId === undefined &&
      cleanCreadoPorUsuarioId === undefined
    )
      return ["Debes estar loggeado para crear un vendedor", undefined];

    return [
      undefined,
      new CreateVendedorDto(
        cleanNombre,
        cleanCedula,
        cleanTipoCedula,
        cleanTelefono,
        cleanCreadoPorUsuarioId,
        cleanCreadoPorTaquillaId,
      ),
    ];
  }
}
