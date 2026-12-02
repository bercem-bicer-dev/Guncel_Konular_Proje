# FAZ 3 · LAB 3 — Siber-Fiziksel Tehdit Modellemesi ve Safety 4.0 Risk Register
## Otomatik Kenar Bantlama Makinesi (Besleme Ünitesi dahil · AIMSAD kaynaklı)

> **Sürüm notu (güncelleme 2 Aralık 2026):** Bu dosya Lab 3'ün ilk çıktısıdır. Evidence Pack durumları bu lab bittiği andaki durumu gösterir. Sonradan yapılan düzeltmeler bu dosyaya işlendi; bütün labları birleştiren güncel değerler (kaynaklı PL hesapları, IEC 62443 SL-C, kanıt durumları, 5 yıllık log saklama) proje raporundadır.

> **Çıktı:** Risk Register · **Evidence Pack başlığı:** 04 Cyber Risk Assessment (durum: *Taslak*)
> **Girdi:** Faz 1 Safety Function Map (SF1–SF11) · Faz 2 envanteri (HW/SW/AC/KC/EX/DF kimlikleri) ve Zone/Conduit tasarımı
> **Hazırlanma tarihi:** 2 Aralık 2026
> **Değerlendirme durumu:** Skorlar **mevcut (as-is) mimariye** göre verilmiştir. Bu mimaride Faz 1–2'de önerilen hedef önlemler (bağımsız STB, Safety Zone, Jump Server vb.) **henüz uygulanmamıştır**; SWOT'taki "emniyet zincirlerinin standart PLC yazılımına bağımlı olması" zayıflığı mevcut durum varsayımıdır. Artık risk (residual) sütunu hedef mimariye göredir.

---

## 0. Yöntem

**Senaryo = 5 parça** (Bootcamp Lab 3): **Profil → Giriş kapısı → Eylem → Siber-fiziksel zincir → Fiziksel sonuç**

**Altın kural:** Zincir "veri çalındı" ile değil, **fiziksel bir sonuçla** biter. Bitmiyorsa bir adım daha gidilir.

**Safety 4.0 Risk Matrisi:** `Risk = L × S × E` (her biri 1–3, sonuç 1–27)

| Puan | **L** — Olasılık / istismar edilebilirlik | **S** — Fiziksel (safety) etki | **E** — Dışa açıklık (exposure) |
|---|---|---|---|
| **1** | Özel bilgi, uzun hazırlık, birden çok engel | Yaralanma yok; üretim/kalite kaybı | Yalnızca yerel/fiziksel erişim |
| **2** | Bilinen teknikler, bir engel aşılmalı | Tersinir yaralanma (hafif yanık, ezik) | İç ağdan veya tedarikçi kanalından erişilebilir |
| **3** | Varsayılan parola, hazır araç, otomatik tarama | **Kalıcı yaralanma / uzuv kaybı / yangın / ölüm** | İnternetten doğrudan erişilebilir |

**Bantlar:** Kritik 18–27 · Yüksek 9–17 · Orta 4–8 · Düşük 1–3
**Öncelik kuralı:** **S = 3 olan her senaryo, skoru ne olursa olsun listenin en üstüne çıkar.** İnsana zarar her zaman görünür kalır.

---

## 1. Dört Saldırgan Profili için 5 Adımlı Tehdit Senaryoları

### T1 — Fırsatçı Dış Saldırgan → Giyotin kesici beklenmedik tetiklenir → **parmak amputasyonu**

