# FAZ 7 · LAB 7 — Yapay Zekâ Güvenliği (AI Safety) ve Fail-Safe Tasarımı + Yönetişim
## Otomatik Kenar Bantlama Makinesi (Besleme Ünitesi dahil · AIMSAD kaynaklı)

> **Sürüm notu (güncelleme 2 Aralık 2026):** Bu dosya Lab 7'nin ilk çıktısıdır. Evidence Pack durumları bu lab bittiği andaki durumu gösterir. Sonradan yapılan düzeltmeler bu dosyaya işlendi; bütün labları birleştiren güncel değerler (kaynaklı PL hesapları, IEC 62443 SL-C, kanıt durumları, 5 yıllık log saklama) proje raporundadır.

> **Çıktılar:** AI Fail-Safe Decision · 15 başlıklı Evidence Pack · Safety 4.0 RACI Matrisi
> **Evidence Pack başlıkları:** 03 Safety Functions · 04 Cyber Risk Assessment · 14 Change Management · 15 Verification/Test (+ tüm başlıkların toplu durumu)
> **Girdi:** Faz 1 (SF1–SF11) · Faz 2 (HW13 kamera, Z3a Vision alt-bölgesi, EX08 OTA) · Faz 3 (R7 bozuk model senaryosu) · Faz 4 (Safety köprüsü) · Faz 5 (C13 ONNX Runtime) · Faz 6 (CRA)
> **Hazırlanma tarihi:** 2 Aralık 2026

---

## 0. YZ Modülü — Ne yapıyor, ne yapmıyor?

| Özellik | Tanım |
|---|---|
| **Modül** | Sonradan entegre edilen **görsel kalite kontrol + tutkal/bant hata tespiti** (HW13 akıllı kamera + edge işlemci, ONNX Runtime, model v0.9) |
| **Konum** | Son freze/köşe dönme çıkışı (bant kalitesi) + tutkal merdanesi sonrası (tutkal çizgisi). Z3a Vision alt-bölgesi |
| **Girdi** | Panel başına 2 görüntü (üst kenar + yan profil), enkoder tetiklemeli; panel ID (barkod) |
| **Çıktılar** | (a) **Kalite kararı** OK / NOK + güven skoru → panel ret saptırıcısı; (b) **Tutkal dozaj önerisi** (merdane hızı/miktar düzeltmesi ±%) → normal PLC'ye **öneri** olarak |
| **YZ'nin YAPAMAYACAKLARI (tasarım gereği)** | Safety PLC'ye yazmak · emniyet fonksiyonlarını devre dışı bırakmak · tutkal sıcaklık **set değerini** değiştirmek · besleme hızını artırmak · makineyi başlatmak |
| **Mevzuat notu** | YZ bir **emniyet fonksiyonu üstlenmediği** için Makine Tüzüğü Ek I Kısım A'daki "kendini geliştiren davranışlı emniyet bileşeni" kapsamına girmez ve onaylanmış kuruluş gerekmez (Faz 1 §1, madde 5). Bu, tasarımın **bilinçli** bir sonucudur. YZ emniyet fonksiyonu üstlenseydi uygunluk yolu değişirdi; AB Yapay Zekâ Yasası'nda da emniyet bileşeni olan YZ sistemleri yüksek riskli sınıfa girer. |

> **Bootcamp ilkesi:** *Prediction ≠ Safety.* YZ bir **tahmin** üretir; emniyet bir **garanti** ister. Güvenlik mimarisi YZ'nin **dışında** tanımlanır.

---

## 1. Üç Kritik YZ Arıza Senaryosu ve Çözümü

### Senaryo 1 — Yanlış Sınıflandırma (Misclassification)

