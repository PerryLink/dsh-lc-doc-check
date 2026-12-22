# dsh-lc-doc-check 配置与规则参考

本文档列出 `dsh-lc-doc-check` 的全部插件配置键、8 条规则（`LC-001`–`LC-008`）、工具参数、规则级参数与依据标准。

## 插件配置键

全部可调参数定义在 `src/config.ts` 的 Schemastery `Config` 中，可在 `cordis.yml` / profile patch 中覆盖。

| 键 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `rulesFile` | `string` | `rules/lc-doc-check.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 停用的规则 ID 列表；停用条目会逐条记录在 `skipped` 中 |
| `onlyRules` | `string[]` | `[]` | 仅执行指定的规则 ID；留空表示执行全部规则 |
| `skipNotes` | `string` | `""` | 附加到每条 `skipped` 说明后的备注 |
| `timeoutMs` | `number` | `120000` | 工具协作式超时预算（毫秒） |

## 规则清单（`rules/lc-doc-check.yaml`）

| 规则 | 核对内容 | 严重级 | 依据类别 |
|---|---|---|---|
| `LC-001` | 每条条款写明单据种类（`docType`）与信用证要求（`requirement`） | `warn` | `derived-from-principle` |
| `LC-002` | 每条条款记录提交情况（`presented`） | `warn` | `derived-from-principle` |
| `LC-003` | 交单日期（`presentedAt`）不晚于有效期（`expiryAt`） | `warn` | `derived-from-principle` |
| `LC-004` | 最迟装运日（`latestShipment`）不晚于有效期（`expiryAt`） | `warn` | `derived-from-principle` |
| `LC-005` | 不符点标记（`discrepancy`）取自配置口径（出厂为空，默认进 `skipped`） | `info` | `institutional-configuration` |
| `LC-006` | 表头声明信用证号（`lcNo`）与受益人（`beneficiary`） | `warn` | `derived-from-principle` |
| `LC-007` | 币制（`currency`）为三位大写字母代码（如 `USD`） | `warn` | `derived-from-principle` |
| `LC-008` | 单据种类在表内唯一（忽略空格；缺列时进 `skipped`） | `warn` | `derived-from-principle` |

## 工具参数与规则级参数

- **工具名**：`lc_doc_check`，支持 `file`（JSON/YAML 绝对路径）、`material`（内联文本）、`rulesFile`（覆盖规则路径）与 `only`（指定规则 ID）。
- **规则级参数**：`LC-003`/`LC-004` 的 `field` / `notAfterField`（先查行、再查表头 `expiryAt`）；`LC-005` 的 `values`（如 `[无不符点, 有不符点, 已接受, 已拒付]`）；`LC-007` 的 `pattern`（默认三位大写字母）。

## 依据标准与边界

- **引用标准**：《跟单信用证统一惯例》（UCP600，本次未取得条文；`LC-001`–`LC-006`、`LC-008`）与《表示货币的代码》（GB/T 12406—2022，代替 GB/T 12406—2008；`LC-007`）。
- **边界**：不解读信用证条款，不做「信用证要求」与「提交情况」的实质比对，不核对装运日后交单天数，不判定银行付款义务。
