# FAZ 5 · LAB 5 — SBOM ve CVE Zafiyet Karar Analizi
## Otomatik Kenar Bantlama Makinesi (Besleme Ünitesi dahil · AIMSAD kaynaklı)

> **Sürüm notu (güncelleme 2 Aralık 2026):** Bu dosya Lab 5'in ilk çıktısıdır. Evidence Pack durumları bu lab bittiği andaki durumu gösterir. Sonradan yapılan düzeltmeler bu dosyaya işlendi; bütün labları birleştiren güncel değerler (kaynaklı PL hesapları, IEC 62443 SL-C, kanıt durumları, 5 yıllık log saklama) proje raporundadır.

> **Çıktı:** Vulnerability Decision · **Evidence Pack başlıkları:** 08 Software/Firmware Inv. · 09 SBOM · 10 Vulnerability Records · 11 Patch/Update Records
> **Girdi:** Faz 2 Kategori 2 envanteri (SW01–SW13) · Faz 3 Risk Register · Faz 4 hedef mimari (Z0–Z4)
> **Hazırlanma tarihi:** 2 Aralık 2026
> **Not:** SBOM'daki bileşen/sürüm eşleşmeleri bu makine sınıfı için **örnek konfigürasyondur**. CVE kayıtları **gerçektir** (NVD / CISA / üretici bültenleri). Sahada SBOM, tedarikçiden CycloneDX/SPDX formatında talep edilip ikili analizle doğrulanmalıdır.

---

## 0. Kavramlar

| Terim | Anlamı | Bu makinedeki karşılığı |
|---|---|---|
| **SBOM** | Yazılım malzeme listesi: hangi bileşen, hangi sürüm, kimden | IPC, HMI, PLC, Safety PLC, router, sürücü, kamera yazılımları |
| **CVE** | Bilinen bir açığın benzersiz kimliği (CVE-YYYY-NNNNN) | Aşağıda 2 ana + 2 eleme örneği |
| **CVSS** | Açığın 0–10 arası **genel** ciddiyet puanı | Makinemizdeki **fiziksel** etkiyi söylemez → L×S×E ile birleştirilir |
| **VEX** | "Bu CVE ürünümüzü etkiliyor mu?" beyanı (affected / not_affected / fixed / under_investigation) | Her karar bir VEX kaydı olarak EP 10'a yazılır |

> **Bootcamp kuralı:** Bir CVE sizi ancak **üç şart birlikte** sağlanırsa etkiler: (1) bileşen sizde **VAR**, (2) o **SÜRÜM** etkileniyor, (3) açık **ULAŞILABİLİR**. SBOM olmadan bu üç soruya cevap verilemez.

---

## 1. SBOM — Otomatik Kenar Bantlama Makinesi Kontrol Ünitesi