| Adım | İçerik |
|---|---|
| **① Profil** | **Fırsatçı dış saldırgan.** Hedef seçmez; internette açık endüstriyel cihaz arayan otomatik tarayıcı + hazır exploit/araç seti kullanır. Motivasyon: botnet, fidye, "ne olacak bakalım". |
| **② Giriş kapısı** | **EX01 — 4G uzak bakım modülü** (HW12): web yönetim arayüzü 443 internete açık, **varsayılan `admin` parolası** (AC10), 2021'den beri güncellenmemiş firmware (SW11). |
| **③ Eylem** | Tarayıcı router'ı bulur, varsayılan parolayla girer. Router LAN tarafı **düz Machine Zone ağına** bağlı olduğu için (Faz 2, bulgu 2) TCP/102 (S7) taraması yapar ve **erişim koruması olmayan normal PLC'yi** (AC06) bulur. Hazır bir S7 aracıyla PLC'yi STOP/RUN yapar ve çıkışları **force** eder. |
| **④ Siber-fiziksel zincir** | Mevcut mimaride giyotin kapağı **normal PLC'nin standart girişine** bağlıdır (SF6 henüz emniyet yolunda değil). Operatör yeni bant rulosunu takmak için giyotin kapağını açmış ve bandı kesim bölgesinden geçiriyor. PLC açık kapağı "görür" ama force edilmiş çıkış bu mantığı ezer: **giyotin pnömatik valfi tetiklenir**. Pnömatik enerji tahliye edilmediği için bıçak tam kuvvetle iner. |
| **⑤ Fiziksel sonuç** | 🔴 **Operatörün parmak(lar)ının giyotin bıçağıyla kesilmesi — kalıcı uzuv kaybı.** |
| **STRIDE** | Elevation of Privilege (varsayılan parola) → Tampering (çıkış force) |
| **İlgili SF / varlık** | SF6, SF10 · HW12, HW01, AC06, AC10, EX01 |

### T2 — Meraklı İçeriden → Besleme ayar modunda güvenli hız limiti kaldırılır → **elin besleme zincirine çekilmesi**

