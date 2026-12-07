import { TiposCedula } from "../../../interfaces/generales";

export class ObtenerVendedorCedulaDto {
  private constructor(
    public readonly cedula: string,
    public readonly tipoCedula: TiposCedula,
  ) {}

  static create(props: {
    [key: string]: any;
  }): [string | undefined, ObtenerVendedorCedulaDto | undefined] {
    if (!props || typeof props !== "object") {
      return ["Los parámetros de búsqueda son inválidos", undefined];
    }

    const { cedula, tipoCedula = TiposCedula.V } = props;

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

    if (typeof cedula !== "string" && typeof cedula !== "number") {
      return ["La cédula es obligatoria", undefined];
    }
    const cleanCedula = String(cedula).replace(/\./g, "").trim();
    if (!cleanCedula) {
      return ["La cédula no puede estar vacía", undefined];
    }
    if (!/^\d{5,12}$/.test(cleanCedula)) {
      return [
        "La cédula debe contener solo números (entre 5 y 12 dígitos)",
        undefined,
      ];
    }

    return [
      undefined,
      new ObtenerVendedorCedulaDto(cleanCedula, cleanTipoCedula),
    ];
  }
}
