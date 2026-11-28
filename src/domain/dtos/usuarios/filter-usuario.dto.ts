import { EstatusUsuario, RolesUsuario } from "../../../interfaces/generales";

export class FilterUsuarioDto {
  private constructor(
    public readonly page: number,
    public readonly limit: number,
    public readonly nombre?: string,
    public readonly apellido?: string,
    public readonly usuario?: string,
    public readonly correo?: string,
    public readonly rol?: RolesUsuario,
    public readonly estatus?: EstatusUsuario,
    public readonly permisos?: string[],
  ) {}

  static create(object: {
    [key: string]: any;
  }): [string | undefined, FilterUsuarioDto | undefined] {
    const {
      nombre,
      usuario,
      estatus,
      page = 1,
      limit = 10,
      apellido,
      correo,
      rol,
      permisos,
    } = object;

    const cleanText = (
      val: unknown,
      fieldName: string,
    ): [string | undefined, string | undefined] => {
      if (val === undefined) return [undefined, undefined];
      if (typeof val !== "string")
        return [`El campo ${fieldName} debe ser un texto`, undefined];
      const trimmed = val.trim();
      return [undefined, trimmed !== "" ? trimmed : undefined];
    };
    const [errNombre, cleanNombre] = cleanText(nombre, "nombre");
    if (errNombre) return [errNombre, undefined];

    const [errApellido, cleanApellido] = cleanText(apellido, "apellido");
    if (errApellido) return [errApellido, undefined];

    const [errCorreo, rawCorreo] = cleanText(correo, "correo");
    if (errCorreo) return [errCorreo, undefined];
    const cleanCorreo = rawCorreo?.toLowerCase();

    const [errUsuario, rawUsuario] = cleanText(usuario, "usuario");
    if (errUsuario) return [errUsuario, undefined];
    const cleanUsuario = rawUsuario?.toLowerCase();

    let cleanPermisos: string[] | undefined;
    if (permisos !== undefined) {
      let rawArray: unknown[];

      if (typeof permisos === "string") {
        // Si viene "?permisos=VER_LISTAS,CREAR_SORTEO" o "?permisos="
        rawArray = permisos.trim() === "" ? [] : permisos.split(",");
      } else if (Array.isArray(permisos)) {
        rawArray = permisos;
      } else {
        return [
          "El campo permisos debe ser un texto o un arreglo de textos",
          undefined,
        ];
      }

      if (rawArray.length > 0) {
        if (!rawArray.every((p) => typeof p === "string")) {
          return ["Todos los permisos deben ser textos válidos", undefined];
        }
        const trimmedArray = rawArray
          .map((p) => (p as string).trim())
          .filter((p) => p !== "");

        if (trimmedArray.length > 0) {
          cleanPermisos = trimmedArray;
        }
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

    const numPage = page === "" ? 1 : Number(page);
    const numLimit = limit === "" ? 10 : Number(limit);
    if (!Number.isInteger(numPage) || numPage <= 0) {
      return ["La página debe ser un número entero mayor a 0", undefined];
    }
    if (!Number.isInteger(numLimit) || numLimit <= 0 || numLimit > 100) {
      return ["El límite debe ser un número entero entre 1 y 100", undefined];
    }
    let cleanRol: RolesUsuario | undefined;
    if (rol !== undefined) {
      if (typeof rol !== "string")
        return ["El rol debe ser un texto", undefined];
      const upperRol = rol.trim().toUpperCase();
      if (upperRol !== "") {
        if (!Object.values(RolesUsuario).includes(upperRol as RolesUsuario)) {
          return [
            `Rol no válido. Debe ser uno de: ${Object.values(RolesUsuario).join(", ")}`,
            undefined,
          ];
        }
        cleanRol = upperRol as RolesUsuario;
      }
    }

    return [
      undefined,
      new FilterUsuarioDto(
        numPage,
        numLimit,
        cleanNombre,
        cleanApellido,
        cleanUsuario,
        cleanCorreo,
        cleanRol,
        cleanStatus,
        cleanPermisos,
      ),
    ];
  }
}
