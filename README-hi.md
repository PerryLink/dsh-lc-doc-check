# dsh-lc-doc-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · ऑफ़लाइन स्थानीय केवल-पठन प्लगइन
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **5,860** (2026-10-07 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-lc-doc-check); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-lc-doc-check` अंतर्राष्ट्रीय व्यापार दस्तावेज़ीकरण विशेषज्ञों, निर्यात ऑपरेटरों और लेटर ऑफ़ क्रेडिट (L/C) समीक्षकों के लिए एक ऑफ़लाइन, स्थानीय केवल-पठन DeepSeek Harness (DSH) प्लगइन है। यह JSON या YAML L/C दस्तावेज़ लेजर (L/C हेडर और प्रति दस्तावेज़ पंक्तियाँ) पढ़ता है और दस्तावेज़ प्रकार व आवश्यकता पूर्णता, प्रस्तुति स्थिति, L/C समाप्ति के विरुद्ध प्रस्तुति और अंतिम शिपमेंट तिथियों, हेडर L/C संख्या व लाभार्थी घोषणाओं, तीन-अक्षर अपरकेस मुद्रा कोड और तालिका के भीतर दस्तावेज़ प्रकार की अद्वितीयता सत्यापित करने हेतु `rules/lc-doc-check.yaml` के `LC-001` से `LC-008` नियमों का मूल्यांकन करता है।

![dsh-lc-doc-check tool card screenshot](docs/assets/dsh-lc-doc-check-tool-card-2026-12-13.png)

## त्वरित आरंभ

1. DSH में प्लगइन इंस्टॉल और सक्षम करें:

```bash
dsh plugin --profile <name> add dsh-lc-doc-check
```

2. चैट में बंडल किया गया क्विकस्टार्ट नमूना (`samples/quickstart/input/LC-001-unsafe.json`) चलाएँ:

```text
Run this check with the bundled sample and tell me how many issues were found and their severity levels.
```

3. रिपॉज़िटरी डायरेक्टरी से ऑफ़लाइन अपेक्षित आउटपुट पुनरुत्पादित करने के लिए:

```bash
node samples/quickstart/run.mjs --json
```

अपेक्षित सारांश: `{"tool":"lc_doc_check","issueCount":1,"summary":{"error":0,"warn":1,"info":0},"skippedCount":2}` (पूर्ण आउटपुट `samples/quickstart/expected/result.json` में)।

![Quickstart screenshot](docs/assets/quickstart.png)

## मुख्य क्षमताएँ

- **खंड और प्रस्तुति पूर्णता (`LC-001`, `LC-002`)**: सत्यापित करता है कि प्रत्येक दस्तावेज़ पंक्ति में `docType`, `requirement` और `presented` स्थिति निर्दिष्ट हो।
- **तिथि संगति जाँच (`LC-003`, `LC-004`)**: पुष्टि करता है कि `presentedAt` और `latestShipment` तिथियाँ `expiryAt` से बाद की न हों (पहले पंक्ति-स्तरीय `expiryAt` जाँचता है, फिर हेडर पर जाता है, और उसी कैलेंडर दिवस को समय पर मानता है)।
- **हेडर फ़ील्ड और मुद्रा कोड सत्यापन (`LC-006`, `LC-007`)**: जाँचता है कि हेडर में `lcNo` व `beneficiary` घोषित हों और `currency` GB/T 12406—2022 तीन-अक्षर अपरकेस प्रारूप के अनुरूप हो।
- **दस्तावेज़ अद्वितीयता और कॉन्फ़िगर करने योग्य विसंगति टैग (`LC-008`, `LC-005`)**: तालिका में डुप्लिकेट `docType` प्रविष्टियों (स्पेस अनदेखा करके) का पता लगाता है और `LC-005` के लिए संस्था-परिभाषित विसंगति अनुमति सूची (`values`) का समर्थन करता है।
- **ऑफ़लाइन और शून्य दुष्प्रभाव**: कभी नेटवर्क एक्सेस नहीं करता, स्रोत फ़ाइलें नहीं बदलता और व्यापार दस्तावेज़ प्रसारित नहीं करता; वैकल्पिक फ़ील्ड या संस्थागत सूची के बिना नियम स्पष्ट रूप से `skipped` में रिपोर्ट होते हैं।

## कार्यप्रणाली

![dsh-lc-doc-check workflow diagram](docs/assets/dsh-lc-doc-check-flow-v5-light.svg)

प्लगइन एकल टूल `lc_doc_check` पंजीकृत करता है। कॉल होने पर यह स्थानीय पथ (`file`) या इनलाइन पेलोड (`material`) से JSON या YAML L/C दस्तावेज़ लेजर लोड करता है, `rules/lc-doc-check.yaml` (या `rulesFile` के माध्यम से कस्टम स्थानीय YAML) पार्स करता है, सभी सक्रिय नियमों का मूल्यांकन करता है और पारदर्शी `skipped` सूची के साथ संरचित `issues` लौटाता है। नियमों को `derived-from-principle` (UCP600 सामान्य सिद्धांतों और GB/T 12406—2022 पर आधारित) या `institutional-configuration` (जैसे `LC-005`) के रूप में वर्गीकृत किया जाता है।

## कमांड, टूल और UI

| टूल | उद्देश्य | प्रमुख पैरामीटर |
|---|---|---|
| `lc_doc_check` | L/C दस्तावेज़ लेजर पर `LC-001`–`LC-008` औपचारिक और तिथि-संगति जाँच चलाएँ | `file`, `material`, `rulesFile`, `only` |

पूर्ण पैरामीटर परिभाषाओं, नियम तालिकाओं और लेजर स्कीमा के लिए [docs/configuration.md](docs/configuration.md) देखें। प्लगइन कस्टम UI पैनल या स्लैश कमांड नहीं जोड़ता; परिणाम मानक DSH टूल कार्ड और संरचित JSON में रेंडर होते हैं।

## कॉन्फ़िगरेशन

प्लगइन `rules/lc-doc-check.yaml` के साथ तुरंत काम करता है। संस्थागत अनुमति सूचियाँ (जैसे `LC-005` की `values` सूची में अनुमत विसंगति टैग) कॉन्फ़िगर करने के लिए `rulesFile` के माध्यम से कस्टम स्थानीय YAML नियम फ़ाइल पास करें। पूर्ण विवरण, सभी 8 नियम और ओवरराइड उदाहरण [docs/configuration.md](docs/configuration.md) में हैं।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **अनुमतियाँ**: केवल उपयोगकर्ता-निर्दिष्ट स्थानीय लेजर और वैकल्पिक नियम फ़ाइलें पढ़ता है (`writes: []`, `network: false`, `external: []`)। कोई नेटवर्क अनुरोध, बाहरी सेवा कॉल या डिस्क लेखन नहीं।
- **अनुपालन सीमा**: केवल औपचारिक विसंगतियाँ, गायब प्रविष्टियाँ, तिथि विरोध, मुद्रा प्रारूप समस्याएँ और डुप्लिकेट दिखाता है। औपचारिक बैंक परीक्षा निर्णय, अस्वीकृति नोटिस या कानूनी राय जारी नहीं करता।
- **मानक कॉपीराइट सीमा**: UCP600 (ICC प्रकाशन सं. 600) पाठ ICC द्वारा कॉपीराइट है और शामिल नहीं है; मुद्रा कोड GB/T 12406—2022 के विरुद्ध सत्यापित होते हैं (जो GB/T 12406—2008 का स्थान लेता है)।
- **अनकॉन्फ़िगर नियम डिफ़ॉल्ट रूप से स्किप**: `LC-005` खाली `values` सूची के साथ आता है और कॉन्फ़िगर होने तक `skipped` में रहता है; `docType` कॉलम न होने पर `LC-008` भी स्किप हो जाता है।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **पैकेज प्रबंधक**: `pnpm@11.7.0`
- **रनटाइम**: Windows, macOS और Linux पर पूर्णतः ऑफ़लाइन स्थानीय निष्पादन

## एक्सटेंशन और उन्नत उपयोग

- **लक्षित नियम रन**: शिपमेंट और प्रस्तुति समय-सीमाएँ तुरंत सत्यापित करने के लिए `only` (जैसे `["LC-003", "LC-004"]`) के माध्यम से नियम आईडी पास करें।
- **संस्थागत नियम अनुकूलन**: `rules/lc-doc-check.yaml` कॉपी करें, `LC-005` के लिए `values` भरें या `LC-007` पैटर्न बदलें, और `rulesFile` से प्रदान करें।
- **क्रॉस-प्लगइन व्यापार वर्कफ़्लो**: L/C दस्तावेज़ों, कस्टम्स कागज़ी कार्रवाई और मूल RVC रिकॉर्ड में प्री-शिपमेंट जाँच हेतु [dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check) और [dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check) के साथ जोड़ें।

## अक्सर पूछे जाने वाले प्रश्न

**प्र: क्विकस्टार्ट नमूना `skippedCount: 2` क्यों रिपोर्ट करता है?**
उ: डिफ़ॉल्ट रूप से, `LC-005` संस्थागत विसंगति सूची के बिना आता है और नमूना रिकॉर्ड वैकल्पिक कॉलम छोड़ सकते हैं। अनुमान लगाने के बजाय प्लगइन उन्हें स्पष्ट रूप से `skipped` में दर्ज करता है।

**प्र: क्या `LC-003` उस प्रस्तुति तिथि (`presentedAt`) को चिह्नित करता है जो ठीक `expiryAt` के दिन पड़ती है?**
उ: नहीं। उसी दिन प्रस्तुति को समाप्ति पर या उससे पहले माना जाता है। नियम पहले पंक्ति-स्तरीय `expiryAt` जाँचता है और अनुपस्थित होने पर हेडर `expiryAt` पर जाता है।

**प्र: क्या यह प्लगइन स्कैन किए गए L/C PDF या कच्चे SWIFT MT700 संदेशों को सीधे पार्स कर सकता है?**
उ: नहीं। पहले क्रेडिट शर्तों और प्रस्तुत दस्तावेज़ों को JSON या YAML लेजर में संरचित करें, फिर `lc_doc_check` को पास करें।

## पारिस्थितिकी तंत्र और इंटरऑपरेबिलिटी

`dsh-lc-doc-check` PerryLink DeepSeek Harness प्लगइन परिवार (99 Apache-2.0 प्लगइन) का हिस्सा है और मानक `cordis.patch.yml` मैनिफ़ेस्ट साझा करता है। पूर्ण कैटलॉग [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` और `check:lockfile` चलाता है। अधिक विवरण के लिए [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [CHANGELOG.md](CHANGELOG.md) और [SECURITY.md](SECURITY.md) देखें। [Apache-2.0](LICENSE) के तहत लाइसेंस प्राप्त।

<!-- automd:footer -->
© PerryLink · [Apache-2.0](LICENSE)
<!-- automd:footer -->