| Adım | İçerik |
|---|---|
| **① Profil** | **Meraklı içeriden.** Kötü niyetli değil; yetkisini aşan bir bakım teknisyeni. Motivasyon: "Ayar modunda zincir çok yavaş ilerliyor, panel kalınlığı ayarı 20 dakika sürüyor, hızlandırayım." |
| **② Giriş kapısı** | **EX06 — Pano kapısındaki açık servis Ethernet soketi** + **AC08 — servo sürücü web arayüzünün fabrika parolası** (sürücü kılavuzunda yazılı, internette PDF olarak bulunuyor). |
| **③ Eylem** | Teknisyen dizüstünü pano soketine takar, besleme zinciri servo sürücüsünün (HW06) web arayüzüne girer. Entegre emniyet menüsünde **SLS (güvenli sınırlı hız) limitini 2 m/dk'dan 25 m/dk'ya** yükseltir. Aynı oturumda "rahatsız edici duruşlar" nedeniyle **SS1 izleme toleransını** da genişletir. Değişiklik kaydı tutulmaz (paylaşılan hesap, log yok). |
| **④ Siber-fiziksel zincir** | Sürücüdeki emniyet parametre seti değişti ama **Safety PLC bunu fark etmez** (sürücü parametre CRC'si izlenmiyor, SF11 yok). Haftalar sonra başka bir vardiyada, başka bir teknisyen besleme ünitesinde ayar modunda (SF8) **kapak açık + basılı tutmalı jog** ile panel hizalaması yapıyor. Jog komutuyla zincir beklenen 2 m/dk yerine **25 m/dk** ile hareket eder. Teknisyen elini çekecek zamanı bulamaz. |
| **⑤ Fiziksel sonuç** | 🔴 **El/parmakların paletli besleme zinciri ile üst baskı kayışı arasına çekilmesi — ezilme, kırık, olası amputasyon.** Değişikliği yapan kişi ile yaralanan kişi farklıdır, bu yüzden kök neden haftalarca bulunamaz. |
| **STRIDE** | Tampering (emniyet parametresi) + Repudiation (paylaşılan hesap, log yok) |
| **İlgili SF / varlık** | SF3, SF8, SF11 · HW06, AC08, EX06, DF02 |

### T3 — Tedarik Zinciri Saldırganı → Freze kapak kilidinin duruş eşiği yükseltilir → **koruma açıkken dönen freze bıçağı**

| Adım | İçerik |
|---|---|
| **① Profil** | **Tedarik zinciri saldırganı.** Doğrudan bu fabrikayı değil, **makine tedarikçisini** hedefler. Tek bir tedarikçiyi ele geçirmek, o tedarikçinin onlarca müşterisine erişim verir. |
| **② Giriş kapısı** | **EX02 — Tedarikçi bulut uzak erişim portalı** (sürekli bağlı ters tünel) + **SW06 — imzasız tedarikçi IPC yazılımı "EdgeMaster"** (güncellemeleri portaldan otomatik iner). Tedarikçi portal hesabı 6 teknisyen arasında paylaşılıyor ve MFA yok (AC11). |
| **③ Eylem** | Saldırgan bir tedarikçi teknisyenine oltalama yapar, paylaşılan portal hesabını ele geçirir ve **truva atlı bir "EdgeMaster v3.2" güncellemesi** yayınlar. Güncelleme IPC'ye (HW05) yüklenir. Kötücül kod, IPC'de kurulu mühendislik bileşenlerini ve tedarikçinin IPC üzerinde bıraktığı proje dosyasını kullanır (F-parola KC07 proje içinde saklı). |
| **④ Siber-fiziksel zincir** | IPC'nin iki ağ kartı köprüsü üzerinden (Faz 2, bulgu 3) Safety PLC'ye **değiştirilmiş F-program indirilir** (DF01). Değişiklik: ön freze kapak kilidinin (SF2) **duruş izleme eşiği 10 d/dk → 3.000 d/dk**, kilit gecikmesi 12 s → 1 s. **Yeni F-imza (CRC) referansı da aynı anda yazılır**, böylece Safety PLC kendini "geçerli" kabul eder. Makine normal üretmeye devam eder; hiçbir alarm yoktur. |
| **⑤ Fiziksel sonuç** | 🔴 Operatör, panel sıkışmasını gidermek veya talaşı temizlemek için makineyi durdurup ön freze kapağını açar. Motorlar 9.000 d/dk'dan yavaşlarken (fren devrede ama run-down sürüyor) **kilit 1 saniyede açılır**. Operatör elini kapağın içine uzatır. **Hâlâ dönen elmas uçlu freze bıçağıyla temas → el/parmak amputasyonu.** |
| **STRIDE** | Spoofing (tedarikçi kimliği) → Tampering (F-program) → Elevation of Privilege |
| **İlgili SF / varlık** | SF2, SF3, SF11 · HW05, HW02, SW02, SW06, AC11, KC07, EX02, DF01 |

### T4 — Hedefli Saldırgan → Tutkal kazanı termal kaçak + emiş kilidi devre dışı + HMI maskeleme → **makine içi yangın**

| Adım | İçerik |
|---|---|
| **① Profil** | **Hedefli saldırgan.** Bu mobilya üreticisini özellikle seçmiş, kaynaklı bir grup (ör. büyük bir ihracat siparişi öncesi sabotaj veya fidye öncesi baskı). Sabırlı keşif yapar, haftalarca iz bırakmadan ilerler. |
| **② Giriş kapısı** | **Z1 Enterprise IT üzerinden:** üretim planlama çalışanına hedefli oltalama → AD kimlik bilgileri. Mevcut mimaride ERP/MES ile IPC arasında **DMZ yoktur**; OPC UA **anonim erişime açıktır** (EX03, AC12). Ön keşif için IPC'nin buluta gönderdiği **telemetri verileri** (DF09; sıcaklık profilleri, vardiya düzeni, alarm geçmişi) de kullanılır. |
| **③ Eylem** | Saldırgan IT ağından anonim OPC UA ile IPC'ye bağlanır. Üç değişikliği **gece vardiyasına** zamanlar: **(a)** reçetedeki (DF05) tutkal set sıcaklığını 200 °C'den **280 °C'ye** çıkarır ve PID kontrolörün (HW08) Modbus üzerinden yazılabilen **yazılımsal üst alarm limitini kapatır** (DF07); **(b)** talaş emiş kilidinin (SF9) akış eşiğini sıfırlar ve emiş fanını kapatır; **(c)** HMI'ya giden sıcaklık ve emiş değerlerini **sabit "normal" değerlerle** değiştirir (operatör maskeleme). |
| **④ Siber-fiziksel zincir** | Mevcut mimaride aşırı sıcaklık koruması **yalnızca yazılımsal** alarm limitindedir (bağımsız STB yok). EVA tutkalı 250 °C üzerinde bozunur, yoğun duman ve yanıcı buhar çıkarır. Emiş kapalı olduğu için freze ünitelerinden gelen **ince ahşap tozu** kazanın etrafında ve makine gövdesinde birikir. HMI ekranı "200 °C · emiş OK" gösterdiği için gece operatörü fark etmez. |
| **⑤ Fiziksel sonuç** | 🔴 **Tutkal kazanında termal kaçak → tutkal buharı ve biriken ahşap tozunun tutuşması → makine içi yangın**, emiş kanalına yayılma riski. Operatör tutkal granülü eklemek için kapağı açtığında **sıcak tutkal sıçraması → 2./3. derece yanık**. Toz bulutu oluşursa **toz patlaması**. |
| **STRIDE** | Spoofing (AD kimliği) → Tampering (reçete, limit) → Information Disclosure (telemetri keşfi) → **Tampering of display** (HMI maskeleme) |
| **İlgili SF / varlık** | SF5, SF9 · HW05, HW08, AC12, EX03, DF05, DF07, DF09 |

---

## 2. Altın Kural Uygulaması — "Veri sızdı"da durmamak

| Ara durumda kalan (yanlış) senaryo | "Bir adım daha" ile fiziksel sonuç (doğru) |
|---|---|
| "Saldırgan 4G router'a girdi." (T1) | → PLC çıkışını force etti → giyotin açık kapakla indi → **parmak kesildi** |
| "Sürücü parametresi değişti." (T2) | → ayar modunda zincir 12× hızlı → **el zincire çekildi** |
| "Tedarikçi portal hesabı sızdırıldı." (T3) | → truva atlı güncelleme → F-program değişti → **kapak dönen bıçakla açıldı** |
| "Telemetri verisi ve AD parolası çalındı." (T4) | → keşif → reçete + limit + emiş + HMI maskeleme → **yangın ve yanık** |
| "PROFINET ağına DoS yapıldı." (R5) | → PROFIsafe watchdog → **safe state** (makine durdu). Fiziksel zarar **yok**. Bu bir **kullanılabilirlik** bulgusudur, emniyet bulgusu değildir. Fail-safe tasarımın çalıştığını gösterir. |

> **Ortak ders:** Dört senaryonun dördü de **emniyet fonksiyonunu sessizce zayıflatarak** fiziksel sonuca ulaşıyor. Hiçbiri makineyi "durdurarak" zarar vermiyor. Saldırganın hedefi korumayı değiştirmek, durdurmak değil.

---

## 3. Saldırı Ağacı — En yüksek öncelikli senaryo (T1)

```
                         ┌──────────────────────────────────────────┐
                         │ HEDEF: Giyotin açık kapakla tetiklenir    │
                         │ → parmak amputasyonu (S=3)               │
                         └────────────────────┬─────────────────────┘
                                              │ VE
              ┌───────────────────────────────┼───────────────────────────────┐
              ▼                               ▼                               ▼
   ┌────────────────────┐        ┌────────────────────────┐        ┌────────────────────────┐
   │ PLC'ye ağ erişimi   │        │ PLC yazma yetkisi       │        │ Giyotin kapağı emniyet │
   │ (VEYA)              │        │ (VEYA)                  │        │ yolunda DEĞİL          │
   │ • 4G router [T1]    │        │ • Erişim koruması yok   │        │ • Normal PLC girişinde │
   │ • Pano soketi       │        │   (AC06) ✔ mevcut       │        │   ✔ mevcut             │
   │ • IPC köprüsü       │        │ • Çalınmış parola       │        │                        │
   └─────────┬──────────┘        └───────────┬────────────┘        └───────────┬────────────┘
             │                               │                                 │
     ✂ Kesici önlem:                 ✂ Kesici önlem:                    ✂ KESİCİ ÖNLEM (en güçlü):
     Router DMZ'de,                  PLC "tam koruma"                   SF6 Safety PLC'ye taşınır;
     Jump Server + MFA               + parola                           kapak açıkken pnömatik enerji
                                                                        DONANIMSAL tahliye edilir
```

> **Ağaçtan çıkan ders:** VE kapısındaki üç daldan **yalnızca birini** kesmek zinciri kırar. Siber önlemler (sol ve orta dal) olasılığı düşürür. **Emniyet önlemi (sağ dal) ise zinciri saldırgan ne kadar başarılı olursa olsun kırar.** Bu, Bootcamp'in "en güçlü tek yatırım" ilkesidir.

---

## 4. Safety 4.0 Risk Register

### 4.1 Önceliklendirilmiş Register (S = 3 senaryolar en üstte)

| Öncelik | ID | Profil | Senaryo özeti | Fiziksel sonuç | **L** | **S** | **E** | **Skor** | Bant | Öncelik gerekçesi |
|---|---|---|---|---|---|---|---|---|---|---|
| **1** | **T1** | Fırsatçı dış | 4G router varsayılan parola → korumasız PLC → çıkış force → giyotin tetiklenir | Parmak amputasyonu | 3 | **3** | 3 | **27** | 🔴 **Kritik** | S=3 + en yüksek skor |
| **2** | **T3** | Tedarik zinciri | Truva atlı IPC güncellemesi → F-program + CRC değiştirilir → freze kapak kilidi erken açılır | El amputasyonu | 2 | **3** | 2 | **12** | 🟠 Yüksek | S=3 |
| **3** | **R6** | Fırsatçı dış / Meraklı içeriden | HMI/IPC'den yazılımsal **reset** (SF10 yazılımda) → bakım personeli frezeler arasındayken makine yeniden başlar | Kesme / ezilme | 2 | **3** | 2 | **12** | 🟠 Yüksek | S=3 |
| **4** | **T4** | Hedefli | IT oltalama → anonim OPC UA → tutkal 280 °C + alarm kapalı + emiş kapalı + HMI maskeleme | Yangın, yanık, toz patlaması | 1 | **3** | 2 | **6** | 🟡 Orta | **S=3 → skora rağmen üst öncelik** |
| **5** | **T2** | Meraklı içeriden | Pano soketi + sürücü varsayılan parola → SLS 2→25 m/dk | El zincire çekilir, ezilme | 2 | **3** | 1 | **6** | 🟡 Orta | **S=3 → skora rağmen üst öncelik** |
| 6 | **R7** | Tedarik zinciri | Kamera OTA ile bozuk YZ modeli → panel sıkışmasını/eğik beslemeyi "OK" sınıflandırır → panel uç kesmede fırlar | Fırlayan parça, ezik/kırık | 1 | 2 | 2 | **4** | 🟡 Orta | S=2 · Lab 7'ye girdi |
| 7 | **R5** | Fırsatçı dış | IPC'deki zararlı yazılım PROFINET'te yayın fırtınası → PROFIsafe watchdog | **Safe state** — üretim duruşu, yaralanma yok | 2 | 1 | 2 | **4** | 🟡 Orta | S=1 · kullanılabilirlik bulgusu |

> **Kuralın etkisi:** Salt skora göre sıralansaydı T4 ve T2 (6 puan), R7 ve R5 (4 puan) ile aynı bölgede kalırdı. **S=3 kuralı** onları kalite/kullanılabilirlik risklerinin önüne taşır. Düşük olasılıklı ama yangın veya uzuv kaybıyla biten bir senaryo, yüksek olasılıklı bir üretim duruşundan önce ele alınır.

### 4.2 Teknik Önlemler (Mitigation) ve Artık Risk

**Katman mantığı:** 🛡️ **E** = emniyet (zinciri donanımsal kırar) · 🔐 **S** = siber (olasılık/açıklığı düşürür) · 📋 **Y** = yönetişim (kanıt, süreç)

| ID | Önlemler | Katman | Bağlı Lab | Artık L | Artık S | Artık E | **Artık skor** | Değişim |
|---|---|---|---|---|---|---|---|---|
| **T1** | **1.** SF6'yı Safety PLC'ye taşı: giyotin kapak switch'i F-DI'a, çift gövdeli pnömatik tahliye + bıçak kilitleme valfi F-DQ'dan (PLr d). **2.** 4G router'ı DMZ'ye taşı, web arayüzünü internete kapat, firmware güncelle, varsayılan parolayı değiştir. **3.** PLC erişim korumasını "tam koruma" + parolaya al; force işlevini yerel anahtar şaltere bağla. **4.** C3 allow-list: DMZ'den PLC'ye yalnızca Jump Server. | 🛡️ 🔐 | Lab 1, 2, 4 | 1 | 3 | 1 | **3** | 27 → 3 🟢 |
| **T3** | **1.** **SF11:** F-imza (CRC) referansını Safety PLC dışında, **yazılamaz** bir yerde sakla (mühür etiketi + teknik dosya); her start'ta karşılaştır, uyuşmazlıkta start engeli. **2.** Safety PLC'ye yazma yalnızca **C5** (anahtar şalter + 2 kişi). C4'te DPI ile tüm F-yazma komutlarını engelle. **3.** F-parolayı (KC07) IPC/proje dosyalarından çıkar, müşteri + tedarikçi çift anahtar. **4.** Tedarikçi güncellemelerini imza doğrulamalı, DMZ'de karantinadan geçirerek yükle; SBOM iste. **5.** IPC'nin ikinci ağ kartını kaldır. **6.** Tedarikçi portalında kişisel hesap + MFA (sözleşme şartı). **7.** Kapak kilidi duruş izlemesini sürücüden bağımsız ek bir **mekanik/endüktif duruş sensörüyle** doğrula. | 🛡️ 🔐 📋 | Lab 2, 4, 5 | 1 | 3 | 1 | **3** | 12 → 3 🟢 |
| **R6** | **1.** Reset'i yalnızca **fiziksel buton** yap; tehlike bölgesi dışında, makineyi gören bir konumda (ISO 14118, ISO 13849 manuel reset). HMI'dan reset komutunu Safety PLC'de yok say. **2.** Bakım personeline **kişisel kilit (LOTO)** + kapakta "içeride kişi var" mandal kilidi. **3.** Uzak oturumlarda HMI kontrol yetkisi yok, yalnızca görüntüleme. | 🛡️ 🔐 | Lab 1, 4 | 1 | 3 | 1 | **3** | 12 → 3 🟢 |
| **T4** | **1.** **Bağımsız STB** (EN 14597, hardwired, manuel reset), örn. 230 °C'de ısıtıcı kontaktörünü keser (SF5, PLr d). **2.** Emiş akış kilidini (SF9) Safety PLC'ye al; akış yoksa frezeler başlamaz/durur. **3.** IT ile OT arasına DMZ + OPC UA broker; anonim erişimi kapat, sertifika + kullanıcı. **4.** Tutkal sıcaklık set değerine **reçete düzeyinde üst sınır** (ör. maks. 220 °C) koy ve PLC'de doğrula. **5.** HMI maskelemesine karşı: kritik değerler için **bağımsız yerel gösterge** (STB'nin kendi ekranı, emiş basınç manometresi). **6.** Telemetriyi azalt ve DMZ proxy'den geçir; SIEM'de gece saatinde reçete değişikliği alarmı. **7.** Makine içi kıvılcım/yangın algılama + söndürme (talaş kanalında). | 🛡️ 🔐 📋 | Lab 1, 2, 6 | 1 | 3 | 1 | **3** | 6 → 3 🟢 |
| **T2** | **1.** Sürücü web arayüzlerini kapat; emniyet parametre setini kilitle ve **sürücü emniyet CRC'sini Safety PLC'de izle** (SF11 kapsamı). **2.** Pano servis soketini devre dışı bırak veya 802.1X; panoyu kilitle. **3.** Paylaşılan `bakim` hesabını kaldır; kişisel hesap. **4.** Emniyet parametre değişikliği = **değişiklik yönetimi** (EP 14) + fonksiyon testi (EP 15). **5.** Ayar modu SLS değerini sürücüden bağımsız bir **enkoder ile Safety PLC'de** ikinci kez denetle. | 🛡️ 🔐 📋 | Lab 1, 2 | 1 | 3 | 1 | **3** | 6 → 3 🟢 |
| **R7** | **1.** YZ kararını emniyet zincirinin **dışında** tut: panel sıkışma/eğiklik algılamasını ayrı bir **deterministik sensör** (ışık bariyeri, panel uzunluk ölçümü) ile yap. **2.** Model güncellemeleri imzalı, DMZ deposundan, bakım penceresinde, **doğrulama seti** ile kabul. **3.** Güven eşiği altında → dur, insana sor (Lab 7). **4.** Uç kesme bölgesinde sabit koruyucu (fırlayan parça). | 🛡️ 🔐 | Lab 7 | 1 | 2 | 1 | **2** | 4 → 2 🟢 |
| **R5** | **1.** Mevcut fail-safe davranışını **koru** (watchdog → safe state doğru tasarım). **2.** Kullanılabilirlik için: switch'te broadcast/storm control, VLAN ayrımı, IPC'de uygulama beyaz listesi. **3.** Safe state sonrası **kontrollü yeniden başlatma** prosedürü (tutkalın kazanda donmaması için ısıtma bekleme modu). | 🔐 📋 | Lab 2 | 1 | 1 | 1 | **1** | 4 → 1 🟢 |

