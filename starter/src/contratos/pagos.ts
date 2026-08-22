/**
 * pagos.ts — contrato del recurso Pago.   ***VERSIÓN DE TALLER***
 *
 * Caso de uso: RegistrarPago (puerto primario del Proyecto 1).
 * Es el endpoint más delicado del Sistema: mueve dinero, se puede reintentar,
 * y su resultado depende de la prelación de la sección 6.6 del enunciado del P1.
 *
 * El archivo COMPILA y GENERA tal como está, pero el contrato está incompleto.
 * Complete los cinco TODO. Después de cada uno ejecute:
 *     npm run generar && npm run validar
 * y observe cómo cambia openapi.yaml.
 */

import { z } from "zod";
import {
  CreditoId,
  Dinero,
  FechaISO,
  InstanteISO,
  MontoDecimal,
} from "./comunes.ts";

/* ------------------------------------------------------------------ */
/* Petición                                                            */
/* ------------------------------------------------------------------ */

/**
 * Los medios de pago se representan mediante una enumeración cerrada.
 * Esto evita recibir valores desconocidos, errores ortográficos o canales
 * que el Sistema no sabe procesar.
 */
export const MedioDePago = z
  .enum(["efectivo", "transferencia", "agente_bancario"])
  .meta({
    id: "MedioDePago",
    description: "Canal por el que se recibió el pago",
  });

/**
 * La fecha del pago es enviada por el cliente.
 * Esto permite registrar un pago recibido en campo y sincronizado después,
 * además de mantener las pruebas y auditorías reproducibles.
 */
export const RegistrarPagoRequest = z
  .object({
    monto: Dinero,
    fechaPago: FechaISO,
    medio: MedioDePago,
    referencia: z
      .string()
      .max(40)
      .optional()
      .meta({
        description:
          "Referencia opcional del comprobante o de la transacción",
        example: "DEP-458921",
      }),
  })
  .meta({
    id: "RegistrarPagoRequest",
    description: "Datos necesarios para registrar un pago",
  });

/* ------------------------------------------------------------------ */
/* Respuesta                                                           */
/* ------------------------------------------------------------------ */

/**
 * El pago se distribuye siguiendo el orden de prelación establecido
 * en la sección 6.6:
 *
 * 1. Gastos y comisiones.
 * 2. Interés moratorio.
 * 3. Interés corriente.
 * 4. Capital.
 */
export const AplicacionDelPago = z
  .object({
    gastos: MontoDecimal.meta({ example: "0.00" }),
    interesMoratorio: MontoDecimal.meta({ example: "7.26" }),
    interesCorriente: MontoDecimal.meta({ example: "278.86" }),
    capital: MontoDecimal.meta({ example: "725.76" }),
    excedente: MontoDecimal.meta({ example: "0.00" }),
  })
  .meta({
    id: "AplicacionDelPago",
    description:
      "Desglose del pago en el orden de prelación: gastos → moratorio → corriente → capital.",
  });

export const EstadoCredito = z
  .enum([
    "vigente",
    "en_mora",
    "cancelado",
    "reestructurado",
    "incobrable",
  ])
  .meta({
    id: "EstadoCredito",
  });

/**
 * El tramo de mora no es un estado del crédito.
 * Es una clasificación derivada de los días de atraso:
 *
 * ninguno: 0 días.
 * mora_1: 1 a 30 días.
 * mora_2: 31 a 60 días.
 * mora_3: 61 a 90 días.
 * vencido: 91 a 120 días.
 */
export const TramoMora = z
  .enum(["ninguno", "mora_1", "mora_2", "mora_3", "vencido"])
  .meta({
    id: "TramoMora",
    description: "Clasificación derivada de los días de atraso",
  });

/**
 * Respuesta completa después de registrar o reproducir un pago.
 * El campo reproducido permite identificar si el pago fue procesado
 * por primera vez o si se devolvió el resultado de un intento anterior.
 */
export const PagoRegistrado = z
  .object({
    pagoId: z.string().meta({
      example: "PG-2026-000731",
    }),

    creditoId: CreditoId,

    recibidoEn: InstanteISO,

    montoRecibido: Dinero,

    aplicacion: AplicacionDelPago,

    saldoCapitalDespues: Dinero,

    estadoCredito: EstadoCredito,

    tramoMora: TramoMora,

    diasAtraso: z.int().min(0).meta({
      description: "Días de atraso vigentes después de aplicar el pago",
      example: 15,
    }),

    reproducido: z.boolean().meta({
      description:
        "Indica si se reprodujo el resultado de un pago registrado anteriormente con la misma clave de idempotencia",
      example: false,
    }),
  })
  .meta({
    id: "PagoRegistrado",
    description:
      "Resultado del registro de un pago y situación posterior del crédito",
  });