| # | Bileşen | Sürüm | Tedarikçi | Lisans | Bulunduğu varlık / Zone | Tür | Kritik seviye | Gerekçe | Not |
|---|---|---|---|---|---|---|---|---|---|
| C01 | **SIMATIC S7-1500 CPU firmware** (normal PLC) | **V2.9.1** | Siemens | Tescilli | HW01 · Z3 | PLC firmware | 🔴 **Kritik** | Tüm üretim hareketlerinin mantığı | Envanterde "V2.9.x" → tam sürüm okundu |
| C02 | **SIMATIC S7-1500F CPU firmware** (Safety PLC) | **V2.9.1** | Siemens | Tescilli | HW02 · **Z4** | Emniyet firmware | 🔴 **Kritik** | SF1–SF11 mantığı | C01 ile **aynı ürün ailesi** |
| C03 | **Windows 10 IoT Enterprise LTSC 2019** (build 17763) | 1809 LTSC | Microsoft | Tescilli (OEM) | HW05 IPC · Z3 | İşletim sistemi | 🟠 Yüksek | Dijital kesişim noktası | Son yama tarihi **bilinmiyor** |
| C04 | **EdgeMaster SCADA** (tedarikçi makine yazılımı) | 3.1.0 | Makine tedarikçisi | Tescilli | HW05 · Z3 | Uygulama | 🟠 Yüksek | Reçete, Modbus, OPC UA, telemetri | **İmzasız**; iç SBOM tedarikçiden istendi |
| C05 | ↳ **libmodbus** (EdgeMaster içinde, statik bağlı) | **3.1.4** | Açık kaynak (S. Raimbault) | LGPL-2.1+ | HW05 · Z3 | Haberleşme kütüphanesi | 🟠 Yüksek | Tutkal sıcaklık kontrolörüyle konuşur (DF07) | İkili analizle tespit edildi |
| C06 | ↳ **open62541** OPC UA yığını (EdgeMaster içinde) | 1.2.6 | Açık kaynak (open62541 projesi) | MPL-2.0 | HW05 · Z3 | Haberleşme kütüphanesi | 🟠 Yüksek | MES reçete akışı (DF05) | Anonim erişim açık (AC12) |
| C07 | ↳ **OpenSSL** (EdgeMaster + MQTT istemcisi) | 1.1.1w | OpenSSL Project | OpenSSL / SSLeay | HW05 · Z3 | Kripto kütüphanesi | 🟡 Orta | Telemetri TLS (DF09) | ⚠️ **1.1.1 serisi ömrünü tamamladı (EOL)** |
| C08 | **HMI Panel işletim sistemi** (gömülü Linux) | kernel 4.19.x (Yocto) | HMI üreticisi | GPL-2.0 (kernel) | HW04 · Z3 | RTOS / gömülü OS | 🟡 Orta | Operatör arayüzü | — |
| C09 | ↳ **HMI web sunucusu** (lighttpd) | 1.4.55 | Açık kaynak | BSD-3-Clause | HW04 · Z3 | Web sunucusu | 🟠 Yüksek | Port 80 açık (Faz 2) | Lab 4'te HTTPS'e/kapatmaya gidiyor |
| C10 | **Uzak erişim istemcisi — OpenVPN** (4G router içinde) | 2.4.9 | OpenVPN Inc. | GPL-2.0 | HW12 · Z2 (taşındı) | VPN istemcisi | 🔴 **Kritik** | En riskli kapı (EX01) | Router FW v1.3 (2021) |
| C11 | **UltraVNC sunucusu** | 1.2.4 | uvnc | GPL-2.0 | HW05 IPC · Z3 | Uzak masaüstü | 🟠 Yüksek | Kayıtsız uzak erişim | **Kaldırılacak** (Lab 4) |
| C12 | **Servo sürücü firmware + emniyet modülü** | 4.7 | Sürücü üreticisi | Tescilli | HW06 · Z3 | Sürücü firmware | 🔴 **Kritik** | SS1/SLS (SF3, SF8) | Web arayüzü kapatılıyor |
| C13 | **YZ çıkarım motoru — ONNX Runtime** (kamera edge) | 1.14.1 | Microsoft (açık kaynak) | MIT | HW13 · Z3a | YZ çalışma ortamı | 🟡 Orta | Kalite kararı (Lab 7) | Model v0.9 ayrı izleniyor |

**SBOM'dan çıkan ilk üç bulgu (CVE'ye bakmadan önce):**
1. **C01 ve C02 aynı firmware ailesinde.** Normal PLC'yi etkileyen bir S7-1500 açığı **Safety PLC'yi de etkileyebilir**. "Safety PLC ayrı cihaz, o yüzden güvende" varsayımı yanlış; ayrı olan **zone**dur, kod tabanı değil.
2. **C07 OpenSSL 1.1.1 ömrünü tamamlamış.** Yeni açıklar artık ücretsiz yama almayacak. CRA'nın destek süresi ve güvenlik güncellemesi beklentisi açısından tedarikçiye yükseltme şartı konmalı.
3. **C05–C07 tedarikçi yazılımının içinde gizli.** Bu üç kütüphane "EdgeMaster" adlı tek bir varlığın içinde duruyordu ve Faz 2 envanterinde **hiç görünmüyordu**. SBOM olmasaydı aşağıdaki libmodbus CVE'si hiç sorulamazdı.

### 1.1 Örnek SBOM kaydı (CycloneDX 1.5, kısaltılmış)

