import {
  EstatusListas,
  LetrasListas,
  Monedas,
} from "../../../interfaces/generales";

export class FilterListaDto {
  private constructor(
    public readonly page: number,
    public readonly limit: number,
    public readonly sorteoId?: number,
    public readonly vendedorId?: number,
    public readonly taquillaId?: number,
    public readonly estatus?: EstatusListas,
    public readonly moneda?: Monedas,
    public readonly fromFecha?: Date,
    public readonly toFecha?: Date,
    public readonly fromMonto?: number,
    public readonly toMonto?: number,
    public readonly titulo?: string,
    public readonly letra?: LetrasListas,
  ) {}

  static create(object: {
    [key: string]: any;
  }): [string | undefined, FilterListaDto | undefined] {
    const {
      page = 1,
      limit = 10,
      sorteoId,
      vendedorId,
      taquillaId,
      estatus,
      moneda,
      fromFecha,
      toFecha,
      fromMonto,
      toMonto,
      titulo,
      letra,
    } = object;

    let cleanTitulo: string | undefined;
    if (titulo !== undefined) {
      if (typeof titulo !== "string")
        return ["El titulo debe ser un texto", undefined];
      cleanTitulo = titulo.trim() !== "" ? titulo.trim() : undefined;
    }

    let cleanStatus: EstatusListas | undefined;
    if (estatus !== undefined) {
      if (typeof estatus !== "string") {
        return ["El estatus debe ser un texto", undefined];
      }
      const upperEstatus = estatus.trim().toUpperCase();
      if (upperEstatus !== "") {
        if (
          !Object.values(EstatusListas).includes(upperEstatus as EstatusListas)
        ) {
          return [
            `Estatus no válido. Debe ser uno de: ${Object.values(EstatusListas).join(", ")}`,
            undefined,
          ];
        }
        cleanStatus = upperEstatus as EstatusListas;
      }
    }

    let cleanFromMonto: number | undefined;
    if (fromMonto !== undefined && fromMonto !== "") {
      const numFrom = Number(fromMonto);
      if (
        typeof fromMonto === "boolean" ||
        Array.isArray(fromMonto) ||
        !Number.isFinite(numFrom) ||
        numFrom < 0
      ) {
        return [
          "El monto inicial debe ser un número mayor o igual a 0",
          undefined,
        ];
      }
      cleanFromMonto = numFrom;
    }

    let cleanToMonto: number | undefined;
    if (toMonto !== undefined && toMonto !== "") {
      const numTo = Number(toMonto);
      if (
        typeof toMonto === "boolean" ||
        Array.isArray(toMonto) ||
        !Number.isFinite(numTo) ||
        numTo < 0
      ) {
        return [
          "El monto final debe ser un número mayor o igual a 0",
          undefined,
        ];
      }
      cleanToMonto = numTo;
    }

    if (
      cleanFromMonto !== undefined &&
      cleanToMonto !== undefined &&
      cleanFromMonto > cleanToMonto
    ) {
      return ["El monto inicial no puede ser mayor al monto final", undefined];
    }
    let fromFechaParseada: Date | undefined;
    if (fromFecha !== undefined && fromFecha !== "") {
      if (
        typeof fromFecha !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(fromFecha.trim())
      ) {
        return ["La fecha desde debe tener el formato YYYY-MM-DD", undefined];
      }
      fromFechaParseada = new Date(`${fromFecha.trim()}T00:00:00.000-04:00`);
      if (isNaN(fromFechaParseada.getTime())) {
        return ["La fecha desde proporcionada no es válida", undefined];
      }
    }

    let toFechaParseada: Date | undefined;
    if (toFecha !== undefined && toFecha !== "") {
      if (
        typeof toFecha !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(toFecha.trim())
      ) {
        return ["La fecha hasta debe tener el formato YYYY-MM-DD", undefined];
      }
      toFechaParseada = new Date(`${toFecha.trim()}T23:59:59.999-04:00`);
      if (isNaN(toFechaParseada.getTime())) {
        return ["La fecha hasta proporcionada no es válida", undefined];
      }
    }

    if (
      fromFechaParseada &&
      toFechaParseada &&
      fromFechaParseada > toFechaParseada
    ) {
      return [
        "La fecha desde no puede ser mayor que la fecha hasta",
        undefined,
      ];
    }

    let cleanMoneda: Monedas | undefined;

    if (moneda !== undefined) {
      if (typeof moneda !== "string") {
        return ["La moneda debe ser un texto", undefined];
      }
      const upperMoneda = moneda.trim().toUpperCase();
      if (upperMoneda !== "") {
        if (!Object.values(Monedas).includes(upperMoneda as Monedas)) {
          return [
            `Moneda no válida. Debe ser uno de: ${Object.values(Monedas).join(", ")}`,
            undefined,
          ];
        }
        cleanMoneda = upperMoneda as Monedas;
      }
    }
    let cleanLetra: LetrasListas | undefined;

    if (letra !== undefined) {
      if (typeof letra !== "string") {
        return ["La letra debe ser un texto", undefined];
      }
      const upperLetra = letra.trim().toUpperCase();
      if (upperLetra !== "") {
        if (!Object.values(LetrasListas).includes(upperLetra as LetrasListas)) {
          return [
            `Letra no válida. Debe ser uno de: ${Object.values(LetrasListas).join(", ")}`,
            undefined,
          ];
        }
        cleanLetra = upperLetra as LetrasListas;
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

    const [errVendedor, cleanVendedorId] = parseOptionalId(
      vendedorId,
      "el vendedor",
    );
    if (errVendedor) return [errVendedor, undefined];
    const [errTaquilla, cleanTaquillaId] = parseOptionalId(
      taquillaId,
      "la taquilla",
    );
    if (errTaquilla) return [errTaquilla, undefined];
    const [errSorteo, cleanSorteoId] = parseOptionalId(sorteoId, "el sorteo");
    if (errSorteo) return [errSorteo, undefined];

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
      new FilterListaDto(
        numPage,
        numLimit,
        cleanSorteoId,
        cleanVendedorId,
        cleanTaquillaId,
        cleanStatus,
        cleanMoneda,
        fromFechaParseada,
        toFechaParseada,
        cleanFromMonto,
        cleanToMonto,
        cleanTitulo,
        cleanLetra,
      ),
    ];
  }
}
