# dsh-lc-doc-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,860** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-lc-doc-check); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-lc-doc-check` é um plugin local, offline e somente leitura para DeepSeek Harness (DSH) voltado a especialistas em documentação de comércio exterior, operadores de exportação e revisores de cartas de crédito (L/C). Ele lê um registro documental de L/C em JSON ou YAML (cabeçalho da L/C mais linhas por documento) e avalia as regras `LC-001` a `LC-008` em `rules/lc-doc-check.yaml` para verificar completude de tipo e requisitos documentais, status de apresentação, datas de apresentação e último embarque em relação ao vencimento, número de L/C e beneficiário no cabeçalho, códigos de moeda de três letras maiúsculas e unicidade de tipos documentais na tabela, retornando achados por linha e campo.

![dsh-lc-doc-check tool card screenshot](docs/assets/dsh-lc-doc-check-tool-card-2026-12-13.png)

## Início rápido

1. Instale e habilite o plugin no DSH:

```bash
dsh plugin --profile <name> add dsh-lc-doc-check
```

2. Execute o exemplo incluído (`samples/quickstart/input/LC-001-unsafe.json`) no chat:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. Para reproduzir a saída esperada offline a partir do diretório do repositório:

```bash
node samples/quickstart/run.mjs --json
```

Resumo esperado: `{"tool":"lc_doc_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":2}` (saída completa em `samples/quickstart/expected/result.json`).

![Quickstart screenshot](docs/assets/quickstart.png)

## Principais recursos

- **Completude de cláusulas e apresentação (`LC-001`, `LC-002`)**: Verifica se cada linha documental especifica `docType`, `requirement` e status `presented`.
- **Consistência de datas (`LC-003`, `LC-004`)**: Confirma que `presentedAt` e `latestShipment` não são posteriores a `expiryAt`, resolvendo `expiryAt` da linha antes de recorrer ao cabeçalho e tratando o mesmo dia corrido como no prazo.
- **Campos de cabeçalho e código de moeda (`LC-006`, `LC-007`)**: Verifica se `lcNo` e `beneficiary` constam no cabeçalho e se `currency` segue o formato de três letras maiúsculas da GB/T 12406—2022.
- **Unicidade documental e tags de divergência configuráveis (`LC-008`, `LC-005`)**: Detecta entradas `docType` duplicadas na tabela (ignorando espaços) e suporta listas permitidas institucionais (`values`) para `LC-005`.
- **Offline e sem efeitos colaterais**: Nunca acessa a rede, modifica arquivos fonte ou transmite documentos comerciais; regras sem campos opcionais ou listas institucionais são reportadas explicitamente em `skipped`.

## Como funciona

![dsh-lc-doc-check workflow diagram](docs/assets/dsh-lc-doc-check-flow-v5-light.svg)

O plugin registra uma única ferramenta, `lc_doc_check`. Ao ser invocada, carrega um registro documental de L/C em JSON ou YAML de um caminho local (`file`) ou string inline (`material`), analisa `rules/lc-doc-check.yaml` (ou um arquivo YAML local personalizado via `rulesFile`), avalia todas as regras ativas e retorna `issues` estruturados (com índice de linha, caminho de campo, severidade e base) ao lado de uma lista transparente `skipped`. As regras são classificadas como `derived-from-principle` (baseadas nos princípios gerais da UCP600 e GB/T 12406—2022) ou `institutional-configuration` (como `LC-005`).

## Comandos, ferramentas e UI

| Ferramenta | Finalidade | Parâmetros principais |
|---|---|---|
| `lc_doc_check` | Executar verificações formais e de consistência de datas `LC-001`–`LC-008` em um registro documental de L/C | `file`, `material`, `rulesFile`, `only` |

Consulte [docs/configuration.md](docs/configuration.md) para definições completas de parâmetros, tabelas de regras e esquemas de registro. O plugin não adiciona painéis de UI nem comandos slash personalizados; os resultados são exibidos via cartões de ferramenta padrão do DSH e JSON estruturado.

## Configuração

O plugin funciona imediatamente com `rules/lc-doc-check.yaml`. Para configurar listas permitidas institucionais (como tags de divergência permitidas na lista `values` de `LC-005`), passe um arquivo YAML de regras local personalizado via `rulesFile`. Detalhes completos de parâmetros, todas as 8 regras, tipos de procedência e exemplos de sobrescrita estão documentados em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Permissões**: Lê apenas arquivos locais de registro e regras opcionais especificados pelo usuário (`writes: []`, `network: false`, `external: []`). Não faz requisições de rede, não chama serviços externos e nunca modifica arquivos em disco.
- **Limite de conformidade**: Aponta apenas divergências formais, entradas ausentes, conflitos de data, erros de formato de moeda e duplicatas. Não emite pareceres formais de exame bancário, avisos de recusa ou opiniões jurídicas; a determinação final cabe aos examinadores e bancos emissores/negociadores conforme UCP600 e o texto original da L/C.
- **Limite de direitos autorais de normas**: O texto da UCP600 (Publicação ICC n.º 600) é protegido por direitos autorais da ICC e não é empacotado; o plugin codifica verificações formais derivadas de princípios públicos e valida moedas pela GB/T 12406—2022 (que substitui a GB/T 12406—2008).
- **Regras não configuradas omitidas por padrão**: `LC-005` vem com lista `values` vazia e entra em `skipped` até configuração institucional; `LC-008` também é omitida se a coluna `docType` estiver ausente.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gerenciador de pacotes**: `pnpm@11.7.0`
- **Runtime**: Execução local totalmente offline em Windows, macOS e Linux

## Extensões e uso avançado

- **Execuções direcionadas**: Passe um array de IDs de regra via `only` (por exemplo, `["LC-003", "LC-004"]`) para verificar rapidamente prazos de embarque e apresentação.
- **Personalização institucional**: Copie `rules/lc-doc-check.yaml`, preencha `values` para `LC-005` com as tags de divergência do seu banco ou empresa ou personalize o padrão de `LC-007`, e forneça o arquivo via `rulesFile`.
- **Fluxo comercial entre plugins**: Combine com [dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check) e [dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check) para verificações pré-embarque entre documentos L/C, trâmites aduaneiros e registros de RVC de origem.

## Perguntas frequentes

**P: Por que o exemplo de início rápido reporta `skippedCount: 2`?**
R: Por padrão, `LC-005` vem sem lista institucional de divergências permitidas e registros de exemplo podem omitir colunas opcionais. Em vez de adivinhar, o plugin reporta explicitamente regras não configuradas ou sem campo em `skipped`.

**P: `LC-003` sinaliza uma data de apresentação (`presentedAt`) no mesmo dia exato que `expiryAt`?**
R: Não. Apresentação no mesmo dia é tratada como no prazo ou antes do vencimento. A regra verifica primeiro `expiryAt` da linha e recorre a `expiryAt` do cabeçalho quando ausente.

**P: Este plugin analisa PDFs digitalizados de cartas de crédito ou mensagens SWIFT MT700 brutas diretamente?**
R: Não. Extraia ou estruture primeiro os termos do crédito e os documentos apresentados em um registro JSON ou YAML, e então passe para `lc_doc_check`.

## Ecossistema e interoperabilidade

`dsh-lc-doc-check` faz parte da família de plugins DeepSeek Harness de PerryLink (99 plugins Apache-2.0), compartilhando o manifesto padrão `cordis.patch.yml` e convenções somente leitura. Veja o catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`. Consulte [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) e [SECURITY.md](SECURITY.md) para mais detalhes. Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- automd:footer -->
