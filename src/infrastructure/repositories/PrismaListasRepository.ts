import { Prisma } from "@prisma/client";
import { PrismaEnumMapper } from "../../mappers/PrismaEnumMapper";
import { prisma } from "../database/prisma";
import { CustomError } from "../../domain/errors/custom.error";
import { CreateListaDto } from "../../domain/dtos/listas/create-lista.dto";
import { FilterListaDto } from "../../domain/dtos/listas/filter-lista.dto";
import { DiasSemana } from "../../interfaces/generales";

const LISTA_SELECT_SEGURO = {
  id: true,
  monto: true,
  moneda: true,
  createdAt: true,
  estatus: true,
  titulo: true,
  letra: true,
  sorteo: {
    select: { id: true, nombreSorteo: true, horaSorteo: true },
  },
  vendedor: {
    select: { id: true, nombre: true, cedula: true, tipoCedula: true },
  },
  creadoPorTaquilla: {
    select: { id: true, nombreTaquilla: true },
  },
};

export class PrismaListaRepository {
  private obtenerFechaHoraVenezuela(): {
    fechaHoy: string;
    horaActual: string;
  } {
    const ahora = new Date();
    // Formateamos estrictamente en zona horaria America/Caracas
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Caracas",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });

    const parts = formatter.formatToParts(ahora);
    const get = (type: string) =>
      parts.find((p) => p.type === type)?.value || "";

    return {
      fechaHoy: `${get("year")}-${get("month")}-${get("day")}`, // Ej: "2026-11-27"
      horaActual: `${get("hour")}:${get("minute")}`, // Ej: "17:47"
    };
  }

  private obtenerFechaVenezuelaDeDate(fecha: Date): string {
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Caracas",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    return formatter.format(fecha); // Ej: "2026-11-27"
  }

  private obtenerDiaSemanaVenezuela(): DiasSemana {
    const formatter = new Intl.DateTimeFormat("es-VE", {
      timeZone: "America/Caracas",
      weekday: "long",
    });
    const diaTexto = formatter
      .format(new Date())
      .trim()
      .toUpperCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, ""); // Convierte "miércoles" -> "MIERCOLES"