> **Neden S düşmüyor?** S, tehlikenin kendi şiddetidir; giyotin bıçağı hâlâ parmak keser, tutkal hâlâ 200 °C'dir. Önlemler **L'yi** (istismar zorluğu) ve **E'yi** (dışa açıklık) düşürür. 🛡️ emniyet önlemleri ise siber zinciri **donanımsal olarak koparır**: saldırgan her siber engeli aşsa bile fiziksel sonuca ulaşamaz. Bu yüzden her S=3 senaryoda en az bir 🛡️ önlem zorunlu tutulmuştur.

### 4.3 Önlem önceliği — "İlk 30 gün"

| Sıra | Önlem | Kapattığı senaryolar | Maliyet / çaba |
|---|---|---|---|
| 1 | 4G router'ı internete kapat + varsayılan parolaları değiştir (router, sürücü, switch, HMI, IPC) | T1, T2, R6 | Çok düşük, aynı gün |
| 2 | PLC erişim koruması + force işlevini kilitle | T1 | Düşük |
| 3 | Bağımsız STB tak (tutkal kazanı) | T4 | Düşük donanım maliyeti |
| 4 | SF6 (giyotin) ve SF9 (emiş) Safety PLC'ye taşı; reset fiziksel butona | T1, T4, R6 | Orta, yeniden doğrulama gerektirir |
| 5 | F-imza referansını dış kayda al + başlangıç CRC kontrolü (SF11) | T3, T2 | Orta |
| 6 | DMZ + Jump Server + MFA (Lab 4) | T1, T3, T4 | Orta–yüksek |

### 4.4 Evidence Pack durumu (Lab 3 sonrası)

| EP | Başlık | Durum | Not |
|---|---|---|---|
| 04 | Cyber Risk Assessment | **Taslak** | 7 senaryo, L×S×E, artık risk; yıllık ve her mimari değişiklikte güncellenecek |
| 03 | Safety Functions | Taslak → **güncellenmeli** | SF6, SF9, SF10 emniyet yoluna taşınmalı; SF11 kapsamına sürücü CRC'si eklenmeli |
| 14 | Change Management | Yok | T2 ve T3 doğrudan bu başlığın eksikliğinden doğuyor |
