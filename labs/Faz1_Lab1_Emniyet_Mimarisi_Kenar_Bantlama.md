# FAZ 1 · LAB 1 — Emniyet Mimarisi (Safety Architecture)
## Otomatik Kenar Bantlama Makinesi (Besleme Ünitesi dahil · AIMSAD kaynaklı)

> **Sürüm notu (güncelleme 2 Aralık 2026):** Bu dosya Lab 1'in ilk çıktısıdır. Evidence Pack durumları bu lab bittiği andaki durumu gösterir. Sonradan yapılan düzeltmeler bu dosyaya işlendi; bütün labları birleştiren güncel değerler (kaynaklı PL hesapları, IEC 62443 SL-C, kanıt durumları, 5 yıllık log saklama) proje raporundadır.

> **Çıktı:** Safety Function Map · **Evidence Pack başlığı:** 03 Safety Functions (durum: *Taslak*)
> **Yöntem:** Safety 4.0 Bootcamp — Lab 1 (Şişeleme Hattı / PaketPro 3000 çözümlü örnekleriyle aynı 8 soru)
> **Hazırlanma tarihi:** 2 Aralık 2026
> **Kapsam varsayımı:** Tek taraflı, zincir/paletli beslemeli otomatik kenar bantlama makinesi. İstasyonlar: besleme ünitesi → ön freze → tutkal kazanı + tutkal merdanesi → bant besleme & giyotin → baskı merdaneleri → uç kesme → kaba/ince freze (son freze) → köşe dönme → kazıyıcı/polisaj. Talaş emiş sistemine bağlı.

---

## 1. Mevzuat Bağlayıcılığı: Neden iki tarih, neden iki ayrı kanıt?

