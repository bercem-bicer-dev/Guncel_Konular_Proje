# FAZ 4 · LAB 4 — Güvenli Uzak Erişim Mimarisi ve Olay Müdahale / Kurtarma Planı
## Otomatik Kenar Bantlama Makinesi (Besleme Ünitesi dahil · AIMSAD kaynaklı)

> **Sürüm notu (güncelleme 2 Aralık 2026):** Bu dosya Lab 4'ün ilk çıktısıdır. Evidence Pack durumları bu lab bittiği andaki durumu gösterir. Sonradan yapılan düzeltmeler bu dosyaya işlendi; bütün labları birleştiren güncel değerler (kaynaklı PL hesapları, IEC 62443 SL-C, kanıt durumları, 5 yıllık log saklama) proje raporundadır.

> **Çıktılar:** Secure Architecture · Functional Safety Köprüsü kanıtı · Incident Response & Recovery prosedürü
> **Evidence Pack başlıkları:** 02 Network Architecture · 06 Remote Access Procedure · 12 Backup & Restore · 13 Incident Response · 15 Verification/Test
> **Girdi:** Faz 1 (SF1–SF11) · Faz 2 (Z0–Z4, C1–C8, 6 karar) · Faz 3 (T1 = 27 Kritik, T3 = 12 Yüksek, R6 = 12 Yüksek)
> **Hazırlanma tarihi:** 2 Aralık 2026

---

## 1. Mevcut (Savunmasız) → Hedef (Güvenli) Mimari

### 1.1 Mevcut mimari — "İnternet ile PLC arasında hiçbir şey yok"

```
  İNTERNET                                          FABRİKA IT AĞI (düz)
 ┌──────────────┐                                  ┌───────────────────────┐
 │ Fırsatçı     │                                  │ ERP · Ofis PC · E-posta│
 │ tarayıcı (T1)│                                  └───────────┬───────────┘
 │ Tedarikçi    │                                              │ OPC UA anonim (T4)
 │ portalı (T3) │                                              │
 └──────┬───────┘                                              │
        │ web 443 açık · admin/admin · 7/24                    │
        ▼                                                      ▼
 ┌─────────────────────────────── TEK DÜZ AĞ (VLAN yok) ─────────────────────────────┐
 │ [4G Router]──[Switch (admin varsayılan)]──┬──[IPC: 2 NIC köprü · VNC · `service`]  │
 │                                            ├──[HMI: port 80 · admin/admin · USB]    │
 │  [Pano servis soketi (T2)]─────────────────┼──[Normal PLC: erişim koruması YOK]     │
 │                                            ├──[Servo/VFD: web arayüzü açık]         │
 │                                            ├──[Sıcaklık kontrolörü: Modbus]         │
 │                                            └──[SAFETY PLC: F-program ağdan yazılabilir]│
 └───────────────────────────────────────────────────────────────────────────────┘
   Kimlik: paylaşılan   ·   MFA: yok   ·   Kayıt: yok   ·   Zamanlama: sürekli açık
```

**Mevcut mimarinin 6 kusuru:** (1) doğrudan internet erişimi, (2) şifresiz/açık port, (3) yalnızca parola, (4) paylaşılan hesap, (5) iz yok, (6) 7/24 açık. Üstüne en ağırı: **(7) Safety PLC aynı ağda ve ağdan yazılabilir.**

### 1.2 Hedef mimari — Makine → Jump Server → VPN → MFA → Kişisel Hesap → Tam Oturum Kaydı

