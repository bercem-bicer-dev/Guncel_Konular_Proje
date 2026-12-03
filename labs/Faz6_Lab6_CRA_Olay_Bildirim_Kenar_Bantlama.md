# FAZ 6 · LAB 6 — AB CRA Uyumluluğu ve Yasal Bildirim İş Akışı
## Otomatik Kenar Bantlama Makinesi (Besleme Ünitesi dahil · AIMSAD kaynaklı)

> **Sürüm notu (güncelleme 2 Aralık 2026):** Bu dosya Lab 6'nın ilk çıktısıdır. Evidence Pack durumları bu lab bittiği andaki durumu gösterir. Sonradan yapılan düzeltmeler bu dosyaya işlendi; bütün labları birleştiren güncel değerler (kaynaklı PL hesapları, IEC 62443 SL-C, kanıt durumları, 5 yıllık log saklama) proje raporundadır.

> **Çıktı:** Incident Workflow · **Evidence Pack başlıkları:** 10 Vulnerability Records · 11 Patch/Update Records · 13 Incident Response
> **Girdi:** Faz 3 (T3 tedarik zinciri, gece servis erişimi) · Faz 4 (olay müdahale adımları, adli kanıt koruma) · Faz 5 (SBOM, VEX, karar ağacı)
> **Hukuki dayanak:** Regulation (EU) 2024/2847 (CRA), Madde 14 — **11 Eylül 2026'dan beri uygulanıyor**
> **Hazırlanma tarihi:** 2 Aralık 2026
> **Uyarı:** Bu bir ders simülasyonudur. Şirket, ürün ve zafiyet kimlikleri **kurgusaldır**. Gerçek bir olayda bildirim içeriği ve muhatap CSIRT hukuk danışmanıyla teyit edilmelidir; SRP form alanları ENISA kılavuzlarına göre değişebilir.

---

## 0. Senaryo

| Alan | Değer |
|---|---|
| **Üretici** | *Örnek Makine A.Ş.* (kurgusal), Türkiye merkezli, AIMSAD üyesi kenar bantlama makinesi üreticisi. **AB'de ana yerleşimi yok**, ürünlerini Almanya'daki ithalatçısı üzerinden satıyor. |
| **Ürün** | **KBM-4500 Otomatik Kenar Bantlama Makinesi** · makine yazılımı **EdgeMaster SCADA 3.0.0–3.1.0** (üreticinin kendi yazılımı, SBOM C04) |
| **Sahadaki kurulu baz** | AB'de 412 makine (DE 168, PL 97, IT 61, RO 49, BG 37) · AB dışı 225 (TR 190, diğer 35) |
| **Zafiyet** | EdgeMaster'ın uzak servis API'sinde (`/service/v2/*`, HTTPS 443) **kimlik doğrulama atlatma**. Üretim derlemesinde kalmış bir hata ayıklama başlığı kimlik kontrolünü devre dışı bırakıyor. Kimliksiz saldırgan **reçete parametrelerini yazabiliyor** (tutkal set sıcaklığı, besleme hızı, alarm limitleri). |
| **Kimlik** | Dahili: `EMS-2026-007` · CVE: **CVE-2026-XXXXX** (rezerve edildi, kurgusal) · CWE-288 (alternatif yol ile kimlik doğrulama atlatma) |
| **CVSS v3.1** | **9.8** — `AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H` · ⚠️ CVSS fiziksel emniyet etkisini ölçmez; Safety 4.0 skoru ayrıca verilmiştir (§1.4) |
| **Nasıl ortaya çıktı?** | Polonya'daki bir müşteri fabrikasında gece 03:12'de "servis" oturumu olmadan tutkal set değeri 200 → 285 °C'ye çıktı, üst alarm limiti kapatıldı ve HMI'daki değer maskelendi (Faz 3 T4 deseni). Müşteri makinesinde **bağımsız STB** (SF5) kurulu olduğu için ısıtıcı 230 °C'de kesildi. **Yaralanma ve yangın yok.** Müşterinin SIEM'i alarm verdi ve müşteri üreticiye bildirdi. |

