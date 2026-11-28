export class CreateSorteoDto {
  private constructor(
    public readonly nombreSorteo: string,
    public readonly horaSorteo: string,
    public readonly creadoPorId: number,
  ) {}

  static create(props: {
    [key: string]: any;
  }): [string | undefined, CreateSorteoDto | undefined] {
    const { nombreSorteo, horaSorteo, creadoPorId } = props;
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
      return ["El creador debe ser un numero valido entero", undefined];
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

    return [
      undefined,
      new CreateSorteoDto(cleanNombre, cleanHora, cleanCreadoPorId),
    ];
  }
}
