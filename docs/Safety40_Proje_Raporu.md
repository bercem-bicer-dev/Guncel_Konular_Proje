# Otomatik Kenar Bantlama Makinesi · Safety 4.0 Siber-Fiziksel Güvenlik Projesi

2 Aralık 2026 · Berçem Biçer

## Özet

Otomatik kenar bantlama makinesinde bir siber saldırı makineyi durdurabilir, ancak emniyet fonksiyonları Safety PLC ve bağımsız sıcaklık sınırlayıcı (STB) üzerinde IPC'den, uzak erişimden ve yapay zekâdan ayrı tutulduğunda operatörü yaralayamaz. Bu proje, Safety 4.0 Bootcamp yöntemini AIMSAD kaynaklı bir kenar bantlama makinesine 7 laboratuvar boyunca uygulayarak bu iddiayı kurar ve bir dijital ikiz simülatörüyle gösterir.

Çalışma iki mevzuat tarihine yanıt verir: AB Siber Dayanıklılık Yasası'nın (CRA) bildirim yükümlülüğü 11 Eylül 2026'dan beri uygulanmaktadır; AB Makine Tüzüğü 2023/1230 ise 20 Ocak 2027'de uygulanmaya başlar. İki mevzuat birbirini otomatik karşılamaz ve her biri ayrı kanıt ister.

**Temel bulgular**

- **Emniyet mimarisi:** 11 emniyet fonksiyonu (SF1–SF11) tanımlandı. Frezeler güç kesildikten sonra 10 saniyeden uzun dönebildiği için güvenli durum frenli duruş ve duruş izlemeli kapak kilidi gerektirir.
- **Saldırı yüzeyi:** "3 varlığımız var" varsayımı sistematik envanterle 27 varlığa, 14 hesaba ve 8 dış bağlantıya çıktı. Safety PLC ayrı bir bölgeye (SL-3) alındı; uzaktan emniyet yazması hiçbir koşulda yoktur.
- **Risk:** Dört saldırgan profilinin dördü de mevcut mimaride fiziksel zararla biter (en yüksek skor 27, Kritik). Hedef mimaride fiziksel etkisi en ağır (S=3) senaryoların artık riski 3'e (Düşük) iner.
- **Zafiyet yönetimi:** CVSS puanı 9'un üzerindeki dört "kritik" alarmdan yalnızca biri gerçek eylem gerektirir; karar CVSS'ten değil, SBOM ile üç şartlı testten çıkar.
- **CRA:** 24 saat / 72 saat / yama + 14 gün bildirim zinciri ve müşteri güvenlik bülteni hazırlandı.
- **Yapay zekâ:** Kalite kamerası emniyet zincirinin dışında tutuldu; 12 deterministik kural ve fiziksel butonlu operatör onayı tanımlandı.
- **Yönetişim:** Evidence Pack'in 15 başlığından 7'si "Var", 8'i "Taslak" durumundadır; "Doğrulanmış" düzeyi bağımsız teyit gerektirdiği için masa başı çalışmada hiçbir başlık bu düzeye çıkamaz (Bölüm 4.8).

## 1. Giriş ve Mevzuat Bağlamı

Kenar bantlama makinesi, emniyeti artık yalnızca mekanik korumayla sağlanamayan bir makinedir: PLC, HMI, endüstriyel PC, servo sürücüler, 4G uzak bakım modülü ve yapay zekâlı kalite kamerası emniyet fonksiyonlarına dijital olarak dokunabilir. Projenin sorusu şudur: bir siber müdahale bu makinede insana zarar verebilir mi, ve bunu önlediğimizi denetçiye nasıl kanıtlarız?

**İncelenen makine.** AIMSAD (Ahşap İşleme Makine ve Yan Sanayisi İş Adamları Derneği) veritabanından seçilen, besleme ünitesi dahil tek taraflı otomatik kenar bantlama makinesi. İstasyonlar: besleme → ön freze → tutkal kazanı → bant besleme ve giyotin → baskı merdaneleri → uç kesme → kaba/ince freze → köşe dönme → kazıyıcı/polisaj.

**Neden şimdi: iki tarih, iki ayrı kanıt**

|  | AB Siber Dayanıklılık Yasası (CRA, 2024/2847) | AB Makine Tüzüğü (2023/1230) |
| --- | --- | --- |
| Başlangıç | Madde 14 bildirim yükümlülüğü 11 Eylül 2026'dan beri uygulanıyor; temel gereksinimler 11 Aralık 2027 | 20 Ocak 2027; 2006/42/AT Direktifi'nin yerini alır |
| Düzenlenen nesne | Ürünün siber güvenlik özellikleri ve piyasa sonrası zafiyet yönetimi | Makinenin fiziksel emniyeti ve piyasaya arz anındaki uygunluk |
| Tetikleyici | Aktif istismar edilen zafiyet veya ciddi olay | Piyasaya arz / hizmete alma |
| Muhatap | Koordinatör CSIRT + ENISA (Single Reporting Platform) | Piyasa gözetim otoritesi; gerekiyorsa onaylanmış kuruluş |
| Kanıt | PSIRT süreci, SBOM, zafiyet kayıtları, bildirim kayıtları | Risk değerlendirmesi, PL doğrulaması, Ek III 1.1.9 ve 1.2.1 kanıtı, uygunluk beyanı |

İki mevzuat farklı soruyu sorar: CRA "zamanında haber verdin mi?" diye, Makine Tüzüğü "siber müdahalenin insana zarar vermesini tasarımda önledin mi?" diye. Aynı Zone/Conduit analizi iki dosyayı da besleyebilir, ama her mevzuatın maddesine ayrı ayrı eşlenmelidir.

Bu makine Makine Tüzüğü Ek I listesinde yer almadığı için normalde iç üretim kontrolüyle (Modül A) CE alır. Emniyet işlevi gören bir yapay zekâ bileşeni eklenirse onaylanmış kuruluş gerekir; bu yüzden projede yapay zekâ bilinçli olarak emniyet zincirinin dışında tutulmuştur.

## 2. Yöntem

Proje, Safety 4.0 Readiness Bootcamp'in yedi laboratuvarını aynı sırayla bu makineye uygular. Her lab bir öncekinin çıktısını girdi olarak kullanır ve Evidence Pack'te bir veya daha fazla başlığa kanıt üretir. Çözümlü referans olarak Bootcamp'teki Şişeleme Hattı ve PaketPro 3000 laboratuvar föyleri kullanılmıştır.

| Lab | Konu | Standart / dayanak | Çıktı | Evidence Pack |
| --- | --- | --- | --- | --- |
| 1 | Emniyet mimarisi | ISO 12100, ISO 13849-1 | Safety Function Map | 03 |
| 2 | Varlık envanteri, Zone / Conduit | IEC 62443-3-2 | Envanter + bölge diyagramı | 01, 02, 05, 07, 08 |
| 3 | Tehdit modelleme ve risk | Safety 4.0 L×S×E, STRIDE | Risk Register | 04 |
| 4 | Güvenli uzak erişim, olay müdahalesi | IEC 62443, ISO 13849 bağımsızlık | Secure Architecture + IR prosedürü | 06, 12, 13, 15 |
| 5 | SBOM ve CVE | CycloneDX, CVSS, VEX | Vulnerability Decision | 08, 09, 10, 11 |
| 6 | CRA olay bildirimi | CRA Madde 14 | Incident Workflow + bülten | 13 |
| 7 | Yapay zekâ fail-safe + yönetişim | ISO 13849, ISO/IEC 42001 mantığı | AI Fail-Safe Decision, Evidence Pack, RACI | 03, 14, 15 |

**Altın kural.** Her tehdit senaryosu fiziksel bir sonuçla biter. "Veri çalındı" ile biten bir zincir emniyet bulgusu sayılmaz; fiziksel sonuca ulaşana kadar bir adım daha gidilir.

**Safety 4.0 risk matrisi.** Risk skoru üç faktörün çarpımıdır:

```latex
R = L \times S \times E \qquad L,S,E \in \{1,2,3\},\; R \in [1,27]
```

L istismar edilebilirliği, S fiziksel etkiyi, E dışa açıklığı ölçer. Bantlar: Kritik 18–27, Yüksek 9–17, Orta 4–8, Düşük 1–3. Fiziksel etkisi en ağır (S = 3) senaryolar skordan bağımsız olarak listenin en üstüne çıkar.

**Kanıt merdiveni.** Her Evidence Pack başlığı dört olgunluk basamağından birindedir: Yok → Taslak (yazılı, işletildiği belirsiz) → Var (yapıldığını gösteren kayıt) → Doğrulanmış (bağımsız teyit). Hedef, her başlıkta bir basamak yukarı çıkmaktır.

## 3. Varsayımlar ve Sınırlamalar

Bu çalışma bir masa başı analizidir: gerçek bir makine üzerinde ölçüm, tarama veya test yapılmamıştır. Aşağıdaki tabloda her verinin kaynağı ve sahada ne yapılması gerektiği belirtilmiştir.

