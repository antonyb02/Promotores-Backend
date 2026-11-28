import { RolesUsuario } from "../../../interfaces/generales";

export class CreateUsuarioDto {
  private constructor(
    public readonly nombre: string,
    public readonly apellido: string,
    public readonly correo: string,
    public readonly usuario: string,
    public readonly password: string,
    public readonly rol: RolesUsuario,
    public readonly permisos: string[],
    public readonly creadoPorId?: number,
  ) {}

  static create(props: {
    [key: string]: any;
  }): [string | undefined, CreateUsuarioDto | undefined] {
    const {
      nombre,
      apellido,
      correo,
      usuario,
      password,
      rol = "ADMIN",
      permisos = [],
      creadoPorId,
    } = props;

    if (!nombre) return ["El nombre es obligatorio", undefined];
    if (!apellido) return ["El apellido es obligatorio", undefined];
    if (!correo || !correo.includes("@"))
      return ["El correo no es válido", undefined];
    if (!usuario) return ["El nombre de usuario es obligatorio", undefined];
    if (!password || password.length < 6) {
      return ["La contraseña debe tener al menos 6 caracteres", undefined];
    }

    if (!Object.values(RolesUsuario).includes(rol)) {
      return [
        `Rol no válido. Debe ser uno de: ${Object.values(RolesUsuario).join(", ")}`,
        undefined,
      ];
    }

    return [
      undefined,
      new CreateUsuarioDto(
        String(nombre).trim(),
        String(apellido).trim(),
        String(correo).trim().toLowerCase(),
        String(usuario).trim().toLowerCase(),
        String(password).trim(),
        rol as RolesUsuario,
        Array.isArray(permisos) ? permisos : [],
        creadoPorId ? Number(creadoPorId) : undefined,
      ),
    ];
  }
}