```json
{
  "bomFormat": "CycloneDX",
  "specVersion": "1.5",
  "metadata": {
    "component": { "type": "device", "name": "Otomatik Kenar Bantlama Makinesi", "version": "SN-2026-0412" }
  },
  "components": [
    {
      "type": "firmware", "bom-ref": "C02",
      "supplier": { "name": "Siemens" },
      "name": "SIMATIC S7-1500F CPU firmware", "version": "V2.9.1",
      "properties": [ { "name": "zone", "value": "Z4-Safety" }, { "name": "criticality", "value": "critical" } ]
    },
    {
      "type": "library", "bom-ref": "C05",
      "name": "libmodbus", "version": "3.1.4",
      "purl": "pkg:generic/libmodbus@3.1.4",
      "licenses": [ { "license": { "id": "LGPL-2.1-or-later" } } ],
      "properties": [ { "name": "parent", "value": "C04 EdgeMaster 3.1.0" }, { "name": "linkage", "value": "static" } ]
    }
  ]
}
```

---

## 2. Üç Şartlı CVE Etki Analizi

### 2.1 Karar kuralı

```
                 ┌───────────────────────────┐
  CVE geldi ───► │ Şart 1: Bileşen bizde VAR? │── Hayır ──► KAPAT (VEX: not_affected – component_not_present)
                 └─────────────┬─────────────┘
                               │ Evet
                 ┌─────────────▼───────────────┐
                 │ Şart 2: Sürüm ETKİLENİYOR?   │── Hayır ──► KAPAT (VEX: not_affected – version)
                 └─────────────┬───────────────┘
                               │ Evet
                 ┌─────────────▼─────────────────────────┐
                 │ Şart 3: Zafiyetli kod yolu ULAŞILABİLİR?│── Hayır ──► 🔵 İZLEME
                 │ (ağ / fiziksel port / kod yolu)        │            (VEX: vulnerable_code_not_in_execute_path)
                 └─────────────┬─────────────────────────┘
                               │ Evet
                 ┌─────────────▼──────────────────────────────────┐
                 │ Fiziksel etki S=3 VE ulaşılabilirlik dışarıdan  │── Evet ──► 🔴 ACİL: 24 s içinde telafi edici kontrol
                 │ VE telafi edici kontrol mümkün değil?           │            + mümkünse acil yama
                 └─────────────┬──────────────────────────────────┘
                               │ Hayır (telafi mümkün)
                               ▼
                 🟠 TELAFİ EDİCİ KONTROL (hemen) + PLANLI YAMA (bakım penceresi, emniyet yeniden doğrulamasıyla)
```

> **Neden OT'de "hemen yamala" varsayılan değil?** Bu makinede PLC/Safety PLC firmware güncellemesi **üretim duruşu** ve **emniyet fonksiyonlarının yeniden doğrulanmasını** (ISO 13849-2, EP 15) gerektirir. Aceleyle yapılan bir güncelleme emniyet konfigürasyonunu bozarsa, yama zafiyetin kendisinden daha tehlikeli olabilir. Bu yüzden önce **ulaşılabilirlik kesilir**, sonra yama planlanır.

---

### 2.2 CVE #1 — CVE-2022-38465 · SIMATIC S7-1500 global özel anahtar zafiyeti

