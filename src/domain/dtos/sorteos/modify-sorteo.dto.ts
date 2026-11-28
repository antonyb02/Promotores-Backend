import { EstatusUsuario } from "../../../interfaces/generales";

export class ModifySorteoDto {
  private constructor(
    public readonly id: number,
    public readonly nombreSorteo?: string,
    public readonly horaSorteo?: string,
    public readonly estatus?: EstatusUsuario,
  ) {}

  static create(object: {
    [key: string]: any;
  }): [string | undefined, ModifySorteoDto | undefined] {
    const { id, nombreSorteo, horaSorteo, estatus } = object;
    if (
      typeof id === "boolean" ||
      Array.isArray(id) ||
      !Number.isInteger(Number(id)) ||
      Number(id) <= 0
    ) {
      return [
        "El Id del Sorteo es obligatorio y debe ser un numero valido",
        undefined,
      ];
    }

    if (nombreSorteo !== undefined) {
      if (typeof nombreSorteo !== "string")
        return ["El nombre del Sorteo debe ser un texto", undefined];
      if (nombreSorteo.trim() === "")
        return ["El nombre del Sorteo no puede estar vacio", undefined];
    }
    let cleanHora: string | undefined;
    if (horaSorteo !== undefined) {
      if (typeof horaSorteo !== "string")
        return ["La hora del sorteo debe ser un texto ", undefined];
      cleanHora = horaSorteo.trim();

      if (cleanHora === "" || !cleanHora) {
        return ["La hora del sorteo no puede estar vacía", undefined];
      }
      if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(cleanHora)) {
        return [
          "La hora del sorteo debe tener formato militar válido HH:mm (ej. 09:00, 13:30)",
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
      new ModifySorteoDto(
        Number(id),
        nombreSorteo ? String(nombreSorteo.trim()) : undefined,
        cleanHora,
        cleanEstatus,
      ),
    ];
  }
}
