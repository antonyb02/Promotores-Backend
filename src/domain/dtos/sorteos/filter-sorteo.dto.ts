import { EstatusUsuario } from "../../../interfaces/generales";

export class FilterSorteoDto {
  private constructor(
    public readonly page: number,
    public readonly limit: number,
    public readonly nombreSorteo?: string,
    public readonly horaSorteo?: string,
    public readonly estatus?: EstatusUsuario,
    public readonly creadoPorId?: number,
  ) {}

  static create(object: {
    [key: string]: any;
  }): [string | undefined, FilterSorteoDto | undefined] {
    const {
      nombreSorteo,
      horaSorteo,
      estatus,
      page = 1,
      limit = 10,
      creadoPorId,
    } = object;
    let cleanNombre: string | undefined;
    if (nombreSorteo !== undefined) {
      if (typeof nombreSorteo !== "string")
        return ["El nombre del Sorteo debe ser un texto", undefined];
      cleanNombre =
        nombreSorteo.trim() !== "" ? nombreSorteo.trim() : undefined;
    }

    let cleanHora: string | undefined;
    if (horaSorteo !== undefined) {
      if (typeof horaSorteo !== "string") {
        return ["La hora del sorteo debe ser un texto", undefined];
      }
      const trimmedHora = horaSorteo.trim();
      if (trimmedHora !== "") {
        if (!/^(\d|2[0-3]):([0-5]\d)$/.test(trimmedHora)) {
          return [
            "La hora del sorteo debe tener formato militar válido HH:mm (ej. 09:00, 13:30)",
            undefined,
          ];
        }
        cleanHora = trimmedHora;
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

    const [errUsuario, cleanUsuarioId] = parseOptionalId(
      creadoPorId,
      "el usuario",
    );
    if (errUsuario) return [errUsuario, undefined];

    const numPage = page === "" ? 1 : Number(page);
    const numLimit = limit === "" ? 10 : Number(limit);
    if (!Number.isInteger(numPage) || numPage <= 0) {
      return ["La página debe ser un número entero mayor a 0", undefined];
    }
    if (!Number.isInteger(numLimit) || numLimit <= 0 || numLimit > 100) {
      return ["El límite debe ser un número entero entre 1 y 100", undefined];
    }
    return [
      undefined,
      new FilterSorteoDto(
        numPage,
        numLimit,
        cleanNombre,
        cleanHora,
        cleanStatus,
        cleanUsuarioId,
      ),
    ];
  }
}