| Alan | Değer |
|---|---|
| **CVE** | CVE-2022-38465 (Siemens SSA-568427, CISA ICSA-22-286-04) |
| **CVSS v3.1** | **9.3 Kritik** — `AV:L/AC:L/PR:N/UI:N/S:C/C:H/I:H/A:H` |
| **Zayıflık** | CWE-522 — Yetersiz korunan kimlik bilgisi |
| **Özet** | S7-1200/S7-1500 CPU'larına gömülü **ortak (global) özel anahtar** yeterince korunmuyor. Bu anahtar eski tip (legacy) gizli konfigürasyon verisi koruması ve **eski tip PG/PC–HMI haberleşmesi** için kullanılıyor. Saldırgan anahtarı aynı aileden herhangi bir CPU'dan çıkarırsa, o ailedeki **tüm** cihazların eski tip korumasını aşabilir. |
| **Etkilenen sürüm** | S7-1500 CPU ailesi (ilgili ET200 CPU'ları dahil) **V2.9.2 öncesi tüm sürümler** |
| **Etkilenen SBOM satırları** | **C01** (normal PLC) **ve C02** (Safety PLC) |

**Üç şart:**

| # | Soru | Cevap | Kanıt (nasıl doğrulandı?) |
|---|---|---|---|
| **1** | Bu bileşen makinemizde mevcut mu? | ✅ **EVET, iki kez.** Normal PLC (HW01) ve Safety PLC (HW02) S7-1500 ailesinden. | SBOM C01/C02; CPU üzerindeki sipariş numarası; mühendislik yazılımında "Online & Diagnostics" ekranı |
| **2** | Kullanılan sürüm bu zafiyetten etkileniyor mu? | ✅ **EVET.** Her iki CPU **V2.9.1**; düzeltme V2.9.2 ile geldi. | Firmware sürümü çevrimiçi okundu (salt-okunur, Jump Server oturumu kaydıyla) |
| **3** | Zafiyete ağ veya fiziksel port üzerinden ulaşılabiliyor mu? | ⚠️ **Mevcut mimaride EVET; hedef mimaride KISMEN.** Vektör "AV:L": anahtar, saldırganın **kendi satın aldığı** bir CPU'dan yerel olarak çıkarılabilir, bu da anahtarı fiilen herkesin erişebileceği bir sır yapar. Elde edilen anahtarı **bizim** PLC'mize karşı kullanmak için TCP/102 (S7) üzerinden eski tip haberleşmeye ağ erişimi gerekir. **Mevcut:** 4G router → düz ağ → TCP/102 internetten dolaylı olarak erişilebilir (Faz 3 T1). **Hedef:** normal PLC'ye yalnızca Jump Server'dan; Safety PLC'ye FW-4 DPI tüm yazma/oturum trafiğini engelliyor. | Pasif ağ trafiği analizi (TCP/102 akışları); FW kuralları; pano servis soketi testi |

**Siber-fiziksel zincir (altın kural):** Anahtar elde edilir → eski tip PG/PC haberleşmesiyle PLC korumalı konfigürasyonu çözülür / sahte mühendislik oturumu kurulur → **normal PLC'de** giyotin/besleme mantığı değiştirilir (T1) → mevcut mimaride giyotin kapağı normal PLC'de olduğu için **parmak amputasyonu (S=3)**. Safety PLC'ye ulaşılabilirse → F-program/konfigürasyon (T3) → **kapak dönen frezeyle açılır (S=3)**.

**L × S × E:**

| Durum | L | S | E | Skor |
|---|---|---|---|---|
| Mevcut mimari | 2 (anahtar çıkarma araştırması kamuya açık; uygulama uzmanlık ister) | 3 | 3 | **18 🔴 Kritik** |
| Telafi edici kontroller sonrası | 1 | 3 | 1 | **3 🟢** |
| Yama sonrası (V2.9.2+ ve eski tip haberleşme kapalı) | 1 | 3 | 1 | **3 🟢** (zafiyet ortadan kalktı) |

#### 🟠 KARAR: TELAFİ EDİCİ KONTROL (24 saat içinde) + PLANLI YAMA (≤ 30 gün, bakım penceresinde)

**Neden "Acil Yama" değil?** Şart 3'teki ulaşılabilirlik **ağ kurallarıyla saatler içinde kesilebiliyor**. Yamanın kendisi ise Safety PLC firmware güncellemesi demek: üretim duruşu + SF1–SF11'in tamamının yeniden doğrulanması gerekir. Önce kapıyı kapat, sonra yamayı güvenle yap.

| # | Telafi edici kontrol (hemen) | Kime etkisi | Faz bağlantısı |
|---|---|---|---|
| 1 | 4G router'ın web arayüzünü internete kapat; TCP/102'ye yalnızca Jump Server IP'sinden izin ver (FW-3 allow-list) | Dış ulaşılabilirliği keser (E: 3→1) | Faz 4 Adım 0–1 |
| 2 | FW-4 (DPI): Z4'e TCP/102 üzerinden gelen tüm oturum/yazma trafiğini engelle; yalnızca PROFIsafe döngüsel trafik | Safety PLC'yi tamamen korur | Faz 2 C4 |
| 3 | Pano servis Ethernet soketini devre dışı bırak | Yerel/içeriden vektörü kapatır | Faz 3 T2 |
| 4 | PLC'lerde **erişim seviyesi parolası** etkinleştir ve **gizli konfigürasyon verisi için ayrı parola** tanımla (üreticinin önerdiği koruma) | Anahtar çıkarılsa bile ek engel | Faz 2 AC06/AC07 |
| 5 | SIEM'de TCP/102 için yeni kaynaktan bağlantı alarmı | Tespit | Faz 4 §3 Adım 1 |

| # | Planlı yama | Not |
|---|---|---|
| 1 | Normal PLC firmware → **V2.9.2 veya üretici tarafından önerilen güncel sürüm** | Önce test ortamında (PLCSIM/yedek CPU) |
| 2 | Safety PLC firmware → aynı sürüm | **C5 yolu** (yerel, 2 kişi), F-imza değişirse mühürlü referans yenilenir |
| 3 | Mühendislik projesini güncel TIA sürümüne taşı; **eski tip PG/PC–HMI haberleşmesini kapat** | HMI de güncellenmeli |
| 4 | Yeniden doğrulama: Faz 4 §3 Adım 5 test planı (SF1–SF11) | EP 11 + EP 15 kaydı |

**VEX kaydı:** `CVE-2022-38465 · C01, C02 · state: affected · response: workaround_available, update · justification: TCP/102 yalnızca Jump Server'a açık; Z4 DPI ile izole; yama 2026-12-30 bakım penceresinde`

---

### 2.3 CVE #2 — CVE-2019-14462 · libmodbus WRITE_MULTIPLE_COILS sınır dışı okuma

| Alan | Değer |
|---|---|
| **CVE** | CVE-2019-14462 (VD-1302) |
| **CVSS v3.1** | **9.1 Kritik** — `AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:N/A:H` (NVD, v3.0 hesabıyla 9.8) |
| **Zayıflık** | CWE-125 — Sınır dışı okuma |
| **Özet** | libmodbus'ta `MODBUS_FC_WRITE_MULTIPLE_COILS` (fonksiyon kodu 0x0F) isteği işlenirken sınır dışı bellek okuması. Sonuç: bellek sızıntısı (C:H) ve **çökme / hizmet kesintisi** (A:H). Zafiyetli kod, kütüphanenin **gelen istekleri cevaplayan sunucu (slave) tarafında** (`modbus_reply()`) bulunur. |
| **Etkilenen sürüm** | libmodbus **3.0.7 öncesi** ve **3.1.0–3.1.4** (düzeltme: 3.0.7 / 3.1.5) |
| **Etkilenen SBOM satırı** | **C05** (EdgeMaster içinde statik bağlı libmodbus 3.1.4) |

**Üç şart:**

| # | Soru | Cevap | Kanıt |
|---|---|---|---|
| **1** | Bu bileşen makinemizde mevcut mu? | ✅ **EVET.** EdgeMaster SCADA (C04) içinde **statik bağlı** olarak. Faz 2 envanterinde görünmüyordu. | İkili analiz (sembol/sürüm dizgisi `libmodbus 3.1.4`); tedarikçinin iç SBOM'u |
| **2** | Kullanılan sürüm etkileniyor mu? | ✅ **EVET.** 3.1.4, etkilenen 3.1.0–3.1.4 aralığında. | Sürüm dizgisi + tedarikçi teyidi |
| **3** | Zafiyete ulaşılabiliyor mu? | ❌ **HAYIR (koşullu).** EdgeMaster, libmodbus'ı yalnızca **istemci (master)** olarak kullanıyor: IPC, tutkal sıcaklık kontrolörüne (HW08) **istek gönderiyor**, istek **kabul etmiyor**. Zafiyetli `modbus_reply()` yolu çalışmıyor. IPC'de **TCP/502 dinleyen port yok**. Saldırganın bu açığı tetiklemesi için IPC'ye Modbus isteği gönderebilmesi gerekir, ama karşılayan bir sunucu yok. | `netstat -ano` → 502 LISTEN yok; tedarikçiden kod yolu beyanı; pasif trafik analizi (IPC yalnızca kaynak port olarak Modbus kullanıyor) |

**Koşulluluk notu:** Şart 3'ün "hayır" cevabı **bir konfigürasyona** dayanıyor. EdgeMaster'ın bir sonraki sürümü MES'e veri sunmak için **Modbus TCP sunucusu** açarsa (bazı SCADA yazılımlarında bu bir seçenektir) açık doğrudan ulaşılabilir hale gelir. Bu durumda zincir şöyle olur: Z3'ten 0x0F isteği → EdgeMaster çöker → tutkal sıcaklık kontrolörüyle haberleşme kesilir. Hedef mimaride sonuç **S=1**'dir, çünkü kontrolör son set değerinde kalır ve **bağımsız STB (SF5) aşırı ısınmayı keser**. Mevcut mimaride (STB yok) haberleşme kaybı sırasında kontrolörün davranışına bağlı olarak **S=2–3** olabilir.

**L × S × E:**

| Durum | L | S | E | Skor |
|---|---|---|---|---|
| Mevcut (kod yolu ulaşılamaz) | 1 | 1 | 2 | **2 🟢 Düşük** |
| Varsayımsal: sunucu modu açılırsa, STB yokken | 3 | 3 | 2 | 18 🔴 (izleme tetikleyicisi) |

#### 🔵 KARAR: İZLEME (+ bir sonraki tedarikçi sürümünde güncelleme şartı)

| # | Eylem | Not |
|---|---|---|
| 1 | VEX kaydı: `not_affected – vulnerable_code_not_in_execute_path` | Kanıt ekleriyle (netstat çıktısı, tedarikçi beyanı) |
| 2 | **İzleme tetikleyicisi:** IPC'de TCP/502 dinlemeye başlarsa SIEM alarmı; EdgeMaster her güncellendiğinde Şart 3 yeniden değerlendirilir | Değişiklik yönetimi (EP 14) bağlantısı |
| 3 | FW-3/Z3 içi kural: IPC'ye **gelen** Modbus trafiğine izin verme (savunma derinliği, maliyetsiz) | Koşul değişse bile ulaşılabilirliği keser |
| 4 | Tedarikçiye yazılı talep: libmodbus ≥ 3.1.5 (tercihen güncel 3.1.x) ile bir sonraki sürüm; SBOM'u her sürümde CycloneDX olarak teslim | Satın alma sözleşmesine madde |
| 5 | Bağımsız STB'nin (SF5) kurulması bu CVE'nin olası en kötü sonucunu da sınırlar | Faz 1 kararı burada da işe yarıyor |

**VEX kaydı:** `CVE-2019-14462 · C05 · state: not_affected · justification: vulnerable_code_not_in_execute_path · detail: libmodbus yalnızca master modunda; 502/tcp dinlemiyor; yeniden değerlendirme tetikleyicisi tanımlı`

---

### 2.4 Bonus: Tarayıcı alarmlarının üç şartla elenmesi

Bir zafiyet tarayıcısı IPC ve ağ üzerinde onlarca "kritik" alarm üretir. SBOM ve üç şart, hangilerinin gerçek olduğunu dakikalar içinde ayırır:

| CVE | CVSS | Tarayıcı neden işaretledi? | Elendiği şart | Sonuç |
|---|---|---|---|---|
| **CVE-2021-44228** (Log4Shell) | 10.0 | "Java tabanlı bileşen olabilir" sezgisi | **Şart 1 ✖** — SBOM'da Log4j yok; EdgeMaster C/C++ tabanlı, IPC'de Java çalışma ortamı yok | KAPAT · `component_not_present` |
| **CVE-2019-0708** (BlueKeep) | 9.8 | IPC'de RDP (3389) açık bulundu | **Şart 2 ✖** — açık yalnızca Windows 7 / Server 2008 R2 ve öncesini etkiliyor; IPC Windows 10 LTSC 2019 | KAPAT · `not_affected – version` · (RDP yine de Lab 4'te kapatılıyor) |
| **CVE-2019-14462** (libmodbus) | 9.1 | İkili analizde libmodbus 3.1.4 | **Şart 3 ✖** — kod yolu ulaşılamaz | 🔵 İZLEME |
| **CVE-2022-38465** (S7-1500) | 9.3 | Firmware V2.9.1 | **Üç şart ✔** | 🟠 TELAFİ + PLANLI YAMA |

