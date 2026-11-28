import { Response } from "express";
import { CustomError } from "../../domain/errors/custom.error";

export abstract class BaseController {
  protected handleError = (error: unknown, res: Response) => {
    if (error instanceof CustomError)
      return res.status(error.statusCode).json({ error: error.message });

    console.error("Unhandled Error", error);
    return res.status(500).json({ error: "Internal server error" });
  };

  protected validateId = (
    id: unknown,
    nombreEntidad = "registro",
  ): [string | undefined, number | undefined] => {
    if (
      typeof id === "boolean" ||
      Array.isArray(id) ||
      id === undefined ||
      id === "" ||
      id === null
    ) {
      return [
        `El id del ${nombreEntidad} es obligatorio y debe ser un número válido`,
        undefined,
      ];
    }

    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return [
        `El id del ${nombreEntidad} debe ser un número entero positivo válido`,
        undefined,
      ];
    }

    return [undefined, numericId];
  };
}