| | |
|---|---|
| **1a · Ne olur?** | YZ, **kenardan taşan** veya **yapışmamış (delaminasyonlu)** bandı "OK" sayar. Model, eğitim setinde az bulunan **yeni bir bant rengi/dokusunu** (ör. parlak akrilik) tanımıyor. |
| **1b · Ne olur?** | YZ "tutkal çizgisi zayıf" yanlış teşhisiyle **dozajı üst üste artırma** önerir. Aşırı tutkal → panel yüzeyine taşma, merdanede birikme, **daha çok tutkal buharı**; tutkal kazanı sürekli dolum/ısıtma döngüsünde. |
| **Siber-fiziksel zincir (altın kural)** | **1a:** Taşan bant kenarı son freze/kazıyıcı ünitesine takılır → bant şeridi kopup **fırlar** veya dolanır → panel sıkışır → operatör sıkışmayı gidermek için müdahale eder (SF2 kapak kilidi korur, ama sıkışmalar müdahale sıklığını ve riski artırır). Kusurlu ürün müşteriye gider (kalite/itibar). **1b:** Aşırı tutkal + yüksek buhar → yanık riski (kazan dolum kapağı), yangın yükü artar (Faz 3 T4 ile aynı fiziksel hedef). |
| **Fiziksel etki (S)** | 1a: **S=2** (fırlayan şerit, sıkışma müdahalesi) · 1b: **S=2–3** (yanık / yangın yükü) |
| **Çözüm — deterministik katmanlar** | ① **Zarf (envelope) kısıtı:** YZ dozaj önerisi normal PLC'de **reçete değerinin ±%10'u** ile sınırlanır, değişim hızı **≤ %2/dk**. Sınıra 3 kez çarparsa öneri reddedilir → "AI Advisory Locked". ② **Tutkal sıcaklık set değeri YZ'ye kapalı**; sıcaklık ayrıca STB ile 230 °C'de kesilir (SF5). ③ **Bağımsız deterministik ikinci kontrol:** lazer profil sensörü bant çıkıntısını (mm) ölçer; YZ "OK" deyip lazer "taşma > 0,3 mm" derse → **lazer kazanır** (NOK), uyumsuzluk sayacı artar. ④ **İnsan örneklemesi:** her 50 panelde 1 panel operatör kontrolüne ayrılır; YZ–insan uyumsuzluğu izlenir. ⑤ **Sapma (drift) izleme:** NOK oranı vardiya ortalamasından ±3σ saparsa uyarı. |
| **Makinenin tepkisi** | YZ–lazer uyumsuzluğu 50 panelde ≥ 3 → **hız %50**, operatöre "YZ güvenilirliği düşük" onay talebi (R7). Dozaj zarfı ihlali → öneri reddedilir, reçete değerine dönülür (R9). |

### Senaryo 2 — Girdi Bozulması / Manipülasyon