```
 Z0 İNTERNET / TEDARİKÇİ
 ┌───────────────────────────────┐
 │ Tedarikçi teknisyeni (kişisel)│  ① İş emri ile erişim TALEBİ
 │ + FIDO2 anahtarı              │
 └──────────────┬────────────────┘
                │ ② VPN (IPsec/WireGuard, kişisel sertifika) — yalnızca VPN GW'ye
 ═══════════════▼════════ FW-1 (perimeter) ══════════════════════════════════
 Z2 OT DMZ (SL-2)
 ┌──────────────────────────────────────────────────────────────────────────┐
 │ [VPN GW] ─③ MFA (parola + FIDO2) ─► [JUMP SERVER]                          │
 │                                      • ④ Kişisel hesap: ayse.vendor        │
 │                                        rol: vendor-diag / vendor-eng       │
 │                                      • ⑤ Tam oturum kaydı (video+komut)    │
 │                                        → [SIEM · WORM depolama]           │
 │                                      • ⑥ Süre: 2 saat, sonra otomatik kes  │
 │                                      • Mühendislik yazılımı BURADA kurulu  │
 │ [4G modül — taşındı, yalnızca VPN GW'ye bağlı]  [OPC UA Broker] [Proxy]    │
 └──────────────────────────────────┬───────────────────────────────────────┘
          ⑦ Onay: OT sorumlusu ✔   │  + pano üzerindeki fiziksel "UZAK ERİŞİM İZNİ" anahtarı
 ═══════════════════════════════════▼═══ FW-3 (allow-list) ══════════════════
 Z3 MACHINE ZONE (SL-2)
 ┌────────────────────────────────────────────────────────────────────────┐
 │ [IPC (tek NIC)]  [HMI (HTTPS)]  [Normal PLC (tam koruma + parola)]         │
 │ [Servo/VFD (web kapalı)]  [Sıcaklık kontrolörü]   [Z3a: YZ Kamera]         │
 └──────────────────────────────────┬───────────────────────────────────────┘
 ═══════════════════════════════════▼═══ FW-4 (DPI: salt-okunur) ═══════════
 Z4 SAFETY ZONE (SL-3)                ✖ UZAKTAN YAZMA YOK
 ┌──────────────────────────────────────────┐        ◄── C5: yalnızca YEREL
 │ SAFETY PLC + yerel F-I/O → STO/SS1/K1-K2 │            anahtar şalter + F-parola
 │ E-Stop · Kapak kilitleri · Işık perdesi  │            + 2 kişi + CRC kaydı
 │ STB (hardwired)                          │
 └──────────────────────────────────────────┘
```

### 1.3 Adım adım geçiş

Her adımın ardından Faz 3'teki risklerin nasıl değiştiği gösterilmiştir.

| Adım | Ne yapılır? | Hangi saldırı adımını kırar? | Etkilenen risk |
|---|---|---|---|
| **0 · Acil hijyen (1. gün)** | 4G router web arayüzü internete kapatılır; tüm varsayılan parolalar değiştirilir (router, switch, HMI, sürücüler, IPC); PLC erişim koruması açılır; pano servis soketi devre dışı. | T1 ② giriş kapısı; T2 ② giriş kapısı | T1: L 3→2, E 3→2 |
| **1 · Ara nokta: Jump Server** | DMZ kurulur; 4G modül DMZ'ye taşınır; Z3'e giden **tek** yol Jump Server olur (C3 allow-list). Mühendislik yazılımı tedarikçi dizüstüsünden Jump Server'a taşınır. IPC'nin ikinci ağ kartı sökülür. | Doğrudan erişimi ve IPC köprüsünü kaldırır (T1 ③, T3 ④) | E: 3→1 |
| **2 · Tünel: VPN** | Kişisel sertifikalı VPN yalnızca VPN GW'de sonlanır; split-tunnel yok; eski PSK (KC02) ve parolasız sertifika (KC01) iptal. | Açık port taramasını boşa çıkarır | Fırsatçı profil için hedef görünmez olur |
| **3 · Kimlik: MFA** | VPN ve Jump Server'da parola + FIDO2. | Çalınan parola veya sertifika (T3 ③) tek başına işe yaramaz | T3: L 2→1 |
| **4 · Kişisel hesap** | `service`, `admin` ve paylaşılan portal hesabı kapatılır. Roller: `vendor-diag` (okuma), `vendor-eng` (normal PLC yazma, ek onayla). Safety rolü **yok**. | Inkâr (repudiation) ortadan kalkar; ayrılan kişinin erişimi tek tıkla kapanır | T2/T3 kök nedeni bulunabilir hale gelir |
| **5 · Tam oturum kaydı** | Jump Server video + tuş + dosya transfer kaydı; PLC ve Safety PLC'nin program CRC'leri her oturum öncesi/sonrası otomatik alınıp SIEM'e yazılır. WORM; emniyet devresine dokunan değişiklik ve müdahale kayıtları 5 yıl (Makine Tüzüğü Ek III 1.2.1), diğer oturum kayıtları en az 12 ay. | Gizli değişikliği görünür kılar; CRA 24 s saatinin "farkına varma" anını kanıtlar | Tespit süresi haftalardan dakikalara iner |
| **6 · Zamanlama** | Varsayılan kapalı; iş emri + OT sorumlusu onayı + **pano üzerindeki fiziksel anahtar**; 2 saat sonra otomatik kapanış; vardiya dışı ek onay. | Saldırı penceresini 8.760 saat/yıl'dan yalnızca onaylı oturum süresine indirir | E en düşük seviyede kalır |
| **7 · Emniyet izolasyonu** | FW-4 DPI: Z4'e yalnızca PROFIsafe döngüsel trafik + salt-okunur diyagnostik. Kritik emniyet I/O'su Safety PLC'nin yerel rack'ine taşınır. STO hardwired. | Tüm dijital katmanlar aşılsa bile emniyet fonksiyonuna yazılamaz (§2) | T1, T3, R6 → artık risk 3 |

### 1.4 Hedef mimaride bir tedarikçi oturumu (akış)