### 0.1 Bu olay neden CRA Madde 14 kapsamında?

| Kontrol | Cevap |
|---|---|
| Ürün "dijital unsurlu ürün" mü? | ✅ Evet: yazılım + ağ bağlantısı olan makine |
| AB pazarında mevcut mu? | ✅ Evet: 5 üye devlette 412 makine. Madde 14, 11 Eylül 2026'dan önce piyasaya arz edilmiş ürünleri de kapsar |
| **Aktif olarak istismar edilen zafiyet** mi? | ✅ Evet: müşteri sahasında, sistem sahibinin izni olmadan istismar edildiğine dair **güvenilir kanıt** var (log, ağ kaydı, değişen parametre) |
| Ayrıca **ciddi olay** mı? | ⚠️ Muhtemelen: ürünün kritik bir fonksiyonunun bütünlüğünü etkiledi. Üreticinin kendi servis portalı da ele geçirildiyse ikinci bir bildirim hattı açılır (§1.6) |
| Bildirimi kim yapar? | **Üretici** (Örnek Makine A.Ş.). Müşteri fabrika (işletmeci) CRA'nın bildirim muhatabı değildir; üreticiye bildirir ve kendi yükümlülüklerini (ör. NIS2 kapsamındaysa) ayrıca değerlendirir |
| Hangi CSIRT? | AB'de ana yerleşim yok → Madde 14(7) sırası: **yetkili temsilci → ithalatçı → dağıtıcı → en çok kullanıcının bulunduğu üye devlet**. Yetkili temsilci yok; ithalatçı Almanya'da → **Almanya'nın koordinatör CSIRT'i**. Bildirim ENISA'nın **Single Reporting Platform (SRP)** üzerinden yapılır; ENISA'ya eşzamanlı ulaşır |

---

## 1. Zaman Kritik Bildirim Zinciri

### 1.1 T=0 nedir?

**T=0 = üreticinin "farkına vardığı" an:** Müşteri bildirimi geldikten sonra üretici PSIRT'inin, istismarın **güvenilir kanıtını** doğruladığı an. Bu senaryoda T=0, **17 Kasım 2026 Salı 11:40 (TRT)**: PSIRT, müşterinin gönderdiği web sunucusu loglarında kimliksiz `/service/v2/recipe` yazma isteklerini kendi test ortamında yeniden üretti.

> **Dikkat:** "Farkına varma" anını geciktirmek için triajı yavaşlatmak bir savunma değildir. Müşteri ihbarı geldiği anda (08:15) olay kaydı açılır, triaj saatlerle ölçülür ve tüm zaman damgaları kayda geçer (Faz 4 Adım 1). Bu senaryoda ihbar ile T=0 arasında 3 saat 25 dakika var ve hepsi belgelenmiş.

### 1.2 Zaman çizelgesi

```mermaid
gantt
    title CRA Md.14 — EMS-2026-007 bildirim zinciri (T0 = 17.11.2026 11:40 TRT)
    dateFormat  YYYY-MM-DD HH:mm
    axisFormat  %d.%m
    section Tespit
    Müşteri ihbarı + triaj           :done, a0, 2026-11-17 08:15, 3h
    T0 farkına varma                  :milestone, m0, 2026-11-17 11:40, 0h
    section Yasal bildirim
    24 s Erken uyarı (son: 18.11 11:40) :crit, b1, 2026-11-17 11:40, 24h
    72 s Bildirim (son: 20.11 11:40)    :crit, b2, 2026-11-17 11:40, 72h
    Nihai rapor (yama + 14 gün)          :crit, b4, 2026-11-23 18:00, 14d
    section Teknik
    Sunucu tarafı engel + geçici önlem   :c1, 2026-11-17 12:00, 10h
    Yama geliştirme + test (EMS 3.1.1)   :c2, 2026-11-18 08:00, 5d
    Yama yayımı (düzeltici önlem hazır)  :milestone, m1, 2026-11-23 18:00, 0h
    section Kullanıcılar
    Güvenlik bülteni v1.0 (Md.14(8))     :d1, 2026-11-17 22:00, 2h
    Bülten v2.0 (yama)                    :d2, 2026-11-23 18:00, 2h
```