| | |
|---|---|
| **2a · Fiziksel bozulma** | Frezelerden gelen **ince ahşap tozu ve talaş** kamera lensine yapışır; tutkal buharı lensi buğulandırır; aydınlatma LED'i zayıflar. Görüntü bulanık ve karanlık olur, model **gördüğünü sandığı** şeye karar verir. |
| **2b · Siber manipülasyon** | Kameranın REST API'si (AC13, sabit API anahtarı) üzerinden: (i) **donmuş/tekrar oynatılan kare (replay):** her panel için aynı "mükemmel" görüntü gönderilir; (ii) **görüntü enjeksiyonu:** sahte kareler; (iii) **model değiştirme:** OTA kanalından (EX08) bozuk model (Faz 3 R7); (iv) **adversarial yama:** görüntü alanına yerleştirilen desenle sınıflandırmanın kandırılması. |
| **Siber-fiziksel zincir (altın kural)** | Replay ile tüm paneller "OK" → **YZ'ye bağlı ret/sıkışma algılaması kör** olur. Eğik beslenen veya bandı kopmuş panel uç kesme testeresine girer → **panel geri teper / parça fırlar** (S=2). Saldırgan aynı anda dozaj önerisini zarfın üst sınırında tutar (Senaryo 1b). |
| **Fiziksel etki (S)** | **S=2** (fırlayan parça) · Not: Panel sıkışma/eğiklik algılaması zaten YZ'den bağımsız deterministik sensörlerle yapılır (Faz 3 R7 önlemi), bu yüzden S=3'e çıkmaz. |
| **Çözüm — girdi bütünlüğü kontrolleri (YZ'den önce çalışır)** | ① **Görüntü kalite metrikleri:** keskinlik (Laplace varyansı), ortalama parlaklık, histogram doygunluğu. Eşik dışı → kare **"GEÇERSİZ"**. ② **Referans hedef:** görüş alanının köşesinde sabit bir **kalibrasyon deseni**; her karede desen tanınamıyor veya kaymışsa → lens kirli/kamera oynamış. ③ **Tazelik ve özgünlük:** her kare **panel ID (barkod)** + **enkoder konumu** + **monoton kare sayacı** + zaman damgası içerir; ardışık iki karenin özeti (hash) aynıysa → **donmuş kare**. Panel ID ≠ beklenen → **replay/enjeksiyon**. ④ **İmzalı kare:** kamera, kareyi cihaza özel anahtarla imzalar (HMAC); edge işlemci doğrular. ⑤ **Model bütünlüğü:** yalnızca imzalı model yüklenir; çalışan modelin hash'i başlangıçta ve her saat doğrulanır. ⑥ **Ağ:** Z3a izolasyonu, API anahtarı döndürülür, kameradan internete çıkış yok (Faz 2 C7). ⑦ **Fiziksel:** lens için **hava bıçağı** (basınçlı hava perdesi), koruyucu cam, haftalık temizlik planı. |
| **Makinenin tepkisi** | Tek geçersiz kare → o panel **"BİLİNMİYOR"** sayılır ve manuel kontrol tamponuna saptırılır (R3). Kalibrasyon deseni 5 kare üst üste kayıp → **hız %50 + hava bıçağı darbesi + temizlik talebi** (R4). Donmuş kare, panel ID uyuşmazlığı veya imza hatası → **siber şüphe: kontrollü duruş + OT güvenlik alarmı** (R5). |

### Senaryo 3 — Düşük Güven Skoru (Low Confidence)

| | |
|---|---|
| **Ne olur?** | Model kararsız kalır: güven skoru **%85 eşiğinin altına** düşer. Nedenler: yeni panel/bant türü (dağılım dışı, OOD), değişen ortam ışığı, kamera açısı kayması, modelin kendisinin bozulması. |
| **Neden tehlikeli?** | Düşük güvenle verilen her karar **yazı tura** atmaktır. Düşük güven sık tekrarlanıyorsa model artık **o anki üretimi temsil etmiyordur**. |
| **Fiziksel etki (S)** | Doğrudan S=1 (kalite). Senaryo 1/2 ile birleşirse S=2. |
| **Çözüm — kademeli eşikler** | |

| Güven skoru (c) | Bölge | Karar | Hat davranışı |
|---|---|---|---|
| **c ≥ %95** | 🟢 Yüksek | YZ kararı otomatik uygulanır | Normal hız |
| **%85 ≤ c < %95** | 🟡 Orta | YZ kararı uygulanır **+ işaretlenir**; lazer kontrolüyle çapraz doğrulama zorunlu; örnekleme sıklığı 1/50 → **1/10** | Normal hız |
| **c < %85** (tek panel) | 🟠 Düşük | YZ kararı **geçersiz**; panel **manuel kontrol tamponuna** saptırılır | Normal hız |
| **c < %85**: son 50 panelde ≥ %10 **veya** 3 ardışık | 🔴 Kararsız model | YZ "güvenilmez" ilan edilir | **Hız %50** + operatör onayı (Human Override) |
| **c < %85**: son 50 panelde ≥ %20 **veya** 10 ardışık | ⛔ Model çöktü | YZ devre dışı | **Kontrollü duruş** (Stop kat. 2, normal duruş; E-Stop değil) + vardiya amiri onayı |
| **OOD dedektörü** "bilinmeyen ürün" | 🟣 Dağılım dışı | Reçete değişikliği algılandı → YZ bu reçete için **doğrulanmamış** | Hız %50, manuel mod önerisi |

---

## 2. Deterministik Fallback ve Human Override

### 2.1 Emniyet mekanizması neden YZ modelinin DIŞINDA (Safety PLC üzerinde) tanımlanmalı?

| # | Gerekçe | Açıklama |
|---|---|---|
| 1 | **Doğrulanabilirlik** | ISO 13849-1, bir emniyet fonksiyonunun **hata davranışının analiz edilebilmesini** (MTTFd, DC, CCF, kategori) ister. Bir sinir ağının milyonlarca parametresi için "hangi girdide ne yapar?" sorusu **tam olarak cevaplanamaz**. Safety PLC'deki bir VE kapısı ise satır satır doğrulanır. |
| 2 | **Determinizm** | Aynı girdi, Safety PLC'de **her zaman** aynı çıktıyı ve **sabit tepki süresini** (ms) verir. YZ çıktısı olasılıksaldır; edge işlemcinin yükü tepki süresini değiştirir. |
| 3 | **Hata modu** | Safety PLC **fail-safe**'dir: arıza, haberleşme kaybı veya enerji kesintisi → safe state. YZ **sessizce yanlış** olabilir: çökmez, alarm vermez, kendinden emin bir şekilde hatalı karar verir (Senaryo 1). |
| 4 | **Saldırı yüzeyi** | YZ'nin girdisi (kamera) ve modeli (OTA) dış dünyaya açıktır: adversarial yama, replay, model zehirleme (Senaryo 2). Safety PLC'nin girdileri **kablolu sensörlerdir** ve yazma yolu yalnızca C5'tir (Faz 2). |
| 5 | **Değişim** | Model yeniden eğitildikçe **davranışı değişir**. Emniyet fonksiyonu bir kez doğrulanıp mühürlenir (SF11, F-imza). Değişen bir şeyin üzerine mühür basılamaz. |
| 6 | **Mevzuat** | YZ emniyet fonksiyonu üstlenirse makine, Makine Tüzüğü'nde onaylanmış kuruluş gerektiren kategoriye geçer ve Ek III'teki kendini geliştiren davranış şartları devreye girer. YZ'yi dışarıda tutmak hem **teknik** hem **uyum** açısından daha sağlamdır. |

> **Özet:** YZ, **neyin iyi bir ürün olduğunu** söyler. Safety PLC, **neyin insanı yaralamayacağını** garanti eder. İkincisi asla birincisine devredilmez.

### 2.2 Dört katmanlı karar hiyerarşisi

```
  ┌───────────────────────────────────────────────────────────────────────────┐
  │ KATMAN 0 · MUTLAK EMNİYET — Safety PLC + STB (Z4)                           │
  │ E-Stop · kapak kilitleri · ışık perdesi · SLS · STB 230 °C · SF1–SF11       │
  │ ▸ Hiçbir üst katman (YZ, PLC, insan onayı) bunu AŞAMAZ, KAPATAMAZ            │
  └───────────────────────────────▲───────────────────────────────────────────┘
                                  │ her zaman geçerli
  ┌───────────────────────────────┴───────────────────────────────────────────┐
  │ KATMAN 1 · DETERMİNİSTİK DENETLEYİCİ — Normal PLC "AI Supervisor" bloğu     │
  │ Kural tabanlı IF-THEN (R1–R12) · zarf kısıtları · hız düşürme · ret          │
  │ ▸ YZ çıktısını FİLTRELER; kendi limitleri reçeteden, YZ'den değil            │
  └───────────────────────────────▲───────────────────────────────────────────┘
                                  │ onay / ret
  ┌───────────────────────────────┴───────────────────────────────────────────┐
  │ KATMAN 2 · İNSAN ONAYI (Human Override) — Operatör / Vardiya amiri           │
  │ Kişisel RFID + fiziksel onay butonu · süre sınırlı · loglu                   │
  │ ▸ YALNIZCA YZ kalite kararlarını ezebilir; Katman 0'a dokunamaz              │
  └───────────────────────────────▲───────────────────────────────────────────┘
                                  │ öneri
  ┌───────────────────────────────┴───────────────────────────────────────────┐
  │ KATMAN 3 · YZ (DANIŞMAN) — Kamera + model (Z3a)                              │
  │ OK/NOK + güven skoru · dozaj önerisi                                         │
  │ ▸ Hiçbir aktüatörü doğrudan sürmez                                           │
  └─────────────────────────────────────────────────────────────────────────┘
```

**Neden IF-THEN kuralları normal PLC'de, Safety PLC'de değil?** Hız düşürme ve ret, **kalite** önlemleridir, insan koruma önlemi değildir. Safety PLC'ye YZ'ye bağlı mantık eklemek, emniyet programını sertifikasız bir girdiye bağımlı kılar ve her model değişikliğinde emniyet yeniden doğrulaması gerektirir. Safety PLC'nin görevi tek ve değişmezdir: **katman 1–3 ne yaparsa yapsın, katman 0 sınırlarının dışına çıkılmamasını garanti etmek.** Örneğin YZ'nin önerisi ve insan onayı ne olursa olsun, tutkal STB'yi geçemez, kapak açıkken bıçak dönmez, ayar modunda SLS aşılamaz.

### 2.3 Kural tabanı (IF-THEN) — AI Supervisor

**Değerlendirme sırası:** Kurallar her panel döngüsünde **öncelik sırasıyla** değerlendirilir. Bir kural tetiklendiğinde, kendisinden **düşük** öncelikli kuralların hat davranışı üzerindeki etkisi geçersiz olur. Katman 0 tüm kuralların üstündedir ve bu tabloda yer almaz.

| Öncelik | Kural | IF (koşul) | THEN (eylem) | Çıkış koşulu |
|---|---|---|---|---|
| **P1** | **R1 · YZ haberleşme kaybı** | Kameradan/edge'den `heartbeat` > 500 ms gelmedi | YZ = `OFFLINE`; tüm paneller **manuel kontrol tamponuna**; hız **%50**; HMI: "YZ çevrimdışı, onay gerekli" | Heartbeat ≥ 60 s kesintisiz + operatör onayı |
| **P1** | **R2 · Model bütünlük hatası** | Çalışan model hash'i ≠ onaylı model hash'i **VEYA** model imzası geçersiz | YZ = `DISABLED`; **kontrollü duruş** (Stop kat. 2); OT güvenlik alarmı (SIEM); olay kaydı aç (Faz 4 S2) | OT mühendisi onaylı modeli yeniden yükler + doğrulama seti testi |
| **P1** | **R5 · Siber şüphe (kare özgünlüğü)** | Kare imzası geçersiz **VEYA** panel ID ≠ beklenen **VEYA** ardışık kare hash'leri aynı (donmuş kare) | YZ = `DISABLED`; **kontrollü duruş**; OT güvenlik alarmı; **kanıtı koru** (son 500 kare + loglar) | OT güvenlik incelemesi kapatılmadan YZ açılmaz; üretim yalnızca R12 (YZ'siz mod) ile |
| **P2** | **R6 · Model çöktü** | Son 50 panelde c < %85 oranı ≥ %20 **VEYA** 10 ardışık c < %85 | YZ = `DISABLED`; **kontrollü duruş**; vardiya amiri çağrısı | Vardiya amiri: (a) R12 YZ'siz mod, veya (b) model/reçete düzeltmesi |
| **P2** | **R4 · Lens kirli / kamera kaydı** | Kalibrasyon deseni 5 ardışık karede tanınamadı **VEYA** keskinlik < eşik (5 ardışık) | Hava bıçağı darbesi (2 s); devam ederse hız **%50** + "Lens temizliği" iş emri; YZ kararları **geçersiz** | Desen 20 ardışık karede tanındı |
| **P3** | **R7 · Kararsız model / YZ–lazer uyumsuzluğu** | Son 50 panelde c < %85 oranı ≥ %10 **VEYA** 3 ardışık c < %85 **VEYA** YZ–lazer uyumsuzluğu ≥ 3/50 | Hız **%50**; HMI'da **Human Override talebi** (§2.4); örnekleme 1/10 | Operatör kararı (§2.4) |
| **P3** | **R8 · Dağılım dışı ürün (OOD)** | OOD skoru > eşik **VEYA** aktif reçete, modelin doğrulanmış reçete listesinde yok | YZ = `ADVISORY_ONLY` (karar uygulanmaz, yalnızca gösterilir); hız **%50**; Human Override talebi | Reçete için doğrulama yapıldı **veya** operatör R12'yi seçti |
| **P3** | **R9 · Dozaj zarfı ihlali** | YZ dozaj önerisi > reçete ±%10 **VEYA** değişim hızı > %2/dk | Öneri **reddedilir**; reçete değerine dön; sayaç +1. Sayaç ≥ 3 (1 saatte) → dozaj önerisi **kilitli** | Proses mühendisi kilidi açar |
| **P4** | **R3 · Tek geçersiz kare / tek düşük güven** | Kare kalite metriği eşik dışı **VEYA** c < %85 (tek panel) | O panel = `BİLİNMİYOR` → manuel kontrol tamponu | Panel bazında |
| **P4** | **R10 · Orta güven** | %85 ≤ c < %95 | Karar uygulanır; panel işaretlenir; lazer çapraz kontrol zorunlu; örnekleme 1/10 | c ≥ %95 (50 panel boyunca) |
| **P5** | **R11 · Normal** | c ≥ %95 **VE** R1–R10 tetiklenmedi | YZ kararı uygulanır; örnekleme 1/50 | — |
| **—** | **R12 · YZ'siz (manuel) mod** | Operatör veya vardiya amiri **Human Override** ile seçti | YZ devre dışı; **hız %70**; lazer profil sensörü tek otomatik kontrol; **her 10 panelde 1** insan kontrolü; mod **en fazla 1 vardiya** (8 saat) geçerli | Süre dolar → yeniden onay gerekir |

