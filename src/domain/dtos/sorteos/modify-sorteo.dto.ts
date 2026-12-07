import { DiasSemana, EstatusUsuario } from "../../../interfaces/generales";

export class ModifySorteoDto {
  private constructor(
    public readonly id: number,
    public readonly nombreSorteo?: string,
    public readonly horaSorteo?: string,
    public readonly estatus?: EstatusUsuario,
    public readonly diasDisponibles?: DiasSemana[],
  ) {}

  static create(object: {
    [key: string]: any;
  }): [string | undefined, ModifySorteoDto | undefined] {
    if (!object || typeof object !== "object") {
      return ["El cuerpo de la petición es inválido", undefined];
    }

    const { id, nombreSorteo, horaSorteo, estatus, diasDisponibles } = object;

    if (
      typeof id === "boolean" ||
      Array.isArray(id) ||
      !Number.isInteger(Number(id)) ||
      Number(id) <= 0
    ) {
      return [
        "El Id del Sorteo es obligatorio y debe ser un número válido",
        undefined,
      ];
    }

    if (nombreSorteo !== undefined) {
      if (typeof nombreSorteo !== "string")
        return ["El nombre del Sorteo debe ser un texto", undefined];
      if (nombreSorteo.trim() === "")
        return ["El nombre del Sorteo no puede estar vacío", undefined];
    }

    let cleanHora: string | undefined;
    if (horaSorteo !== undefined) {
      if (typeof horaSorteo !== "string")
        return ["La hora del sorteo debe ser un texto", undefined];
      cleanHora = horaSorteo.trim();

      if (!cleanHora) {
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

    let cleanDiasDisponibles: DiasSemana[] | undefined;
    if (diasDisponibles !== undefined) {
      if (!Array.isArray(diasDisponibles) || diasDisponibles.length === 0) {
        return [
          "Debe seleccionar al menos un día disponible para el sorteo",
          undefined,
        ];
      }

      const diasNormalizados: DiasSemana[] = [];
      for (const dia of diasDisponibles) {
        if (typeof dia !== "string") {
          return ["Cada día disponible debe ser un texto válido", undefined];
        }
        const cleanDia = dia
          .trim()
          .toUpperCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "") as DiasSemana;

        if (!Object.values(DiasSemana).includes(cleanDia)) {
          return [
            `Día no válido ('${dia}'). Debe ser uno de: ${Object.values(DiasSemana).join(", ")}`,
            undefined,
          ];
        }
        diasNormalizados.push(cleanDia);
      }

      cleanDiasDisponibles = Array.from(new Set(diasNormalizados));
    }

    return [
      undefined,
      new ModifySorteoDto(
        Number(id),
        nombreSorteo !== undefined ? nombreSorteo.trim() : undefined,
        cleanHora,
        cleanEstatus,
        cleanDiasDisponibles,
      ),
    ];
  }
}
