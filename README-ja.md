# dsh-lc-doc-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC 既定モード対応） · Node `^24.22.3 || >=26.13.1` · 完全オフライン・読み取り専用ローカルプラグイン
<!-- /automd:compat -->

## 概要

`dsh-lc-doc-check` は貿易実務・信用状（L/C）書類審査担当者向けの DeepSeek Harness（DSH）完全ローカル・読み取り専用検査プラグインです。JSON または YAML 形式の信用状書類台帳を読み込み、`rules/lc-doc-check.yaml`（`LC-001`–`LC-008`）に従って書類種別・要件の充足、呈示状況、呈示日・最終船積日と有効期限の前後関係、ヘッダー信用状番号・受益者、3 文字大文字通貨コード、および書類種別の一意性を行・列単位で点検します。

![dsh-lc-doc-check ツールカード](docs/assets/dsh-lc-doc-check-tool-card-2026-12-13.png)

## クイックスタート

1. DSH にプラグインをインストールして有効化します：

```bash
dsh plugin --profile <name> add dsh-lc-doc-check
```

2. 同梱サンプル（`samples/quickstart/input/LC-001-unsafe.json`）でチャットから試します：

> 同梱サンプルでこのチェックを実行し、検出された件数と各重要度を教えてください。

3. リポジトリディレクトリでオフライン再現する場合：

```bash
node samples/quickstart/run.mjs --json
```

期待サマリー：`{"tool":"lc_doc_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":2}`（詳細は `samples/quickstart/expected/result.json`）。

![クイックスタート](docs/assets/quickstart.png)

## 主な機能

- **条項・呈示状況の網羅性チェック（`LC-001`、`LC-002`）**：各行の `docType`、`requirement`、`presented` の記入漏れを点検します。
- **日付整合性チェック（`LC-003`、`LC-004`）**：`presentedAt` および `latestShipment` が `expiryAt` を超過していないか検証します（行優先・ヘッダー補完、同日は期限内扱い）。
- **ヘッダー項目・通貨コード検証（`LC-006`、`LC-007`）**：ヘッダーの `lcNo`・`beneficiary` および GB/T 12406—2022 準拠の 3 文字大文字通貨コード（`currency`）を検証します。
- **書類一意性とディスクレ定義（`LC-008`、`LC-005`）**：表内の重複 `docType`（空白無視）を検出し、`LC-005` で自社定義のディスクレタグ一覧（`values`）を設定できます。
- **完全オフライン・副作用ゼロ**：ネットワーク通信や元ファイル変更を行わず、未設定・欠損フィールドのルールは `skipped` に明示します。

## 仕組み

![dsh-lc-doc-check ワークフロー](docs/assets/dsh-lc-doc-check-flow-v5-light.svg)

単一ツール `lc_doc_check` を登録し、`file` または `material` から JSON/YAML 台帳を読み込んで `rules/lc-doc-check.yaml`（または `rulesFile`）で検査し、構造化された `issues` と `skipped` を返します。

## コマンド・ツール・UI

| ツール名 | 役割 | 主なパラメータ |
| --- | --- | --- |
| `lc_doc_check` | 信用状書類台帳に対して `LC-001`–`LC-008` の形式・日付整合性を検査 | `file`、`material`、`rulesFile`、`only` |

詳細は [docs/configuration.md](docs/configuration.md) を参照してください。結果は DSH の標準ツールカードと JSON で表示されます。

## 設定

同梱の `rules/lc-doc-check.yaml` でそのまま利用できます。自社基準（`LC-005` の `values` など）を適用する場合は `rulesFile` でローカル YAML ルールファイルを指定します。詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **権限宣言**：ユーザー指定のローカルファイルと任意ルールファイルのみを読み取り（`writes: []`、`network: false`、`external: []`）、通信・書き込みは一切行いません。
- **実務・法令境界**：形式上の差異・期限矛盾を提示するのみで、銀行の正式な書類審査判定・ディスクレ通知・法的助言ではありません。
- **著作権境界**：ICC 著作権保護下の UCP600 本文は同梱せず、公開原則に基づく形式検査のみを実装しています。通貨コードは GB/T 12406—2022 に準拠します。
- **未設定ルールの既定スキップ**：`LC-005` は `values` 未設定時に自動 `skipped`、`LC-008` は `docType` 列欠損時に `skipped` となります。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC 既定モード対応）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **パッケージマネージャ**：`pnpm@11.28.5`
- **実行環境**：完全オフライン（Windows / macOS / Linux）

## 拡張と高度な使い方

- **特定ルールのみ実行**：`only` にルール ID 配列（例：`["LC-003", "LC-004"]`）を渡して期限チェックだけを高速実行できます。
- **自社ルールのカスタマイズ**：`rules/lc-doc-check.yaml` を複製して `LC-005` の `values` や `LC-007` の正規表現を調整し、`rulesFile` で読み込みます。
- **関連プラグイン連携**：`dsh-customs-doc-check` や `dsh-origin-rvc-check` と組み合わせて船積前チェックを自動化できます。

## FAQ

**クイックスタートサンプルで `skippedCount: 2` になるのはなぜですか？**
`LC-005` の自社ディスクレ一覧が初期未設定であり、サンプルに一部任意項目がないためです。未実行ルールを合格扱いせず `skipped` に明示しています。

**呈示日（`presentedAt`）と有効期限（`expiryAt`）が同日の場合エラーになりますか？**
なりません。`LC-003` は同日を期限内とみなし、行の `expiryAt` を優先して欠損時にヘッダーへフォールバックします。

**スキャン PDF の信用状や SWIFT MT700 電文を直接読めますか？**
直接は読めません。先に構造化 JSON または YAML の台帳へ整理してから `lc_doc_check` に渡してください。

## エコシステムと相互運用

PerryLink の DeepSeek Harness プラグイン群（Apache-2.0）の一部であり、通関書類・原産地 RVC 検査プラグインと連携できます。一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` は `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained`、`check:lockfile` を実行します。詳細は [TROUBLESHOOTING.md](TROUBLESHOOTING.md)、[CHANGELOG.md](CHANGELOG.md)、[SECURITY.md](SECURITY.md)、[Apache-2.0](LICENSE) を参照してください。