    return diaTexto as DiasSemana;
  }

  public async crear(dto: CreateListaDto) {
    const { moneda, monto, sorteoId, taquillaId, vendedorId, titulo, letra } =
      dto;
    const [taquilla, vendedor, sorteo] = await Promise.all([
      prisma.taquilla.findFirst({
        where: { id: taquillaId, deletedAt: null, estatus: "ACTIVO" },
      }),
      prisma.vendedor.findFirst({
        where: { id: vendedorId, deletedAt: null, estatus: "ACTIVO" },
      }),
      prisma.sorteo.findFirst({
        where: { id: sorteoId, deletedAt: null, estatus: "ACTIVO" },
      }),
    ]);

    if (!taquilla) {
      throw CustomError.badRequest(
        "Taquilla no encontrada o no autorizada para hacer una lista",
      );
    }
    if (!vendedor) {
      throw CustomError.badRequest(
        "Vendedor no encontrado o no autorizado para hacer una lista",
      );
    }
    if (!sorteo) {
      throw CustomError.badRequest(
        "Sorteo no encontrado o no autorizado para hacer una lista",
      );
    }

    // Validamos que no haya pasado la hora de cierre del sorteo (Hora Venezuela UTC-4)
    const { horaActual } = this.obtenerFechaHoraVenezuela();
    if (horaActual >= sorteo.horaSorteo) {
      throw CustomError.badRequest(
        `El sorteo ${sorteo.nombreSorteo} (${sorteo.horaSorteo}) ya cerró. No se pueden registrar más listas`,
      );
    }

    const diaHoy = this.obtenerDiaSemanaVenezuela();
    if (!sorteo.diasDisponibles.includes(diaHoy)) {
      throw CustomError.badRequest(
        `El sorteo ${sorteo.nombreSorteo} no está disponible los días ${diaHoy}`,
      );
    }

    const monedaPrisma = PrismaEnumMapper.toMoneda(moneda);
    const letraPrisma = PrismaEnumMapper.toLetraLista(letra);

    return await prisma.lista.create({
      data: {
        moneda: monedaPrisma,
        monto,
        creadoPorTaquillaId: taquillaId,
        vendedorId: vendedorId,
        sorteoId: sorteoId,
        titulo,
        letra: letraPrisma,
      },
      select: LISTA_SELECT_SEGURO,
    });
  }
  public async obtenerPorId(id: number) {
    return await prisma.lista.findUnique({
      where: { id },
      select: LISTA_SELECT_SEGURO,
    });
  }
  public async deleteById(id: number, taquillaId: number) {
    // 1. Buscamos la lista incluyendo su sorteo y verificando que sea de esta taquilla
    const existe = await prisma.lista.findFirst({
      where: {
        id,
        estatus: "ACTIVO",
        creadoPorTaquillaId: taquillaId, // <-- Solo puede anular sus propias listas
      },
      include: {
        sorteo: true,
      },
    });

    if (!existe) {
      throw CustomError.notFound(
        `Lista con Id ${id} no encontrada, ya fue anulada o no pertenece a esta taquilla`,
      );
    }

    // 2. Validamos que sea del día de hoy y antes de la hora del sorteo (Hora Venezuela)
    const { fechaHoy, horaActual } = this.obtenerFechaHoraVenezuela();
    const fechaCreacionLista = this.obtenerFechaVenezuelaDeDate(
      existe.createdAt,
    );

    if (fechaCreacionLista !== fechaHoy) {
      throw CustomError.badRequest(
        "No se puede anular una lista de días anteriores",
      );
    }

    if (horaActual >= existe.sorteo.horaSorteo) {
      throw CustomError.badRequest(
        `No se puede anular la lista porque el sorteo (${existe.sorteo.nombreSorteo} - ${existe.sorteo.horaSorteo}) ya cerró`,
      );
    }

    // 3. Procedemos a anular
    return await prisma.lista.update({
      where: { id },
      data: { estatus: "NULO" },
      select: LISTA_SELECT_SEGURO,
    });
  }

  public async obtenerPorFiltro(dto: FilterListaDto) {
    const where: Prisma.ListaWhereInput = {};
    const {
      page,
      limit,
      estatus,
      fromFecha,
      fromMonto,
      moneda,
      sorteoId,
      taquillaId,
      toFecha,
      toMonto,
      vendedorId,
      titulo,
      letra,
    } = dto;

    if (toMonto !== undefined && fromMonto === undefined) {
      where.monto = { gte: 0, lte: toMonto };
    }
    if (toMonto === undefined && fromMonto !== undefined) {
      where.monto = { gte: fromMonto };
    }
    if (toMonto !== undefined && fromMonto !== undefined) {
      where.monto = { gte: fromMonto, lte: toMonto };
    }
    if (fromFecha !== undefined || toFecha !== undefined) {
      where.createdAt = {
        ...(fromFecha !== undefined ? { gte: fromFecha } : {}),
        ...(toFecha !== undefined ? { lte: toFecha } : {}),
      };
    }

    if (estatus) where.estatus = PrismaEnumMapper.toEstatusLista(estatus);
    if (vendedorId) where.vendedorId = vendedorId;
    if (taquillaId) where.creadoPorTaquillaId = taquillaId;
    if (sorteoId) where.sorteoId = sorteoId;
    if (titulo) where.titulo = { contains: titulo, mode: "insensitive" };
    if (moneda) where.moneda = PrismaEnumMapper.toMoneda(moneda);
    if (letra) where.letra = PrismaEnumMapper.toLetraLista(letra);

    const [total, listas, totalesPorMoneda] = await Promise.all([
      prisma.lista.count({
        where,
      }),

      prisma.lista.findMany({
        where,
        orderBy: { id: "desc" },
        skip: limit * (page - 1),
        take: limit,
        select: LISTA_SELECT_SEGURO,
      }),

      prisma.lista.groupBy({
        by: ["moneda"],
        where: { ...where, estatus: "ACTIVO" },
        _sum: { monto: true },
        _count: { id: true },
      }),
    ]);
    return {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      resumenMonedas: totalesPorMoneda.map((item) => ({
        moneda: item.moneda,
        totalMonto: Number(item._sum.monto ?? 0),
        cantidadListas: item._count.id,
      })),
      listas, // En minúscula para mantener consistencia con usuarios, taquillas, vendedores y sorteos
    };
  }

  public async obtenerResumenPorTaquilla(dto: FilterListaDto) {
    const where: Prisma.ListaWhereInput = {
      estatus: "ACTIVO", // Solo sumamos listas válidas, nunca anuladas
    };

    const {
      fromFecha,
      toFecha,
      fromMonto,
      toMonto,
      moneda,
      sorteoId,
      taquillaId,
      vendedorId,
      titulo,
      letra,
    } = dto;

    if (toMonto !== undefined && fromMonto === undefined) {
      where.monto = { gte: 0, lte: toMonto };
    }
    if (toMonto === undefined && fromMonto !== undefined) {
      where.monto = { gte: fromMonto };
    }
    if (toMonto !== undefined && fromMonto !== undefined) {
      where.monto = { gte: fromMonto, lte: toMonto };
    }
    if (fromFecha !== undefined || toFecha !== undefined) {
      where.createdAt = {
        ...(fromFecha !== undefined ? { gte: fromFecha } : {}),
        ...(toFecha !== undefined ? { lte: toFecha } : {}),
      };
    }

    if (vendedorId) where.vendedorId = vendedorId;
    if (taquillaId) where.creadoPorTaquillaId = taquillaId;
    if (sorteoId) where.sorteoId = sorteoId;
    if (titulo) where.titulo = { contains: titulo, mode: "insensitive" };
    if (moneda) where.moneda = PrismaEnumMapper.toMoneda(moneda);
    if (letra) where.letra = PrismaEnumMapper.toLetraLista(letra);

    // 1. Agrupamos en Postgres por Taquilla y Moneda
    const agrupado = await prisma.lista.groupBy({
      by: ["creadoPorTaquillaId", "moneda"],
      where,
      _sum: { monto: true },
      _count: { id: true },
    });

    if (agrupado.length === 0) {
      return [];
    }

    // 2. Obtenemos los nombres de las taquillas involucradas en una sola consulta
    const taquillaIds = [
      ...new Set(agrupado.map((item) => item.creadoPorTaquillaId)),
    ];

    const taquillas = await prisma.taquilla.findMany({
      where: { id: { in: taquillaIds } },
      select: { id: true, nombreTaquilla: true },
    });

    const mapaNombres = new Map(taquillas.map((t) => [t.id, t.nombreTaquilla]));

    // 3. Estructuramos la respuesta agrupada por taquilla con sus monedas
    const reporteMap = new Map<
      number,
      {
        taquillaId: number;
        nombreTaquilla: string;
        totalesPorMoneda: {
          moneda: string;
          totalMonto: number;
          cantidadListas: number;
        }[];
      }
    >();

    for (const fila of agrupado) {
      const idTaq = fila.creadoPorTaquillaId;
      if (!reporteMap.has(idTaq)) {
        reporteMap.set(idTaq, {
          taquillaId: idTaq,
          nombreTaquilla: mapaNombres.get(idTaq) || "Taquilla Desconocida",
          totalesPorMoneda: [],
        });
      }

      reporteMap.get(idTaq)!.totalesPorMoneda.push({
        moneda: fila.moneda,
        totalMonto: Number(fila._sum.monto ?? 0),
        cantidadListas: fila._count.id,
      });
    }

    return Array.from(reporteMap.values());
  }
}