```mermaid
sequenceDiagram
    autonumber
    participant V as Tedarikçi (ayse.vendor)
    participant OT as OT Sorumlusu
    participant OP as Makine Operatörü
    participant VPN as VPN GW (DMZ)
    participant JS as Jump Server (DMZ)
    participant SIEM as SIEM (WORM)
    participant PLC as Normal PLC (Z3)
    participant FPLC as Safety PLC (Z4)

    V->>OT: Erişim talebi + İş emri #2026-118
    OT->>OP: Bilgilendirme, makine durumu teyidi
    OP->>OP: Panodaki "UZAK ERİŞİM İZNİ" anahtarını AÇ
    OT->>JS: Onay (2 saat, rol: vendor-diag)
    V->>VPN: Kişisel sertifika ile tünel
    VPN->>JS: Kimlik → MFA (parola + FIDO2)
    JS->>SIEM: Oturum başladı · kayıt AÇIK
    JS->>PLC: Program CRC al (öncesi)
    JS->>FPLC: F-imza oku (salt-okunur, DPI izinli)
    V->>JS: Teşhis / besleme hızı ayarı
    JS->>PLC: Okuma / onaylı yazma (yalnızca normal PLC)
    V--xFPLC: Emniyet yazma denemesi → FW-4 DPI ENGELLER
    JS->>SIEM: Engellenen girişim alarmı
    JS->>PLC: Program CRC al (sonrası) → fark raporu
    JS->>SIEM: Oturum kapandı · video + komut logu
    Note over JS,VPN: 2 saat dolunca tünel otomatik kapanır
    OP->>OP: Anahtarı KAPAT
```

---

## 2. Functional Safety Köprüsü — "IPC düşse bile makine güvenli kalır" kanıtı

### 2.1 Tehdit varsayımı (en kötü durum)

Saldırganın **tüm dijital savunmaları aştığını** kabul ediyoruz. Elinde şunlar var:
- IPC, HMI ve normal PLC üzerinde **tam yönetici yetkisi** (Z3 tamamen ele geçmiş).
- Z3 ağında istediği paketi gönderebiliyor, PROFINET trafiğini dinleyebiliyor, sürücülere ve sıcaklık kontrolörüne yazabiliyor.
- HMI'da operatöre istediği değeri gösterebiliyor.

**Elinde olmayanlar** (tasarım gereği): Safety PLC'nin fiziksel anahtar şalteri, F-parola ile birlikte pano başında iki kişi, STB'nin kendisi, emniyet sensörlerinin kabloları.

**İddia:** Bu varsayım altında SF1–SF11'in hiçbiri devre dışı bırakılamaz. Saldırganın ulaşabileceği en kötü fiziksel sonuç **makinenin güvenli duruşa geçmesidir** (üretim kaybı), yaralanma değil.

### 2.2 Kanıt 1 — Bağımsızlık: her emniyet yolunda Z3 elemanı yok

Bir emniyet fonksiyonu, **giriş → mantık → çıkış** zincirinin hiçbir halkasında Z3 elemanı bulunmuyorsa IPC'den bağımsızdır.

| SF | Giriş | Mantık | Çıkış | Zincirde Z3 elemanı var mı? | Hedef mimarideki düzeltme |
|---|---|---|---|---|---|
| SF1 Acil durdurma | E-Stop → **yerel F-DI** | Safety PLC | F-DQ → K1/K2 + STO (hardwired) | **Hayır** | — |
| SF2 Freze kapak kilidi | RFID switch → **yerel F-DI**; duruş: **bağımsız endüktif sensör** | Safety PLC | F-DQ → kilit bobini, STO | **Hayır** | Duruş bilgisi artık sürücüden (Z3) değil, ayrı sensörden |
| SF3 Frenli duruş | Bağımsız duruş sensörü | Safety PLC | F-DQ → fren + STO | **Hayır** | Sürücü SS1 parametresi yedek; asıl karar Safety PLC'de |
| SF4 Işık perdesi + muting | Işık perdesi + muting sensörleri → yerel F-DI | Safety PLC (muting süresi F-programda sabit) | STO besleme | **Hayır** | Muting süresi reçeteden değil, F-programdan |
| SF5 Tutkal aşırı sıcaklık | Ayrı termokupl → **STB** | **STB (elektromekanik)** | Isıtıcı kontaktörü | **Hayır — dijital eleman bile yok** | Bağımsız STB eklendi |
| SF6 Giyotin | Kapak switch → F-DI | Safety PLC | Çift gövdeli tahliye + kilitleme valfi (F-DQ) | **Hayır** | Normal PLC'den Safety PLC'ye taşındı |
| SF7 Baskı merdaneleri | Kapak switch → F-DI | Safety PLC | Pnömatik tahliye (F-DQ) | **Hayır** | — |
| SF8 Ayar modu / SLS | **Fiziksel** mod anahtarı + 3 konumlu etkinleştirme | Safety PLC + bağımsız enkoder hız denetimi | STO | **Hayır** | HMI'daki yazılımsal mod seçimi kaldırıldı |
| SF9 Emiş kilidi | Akış sensörü → F-DI | Safety PLC | Freze start izni (F-DQ) | **Hayır** | Safety PLC'ye taşındı |
| SF10 Yeniden başlama | **Fiziksel** reset butonu → F-DI | Safety PLC | Start izni | **Hayır** | HMI reset komutu Safety PLC'de yok sayılıyor |
| SF11 Konfig. bütünlüğü | F-imza + sürücü emniyet CRC'si | Safety PLC (başlangıç kontrolü) + dış mühürlü referans | Start engeli | **Hayır** | Referans dışarıda, yazılamaz |

