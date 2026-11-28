export class CreateTaquillaDto {
  private constructor(
    public readonly nombreTaquilla: string,
    public readonly usuario: string,
    public readonly password: string,
    public readonly creadoPorId: number,
  ) {}

  static create(props: {
    [key: string]: any;
  }): [string | undefined, CreateTaquillaDto | undefined] {
    const { nombreTaquilla, usuario, password, creadoPorId } = props;
    if (typeof nombreTaquilla !== "string") {
      return ["El nombre de la taquilla es obligatorio", undefined];
    }
    if (typeof usuario !== "string") {
      return ["El nombre de usuario es obligatorio", undefined];
    }
    if (typeof password !== "string") {
      return ["La contraseña es obligatoria", undefined];
    }
    const cleanNombre = nombreTaquilla.trim();
    if (!cleanNombre) {
      return ["El nombre de la taquilla no puede estar vacío", undefined];
    }
    const cleanUsuario = usuario.trim().toLowerCase();
    if (!/^[a-z0-9._-]+$/.test(cleanUsuario)) {
      return [
        "El usuario solo puede contener letras, números, puntos, guiones o guion bajo",
        undefined,
      ];
    }

    if (!password || password.length < 6) {
      return ["La contraseña debe tener al menos 6 caracteres", undefined];
    }

    const cleanCreadoPorId = Number(creadoPorId);
    if (
      typeof creadoPorId === "boolean" ||
      Array.isArray(creadoPorId) ||
      !Number.isInteger(cleanCreadoPorId) ||
      cleanCreadoPorId <= 0
    ) {
      return [
        "Una taquilla solo puede ser creada por un usuario, enviar el identificador de usuario como un número válido",
        undefined,
      ];
    }
    return [
      undefined,
      new CreateTaquillaDto(
        cleanNombre,
        cleanUsuario,
        password,
        cleanCreadoPorId,
      ),
    ];
  }
}
