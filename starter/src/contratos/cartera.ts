/**
 * cartera.ts — contrato del recurso Cartera en riesgo.
 * ***VERSIÓN DE TALLER***
 *
 * Caso de uso: ConsultarCarteraEnRiesgo
 * (puerto primario del Proyecto 1).
 *
 * Es una consulta GET, segura e idempotente por definición
 * del método HTTP, de acuerdo con la RFC 9110.
 */

import { z } from "zod";
import { Dinero, FechaISO } from "./comunes.ts";

/**
 * Agrupación de la cartera en riesgo según su tramo de mora.
 */
export const TramoCartera = z
  .object({
    tramo: z.enum(["mora_1", "mora_2", "mora_3", "vencido"]),

    creditos: z.int().min(0).meta({
      description: "Cantidad de créditos clasificados en el tramo",
      example: 3,
    }),

    saldoCapital: Dinero,
  })
  .meta({
    id: "TramoCartera",
    description: "Resumen de créditos y saldo de capital por tramo de mora",
  });

/**
 * La fecha de corte es obligatoria y debe enviarla el cliente.
 * No se utiliza la fecha actual del servidor para que las consultas
 * sean reproducibles y auditables.
 */
export const CarteraEnRiesgoQuery = z
  .object({
    fechaCorte: FechaISO,

    incluirReestructurados: z.boolean().default(true).meta({
      description:
        "Indica si deben incluirse los créditos reestructurados en el indicador",
      example: true,
    }),
  })
  .meta({
    id: "CarteraEnRiesgoQuery",
    description:
      "Parámetros para consultar la cartera en riesgo en una fecha determinada",
  });

/**
 * El porcentaje nunca se devuelve solo.
 * También se informa cuánto fue dado por incobrable durante el período,
 * para evitar una mejora artificial del indicador.
 */
export const CarteraEnRiesgoResponse = z
  .object({
    fechaCorte: FechaISO,

    carteraActiva: Dinero,

    saldoEnRiesgo: Dinero,

    porcentajeEnRiesgo: z.number().min(0).max(1).meta({
      description:
        "Proporción entre el saldo en riesgo y la cartera activa; 0.07 representa 7 %",
      example: 0.07,
    }),

    dadoPorIncobrableEnElPeriodo: Dinero,

    porTramo: z.array(TramoCartera),
  })
  .meta({
    id: "CarteraEnRiesgoResponse",
    description:
      "Indicador de cartera en riesgo acompañado de las bajas por incobrabilidad",
  });