### 2.3 Kanıt 2 — VE kapısı: normal kontrol yalnızca "ister", emniyet "izin verir"

Her tehlikeli hareketin enerjisi, iki bağımsız koşulun **VE**'sine bağlıdır:

```
  Hareket / Enerji  =  Normal_PLC_Komutu  ∧  Safety_PLC_İzni
                       (saldırganın elinde)   (saldırganın elinde DEĞİL)
```

| Normal PLC komutu (saldırgan kontrol eder) | Safety PLC izni (kapak/E-Stop/ışık perdesi durumu) | Sonuç | Anlamı |
|---|---|---|---|
| 0 | 0 | Hareket yok | Güvenli |
| 1 (**saldırgan "çalış" dedi**) | 0 (kapak açık) | **Hareket yok** (STO aktif) | **Saldırı etkisiz** |
| 0 (**saldırgan "dur" dedi**) | 1 | Hareket yok | Üretim kaybı, emniyet kaybı değil |
| 1 | 1 | Hareket var | Normal üretim (koruma kapalı, kimse tehlikede değil) |

Saldırgan tablonun yalnızca **sol sütununu** değiştirebilir. Sağ sütun, fiziksel sensörlerin gerçek durumundan Safety PLC'de hesaplanır. Dolayısıyla "kapak açıkken bıçak dönsün" sonucunu (2. satırın tersini) **üretemez**. T1'deki "force edilmiş giyotin çıkışı" tam olarak 2. satırdır ve hedef mimaride etkisizdir: valfin enerjisi, F-DQ'dan beslenen tahliye/kilitleme valfine seri bağlıdır.

### 2.4 Kanıt 3 — Saldırganın her olası hamlesi ve sonucu

| # | Saldırgan Z3'ten şunu yapar | Emniyet katmanının tepkisi | Fiziksel sonuç |
|---|---|---|---|
| A1 | Normal PLC çıkışlarını force eder (T1) | VE kapısı: Safety izni yok → STO/tahliye aktif | ✅ Hareket yok |
| A2 | Safety PLC'ye yeni F-program indirmeye çalışır (T3) | **(i)** FW-4 DPI yazma komutunu düşürür; **(ii)** Safety PLC anahtar şalteri RUN-P değil → yazma reddedilir; **(iii)** başarılı olsa bile SF11 başlangıçta mühürlü referansla uyuşmazlık görür → start engeli | ✅ Makine başlamaz |
| A3 | Sürücü emniyet parametresini değiştirir (T2) | Sürücü web arayüzü kapalı; değişirse sürücü emniyet CRC'si Safety PLC'de izlenir → uyuşmazlık → STO. Bağımsız enkoder SLS'yi ayrıca denetler | ✅ Güvenli duruş |
| A4 | Tutkal set değerini 280 °C'ye yazar, alarmı kapatır (T4) | STB, PLC'den bağımsız olarak 230 °C'de ısıtıcı kontaktörünü düşürür, manuel reset ister | ✅ Isıtıcı enerjisiz |
| A5 | Emiş fanını kapatır (T4) | SF9 (Safety PLC) akış yok → frezeleri durdurur | ✅ Talaş üretimi durur |
| A6 | HMI'dan reset gönderir (R6) | Safety PLC yalnızca fiziksel reset butonunun F-DI kenarını kabul eder | ✅ Yeniden başlama yok |
| A7 | HMI'da sahte "normal" değer gösterir (T4) | Emniyet kararları HMI'ya bakmaz; STB'nin ve manometrenin yerel göstergeleri gerçek değeri gösterir | ✅ Operatör yanıltılamaz (yerel gösterge) |
| A8 | PROFINET'e DoS / yayın fırtınası (R5) | PROFIsafe watchdog süresi dolar → F-I/O pasifleşir → safe state (**de-energize to trip**) | ✅ Güvenli duruş (üretim kaybı) |
| A9 | Sahte PROFIsafe çerçevesi enjekte eder ("kapak kapalı") | PROFIsafe **kriptografik değildir**; bu yüzden kritik girişler (SF1, SF2, SF6, SF10) **ağdan değil, Safety PLC'nin yerel rack'indeki F-DI'dan** okunur. Ağda taklit edilecek emniyet girişi yoktur | ✅ Etkisiz |
| A10 | Safety PLC'yi STOP'a almaya çalışır | Anahtar şalter + DPI engeli; başarılı olsa bile F-CPU STOP = tüm F-DQ'lar 0 = **safe state** | ✅ Güvenli duruş |

