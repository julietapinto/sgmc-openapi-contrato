# SGMC — Contrato OpenAPI

Práctica de la Semana 6 del curso **Análisis de Sistemas II (037)** de la Universidad Mariano Gálvez de Guatemala.

El proyecto contiene el contrato OpenAPI 3.1 del Sistema de Gestión de Microcrédito **Crédito Vecino, S. A.**, desarrollado con TypeScript y esquemas Zod.

## Objetivo

Diseñar y validar los contratos de las operaciones:

- Registrar un pago.
- Consultar la cartera en riesgo.

Los esquemas Zod son la única fuente de verdad. Los archivos `openapi.yaml` y `openapi.json` se generan automáticamente y no deben editarse manualmente.

## Tecnologías utilizadas

- Node.js 20 o superior
- TypeScript
- Zod
- OpenAPI 3.1
- Prism
- Postman

## Estructura del proyecto

```text
sgmc-openapi-contrato/
├── pruebas/
│   ├── bruno/
│   └── postman/
├── starter/
│   ├── src/
│   │   ├── contratos/
│   │   │   ├── comunes.ts
│   │   │   ├── pagos.ts
│   │   │   └── cartera.ts
│   │   ├── generar.ts
│   │   ├── openapi.ts
│   │   └── validar.ts
│   ├── openapi.json
│   ├── openapi.yaml
│   ├── package.json
│   └── tsconfig.json
└── README.md
```

## Reglas implementadas

### Registro de pagos

- El dinero se representa como una cadena decimal de dos posiciones y una moneda.
- La fecha del pago es enviada por el cliente.
- Se utilizan medios de pago controlados mediante una enumeración.
- Se exige una clave de idempotencia para evitar registrar dos veces el mismo pago.
- La aplicación del pago respeta el siguiente orden:
  1. Gastos y comisiones.
  2. Interés moratorio.
  3. Interés corriente.
  4. Capital.
- La respuesta indica si el resultado corresponde a un pago nuevo o reproducido.
- Se informa el saldo de capital y la situación del crédito después del pago.

### Tramos de mora

Los tramos son una clasificación derivada de los días de atraso:

| Tramo | Días de atraso |
|---|---:|
| `ninguno` | 0 |
| `mora_1` | 1–30 |
| `mora_2` | 31–60 |
| `mora_3` | 61–90 |
| `vencido` | 91–120 |
| `incobrable` | Más de 120 |

### Cartera en riesgo

- La fecha de corte es obligatoria.
- Los créditos reestructurados se incluyen en el indicador.
- Se devuelve la cartera activa y el saldo en riesgo.
- El porcentaje se expresa entre `0` y `1`.
- Se informa cuánto fue dado por incobrable durante el período.
- La cartera se presenta agrupada por tramo de mora.

## Instalación

Entrar en la carpeta `starter`:

```bash
cd starter
```

Instalar las dependencias:

```bash
npm install
```

## Generar OpenAPI

```bash
npm run generar
```

Este comando genera:

```text
openapi.json
openapi.yaml
```

## Validar el contrato

```bash
npm run validar
```

Resultado esperado:

```text
OK · documento OpenAPI 3.1 válido.
```

## Comprobar TypeScript

```bash
npm run typecheck
```

Si el comando termina sin mostrar errores, el código cumple con el modo estricto de TypeScript.

## Ejecutar el servidor simulado

Desde la carpeta `starter`:

```bash
npx @stoplight/prism-cli mock openapi.yaml
```

Prism queda disponible en:

```text
http://127.0.0.1:4010
```

## Pruebas en Postman

1. Mantener Prism ejecutándose.
2. Abrir Postman.
3. Importar los dos archivos de `pruebas/postman`.
4. Seleccionar el environment `SGMC · Local (Prism)`.
5. Ejecutar las nueve peticiones de la colección.
6. Comprobar que todas las pruebas aparezcan en verde.

Resultado esperado:

```text
9 peticiones
21 pruebas aprobadas
```

Las pruebas incluyen respuestas:

- `200 OK`
- `201 Created`
- `400 Bad Request`
- `404 Not Found`
- `409 Conflict`
- `422 Unprocessable Content`
- `429 Too Many Requests`
- `500 Internal Server Error`

Los errores utilizan `application/problem+json` conforme a la RFC 9457.

## Endpoints documentados

### Registrar un pago

```http
POST /creditos/{creditoId}/pagos
```

### Consultar cartera en riesgo

```http
GET /cartera-riesgo?fechaCorte=AAAA-MM-DD
```

## Estado del proyecto

- [x] Siete TODO completados.
- [x] Contrato OpenAPI generado.
- [x] Documento OpenAPI 3.1 válido.
- [x] TypeScript sin errores.
- [x] Pruebas de Postman ejecutadas correctamente.

## Uso de inteligencia artificial

Se utilizó inteligencia artificial como apoyo para comprender el enunciado, revisar la sintaxis de TypeScript y Zod, y documentar las decisiones del contrato. Las reglas de negocio fueron verificadas con las secciones 6.2, 6.6, 6.7 y 6.8 del enunciado del Proyecto 1.