**Değişmez kural (her kuralın üstünde):**
```
IF   herhangi bir kural, Human Override veya YZ çıktısı
     Katman 0 sınırlarından birini (SF1–SF11, STB, SLS) aşmayı gerektiriyor
THEN istek REDDEDİLİR, Katman 0 sınırı korunur, olay loglanır.
```

### 2.4 Human Override mantığı

```
IF   R7 veya R8 tetiklendi  (hız zaten %50'ye düşürüldü)
THEN HMI'da onay ekranı açılır:
       • Neden: "Güven skoru düşük — son 50 panelde %12 (eşik %10)"
       • Kanıt: son 5 düşük güvenli panelin görüntüsü + lazer ölçümü
       • Seçenekler:
         [A] YZ'ye güven, normal hıza dön    → yalnızca son 5 panel insan kontrolünden geçtiyse aktif
         [B] YZ'siz moda geç (R12)            → %70 hız, 1/10 insan kontrolü, 8 saat sınırı
         [C] Makineyi durdur, proses mühendisi çağır
     ve operatör:
       1. Kişisel RFID kartını okutur (paylaşılan hesap yok — Faz 2 AC01/AC02)
       2. Fiziksel ONAY butonuna basar (HMI dokunmatiği tek başına yetmez — uzaktan taklit edilemez)
IF   120 s içinde onay gelmezse
THEN Kontrollü duruş (Stop kat. 2) + vardiya amiri çağrısı
IF   aynı vardiyada [A] seçeneği 3. kez seçiliyor
THEN [A] kilitlenir; yalnızca vardiya amiri RFID'si ile açılır (alışkanlıkla "geç" refleksini önler)

HER ONAY loglanır: {zaman, kişi, kural, seçenek, güven istatistikleri, kare hash'leri} → SIEM (EP 14)
```

