export class LoginUsuarioDto {
  constructor(
    public readonly usuario: string,
    public readonly password: string,
  ) {}

  static create(props: { [key: string]: any }): [string?, LoginUsuarioDto?] {
    const { usuario, password } = props;

    if (!usuario || usuario === "") return ["El usuario es requerido"];

    if (!password || password === "") return ["La contraseña es requerida"];
    if (String(password).length < 6)
      return ["La contraseña es minimo de 6 caracteres"];

    return [
      ,
      new LoginUsuarioDto(
        String(usuario).trim().toLowerCase(),
        String(password),
      ),
    ];
  }
}
