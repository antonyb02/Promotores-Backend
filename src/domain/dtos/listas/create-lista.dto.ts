import { LetrasListas, Monedas } from "../../../interfaces/generales";

export class CreateListaDto {
  private constructor(
    public readonly monto: number,
    public readonly moneda: Monedas,
    public readonly titulo: string,
    public readonly sorteoId: number,
    public readonly vendedorId: number,
    public readonly taquillaId: number,
    public readonly letra: LetrasListas,
  ) {}

  static create(props: {
    [key: string]: any;
  }): [string | undefined, CreateListaDto | undefined] {
    const { monto, moneda, sorteoId, vendedorId, taquillaId, titulo, letra } =
      props;

    if (typeof titulo !== "string") {
      return ["El titulo de la lista es obligatorio", undefined];
    }

    const cleanTitulo = titulo.trim();
    if (!cleanTitulo) {
      return ["El titulo de la lista no puede estar vacío", undefined];
    }

    const cleanSorteoId = Number(sorteoId);
    if (
      typeof sorteoId === "boolean" ||
      Array.isArray(sorteoId) ||
      !Number.isInteger(cleanSorteoId) ||
      cleanSorteoId <= 0
    ) {
      return ["El sorteo debe ser un numero valido entero", undefined];
    }
    const cleanVendedorId = Number(vendedorId);
    if (
      typeof vendedorId === "boolean" ||
      Array.isArray(vendedorId) ||
      !Number.isInteger(cleanVendedorId) ||
      cleanVendedorId <= 0
    ) {
      return ["El vendedor debe ser un numero valido entero", undefined];
    }

    const cleanTaquillaId = Number(taquillaId);
    if (
      typeof taquillaId === "boolean" ||
      Array.isArray(taquillaId) ||
      !Number.isInteger(cleanTaquillaId) ||
      cleanTaquillaId <= 0
    ) {
      return ["La taquilla debe ser un numero valido entero", undefined];
    }
    const cleanMonto = Number(monto);
    if (
      monto === undefined ||
      monto === null ||
      monto === "" ||
      typeof monto === "boolean" ||
      Array.isArray(monto) ||
      !Number.isFinite(cleanMonto) ||
      cleanMonto <= 0
    ) {
      return [
        "El monto debe ser un número positivo válido mayor a 0",
        undefined,
      ];
    }
    const montoRedondeado = Math.round(cleanMonto * 100) / 100;

    if (typeof moneda !== "string") {
      return ["La moneda debe ser un texto", undefined];
    }
    const cleanMoneda = moneda.trim().toUpperCase() as Monedas;
    if (!Object.values(Monedas).includes(cleanMoneda)) {
      return [
        `Moneda no válida. Debe ser uno de: ${Object.values(Monedas).join(", ")}`,
        undefined,
      ];
    }
    if (typeof letra !== "string") {
      return ["La letra es obligatoria y debe ser un texto", undefined];
    }
    const cleanLetra = letra.trim().toUpperCase() as LetrasListas;
    if (!Object.values(LetrasListas).includes(cleanLetra)) {
      return [
        `Letra no válida. Debe ser uno de: ${Object.values(LetrasListas).join(", ")}`,
        undefined,
      ];
    }

    return [
      undefined,
      new CreateListaDto(
        montoRedondeado,
        cleanMoneda,
        cleanTitulo,
        cleanSorteoId,
        cleanVendedorId,
        cleanTaquillaId,
        cleanLetra,
      ),
    ];
  }
}
