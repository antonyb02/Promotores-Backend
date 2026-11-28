import { EstatusUsuario } from "../../../interfaces/generales";

export class FilterTaquillaDto {
  private constructor(
    public page: number,
    public limit: number,
    public nombreTaquilla?: string,
    public usuario?: string,
    public estatus?: EstatusUsuario,
  ) {}

  static create(object: {
    [key: string]: any;
  }): [string | undefined, FilterTaquillaDto | undefined] {
    const { nombreTaquilla, usuario, estatus, page = 1, limit = 10 } = object;
    let cleanNombre: string | undefined;
    if (nombreTaquilla !== undefined) {
      if (typeof nombreTaquilla !== "string")
        return ["El nombre de la taquilla debe ser un texto", undefined];
      cleanNombre =
        nombreTaquilla.trim() !== "" ? nombreTaquilla.trim() : undefined;
    }
    let cleanUsuario: string | undefined;

    if (usuario !== undefined) {
      if (typeof usuario !== "string")
        return ["El usuario debe ser un texto", undefined];
      cleanUsuario =
        usuario.trim() !== "" ? usuario.trim().toLowerCase() : undefined;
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
      new FilterTaquillaDto(
        numPage,
        numLimit,
        cleanNombre,
        cleanUsuario,
        cleanStatus,
      ),
    ];
  }
}