> **Ders:** Dört "kritik" alarmın yalnızca **biri** gerçek bir eylem gerektiriyor. CVSS puanı neredeyse aynı (9.1–10.0) ama kararlar tamamen farklı. Karar CVSS'ten değil, **SBOM + üç şart + fiziksel etki (S)** birleşiminden çıkar.

---

## 3. Zafiyet Karar Özeti (Vulnerability Decision)

| CVE | Bileşen | CVSS | Şart 1 | Şart 2 | Şart 3 | Fiziksel etki (S) | L×S×E (mevcut → sonrası) | **Karar** | Süre | Sorumlu (A) |
|---|---|---|---|---|---|---|---|---|---|---|
| CVE-2022-38465 | C01 PLC + **C02 Safety PLC** | 9.3 | ✔ | ✔ | ✔ (mevcut) | **3** | 18 → 3 | 🟠 **Telafi edici kontrol + planlı yama** | Telafi ≤ 24 s · yama ≤ 30 gün | Fabrika müdürü (R: OT + Safety) |
| CVE-2019-14462 | C05 libmodbus | 9.1 | ✔ | ✔ | ✖ | 1 (koşullu 3) | 2 | 🔵 **İzleme** + tedarikçi güncelleme şartı | Her EdgeMaster sürümünde yeniden değerlendirme | OT mühendisi |
| CVE-2021-44228 | — | 10.0 | ✖ | — | — | — | — | ⚪ Kapat | — | OT güvenlik |
| CVE-2019-0708 | C03 Windows | 9.8 | ✔ | ✖ | — | — | — | ⚪ Kapat | — | OT güvenlik |