| Kilometre taşı | Zaman | Yasal son tarih | Gerçekleşen |
|---|---|---|---|
| Müşteri ihbarı | 17.11 08:15 | — | Olay kaydı açıldı |
| **T=0 · farkına varma** | **17.11 11:40** | — | PSIRT kanıtı doğruladı |
| Geçici önlem (sunucu tarafı) | 17.11 ~22:00 | — | Tedarikçi portalı kapatıldı, IoC'ler engellendi |
| Güvenlik bülteni v1.0 | 17.11 22:00 | "gecikmeksizin" (Md. 14(8)) | Tüm AB ve AB dışı müşterilere |
| **24 s Erken uyarı** | 18.11 **09:30** | **18.11 11:40** | ✅ 2 s 10 dk erken |
| **72 s Bildirim** | 20.11 **10:00** | **20.11 11:40** | ✅ |
| Yama (EMS 3.1.1) yayımlandı = **düzeltici önlem mevcut** | **23.11 18:00** | — | Nihai rapor saati başlar |
| **Nihai rapor** | 05.12 (planlı) | **07.12 18:00** (23.11 + 14 gün) | ⏳ Bugün 02.12: 5 gün kaldı |

> **14 günün başlangıç noktası:** Aktif istismar edilen zafiyette 14 gün **T=0'dan değil**, düzeltici veya hafifletici önlemin **kullanıma sunulduğu andan** sayılır. Bu senaryoda yama T0 + 6 gün 6 saatte yayımlandı, dolayısıyla nihai rapor son tarihi T0 + ~20 gündür.

### 1.3 İlk 24 Saat — Erken Uyarı (Early Warning)

**Amaç:** Otoriteyi hızla haberdar etmek. Tam analiz beklenmez; **eksik bilgiyle zamanında gönderim**, eksiksiz bilgiyle geç gönderimden iyidir.

| Alan | İçerik (EMS-2026-007) |
|---|---|
| Bildirim türü | **Aktif olarak istismar edilen zafiyet** (Md. 14(2)(a)) |
| Üretici | Örnek Makine A.Ş., TR · AB ithalatçısı: [ithalatçı adı], DE · PSIRT irtibat: psirt@ornekmakine.example, +90 … (7/24) |
| Ürün | KBM-4500 Otomatik Kenar Bantlama Makinesi; yazılım bileşeni EdgeMaster SCADA |
| Etkilenen sürümler (ilk değerlendirme) | EdgeMaster **3.0.0 – 3.1.0** |
| **Ürünün bulunduğu üye devletler** | **DE, PL, IT, RO, BG** (412 kurulu makine) |
| İstismar durumu | **Doğrulanmış:** 1 müşteri sahasında (PL). Diğer sahalarda inceleme sürüyor |
| Kısa açıklama | Uzak servis API'sinde kimlik doğrulama atlatma; kimliksiz uzak saldırganın makine reçete parametrelerini değiştirmesine izin veriyor |
| Olası etki (ön) | Proses parametrelerinin yetkisiz değişimi; **makine emniyetine potansiyel etki** (aşırı ısınma). Bağımsız emniyet donanımı olan sahada fiziksel zarar oluşmadı |
| Kötü niyetli eylem şüphesi | **Evet:** kasıtlı, gece saatinde, alarm bastırma ile |
| Alınan ilk önlem | Tedarikçi uzak erişim portalı devre dışı; bilinen saldırgan IP'leri engellendi; kullanıcılara bülten gönderildi |
| Bilgi hassasiyeti | **TLP:AMBER**: yama yayımlanana kadar teknik ayrıntıların yayılmaması talep ediliyor |

