# dsh-lc-doc-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड के लिए अनुकूलित) · Node `^24.22.3 || >=26.13.1` · पूर्णतः ऑफ़लाइन स्थानीय केवल-पठन प्लगइन
<!-- /automd:compat -->

## अवलोकन

`dsh-lc-doc-check` अंतर्राष्ट्रीय व्यापार दस्तावेज़ीकरण और लेटर ऑफ़ क्रेडिट (L/C) समीक्षकों के लिए DeepSeek Harness (DSH) का पूर्णतः स्थानीय, केवल-पठन ऑडिट प्लगइन है। यह JSON या YAML L/C दस्तावेज़ लेजर पढ़ता है और `rules/lc-doc-check.yaml` (`LC-001`–`LC-008`) के तहत दस्तावेज़ प्रकार व आवश्यकता पूर्णता, प्रस्तुति स्थिति, प्रस्तुति व अंतिम शिपमेंट तिथियों बनाम समाप्ति तिथि, हेडर L/C नंबर व लाभार्थी, तीन-अक्षर मुद्रा कोड और दस्तावेज़ अद्वितीयता की जांच करता है।

![dsh-lc-doc-check टूल कार्ड](docs/assets/dsh-lc-doc-check-tool-card-2026-12-13.png)

## त्वरित शुरुआत

1. DSH में प्लगइन इंस्टॉल और सक्षम करें:

```bash
dsh plugin --profile <name> add dsh-lc-doc-check
```

2. चैट में अंतर्निहित नमूना (`samples/quickstart/input/LC-001-unsafe.json`) चलाएं:

> अंतर्निहित नमूने पर यह जांच चलाएं और बताएं कि कितनी समस्याएं मिलीं और उनकी गंभीरता क्या है।

3. स्थानीय रिपॉजिटरी में ऑफ़लाइन परिणाम दोहराने के लिए:

```bash
node samples/quickstart/run.mjs --json
```

अपेक्षित सारांश: `{"tool":"lc_doc_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":2}` (पूर्ण आउटपुट `samples/quickstart/expected/result.json` में)।

![त्वरित शुरुआत स्क्रीनशॉट](docs/assets/quickstart.png)

## मुख्य क्षमताएं

- **दस्तावेज़ व प्रस्तुति पूर्णता (`LC-001`, `LC-002`)**: प्रत्येक पंक्ति में `docType`, `requirement` और `presented` की जांच।
- **तिथि संगति सत्यापन (`LC-003`, `LC-004`)**: जांचता है कि `presentedAt` और `latestShipment` तिथि `expiryAt` से बाद की न हों (पंक्ति प्राथमिकता, हेडर फ़ॉलबैक, समान दिन मान्य)।
- **हेडर फ़ील्ड व मुद्रा कोड (`LC-006`, `LC-007`)**: हेडर में `lcNo` व `beneficiary` और GB/T 12406—2022 तीन-अक्षर बड़े अक्षर मुद्रा कोड (`currency`) का सत्यापन।
- **अद्वितीयता व कस्टम विसंगति टैग (`LC-008`, `LC-005`)**: डुप्लिकेट `docType` (रिक्त स्थान अनदेखा कर) पकड़ता है और `LC-005` हेतु संस्थागत `values` सूची समर्थित करता है।
- **ऑफ़लाइन व शून्य साइड-इफ़ेक्ट**: कोई नेटवर्क कॉल या फ़ाइल संशोधन नहीं; अनुपलब्ध फ़ील्ड या अकॉन्फ़िगर नियम `skipped` में स्पष्ट दिखते हैं।

## यह कैसे काम करता है

![dsh-lc-doc-check कार्यप्रवाह](docs/assets/dsh-lc-doc-check-flow-v5-light.svg)

यह एकल टूल `lc_doc_check` पंजीकृत करता है जो `file` या `material` से JSON/YAML लेजर पढ़कर `rules/lc-doc-check.yaml` (या `rulesFile`) पर नियम चलाता है और संरचित `issues` व `skipped` लौटाता है।

## कमांड, टूल और UI