**Sonuç:** A1–A10 hamlelerinin hiçbiri "koruma devre dışı + tehlikeli hareket" kombinasyonunu üretemez. Her hamle ya **etkisiz** kalır ya da makineyi **güvenli duruşa** iter. Bootcamp'in ifadesiyle: *"IPC ele geçse bile makine güvenli tarafta kalır."*

### 2.5 Kanıtın sınırları (dürüst bölüm)

Bu kanıt **siber saldırıya karşıdır**. Aşağıdakileri kapsamaz; bunlar ayrı önlemlerle yönetilir:

| Kapsam dışı | Neden | Yönetim |
|---|---|---|
| Fiziksel bypass (switch köprüleme, kapağa mıknatıs) | Saldırgan sahada ve panoda | RFID kodlu switch (ISO 14119 yüksek kodlama), pano kilidi, kamera |
| Anahtar + F-parolaya sahip kötü niyetli içeriden | İki kişi kuralı aşılmış | 2 kişi kuralı, oturum kaydı, SF11 dış mühür, RACI'de ayrık görevler |
| Safety PLC üreticisinin firmware'inde zafiyet | Tedarik zinciri, bizim kontrolümüzde değil | SBOM + CVE takibi (Lab 5), üretici PSIRT bültenleri |
| Ortak neden arızası (ör. aynı güç kaynağı) | Fonksiyonel emniyet konusu | ISO 13849 CCF puanlaması |

### 2.6 Kanıtın kanıtı: doğrulama testi (EP 15)

Bir iddia, test kaydı olmadan denetçi gözünde **"Beyan"** basamağında kalır. Bu yüzden §2.4'teki A1–A10 hamleleri, devreye alma sırasında **kontrollü hata enjeksiyon testi** olarak uygulanır (makine yüksüz, bıçaklar sökülü, test ağı). Her test için beklenen ve gözlenen tepki, tepki süresi ve imzalar kaydedilir. Böylece kanıt "Doğrulanmış kayıt" basamağına çıkar.

---

## 3. Olay Müdahale ve Kurtarma Akışı

### 3.1 Olay seviyeleri

| Seviye | Belirti (örnek) | İlk karar | Üretim | Lider |
|---|---|---|---|---|
| **S1 — Gözlem** | SIEM'de DMZ'ye tarama, başarısız VPN girişleri | İzle, kaynağı engelle | Devam | OT güvenlik analisti |
| **S2 — Siber olay (OT etkisi yok)** | Jump Server'da yetkisiz oturum denemesi, IPC'de bilinmeyen süreç, normal PLC CRC farkı | Uzak erişimi kes, Z3'ü izole et | Gözetimli devam veya kontrollü duruş | OT mühendisi + OT güvenlik |
| **S3 — Siber-fiziksel olay** | **F-imza uyuşmazlığı (SF11)**, sürücü emniyet CRC farkı, STB tetiklemesi + HMI'da normal sıcaklık, açıklanamayan güvenli duruşlar, HMI ile yerel gösterge farkı | **Hemen fiziksel güvenli duruş** | Durur | Safety sorumlusu + Fabrika müdürü |

> **Altın öncelik:** İnsan hayatı > kanıt > üretim. S3 belirtisi varsa **3. adım (fiziksel güvenli duruş) 1. adımla aynı anda** yapılır; izolasyonu beklemez.

### 3.2 Akış

