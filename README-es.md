# dsh-lc-doc-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Complemento local sin conexión de solo lectura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,860** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-lc-doc-check); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-lc-doc-check` es un complemento local, sin conexión y de solo lectura para DeepSeek Harness (DSH) dirigido a especialistas en documentación de comercio internacional, operadores de exportación y revisores de cartas de crédito (L/C). Lee un registro de documentos de carta de crédito en JSON o YAML (encabezado de la L/C más filas por documento) y evalúa las reglas `LC-001` a `LC-008` de `rules/lc-doc-check.yaml` para verificar integridad de tipo y requisitos del documento, estado de presentación, fechas de presentación y último embarque frente al vencimiento, número de L/C y beneficiario en el encabezado, códigos de moneda de tres letras en mayúsculas y unicidad de tipos documentales en la tabla, emitiendo hallazgos por fila y campo.

![dsh-lc-doc-check tool card screenshot](docs/assets/dsh-lc-doc-check-tool-card-2026-12-13.png)

## Inicio rápido

1. Instala y habilita el complemento en DSH:

```bash
dsh plugin --profile <name> add dsh-lc-doc-check
```

2. Ejecuta el ejemplo incluido (`samples/quickstart/input/LC-001-unsafe.json`) en el chat:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. Para reproducir la salida esperada sin conexión desde el directorio del repositorio:

```bash
node samples/quickstart/run.mjs --json
```

Resumen esperado: `{"tool":"lc_doc_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":2}` (salida completa en `samples/quickstart/expected/result.json`).

![Quickstart screenshot](docs/assets/quickstart.png)

## Capacidades principales

- **Integridad de cláusulas y presentación (`LC-001`, `LC-002`)**: Verifica que cada fila documental especifique `docType`, `requirement` y estado `presented`.
- **Coherencia de fechas (`LC-003`, `LC-004`)**: Confirma que `presentedAt` y `latestShipment` no sean posteriores a `expiryAt`, priorizando `expiryAt` de la fila antes de recurrir al encabezado y considerando puntual el mismo día calendario.
- **Campos de encabezado y código de moneda (`LC-006`, `LC-007`)**: Comprueba que `lcNo` y `beneficiary` estén declarados en el encabezado y que `currency` cumpla el formato de tres letras mayúsculas de GB/T 12406—2022.
- **Unicidad documental y etiquetas de discrepancia configurables (`LC-008`, `LC-005`)**: Detecta entradas `docType` duplicadas en la tabla (ignorando espacios) y admite listas permitidas institucionales (`values`) para `LC-005`.
- **Sin conexión y sin efectos secundarios**: Nunca accede a la red, no modifica archivos fuente ni transmite documentos comerciales; las reglas sin campos opcionales o listas institucionales se informan explícitamente en `skipped`.

## Cómo funciona

![dsh-lc-doc-check workflow diagram](docs/assets/dsh-lc-doc-check-flow-v5-light.svg)

El complemento registra una única herramienta, `lc_doc_check`. Al invocarse, carga un registro de documentos L/C en JSON o YAML desde una ruta local (`file`) o cadena en línea (`material`), analiza `rules/lc-doc-check.yaml` (o un archivo YAML local personalizado mediante `rulesFile`), evalúa todas las reglas activas y devuelve `issues` estructurados (con índice de fila, ruta de campo, severidad y base) junto con una lista transparente `skipped`. Las reglas se clasifican como `derived-from-principle` (basadas en principios generales de UCP600 y GB/T 12406—2022) o `institutional-configuration` (como `LC-005`).

## Comandos, herramientas e interfaz

| Herramienta | Propósito | Parámetros clave |
|---|---|---|
| `lc_doc_check` | Ejecutar comprobaciones formales y de coherencia de fechas `LC-001`–`LC-008` sobre un registro documental L/C | `file`, `material`, `rulesFile`, `only` |