| Konu | Rapordaki durum | Sahada yapılması gereken |
| --- | --- | --- |
| Makine konfigürasyonu | Bu sınıf makinelerde yaygın istasyon dizilimi varsayıldı (tek taraflı, zincir beslemeli) | AIMSAD kaydındaki makinenin kataloğu ve elektrik şemasıyla karşılaştırma |
| Emniyet bileşenleri | Bu makine sınıfı için tipik bir referans set seçildi (Siemens S7-1500F, Schmersal AZM400, SICK deTec4, SEW STO, Festo MS6-SV, Siemens 3SU1/3RT2, Omron ve Pepperl+Fuchs sensörler, JUMO STB); değerler üretici veri sayfalarından alındı (Bölüm 4.1.2) | Gerçek makinenin bileşen listesiyle karşılaştırma; farklı model varsa PFHd tablosunun yeniden doldurulması |
| Firmware sürümleri ve BT yazılımları | SBOM'daki sürümler (S7-1500 V2.9.1, Windows 10 IoT LTSC 2019, EdgeMaster 3.1.0 vb.) örnektir | Nameplate, mühendislik projesi ve çevrimiçi diyagnostikten okuma |
| Hesaplar, sertifikalar, dış bağlantılar | Sektörde sık görülen zayıflıklara göre kurgulanmış gerçekçi örnekler | Sahada hesap ve port denetimi, pasif ağ keşfi |
| PLr ve PL değerleri | PLr risk grafiğinden tahmin edildi; SF1–SF10 için PFHd zinciri hesaplandı, hepsi PLr'yi karşılıyor (Bölüm 4.1.2). F-DI/F-DQ, STB, etkinleştirme butonu ve kontaktör tehlikeli arıza oranı varsayımdır | Gerçek bileşenlerle SISTEMA hesabı ve ISO 13849-2 validasyonu |
| C-tipi standart | Eski EN 1218-4'ün yerini EN ISO 18217:2015 almıştır; güncel uluslararası standart ISO 19085-17:2021 (kenar bantlama makineleri). Fren süresi ve PLr değerleri bu standartların içeriğiyle karşılaştırılmadı (standart metinleri ücretli) | Standart metninden fren süresi ve emniyet fonksiyonu PLr tablosunun alınıp Bölüm 4.1 ile karşılaştırılması |
| IEC 62443 güvenlik seviyeleri | FR1–FR7 bazında SL-T vektörü ve bileşen SL-C karşılaştırması yapıldı (Bölüm 4.2.1). S7-1500 için SL-C, üreticinin 62443-4-2 sertifikasına dayanır (FW V3.1 ve sonrası); diğer bileşenlerin SL-C değerleri varsayımdır | 62443-3-2'ye göre resmî risk değerlendirmesi; tedarikçilerden 62443-4-2 sertifikası istenmesi |
| CVE kayıtları | CVE-2022-38465, CVE-2019-14462, CVE-2021-44228 ve CVE-2019-0708 gerçektir; bileşenlerle eşleşmeleri örnek SBOM'a dayanır | Tedarikçinin resmî SBOM'u ile yeniden eşleme |
| CRA senaryosu | Üretici (Örnek Makine A.Ş.), ürün (KBM-4500), zafiyet (EMS-2026-007) ve kurulu baz sayıları kurgusaldır | Gerçek bir olayda muhatap CSIRT ve bildirim içeriğinin hukuk danışmanıyla teyidi |
| Simülatör | Isıl model, devir ve hız gösterim amaçlı basit eğrilerdir; risk skorunda her açık güvenlik anahtarı L veya E'yi 1 puan düşürür. PL hesaplayıcı rapordaki bileşen verilerini kullanır | Eğitim ve sunum aracı olarak kullanılır; mühendislik hesabı yerine geçmez |
| Kanıt olgunluğu | 15 başlığın 7'si "Var", 8'i "Taslak"; hiçbiri "Doğrulanmış" değildir, çünkü bu basamak bağımsız teyit gerektirir (Bölüm 4.8) | Bağımsız test, tatbikat ve denetim kayıtları |

Bu sınırlamalar raporun yöntemini ve vardığı mimari sonuçları değiştirmez. Değişecek olan, sayısal değerler ve bunların kanıt olgunluğudur.

## 4. Bulgular

Her fazın ayrıntılı çalışması `labs/` klasöründe ek olarak durur (Faz1 … Faz7). Bu bölüm her fazın sonucunu ve ana tablosunu verir.

### 4.1 Faz 1 · Emniyet mimarisi

Makinede insanı yaralayabilecek dokuz tehlike kaynağı var. Bunların yedisi kalıcı yaralanmaya yol açabilir (S2); en sinsi olanı, güç kesildikten sonra 10 saniyeden uzun dönmeye devam eden freze bıçaklarıdır. Bu yüzden güvenli durum "gücü kes" değil, frenli duruş (SS1) ve duruş doğrulanana kadar kilitli kalan kapaktır.