**Gönderilmeyecekler (24 s'te):** kök neden spekülasyonu, kesinleşmemiş saldırgan atfı, müşteri adları.

### 1.4 İlk 72 Saat — Zafiyet / Olay Bildirimi (Notification)

**Amaç:** Zafiyetin niteliği, ilk etki analizi ve yayılım durumu. 24 saatlik bilgiler güncellenir.

| Alan | İçerik |
|---|---|
| **Ürün hakkında genel bilgi** | KBM-4500: kenar bantlama makinesi; EdgeMaster SCADA makine IPC'sinde (Windows 10 IoT LTSC) çalışır; uzak servis API'si HTTPS 443, makinenin 4G uzak bakım modülü veya fabrika ağı üzerinden erişilebilir |
| **Zafiyetin niteliği** | CWE-288. `X-Debug-Session` başlığı içeren istekler `/service/v2/*` uç noktalarında kimlik doğrulama ara katmanını atlıyor. Etkilenen işlevler: reçete okuma/yazma, alarm limiti yazma, HMI gösterim tamponu yazma. **Safety PLC'ye yazma bu API'den mümkün değil** (C4/C5 tasarımı, Faz 2) |
| **İstismarın genel niteliği** | İnternetten 443'e erişilebilen makinelerde (4G modülü doğrudan açık olanlar) **ön koşulsuz** uzaktan istismar. Gözlenen TTP'ler (MITRE ATT&CK for ICS): T0883 *Internet Accessible Device* → T0836 *Modify Parameter* → T0878 *Alarm Suppression* → T0832 *Manipulation of View* |
| **Ciddiyet** | CVSS v3.1 9.8. **Safety 4.0 skoru:** L=3 × S=3 × E=3 = **27 Kritik** (STB'siz makinelerde); STB + Safety Zone uygulanmış makinelerde S fiilen sınırlanır |
| **İlk etki analizi** | Kurulu baz: AB'de 412. Telemetriye göre 4G modülü internete doğrudan açık olan: **137** (%33). Bunların 96'sında bağımsız STB yok (eski konfigürasyon) → **yüksek öncelikli sahalar** |
| **Yayılım durumu** | Doğrulanmış istismar: **3 saha** (PL ×2, RO ×1). Şüpheli tarama: 14 saha. İnternet geneli tarama izlerine (port 443, `/service/v2/status` parmak izi) göre istismarın **otomatikleşmiş olabileceği** değerlendiriliyor |
| **Üreticinin aldığı önlemler** | (1) Uzak erişim portalı kapatıldı, tüm servis sertifikaları iptal edildi; (2) IoC'ler müşterilerle paylaşıldı; (3) yüksek öncelikli 96 sahaya saha ekibi yönlendirildi; (4) yama geliştirmesi sürüyor, hedef 23.11 |
| **Kullanıcıların alabileceği önlemler** | Bülten v1.0'daki 6 adım (§2): uzak erişimi kapat, 443'ü dışarıya kapat, Jump Server dışı erişimi engelle, STB'yi doğrula, reçete üst sınırlarını kontrol et, logları koru |
| **Hassasiyet** | TLP:AMBER (yama yayımlanana kadar) |
| **CSIRT ara rapor talebi** | İstenirse güncel durum ara raporu verilecek; PSIRT irtibatı 7/24 |

### 1.5 Nihai Rapor (Final Report) — düzeltici önlemden sonra 14 gün içinde

**Amaç:** Kapanış: kök neden, yama, kullanıcılara dağıtılan önlemlerin belgelenmesi.

| Bölüm | İçerik | Kanıt / ek |
|---|---|---|
| **1. Zafiyet açıklaması** | Kimlik doğrulama atlatma, etkilenen uç noktalar, etkilenen sürümler (3.0.0–3.1.0), düzeltilmiş sürüm **3.1.1** | CVE kaydı, CSAF bülteni |
| **2. Ciddiyet ve etki** | CVSS 9.8; Safety 4.0 skoru 27 → yama + telafi edici sonrası 3. **Fiziksel sonuç:** 3 istismar sahasının hiçbirinde yaralanma/yangın yok; 2 sahada STB tetiklendi, 1 sahada operatör uyumsuzluğu fark etti | Saha raporları, STB olay kayıtları |
| **3. Kök neden analizi** | (a) **Teknik:** hata ayıklama başlığı derleme bayrağıyla kapatılması gerekirken sürüm 3.0.0'daki bir build script değişikliğiyle üretim derlemesinde aktif kaldı. (b) **Süreç:** güvenli geliştirme yaşam döngüsünde (SDL) üretim derlemesi için "debug yüzeyi yok" kontrolü yoktu; sızma testi kapsamı servis API'sini içermiyordu. (c) **Mimari:** sahadaki makinelerin %33'ünde 4G modülü internete doğrudan açıktı (üreticinin varsayılan kurulumu) | 5 Neden analizi, git commit geçmişi, test raporları |
| **4. Kötü niyetli aktör bilgisi** | Kaynak IP'ler (bulut sağlayıcı aralıkları, 3 ülke), kullanılan araç parmak izi, zaman deseni (yerel saatle gece 02–04). **Atıf yapılmadı**; bilgiler CSIRT ile paylaşıldı | IoC listesi (STIX) |
| **5. Güvenlik güncellemesi** | **EdgeMaster 3.1.1**: hata ayıklama yolu kaldırıldı; tüm `/service/*` uç noktalarında zorunlu mTLS + kişisel hesap; varsayılan **uzak servis kapalı**; reçete yazımında sunucu tarafı üst sınır (tutkal ≤ 220 °C). İmzalı paket, SHA-256: `…`. **Ücretsiz**, güvenlik güncellemesi olarak ayrı yayımlandı (özellik güncellemesinden bağımsız) | Sürüm notları, imza doğrulama talimatı, güncellenmiş SBOM + VEX |
| **6. Kullanıcılara dağıtılan düzeltici önlemler** | Bülten v1.0 (17.11), v2.0 (23.11, yama), v2.1 (rapor tarihi). Kanallar: e-posta, müşteri portalı, CSAF 2.0 makine-okunur bülten, ithalatçı ve bayiler. **Uygulama oranı:** yama %71 (292/412), uzak erişim kapalı %94 (387/412). Ulaşılamayan 25 müşteri için saha ziyareti planlandı | Dağıtım kayıtları, okundu bilgisi, saha ziyaret listesi |
| **7. Yapısal önlemler** | SDL'ye "release build hardening" kontrolü; servis API'sinin yıllık sızma testi; 4G modülü varsayılan kapalı + Jump Server mimarisi (Faz 4) tüm yeni makinelerde standart; STB tüm sahadaki makinelere ücretsiz retrofit kampanyası | Değişiklik yönetimi kayıtları (EP 14) |

### 1.6 Paralel hat: "ciddi olay" bildirimi

Soruşturmada saldırganın üreticinin **kendi tedarikçi portalına** (Faz 2 AC11, paylaşılan hesap) da erişim sağladığı anlaşılırsa, bu **ürün güvenliğini etkileyen ciddi bir olaydır** ve **ayrı bir bildirim hattı** açılır:

| | Aktif istismar edilen zafiyet hattı | Ciddi olay hattı |
|---|---|---|
| 24 s | Erken uyarı | Erken uyarı (+ yasa dışı/kötü niyetli eylem şüphesi) |
| 72 s | Zafiyet bildirimi | Olay bildirimi |
| Nihai | **Düzeltici önlemden + 14 gün** | **72 s bildiriminden + 1 ay** |

### 1.7 İç iş akışı ve sorumluluklar (RACI)

| Görev | PSIRT | OT/Ürün Mühendisliği | Safety Sorumlusu | Hukuk/Uyum | Müşteri Hizmetleri | Genel Müdür |
|---|---|---|---|---|---|---|
| Triaj ve T=0 kararı | **R** | C | C | C | I | **A** |
| 24 s erken uyarı (SRP) | **R** | C | I | C | I | **A** |
| 72 s bildirim | **R** | R | C (emniyet etkisi) | C | I | **A** |
| Yama geliştirme | C | **R** | C | I | I | **A** |
| Kullanıcı bilgilendirme (Md. 14(8)) | R | C | C | C | **R** | **A** |
| Nihai rapor | **R** | R | C | R | C | **A** |
| SRP hesapları (birincil + yedek, MFA) | **R** | — | — | C | — | A |

### 1.8 İşletmeci (müşteri fabrika) gözüyle

| Ne yapar? | Neden |
|---|---|
| Üreticiye **derhal** bildirir (PSIRT e-posta + telefon) | Üreticinin CRA saati müşterinin ihbarıyla fiilen başlar |
| Faz 4 adımlarını uygular: uzak erişimi kes, **cihazları kapatma/resetleme**, güvenli duruş, kanıtı koru | Kanıt hem üreticinin 72 s bildirimi hem de kendi soruşturması için gerekir |
| Kendi yükümlülüklerini değerlendirir: NIS2 kapsamındaysa kendi CSIRT'ine (24 s / 72 s / 1 ay); kişisel veri etkilendiyse KVKK/GDPR; Türkiye'deki tesisler için USOM ile koordinasyon | CRA üreticiyi bağlar; işletmecinin ayrı mevzuatı olabilir |
| Bülteni uygular ve **uygulama kaydını** üreticiye geri bildirir | Üreticinin nihai rapordaki "uygulama oranı" verisi buradan gelir |

### 1.9 Hazırlık kontrol listesi (olaydan önce)

- [ ] Madde 14(7)'ye göre muhatap CSIRT belirlendi ve **gerekçesi yazıldı** (ithalatçı → DE)
- [ ] SRP'de birincil ve yedek temsilci hesapları açıldı (MFA'lı)
- [ ] PSIRT 7/24 irtibat bilgisi web sitesinde ve makine dokümantasyonunda yayımlandı
- [ ] SBOM her sürüm için güncel (Faz 5): "ürünümde bu bileşen var mı?" sorusu **dakikalar** içinde cevaplanabiliyor
- [ ] Kurulu baz listesi: hangi seri numarası, hangi üye devlette, hangi yazılım sürümüyle?
- [ ] Bülten şablonu (aşağıda) ve CSAF 2.0 şablonu hazır
- [ ] Yılda en az bir kez 24/72 saat **masa başı tatbikatı** (EP 13)

---

## 2. Müşteri / Operatör Güvenlik Bülteni Örneği

> CRA Madde 14(8): Üretici, aktif istismar edilen zafiyetten haberdar olduktan sonra **etkilenen kullanıcıları** (gerekirse tüm kullanıcıları) zafiyet ve alabilecekleri **risk azaltıcı / düzeltici önlemler** hakkında, uygun olduğunda **makine-okunur formatta** bilgilendirir. Aşağıdaki bülten insan-okunur sürümdür; aynı içerik CSAF 2.0 JSON olarak da yayımlanır.

---

### 🔴 GÜVENLİK BÜLTENİ · OMS-SA-2026-007 · v1.0

**Örnek Makine A.Ş. Ürün Güvenliği Ekibi (PSIRT)**
**Yayım:** 17 Kasım 2026, 22:00 TRT · **Sınıflandırma:** TLP:AMBER — yalnızca KBM-4500 kullanıcıları ve onların bakım hizmet sağlayıcıları ile paylaşınız
**Önem:** **KRİTİK** · CVSS v3.1 9.8 · **Makine emniyetine potansiyel etki: VAR**

#### Özet
KBM-4500 Otomatik Kenar Bantlama Makinesi'nin EdgeMaster SCADA yazılımında, uzak servis arayüzü üzerinden **kimlik doğrulaması olmadan makine reçete parametrelerinin değiştirilmesine** izin veren bir güvenlik açığı tespit edilmiştir. Açık **sahada aktif olarak istismar edilmektedir**. Gözlenen saldırılarda tutkal kazanı sıcaklık değeri yükseltilmiş, alarmlar kapatılmış ve operatör ekranındaki değerler maskelenmiştir.

**Güvenlik yaması hazırlanmaktadır (hedef: 23 Kasım 2026).** Yama yayımlanana kadar aşağıdaki geçici önlemleri **bugün** uygulamanızı rica ediyoruz.

#### Etkilenen ürünler
| Ürün | Yazılım | Etkilenen sürümler | Düzeltilmiş sürüm |
|---|---|---|---|
| KBM-4500 (tüm seri numaraları) | EdgeMaster SCADA | 3.0.0 – 3.1.0 | 3.1.1 (yayımlanacak) |

*Sürümünüzü öğrenmek için:* HMI → Sistem → Hakkında → "EdgeMaster sürümü".

#### Hemen uygulanacak geçici önlemler

| # | Önlem | Nasıl? | Doğrulama |
|---|---|---|---|
| **1** | **Uzak erişimi kapatın** | Elektrik panosu üzerindeki **"UZAK ERİŞİM İZNİ" anahtarını KAPALI** konuma getirin. Anahtar yoksa 4G uzak bakım modülünün **güç fişini çekin** veya anten kablosunu sökün | Modül üzerindeki "VPN/ONLINE" LED'i sönük olmalı |
| **2** | **443 numaralı portu dışarıya kapatın** | Fabrika güvenlik duvarında makine IP'sine (IPC) **dışarıdan gelen** tüm HTTPS (443) trafiğini engelleyin. Yalnızca kendi Jump Server'ınızdan izin verin | Dış ağdan `https://<makine-ip>/service/v2/status` erişilemez olmalı |
| **3** | **Tutkal kazanı bağımsız sıcaklık sınırlayıcısını (STB) kontrol edin** | Makinenizde STB varsa test düğmesiyle çalıştığını doğrulayın. **STB yoksa** makineyi yalnızca **sürekli operatör gözetiminde** çalıştırın ve bizimle iletişime geçin: **ücretsiz STB retrofiti** planlanacaktır | STB ekranı, PLC'den bağımsız gerçek sıcaklığı gösterir |
| **4** | **Reçete değerlerini kontrol edin** | HMI → Reçeteler: tutkal set değeri **≤ 220 °C**, besleme hızı makine etiketindeki sınır içinde olmalı. Alarm limitleri → "aktif" olmalı. **HMI değerini STB'nin yerel göstergesiyle karşılaştırın** | Fark > 5 °C ise ekran manipüle edilmiş olabilir: makineyi durdurun, bize bildirin |
| **5** | **Uzlaşma belirtilerini kontrol edin** | IPC'deki `C:\EdgeMaster\logs\web\` altında, aşağıdaki IoC'leri arayın | Bulursanız → **#6** |
| **6** | **Şüphe varsa: kanıtı koruyun, bize bildirin** | Makineyi **E-Stop ile güvenli duruşa** alın. **IPC'yi kapatmayın, yeniden başlatmayın, logları silmeyin.** Ağ kablosunu çekin ve PSIRT'i arayın | — |

> ⚠️ **Emniyet notu:** Bu açık **Safety PLC'ye ve emniyet fonksiyonlarına (acil durdurma, kapak kilitleri, ışık perdesi) yazma imkânı vermez.** Bu fonksiyonlar EdgeMaster'dan bağımsızdır ve çalışmaya devam eder. Ancak tutkal kazanı aşırı sıcaklık koruması **yalnızca yazılımsal** olan eski konfigürasyonlu makineler risk altındadır (Önlem #3).

#### Uzlaşma göstergeleri (IoC)
| Tür | Değer |
|---|---|
| HTTP başlığı | `X-Debug-Session:` içeren istekler |
| URL deseni | `/service/v2/recipe` veya `/service/v2/alarm/limits` için `PUT`/`POST`, **oturum çerezi olmadan** |
| Zaman deseni | Yerel saatle 02:00–04:00 arası reçete değişikliği |
| Kaynak IP'ler | Müşteri portalında (giriş gerektirir) yayımlanmıştır |

#### Zaman çizelgesi
| Tarih | Olay |
|---|---|
| 17.11.2026 | Açık doğrulandı; bu bülten (v1.0) yayımlandı; ilgili AB makamlarına bildirim süreci başlatıldı |
| 23.11.2026 (hedef) | EdgeMaster 3.1.1 güvenlik güncellemesi: **ücretsiz**, imzalı, müşteri portalından ve servis ekibi aracılığıyla |

#### İletişim
**PSIRT 7/24:** psirt@ornekmakine.example · +90 XXX XXX XX XX
**Müşteri portalı:** (giriş gerektirir) → Güvenlik Bültenleri → OMS-SA-2026-007
Makine-okunur sürüm: `OMS-SA-2026-007.csaf.json`

#### Revizyon geçmişi
| Sürüm | Tarih | Değişiklik |
|---|---|---|
| 1.0 | 17.11.2026 | İlk yayım |

---

### 2.1 Bülten dağıtım prosedürü

| Adım | Ne? | Kim? | Süre |
|---|---|---|---|
| 1 | Kurulu baz listesinden etkilenen sürüme sahip **tüm** müşterileri çıkar (AB + AB dışı). Etkilenmeyen sürümdeki müşterilere kısa bilgi notu | Müşteri hizmetleri + PSIRT | T0 + 4 s |
| 2 | Öncelik sırası: (a) istismar doğrulanmış sahalar → telefon; (b) 4G modülü internete açık **ve** STB'siz sahalar (96) → telefon + e-posta; (c) diğerleri → e-posta + portal | Müşteri hizmetleri | T0 + 10 s içinde (a)–(b) |
| 3 | Bülteni yerel dillerde yayımla (TR, EN, DE, PL, IT, RO, BG) | PSIRT + ithalatçı/bayiler | T0 + 24 s |
| 4 | **Okundu/uygulandı teyidi** topla: müşteriden Önlem #1–#4 için "uygulandı" geri bildirimi | Müşteri hizmetleri | Günlük takip |
| 5 | 48 saat içinde yanıt vermeyen müşteri → bayi aracılığıyla telefon → gerekirse saha ziyareti | Saha servis | T0 + 48–96 s |
| 6 | Yama yayımında **v2.0**; nihai raporla **v2.1**. TLP:CLEAR'a geçiş ve kamuya açık yayım (CVE kaydı ile) | PSIRT | Yama + nihai rapor |
| 7 | Dağıtım ve uygulama kayıtları nihai rapora (§1.5 Bölüm 6) ve EP 13'e eklenir | PSIRT | Sürekli |

### 2.2 Evidence Pack durumu (Lab 6 sonrası)

| EP | Başlık | Durum | Not |
|---|---|---|---|
| 13 | Incident Response | Taslak → **Var** | Faz 4 teknik müdahale + bu yasal bildirim iş akışı; tatbikat kaydıyla "Doğrulanmış" |
| 10 | Vulnerability Records | **Var** | EMS-2026-007 VEX/CSAF kaydı eklendi |
| 11 | Patch/Update Records | **Var** | EdgeMaster 3.1.1 dağıtım ve uygulama oranı |
| 14 | Change Management | Taslak | SDL "release build hardening" değişikliği kaydedildi |