**Human Override ne yapabilir / ne yapamaz:**

| ✅ Yapabilir | ❌ Yapamaz |
|---|---|
| YZ kalite kararını ezmek (panel OK/NOK) | Emniyet fonksiyonunu devre dışı bırakmak |
| YZ'yi devre dışı bırakıp manuel moda geçmek | Hızı reçete sınırının üstüne çıkarmak |
| Düşürülmüş hızla üretime devam etmek | Tutkal set değerini değiştirmek |
| Lens temizliği / model doğrulama iş emri açmak | Uzaktan onay vermek (fiziksel buton zorunlu) |

### 2.5 YZ model değişiklik yönetimi (OTA → üretim)

| Adım | Kontrol | Kanıt |
|---|---|---|
| 1 | Model üreticiden **imzalı** gelir, DMZ deposunda karantina (Faz 2 C7) | İmza doğrulama logu |
| 2 | **Doğrulama seti** testi: 2.000 etiketli panel görüntüsü (her bant türü, kirli lens, düşük ışık örnekleri dahil) → doğruluk ≥ önceki model, **yanlış OK oranı ≤ %0,5** | Test raporu |
| 3 | **Gölge mod (shadow):** yeni model 1 vardiya boyunca kararları **yalnızca kaydeder**; eski model + lazer karar verir; uyumsuzluk analizi | Uyumsuzluk raporu |
| 4 | Onay: proses mühendisi + OT mühendisi | Değişiklik kaydı (EP 14) |
| 5 | Devreye alma: bakım penceresinde; onaylı hash AI Supervisor'a yazılır (R2 için) | Hash kaydı |
| 6 | **Geri dönüş (rollback):** önceki model 1 tıkla geri yüklenebilir, 30 gün saklanır | — |
| 7 | **Model kartı** güncellenir: sürüm, eğitim verisi özeti, bilinen sınırlamalar, doğrulanmış reçeteler | Model kartı (ISO/IEC 42001 mantığı) |

