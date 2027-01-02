# Screenshot Storyboard — dsh-lc-doc-check

## Shot 1: Tool Card Overview
- **Asset**: `docs/assets/dsh-lc-doc-check-tool-card-2026-12-13.png`
- **Focus**: DSH host tool card rendering `lc_doc_check` findings (`issues`, `skipped`, row/field locators, and severity badges).
- **Caption (ZH)**: 信用证交单核对卡片：逐行定位单据缺漏、日期冲突与币制格式差异。
- **Caption (EN)**: L/C presentation audit card pinpointing missing documents, date conflicts, and currency code issues row by row.

## Shot 2: Quickstart Sample Run
- **Asset**: `docs/assets/quickstart.png`
- **Focus**: Offline run on `samples/quickstart/input/LC-001-unsafe.json` yielding `issueCount: 1` (`warn: 1`) and `skippedCount: 2`.
- **Caption (ZH)**: 自带样例一键首跑，清晰区分告警问题与透明跳过的未配置规则。
- **Caption (EN)**: Zero-setup bundled sample run showing graded warnings alongside transparently skipped rules.

## Shot 3: Audit Workflow
- **Asset**: `docs/assets/dsh-lc-doc-check-flow-v5-light.svg`
- **Focus**: End-to-end flow from JSON/YAML L/C ledger parsing through `LC-001`–`LC-008` evaluation to structured `issues` and `skipped` output.
- **Caption (ZH)**: 信用证台账解析与 `LC-001`–`LC-008` 规则核对流程。
- **Caption (EN)**: L/C ledger parsing and `LC-001`–`LC-008` verification workflow.