```mermaid
flowchart TD
    A([Belirti]) --> B{S3 belirtisi var mı?<br/>F-imza farkı / STB tetik /<br/>HMI ≠ yerel gösterge}
    B -- Evet --> C3[3 · FİZİKSEL GÜVENLİ DURUŞ<br/>E-Stop · duruş doğrula · LOTO]
    B -- Hayır --> D1[1 · TESPİT & SINIFLANDIRMA<br/>S1 / S2 · CRA saati başlar mı?]
    C3 --> D1
    D1 --> D2[2 · İZOLASYON<br/>Uzak erişim anahtarı KAPALI<br/>FW-3/FW-4 blok · portları kapat<br/>CİHAZLARI KAPATMA]
    D2 --> D3{Fiziksel duruş<br/>yapıldı mı?}
    D3 -- Hayır --> C3b[3 · KONTROLLÜ GÜVENLİ DURUŞ]
    D3 -- Evet --> E
    C3b --> E[3b · ADLİ KANIT KORUMA<br/>RAM/disk imajı · PLC & F-imza oku<br/>loglar WORM · zaman çizelgesi]
    E --> F[4 · TEMİZ GERİ YÜKLEME<br/>Altın imajdan yeniden kur<br/>SHA-256 + F-imza mühürle karşılaştır<br/>tüm kimlik bilgilerini değiştir]
    F --> G[5 · DOĞRULAMA TESTİ<br/>Soğuk → yüksüz → ısıtmalı → test paneli<br/>SF1–SF11 fonksiyon testleri]
    G --> H{Tüm testler<br/>geçti mi?}
    H -- Hayır --> F
    H -- Evet --> I[6 · ÜRETİME DÖNÜŞ ONAYI<br/>Safety sorumlusu imzası]
    I --> J[7 · DERS ÇIKARMA<br/>Kök neden · Risk Register güncelle<br/>CRA nihai rapor]
    D1 -. paralel .-> K[[CRA: 24 s erken uyarı<br/>72 s bildirim · Lab 6]]
```

### 3.3 Adım adım operasyonel prosedür

#### Adım 0 — Hazırlık (olaydan ÖNCE, olmazsa kurtarma olmaz)

| Hazırlık | İçerik | EP |
|---|---|---|
| **Altın imajlar** | IPC disk imajı, HMI projesi, normal PLC projesi, sürücü parametre setleri: her biri **SHA-256** ile; Safety PLC projesi + **F-imza (CRC)** | 12 |
| **Çevrimdışı yedek** | 3-2-1 kuralı: 3 kopya, 2 farklı ortam, 1'i **ağdan bağımsız** (kasada, yazma korumalı USB/optik). Yedek DMZ'deki sunucuda değil; saldırgan ona da ulaşabilir | 12 |
| **Mühürlü emniyet referansı** | F-imza ve sürücü emniyet CRC'leri: panoda mühür etiketi + teknik dosyada imzalı kayıt | 03, 12 |
| **İrtibat listesi** | OT sorumlusu, Safety sorumlusu, tedarikçi PSIRT, CSIRT koordinatörü, sigorta, hukuk | 13 |
| **Tatbikat** | Yılda 2 kez masa başı tatbikat + 1 kez test ortamında geri yükleme provası (süre ölçülür) | 13, 15 |

#### Adım 1 — Tespit ve sınıflandırma

| Kaynak | Tespit edilen | Seviye |
|---|---|---|
| **SF11 başlangıç kontrolü** | F-imza ≠ mühürlü referans → start engeli + alarm | **S3** |
| SIEM / Jump Server | Onaysız oturum, vardiya dışı erişim, engellenen Z4 yazma girişimi | S2 |
| PLC CRC karşılaştırması | Oturum öncesi/sonrası program farkı (onaysız) | S2 |
| STB tetiklemesi | Isıtıcı STB ile kesildi ama HMI/PLC normal sıcaklık gösteriyor | **S3** |
| Operatör | HMI değeri ≠ yerel gösterge; beklenmedik hız; açıklanamayan duruş | S2/S3 |

**Çıktı:** Olay kaydı açılır (zaman damgası = **farkına varma anı**). Olay aktif istismar edilen bir zafiyet veya ciddi bir olaysa **CRA 24 saatlik erken uyarı saati bu andan başlar** (Lab 6). Hedef süre: **< 15 dk**.

#### Adım 2 — İzolasyon (ağdan ayırma)

| Sıra | Eylem | Neden |
|---|---|---|
| 2.1 | Panodaki **"UZAK ERİŞİM İZNİ" anahtarını KAPALI** konuma getir; Jump Server'da tüm aktif oturumları sonlandır | Saldırganın uzaktaki kontrolünü anında keser (< 5 dk) |
| 2.2 | FW-1'de VPN'i, FW-3'te C3'ü, FW-4'te C4'ü **tamamen blokla** (yalnızca yerel trafik) | Yanal hareketi durdurur |
| 2.3 | Gerekirse switch'te Z3 uplink portunu kapat veya kabloyu çek (**fiziksel ayırma**) | Ağdan tam ayırma |
| 2.4 | ⚠️ **IPC'yi, HMI'yı, PLC'leri KAPATMA / RESETLEME** | RAM'deki kanıt (süreçler, bağlantılar, zararlı kod) kaybolur. "Kapat-aç" refleksi CRA bildirimi için gereken kanıtı yok eder |
| 2.5 | Tedarikçi dahil tüm dış tarafları bilgilendir; tedarikçi portalında hesabı askıya aldır | T3 tedarik zinciri senaryosuna karşı |

