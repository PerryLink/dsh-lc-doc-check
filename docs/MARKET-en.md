# L/C Document Check (dsh-lc-doc-check)

**Row-by-row formal audit for letter-of-credit presentation ledgers: document completeness, shipment and presentation dates, header fields, currency codes, and duplicates** — an offline, read-only DeepSeek Harness plugin for trade documentation specialists.

## Why dsh-lc-doc-check

- **Eight structured rules (`LC-001`–`LC-008`)**: Verifies document type and requirement completeness (`LC-001`), presentation status (`LC-002`), presentation and latest-shipment dates against L/C expiry (`LC-003`, `LC-004`), configurable institutional discrepancy tags (`LC-005`), header L/C number and beneficiary (`LC-006`), GB/T 12406—2022 three-letter uppercase currency codes (`LC-007`), and intra-table document uniqueness (`LC-008`).
- **Transparent skipping**: Unconfigured institutional allowlists (`LC-005`) or missing optional fields are reported explicitly under `skipped` rather than passing silently.
- **Strictly offline & read-only**: Declares `network: false`, `writes: []`, and `external: []` so commercial trade documents stay strictly local.

## Ideal Use Cases

- Pre-presentation screening of JSON/YAML L/C checklists before submitting documents to negotiating or issuing banks.
- Institutional review workflows using custom discrepancy tag lists via `rulesFile`.

## Quick Try

```bash
dsh plugin --profile <name> add dsh-lc-doc-check
node samples/quickstart/run.mjs --json
```

Try this prompt right after install:

> Run this check with the bundled sample and tell me how many issues were found and their severity levels.

## Security & Scope

- Flags formal ledger discrepancies and date conflicts only; does not constitute a formal bank examination ruling, refusal notice, or legal opinion, and does not bundle copyrighted UCP600 text.
- Compatible with DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) and Node.js `^24.22.3 || >=26.13.1`. Licensed under `Apache-2.0`.
