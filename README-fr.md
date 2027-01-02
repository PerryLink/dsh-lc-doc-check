# dsh-lc-doc-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule
<!-- /automd:compat -->

## Présentation

`dsh-lc-doc-check` est un plugin DeepSeek Harness (DSH) local, hors ligne et en lecture seule pour les spécialistes documentaires du commerce international et les vérificateurs de crédits documentaires (L/C). Il lit un registre JSON ou YAML et contrôle via `rules/lc-doc-check.yaml` (`LC-001`–`LC-008`) la complétude des documents et exigences, le statut de présentation, les dates de présentation et d'expédition face à l'expiration, les champs d'en-tête, les codes de devise à trois lettres et l'unicité des types de documents.

![Carte outil dsh-lc-doc-check](docs/assets/dsh-lc-doc-check-tool-card-2026-12-13.png)

## Démarrage rapide

1. Installez et activez le plugin dans DSH :

```bash
dsh plugin --profile <name> add dsh-lc-doc-check
```

2. Testez l'exemple intégré (`samples/quickstart/input/LC-001-unsafe.json`) dans le chat :

> Exécute ce contrôle sur l'exemple intégré et indique-moi combien d'anomalies ont été détectées ainsi que leur niveau.

3. Pour reproduire le résultat attendu hors ligne localement :

```bash
node samples/quickstart/run.mjs --json
```

Résumé attendu : `{"tool":"lc_doc_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":2}` (sortie complète dans `samples/quickstart/expected/result.json`).

![Capture démarrage rapide](docs/assets/quickstart.png)

## Capacités clés

- **Complétude des clauses et de la présentation (`LC-001`, `LC-002`)** : contrôle `docType`, `requirement` et `presented` sur chaque ligne.
- **Cohérence des dates (`LC-003`, `LC-004`)** : vérifie que `presentedAt` et `latestShipment` ne dépassent pas `expiryAt` (priorité ligne, repli en-tête, même jour accepté).
- **En-tête et code devise (`LC-006`, `LC-007`)** : contrôle `lcNo` et `beneficiary` en en-tête ainsi que le code devise à trois majuscules GB/T 12406—2022 (`currency`).
- **Unicité documentaire et balises de réserve (`LC-008`, `LC-005`)** : détecte les `docType` en double (espaces ignorés) et prend en charge les listes institutionnelles `values` pour `LC-005`.
- **Hors ligne et sans effet de bord** : zéro réseau, zéro modification de fichier ; les règles non configurées ou sans champ optionnel figurent clairement dans `skipped`.

## Fonctionnement

![Flux de travail dsh-lc-doc-check](docs/assets/dsh-lc-doc-check-flow-v5-light.svg)

Le plugin enregistre un outil unique `lc_doc_check`, charge le registre JSON/YAML via `file` ou `material`, évalue `rules/lc-doc-check.yaml` (ou `rulesFile`) et retourne `issues` et `skipped` structurés.

## Commandes, outils et interface

| Outil | Rôle | Paramètres clés |
| --- | --- | --- |
| `lc_doc_check` | Exécute les contrôles formels et de dates `LC-001`–`LC-008` sur un registre L/C | `file`, `material`, `rulesFile`, `only` |

Voir [docs/configuration.md](docs/configuration.md) pour le détail des paramètres et des 8 règles. Les résultats s'affichent dans la carte outil DSH et en JSON structuré.

## Configuration

Prêt à l'emploi avec `rules/lc-doc-check.yaml`. Pour appliquer des listes institutionnelles (comme `values` de `LC-005`), fournissez un fichier YAML local via `rulesFile`. Voir [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Permissions** : lit uniquement les fichiers locaux indiqués par l'utilisateur (`writes: []`, `network: false`, `external: []`), sans réseau ni écriture disque.
- **Périmètre de conformité** : relève uniquement les écarts formels et conflits de dates ; ne constitue ni un examen bancaire officiel, ni un avis de refus, ni un conseil juridique.
- **Droits d'auteur des normes** : n'embarque pas le texte protégé des RUU 600 (UCP600) de la CCI ; contrôle les devises selon GB/T 12406—2022.
- **Ignoré par défaut sans configuration** : `LC-005` est livré avec `values` vide et passe en `skipped` ; `LC-008` est également ignoré si `docType` manque.

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (mode PTC par défaut de `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Gestionnaire de paquets** : `pnpm@11.28.5`
- **Exécution** : locale hors ligne sous Windows, macOS et Linux

## Extensions et usage avancé

- **Exécution ciblée** : passez `only` (par ex. `["LC-003", "LC-004"]`) pour vérifier rapidement les échéances d'expédition et de présentation.
- **Règles institutionnelles** : copiez `rules/lc-doc-check.yaml`, renseignez `LC-005` `values` ou ajustez `LC-007`, puis chargez via `rulesFile`.
- **Chaîne documentaire** : associez-le à `dsh-customs-doc-check` et `dsh-origin-rvc-check` avant expédition.

## Questions fréquentes

**Pourquoi l'exemple affiche-t-il `skippedCount: 2` ?**
Par défaut `LC-005` ne comporte pas de liste institutionnelle et l'exemple omet certains champs facultatifs ; plutôt que de deviner, le plugin les signale dans `skipped`.

**Une présentation (`presentedAt`) le jour même de `expiryAt` déclenche-t-elle une alerte ?**
Non. Le même jour est considéré dans les délais ; `expiryAt` de la ligne prime avant repli sur l'en-tête.

**Peut-il lire directement des PDF scannés ou des messages SWIFT MT700 ?**
Non. Structurez d'abord les données en registre JSON ou YAML puis transmettez-le à `lc_doc_check`.

## Écosystème et interopérabilité

Membre de la famille de plugins DeepSeek Harness PerryLink (Apache-2.0). Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` exécute `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` et `check:lockfile`. Voir [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md), [SECURITY.md](SECURITY.md) et [Apache-2.0](LICENSE).
