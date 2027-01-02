# dsh-lc-doc-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC do `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local somente leitura e offline
<!-- /automd:compat -->

## Visão geral

`dsh-lc-doc-check` é um plugin local, offline e somente leitura para DeepSeek Harness (DSH), voltado a especialistas em documentação de comércio exterior e conferência de cartas de crédito (L/C). Ele lê um registro JSON ou YAML de documentos de L/C e aplica as regras `LC-001`–`LC-008` de `rules/lc-doc-check.yaml` para validar completude documental, status de apresentação, datas de apresentação e embarque frente ao vencimento, cabeçalho, códigos de moeda de três letras e unicidade de `docType`.

![Cartão de ferramenta dsh-lc-doc-check](docs/assets/dsh-lc-doc-check-tool-card-2026-12-13.png)

## Início rápido

1. Instale e ative o plugin no DSH:

```bash
dsh plugin --profile <name> add dsh-lc-doc-check
```

2. Execute a amostra incluída (`samples/quickstart/input/LC-001-unsafe.json`) no chat:

> Execute esta verificação com a amostra incluída e informe quantos problemas foram encontrados e seus níveis.

3. Para reproduzir o resultado esperado offline localmente:

```bash
node samples/quickstart/run.mjs --json
```

Resumo esperado: `{"tool":"lc_doc_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":2}` (saída completa em `samples/quickstart/expected/result.json`).

![Captura de início rápido](docs/assets/quickstart.png)

## Recursos principais

- **Completude de cláusulas e apresentação (`LC-001`, `LC-002`)**: confere `docType`, `requirement` e `presented` em cada linha.
- **Consistência de datas (`LC-003`, `LC-004`)**: verifica se `presentedAt` e `latestShipment` não ultrapassam `expiryAt` (prioridade na linha, fallback no cabeçalho, mesmo dia permitido).
- **Cabeçalho e código de moeda (`LC-006`, `LC-007`)**: confere `lcNo` e `beneficiary` no cabeçalho e código de moeda de três letras maiúsculas conforme GB/T 12406—2022 (`currency`).
- **Unicidade documental e tags de discrepância (`LC-008`, `LC-005`)**: detecta `docType` duplicados (ignorando espaços) e suporta lista institucional `values` em `LC-005`.
- **Offline e sem efeitos colaterais**: sem rede nem edição de arquivos; regras sem configuração ou colunas opcionais aparecem claramente em `skipped`.

## Como funciona

![Fluxo de trabalho dsh-lc-doc-check](docs/assets/dsh-lc-doc-check-flow-v5-light.svg)

Registra a ferramenta única `lc_doc_check`, que carrega o registro JSON/YAML via `file` ou `material`, avalia `rules/lc-doc-check.yaml` (ou `rulesFile`) e retorna `issues` e `skipped` estruturados.

## Comandos, ferramentas e interface

| Ferramenta | Finalidade | Parâmetros principais |
| --- | --- | --- |
| `lc_doc_check` | Executa as verificações formais e de datas `LC-001`–`LC-008` em um registro de L/C | `file`, `material`, `rulesFile`, `only` |

Veja todos os parâmetros e regras em [docs/configuration.md](docs/configuration.md). Os resultados são exibidos no cartão padrão do DSH e em JSON estruturado.

## Configuração

Pronto para uso com `rules/lc-doc-check.yaml`. Para aplicar listas institucionais (como `values` de `LC-005`), informe um arquivo YAML local personalizado via `rulesFile`. Consulte [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Permissões**: lê apenas arquivos locais indicados pelo usuário (`writes: []`, `network: false`, `external: []`), sem tráfego externo ou gravação em disco.
- **Limite de conformidade**: aponta apenas discrepâncias formais e conflitos de data; não substitui conferência bancária oficial, aviso de recusa ou parecer jurídico.
- **Direitos autorais de normas**: não empacota o texto protegido da UCP600 da CCI; valida moedas conforme GB/T 12406—2022.
- **Pulo padrão sem configuração**: `LC-005` vem com `values` vazio e entra em `skipped`; `LC-008` também é pulada se faltar `docType`.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (modo padrão PTC do `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gerenciador de pacotes**: `pnpm@11.28.5`
- **Execução**: local offline em Windows, macOS e Linux

## Extensões e uso avançado

- **Execução direcionada**: informe `only` (ex.: `["LC-003", "LC-004"]`) para conferir rapidamente prazos de embarque e apresentação.
- **Customização institucional**: copie `rules/lc-doc-check.yaml`, preencha `LC-005` `values` ou ajuste `LC-007` e carregue via `rulesFile`.
- **Fluxo integrado**: combine com `dsh-customs-doc-check` e `dsh-origin-rvc-check` para checagens pré-embarque.

## Perguntas frequentes

**Por que a amostra retorna `skippedCount: 2`?**
Por padrão `LC-005` não traz lista institucional pré-configurada e a amostra omite alguns campos opcionais; em vez de presumir, o plugin relata em `skipped`.

**Apresentação (`presentedAt`) no mesmo dia de `expiryAt` gera alerta?**
Não. O mesmo dia é considerado dentro do prazo; verifica-se primeiro o `expiryAt` da linha e depois o do cabeçalho.

**O plugin lê PDFs digitalizados ou mensagens SWIFT MT700 diretamente?**
Não. Estruture primeiro os dados em um registro JSON ou YAML e passe-o ao `lc_doc_check`.

## Ecossistema e interoperabilidade

Parte da família de plugins DeepSeek Harness da PerryLink (Apache-2.0). Catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`. Consulte [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md), [SECURITY.md](SECURITY.md) e [Apache-2.0](LICENSE).