### 2.6 YZ senaryoları Risk Register'a (Faz 3 güncellemesi)

| ID | Senaryo | L | S | E | Skor (önce) | Önlem | Skor (sonra) |
|---|---|---|---|---|---|---|---|
| AI-1 | Yanlış OK / aşırı dozaj | 2 | 2 | 1 | 4 | Zarf + lazer + örnekleme (R7, R9) | 1×2×1 = 2 |
| AI-2 | Lens kirliliği / replay / model zehirleme | 2 | 2 | 2 | 8 | Girdi bütünlüğü + imza + Z3a (R1, R2, R4, R5) | 1×2×1 = 2 |
| AI-3 | Düşük güven / OOD | 3 | 1 | 1 | 3 | Kademeli eşik + Human Override (R6–R8, R12) | 1×1×1 = 1 |
| R7 (Faz 3) | Bozuk OTA modeli → fırlayan panel | 1 | 2 | 2 | 4 | Yukarıdakiler + model değişiklik yönetimi | 1×2×1 = 2 |

---

## 3. Yönetişim Çıktıları

### 3.1 Evidence Pack — 15 Başlık (7 Laboratuvarın Sonunda)

**Olgunluk merdiveni:** ⚪ **Yok** → 🟡 **Taslak** (yazılı ama işletildiği belirsiz) → 🔵 **Var** (yapıldığını gösteren kayıt) → 🟢 **Doğrulanmış** (bağımsız teyit edilmiş)

