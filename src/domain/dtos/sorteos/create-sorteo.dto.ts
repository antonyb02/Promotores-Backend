import { DiasSemana } from "../../../interfaces/generales";

export class CreateSorteoDto {
  private constructor(
    public readonly nombreSorteo: string,
    public readonly horaSorteo: string,
    public readonly creadoPorId: number,
    public readonly diasDisponibles: DiasSemana[],
  ) {}

  static create(props: {
    [key: string]: any;
  }): [string | undefined, CreateSorteoDto | undefined] {
    if (!props || typeof props !== "object") {
      return ["El cuerpo de la petición es inválido", undefined];
    }

    const { nombreSorteo, horaSorteo, creadoPorId, diasDisponibles } = props;

    if (typeof nombreSorteo !== "string") {
      return ["El nombre del Sorteo es obligatorio", undefined];
    }
    const cleanNombre = nombreSorteo.trim();
    if (!cleanNombre) {
      return ["El nombre del Sorteo no puede estar vacío", undefined];
    }

    const cleanCreadoPorId = Number(creadoPorId);
    if (
      typeof creadoPorId === "boolean" ||
      Array.isArray(creadoPorId) ||
      !Number.isInteger(cleanCreadoPorId) ||
      cleanCreadoPorId <= 0
    ) {
      return ["El creador debe ser un número entero válido", undefined];
    }

    if (typeof horaSorteo !== "string") {
      return ["La hora del sorteo es obligatoria", undefined];
    }
    const cleanHora = horaSorteo.trim();
    if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(cleanHora)) {
      return [
        "La hora del sorteo debe tener formato militar válido HH:mm (ej. 09:00, 13:30)",
        undefined,
      ];
    }

    // Validar arreglo de días disponibles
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
      // Quita acentos (MIÉRCOLES -> MIERCOLES) y pasa a mayúsculas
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

    // Eliminamos duplicados por si enviaron ["LUNES", "LUNES"]
    const diasUnicos = Array.from(new Set(diasNormalizados));

    return [
      undefined,
      new CreateSorteoDto(cleanNombre, cleanHora, cleanCreadoPorId, diasUnicos),
    ];
  }
}
