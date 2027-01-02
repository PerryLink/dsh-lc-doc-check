# dsh-lc-doc-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,860**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-lc-doc-check)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

## 简介

`dsh-lc-doc-check` 是一款面向国际贸易单证员、外贸业务员与信用证复核人员的 DeepSeek Harness（DSH）纯本地只读核查插件。插件读取 JSON 或 YAML 格式的信用证单据台账（含信用证表头与逐条条款行），依据随包规则库 `rules/lc-doc-check.yaml`（`LC-001`–`LC-008`）逐项核对单据种类与要求完备性、提交情况记录、交单日期与有效期先后、最迟装运日与有效期关系、表头信用证号与受益人声明、三位大写字母币制代码以及单据种类表内唯一性，输出精确到行与栏的复核差异清单。

![dsh-lc-doc-check 工具卡片截图](docs/assets/dsh-lc-doc-check-tool-card-2026-12-13.png)

## 快速上手

1. 在 DSH 中安装并启用插件：

```bash
dsh plugin --profile <name> add dsh-lc-doc-check
```

2. 在对话中使用随包快速体验样例（`samples/quickstart/input/LC-001-unsafe.json`）：

```text
用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。
```

3. 如需在本地仓库目录离线复现预期结果，可执行：

```bash
node samples/quickstart/run.mjs --json
```

预期返回摘要：`{"tool":"lc_doc_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":2}`（完整输出见 `samples/quickstart/expected/result.json`）。

![快速上手运行截图](docs/assets/quickstart.png)


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **条款与提交齐备性核对（`LC-001`、`LC-002`）**：逐条检查单据种类（`docType`）、信用证要求（`requirement`）及实际提交情况（`presented`）是否填写完整。
- **日期时序自洽校验（`LC-003`、`LC-004`）**：核对交单日期（`presentedAt`）与最迟装运日（`latestShipment`）是否晚于信用证有效期（`expiryAt`），支持行级优先、表头兜底，同一天视为不晚于。
- **表头要素与币制代码校验（`LC-006`、`LC-007`）**：检查表头是否声明信用证号（`lcNo`）与受益人（`beneficiary`），以及币制（`currency`）是否符合 GB/T 12406—2022 三位大写字母代码格式。
- **单据唯一性与可配置不符点口径（`LC-008`、`LC-005`）**：校验同一信用证单据表内单据种类（忽略空格）是否重复；并支持按本机构自定义不符点标记集合（`values`）开展 `LC-005` 核对。
- **纯离线零副作用**：不联网、不改写源文件、不外发商业单证数据，缺失可选字段或未配置机构口径的规则均归入 `skipped` 并在结果中透明报告。

## 工作原理

![dsh-lc-doc-check 工作流程图](docs/assets/dsh-lc-doc-check-flow-v5-light.svg)

插件注册单个工具 `lc_doc_check`。调用时从本地路径（`file`）或内联文本（`material`）加载 JSON/YAML 信用证单据台账，解析默认规则库 `rules/lc-doc-check.yaml`（或通过 `rulesFile` 指定的本地自定义规则文件），逐条执行启用的规则并输出结构化 `issues`（含行号、字段路径、级别与依据说明）与 `skipped` 清单。所有规则按来源分为通用审单原则派生（`derived-from-principle`，对应 UCP600 通用惯例及 GB/T 12406—2022）与机构自定义口径（`institutional-configuration`，如 `LC-005`）两类。

## 命令、工具与界面

| 工具名 | 作用 | 主要参数 |
|---|---|---|
| `lc_doc_check` | 对信用证单据台账执行 `LC-001`–`LC-008` 形式与日期自洽核对 | `file`、`material`、`rulesFile`、`only` |

参数说明、规则明细与台账字段 schema 详见 [docs/configuration.md](docs/configuration.md)。插件不新增独立面板或斜杠命令，结果通过 DSH 工具卡片与结构化 JSON 展示。

## 配置

插件默认使用随包规则库 `rules/lc-doc-check.yaml`，开箱即用；如需追加或覆盖本机构口径（例如为 `LC-005` 配置 `values` 允许的不符点标记集合），可通过 `rulesFile` 传入自定义 YAML 规则文件。完整的参数定义、全部 8 条规则清单、出处类型及覆盖示例见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **权限声明**：仅读取用户显式指定的本地材料文件与可选规则文件（`writes: []`、`network: false`、`external: []`），不发起网络请求，不调用外部服务，不修改磁盘文件。
- **规则与合规边界**：插件仅就台账记录中的缺漏、日期冲突、币制格式与重复项提供形式差异提示，不构成银行正式审单结论、拒付通知或法律意见；最终相符交单认定须由单证复核人员与开证行/议付行依据 UCP600 及信用证正本条款确认。
- **标准版权边界**：UCP600（国际商会第 600 号出版物）原文受国际商会版权保护，插件不附带标准原文，仅依据公开审单原则固化结构化形式核对逻辑；币制代码遵循 GB/T 12406—2022（替代 GB/T 12406—2008）。
- **未配置规则默认跳过**：`LC-005`（不符点标记取值）出厂 `values` 为空，未由机构配置前自动归入 `skipped`；单据表缺失 `docType` 列时 `LC-008` 同样进入 `skipped`。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包管理器**：`pnpm@11.28.5`
- **运行方式**：纯本地离线，支持 Windows / macOS / Linux

## 扩展与进阶

- **仅运行指定规则**：调用 `lc_doc_check` 时传入 `only`（规则编号数组，如 `["LC-003", "LC-004"]`），可快速复核关键装运与交单时限。
- **自定义机构口径**：复制 `rules/lc-doc-check.yaml`，为 `LC-005` 填入本行/本司允许的不符点标记集合 `values`，或调整 `LC-007` 的正则校验口径后通过 `rulesFile` 加载。
- **与同类单证插件协同**：可与 [dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)、[dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check) 串联，覆盖信用证单据、报关单证与原产地证明的全链路出运前自检。

## FAQ

**Q：为什么快速上手样例里有 2 条规则被跳过（`skippedCount: 2`）？**
A：出厂配置中 `LC-005`（不符点标记口径）默认未预设机构枚举值，且样例数据可能未包含全部可选字段；本插件坚持“缺数或未配置口径不臆断”，相关规则会显式归入 `skipped` 并说明原因。

**Q：交单日期（`presentedAt`）与信用证有效期（`expiryAt`）是同一天会报错吗？**
A：不会。`LC-003` 将同一天视为“不晚于有效期”，且优先读取单据行自带的 `expiryAt`，行内未填时再回退到表头 `expiryAt`。

**Q：插件可以直接读取扫描版 PDF 信用证或 SWIFT MT700 报文吗？**
A：不能直接解析 PDF 或原始 MT700 电文，需先整理为结构化 JSON 或 YAML 信用证单据台账后再交由 `lc_doc_check` 核对。

## 生态与互操作

`dsh-lc-doc-check` 属于 PerryLink DeepSeek Harness 插件家族（99 个 Apache-2.0 插件），遵循统一的 `cordis.patch.yml` 清单与只读检查工具约定，可与报关单证核对、原产地 RVC 核对等外贸合规模组配合使用。完整家族目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依次执行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 与 `check:lockfile`。问题排查见 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)，变更记录见 [CHANGELOG.md](CHANGELOG.md)，安全披露见 [SECURITY.md](SECURITY.md)。本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- /automd:footer -->