Consulta [docs/configuration.md](docs/configuration.md) para las definiciones completas de parámetros, tablas de reglas y esquemas de registro. El complemento no añade paneles de UI ni comandos de barra personalizados; los resultados se muestran mediante tarjetas de herramienta estándar de DSH y JSON estructurado.

## Configuración

El complemento funciona de fábrica con `rules/lc-doc-check.yaml`. Para configurar listas permitidas institucionales (como etiquetas de discrepancia permitidas en la lista `values` de `LC-005`), pasa un archivo YAML de reglas local personalizado mediante `rulesFile`. Los detalles completos de parámetros, las 8 reglas, los tipos de procedencia y los ejemplos de sobrescritura están en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos**: Lee únicamente archivos locales de registro y reglas opcionales indicados por el usuario (`writes: []`, `network: false`, `external: []`). No realiza solicitudes de red, no invoca servicios externos y nunca modifica archivos en disco.
- **Límite de cumplimiento**: Solo señala discrepancias formales, entradas faltantes, conflictos de fechas, errores de formato de moneda y duplicados. No emite dictámenes formales de examen bancario, avisos de rechazo ni opiniones legales; la determinación final de presentación conforme recae en los examinadores y bancos emisores/negociadores según UCP600 y el texto original de la L/C.
- **Límite de derechos de autor de normas**: El texto de UCP600 (Publicación ICC n.º 600) está protegido por derechos de autor de la ICC y no se incluye; el complemento codifica comprobaciones formales derivadas de principios públicos de examen y valida códigos de moneda según GB/T 12406—2022 (que sustituye a GB/T 12406—2008).
- **Reglas no configuradas omitidas por defecto**: `LC-005` viene con una lista `values` vacía y se coloca en `skipped` hasta que la institución la configure; `LC-008` también se omite si falta la columna `docType`.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gestor de paquetes**: `pnpm@11.7.0`
- **Entorno de ejecución**: Ejecución local completamente sin conexión en Windows, macOS y Linux

## Extensiones y uso avanzado

- **Ejecuciones de reglas dirigidas**: Pasa un arreglo de IDs de regla mediante `only` (por ejemplo, `["LC-003", "LC-004"]`) para verificar rápidamente plazos de embarque y presentación.
- **Personalización institucional de reglas**: Copia `rules/lc-doc-check.yaml`, rellena `values` para `LC-005` con las etiquetas de discrepancia de tu banco o empresa o personaliza el patrón de `LC-007`, y suministra el archivo mediante `rulesFile`.
- **Flujo comercial entre complementos**: Combina con [dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check) y [dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check) para verificaciones previas al embarque entre documentos L/C, trámites aduaneros y registros de RVC de origen.

## Preguntas frecuentes

**P: ¿Por qué el ejemplo de inicio rápido informa `skippedCount: 2`?**
R: Por defecto, `LC-005` viene sin una lista institucional de discrepancias permitidas y los registros de ejemplo pueden omitir columnas opcionales. En lugar de adivinar, el complemento informa explícitamente las reglas no configuradas o sin campo en `skipped`.

**P: ¿`LC-003` marca una fecha de presentación (`presentedAt`) que cae exactamente el mismo día que `expiryAt`?**
R: No. La presentación el mismo día se considera en fecha o antes del vencimiento. La regla comprueba primero `expiryAt` de la fila y recurre a `expiryAt` del encabezado cuando falta.

**P: ¿Puede este complemento analizar PDF escaneados de cartas de crédito o mensajes SWIFT MT700 sin procesar directamente?**
R: No. Extrae o estructura primero los términos del crédito y los documentos presentados en un registro JSON o YAML, y luego pásalo a `lc_doc_check`.

## Ecosistema e interoperabilidad

`dsh-lc-doc-check` forma parte de la familia de complementos DeepSeek Harness de PerryLink (99 complementos Apache-2.0) y comparte el manifiesto estándar `cordis.patch.yml` y las convenciones de verificadores de solo lectura. Consulta el catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`. Consulta [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) y [SECURITY.md](SECURITY.md) para más detalles. Licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- automd:footer -->
