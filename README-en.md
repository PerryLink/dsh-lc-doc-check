# dsh-lc-doc-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Offline local read-only plugin
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **5,860** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-lc-doc-check); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-lc-doc-check` is an offline, local read-only DeepSeek Harness (DSH) plugin for international trade documentation specialists, export operators, and letter-of-credit (L/C) reviewers. It reads a JSON or YAML letter-of-credit document ledger (L/C header plus per-document rows) and evaluates rules `LC-001` through `LC-008` in `rules/lc-doc-check.yaml` to verify document type and requirement completeness, presentation status, presentation and latest-shipment dates against L/C expiry, header L/C number and beneficiary declarations, three-letter uppercase currency codes, and intra-table document type uniqueness, outputting row- and field-level review findings.

![dsh-lc-doc-check tool card screenshot](docs/assets/dsh-lc-doc-check-tool-card-2026-12-13.png)

## Quick Start

1. Install and enable the plugin in DSH:

```bash
dsh plugin --profile <name> add dsh-lc-doc-check
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/LC-001-unsafe.json`)*


2. Run the bundled quickstart sample (`samples/quickstart/input/LC-001-unsafe.json`) in chat:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. To reproduce the expected output offline from the repository directory:

```bash
node samples/quickstart/run.mjs --json
```

Expected summary: `{"tool":"lc_doc_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":2}` (full output in `samples/quickstart/expected/result.json`).

![Quickstart screenshot](docs/assets/quickstart.png)

## Core Capabilities

- **Clause & presentation completeness (`LC-001`, `LC-002`)**: Verifies that every document row specifies `docType`, `requirement`, and `presented` status.
- **Date consistency checks (`LC-003`, `LC-004`)**: Confirms that `presentedAt` and `latestShipment` are not later than `expiryAt`, resolving row-level `expiryAt` before falling back to the header and treating the same calendar day as on time.
- **Header fields & currency code validation (`LC-006`, `LC-007`)**: Checks that `lcNo` and `beneficiary` are declared in the header and that `currency` conforms to the GB/T 12406—2022 three-letter uppercase code format.
- **Document uniqueness & configurable discrepancy tags (`LC-008`, `LC-005`)**: Detects duplicate `docType` entries within a table (ignoring whitespace) and supports institution-defined discrepancy tag allowlists (`values`) for `LC-005`.
- **Offline & zero side effects**: Never accesses the network, modifies source files, or transmits trade documents; rules lacking optional fields or institutional allowlists are explicitly reported under `skipped`.

## How It Works

![dsh-lc-doc-check workflow diagram](docs/assets/dsh-lc-doc-check-flow-v5-light.svg)

The plugin registers a single tool, `lc_doc_check`. On invocation, it loads a JSON or YAML L/C document ledger from a local path (`file`) or inline payload (`material`), parses `rules/lc-doc-check.yaml` (or a custom local YAML file passed via `rulesFile`), evaluates all active rules, and returns structured `issues` (with row index, field path, severity, and basis) alongside a transparent `skipped` list. Rules are categorized as either `derived-from-principle` (based on UCP600 general principles and GB/T 12406—2022) or `institutional-configuration` (such as `LC-005`).

## Commands, Tools & UI

| Tool | Purpose | Key Parameters |
|---|---|---|
| `lc_doc_check` | Run `LC-001`–`LC-008` formal and date-consistency checks on an L/C document ledger | `file`, `material`, `rulesFile`, `only` |

See [docs/configuration.md](docs/configuration.md) for full parameter definitions, rule tables, and ledger schemas. The plugin does not add custom UI panels or slash commands; results render through standard DSH tool cards and structured JSON.

## Configuration

The plugin works out of the box with `rules/lc-doc-check.yaml`. To configure institutional allowlists (such as permitted discrepancy tags in `LC-005`'s `values` list), pass a custom local YAML rule file via `rulesFile`. Complete parameter details, all 8 rules, provenance types, and override examples are documented in [docs/configuration.md](docs/configuration.md).

## Security Boundaries, Permissions & Known Limitations

- **Permissions**: Reads only user-specified local ledger files and optional rule files (`writes: []`, `network: false`, `external: []`). Makes no network requests, invokes no external services, and never modifies files on disk.
- **Compliance boundary**: Surfaces formal discrepancies, missing entries, date conflicts, currency format issues, and duplicates only. It does not issue formal bank examination rulings, refusal notices, or legal opinions; final complying-presentation determination rests with document examiners and issuing/negotiating banks under UCP600 and the original L/C text.
- **Standard copyright boundary**: UCP600 (ICC Publication No. 600) text is copyrighted by the ICC and is not bundled; the plugin encodes structured formal checks derived from public examination principles, and validates currency codes against GB/T 12406—2022 (which supersedes GB/T 12406—2008).
- **Unconfigured rules skipped by default**: `LC-005` ships with an empty `values` list and is placed in `skipped` until configured by the institution; `LC-008` is likewise skipped if the `docType` column is absent.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Package Manager**: `pnpm@11.28.5`
- **Runtime**: Fully offline local execution on Windows, macOS, and Linux

## Extensions & Advanced Usage

- **Targeted rule runs**: Pass an array of rule IDs via `only` (for example, `["LC-003", "LC-004"]`) to quickly verify shipment and presentation deadlines.
- **Institutional rule customization**: Copy `rules/lc-doc-check.yaml`, populate `values` for `LC-005` with your bank or company's discrepancy tags or customize `LC-007`'s pattern, and supply the file through `rulesFile`.
- **Cross-plugin trade workflow**: Pair with [dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check) and [dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check) for pre-shipment checks across L/C documents, customs paperwork, and origin RVC records.

## FAQ

**Q: Why does the quickstart sample report `skippedCount: 2`?**
A: By default, `LC-005` ships without an institutional discrepancy allowlist, and sample records may omit optional columns. Rather than guessing, the plugin explicitly reports unconfigured or missing-field rules under `skipped`.

**Q: Does `LC-003` flag a presentation date (`presentedAt`) that falls on the exact same day as `expiryAt`?**
A: No. Same-day presentation is treated as on or before expiry. The rule checks the row-level `expiryAt` first and falls back to the header `expiryAt` when absent.

**Q: Can this plugin parse scanned PDF letters of credit or raw SWIFT MT700 messages directly?**
A: No. Extract or structure the credit terms and presented documents into a JSON or YAML ledger first, then pass it to `lc_doc_check`.

## Ecosystem & Interoperability

`dsh-lc-doc-check` is part of the PerryLink DeepSeek Harness plugin family (99 Apache-2.0 plugins), sharing the standard `cordis.patch.yml` manifest and read-only checker conventions. See the full catalog in [docs/family.md](docs/family.md).

## Development & License

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` runs `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, and `check:lockfile`. See [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md), and [SECURITY.md](SECURITY.md) for more details. Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- automd:footer -->
