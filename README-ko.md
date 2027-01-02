# dsh-lc-doc-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 대응) · Node `^24.22.3 || >=26.13.1` · 완전 오프라인 로컬 읽기 전용 플러그인
<!-- /automd:compat -->

## 개요

`dsh-lc-doc-check`는 무역 서류 담당자 및 신용장(L/C) 심사 실무자를 위한 DeepSeek Harness(DSH) 로컬 읽기 전용 검증 플러그인입니다. JSON 또는 YAML 형식의 신용장 선적서류 대장을 읽어 `rules/lc-doc-check.yaml`(`LC-001`–`LC-008`)에 따라 서류 종류·요구사항 누락, 제시 상태, 제시일·최종선적일과 유효기일 선후 관계, 헤더 신용장 번호·수익자, 3자리 대문자 통화 코드 및 서류 종류 고유성을 행·열 단위로 점검합니다.

![dsh-lc-doc-check 도구 카드](docs/assets/dsh-lc-doc-check-tool-card-2026-12-13.png)

## 빠른 시작

1. DSH에 플러그인을 설치하고 활성화합니다:

```bash
dsh plugin --profile <name> add dsh-lc-doc-check
```

2. 내장 샘플(`samples/quickstart/input/LC-001-unsafe.json`)로 대화창에서 테스트합니다:

> 기본 제공 샘플로 이 검사를 실행해서 몇 건의 문제가 어떤 수준으로 발견되었는지 알려주세요.

3. 로컬 저장소에서 오프라인으로 결과를 재현하려면:

```bash
node samples/quickstart/run.mjs --json
```

예상 요약: `{"tool":"lc_doc_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":2}`(전체 출력은 `samples/quickstart/expected/result.json`).

![빠른 시작 스크린샷](docs/assets/quickstart.png)

## 핵심 기능

- **조항·제시 상태 완전성 점검(`LC-001`, `LC-002`)**: 각 행의 `docType`, `requirement`, `presented` 기입 여부를 확인합니다.
- **일자 정합성 검증(`LC-003`, `LC-004`)**: `presentedAt`과 `latestShipment`가 `expiryAt`보다 늦지 않은지 점검하며 행 우선·헤더 폴백 및 당일 허용 기준을 적용합니다.
- **헤더 요소·통화 코드 검증(`LC-006`, `LC-007`)**: 헤더의 `lcNo`·`beneficiary`와 GB/T 12406—2022 3자리 대문자 통화 코드(`currency`)를 확인합니다.
- **서류 고유성 및 하자 태그 설정(`LC-008`, `LC-005`)**: 표 내 중복 `docType`(공백 무시)을 검출하고 기관별 하자 태그 허용 목록(`values`)을 구성할 수 있습니다.
- **오프라인·무부작용**: 네트워크 통신이나 원본 수정이 없으며 미설정·결측 규칙은 `skipped`에 투명하게 보고합니다.

## 작동 방식

![dsh-lc-doc-check 워크플로](docs/assets/dsh-lc-doc-check-flow-v5-light.svg)

단일 도구 `lc_doc_check`를 등록하여 `file` 또는 `material`로 JSON/YAML 대장을 불러오고 `rules/lc-doc-check.yaml`(또는 `rulesFile`)을 적용해 구조화된 `issues`와 `skipped`를 반환합니다.

## 명령어, 도구 및 UI

| 도구 이름 | 역할 | 주요 매개변수 |
| --- | --- | --- |
| `lc_doc_check` | 신용장 서류 대장에 `LC-001`–`LC-008` 형식·일자 정합성 검사 실행 | `file`, `material`, `rulesFile`, `only` |

자세한 매개변수와 규칙 표는 [docs/configuration.md](docs/configuration.md)를 참고하세요. 결과는 DSH 표준 도구 카드와 JSON으로 표시됩니다.

## 구성

기본 내장 `rules/lc-doc-check.yaml`로 즉시 사용할 수 있으며, 기관별 하자 태그 목록(`LC-005` `values`) 등 사용자 정의 기준은 `rulesFile`로 로컬 YAML 파일을 전달해 적용합니다. 자세한 내용은 [docs/configuration.md](docs/configuration.md)를 확인하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **권한 선언**: 사용자가 지정한 로컬 파일과 선택적 규칙 파일만 읽으며(`writes: []`, `network: false`, `external: []`) 외부 통신이나 디스크 쓰기가 없습니다.
- **규정 준수 경계**: 형식·일자 불일치만 제시하며 은행의 공식 서류심사 판정, 지급거절 통지 또는 법률 자문을 대체하지 않습니다.
- **표준 저작권 경계**: ICC 저작권 보호 대상인 UCP600 원문은 포함하지 않으며 공개 심사 원칙 기반의 형식 검사만 구현합니다. 통화 코드는 GB/T 12406—2022를 따릅니다.
- **미설정 규칙 자동 건너뛰기**: `LC-005`는 `values` 미설정 시 `skipped` 처리되며 `docType` 열이 없으면 `LC-008`도 `skipped`로 기록됩니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 대응)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **패키지 관리자**: `pnpm@11.28.5`
- **실행 환경**: 완전 로컬 오프라인(Windows / macOS / Linux)

## 확장 및 고급 사용법

- **선택 규칙 실행**: `only`(예: `["LC-003", "LC-004"]`)로 선적·제시 기한만 신속히 재검토할 수 있습니다.
- **기관 기준 맞춤화**: `rules/lc-doc-check.yaml`을 복사해 `LC-005` `values`나 `LC-007` 정규식을 수정한 뒤 `rulesFile`로 불러옵니다.
- **타 플러그인 연계**: `dsh-customs-doc-check`, `dsh-origin-rvc-check`와 함께 선적 전 일괄 사전 점검을 구성할 수 있습니다.

## 자주 묻는 질문

**빠른 시작 샘플에서 `skippedCount: 2`가 나오는 이유는 무엇인가요?**
기본 출고 상태에서 `LC-005` 기관 허용 목록이 비어 있고 샘플에 일부 선택 필드가 빠져 있기 때문이며, 미실행 규칙을 통과로 오인하지 않도록 `skipped`에 명시합니다.

**제시일(`presentedAt`)과 유효기일(`expiryAt`)이 같은 날이면 경고가 발생하나요?**
아니요. `LC-003`은 당일을 유효기일 이내로 간주하며 행의 `expiryAt`을 우선 참조한 뒤 없으면 헤더로 폴백합니다.

**스캔 PDF 신용장이나 SWIFT MT700 전문을 직접 읽을 수 있나요?**
직접 파싱하지 않습니다. 먼저 구조화된 JSON 또는 YAML 대장으로 정리한 뒤 `lc_doc_check`에 전달해 주세요.

## 생태계 및 상호 운용성

PerryLink의 DeepSeek Harness 플러그인 패밀리(Apache-2.0)에 속하며 통관·원산지 RVC 검증 플러그인과 연계됩니다. 전체 목록은 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check`는 `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, `check:lockfile`을 순차 실행합니다. [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md), [SECURITY.md](SECURITY.md), [Apache-2.0](LICENSE)를 참고하세요.
