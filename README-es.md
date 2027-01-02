# dsh-lc-doc-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Complemento local de solo lectura sin conexión
<!-- /automd:compat -->

## Descripción general

`dsh-lc-doc-check` es un complemento local de solo lectura y sin conexión para DeepSeek Harness (DSH), diseñado para especialistas en documentación de comercio exterior y revisores de cartas de crédito (L/C). Lee un registro JSON o YAML de documentos de L/C y evalúa las reglas `LC-001`–`LC-008` de `rules/lc-doc-check.yaml` para comprobar integridad documental, estado de presentación, fechas de presentación y embarque frente al vencimiento, campos de cabecera, códigos de divisa de tres letras y unicidad del tipo de documento.

![Tarjeta de herramienta dsh-lc-doc-check](docs/assets/dsh-lc-doc-check-tool-card-2026-12-13.png)

## Inicio rápido

1. Instala y activa el complemento en DSH:

```bash
dsh plugin --profile <name> add dsh-lc-doc-check
```

2. Prueba el ejemplo incluido (`samples/quickstart/input/LC-001-unsafe.json`) en el chat:

> Ejecuta esta comprobación con el ejemplo incluido y dime cuántos problemas se detectaron y de qué nivel es cada uno.

3. Para reproducir el resultado esperado sin conexión en el repositorio local:

```bash
node samples/quickstart/run.mjs --json
```

Resumen esperado: `{"tool":"lc_doc_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":2}` (salida completa en `samples/quickstart/expected/result.json`).

![Captura de inicio rápido](docs/assets/quickstart.png)

## Capacidades principales

- **Integridad de cláusulas y presentación (`LC-001`, `LC-002`)**: verifica que cada fila incluya `docType`, `requirement` y `presented`.
- **Coherencia de fechas (`LC-003`, `LC-004`)**: comprueba que `presentedAt` y `latestShipment` no superen `expiryAt` (prioridad a nivel de fila, respaldo en cabecera, mismo día permitido).
- **Cabecera y código de divisa (`LC-006`, `LC-007`)**: verifica `lcNo` y `beneficiary` en cabecera y el código de divisa de tres letras mayúsculas según GB/T 12406—2022 (`currency`).
- **Unicidad documental y etiquetas de discrepancia (`LC-008`, `LC-005`)**: detecta `docType` duplicados (ignorando espacios) y admite listas institucionales `values` en `LC-005`.
- **Sin conexión y sin efectos secundarios**: sin red ni modificaciones de archivo; las reglas sin configuración o sin columnas opcionales se reportan transparentemente en `skipped`.

## Cómo funciona

![Flujo de trabajo dsh-lc-doc-check](docs/assets/dsh-lc-doc-check-flow-v5-light.svg)

Registra una única herramienta `lc_doc_check` que carga el registro JSON/YAML desde `file` o `material`, evalúa `rules/lc-doc-check.yaml` (o `rulesFile`) y devuelve `issues` y `skipped` estructurados.

## Comandos, herramientas e interfaz

| Herramienta | Propósito | Parámetros principales |
| --- | --- | --- |
| `lc_doc_check` | Ejecuta las comprobaciones formales y de fechas `LC-001`–`LC-008` sobre un registro L/C | `file`, `material`, `rulesFile`, `only` |

Consulta todos los parámetros y reglas en [docs/configuration.md](docs/configuration.md). Los resultados se muestran mediante la tarjeta estándar de DSH y JSON estructurado.

## Configuración

Funciona directamente con `rules/lc-doc-check.yaml`. Para definir criterios institucionales (como la lista `values` de `LC-005`), pasa un archivo YAML local personalizado mediante `rulesFile`. Ver [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Permisos**: solo lee archivos locales especificados por el usuario (`writes: []`, `network: false`, `external: []`), sin tráfico saliente ni escritura en disco.
- **Límite de cumplimiento**: señala discrepancias formales y conflictos de fechas únicamente; no sustituye el examen bancario formal, el aviso de rechazo ni el asesoramiento legal.
- **Derechos de autor de normas**: no incluye el texto protegido de UCP600 de la CCI; valida divisas conforme a GB/T 12406—2022.
- **Omitido por defecto si no se configura**: `LC-005` llega con `values` vacío y pasa a `skipped`; `LC-008` también se omite si falta `docType`.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (modo PTC predeterminado de `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gestor de paquetes**: `pnpm@11.28.5`
- **Ejecución**: local sin conexión en Windows, macOS y Linux

## Extensiones y uso avanzado

- **Ejecución selectiva**: pasa `only` (p. ej., `["LC-003", "LC-004"]`) para revisar únicamente plazos de embarque y presentación.
- **Personalización institucional**: copia `rules/lc-doc-check.yaml`, configura `LC-005` `values` o `LC-007` y cárgalo con `rulesFile`.
- **Flujo combinado**: combina con `dsh-customs-doc-check` y `dsh-origin-rvc-check` para controles previos al embarque.

## Preguntas frecuentes

**¿Por qué el ejemplo informa `skippedCount: 2`?**
Porque `LC-005` no trae lista institucional predefinida y el ejemplo omite algunos campos opcionales; en lugar de suponer, el complemento los declara explícitamente en `skipped`.

**¿Marca error si `presentedAt` coincide con el mismo día que `expiryAt`?**
No. Presentar el mismo día se considera dentro de plazo; se revisa primero el `expiryAt` de la fila y luego el de cabecera.

**¿Puede leer directamente PDF escaneados o mensajes SWIFT MT700?**
No. Primero estructura los datos en un registro JSON o YAML y pásalo a `lc_doc_check`.

## Ecosistema e interoperabilidad

Forma parte de la familia de complementos DeepSeek Harness de PerryLink (Apache-2.0). Catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`. Consulta [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md), [SECURITY.md](SECURITY.md) y [Apache-2.0](LICENSE).
