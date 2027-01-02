# dsh-lc-doc-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den `0.4.1-alpha.1` PTC-Standardmodus) · Node `^24.22.3 || >=26.13.1` · Lokales Offline-Plugin (nur lesend)
<!-- /automd:compat -->

## Überblick

`dsh-lc-doc-check` ist ein lokales, rein lesendes Offline-Plugin für DeepSeek Harness (DSH) für Außenhandelsdokumentation und Akkreditivprüfung (L/C). Es liest ein JSON- oder YAML-Akkreditivregister und prüft anhand von `rules/lc-doc-check.yaml` (`LC-001`–`LC-008`) Dokumentenvollständigkeit, Einreichungsstatus, Einreichungs- und spätestes Verladungsdatum gegen das Verfalldatum, Kopfdaten, dreistellige Währungscodes und Eindeutigkeit der Dokumenttypen.

![dsh-lc-doc-check Tool-Karte](docs/assets/dsh-lc-doc-check-tool-card-2026-12-13.png)

## Schnellstart

1. Plugin in DSH installieren und aktivieren:

```bash
dsh plugin --profile <name> add dsh-lc-doc-check
```

2. Mitgeliefertes Beispiel (`samples/quickstart/input/LC-001-unsafe.json`) im Chat ausführen:

> Führe diese Prüfung mit dem mitgelieferten Beispiel aus und nenne mir die Anzahl der Befunde sowie deren Schweregrade.

3. Lokale Offline-Reproduktion im Repository:

```bash
node samples/quickstart/run.mjs --json
```

Erwartete Zusammenfassung: `{"tool":"lc_doc_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":2}` (vollständige Ausgabe in `samples/quickstart/expected/result.json`).

![Schnellstart-Screenshot](docs/assets/quickstart.png)

## Kernfunktionen

- **Klausel- und Einreichungsvollständigkeit (`LC-001`, `LC-002`)**: prüft `docType`, `requirement` und `presented` pro Zeile.
- **Datumslogik (`LC-003`, `LC-004`)**: prüft, ob `presentedAt` und `latestShipment` nicht nach `expiryAt` liegen (Zeilenwert vor Kopfdaten, gleicher Tag zulässig).
- **Kopfdaten & Währungscode (`LC-006`, `LC-007`)**: prüft `lcNo` und `beneficiary` im Header sowie dreistellige Großbuchstaben-Währungscodes gemäß GB/T 12406—2022 (`currency`).
- **Eindeutigkeit & konfigurierbare Unstimmigkeits-Tags (`LC-008`, `LC-005`)**: erkennt doppelte `docType`-Einträge (ohne Leerzeichen) und unterstützt institutseigene `values`-Listen in `LC-005`.
- **Offline & ohne Nebenwirkungen**: kein Netzwerk, keine Dateiänderungen; unkonfigurierte Regeln oder fehlende Felder erscheinen transparent in `skipped`.

## Funktionsweise

![dsh-lc-doc-check Ablauf](docs/assets/dsh-lc-doc-check-flow-v5-light.svg)

Registriert ein einzelnes Tool `lc_doc_check`, lädt das JSON/YAML-Register über `file` oder `material`, wertet `rules/lc-doc-check.yaml` (oder `rulesFile`) aus und liefert strukturierte `issues` und `skipped`.

## Befehle, Tools und Oberfläche

| Tool | Zweck | Hauptparameter |
| --- | --- | --- |
| `lc_doc_check` | Führt formale und Datumsprüfungen `LC-001`–`LC-008` auf einem L/C-Register aus | `file`, `material`, `rulesFile`, `only` |

Details zu Parametern und Regeln finden Sie in [docs/configuration.md](docs/configuration.md). Die Ausgabe erfolgt direkt über die DSH-Tool-Karte und strukturiertes JSON.

## Konfiguration

Funktioniert sofort mit `rules/lc-doc-check.yaml`. Für institutsspezifische Vorgaben (z. B. `values` in `LC-005`) übergeben Sie eine eigene lokale YAML-Regeldatei über `rulesFile`. Siehe [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen und bekannte Einschränkungen

- **Berechtigungen**: liest ausschließlich benutzerangegebene lokale Dateien (`writes: []`, `network: false`, `external: []`), ohne Netzwerkverkehr oder Schreibzugriffe.
- **Compliance-Grenze**: meldet nur formale Abweichungen und Datumskonflikte; ersetzt keine verbindliche Bankprüfung, Zurückweisungsanzeige oder Rechtsberatung.
- **Urheberrecht von Standards**: enthält keinen urheberrechtlich geschützten UCP600-Volltext der ICC; Währungscodes folgen GB/T 12406—2022.
- **Standardmäßiges Überspringen**: `LC-005` wird mit leerem `values` ausgeliefert (`skipped`); fehlt `docType`, wird auch `LC-008` übersprungen.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC-Standardmodus)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Paketmanager**: `pnpm@11.28.5`
- **Laufzeit**: vollständig lokal offline unter Windows, macOS und Linux

## Erweiterungen und fortgeschrittene Nutzung

- **Gezielte Regelausführung**: mit `only` (z. B. `["LC-003", "LC-004"]`) gezielt Verlade- und Einreichungsfristen prüfen.
- **Eigene Regeln**: `rules/lc-doc-check.yaml` kopieren, `LC-005` `values` oder `LC-007` anpassen und über `rulesFile` laden.
- **Workflow-Kombination**: zusammen mit `dsh-customs-doc-check` und `dsh-origin-rvc-check` vor dem Versand nutzen.

## Häufige Fragen

**Warum meldet das Beispiel `skippedCount: 2`?**
Weil `LC-005` standardmäßig ohne Institutsliste ausgeliefert wird und im Beispiel optionale Felder fehlen; nicht ausgeführte Regeln werden offen unter `skipped` ausgewiesen.

**Wird eine Einreichung (`presentedAt`) am selben Tag wie `expiryAt` bemängelt?**
Nein. Derselbe Kalendertag gilt als fristgerecht; Zeilen-`expiryAt` hat Vorrang vor dem Header.

**Kann das Plugin gescannte PDF-Akkreditive oder SWIFT-MT700-Nachrichten direkt lesen?**
Nein. Strukturieren Sie die Daten zuerst als JSON- oder YAML-Register für `lc_doc_check`.

## Ökosystem und Interoperabilität

Teil der PerryLink-DeepSeek-Harness-Pluginfamilie (Apache-2.0). Vollständiger Katalog in [docs/family.md](docs/family.md).

## Entwicklung und Lizenz

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` führt `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` und `check:lockfile` aus. Siehe [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md), [SECURITY.md](SECURITY.md) und [Apache-2.0](LICENSE).