Normal kontrol yolu (IPC/HMI → normal PLC → sürücüler) üretimi yönetir. Emniyet yolu (E-Stop, kapak switch'i, ışık perdesi → Safety PLC → STO / kontaktör → güvenli durum) ondan ayrı ve bağımsızdır. İki yol bir VE kapısında buluşur: tehlikeli hareket ancak normal PLC komutu ve Safety PLC izni birlikte varsa olur.

| ID | Emniyet fonksiyonu | Tehlike | Güvenli durum | PLr (tahmin) |
| --- | --- | --- | --- | --- |
| SF1 | Acil durdurma | Tüm makine | Tüm hareket durmuş, enerji kesik | d |
| SF2 | Freze kapak kilidi + duruş izleme | Ön/son freze, uç kesme | Bıçaklar durmuş, kapak kilitli | e |
| SF3 | Frenli duruş (≤ 10 s) | Freze run-down | Mil durmuş | d |
| SF4 | Işık perdesi + panel muting | Besleme ünitesi | Besleme durmuş | d |
| SF5 | Aşırı sıcaklık kesme (bağımsız STB) | Tutkal kazanı | Isıtıcı enerjisiz | d |
| SF6 | Pnömatik enerji tahliyesi + bıçak kilidi | Giyotin | Bıçak üstte kilitli | d |
| SF7 | Kapak kilidi + baskı tahliyesi | Baskı merdaneleri | Merdaneler açık, basınçsız | c |
| SF8 | Mod seçimi + güvenli sınırlı hız (SLS) | Ayar / bakım | ≤ 2 m/dk veya durmuş | d |
| SF9 | Talaş emiş kilidi | Toz, yangın | Frezeler başlamaz | b |
| SF10 | Beklenmeyen yeniden başlamanın önlenmesi | Tüm makine | Manuel reset olmadan hareket yok | d |
| SF11 | Emniyet konfigürasyon bütünlüğü (F-imza) | Tüm sistem | Doğrulanmamış konfigürasyonla çalışmaz | destekleyici |

SF11, klasik makinelerde olmayan ve Makine Tüzüğü Ek III 1.1.9 / 1.2.1 ile gelen yeni bir fonksiyondur. SF5 bilerek PLC'den bağımsız, elektromekanik tutulmuştur: yazılım değeri ne olursa olsun ısıtıcıyı fiziksel olarak keser.

#### 4.1.1 Ayrıntılı PL hesabı · SF2 freze kapak kilidi + duruş izleme

SF2, üretici veri sayfalarından alınan bileşen değerleriyle PL e düzeyine ulaşır ve gerekli PLr e'yi karşılar: toplam tehlikeli arıza olasılığı yaklaşık 3,2 × 10⁻⁸ /saat, sınır ise 10⁻⁷ /saat. Hesap ISO 13849-1'in alt sistem yaklaşımıyla yapılmıştır; sertifikalı bileşenlerin PFHd değerleri veri sayfasından alınır, sertifikasız alt sistem (duruş sensörleri) kategori, MTTFd, DCavg ve CCF üzerinden hesaplanır.

**1. Gerekli performans (PLr).** Kapak temizlik, takım değişimi ve sıkışma gidermek için sık açılır ve bıçakla temas kalıcı yaralanmadır. Risk grafiği: S2 (ciddi, geri dönüşsüz) · F2 (sık maruz kalma) · P2 (kaçınma pek mümkün değil) → **PLr e**.

**2. Tehlikeli arıza tanımı.** SF2'nin tehlikeli arızası, kapak kilidinin freze bıçağı hâlâ dönerken açılmasıdır. Fonksiyon zinciri: kapak kilidi durumu ve duruş bilgisi (giriş) → Safety PLC (mantık) → kilit açma sinyali ve STO (çıkış).

**3. Hesaplanan alt sistem: iki endüktif duruş sensörü.** İki farklı tip endüktif sensör mil üzerindeki dişli çarka bakar; Safety PLC iki kanalın darbe sayılarını sürekli karşılaştırır. Mimari: iki kanallı, her tek arıza tespit edilir → **Kategori 4**.

| Parametre | Değer | Gerekçe |
| --- | --- | --- |
| Sensör MTTFd | 1.643 yıl (Omron E2E-X) ve 1.057 yıl (Pepperl+Fuchs NBN40) | Üretici veri sayfaları; iki farklı üretici = çeşitlilik (Bölüm 4.1.2) |
| Kanal MTTFd | Hesapta 100 yıl alındı → yüksek | Kat. 4 için kanal başına üst sınır 2.500 yıl; güvenli tarafta kalmak için Ek K tablosunun 100 yıl satırı kullanıldı |
| DCavg | %99 → yüksek | Dönme sırasında sürekli değişen iki sinyalin Safety PLC'de çapraz karşılaştırılması (ISO 13849-1 Ek E) |
| CCF puanı | 85 / 100 (en az 65 gerekir) | Ayrı kablo güzergahı 15, farklı sensör tipi 20, aşırı gerilim koruması 15, FMEA 5, yetkinlik 5, EMC 25 |
| Sonuç | **PL e** | Kategori 4 + MTTFd yüksek + DCavg yüksek + CCF ≥ 65 |
| PFHd | **2,47 × 10⁻⁸ /saat** | ISO 13849-1 Ek K (Kat. 4, DC yüksek, MTTFd 100 yıl); değer üretici güvenlik veri tablolarındaki Ek K alıntılarıyla doğrulandı |

Kanal MTTFd ve ortalama tanı kapsamı genel olarak şöyle hesaplanır:

```latex
\frac{1}{MTTF_{D,kanal}} = \sum_{i} \frac{1}{MTTF_{D,i}} \qquad DC_{avg} = \frac{\sum_i DC_i / MTTF_{D,i}}{\sum_i 1 / MTTF_{D,i}}
```

**4. Zincirin toplamı.** Seri bağlı alt sistemlerin PFHd değerleri toplanır; ayrıca hiçbir alt sistemin PL'si PLr'nin altında olmamalıdır.

| Alt sistem | Bileşen (referans ürün) | Kaynak | PL / Kat. | PFHd (1/saat) |
| --- | --- | --- | --- | --- |
| Giriş 1 | RFID kodlu kilitli kapak switch'i (Schmersal AZM400, kilit fonksiyonu) | Üretici veri sayfası | e / 4 | 1,8 × 10⁻⁹ |
| Giriş 2 | İki endüktif duruş sensörü (Omron + P+F) | Hesap (yukarıda) | e / 4 | 2,47 × 10⁻⁸ |
| Mantık 1 | F-DI modülü (S7-1500) | Varsayım (PL e modül için tipik değer) | e | 1,0 × 10⁻⁹ |
| Mantık 2 | Safety PLC (Siemens S7-1500F) | Üretici ürün bilgisi: PFH < 1 × 10⁻⁹ | e | 1,0 × 10⁻⁹ |
| Çıkış 1 | F-DQ modülü (kilit bobini) | Varsayım | e | 1,0 × 10⁻⁹ |
| Çıkış 2 | Sürücü STO girişi (SEW-EURODRIVE) | Üretici veri sayfası | e / 3 | 2,5 × 10⁻⁹ |
| **Toplam** |  |  | **PL e** | **≈ 3,2 × 10⁻⁸** |

```latex
PFH_{D,SF2} = \sum_{j=1}^{6} PFH_{D,j} \approx 3{,}2 \times 10^{-8}\ \mathrm{h^{-1}} \quad (10^{-8} \le PFH_D < 10^{-7} \Rightarrow PL\ e)
```

**5. Sistematik gereksinimler.** PL e için sayısal sonuç tek başına yetmez: Safety PLC programı sertifikalı fonksiyon bloklarıyla ve V-model yaşam döngüsüyle yazılır, F-imzası mühürlenir (SF11) ve her değişiklikte yeniden doğrulama yapılır. Duruş eşiği (10 d/dk) ve kilit gecikmesi (12 s) F-programda sabittir; reçeteden veya HMI'dan değiştirilemez.

**6. Doğrulama testleri (ISO 13849-2).**

- [ ] Bir sensörün kablosu sökülür → kanal uyumsuzluğu tespit edilir, kilit açılmaz, arıza alarmı
- [ ] İki sensör aynı anda dondurulur (sabit sinyal) → dönme komutu varken darbe yokluğu tespit edilir
- [ ] Freze 9.000 d/dk'da durdurulur, kapak açma istenir → kilit yalnızca devir < 10 d/dk olunca açılır; süre takometreyle ölçülür
- [ ] Kilit bobini çıkışı kısa devre edilir → F-DQ test darbesi arızayı yakalar
- [ ] Kapak açıkken start denenir → STO aktif kalır

Bu hesap bir referans bileşen setinin gerçek veri sayfası değerlerine dayanır; F-DI ve F-DQ değerleri varsayımdır. Hesap ve bileşen kaynakları kayda geçtiği için Evidence Pack 03 "Var" düzeyine çıkarıldı. "Doğrulanmış" düzeyi için gerçek makinenin bileşenleri SISTEMA'ya girilmeli ve yukarıdaki testler bağımsız bir kişi tarafından tanıklı yapılmalıdır (Bölüm 4.8).

#### 4.1.2 Tüm emniyet fonksiyonları için PL doğrulaması · kaynaklı bileşen verileri

On emniyet fonksiyonunun onu da gerekli PLr değerini karşılıyor. Hesapta bu makine sınıfı için tipik bir **referans bileşen seti** kullanıldı; değerler kamuya açık üretici veri sayfalarından alındı. Gerçek makinede farklı marka veya model varsa aynı tablo o bileşenlerin veri sayfalarıyla yeniden doldurulmalıdır.

**Bileşen verileri** (K = kaynaklı veri sayfası değeri, V = varsayım)

| Bileşen | Referans ürün | Kaynak verisi | Hesapta kullanılan PFHd (1/saat) |  |
| --- | --- | --- | --- | --- |
| Safety PLC | Siemens S7-1500F F-CPU | PFH < 1×10⁻⁹ (≤ 3.000 m) | 1,0 × 10⁻⁹ | K |
| RFID kilitli kapak switch'i | Schmersal AZM400 | PL e, Kat. 4; kilitleme 1,0 × 10⁻⁹, kilit fonksiyonu 1,8 × 10⁻⁹ | 1,0 / 1,8 × 10⁻⁹ | K |
| Işık perdesi (Tip 4) | SICK deTec4 | PL e, Kat. 4, SIL 3; tek cihaz 15,3 × 10⁻⁹ | 1,53 × 10⁻⁸ | K |
| Sürücü STO | SEW-EURODRIVE (PL e, Kat. 3) | 2,5 × 10⁻⁹, kullanım ömrü 20 yıl | 2,5 × 10⁻⁹ | K |
| Pnömatik emniyet valfi | Festo MS6-SV | 4,29 × 10⁻⁸ (yılda 8.760 çevrim varsayımıyla), SIL 3 | 4,29 × 10⁻⁸ | K |
| Acil durdurma butonu | Siemens 3SU1 | B10 = 100.000, tehlikeli arıza oranı %20 → B10d = 500.000 | Alt sistem hesabı aşağıda | K |
| Duruş sensörleri (2 farklı tip) | Omron E2E-X (MTTFd 1.643 yıl) + Pepperl+Fuchs NBN40 (MTTFd 1.057 yıl) | Standart endüktif sensörler | Alt sistem hesabı aşağıda | K |
| Güç kontaktörleri | Siemens 3RT2 | B10 = 1.000.000 (0,3 × Ie) | Alt sistem hesabı aşağıda | K / V (tehlikeli oran %73 varsayıldı) |
| Emniyet sıcaklık sınırlayıcı | JUMO safetyM STB | EN 14597, PL e, SIL 2/3; PFHd veri sayfasında yayımlanmamış | 1,0 × 10⁻⁷ (en kötü durum) | V |
| F-DI ve F-DQ modülleri | Siemens S7-1500 F-modülleri | PL e / SIL 3; PFH değeri bu çalışmada bulunamadı | her biri 1,0 × 10⁻⁹ | V |

**Hesaplanan alt sistemler** (ISO 13849-1 Ek K: Kat. 4, DC %99, MTTFd 100 yıl → 2,47 × 10⁻⁸; Kat. 3, DC %90, MTTFd 100 yıl → 4,29 × 10⁻⁸):

- **Acil durdurma (2 NC kontak, Kat. 3):** yılda 240 basış varsayımıyla MTTFd = 500.000 / (0,1 × 240) ≈ 20.800 yıl → 100 yılla sınırlandı; DC orta → **4,29 × 10⁻⁸**.
- **Duruş sensörleri (Kat. 4):** iki kanalın MTTFd'si 1.057 ve 1.643 yıl; güvenli tarafta kalmak için 100 yıl → **2,47 × 10⁻⁸**.
- **K1/K2 kontaktör çifti (Kat. 4, geri besleme izlemeli):** B10d ≈ 1.370.000, yılda 240 çevrim → MTTFd 100 yılın çok üzerinde; 100 yıl → **2,47 × 10⁻⁸**.
- **Isıtıcı kontaktör çifti (Kat. 3):** → **4,29 × 10⁻⁸**.

**Emniyet fonksiyonu zincirleri**

| SF | Zincir (giriş → mantık → çıkış) | Toplam PFHd (1/saat) | Ulaşılan PL | PLr | Sonuç |
| --- | --- | --- | --- | --- | --- |
| SF1 Acil durdurma | E-Stop 4,29e-8 + F-DI/F-CPU/F-DQ 3,0e-9 + K1/K2 2,47e-8 + STO 2,5e-9 | 7,3 × 10⁻⁸ | e | d | ✓ |
| SF2 Kapak kilidi + duruş | AZM400 kilit 1,8e-9 + sensörler 2,47e-8 + F-DI/F-CPU/F-DQ 3,0e-9 + STO 2,5e-9 | 3,2 × 10⁻⁸ | e | e | ✓ |
| SF3 Frenli duruş | Sensörler 2,47e-8 + F-DI/F-CPU/F-DQ 3,0e-9 + STO 2,5e-9 | 3,0 × 10⁻⁸ | e | d | ✓ |
| SF4 Işık perdesi | deTec4 1,53e-8 + F-DI/F-CPU/F-DQ 3,0e-9 + STO 2,5e-9 | 2,1 × 10⁻⁸ | e | d | ✓ |
| SF5 Aşırı sıcaklık (STB) | STB + prob 1,0e-7 (en kötü, V) + ısıtıcı kontaktörleri 4,29e-8 | 1,4 × 10⁻⁷ | d | d | ✓ |
| SF6 Giyotin tahliyesi | AZM400 kilitleme 1,0e-9 + F-DI/F-CPU/F-DQ 3,0e-9 + Festo valf 4,29e-8 | 4,7 × 10⁻⁸ | e | d | ✓ |
| SF7 Baskı merdanesi tahliyesi | SF6 ile aynı yapı | 4,7 × 10⁻⁸ | e | c | ✓ |
| SF8 Ayar modu + SLS | Mod anahtarı + etkinleştirme butonu (V) + F-CPU + sürücü SLS (PL d, Kat. 3) | Basitleştirilmiş yöntem: en düşük alt sistem PL d | d | d | ✓ |
| SF9 Emiş kilidi | Akış anahtarı, Kat. B, MTTFd orta (V) | — | b | b | ✓ |
| SF10 Yeniden başlamanın önlenmesi | Reset butonu + F-DI kenar algılama, Kat. 2, DC orta, MTTFd yüksek (V) | — | d | d | ✓ |

**Gerçek verinin ortaya çıkardığı tasarım kısıtları:**

- Siemens SINAMICS G120 sürücülerin standart entegre emniyet fonksiyonları PL d / Kat. 3 seviyesindedir; STO'da PL e yalnızca belirli güç modülü boyutlarında sunulur. SF2 PL e gerektirdiği için freze sürücüsü PL e seviyesinde STO sunan bir model olmalı ya da STO'ya ek olarak kontaktör kesmesi kullanılmalıdır.
- SF5'in PL e'ye çıkması STB'nin gerçek PFHd değerine bağlıdır; üreticiden güvenlik verisi istenmelidir. PLr d olduğu için en kötü durum bile yeterlidir.
- V işaretli tüm değerler gerçek makinenin kataloguyla değiştirilmeden hesap "Doğrulanmış" sayılamaz (Bölüm 4.8).

### 4.2 Faz 2 · Varlık envanteri ve Zone / Conduit

Ekibin ilk cevabı "3 varlık" (PLC, HMI, sürücüler) iken altı kategorili sistematik sayım 27 varlık, 14 hesap, 11 sertifika/anahtar, 8 dış bağlantı ve 11 kritik veri akışı çıkardı. Envanterin dört kritik bulgusu:

1. Emniyeti doğrudan değiştirebilen iki veri akışı var: Safety PLC'ye program indirme ve servo sürücülerin emniyet parametrelerini yazma.
2. 4G uzak bakım modülü makine ağının içinde; internet ile PLC arasında ara katman yok.
3. Endüstriyel PC iki ağ kartıyla OT ağını servis ağına bağlıyor: Bootcamp'teki "dijital kesişim noktası"nın fiziksel karşılığı.
4. 14 hesabın 6'sı paylaşılan veya varsayılan; Safety PLC'nin F-parolasını müşteri bilmiyor.

| Bölge | İçerik | Hedef güvenlik seviyesi (SL-T) |
| --- | --- | --- |
| Z0 İnternet / Tedarikçi | Tedarikçi ağı, servis dizüstüsü, bulut | Güvenilmez |
| Z1 Enterprise IT | ERP, AD, ofis | SL-1 |
| Z2 OT DMZ | VPN ağ geçidi, Jump Server, OPC UA broker, SIEM, 4G modülü | SL-2 |
| Z3 Machine Zone | Normal PLC, HMI, IPC, sürücüler, sıcaklık kontrolörü, YZ kamera (Z3a) | SL-2 |
| Z4 Safety Zone | Safety PLC, F-I/O, emniyet sensörleri, STO/kontaktör, STB | SL-3 |

_Zone / Conduit diyagramının Mermaid ve ASCII sürümleri: [Faz 2 · Bölüm 2.3–2.4](../labs/Faz2_Lab2_Envanter_Zone_Conduit_Kenar_Bantlama.md)._

İnternetten ve IT ağından gelen her bağlantı DMZ'de sonlanır; Safety Zone'a ağdan yalnızca okuma yapılabilir, yazma yalnızca sahadan.

Safety PLC ayrı bir bölgeye alındı, çünkü PROFIsafe'in CRC kontrolü rastgele bozulmayı yakalar ama kasıtlı saldırıyı yakalamaz. Z3 ile Z4 arasındaki geçiş (C4) yalnızca emniyet trafiğine ve salt-okunur teşhis verisine izin verir; Safety PLC'ye yazmanın tek yolu sahada, anahtar şalterle ve iki kişiyle yapılan yerel bağlantıdır (C5).

**Uzak erişim için altı karar:** Jump Server (doğrudan bağlantı yerine), VPN (açık port yerine), MFA (yalnız parola yerine), kişisel hesap (paylaşılan yerine), tam oturum kaydı ve varsayılan kapalı, 2 saatle sınırlı erişim. Bunların üstünde değişmez bir kural durur: Safety PLC'ye ve sürücülerin emniyet parametrelerine uzaktan yazma asla yoktur.

#### 4.2.1 IEC 62443 güvenlik seviyeleri · FR1–FR7 bazında SL-T ve SL-C

Safety Zone, temel gereksinimlerin üçünde SL-3 hedefler; Machine Zone ise SL-2'de kalır, çünkü fiziksel sonuç Z4'ün bağımsızlığıyla zaten sınırlanmıştır. Hedef seviyeler Faz 3'teki saldırgan profillerinden türetilmiştir: fırsatçı dış saldırgan ve meraklı içeriden genel araçlarla düşük kaynakla gelir (SL-2); tedarik zinciri ve hedefli saldırgan endüstriyel sistem bilgisi ve orta düzey kaynakla gelir (SL-3).

| SL | Karşı durulan saldırgan (IEC 62443) | Bu projedeki profil |
| --- | --- | --- |
| SL-1 | Kazara veya rastlantısal ihlal | Hatalı USB, yanlış reçete |
| SL-2 | Basit araçlar, düşük kaynak, genel beceri, düşük motivasyon | T1 fırsatçı dış, T2 meraklı içeriden |
| SL-3 | Gelişmiş araçlar, orta kaynak, endüstriyel sistemlere özgü beceri | T3 tedarik zinciri, T4 hedefli |
| SL-4 | Geniş kaynak, yüksek motivasyon (devlet destekli) | Kapsam dışı |

**Hedef güvenlik seviyesi vektörü (SL-T), bölge × temel gereksinim**

| Bölge | FR1 Kimlik doğrulama | FR2 Kullanım kontrolü | FR3 Sistem bütünlüğü | FR4 Veri gizliliği | FR5 Kısıtlı veri akışı | FR6 Olaylara zamanında yanıt | FR7 Kaynak kullanılabilirliği |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Z2 OT DMZ | 3 | 2 | 2 | 2 | 3 | 2 | 2 |
| Z3 Machine Zone | 2 | 2 | 2 | 1 | 2 | 2 | 2 |
| Z4 Safety Zone | 2 | 3 | 3 | 1 | 3 | 2 | 2 |

Gerekçeler: Z2'de FR1 ve FR5 yüksektir, çünkü dış dünyadan gelen tüm kimlikler ve akışlar burada sonlanır. Z4'te FR2, FR3 ve FR5 yüksektir: emniyet programına yalnızca yetkili kişi, sahada ve iki kişiyle yazabilmeli (FR2), program ve parametre bütünlüğü korunmalı (FR3), ağdan yalnızca okuma geçmeli (FR5). FR4 Z3 ve Z4'te düşüktür, çünkü emniyet açısından önemli olan verinin gizliliği değil bütünlüğüdür. FR7 Z4'te 2'de kalır, çünkü kullanılabilirlik kaybı fail-safe tasarım gereği güvenli duruşla sonuçlanır.

**Bileşen yeteneği (SL-C) ile hedef arasındaki açıklar ve telafi edici karşı önlemler**

Safety PLC satırlarındaki SL-C değerleri üreticinin kaynaklı verisine dayanır: Siemens, SIMATIC S7-1500 ailesi için IEC 62443-4-2 uygunluğunu firmware V3.1 ve sonrası için beyan eder. Bu nedenle SBOM'daki V2.9.1 sürümünün V3.1 veya sonrasına yükseltilmesi bu değerin ön koşuludur. Sertifika her FR'de SL 3'ü karşılamaz (örneğin çok faktörlü kimlik doğrulama cihazın kendisinde yoktur); aşağıdaki telafi edici önlemler tam bu boşlukları kapatır. Diğer bileşenlerin SL-C değerleri varsayımdır ve tedarikçinin 62443-4-2 sertifikası veya beyanıyla değiştirilmelidir.

| Bileşen | Bölge | FR | SL-T | SL-C | Açık | Telafi edici karşı önlem |
| --- | --- | --- | --- | --- | --- | --- |
| Endüstriyel PC (Windows 10 IoT) | Z3 | FR1 | 2 | 1 | 1 | Kişisel hesap + MFA Jump Server'da zorlanır; IPC yalnızca Jump Server'dan erişilebilir |
| Endüstriyel PC | Z3 | FR3 | 2 | 1 | 1 | Uygulama beyaz listesi, imzalı güncelleme, altın imajdan geri yükleme |
| HMI paneli | Z3 | FR1 | 2 | 1 | 1 | Paylaşılan hesap yerine RFID + PIN; web sunucusu kapalı |
| Servo sürücüler | Z3 | FR2 | 2 | 1 | 1 | Web arayüzü kapalı, emniyet parametre CRC'si Safety PLC'de izleniyor (SF11) |
| Safety PLC (S7-1500F, FW ≥ V3.1, 62443-4-2 beyanlı) | Z4 | FR2 | 3 | 2 | 1 | Fiziksel anahtar şalter + F-parola + iki kişi kuralı (C5) |
| Safety PLC | Z4 | FR3 | 3 | 2 | 1 | F-imza mühürlü referansla başlangıçta karşılaştırılır (SF11); firmware V3.1 veya sonrasına yükseltme (CVE-2022-38465 düzeltmesini de içerir) |
| Z3–Z4 geçişi (C4) | Z4 | FR5 | 3 | 3 | — | DPI'lı endüstriyel güvenlik duvarı: yalnızca PROFIsafe ve salt-okunur teşhis |
| 4G uzak bakım modülü | Z2 | FR1 | 3 | 2 | 1 | VPN ağ geçidi ve Jump Server'da MFA; modül yalnızca VPN ağ geçidine bağlı |

Sekiz satırdan yedisinde bileşen tek başına hedefe ulaşamıyor. Hedef, IEC 62443-3-3'ün izin verdiği şekilde bileşen dışı telafi edici karşı önlemlerle, yani bölge ve geçiş düzeyinde karşılanıyor. Bu tablo, resmî bir 62443-3-2 risk değerlendirmesinin yerine geçmez; onun için girdi olarak kullanılmalıdır.

### 4.3 Faz 3 · Tehdit modelleme ve risk

Dört saldırgan profilinin dördü de mevcut mimaride fiziksel zararla biter, ve dörtü de bunu makineyi durdurarak değil, emniyet fonksiyonunu sessizce zayıflatarak yapar. Skorlar mevcut mimariye, artık risk hedef mimariye göredir.

| Öncelik | ID | Profil | Zincir | Fiziksel sonuç | L×S×E | Artık |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | T1 | Fırsatçı dış | 4G router varsayılan parola → korumasız PLC → çıkış force | Giyotin açık kapakla iner, parmak amputasyonu | 3×3×3 = 27 Kritik | 3 |
| 2 | T3 | Tedarik zinciri | Truva atlı IPC güncellemesi → F-program ve CRC değişir | Kapak kilidi bıçak dönerken açılır, el amputasyonu | 2×3×2 = 12 Yüksek | 3 |
| 3 | R6 | Fırsatçı / içeriden | HMI'dan yazılımsal reset | Bakım personeli içerideyken makine başlar | 2×3×2 = 12 Yüksek | 3 |
| 4 | T4 | Hedefli | IT olta → anonim OPC UA → tutkal 280 °C, alarm kapalı, HMI maskeli | Makine içi yangın, yanık | 1×3×2 = 6 Orta | 3 |
| 5 | T2 | Meraklı içeriden | Pano soketi + sürücü parolası → SLS 2 → 25 m/dk | El besleme zincirine çekilir | 2×3×1 = 6 Orta | 3 |
| 6 | R7 | Tedarik zinciri | Bozuk YZ modeli → eğik panel "OK" | Fırlayan parça | 1×2×2 = 4 Orta | 2 |
| 7 | R5 | Fırsatçı dış | PROFINET yayın fırtınası | Güvenli duruş, yaralanma yok | 2×1×2 = 4 Orta | 1 |

T4 ve T2 yalnızca 6 puan alır ama S = 3 kuralıyla 4. ve 5. sıraya çıkar: düşük olasılıklı ama yangınla veya uzuv kaybıyla biten bir senaryo, yüksek olasılıklı bir üretim duruşundan önce ele alınır. Artık riskin 3'e inmesi her S = 3 senaryoda en az bir donanımsal emniyet önlemine dayanır; siber önlemler L ve E'yi düşürür, emniyet önlemi zinciri fiziksel olarak keser.

### 4.4 Faz 4 · Güvenli uzak erişim ve olay müdahalesi

Hedef mimaride saldırgan IPC, HMI ve normal PLC'yi tamamen ele geçirse bile emniyet fonksiyonlarının hiçbirini devre dışı bırakamaz; ulaşabileceği en kötü sonuç güvenli duruştur. Mevcut mimariden hedefe geçiş sekiz adımda yapılır: acil hijyen (1. gün), Jump Server, VPN, MFA, kişisel hesap, tam oturum kaydı, varsayılan kapalı erişim ve emniyet izolasyonu.

**Functional safety köprüsünün kanıtı üç parçadan oluşur:**

1. **Bağımsızlık:** SF1–SF11'in hiçbirinin giriş → mantık → çıkış zincirinde makine ağındaki (Z3) bir cihaz yoktur.
2. **VE kapısı:** Hareket = normal PLC komutu ∧ Safety PLC izni. Saldırgan yalnızca birinci koşulu kontrol eder; ikincisi fiziksel sensörlerin gerçek durumundan hesaplanır.
3. **On saldırı hamlesi (A1–A10):** Çıkış force etmek, F-program indirmek, sürücü parametresi değiştirmek, sıcaklık yazmak, emişi kapatmak, HMI'dan reset, HMI maskeleme, DoS, sahte PROFIsafe çerçevesi ve Safety PLC'yi STOP'a almak. Her biri ya etkisiz kalır ya da makineyi güvenli duruşa iter.

PROFIsafe kriptografik bir koruma sağlamadığı için kritik emniyet girişleri ağ üzerinden değil, Safety PLC'nin kendi rafındaki yerel girişlerden okunur. Kanıtın kapsamadığı durumlar açıkça sınırlanmıştır: fiziksel köprüleme, anahtar ve parolaya sahip kötü niyetli çalışan, Safety PLC firmware'indeki üretici kaynaklı bir açık ve ortak neden arızası.

**Olay müdahale akışı:**

1. Tespit ve sınıflandırma (< 15 dk): olay kaydı açılır; zaman damgası CRA için "farkına varma" anıdır.
2. İzolasyon (< 15 dk): uzak erişim anahtarı kapatılır, güvenlik duvarları bloklanır; cihazlar kapatılmaz, çünkü bellekteki kanıt kaybolur.
3. Fiziksel güvenli duruş (< 5 dk): E-Stop, duruş takometreyle doğrulanır, LOTO. Ağır belirtide bu adım ilk adımla aynı anda yapılır.
4. Adli kanıt koruma (< 4 saat): bellek ve disk imajı, PLC programları ve F-imza okunur, loglar değiştirilemez depoya alınır.
5. Temiz geri yükleme (< 8 saat): IPC altın imajdan yeniden kurulur; Safety PLC mühürlü yedekten, sahada ve iki kişiyle yüklenir; tüm kimlik bilgileri yenilenir.
6. Doğrulama testi: soğuk → yüksüz → ısıtmalı → test paneli; SF1–SF11'in tümü test edilir.
7. Üretime dönüş ve ders çıkarma: Safety sorumlusunun onayı, risk tablosunun güncellenmesi, CRA nihai raporu.

Yedekler hazırsa toplam üretime dönüş süresi yaklaşık bir iş günüdür.

### 4.5 Faz 5 · SBOM ve CVE zafiyet kararı

CVSS puanı 9,1 ile 10,0 arasındaki dört "kritik" alarmdan yalnızca biri gerçek eylem gerektirir. Bir CVE ancak üç şart birlikte sağlanırsa makineyi etkiler: bileşen makinede vardır, kurulu sürüm etkilenir ve zafiyetli koda ağ, port veya kod yolu üzerinden erişilebilir.

13 bileşenli SBOM'dan, CVE'lere bakmadan önce üç bulgu çıktı: normal PLC ile Safety PLC aynı S7-1500 firmware ailesindedir (ayrı olan bölgedir, kod tabanı değil); OpenSSL 1.1.1 serisinin desteği bitmiştir; libmodbus, open62541 ve OpenSSL tedarikçi yazılımının içinde gizlidir ve Faz 2 envanterinde görünmüyordu.

| CVE | Bileşen | CVSS | Şart 1 | Şart 2 | Şart 3 | Karar |
| --- | --- | --- | --- | --- | --- | --- |
| CVE-2022-38465 | Normal PLC + Safety PLC (S7-1500 V2.9.1) | 9,3 | Var | Etkileniyor (< V2.9.2) | Mevcut mimaride dışarıdan erişilebilir | Telafi edici kontrol (≤ 24 saat) + planlı yama (≤ 30 gün) |
| CVE-2019-14462 | libmodbus 3.1.4 | 9,1 | Var | Etkileniyor (3.1.0–3.1.4) | Erişilemez: kütüphane yalnızca istemci olarak kullanılıyor | İzleme (VEX: zafiyetli kod çalışmıyor) |
| CVE-2021-44228 | Log4j | 10,0 | Yok | — | — | Kapat |
| CVE-2019-0708 | Windows 10 IoT LTSC 2019 | 9,8 | Var | Etkilenmiyor (Windows 8 öncesi) | — | Kapat |

S7-1500 açığında hemen yama yerine önce telafi edici kontrol seçildi. Ulaşılabilirlik ağ kurallarıyla saatler içinde kesilebiliyor; Safety PLC firmware güncellemesi ise üretim duruşu ve emniyet fonksiyonlarının yeniden doğrulanmasını gerektiriyor. Libmodbus kararı koşulludur: yazılım Modbus sunucusu olarak dinlemeye başlarsa üçüncü şart yeniden değerlendirilir.

### 4.6 Faz 6 · CRA olay bildirimi

Kurgusal senaryoda, makine yazılımının uzak servis API'sindeki kimlik doğrulama açığı (EMS-2026-007, CVSS 9,8) Polonya'daki bir müşteri sahasında istismar edilir. Tutkal 285 °C'ye çekilir, alarm kapatılır ve HMI maskelenir; bağımsız STB ısıtıcıyı 230 °C'de keser ve yaralanma olmaz. Üretici AB dışında olduğu için muhatap CSIRT Madde 14(7)'deki sırayla belirlenir: yetkili temsilci yok, ithalatçı Almanya'da, dolayısıyla Almanya'nın koordinatör CSIRT'i ve ENISA.

| Aşama | Son tarih | İçerik |
| --- | --- | --- |
| Erken uyarı · Md. 14(2)(a) | Farkına varmadan itibaren 24 saat | Etkilenen ürün ve sürümler, ürünün bulunduğu üye devletler (DE, PL, IT, RO, BG), kötü niyet şüphesi, ilk önlemler |
| Zafiyet bildirimi · Md. 14(2)(b) | 72 saat | Ürün hakkında genel bilgi, istismarın ve zafiyetin niteliği, alınan ve kullanıcıların alabileceği önlemler, ilk etki analizi (412 kurulu, 137 internete açık, 96 STB'siz), yayılım (3 doğrulanmış saha) |
| Nihai rapor · Md. 14(2)(c) | Düzeltici önlem yayımlandıktan sonra 14 gün | Zafiyet açıklaması ve ciddiyeti, kök neden (teknik, süreç, mimari), kötü niyetli aktör bilgisi, güvenlik güncellemesinin ayrıntıları, kullanıcılara dağıtılan önlemler ve uygulama oranı |

14 günlük süre tespit anından değil, yamanın yayımlandığı andan sayılır; senaryoda nihai rapor son tarihi T0 + yaklaşık 20 gündür. Üreticinin kendi servis portalı da ele geçirildiyse paralel bir "ciddi olay" hattı açılır ve o hattın nihai raporu 72 saatlik bildirimden itibaren 1 ay içinde verilir.

Madde 14(8) gereği kullanıcılar da bilgilendirilir. Hazırlanan güvenlik bülteni (OMS-SA-2026-007) altı geçici önlem içerir; ilki panodaki uzak erişim anahtarını kapatmaktır. Her önlemin nasıl doğrulanacağı yazar; örneğin HMI'daki sıcaklık STB'nin yerel göstergesiyle karşılaştırılır.

### 4.7 Faz 7 · Yapay zekâ fail-safe ve yönetişim

Kalite kamerası bir tahmin üretir, emniyet ise bir garanti ister; bu yüzden yapay zekâ hiçbir aktuatörü doğrudan sürmez ve emniyet zincirinin dışında kalır. Karar yapısı dört katmanlıdır: Katman 0 Safety PLC ve STB (hiçbir üst katman aşamaz), Katman 1 normal PLC'deki deterministik kural tabanı, Katman 2 insan onayı, Katman 3 yapay zekâ (danışman).

| Senaryo | Tespit | Makinenin tepkisi |
| --- | --- | --- |
| Yanlış sınıflandırma | Bağımsız lazer profil sensörü ile çelişki; dozaj önerisi reçetenin ±%10'unu aşarsa reddedilir | 3 uyumsuzlukta hız %50, devam ederse yapay zekâ devre dışı ve kontrollü duruş |
| Girdi bozulması / manipülasyon | Keskinlik metriği, kalibrasyon deseni, panel ID + enkoder + kare sayacı, imzalı kare | Lens kirliliğinde hava bıçağı → hız %50 → kontrollü duruş; replay şüphesinde hemen kontrollü duruş ve kanıt koruma |
| Düşük güven (< %85) | Kademeli eşikler: ≥ %95 otomatik, %85–95 çapraz kontrollü | Tek panel manuel kontrole; 3 ardışık → hız %50; sürekli → kontrollü duruş |

Operatör onayı (Human Override) kişisel RFID kartı ve panodaki fiziksel onay butonu ister; uzaktan verilemez. Yalnızca yapay zekânın kalite kararlarını ezebilir, Katman 0'a dokunamaz. Aynı vardiyada "yapay zekâya güven, devam et" seçeneği üçüncü kez seçilmek istenirse kilitlenir ve yalnızca vardiya amiri açabilir.

**Evidence Pack durumu (7 lab sonunda)**

| # | Başlık | Durum |
| --- | --- | --- |
| 01 | Asset Inventory | Var |
| 02 | Network Architecture | Taslak |
| 03 | Safety Functions | Var |
| 04 | Cyber Risk Assessment | Var |
| 05 | Zone & Conduit | Taslak |
| 06 | Remote Access Procedure | Var |
| 07 | User/Role Matrix | Taslak |
| 08 | Software/Firmware Inv. | Var |
| 09 | SBOM | Taslak |
| 10 | Vulnerability Records | Var |
| 11 | Patch/Update Records | Taslak |
| 12 | Backup & Restore | Taslak |
| 13 | Incident Response | Var |
| 14 | Change Management | Taslak |
| 15 | Verification/Test | Taslak |

RACI matrisi 20 işi yedi role (Tasarım, OT, IT, Safety, Servis, Üretim, Yönetim) dağıtır ve her satırda tam olarak bir nihai sorumlu (A) vardır. Emniyet satırlarında A Safety sorumlusundadır; operatör onayında sahadaki üretim ekibindedir; tedarikçi servis ekibi emniyet değişikliğinde yalnızca görüşü alınan (C) taraftır. Yönetim 15 satırın A'sıdır; bu bir darboğaz riskidir ve teknik satırlarda A'nın zamanla OT müdürüne devri önerilir.

### 4.8 Doğrulama kaydı ve gerçek makine test planı

Kanıt merdiveninin son basamağı olan "Doğrulanmış", işi yapan kişiden bağımsız birinin kaydı incelemesi veya testi tanık olarak izlemesi demektir. ISO 13849-2 validasyonu da tasarımcıdan bağımsız kişi ister. Bu proje masa başında ve dijital ikiz üzerinde yürütüldüğü için hiçbir başlık bu basamağa çıkarılmadı; bunun yerine iki şey yapıldı: dijital ikizdeki otomatik testlerin kaydı tutuldu ve gerçek makinede yapılacak testler imza sütunlarıyla planlandı.

**Dijital ikiz otomatik test kaydı** (2 Aralık 2026, tarayıcı otomasyonuyla)

| # | Test | Beklenen | Sonuç |
| --- | --- | --- | --- |
| D1 | Dört saldırı profili, güvenlik anahtarları kapalı | Fiziksel zarar oluşur | Geçti |
| D2 | Aynı saldırılar, güvenlik anahtarları açık | Makine güvenli durumda kalır | Geçti |
| D3 | CVE karar ağacı (iki CVE, üç koşul) | Karar Faz 5 ile aynı | Geçti |
| D4 | CRA 24 s / 72 s / 14 g görev akışı | Süreler ve görev sırası doğru | Geçti |
| D5 | YZ arıza senaryoları ve Human Override kuralları | Deterministik geri dönüş devreye girer | Geçti |
| D6 | PL hesaplayıcı · SF2 zinciri | PL e, toplam 3,2 × 10⁻⁸ | Geçti |
| D7 | 12 adımlı sunum turu | Tüm adımlar hatasız tamamlanır | Geçti |

Bu kayıt yalnızca modelin raporla tutarlı olduğunu gösterir; gerçek makinedeki davranışın kanıtı değildir.

**Gerçek makine test planı** (Evidence Pack 15'i "Var"a, bağımsız tanıkla "Doğrulanmış"a çıkarır)

| # | Test | Kabul ölçütü | Yapan | Tanık (bağımsız) | Tarih / imza |
| --- | --- | --- | --- | --- | --- |
| A1 | SF1 acil durdurma, her istasyondan | Tüm hareketler durur, yeniden başlatma için reset gerekir |  |  |  |
| A2 | SF2 sensör kablosu sökülür | Kanal uyumsuzluğu alarmı, kilit açılmaz |  |  |  |
| A3 | SF2 kapak açma isteği 9.000 d/dk'da | Kilit < 10 d/dk'da açılır; süre takometreyle ölçülür |  |  |  |
| A4 | SF3 frenli duruş süresi | Süre C-tipi standart sınırının altında |  |  |  |
| A5 | SF4 ışık perdesi kesilir | Besleme durur, yeniden başlatma için reset gerekir |  |  |  |
| A6 | SF5 STB prob kopması ve aşırı sıcaklık | Isıtıcı kontaktörleri açar, manuel reset gerekir |  |  |  |
| A7 | SF6/SF7 kapak açıkken pnömatik basınç | Basınç tahliye edilir |  |  |  |
| A8 | SF8 ayar modunda hız | Hız SLS sınırının üstüne çıkmaz |  |  |  |
| A9 | F-DQ çıkışı kısa devre | Test darbesi arızayı yakalar |  |  |  |
| A10 | Ağdan Safety PLC'ye yazma denemesi | Komut reddedilir, emniyet fonksiyonları etkilenmez |  |  |  |

## 5. Dijital İkiz Simülatörü

Yedi labın bulguları tek bir koyu temalı SCADA/HMI ekranında test edilebilir: [`simulator/index.html`](../simulator/index.html). Simülatör tek bir HTML dosyasıdır, harici kütüphane kullanmaz ve internet olmadan da tarayıcıda açılır. Sağda canlı telemetri (tutkal sıcaklığı, freze devri, besleme hızı), sekiz durum LED'i ve sistem log konsolu bulunur.

| Sekme | Lab | Ne gösterir |
| --- | --- | --- |
| 1 · Canlı Makine & Mimari | 1, 2 | Normal yol ile emniyet yolu, Z0–Z4 ağ topolojisi, altı güvenlik anahtarı (Jump Server, VPN, MFA, Safety PLC izolasyonu, varsayılan kapalı erişim, pano kilidi + port kontrolü), Lab 1'in 8 soru matrisi ve Lab 2'nin etkileşimli 6 karar matrisi |
| 2 · Saldırı & Fiziksel Etki | 3, 4 | Dört saldırgan profili, animasyonlu saldırı zinciri, canlı L×S×E skoru, fiziksel zarar alarmı, olay müdahale akışı |
| 3 · SBOM & CVE | 5 | 13 bileşenli SBOM, beş kayıt, adım adım üç şartlı etki testi ve aksiyon kararı |
| 4 · CRA Kronometresi | 6 | Hızlandırılmış saat, beş görev kartı, geri sayım, gecikme uyarısı, bildirim önizlemeleri |
| 5 · YZ Fail-Safe Testi | 7 | Canlı kamera görüntüsü ve güven skoru, üç hata enjeksiyonu, 12 kural, fiziksel butonlu operatör onayı |
| 6 · Evidence Pack & RACI | 7 | Durumu değiştirilebilen 15 başlık, tıklanabilir RACI ve tek-A denetimi |

**Ek analiz araçları:**

- **Mevcut vs Hedef (7. sekme):** Aynı saldırı 0/6 ve 6/6 savunmalı iki mimaride eş zamanlı oynar; adımlar, fiziksel değişken (ör. tutkal sıcaklığı) ve L×S×E skoru yan yana görünür.
- **L×S×E ısı haritası (2. sekme):** Yedi senaryo (T1–T4, R5–R7) üç şiddet katmanında nokta olarak durur ve güvenlik anahtarları açıldıkça düşük riskli hücrelere kayar.
- **MITRE ATT&CK for ICS zaman çizelgesi (2. sekme):** Saldırı zincirinin her adımı bir tekniğe (ör. T0883, T0812, T0836, T0880) eşlenir; gerçekleşen, engellenen ve varsayımsal adımlar renkle ayrılır.
- **ISO 13849-1 PL hesaplayıcı (1. sekme):** Kategori, MTTFd, DCavg ve CCF puanından basitleştirilmiş yöntemle PL hesaplar; ikinci bölüm alt sistem PFHd değerlerini toplayarak Bölüm 4.1.1'deki SF2 hesabını yeniden üretir; üçüncü bölüm SF1–SF10 özetini gösterir ve her zinciri hesaplayıcıya yükler.
- **Hareketli makine görünümü (1. sekme):** Panel altı istasyondan geçer; frezeler devirle döner, saldırıda etkilenen istasyon kırmızıya döner.
- **Ağ trafiği izleyici (yan panel):** Sentetik Modbus TCP, S7comm-plus, OPC UA, PROFIsafe ve MQTT paketleri akar; DPI ve güvenlik duvarının düşürdüğü ve şüpheli sayılan paketler işaretlenir.

Otomatik tarayıcı testinde güvenlik anahtarları kapalıyken dört saldırının dördü de fiziksel zarar alarmıyla bitti; anahtarlar açıkken dördü de güvenli duruşla sonuçlandı. Üç yapay zekâ hatasının üçü de önce hızı düşürdü, sonra yapay zekâyı devre dışı bırakıp makineyi durdurdu. Üst şeritteki "Sunum modu" 12 adımda tüm senaryoları açıklamalı olarak sırayla oynatır; 6. sekmedeki "Oturum raporu" çalıştırılan saldırıları, CVE kararlarını, CRA sürelerini ve YZ olaylarını kopyalanabilir tek bir metinde toplar. Simülatör bir eğitim ve sunum aracıdır; fizik modeli ve risk formülü sadeleştirilmiştir (Bölüm 3).

## 6. Mevzuat → Kanıt Eşlemesi

Aynı mühendislik çalışması iki mevzuata ayrı ayrı eşlendiğinde üç yeni açık ortaya çıkar: emniyet yazılımı sürümünün makinede gösterilmesi, müdahale kayıtlarının en az 5 yıl saklanması (Faz 4'ün ilk sürümünde 12 ay planlanmıştı) ve yazılı bir koordineli zafiyet açıklama politikası. Aşağıdaki tablolarda madde metinleri özetlenmiştir; bağlayıcı metin Resmî Gazete sürümüdür.

### 6.1 Makine Tüzüğü (AB) 2023/1230 · Ek III, siber-fiziksel maddeler

| Madde | Gereksinim (özet) | Bu makinedeki karşılık | Kanıt (Evidence Pack) | Durum |
| --- | --- | --- | --- | --- |
| 1.1.9 ¶ 1 | Başka bir cihazın doğrudan veya dolaylı bağlanması tehlikeli duruma yol açmamalı | Zone/Conduit (Z0–Z4), C4 DPI salt-okunur, uzaktan emniyet yazması yok, pano soketi kapalı, USB kiosku | 02, 05, 06 | Taslak |
| 1.1.9 ¶ 2 | Emniyetle ilgili donanım bozulmaya karşı korunmalı; donanıma müdahalenin kanıtı toplanmalı | RFID kodlu switch'ler, kilitli pano, Safety PLC anahtar şalteri; **eksik:** pano kapısı açılma kaydı ve fiziksel mühürler | 03, 14 | Eksik |
| 1.1.9 ¶ 3 | Emniyet açısından kritik yazılım ve veri tanımlanmalı ve korunmalı | Duruş eşiği, muting, SLS gibi parametreler emniyet-kritik veri olarak işaretlendi; F-imza (SF11), sürücü emniyet CRC'si | 03, 08 | Taslak |
| 1.1.9 ¶ 4 | Makine, emniyet için gerekli yazılımı tanımlayabilmeli ve bu bilgiyi her zaman kolay erişilebilir biçimde vermeli | **Eksik:** HMI'da "Emniyet yazılımı" ekranı (Safety PLC firmware + F-imza, sürücü emniyet CRC'si) ve dışa aktarılabilir dosya | 08 | Eksik |
| 1.1.9 ¶ 5 | Yazılım veya konfigürasyona meşru ya da gayrimeşru müdahalenin kanıtı toplanmalı | SF11 başlangıç kontrolü, Jump Server oturum kaydı, PLC CRC öncesi/sonrası karşılaştırması, SIEM | 06, 13, 14 | Taslak |
| 1.2.1 (a) | Kontrol sistemi, makul öngörülebilir kötü niyetli girişimlere dayanmalı ve tehlikeli duruma yol açmamalı | Faz 3 risk tablosu (4 profil), Faz 4 bağımsızlık kanıtı (A1–A10), SF1–SF10 PL hesabı | 03, 04, 15 | Taslak |
| 1.2.1 (f) | Piyasaya arzdan sonra yüklenen emniyet yazılımı sürümleri ve müdahalelerin izleme kaydı, her yüklemeden sonra 5 yıl erişilebilir olmalı | Değişiklik yönetimi (C5 yolu); log saklama süresi **en az 5 yıl**, değiştirilemez depoda (Faz 2 ve Faz 4 güncellendi) | 11, 14 | Taslak |

1.2.1'in diğer bentleri (donanım/yazılım arızası, mantık hataları, öngörülebilir insan hatası) klasik fonksiyonel emniyet kapsamındadır ve Faz 1 ile PL hesaplarında ele alınmıştır.

### 6.2 CRA (AB) 2024/2847 · Ek I temel siber güvenlik gereksinimleri

Ek I Parça I, üreticinin Madde 13 risk değerlendirmesine göre "uygulanabildiği ölçüde" geçerlidir ve 11 Aralık 2027'den itibaren zorunludur.

**Parça I · Ürün özellikleri**

| Madde | Gereksinim (özet) | Bu makinedeki karşılık | Kanıt | Durum |
| --- | --- | --- | --- | --- |
| (1) | Riske uygun siber güvenlik düzeyi | Faz 3 risk tablosu, Faz 2 SL-T atamaları | 04, 05 | Taslak |
| (2)(a) | Bilinen istismar edilebilir zafiyet olmadan piyasaya arz | SBOM + CVE taraması; CVE-2022-38465 yaması bekliyor | 09, 10 | Taslak |
| (2)(b) | Güvenli varsayılan konfigürasyon, fabrika ayarına dönüş | Uzak erişim varsayılan kapalı, varsayılan parolalar kaldırılıyor, HMI web sunucusu kapalı | 06, 07 | Taslak |
| (2)(c) | Zafiyetler güvenlik güncellemesiyle giderilebilmeli; uygun yerde otomatik güncelleme ve vazgeçme seçeneği | İmzalı güncelleme, DMZ karantinası, bakım penceresi; OT'de otomatik kurulum yerine bildirim + onaylı kurulum gerekçelendirilmeli | 11 | Taslak |
| (2)(d) | Yetkisiz erişime karşı koruma ve olası yetkisiz erişimin raporlanması | MFA, kişisel hesaplar, Jump Server, SIEM alarmları | 06, 07 | Taslak |
| (2)(e) | Verinin gizliliği (ör. şifreleme) | VPN, HTTPS, MQTT/TLS, OPC UA sertifikaları | 05 | Taslak |
| (2)(f) | Veri, komut, program ve konfigürasyon bütünlüğü; bozulmanın raporlanması | F-imza (SF11), sürücü CRC, imzalı model ve kareler (Faz 7) | 03, 08 | Taslak |
| (2)(g) | Veri minimizasyonu | **Eksik:** telemetri içeriği gözden geçirilmeli (Faz 3 T4'te keşif için kullanıldı) | — | Eksik |
| (2)(h) | Temel fonksiyonların kullanılabilirliği, DoS'a dayanıklılık | Fail-safe güvenli duruş, switch fırtına kontrolü, kontrollü yeniden başlatma (R5) | 04, 13 | Taslak |
| (2)(i) | Diğer cihaz ve ağları olumsuz etkilememe | Bölge izolasyonu, çıkış trafiği yalnızca proxy üzerinden | 05 | Taslak |
| (2)(j) | Saldırı yüzeyinin sınırlandırılması | VNC, RDP, sürücü web arayüzleri ve IPC'nin ikinci ağ kartı kaldırılıyor; kullanılmayan portlar kapalı | 01, 02 | Taslak |
| (2)(k) | Olay etkisini azaltan mekanizmalar | Safety PLC bağımsızlığı, STB, VE kapısı | 03, 15 | Taslak |
| (2)(l) | Güvenlikle ilgili iç etkinliğin kaydı ve izlenmesi | SIEM, oturum kaydı, operatör onayı logları | 13, 14 | Taslak |
| (2)(m) | Veri ve ayarların güvenli ve kalıcı silinmesi, güvenli aktarım | **Eksik:** IPC ve HMI için hizmet dışı bırakma / güvenli silme prosedürü | — | Eksik |

**Parça II · Zafiyet yönetimi süreçleri**

| Madde | Gereksinim (özet) | Bu projedeki karşılık | Kanıt | Durum |
| --- | --- | --- | --- | --- |
| (1) | Zafiyet ve bileşenleri belgeleme; makine okunur SBOM | CycloneDX SBOM (13 bileşen) | 09 | Taslak |
| (2) | Zafiyetleri gecikmeden gidermek; güvenlik güncellemesini özellik güncellemesinden ayrı sunmak | Üç şartlı karar ağacı; EdgeMaster 3.1.1 ayrı güvenlik güncellemesi | 10, 11 | Var |
| (3) | Düzenli güvenlik testleri ve incelemeler | Yıllık sızma testi, hata enjeksiyon testleri (planlı) | 15 | Taslak |
| (4) | Düzeltme sonrası zafiyet bilgisinin kamuya açıklanması | Bülten TLP:AMBER → yama sonrası TLP:CLEAR + CVE kaydı | 10, 13 | Taslak |
| (5) | Koordineli zafiyet açıklama (CVD) politikası | **Eksik:** yazılı CVD politikası | — | Eksik |
| (6) | Zafiyet bildirimi için iletişim adresi | PSIRT 7/24 adresi; web sitesinde security.txt önerilir | 13 | Taslak |
| (7) | Güncellemelerin güvenli ve zamanında dağıtımı | İmzalı paket + SHA-256, müşteri portalı, CSAF | 11 | Taslak |
| (8) | Güvenlik güncellemelerinin gecikmeden ve ücretsiz sunulması, kullanıcıya yönelik açıklama | Ücretsiz yama + bülten v2.0 (Faz 6) | 11, 13 | Var |

**Tablolardan çıkan yeni işler (90 günlük plana eklendi):**

- [ ] HMI'ya emniyet yazılımı tanımlama ekranı ve dışa aktarılabilir sürüm dosyası ekle (MR 1.1.9 ¶ 4)
- [ ] Pano kapısı açılma kaydı ve fiziksel mühürler (MR 1.1.9 ¶ 2)
- [ ] Müdahale ve emniyet yazılımı loglarını en az 5 yıl, değiştirilemez depoda sakla (MR 1.2.1 (f))
- [ ] Telemetri içeriğini veri minimizasyonuna göre kıs (CRA Ek I (2)(g))
- [ ] IPC/HMI için güvenli silme ve hizmet dışı bırakma prosedürü yaz (CRA Ek I (2)(m))
- [ ] Yazılı CVD politikası ve security.txt yayımla (CRA Ek I Parça II (5)–(6))

## 7. Sonuç ve 90 Günlük Plan

Kenar bantlama makinesinde bir siber saldırının en kötü sonucu, emniyet fonksiyonları Safety PLC ve STB üzerinde bağımsız tutulduğu sürece üretim kaybıdır, yaralanma değildir. En güçlü tek yatırım bu bağımsızlıktır: siber önlemler saldırının olasılığını ve dışa açıklığını düşürür, emniyet mimarisi ise zinciri saldırgan ne kadar başarılı olursa olsun keser.

Çalışma aynı zamanda bir eksiklik listesi üretir. Mevcut mimaride internet ile PLC arasında kontrol noktası yoktur, Safety PLC aynı düz ağdadır, tutkal kazanı koruması yazılımdadır ve hesapların yarıya yakını paylaşılan ya da varsayılandır. Bu eksiklerin çoğu düşük maliyetle ve hızla kapatılabilir.

Kanıt tarafında proje henüz bir masa başı çalışmasıdır: Evidence Pack'in hiçbir başlığı bağımsız olarak doğrulanmamıştır. Makine Tüzüğü tarihine (20 Ocak 2027) bağlı en kritik iki başlık 03 Safety Functions ve 15 Verification/Test'tir. Aşağıdaki plan her başlığı bir basamak yukarı taşır.

1. **0–30. gün:** 4G router'ı internete kapat ve tüm varsayılan parolaları değiştir; PLC erişim korumasını aç; tutkal kazanına bağımsız STB tak; paylaşılan hesapları kapat; gerçek makinenin bileşen listesini alıp SF1–SF10 hesabını (Bölüm 4.1.2) o bileşenlerle SISTEMA'da yeniden yap ve varsayım değerlerini üretici verileriyle değiştir; log saklama süresini en az 5 yıla çıkar ve pano kapısına açılma kaydı ile mühür ekle. Yükselen başlık: 07 → Var (03 zaten Var; bu adım onu Doğrulanmış'a hazırlar).
2. **30–60. gün:** DMZ, Jump Server ve güvenlik duvarlarını kur; geri yükleme provası yap; tedarikçiden resmî SBOM iste; HMI'ya emniyet yazılımı tanımlama ekranı ekle; telemetri içeriğini kıs; yazılı CVD politikası ve security.txt yayımla. Yükselen başlıklar: 02, 05, 09, 12 → Var.
3. **60–90. gün:** Hata enjeksiyon testlerini (A1–A10) ve SF1–SF11 validasyonunu yap; CRA masa başı tatbikatı düzenle; S7-1500 yamasını uygula; IPC/HMI güvenli silme ve hizmet dışı bırakma prosedürünü yaz. Yükselen başlıklar: 15 ve 11 → Var, 13 → Doğrulanmış.

## 8. Kaynakça

**Mevzuat**

- Regulation (EU) 2024/2847, Cyber Resilience Act (CRA), özellikle Madde 14.
- Regulation (EU) 2023/1230, Makine Tüzüğü, özellikle Ek III 1.1.9 ve 1.2.1.
- European Commission, [Cyber Resilience Act – Reporting obligations](https://digital-strategy.ec.europa.eu/en/policies/cra-reporting).
- ENISA, [CRA Single Reporting Platform – Frequently Asked Questions](https://www.enisa.europa.eu/topics/product-security/single-reporting-platform-srp/frequently-asked-questions).
- Travers Smith, [The EU Cyber Resilience Act's vulnerability and incident reporting requirements are now live](https://www.traverssmith.com/knowledge/knowledge-container/the-eu-cyber-resilience-acts-vulnerability-and-incident-reporting-requirements-are-now-live/) (Madde 14(7) CSIRT belirleme sırası).
- DGUV / IFA, [Guide to application of the Machinery Regulation (EU) 2023/1230, Annex III 1.1.9 and 1.2.1 (a) & (f) – protection against corruption](https://dguv.de/medien/ifa/en/fac/industrial-security/protection_against_corruption_119_121.pdf) (18 Ekim 2026).
- Prighter, [Cyber Resilience Act – Annex I: Essential cybersecurity requirements](https://prighter.com/resources/laws/cyber-resilience-act/articles/annex-i).

**Standartlar**

- ISO 12100: Makine emniyeti – Risk değerlendirmesi ve risk azaltma.
- ISO 13849-1 / -2: Emniyetle ilgili kontrol sistemleri – Tasarım ve doğrulama.
- IEC 62061 ve IEC 61508: Fonksiyonel emniyet.
- IEC 60204-1: Makinelerin elektrik donanımı (durdurma kategorileri).
- ISO 13850 (acil durdurma), ISO 14118 (beklenmeyen yol almanın önlenmesi), ISO 14119 (kilitleme düzenekleri), ISO 4414 (pnömatik).
- ISO 19085-17:2021: Ahşap işleme makineleri – Güvenlik – Bölüm 17: Kenar bantlama makineleri (zincir veya bant beslemeli). EN 1218-4'ün yerini almış olan EN ISO 18217:2015 ile birlikte; içerikleri bu çalışmada karşılaştırılmadı (Bölüm 3).
- EN 14597: Sıcaklık kontrol ve sınırlama cihazları (STB).
- IEC 62443-3-2 ve 62443-3-3: Endüstriyel otomasyon güvenliği – Zone/Conduit ve sistem gereksinimleri.
- ISO/IEC 42001: Yapay zekâ yönetim sistemi.

**Üretici veri sayfaları (Bölüm 4.1.2)**

- Siemens: SIMATIC S7-1500F F-CPU teknik verileri (PFH < 1 × 10⁻⁹); SIMATIC S7-1500 için IEC 62443-4-2 uygunluk belgesi (FW V3.1 ve sonrası); SINAMICS G120 Safety Integrated fonksiyon kılavuzu; SIRIUS 3SU1 ve 3RT2 B10 değerleri.
- Schmersal: AZM400 RFID kilitli emniyet switch'i veri sayfası.
- SICK: deTec4 güvenlik ışık perdesi işletme kılavuzu.
- SEW-EURODRIVE: fonksiyonel güvenlik kılavuzu (STO).
- Festo: MS6-SV emniyet valfi güvenlik veri tablosu.
- Omron: E2E-X endüktif sensör MTTFd verisi; Pepperl+Fuchs: NBN40 güvenilirlik verisi.
- JUMO: safetyM STB/STW veri sayfası.

**Zafiyet kayıtları**

- CISA, [ICSA-22-286-04: Siemens SIMATIC S7-1200 and S7-1500 CPU Families](https://cisa.gov/uscert/ics/advisories/icsa-22-286-04).
- NIST NVD, [CVE-2022-38465](https://nvd.nist.gov/vuln/detail/cve-2022-38465).
- Siemens ProductCERT, [SSA-568427](https://cert-portal.siemens.com/productcert/pdf/ssa-568427.pdf).
- NIST NVD, [CVE-2019-14462](https://nvd.nist.gov/vuln/detail/CVE-2019-14462) (libmodbus).
- Microsoft MSRC, [Prevent a worm by updating Remote Desktop Services (CVE-2019-0708)](https://www.microsoft.com/en-us/msrc/blog/2019/05/prevent-a-worm-by-updating-remote-desktop-services-cve-2019-0708).

**Proje girdileri**

- INSPECCO × Kriptarium, Safety 4.0 Readiness Bootcamp sunumu (laboratuvarlar 1–7, Evidence Pack, RACI).
- Bootcamp laboratuvar föyleri: Şişeleme Hattı ve PaketPro 3000 çözümlü örnekleri (Lab 1–7).
- Otomatik Kenar Bantlama Makinesi – SWOT Analizi ve Proje Değerlendirmesi (AIMSAD kaynaklı).
- Faz 1–7 ayrıntılı çalışma dosyaları (`labs/`) ve Safety 4.0 Dijital İkiz simülatörü (`simulator/`).
