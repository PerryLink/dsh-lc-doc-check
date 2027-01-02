# dsh-lc-doc-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本機唯讀外掛
<!-- /automd:compat -->

## 簡介

`dsh-lc-doc-check` 是一款面向國際貿易單證員、外貿業務員與信用狀複核人員的 DeepSeek Harness（DSH）純本機唯讀核查外掛。外掛讀取 JSON 或 YAML 格式的信用狀單據台帳，依據隨包規則庫 `rules/lc-doc-check.yaml`（`LC-001`–`LC-008`）逐項核對單據種類與要求完備性、提交情況、交單日與最遲裝運日對照有效期、表頭信用狀號與受益人、三位大寫幣制代碼與單據唯一性，輸出精確到行與欄的複核差異清單。

![dsh-lc-doc-check 工具卡片截圖](docs/assets/dsh-lc-doc-check-tool-card-2026-12-13.png)

## 快速上手

1. 在 DSH 中安裝並啟用外掛：

```bash
dsh plugin --profile <name> add dsh-lc-doc-check
```

2. 在對話中使用隨包快速體驗範例（`samples/quickstart/input/LC-001-unsafe.json`）：

> 用自帶範例跑一次這項檢查，告訴我發現了幾條問題、分別是什麼級別。

3. 於本機倉庫目錄離線複現預期結果：

```bash
node samples/quickstart/run.mjs --json
```

預期摘要：`{"tool":"lc_doc_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":2}`（完整輸出見 `samples/quickstart/expected/result.json`）。

![快速上手執行截圖](docs/assets/quickstart.png)

## 核心能力

- **條款與提交齊備性核對（`LC-001`、`LC-002`）**：檢查單據種類（`docType`）、信用狀要求（`requirement`）及實際提交情況（`presented`）。
- **日期時序自洽校驗（`LC-003`、`LC-004`）**：核對交單日（`presentedAt`）與最遲裝運日（`latestShipment`）是否晚於有效期（`expiryAt`），行級優先、表頭兜底，同一天視為不晚於。
- **表頭要素與幣制代碼校驗（`LC-006`、`LC-007`）**：核對表頭 `lcNo` 與 `beneficiary` 聲明，並按 GB/T 12406—2022 核對三位大寫字母幣制代碼（`currency`）。
- **單據唯一性與可配置不符點口徑（`LC-008`、`LC-005`）**：檢出表內重複 `docType`（忽略空格），並支援透過 `values` 自訂本機構允許的不符點標記集合。
- **純離線零副作用**：不連網、不改寫原始檔案，缺欄或未配置口徑的規則明確記入 `skipped`。

## 工作原理

![dsh-lc-doc-check 工作流程圖](docs/assets/dsh-lc-doc-check-flow-v5-light.svg)

外掛註冊單一工具 `lc_doc_check`，從 `file` 或 `material` 載入 JSON/YAML 台帳，依 `rules/lc-doc-check.yaml` 或 `rulesFile` 逐條執行並輸出結構化 `issues` 與 `skipped`。規則分為通用審單原則衍生（`derived-from-principle`）與機構自訂口徑（`institutional-configuration`）兩類。

## 指令、工具與介面

| 工具名 | 作用 | 主要參數 |
| --- | --- | --- |
| `lc_doc_check` | 對信用狀單據台帳執行 `LC-001`–`LC-008` 形式與日期自洽核對 | `file`、`material`、`rulesFile`、`only` |

完整參數與規則表詳見 [docs/configuration.md](docs/configuration.md)。結果直接透過 DSH 工具卡片與結構化 JSON 展示。

## 配置

預設載入隨包 `rules/lc-doc-check.yaml` 開箱即用；如需追加或覆蓋本機構口徑（如為 `LC-005` 填入 `values`），可透過 `rulesFile` 傳入自訂本機 YAML 規則檔。詳見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **權限聲明**：僅讀取使用者指定的本機材料檔與可選規則檔（`writes: []`、`network: false`、`external: []`），零連網、零改寫。
- **規則與合規邊界**：僅提示形式與日期差異，不構成銀行正式審單結論、拒付通知或法律意見。
- **標準版權邊界**：不附帶受國際商會版權保護的 UCP600 原文，僅以公開審單原則實作形式核對；幣制代碼依 GB/T 12406—2022。
- **未配置規則預設跳過**：`LC-005` 出廠 `values` 為空而自動進入 `skipped`；缺少 `docType` 欄時 `LC-008` 亦進入 `skipped`。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **套件管理器**：`pnpm@11.28.5`
- **執行方式**：純本機離線，支援 Windows / macOS / Linux

## 擴充與進階

- **僅執行指定規則**：透過 `only`（如 `["LC-003", "LC-004"]`）聚焦關鍵裝運與交單期限。
- **自訂機構口徑**：複製 `rules/lc-doc-check.yaml`，配置 `LC-005` `values` 或調整 `LC-007` 正則後透過 `rulesFile` 載入。
- **跨外掛協同**：可與 `dsh-customs-doc-check`、`dsh-origin-rvc-check` 串接完成出運前全鏈路自檢。

## FAQ

**為什麼快速上手範例有 2 條規則被跳過（`skippedCount: 2`）？**
出廠預設 `LC-005` 未內建機構枚舉值，且範例未含全部可選欄位；外掛堅持缺數不臆斷，故明確記入 `skipped`。

**交單日期（`presentedAt`）與有效期（`expiryAt`）同一天會報錯嗎？**
不會。`LC-003` 將同一天視為不晚於有效期，並優先讀取行內 `expiryAt`，缺省時回退至表頭。

**能否直接解析掃描版 PDF 信用狀或 SWIFT MT700 電文？**
不能，需先整理為結構化 JSON 或 YAML 台帳再交由 `lc_doc_check` 核對。

## 生態與互操作

`dsh-lc-doc-check` 屬於 PerryLink DeepSeek Harness 外掛家族，遵循統一的 `cordis.patch.yml` 清單與唯讀檢查約定。完整家族目錄見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依序執行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 與 `check:lockfile`。詳見 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)、[CHANGELOG.md](CHANGELOG.md)、[SECURITY.md](SECURITY.md) 與 [Apache-2.0](LICENSE)。