| | **11 Eylül 2026 — CRA (AB) 2024/2847** | **20 Ocak 2027 — Makine Tüzüğü (AB) 2023/1230** |
|---|---|---|
| **Bugünkü durum (02.12.2026)** | **Yürürlükte** — 82 gündür geçerli | **49 gün kaldı** |
| **Ne başlıyor?** | Madde 14 bildirim yükümlülüğü (diğer temel gereksinimler 11 Aralık 2027'de) | Tüzüğün tamamı; 2006/42/AT Direktifi'nin yerini alır, geçiş dönemi yok |
| **Düzenlenen nesne** | Makinedeki **dijital unsurlu ürünün** siber güvenlik özellikleri ve piyasa sonrası zafiyet yönetimi | Makinenin **fiziksel emniyeti** — piyasaya arz anındaki uygunluk ve CE |
| **Tetikleyici** | Bir olay: aktif istismar edilen zafiyet veya ciddi siber olay | Bir an: makinenin piyasaya arzı / hizmete alınması |
| **Zaman yapısı** | Sürekli saat: **24 s** erken uyarı → **72 s** bildirim → **14 gün** (düzeltici önlemden sonra, zafiyet) / **1 ay** (ciddi olay) nihai rapor | Bir kerelik uygunluk değerlendirmesi + teknik dosya (10 yıl saklama) |
| **Muhatap** | CSIRT koordinatörü + ENISA — Single Reporting Platform (SRP) | Piyasa gözetim otoritesi; YZ'li emniyet bileşeni varsa onaylanmış kuruluş |
| **Kapsadığı makineler** | Piyasada **zaten bulunan** makineler dahil | 20.01.2027'den sonra piyasaya arz edilen makineler |
| **Gereken kanıt** | PSIRT/olay prosedürü, SBOM, zafiyet kayıtları, SRP kaydı, log saklama politikası, bildirim tatbikat kaydı | ISO 12100 risk değerlendirmesi, ISO 13849-1/-2 PL hesabı ve doğrulaması, Ek III **1.1.9** (bozulmaya karşı koruma) ve **1.2.1** (kontrol sistemlerinin kötü niyetli girişimlere dayanıklılığı, müdahale/yazılım sürüm kaydı) kanıtı, AB Uygunluk Beyanı |

**Teknik gerekçe — neden biri ötekini otomatik karşılamaz?**

1. **Farklı soru.** CRA *"zafiyet istismar edildiğinde zamanında haber verdin mi, nasıl düzelttin?"* diye sorar. Makine Tüzüğü *"siber müdahale emniyet fonksiyonunu bozup insana zarar verebilir mi, bunu tasarımda önledin mi?"* diye sorar. Biri süreç kanıtı (kayıt, saat damgası), öteki tasarım kanıtı (mimari, PL doğrulaması) ister.
2. **Farklı an.** CRA kanıtı makinenin ömrü boyunca **sürekli üretilir** (her olay yeni bir kayıt doğurur). Makine Tüzüğü kanıtı **piyasaya arz anında** teknik dosyada eksiksiz olmalıdır.
3. **Farklı denetçi.** CSIRT/ENISA, CE dosyasına bakmaz; piyasa gözetimi de SRP bildirimini teknik dosya yerine saymaz.
4. **Ortak hammadde, ayrı eşleme.** IEC 62443 Zone/Conduit analizi ve SBOM her iki dosyayı da besler, ama her mevzuatın maddesine **ayrı ayrı eşlenmelidir** (ör. aynı Zone diyagramı → MR 1.1.9 kanıtı **ve** CRA zafiyet yönetimi kanıtı).
5. **Kenar bantlama özelinde:** Bu makine Makine Tüzüğü Ek I listesinde yer almadığı için normalde **iç üretim kontrolü (Modül A)** yeterlidir. Ancak Lab 7'de bir **YZ'li emniyet bileşeni** (ör. emniyet işlevi gören kamera) eklenirse Ek I Kısım A kapsamına girer ve **onaylanmış kuruluş** zorunlu olur. Yani YZ kararı mevzuat yolunu da değiştirir.

> **Sonuç:** Bootcamp'teki altın kural geçerli: *"İki mevzuat birbirini otomatik karşılamaz — her biri için AYRI kanıt üretilir."* Kenar bantlama makinesi için CRA saati zaten işliyor, CE dosyası ise 49 gün içinde 1.1.9/1.2.1 kanıtıyla tamamlanmalı.

---

## 2. Tehlike Kaynakları (ISO 12100 tehlike tanımı)

| # | Tehlike kaynağı | Tehlike türü | Olası zarar | Ciddiyet |
|---|---|---|---|---|
| H1 | **Besleme ünitesi** — paletli zincir konveyör + üst baskı kayışı, panel girişi | Mekanik: ezilme, sıkışma, içeri çekilme | Parmak/el ezilmesi, kırık | S2 |
| H2 | **Ön freze ünitesi** (2 motor, ~9.000 d/dk, elmas uçlu) | Mekanik: kesme; parça/talaş fırlaması; **uzun durma süresi (run-down)** | Uzuv kaybı, göz yaralanması | S2 |
| H3 | **Tutkal kazanı + tutkal merdanesi** (EVA ~180–210 °C, PUR ~130–150 °C) | Termal: sıcak yüzey, sıcak tutkal sıçraması; yangın; PUR buharı | 2./3. derece yanık, yangın, solunum etkisi | S2 |
| H4 | **Giyotin kesici** (pnömatik bant kesme bıçağı) | Mekanik: kesme/makaslama; depolanmış pnömatik enerji | Parmak amputasyonu | S2 |
| H5 | **Baskı merdaneleri** (bant presleme, pnömatik baskı) | Mekanik: merdane–panel arası sıkışma noktası (in-running nip) | Parmak/el ezilmesi | S2 |
| H6 | **Son freze üniteleri** — uç kesme testereleri, kaba/ince freze, köşe dönme | Mekanik: kesme; yüksek devir; ani hareket eden köşe dönme kafası | Uzuv kaybı | S2 |
| H7 | Kazıyıcı / polisaj | Mekanik: sürtünme, dolanma | Sıyrık, dolanma | S1 |
| H8 | Talaş emiş / ahşap tozu | Toz patlaması, yangın, solunum | Yangın, uzun dönem sağlık | S2 |
| H9 | Elektrik ve pnömatik enerji | Elektrik çarpması, beklenmeyen hareket | Ölüm / ciddi yaralanma | S2 |

> **Makineye özel kritik nokta:** Freze motorları güç kesildikten sonra **10 saniyeden uzun süre dönmeye devam edebilir**. Bu yüzden "gücü kes" tek başına safe state değildir. **Frenli duruş (SS1) + duruş izlemeli kapak kilidi** gerekir. Ahşap işleme C-tipi standartları (kenar bantlama için ISO 19085-17:2021; Avrupa'da eski EN 1218-4'ün yerini alan EN ISO 18217:2015) bu nedenle fren süresi sınırı koyar.

---

## 3. Normal Kontrol Yolu vs. Emniyet Yolu (Safety Path)

### 3.1 Karşılaştırma tablosu

| Kriter | **Normal Kontrol Yolu** (üretim) | **Emniyet Yolu** (koruma) |
|---|---|---|
| Amaç | Panel besleme hızı, tutkal sıcaklığı, freze konumları, reçete | İnsanı tehlikeden korumak, makineyi safe state'e götürmek |
| Mantık birimi | Standart PLC + IPC/HMI | **Safety PLC** (çift kanallı, öz denetimli, PL e/SIL 3 sertifikalı) veya emniyet rölesi |
| Girişler | Panel varlık sensörleri, enkoder, termokupl (PT100), basınç sensörü | **E-Stop** (çift kanal NC), **kapak switch'leri + kilit** (kodlu RFID), **ışık perdesi** (Tip 4), duruş izleme, **bağımsız sıcaklık sınırlayıcı (STB)**, mod seçici anahtar |
| Çıkışlar | Servo/VFD hız referansı, ısıtıcı SSR, pnömatik valfler | **STO** (Safe Torque Off), **SS1** (frenli duruş), **emniyet kontaktörleri (K1/K2, zorla kılavuzlu)**, güvenli pnömatik tahliye valfi (çift gövdeli) |
| Haberleşme | PROFINET / Modbus TCP, OPC UA, MQTT (bulut) | **PROFIsafe / FSoE** (black channel, CRC + watchdog) veya **hardwired** |
| Arıza davranışı | Arızada son durumda kalabilir / hata mesajı verir | **Fail-safe:** her algılanan arıza → safe state |
| Değişiklik yönetimi | Mühendis/operatör reçete değiştirebilir | Parola + anahtar şalter + **checksum/CRC** imzası; değişiklik = yeniden doğrulama (ISO 13849-2) |
| Uzak erişim | IPC üzerinden var (bakım, güncelleme) | **Olmamalı.** Yalnızca okuma (diyagnostik); yazma = yerel + fiziksel anahtar |
| Standart | IEC 61131, IEC 62443 (security) | ISO 13849-1/-2, IEC 62061, IEC 60204-1, ISO 13850, ISO 14119 |
| Performans | Hız, verim, kalite | PLr / SIL — riskle orantılı güvenilirlik |

### 3.2 Metin şeması

```
═══════════════════════════ NORMAL KONTROL YOLU · ÜRETİM ═══════════════════════════

 [Bulut/MES] ──MQTT/OPC UA──┐
 [Uzak Bakım Modülü/4G] ────┤
 [Servis Dizüstü / USB] ────┼──► [ IPC / HMI ] ──PROFINET──► [ Normal PLC ] ──► [Servo/VFD: besleme zinciri, frezeler]
                            │    (reçete: hız,               (üretim mantığı)  ├─► [Isıtıcı SSR: tutkal kazanı]
                            │     sıcaklık, kalınlık)                          └─► [Pnömatik: giyotin, baskı merdaneleri]
                            │            │
                            │            │  ⚠ DİJİTAL KESİŞİM NOKTASI (sarı çizgi)
                            │            │  • Safety PLC proje dosyası indirme (TIA/engineering portu)
                            │            │  • Sürücülerdeki entegre emniyet parametreleri (SLS/SS1)
                            │            │  • Muting zamanları, mod seçimi HMI'da yazılımsal mı?
                            ▼            ▼
═══════════════════════════ EMNİYET YOLU · KORUMA · AYRI VE BAĞIMSIZ ═══════════════

 [E-Stop ×4 (çift kanal)]  ──┐
 [Kapak switch + kilit ×6] ──┤
 [Işık perdesi (besleme)]  ──┼──► [ SAFETY PLC ] ──► [ STO + SS1 (fren) ] ─────► SAFE STATE
 [Duruş izleme (enkoder)]  ──┤    PL e / SIL 3     ──► [ K1/K2 emniyet kontaktörü ]   • tüm motorlar durmuş, tork yok
 [Mod seçici anahtar]      ──┤    çift kanal        ──► [ Güvenli pnömatik tahliye ]   • giyotin üstte, mekanik kilitli
 [Reset butonu]            ──┘                                                       • baskı merdaneleri açık (basınç yok)
                                                                                     • tutkal ısıtıcısı enerjisiz
 [STB bağımsız sıcaklık sınırlayıcı] ─── HARDWIRED (PLC'siz) ──► [Isıtıcı kontaktörü] ─► • kapaklar kilitli → duruş doğrulanınca açılır
```

> **Tasarım ilkesi:** Üst yol üretim içindir, alt yol hayat için. Alt yolun tek dijital kapısı **mühendislik erişimi**dir. O kapı IPC'den ve uzak erişimden fiziksel olarak ayrılırsa (anahtar şalter + yerel bağlantı + checksum izleme), **IPC ele geçse bile makine güvenli tarafta kalır** (Bootcamp Lab 4 "functional safety köprüsü").

---

## 4. Lab 1 — 8 Kritik Soru Cevap Matrisi (Kenar Bantlama Makinesi)

| # | Soru | Otomatik Kenar Bantlama Makinesi — Cevap |
|---|---|---|
| **1** | **Tehlike nedir? İnsan neyden zarar görür?** | **Tehlike:** Besleme zinciri ile üst baskı kayışı arasındaki sıkışma noktası; yüksek devirli ön/son freze ve uç kesme testereleri; 180–210 °C tutkal kazanı ve merdanesi; pnömatik giyotin; baskı merdanesi sıkışma noktası; ahşap tozu. **Zarar:** Parmak/el ezilmesi ve amputasyonu, kesik, fırlayan parçayla göz yaralanması, sıcak tutkal yanığı, yangın/toz patlaması. Frezelerin **uzun durma süresi** nedeniyle "durdu sanılan" bıçağa temas en sinsi tehlikedir. |
| **2** | **Safety function hangisidir?** | Başlıcaları: **(SF1)** E-Stop → tüm hareketin Kategori 1 frenli duruşu; **(SF2)** freze/kesme kapağı açılırsa STO + SS1 ve **duruş doğrulanana kadar kapak kilidi**; **(SF4)** besleme ışık perdesi ihlali → besleme zinciri STO (panel geçişinde **muting**); **(SF5)** tutkal kazanı aşırı sıcaklıkta ısıtıcının **bağımsız STB** ile kesilmesi; **(SF6)** giyotin bölgesine erişimde pnömatik enerjinin güvenli tahliyesi + bıçağın mekanik kilitlenmesi; **(SF8)** ayar modunda güvenli sınırlı hız (SLS) + basılı tutmalı jog; **(SF10)** beklenmeyen yeniden başlamanın önlenmesi (manuel reset). Tam liste §5'te. |
| **3** | **Safety-related control system (SRP/CS) nerede?** | Şemadaki **alt yolun tamamı**: **Giriş** (E-Stop, RFID kodlu kapak switch'leri + kilitler, Tip 4 ışık perdesi, enkoder tabanlı duruş izleme, mod seçici anahtar, STB) → **Mantık** (Safety PLC; sıcaklıkta hardwired STB) → **Çıkış** (servo/VFD STO girişleri, SS1 fren, K1/K2 emniyet kontaktörleri, çift gövdeli pnömatik tahliye valfi). Kablolar, PROFIsafe haberleşmesi ve **Safety PLC proje dosyası (yazılım)** da SRP/CS'nin parçasıdır. |
| **4** | **Normal PLC ile Safety PLC farkı?** | **Normal PLC:** Besleme hızını, freze ünitelerinin devreye girme zamanlamasını, tutkal sıcaklık set değerini, panel kalınlığı/bant reçetesini yönetir. Tek kanallıdır; arızada güvenli davranış garantisi yoktur. **Safety PLC:** Çift işlemcili, çapraz karşılaştırmalı, giriş/çıkışları test darbeleriyle sürekli denetleyen, PL e/SIL 3 sertifikalı bir fail-safe kontrolördür. Her arızada safe state'e gider; programı CRC ile imzalanır. **Kural:** Emniyet fonksiyonu normal PLC'de **yazılım biti** olarak kalmamalıdır (SWOT'taki "geleneksel emniyet mimarisi" zayıflığı tam olarak budur). |
| **5** | **PLr / SIL neden var?** | Koruma **riskle orantılı** olmalıdır. Örnek: freze kapağı için ISO 13849-1 risk grafiği → S2 (kalıcı yaralanma) × F2 (bıçak/ayar değişiminde sık erişim) × P2 (kaçınma pek mümkün değil) = **PLr e**; tutkal kazanı aşırı sıcaklık → S2 × F1 × P2 = **PLr d**. PLr, Safety PLC konfigürasyonuna **bağlıdır**: muting süresi, duruş eşiği veya SLS hız limiti değişirse **gerçekleşen PL düşer**. Bu yüzden PL bir donanım etiketi değil, **dijital bir varlıktır** ve siber güvenlikle korunmalıdır. |
| **6** | **Safe state nedir?** | Makinenin her aktüatör için tanımlanmış güvenli konumu: **(a)** tüm motorlarda STO, frezelerde SS1 ile **frenli duruş** (≤10 s) ve duruşun enkoderle doğrulanması; **(b)** besleme zinciri durmuş; **(c)** giyotin **üst noktada mekanik kilitli** (pnömatik tahliye bıçağı düşürmemeli, bu yüzden kilitleme valfi kullanılır); **(d)** baskı merdaneleri **açık**, basınç tahliye edilmiş (sıkışan el kurtarılabilir); **(e)** tutkal ısıtıcısı kontaktörle enerjisiz, tutkal merdanesi durmuş; **(f)** kapaklar ancak duruş doğrulanınca açılır. **Not:** Safe state'te bile tutkal kazanı **saatlerce sıcak** kalır. Safe state "dokunmak güvenli" demek değildir; sabit koruyucu + uyarı etiketi gerekir. |
| **7** | **Hangi dijital bağımlılıklar var?** | **(1)** Safety PLC proje dosyası + firmware; **(2)** servo sürücülerde **entegre emniyet parametreleri** (SS1 rampası, SLS limiti), çoğu zaman Ethernet üzerinden yazılabilir; **(3)** PROFIsafe adresleri/F-parametreleri; **(4)** ışık perdesi **muting zamanlaması** (panel uzunluğuna göre); **(5)** HMI reçetesi: besleme hızı, tutkal set sıcaklığı, panel kalınlığı; **(6)** IPC + **uzak bakım modülü** (VPN/4G); **(7)** bulut telemetrisi/MES; **(8)** servis dizüstüsü + mühendislik yazılımı (TIA, Sysmac vb.); **(9)** USB portları; **(10)** YZ'li kenar/hizalama kalite kamerası (Lab 7). |
| **8** | **Siber müdahale nereden bozar?** | **Dijital kesişim noktası = uzak bakım modülü → IPC → mühendislik erişimi.** Zincir: *Açık uzak bakım portu → IPC → Safety PLC'ye proje indirme veya sürücü emniyet parametresi yazma → (a) ışık perdesi muting penceresi uzatılır, (b) freze kapak kilidinin duruş eşiği yükseltilir (kapak bıçak dönerken açılır), (c) ayar modu SLS limiti kaldırılır → **operatörün eli dönen bıçağa / besleme zincirine girer.*** Ayrıca: tutkal set değeri yazılımla 260 °C'ye çekilir. **Bağımsız STB bunu fiziksel olarak keser**; bu, hardwired bağımsızlığın değerini gösterir. **Fail-safe ayrımı:** PROFIsafe'e DoS → watchdog → safe state (üretim kaybı, **emniyet kaybı değil**). Asıl tehlike **durdurmak değil, korumayı sessizce zayıflatmaktır**. |

---

## 5. Safety Function Map — Otomatik Kenar Bantlama Makinesi

**Kısaltmalar:** STO = Safe Torque Off · SS1 = Safe Stop 1 (frenli duruş, sonra STO) · SLS = Safely Limited Speed · STB = Emniyet sıcaklık sınırlayıcısı · Stop kat. = IEC 60204-1 durdurma kategorisi · PLr parametreleri: S (şiddet) / F (sıklık) / P (kaçınma) — ISO 13849-1 Ek A risk grafiği

| ID | Tehlike (Kaynak) | Emniyet Fonksiyonu | Giriş (Sensör) | Mantık | Çıkış (Aktüatör) | Safe State | Stop kat. | PLr (S/F/P) | Dijital bağımlılık | Siber kırılma noktası | EP ref. |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **SF1** | Tüm makine | **Acil durdurma** (ISO 13850) | 4× E-Stop butonu, çift kanal NC | Safety PLC | Tüm sürücülerde SS1→STO, K1/K2 ana kontaktör, pnömatik tahliye | Tüm hareket durmuş, enerji kesik | 1 | **d** (S2/F1/P2 — tamamlayıcı önlem) | F-parametreleri, SS1 rampa süresi | SS1 rampa süresinin uzatılması → geç duruş | 03, 15 |
| **SF2** | H2, H6 — Ön/son freze, uç kesme, köşe dönme | **Kapak kilitleme + duruş izleme** (ISO 14119) | 6× RFID kodlu kapak switch'i + kilit, enkoder | Safety PLC | STO + SS1 fren; kilit açma sinyali | Bıçaklar durmuş, kapak duruş doğrulanana kadar kilitli | 1 | **e** (S2/F2/P2) | Duruş eşiği (d/dk), kilit gecikme süresi | Eşiğin yükseltilmesi → kapak bıçak dönerken açılır | 03, 14 |
| **SF3** | H2, H6 — Run-down | **Güvenli frenli duruş** (fren süresi ≤10 s) | Enkoder / sürücü geri beslemesi | Sürücü entegre emniyet + Safety PLC | DC enjeksiyon / mekanik fren, STO | Mil durmuş | 1 | **d** (S2/F2/P1) | Sürücü emniyet parametreleri | Sürücü web/engineering portundan rampa değişikliği | 03, 08 |
| **SF4** | H1 — Besleme ünitesi | **Işık perdesi + panel muting** | Tip 4 ışık perdesi, 2× muting sensörü | Safety PLC | Besleme zinciri + üst kayış STO | Besleme durmuş | 0 | **d** (S2/F2/P1) | Muting zaman penceresi, sensör sırası | Muting penceresinin uzatılması → el panelle içeri girer | 03, 04 |
| **SF5** | H3 — Tutkal kazanı | **Aşırı sıcaklık kesme** | Bağımsız termokupl + **STB** (EN 14597) | **Hardwired STB** (PLC'den bağımsız) | Isıtıcı emniyet kontaktörü | Isıtıcı enerjisiz, manuel reset | 0 | **d** (S2/F1/P2) | **Yok** (bilinçli tasarım) — yazılım set değeri ayrı | Yazılım set değeri ↑ → STB keser; STB yazılıma bağlanırsa koruma kaybolur | 03 |
| **SF6** | H4 — Giyotin kesici | **Erişimde pnömatik enerji tahliyesi + bıçak kilidi** (ISO 4414) | Kapak switch'i, valf konum geri beslemesi | Safety PLC | Çift gövdeli tahliye valfi, kilitleme valfi | Bıçak üst noktada mekanik kilitli, basınç yok | 0 | **d** (S2/F2/P1) | Valf izleme süreleri | Valf diyagnostik süresi kapatılır → kaynamış valf fark edilmez | 03 |
| **SF7** | H5 — Baskı merdaneleri | **Kapak kilitleme + baskı basıncı tahliyesi** | Kapak switch'i, basınç şalteri | Safety PLC | Pnömatik tahliye; merdane STO | Merdaneler açık, basınçsız | 0 | **c** (S2/F1/P1) | Basınç eşiği | Eşik değişimi → basınçlı merdane açık kapıyla | 03 |
| **SF8** | H2, H6 — Ayar/bakım | **Mod seçimi + SLS + basılı tutmalı jog** | Kilitli mod seçici anahtar, 3 konumlu etkinleştirme butonu | Safety PLC + sürücü SLS | Sürücü SLS, STO | Sınırlı hız (ör. ≤2 m/dk) veya durmuş | 1 | **d** (S2/F1/P2) | SLS limiti; **mod seçimi HMI'da yazılımsal mı?** | HMI'dan "ayar modu" emüle edilir veya SLS limiti kaldırılır | 03, 07 |
| **SF9** | H8 — Talaş/toz | **Emiş kilitlemesi** (emiş yoksa freze çalışmaz) | Hava akış / basınç farkı sensörü | Safety PLC (veya izlemeli normal PLC) | Freze start izni | Frezeler başlamaz | 1 | **b** (S1/F2/P1) | Akış eşiği | Eşik devre dışı → toz birikimi, yangın | 03 |
| **SF10** | Tüm makine | **Beklenmeyen yeniden başlamanın önlenmesi** (ISO 14118) | Reset butonu (tehlike bölgesi dışında, görüş alanında) | Safety PLC | Start izni | Manuel reset olmadan hareket yok | — | **d** (S2/F1/P2) | Reset mantığı | Uzaktan/HMI'dan reset → kapak içindeki kişi fark edilmeden start | 03, 06 |
| **SF11** | Tüm sistem | **Emniyet konfigürasyon bütünlüğü** (MR Ek III 1.1.9 / 1.2.1) | Safety PLC program CRC, sürücü parametre checksum | Safety PLC + izleme | Uyumsuzlukta start engeli + alarm + log | Doğrulanmamış konfig. ile çalışmaz | — | Destekleyici (security) | Referans CRC, log | Saldırgan CRC referansını da güncellerse → **anahtar şalter + yerel erişim** zorunlu | 03, 08, 14 |

### 5.1 Haritadan çıkan 5 tasarım kararı (sonraki lab'lara girdi)

1. **SF5 hardwired kalır.** Tutkal kazanı korumasını bilinçli olarak dijitalden ayırmak, Lab 3'te S=3 senaryolarından birini doğrudan kapatır.
2. **SF2/SF4/SF8 parametreleri (duruş eşiği, muting, SLS) "emniyet-kritik veri"dir.** Lab 2'de Safety Zone'a, Lab 5'te SBOM/konfig. envanterine girer.
3. **Mod seçimi ve reset yalnızca fiziksel olmalıdır** (anahtar şalter, yerel buton). HMI/uzak erişimden emüle edilememelidir. Bu, Lab 4 Secure Remote Access tasarımının ön şartıdır.
4. **Sürücü entegre emniyeti en gözden kaçan kapıdır.** Sürücülerin web/engineering portları envantere ayrı varlık olarak yazılmalıdır (PaketPro "3 varlık → 16 varlık" dersi).
5. **SF11 yeni bir fonksiyondur:** klasik makinede yoktur, Makine Tüzüğü 1.1.9/1.2.1 ile gelir. CRC izleme + değişiklik logu, hem CE dosyasına hem de CRA olay incelemesine (Lab 6) kanıt üretir.

### 5.2 Evidence Pack durumu (Lab 1 sonrası)

| EP | Başlık | Durum | Not |
|---|---|---|---|
| 03 | Safety Functions | **Taslak** | Bu harita; ISO 13849 SISTEMA hesabıyla "Var" olur, validasyon testleriyle "Doğrulanmış" olur |
| 15 | Verification/Test | Yok | SF1–SF11 için fonksiyon test protokolü gerekli |
| 14 | Change Management | Yok | SF11 ile tetiklendi |

> **Uyarı:** Buradaki PLr değerleri ders kapsamında ISO 13849-1 risk grafiğiyle yapılmış **tahminlerdir**. Gerçek CE dosyasında, kenar bantlama makinesi için ilgili C-tipi standardın (ISO 19085-17:2021 / EN ISO 18217:2015) öngördüğü değerler önceliklidir ve PL hesabı SISTEMA gibi bir araçla doğrulanmalıdır. SF1–SF10 için kaynaklı bileşen verileriyle yapılan PFHd hesabı raporun 4.1.1 ve 4.1.2 bölümlerindedir; on fonksiyonun hepsi PLr'yi karşılar.