| # | Başlık | Durum | Üreten Lab | Mevcut kanıt (dosya / kayıt) | Bir üst basamak için gereken | Sahibi (A) |
|---|---|---|---|---|---|---|
| **01** | Asset Inventory | 🔵 **Var** | Lab 2, 5 | 27 varlık, 14 hesap, 11 sertifika, 8 dış bağlantı, 11 veri akışı; sürümler Lab 5'te tamamlandı | Pasif ağ keşfi (OT IDS) ile bağımsız karşılaştırma | Yönetim |
| **02** | Network Architecture | 🟡 **Taslak** | Lab 2, 4 | Mevcut + hedef mimari diyagramları | Hedef mimarinin kurulması + kurulum sonrası topoloji taraması | Yönetim |
| **03** | Safety Functions | 🔵 **Var** | Lab 1, 4, 7 + rapor 4.1.1–4.1.2 | Safety Function Map (SF1–SF11), SF1–SF10 için üretici veri sayfalarıyla PFHd zinciri hesabı (hepsi PLr'yi karşılıyor), bağımsızlık tablosu, YZ'nin emniyet dışında olduğunun beyanı | Gerçek makine bileşenleriyle SISTEMA + ISO 19085-17 ile karşılaştırma + bağımsız tanıklı validasyon testleri → Doğrulanmış | Safety |
| **04** | Cyber Risk Assessment | 🔵 **Var** | Lab 3, 7 | Risk Register: 7 senaryo + 3 YZ senaryosu, L×S×E, artık risk | Bağımsız sızma testi / kırmızı takım ile senaryoların teyidi | Yönetim |
| **05** | Zone & Conduit | 🟡 **Taslak** | Lab 2 | Z0–Z4 + Z3a, C1–C8, FW kuralları | FW kurallarının uygulanması + kural denetim raporu | Yönetim |
| **06** | Remote Access Procedure | 🔵 **Var** | Lab 2, 4 | 6 karar matrisi, değişmez kural, oturum akışı, adım adım geçiş | İlk gerçek oturum kayıtları + yıllık erişim denetimi | Yönetim |
| **07** | User/Role Matrix | 🟡 **Taslak** | Lab 2, 4, 7 | 14 hesap, hedef roller (vendor-diag/eng), Human Override yetkileri | Paylaşılan hesapların kapatıldığına dair kayıt → Var | Yönetim |
| **08** | Software/Firmware Inv. | 🔵 **Var** | Lab 2, 5 | 13 bileşen, tam sürümler, imza durumu | Üretici beyanlarıyla çapraz doğrulama | Yönetim |
| **09** | SBOM | 🟡 **Taslak** | Lab 5 | CycloneDX örneği (13 bileşen) | Tedarikçinin resmî, imzalı SBOM'u | Tasarım (üretici) |
| **10** | Vulnerability Records | 🔵 **Var** | Lab 5, 6 | 4 CVE + EMS-2026-007; VEX kayıtları; 3 şartlı karar ağacı | Çeyreklik gözden geçirme kaydı + bağımsız teyit | Yönetim |
| **11** | Patch/Update Records | 🟡 **Taslak** | Lab 5, 6 | CVE-2022-38465 yama planı; EdgeMaster 3.1.1 dağıtım kaydı (simülasyon) | Planlı yamanın uygulanması + doğrulama testi kaydı | Yönetim |
| **12** | Backup & Restore | 🟡 **Taslak** | Lab 4 | 3-2-1 kuralı, altın imaj, mühürlü F-imza referansı | **Geri yükleme provası** (süre ölçümüyle) → Var | Yönetim |
| **13** | Incident Response | 🔵 **Var** | Lab 4, 6 | 7 adımlı teknik prosedür + CRA 24/72/14 iş akışı + bülten şablonu + RACI | Masa başı tatbikat kaydı → Doğrulanmış | Yönetim |
| **14** | Change Management | 🟡 **Taslak** | Lab 3, 4, 6, 7 | Emniyet değişikliği C5 yolu, YZ model değişiklik akışı, Human Override logu tanımı | İlk değişiklik kayıtları (form + onay) → Var | Yönetim |
| **15** | Verification/Test | 🟡 **Taslak** | Lab 1, 4, 7 | Hata enjeksiyon test planı (A1–A10), kademeli devreye alma testleri, YZ doğrulama seti tanımı | Testlerin **yapılması** ve imzalı test raporları → Var/Doğrulanmış | Safety |

**Özet:**

| Durum | Adet | Başlıklar |
|---|---|---|
| ⚪ Yok | **0** | — (Bootcamp başında 15/15 "Yok" idi) |
| 🟡 Taslak | **8** | 02, 05, 07, 09, 11, 12, 14, 15 (15 emniyet kritik) |
| 🔵 Var | **7** | 01, 03, 04, 06, 08, 10, 13 |
| 🟢 Doğrulanmış | **0** | Bağımsız teyit henüz yok |

> **Dürüst değerlendirme:** Bu proje bir **masa başı çalışmasıdır**. Hiçbir başlık "Doğrulanmış" değildir, çünkü bağımsız bir teyit (test, denetim, tatbikat) yapılmamıştır. Denetçinin ilk sorusu "bunu **işlettjiğinizi** gösterin" olacaktır. **Hedef:** 90 gün içinde her başlıkta **bir basamak yukarı**. En kritik iki başlık, emniyetle doğrudan ilgili **03 Safety Functions** ve **15 Verification/Test**'tir; 20 Ocak 2027 Makine Tüzüğü tarihi bunlara bağlıdır.

### 3.2 90 günlük plan (bir basamak yukarı)

| Gün | Eylem | Yükselen başlık |
|---|---|---|
| 0–30 | Acil hijyen (Faz 4 Adım 0); STB retrofit; paylaşılan hesapları kapat; gerçek makinenin bileşenleriyle SF1–SF10 SISTEMA hesabı (raporda referans setle yapılan hesap 03'ü zaten Var yaptı) | 07 → Var · 03 Doğrulanmış'a hazırlanır |
| 30–60 | DMZ + Jump Server + FW-3/FW-4; geri yükleme provası; tedarikçiden resmî SBOM | 02, 05 → Var · 12 → Var · 09 → Var |
| 60–90 | Hata enjeksiyon testleri (A1–A10) + SF validasyonu; CRA masa başı tatbikatı; CVE-2022-38465 yaması | 15 → Var · 13 → Doğrulanmış · 11 → Var |

### 3.3 Safety 4.0 RACI Matrisi

**Roller:** **Tasarım** = makine üreticisi Ar-Ge / proje mühendisliği · **OT** = fabrika OT/otomasyon mühendisliği · **IT** = kurumsal BT ve siber güvenlik · **Safety** = iş güvenliği / fonksiyonel emniyet sorumlusu · **Servis** = tedarikçi servis ekibi · **Üretim** = vardiya amiri + operatör · **Yönetim** = fabrika müdürü / genel müdür
**Kodlar:** **R** = yapan · **A** = nihai sorumlu (**satır başına tek**) · **C** = görüşü alınan · **I** = bilgilendirilen

| # | İş | Tasarım | OT | IT | Safety | Servis | Üretim | Yönetim | Lab |
|---|---|---|---|---|---|---|---|---|---|
| 1 | **Asset inventory** | R | R | C | C | C | I | **A** | 2 |
| 2 | **Remote access** | C | R | R | C | C | I | **A** | 2, 4 |
| 3 | **Patch / update** | C | R | C | C | C | I | **A** | 5 |
| 4 | **Safety change** (F-program, SF parametreleri) | C | C | C | **R** | C | I | **A** | 1, 4 |
| 5 | **Incident** (teknik müdahale) | C | R | R | C | C | R | **A** | 4 |
| 6 | **Risk assessment** | R | R | C | R | C | I | **A** | 3 |
| 7 | Safety function tasarım + PL doğrulama | R | C | — | **A** | C | I | I | 1 |
| 8 | Zone / Conduit + FW kuralları | C | R | R | C | I | — | **A** | 2 |
| 9 | Kullanıcı / rol yönetimi | — | R | R | C | C | I | **A** | 2 |
| 10 | SBOM üretimi ve teslimi | **A** | C | C | I | R | — | I | 5 |
| 11 | CVE değerlendirme (3 şart + VEX) | C | R | R | C | C | — | **A** | 5 |
| 12 | Backup & restore + prova | C | R | C | C | C | I | **A** | 4 |
| 13 | Fiziksel güvenli duruş (olay anında) | — | C | I | **A** | — | R | I | 4 |
| 14 | **CRA bildirimi** (24/72/14) — üretici tarafı | R | C | C | C | C | — | **A** | 6 |
| 15 | Müşteri güvenlik bülteni (Md. 14(8)) | R | C | C | C | R | I | **A** | 6 |
| 16 | **YZ model değişikliği** (OTA → üretim) | C | R | C | C | R | C | **A** | 7 |
| 17 | **Human Override** kararı (anlık) | — | I | — | I | — | **A/R** | I | 7 |
| 18 | YZ eşik / kural tabanı (R1–R12) değişikliği | C | R | C | C | C | C | **A** | 7 |
| 19 | Verification / test (SF + hata enjeksiyonu) | C | R | C | **A** | C | C | I | 1, 4, 7 |
| 20 | Evidence Pack bakımı | C | R | R | R | C | I | **A** | Tümü |

**RACI kalite kontrolü:**
- ✅ Her satırda **tam olarak bir A** var (20/20); **A'sı boş satır yok** → sahipsiz iş yok.
- ⚠️ **Yönetim 15 satırın A'sı.** Bu, sunumdaki çerçeveyle uyumlu, ama bir darboğaz riski taşır. Teknik ağırlıklı satırlarda (8, 11, 12) A'nın zamanla **OT müdürüne** devredilmesi önerilir.
- ✅ Emniyet satırlarında (7, 13, 19) A **Safety**'dedir. Emniyet kararı üretim veya maliyet baskısı altında verilmez.
- ✅ Satır 17'de A/R **Üretim**'dedir. Human Override bir **anlık saha kararıdır** ve uzaktan verilemez. Kuralları (satır 18) ise Yönetim onaylar.
- ✅ Satır 4'te Servis yalnızca **C**'dir. Tedarikçi emniyet değişikliğini **tek başına yapamaz** (C5 yolu, iki kişi kuralı).

---

## 4. Proje Özeti — 7 Laboratuvar, Tek Yöntem

| Lab | Çıktı | Kenar bantlama makinesindeki ana bulgu |
|---|---|---|
| 1 | Safety Function Map | 11 emniyet fonksiyonu; freze run-down → frenli duruş + duruş izlemeli kilit; STB'nin bilinçli olarak hardwired tutulması |
| 2 | Zone / Conduit | "3 varlık" → 27 varlık; Safety PLC ayrı zone (SL-3); uzaktan emniyet yazma asla |
| 3 | Risk Register | 4 profil × fiziksel sonuç; S=3 kuralıyla düşük skorlu yangın/ezilme senaryoları öne alındı |
| 4 | Secure Architecture | IPC tamamen ele geçse bile makine safe state'e gider (VE kapısı, A1–A10 kanıtı) |
| 5 | Vulnerability Decision | 4 "kritik" CVE'den 1'i gerçek; S7-1500 açığı Safety PLC'yi de kapsıyor |
| 6 | Incident Workflow | 24 s / 72 s / yama + 14 gün; T0 tanımı; Madde 14(7) ile CSIRT seçimi; müşteri bülteni |
| 7 | AI Fail-Safe Decision | Prediction ≠ Safety; 4 katmanlı hiyerarşi; 12 kural; fiziksel butonlu Human Override |

> **Tek cümlelik sonuç:** Kenar bantlama makinesinde bir siber saldırı **makineyi durdurabilir**, ama emniyet fonksiyonlarını Safety PLC ve STB üzerinde, IPC'den, uzak erişimden ve YZ'den bağımsız tuttuğumuz için **operatörü yaralayamaz**. Bu iddia, 90 günlük planın sonunda test kayıtlarıyla "Doğrulanmış" basamağına taşınmalıdır.