### 3.1 CRA bağlantısı

- **Makine üreticisi (CE'yi veren taraf) açısından:** Makine bir "dijital unsurlu ürün"dür. Üretici, ürünündeki bileşenlerde **aktif olarak istismar edilen** bir zafiyetten haberdar olursa CRA Madde 14 bildirim saati başlar: **24 s erken uyarı → 72 s bildirim → düzeltici önlemden sonra 14 gün içinde nihai rapor** (Lab 6). Bu iki CVE için bu projede **aktif istismar kanıtı yoktur**, bu yüzden bildirim tetiklenmez. Ancak SBOM olmadan "ürünümde bu bileşen var mı?" sorusu 24 saat içinde cevaplanamaz.
- **CRA'nın 11 Aralık 2027'de uygulanacak temel gereksinimleri** (zafiyet yönetimi, SBOM, güvenlik güncellemesi sağlama) için bu lab'ın çıktıları **erken kanıttır**.
- **EOL bileşen (C07 OpenSSL 1.1.1):** Ürünün destek süresi boyunca güvenlik güncellemesi sağlama beklentisiyle çelişir. Tedarikçi yol haritası istenmeli.

### 3.2 Süreç — sürekli zafiyet yönetimi döngüsü

| Adım | Sıklık | Araç / Kaynak | Kanıt (EP) |
|---|---|---|---|
| SBOM güncelle | Her yazılım/firmware değişikliğinde | Tedarikçi CycloneDX + ikili analiz | 09 |
| CVE eşleştirme | Günlük (otomatik) | NVD, CISA ICS bültenleri, Siemens ProductCERT, tedarikçi PSIRT | 10 |
| Üç şart değerlendirmesi | Yeni eşleşme olduğunda, ≤ 5 iş günü | Bu lab'daki karar ağacı | 10 (VEX) |
| Telafi edici kontrol | Karar anında | FW kuralları, hesap/port kapatma | 05, 10 |
| Planlı yama | Bakım penceresi | Test ortamı → C5 yolu → doğrulama testi | 11, 15 |
| Gözden geçirme | Üç ayda bir | "İzleme" kararlarının şart 3'ü yeniden kontrol edilir | 10 |

### 3.3 Evidence Pack durumu (Lab 5 sonrası)

| EP | Başlık | Durum | Not |
|---|---|---|---|
| 08 | Software/Firmware Inv. | Taslak → **Var** | 13 bileşen, tam sürümler; "bilinmiyor" kalemleri kapatıldı |
| 09 | SBOM | **Taslak** | CycloneDX örneği; tedarikçinin resmi SBOM'u gelince "Var" |
| 10 | Vulnerability Records | **Var** | 4 CVE, VEX kayıtlarıyla |
| 11 | Patch/Update Records | **Taslak** | CVE-2022-38465 yama planı; uygulandıktan sonra "Var" |