Hedef süre: **< 15 dk**.

#### Adım 3 — Fiziksel güvenli duruş

| Sıra | Eylem | Doğrulama |
|---|---|---|
| 3.1 | **E-Stop** ile tüm hareket durdurulur (SF1, Stop kat. 1) | Safety PLC diyagnostik LED'leri / yerel F-DI durumu (HMI'ya güvenilmez) |
| 3.2 | Frezelerin tam durduğu **bağımsız duruş sensörü** ve gözle teyit edilir; kapaklar ancak bundan sonra açılır | Takometre ile ölçüm (S3'te zorunlu) |
| 3.3 | Giyotinin üst noktada mekanik kilitli, baskı merdanelerinin açık ve basınçsız olduğu doğrulanır | Manometre = 0 bar |
| 3.4 | Tutkal ısıtıcısı kontaktörle kapatılır; **STB yerel göstergesinden** gerçek sıcaklık okunur. Kazan soğuyana kadar (≈ 2–4 saat) "SICAK" etiketi ve bariyer konur | STB ekranı (PLC'den bağımsız) |
| 3.5 | Ana şalterde **LOTO** (kişisel kilitler); pnömatik ana valf kapatılıp tahliye edilir | Kilit kaydı |
| 3.6 | Yangın belirtisi (T4) varsa: emiş kanalı ve makine gövdesi kontrol edilir, söndürme hazır tutulur | Termal kamera / gözle |

**Not:** Safety PLC hedef mimaride bağımsız olduğu için S3 durumunda bile bu adımlar **güvenilir** emniyet yolu üzerinden yapılır. HMI ekranındaki hiçbir değere güvenilmez; yalnızca yerel göstergeler ve Safety PLC'nin kendi diyagnostiği kullanılır. Hedef süre: **< 5 dk** (S3'te ilk eylem).

#### Adım 3b — Adli kanıt koruma (geri yüklemeden ÖNCE)

| Kanıt | Nasıl | Neden |
|---|---|---|
| IPC RAM + disk imajı | Yazma engelleyici ile, hash'li | Kök neden; CRA bildirim içeriği |
| Normal PLC ve Safety PLC programları | Mühendislik aracıyla **çevrimiçi okuma** (değiştirmeden), F-imza not edilir | Değişikliğin kanıtı (T3) |
| Sürücü parametre setleri | Okuma + CRC | T2 kanıtı |
| Jump Server oturum kayıtları, SIEM, FW logları | WORM'dan dışa aktarım, hash | Zaman çizelgesi |
| Fiziksel kanıt | Pano mühürleri, USB portları, takılı cihazlar fotoğraflanır | İçeriden / fiziksel vektör |

**Gözetim zinciri** (chain of custody) formu doldurulur. Hedef süre: **< 4 saat**.

#### Adım 4 — Yedekten temiz geri yükleme

| Sıra | Bileşen | Yöntem | Kabul kriteri |
|---|---|---|---|
| 4.1 | **IPC** | Diski sil ve **altın imajdan yeniden kur** (temizlemeye çalışma). Güncel yamalar uygulanır; ikinci ağ kartı yok. | İmaj SHA-256 = referans |
| 4.2 | **HMI** | Proje çevrimdışı yedekten yüklenir; web sunucusu kapalı, HTTPS | Proje hash = referans |
| 4.3 | **Normal PLC** | Program çevrimdışı yedekten; erişim koruması + yeni parola | Çevrimiçi CRC = yedek CRC |
| 4.4 | **Safety PLC** | F-imza mühürlü referansla karşılaştırılır. **Farklıysa:** mühürlü yedekten **yalnızca C5 yoluyla** (yerel, anahtar şalter, F-parola, **2 kişi: Safety sorumlusu + tedarikçi**) yeniden yüklenir. **F-parola değiştirilir.** | F-imza = mühürlü referans |
| 4.5 | **Sürücüler** | Emniyet parametre setleri yedekten; web arayüzü kapalı | Sürücü emniyet CRC'si = referans |
| 4.6 | **Kimlik bilgileri** | Tüm parolalar, VPN sertifikaları (KC01), PSK (KC02), bulut anahtarı (KC05), kamera API anahtarı (KC09) **yenilenir** | Eski kimlik bilgileri iptal listesinde |
| 4.7 | **Giriş kapısı** | Kök nedendeki zafiyet kapatılır (yama, kural, hesap); kapatılamıyorsa telafi edici kontrol (Lab 5) | Risk Register'da güncellendi |

Hedef süre: **< 8 saat** (yedekler hazırsa).

#### Adım 5 — Doğrulama testi (kademeli yeniden devreye alma)

| Aşama | Koşul | Testler (her biri kayıt altına alınır) |
|---|---|---|
| **5.1 Soğuk test** | Enerji var, ısıtıcı kapalı, hareket yok | Tüm F-DI durumları; E-Stop ×4 (SF1); kapak switch'leri ×6 ve kilitler (SF2); ışık perdesi test çubuğu (SF4); mod anahtarı (SF8); fiziksel reset (SF10); **SF11 başlangıç CRC kontrolü** |
| **5.2 Yüksüz hareket** | Panel yok | Freze çalıştır → kapak aç talebi → **kilidin yalnızca duruşta açıldığı takometreyle** ölçülür (SF2/SF3, fren süresi ≤ 10 s); ayar modunda SLS ≤ 2 m/dk ölçülür (SF8); giyotin kapağı açılınca basınç tahliyesi (SF6); merdane tahliyesi (SF7); emiş kapatılınca freze durur (SF9) |
| **5.3 Isıtmalı** | Tutkal kazanı kademeli ısıtma | Set değeri doğru (200 °C); **STB testi**: test düğmesi veya simülasyonla limitte ısıtıcının kesildiği doğrulanır (SF5); HMI ile STB göstergesi karşılaştırılır |
| **5.4 Test paneli** | 5–10 adet test paneli | Muting yalnızca panel geçişinde (SF4); bant kalitesi; YZ kamera kararları manuel kontrolle karşılaştırılır (Lab 7) |
| **5.5 Siber doğrulama** | — | Jump Server ile test oturumu (MFA, kayıt, 2 saat kapanış); FW-4'te Z4 yazma girişiminin **engellendiği** test edilir (§2.4 A2) |

#### Adım 6 — Üretime dönüş onayı

Safety sorumlusu (RACI'de A) tüm test kayıtlarını imzalar. OT mühendisi siber doğrulamayı imzalar. Uzak erişim **varsayılan kapalı** olarak geri açılır.

#### Adım 7 — Ders çıkarma

- Kök neden analizi (giriş kapısı, zincir, neden tespit edilmedi)
- Faz 3 Risk Register güncellemesi (yeni senaryo veya L/E değişikliği)
- Değişiklik yönetimi kaydı (EP 14)
- **CRA:** 72 saatlik bildirimin güncellenmesi ve nihai rapor (zafiyet için düzeltici önlemden sonra 14 gün, ciddi olay için 1 ay) → Lab 6

### 3.4 Hedef süreler (MTTR)

| Aşama | Hedef süre |
|---|---|
| Fiziksel güvenli duruş (S3) | < 5 dk |
| Uzak erişimi kesme | < 5 dk |
| Tespit + sınıflandırma + olay kaydı | < 15 dk |
| Tam izolasyon | < 15 dk |
| Adli kanıt toplama | < 4 saat |
| **CRA erken uyarı (gerekirse)** | **< 24 saat** (farkına varmadan itibaren) |
| Temiz geri yükleme | < 8 saat |
| Doğrulama testleri + onay | < 4 saat (tutkal ısınma süresi dahil) |
| **Toplam üretime dönüş** | **≈ 1 iş günü** (yedekler ve prosedür hazırsa) |

### 3.5 Olay müdahale RACI özeti

| Adım | OT Güvenlik | OT Mühendisi | Safety Sorumlusu | Vardiya / Operatör | Tedarikçi | Fabrika Müdürü |
|---|---|---|---|---|---|---|
| 1 Tespit | **R** | C | C | I | I | **A** |
| 2 İzolasyon | **R** | R | I | C | I | **A** |
| 3 Fiziksel güvenli duruş | I | C | **A** | **R** | — | I |
| 3b Adli kanıt | **R** | C | C | — | C | **A** |
| 4 Geri yükleme | C | **R** | R (Safety PLC) | — | R (C5'te 2. kişi) | **A** |
| 5 Doğrulama | C | R | **A/R** | C | C | I |
| 6 Üretime dönüş | C | C | **A** | I | I | R |
| CRA bildirimi | R | C | C | — | C | **A** |

### 3.6 Evidence Pack durumu (Lab 4 sonrası)

| EP | Başlık | Durum | Not |
|---|---|---|---|
| 02 | Network Architecture | **Taslak** | Hedef mimari çizildi; uygulama sonrası "Var" |
| 06 | Remote Access Procedure | Taslak → **Var** (prosedür yazıldı) | İlk gerçek oturum kaydıyla "Doğrulanmış" olur |
| 12 | Backup & Restore | **Taslak** | 3-2-1, altın imaj, mühürlü F-imza tanımlandı; geri yükleme provası gerekli |
| 13 | Incident Response | **Taslak** | 7 adımlı prosedür + seviyeler + RACI; tatbikat kaydıyla "Var" |
| 15 | Verification/Test | **Taslak** | Hata enjeksiyon testi (A1–A10) + kademeli devreye alma test planı |