| टूल नाम | उद्देश्य | मुख्य पैरामीटर |
| --- | --- | --- |
| `lc_doc_check` | L/C दस्तावेज़ लेजर पर `LC-001`–`LC-008` औपचारिक व तिथि जांच चलाना | `file`, `material`, `rulesFile`, `only` |

पूर्ण संदर्भ [docs/configuration.md](docs/configuration.md) में है। परिणाम सीधे DSH टूल कार्ड और JSON में दिखते हैं।

## कॉन्फ़िगरेशन

डिफ़ॉल्ट रूप से `rules/lc-doc-check.yaml` स्वतः लोड होता है। संस्थागत नियम (जैसे `LC-005` की `values` सूची) लागू करने के लिए `rulesFile` के माध्यम से कस्टम स्थानीय YAML नियम फ़ाइल पास करें। देखें [docs/configuration.md](docs/configuration.md)।

## सुरक्षा सीमाएं, अनुमतियां और ज्ञात सीमाएं

- **अनुमतियां**: केवल उपयोगकर्ता द्वारा निर्दिष्ट स्थानीय फ़ाइलें पढ़ता है (`writes: []`, `network: false`, `external: []`)—कोई नेटवर्क या डिस्क लेखन नहीं।
- **अनुपालन सीमा**: केवल औपचारिक विसंगतियां और तिथि विरोध बताता है; यह बैंक का औपचारिक निर्णय, अस्वीकृति नोटिस या कानूनी राय नहीं है।
- **मानक कॉपीराइट सीमा**: ICC कॉपीराइट वाला UCP600 मूल पाठ बंडल नहीं है; मुद्रा कोड जांच GB/T 12406—2022 पर आधारित है।
- **अकॉन्फ़िगर नियम डिफ़ॉल्ट स्किप**: `LC-005` बिना `values` के `skipped` रहता है; `docType` कॉलम न होने पर `LC-008` भी `skipped` में जाता है।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **पैकेज मैनेजर**: `pnpm@11.28.5`
- **रनटाइम**: पूर्णतः स्थानीय ऑफ़लाइन (Windows / macOS / Linux)

## विस्तार और उन्नत उपयोग

- **लक्षित नियम चलाना**: `only` (जैसे `["LC-003", "LC-004"]`) पास कर केवल शिपमेंट व प्रस्तुति समयसीमा जांचें।
- **संस्थागत नियम अनुकूलन**: `rules/lc-doc-check.yaml` कॉपी कर `LC-005` `values` या `LC-007` पैटर्न बदलें और `rulesFile` से लोड करें।
- **क्रॉस-प्लगइन कार्यप्रवाह**: `dsh-customs-doc-check` और `dsh-origin-rvc-check` के साथ प्री-शिपमेंट जांच जोड़ें।

## अक्सर पूछे जाने वाले प्रश्न

**त्वरित शुरुआत नमूने में `skippedCount: 2` क्यों आता है?**
डिफ़ॉल्ट रूप से `LC-005` में संस्थागत सूची खाली होती है और नमूने में कुछ वैकल्पिक फ़ील्ड नहीं होते; अनुमान लगाने के बजाय उन्हें स्पष्ट रूप से `skipped` में दिखाया जाता है।

**क्या `presentedAt` और `expiryAt` एक ही दिन होने पर त्रुटि आती है?**
नहीं। समान दिन की प्रस्तुति वैध मानी जाती है; पहले पंक्ति का `expiryAt` और फिर हेडर का `expiryAt` देखा जाता है।

**क्या यह स्कैन किए गए PDF L/C या SWIFT MT700 संदेश सीधे पढ़ सकता है?**
नहीं। पहले डेटा को संरचित JSON या YAML लेजर में व्यवस्थित कर `lc_doc_check` को दें।

## पारिस्थितिकी तंत्र और अंतर-संचालनीयता

`dsh-lc-doc-check` PerryLink DeepSeek Harness प्लगइन परिवार (Apache-2.0) का हिस्सा है। पूर्ण सूची [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` और `check:lockfile` चलाता है। देखें [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md), [SECURITY.md](SECURITY.md) और [Apache-2.0](LICENSE)।
