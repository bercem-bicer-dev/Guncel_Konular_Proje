# FAZ 2 · LAB 2 — Varlık Envanteri ve IEC 62443 Zone / Conduit Mimarisi
## Otomatik Kenar Bantlama Makinesi (Besleme Ünitesi dahil · AIMSAD kaynaklı)

> **Sürüm notu (güncelleme 2 Aralık 2026):** Bu dosya Lab 2'nin ilk çıktısıdır. Evidence Pack durumları bu lab bittiği andaki durumu gösterir. Sonradan yapılan düzeltmeler bu dosyaya işlendi; bütün labları birleştiren güncel değerler (kaynaklı PL hesapları, IEC 62443 SL-C, kanıt durumları, 5 yıllık log saklama) proje raporundadır.

> **Çıktılar:** Saldırı Yüzeyi Envanteri · Zone/Conduit Diyagramı · Uzak Erişim Karar Matrisi
> **Evidence Pack başlıkları:** 01 Asset Inventory · 02 Network Architecture · 05 Zone & Conduit · 06 Remote Access Procedure · 07 User/Role Matrix · 08 Software/Firmware Inv.
> **Girdi:** Faz 1 Safety Function Map (SF1–SF11)
> **Hazırlanma tarihi:** 2 Aralık 2026
> **Not:** Marka/sürüm bilgileri, bu sınıftaki makinelerde yaygın konfigürasyonu temsil eden **örnek değerlerdir**. Sahada nameplate, mühendislik projesi ve `show version` çıktılarıyla doğrulanmalıdır. "Bilinmiyor" yazan hücreler bilinçli bırakılmıştır, çünkü envanterin ilk dürüst sonucu budur.

---

## 0. "Kaç varlığımız var?" — İlk cevap ve gerçek

| | Ekibin ilk cevabı | Sistematik envanter sonrası |
|---|---|---|
| Varlık | **3** — PLC, HMI, "sürücüler" | **27 varlık** (14 donanım + 13 yazılım/firmware kalemi) |
| Hesap | "Bir operatör şifresi var" | **14 hesap/kimlik bilgisi**, bunlardan 6'sı paylaşılan veya varsayılan |
| Dış bağlantı | "Uzak bakım modemi" | **8 dış bağlantı / kapı** |
| Kritik veri akışı | — | **11 akış**, bunlardan 4'ü emniyet fonksiyonunu etkileyebilir |

> PaketPro 3000'deki "3 varlık → 16 varlık" dersinin bu makinedeki karşılığı: **3 → 27**. En büyük sürpriz, **servo sürücülerin kendi web arayüzü ve emniyet parametre portunun olması**.

---

## 1. Altı Kategorili Varlık ve Saldırı Yüzeyi Envanteri

### 1.1 Kategori 1 — Donanım

| ID | Varlık | Örnek model / tip | Konum | Ağ arayüzü | Emniyet ilişkisi | Zone | Saldırı yüzeyi notu |
|---|---|---|---|---|---|---|---|
| HW01 | **Normal PLC** | S7-1500 sınıfı CPU | Ana pano | PROFINET X1 + X2 (Ethernet) | Dolaylı (start izni, reçete) | Z3 | Web sunucusu varsayılan açık olabilir; X2 portu pano dışına uzatılmış |
| HW02 | **Safety PLC** (F-CPU) | S7-1500F / ayrı F-CPU | Ana pano | PROFINET (PROFIsafe) + mühendislik portu | **Doğrudan** (SF1–SF11 mantığı) | **Z4** | F-parola ile korunuyor mu? Normal PLC ile aynı switch'te |
| HW03 | F-I/O modülleri (giriş/çıkış) | ET200 F-DI/F-DQ | Saha kutuları | PROFIsafe | Doğrudan | Z4 | Fiziksel erişim; adres DIP switch'i |
| HW04 | **HMI paneli** | 15" dokunmatik panel | Operatör pulpiti | Ethernet, USB ×2 | Dolaylı (mod, reset gösterimi) | Z3 | Web arayüzü **port 80**, VNC sunucusu, USB |
| HW05 | **Endüstriyel PC (IPC)** | Windows 10 IoT LTSC tabanlı | Pano kapağı | Ethernet ×2 (OT + "servis"), USB ×4 | Dolaylı → **dijital kesişim noktası** | Z3 | İki ağ kartı = istem dışı köprü riski |
| HW06 | **Servo sürücüler** — besleme zinciri, üst kayış | Entegre emniyetli servo (STO/SS1/SLS) | Pano | PROFINET + **web/engineering portu** | **Doğrudan** (SF3, SF4, SF8) | Z3 (emniyet parametresi → Z4 conduit) | Emniyet parametreleri ağ üzerinden yazılabilir |
| HW07 | **Frekans invertörleri (VFD)** — ön freze ×2, uç kesme ×2, kaba/ince freze ×4, köşe dönme ×2 | 10× VFD, STO girişli | Pano | PROFINET | Doğrudan (SF2, SF3 — STO/fren) | Z3 | Her biri ayrı IP; parametre yazma açık |
| HW08 | **Sıcaklık kontrol ünitesi** — tutkal kazanı | PID kontrolör + SSR | Tutkal ünitesi | Modbus RTU/TCP | Dolaylı (set değeri) | Z3 | Modbus = kimlik doğrulamasız yazma |
| HW09 | **STB** — bağımsız sıcaklık sınırlayıcı | EN 14597 STB | Tutkal ünitesi | **Yok** (hardwired) | **Doğrudan** (SF5) | Z4 (fiziksel) | Ağ yüzeyi yok; yalnızca fiziksel erişim |
| HW10 | Güvenlik sensörleri | E-Stop ×4, RFID kapak switch'i ×6, Tip 4 ışık perdesi, muting sensörü ×2 | Saha | Hardwired → F-DI | Doğrudan | Z4 | Fiziksel bypass (köprüleme) riski |
| HW11 | **Yönetilebilir endüstriyel switch** | 8 portlu managed switch | Pano | Ethernet, web yönetim | Dolaylı (tüm trafik) | Z3 | Varsayılan admin; VLAN yok; kullanılmayan portlar açık |
| HW12 | **Uzak bakım modülü / 4G router** | VPN router + SIM | Pano üstü | 4G + WAN + LAN | Dolaylı → **en riskli kapı** | Z2 (olmalı) / **şu an Z3 içinde** | Doğrudan internete açık, varsayılan parola |
| HW13 | **YZ'li kalite kamerası** (kenar/hizalama) | Akıllı kamera + edge işlemci | Son freze çıkışı | Ethernet (GigE), REST API | Dolaylı (OK/NOK → durdurma) | Z3 | Model güncelleme kanalı; Lab 7 |
| HW14 | Servis dizüstü bilgisayarı (tedarikçi) | Windows dizüstü + mühendislik yazılımı | Tedarikçide / geçici sahada | Ethernet, Wi-Fi, USB | **Doğrudan yazma yeteneği** | Geçici (Z0) | Kontrolsüz cihaz; birden çok müşteride kullanılıyor |

### 1.2 Kategori 2 — Yazılım / Firmware

| ID | Bileşen | Bulunduğu varlık | Örnek sürüm | Güncelleme kanalı | İmzalı mı? | Not |
|---|---|---|---|---|---|---|
| SW01 | PLC firmware | HW01 | V2.9.x | Mühendislik yazılımı / SD kart | Evet (üretici) | Sürüm izlenmiyor |
| SW02 | **Safety PLC firmware + F-programı** | HW02 | FW V2.9.x · F-imza (CRC) `0x7A3C…` | Mühendislik yazılımı | Firmware evet; **F-program CRC referansı kayıt altında değil** | SF11'in kaynağı |
| SW03 | Normal PLC uygulama programı | HW01 | Proje v4.2 (tedarikçi) | Mühendislik yazılımı | Hayır | Know-how koruma parolası tedarikçide |
| SW04 | HMI runtime + proje | HW04 | Runtime V17 · proje v4.2 | USB / ağ | Hayır | Web sunucusu modülü etkin |
| SW05 | **IPC işletim sistemi** | HW05 | Windows 10 IoT Enterprise LTSC 2019 | Windows Update (kapalı) | Evet | **Son yama tarihi bilinmiyor** |
| SW06 | IPC SCADA / makine yazılımı | HW05 | Tedarikçi "EdgeMaster" v3.1 (örnek) | Tedarikçi uzaktan | **Bilinmiyor** | SBOM yok → Lab 5 |
| SW07 | Uzak masaüstü / VNC | HW05, HW04 | VNC sunucusu (sürüm bilinmiyor) | — | — | Lab 4'te kaldırılacak |
| SW08 | Servo sürücü firmware + **emniyet parametre seti** | HW06 | FW 4.7 · Safety param. CRC | Sürücü yazılımı / web | Firmware evet, parametre seti hayır | Ağdan yazılabilir |
| SW09 | VFD firmware + parametreler | HW07 | FW 1.x (10 adet, karışık sürüm) | Web / PROFINET | Bilinmiyor | Sürüm birliği yok |
| SW10 | Switch firmware | HW11 | v6.x | Web | Evet | Varsayılan konfig. |
| SW11 | **4G router firmware** | HW12 | v1.3 (2021) | Üretici portalı | Evet | **3+ yıl güncellenmemiş** |
| SW12 | YZ modeli + kamera firmware | HW13 | Model v0.9 · FW 2.2 | Bulut OTA | Bilinmiyor | Lab 7 |
| SW13 | Mühendislik yazılımı + lisans | HW14 | TIA sınıfı V17 | Tedarikçi | Evet | Lisans anahtarı dizüstünde |

### 1.3 Kategori 3 — Kullanıcı Hesapları

| ID | Hesap | Bulunduğu varlık | Tip | Mevcut durum | Yetki | Risk | Hedef |
|---|---|---|---|---|---|---|---|
| AC01 | `operator` | HMI | **Paylaşılan** | Parola `1234`, panele yapıştırılmış | Start/stop, reçete seçimi | Orta | Kişisel RFID kart + PIN |
| AC02 | `bakim` | HMI | Paylaşılan | Vardiyalar arası ortak | Mod seçimi (yazılımsal), parametre | **Yüksek** | Kişisel hesap; mod seçimi **yalnızca anahtar şalter** |
| AC03 | `admin` | HMI | Varsayılan | `admin/admin` | Tüm HMI | **Kritik** | Devre dışı / değiştirildi + kasada |
| AC04 | IPC yerel `Administrator` | IPC | Paylaşılan | Tedarikçi ve bakım biliyor | Tam yetki | **Kritik** | LAPS benzeri rastgele parola, kasa |
| AC05 | IPC `service` | IPC | Tedarikçi | Otomatik oturum açma etkin | Yönetici | **Kritik** | Kişisel, Jump Server üzerinden |
| AC06 | PLC erişim koruması | PLC | Seviye parolası | **Koruma yok** (tam erişim) | Okuma/yazma/indirme | **Kritik** | "Tam koruma" + parola |
| AC07 | **Safety PLC F-parolası** | Safety PLC | Gizli bilgi | Tedarikçide, müşteri bilmiyor | F-program değiştirme | **Kritik** | Müşteride çift anahtar (Safety sorumlusu + tedarikçi) |
| AC08 | Sürücü web `admin` | HW06, HW07 | Varsayılan | Fabrika parolası | Parametre + emniyet param. | **Kritik** | Değiştir; web arayüzünü kapat |
| AC09 | Switch `admin` | HW11 | Varsayılan | Fabrika parolası | VLAN, port mirror | Yüksek | Değiştir, yönetim VLAN'ı |
| AC10 | 4G router `admin` | HW12 | Varsayılan | Etikette yazılı | Firewall, VPN | **Kritik** | Değiştir; router DMZ'ye |
| AC11 | Tedarikçi portal hesabı | Bulut uzak erişim portalı | Paylaşılan (tedarikçi ekibi) | 6 servis teknisyeni ortak kullanıyor | Tüm müşteri makineleri | **Kritik** | Kişisel + MFA |
| AC12 | OPC UA erişimi | IPC | Anonim | `Anonymous` açık | Okuma/yazma düğümleri | Yüksek | Sertifika + kullanıcı |
| AC13 | Kamera web / API | HW13 | Varsayılan | API anahtarı sabit | Model, eşik | Yüksek | Döndürülen anahtar |
| AC14 | ERP/MES servis hesabı | MES | Hizmet hesabı | Parola süresiz | Reçete yazma | Orta | Yalnızca DMZ broker'a yazar |

### 1.4 Kategori 4 — Sertifika ve Anahtarlar

| ID | Gizli bilgi / sertifika | Kullanım | Nerede saklanıyor | Sahibi | Ömür / Döndürme | Risk |
|---|---|---|---|---|---|---|
| KC01 | VPN istemci sertifikası + özel anahtar | Tedarikçi → uzak bakım modülü | Servis dizüstüsünde, **parolasız** | Tedarikçi | Süresiz | **Kritik**: dizüstü çalınırsa makineye erişim |
| KC02 | 4G router VPN ön paylaşımlı anahtarı (PSK) | Site-to-site tünel | Router konfig. dosyası | Tedarikçi | Hiç değişmemiş | Yüksek |
| KC03 | OPC UA uygulama sertifikaları | IPC ↔ MES | IPC sertifika deposu | IT | Kendinden imzalı, 20 yıl | Orta |
| KC04 | HMI HTTPS sertifikası | HMI web | HMI | — | **Yok** (HTTP port 80) | Yüksek |
| KC05 | Bulut cihaz anahtarı (MQTT/TLS) | Telemetri | IPC dosya sistemi, düz metin | Tedarikçi | Süresiz | Yüksek |
| KC06 | PLC know-how koruma parolası | Program blokları | Tedarikçi | Tedarikçi | — | Orta (müşteri programı denetleyemiyor) |
| KC07 | **Safety F-parolası + F-imza referansı** | Emniyet programı değiştirme / bütünlük | Tedarikçi | Tedarikçi | — | **Kritik** (SF11) |
| KC08 | Mühendislik yazılımı lisans anahtarı | TIA sınıfı yazılım | Dizüstü / USB dongle | Tedarikçi | Yıllık | Düşük |
| KC09 | Kamera API anahtarı | Kamera ↔ IPC / bulut | Kamera konfig. | Tedarikçi | Sabit | Yüksek |
| KC10 | Wi-Fi PSK (tablet erişimi) | Bakım tableti | **Pano kapağının içinde yazılı** | Bakım | Hiç değişmemiş | Yüksek |
| KC11 | Firmware imzalama anahtarları | Üretici güncellemeleri | Üreticilerde | Üreticiler | — | Tedarik zinciri (Lab 5) |

### 1.5 Kategori 5 — Dış Bağlantılar (Kapılar)

| ID | Bağlantı | Yön | Protokol / Port | Mevcut durum | Kime açık | Risk | Hedef |
|---|---|---|---|---|---|---|---|
| EX01 | **Uzak bakım modülü (4G)** | Giriş | VPN (UDP 1194), **web 443 internete açık** | Sürekli açık | İnternet | **Kritik** | DMZ, varsayılan kapalı, Jump Server |
| EX02 | Tedarikçi bulut uzak erişim portalı | Giriş (ters tünel) | HTTPS 443 dışa | Sürekli bağlı | Tedarikçi ekibi | **Kritik** | Oturum bazlı, onaylı |
| EX03 | ERP/MES reçete & sipariş | Çift yönlü | OPC UA 4840 | Düz IT ağı → IPC | Fabrika IT | Yüksek | DMZ broker, tek yön kontrollü |
| EX04 | Bulut telemetri | Çıkış | MQTT/TLS 8883 | IPC doğrudan internete | Bulut | Orta | DMZ'den, yalnızca çıkış |
| EX05 | **USB portları** | Giriş | Yığın depolama, HID | IPC ×4, HMI ×2: **kilitsiz** | Fiziksel erişimi olan herkes | Yüksek | Fiziksel kilit + beyaz liste + tarama kiosku |
| EX06 | Pano servis Ethernet portu | Giriş | Ethernet (switch'e bağlı) | Pano kapısında açık soket | Fiziksel | Yüksek | Port devre dışı / 802.1X |
| EX07 | Wi-Fi erişim noktası (tablet) | Giriş | WPA2-PSK | Açık | Yakın çevre | Yüksek | Kaldır veya ayrı SSID + sertifika |
| EX08 | Kamera bulut model güncelleme (OTA) | Giriş | HTTPS | Otomatik | Kamera üreticisi | Yüksek | Onaylı, imzalı, bakım penceresinde |

### 1.6 Kategori 6 — Kritik Veri Akışları

| ID | Akış | Kaynak → Hedef | Protokol | İçerik | Bütünlük kritik mi? | Emniyete etkisi | Bağlı SF |
|---|---|---|---|---|---|---|---|
| DF01 | **Emniyet programı indirme** | Servis dizüstü → Safety PLC | S7/mühendislik | F-program, muting, duruş eşiği | **Evet — en kritik** | **Doğrudan** | SF2, SF4, SF11 |
| DF02 | **Sürücü emniyet parametresi yazma** | Dizüstü/IPC → Servo sürücü | Web/engineering | SS1 rampası, SLS limiti | **Evet** | **Doğrudan** | SF3, SF8 |
| DF03 | PROFIsafe döngüsel trafik | Safety PLC ↔ F-I/O / sürücüler | PROFIsafe (black channel) | Emniyet giriş/çıkışları | Evet (CRC + watchdog) | Doğrudan (bozulursa → safe state) | SF1–SF10 |
| DF04 | Emniyet diyagnostiği (salt-okunur) | Safety PLC → HMI | PROFINET okuma | Kapak durumu, alarm | Düşük | Yok (gösterim) | — |
| DF05 | **Reçete** | ERP → MES → IPC → PLC | OPC UA | Panel kalınlığı, besleme hızı, **tutkal set sıcaklığı** | Evet | Dolaylı (STB sınırlar) | SF5 |
| DF06 | Normal PLC program indirme | Dizüstü/IPC → PLC | S7 | Üretim mantığı, start izni | Evet | Dolaylı | SF10 |
| DF07 | Tutkal sıcaklık set değeri | PLC → Sıcaklık kontrolörü | Modbus | °C set değeri | Evet | Dolaylı (STB bağımsız) | SF5 |
| DF08 | YZ kalite kararı | Kamera → PLC | Ethernet/IO | OK/NOK, güven skoru | Evet | Dolaylı (Lab 7) | — |
| DF09 | Telemetri | IPC → Bulut | MQTT | Üretim, alarm, sıcaklık | Gizlilik | Yok | — |
| DF10 | Olay/denetim logu | PLC/IPC/Jump Server → SIEM | Syslog/TLS | Oturum, değişiklik, alarm | **Evet** (CRA kanıtı) | Yok (ama Lab 6 için şart) | SF11 |
| DF11 | Yedekleme | PLC/Safety PLC/HMI → Yedek sunucusu | SMB/SFTP | Proje dosyaları, CRC | Evet | Kurtarma | — |

> **Envanterin dört bulgusu:**
> 1. **DF01 ve DF02** emniyet fonksiyonunu doğrudan değiştirebilen iki akıştır. Ağ tasarımının birinci amacı bu iki akışı uzak erişimden koparmaktır.
> 2. **HW12 (4G router) şu an Machine Zone'un içinde** duruyor. İnternet ile PLC arasında hiçbir ara katman yok.
> 3. **HW05 (IPC) iki ağ kartıyla** OT ağı ile "servis" ağını köprülüyor. Bu, Bootcamp'teki "dijital kesişim noktası"nın fiziksel karşılığıdır.
> 4. **14 hesabın 6'sı paylaşılan veya varsayılan**, ve **F-parolasını (KC07) müşteri bilmiyor**. Emniyet konfigürasyonunun sahibi belirsiz (RACI'de "A" boş, 90 günlük plana girer).

---

## 2. IEC 62443 Zone & Conduit Mimarisi

### 2.1 Zone tablosu (IEC 62443-3-2 / hedef güvenlik seviyesi SL-T)

| Zone | Ad | Barındırılan varlıklar | SL-T | Gerekçe | Güven varsayımı |
|---|---|---|---|---|---|
| **Z0** | İnternet / Tedarikçi (güvenilmeyen) | Tedarikçi ağı, servis dizüstüsü (uzaktayken), bulut | — | Kontrolümüz dışında | Hiç güvenilmez |
| **Z1** | Enterprise IT | ERP, e-posta, ofis PC'leri, AD | SL-1 | İş verisi, fiziksel etki yok | Kısmi |
| **Z2** | **OT DMZ** | Jump Server, VPN ağ geçidi, MES/OPC UA broker, telemetri proxy, SIEM toplayıcı, yama/tarama sunucusu, **4G uzak bakım modülü (taşındı)** | SL-2 | IT ile OT arasındaki tek buluşma noktası; hiçbir akış DMZ'yi atlayamaz | Düşük (her şey burada sonlanır) |
| **Z3** | **Machine Zone** (Normal OT Kontrol) | Normal PLC, HMI, IPC, servo sürücüler, VFD'ler, sıcaklık kontrolörü, YZ kamera, switch | SL-2 | Üretim kontrolü; bozulursa kalite/üretim kaybı, emniyet **Z4 tarafından korunur** | Bölge içi güvenilir |
| **Z3a** | Vision alt-bölgesi | YZ kamera + edge işlemci | SL-2 | OTA güncelleme alan tek cihaz → ayrı VLAN | Kısıtlı |
| **Z4** | **Safety Zone** | Safety PLC, F-I/O, E-Stop, kapak kilitleri, ışık perdesi, STO/kontaktör hattı, STB | **SL-3** | Bozulursa **fiziksel yaralanma** (S=3); IPC ele geçse bile ayakta kalmalı | En yüksek; yalnızca yerel değişiklik |

### 2.2 Conduit tablosu

| Conduit | Bölgeler | İzin verilen | Engellenen | Kontrol noktası |
|---|---|---|---|---|
| **C1** | Z0 → Z2 | Yalnızca VPN (IPsec/WireGuard) → VPN ağ geçidi; **oturum onaylıysa** | Doğrudan RDP/VNC/web, port 80/502/102, her türlü kalıcı tünel | Perimeter FW + MFA |
| **C2** | Z1 ↔ Z2 | ERP → MES broker (OPC UA 4840, tek yön sipariş); SIEM'e log; AD kimlik doğrulama (yalnızca Jump Server) | Z1'den Z3'e doğrudan herhangi bir trafik | IT/OT FW |
| **C3** | Z2 → Z3 | Jump Server → IPC/HMI (RDP/HTTPS, kayıtlı); Jump Server → PLC (mühendislik, **yalnızca normal PLC**, onaylı oturum); broker → IPC reçete; Z3 → Z2 log/telemetri (çıkış) | Z2'den **sürücü web portlarına**, Modbus 502'ye, Z4'e herhangi bir trafik | OT FW + allow-list |
| **C4** | Z3 ↔ Z4 | PROFIsafe döngüsel trafik (yalnızca tanımlı F-cihazlar); Safety PLC → HMI **salt-okunur** diyagnostik | **Emniyet programı indirme, F-parametre/muting/SLS yazma, firmware güncelleme**; tüm S7 yazma komutları | Endüstriyel FW + **DPI** (protokol düzeyi) |
| **C5** | Yerel → Z4 | Mühendislik dizüstüsü → Safety PLC: **yalnızca pano içi ayrılmış port + anahtar şalter "PROGRAM" konumunda + iki kişi kuralı** | Ağ üzerinden uzaktan her türlü yazma | Fiziksel anahtar + F-parola + CRC değişiklik logu |
| **C6** | Z3 → Z0 (Z2 üzerinden) | Telemetri MQTT/TLS → proxy → bulut (yalnızca çıkış) | Buluttan makineye giriş, ters tünel | Proxy + FW |
| **C7** | Z3a ↔ Z2 | Kamera OTA: DMZ'deki onaylı depodan, bakım penceresinde | Kameradan internete doğrudan çıkış | FW + imza doğrulama |
| **C8** | Taşınabilir medya → Z3 | DMZ'deki **USB tarama kioskundan** geçmiş, beyaz listeli medya | Kilitsiz USB, HID cihazlar | Fiziksel port kilidi + kiosk |

### 2.3 Zone / Conduit diyagramı (Mermaid)

```mermaid
flowchart LR
    subgraph Z0["Z0 · İnternet / Tedarikçi (güvenilmez)"]
        VEN[Tedarikçi teknisyeni]
        CLOUD[Bulut telemetri / Kamera OTA]
    end

    subgraph Z1["Z1 · Enterprise IT · SL-1"]
        ERP[ERP]
        AD[AD / Kimlik]
    end

    subgraph Z2["Z2 · OT DMZ · SL-2"]
        VPN[VPN Ağ Geçidi]
        JS[Jump Server<br/>MFA + oturum kaydı]
        BRK[MES / OPC UA Broker]
        SIEM[SIEM / Log]
        PRX[Telemetri Proxy]
        KIOSK[USB Tarama Kiosku]
    end

    subgraph Z3["Z3 · Machine Zone · SL-2"]
        IPC[IPC / SCADA]
        HMI[HMI · HTTPS]
        PLC[Normal PLC]
        DRV[Servo + VFD]
        TC[Sıcaklık Kontrolörü]
        subgraph Z3a["Z3a · Vision"]
            CAM[YZ Kalite Kamerası]
        end
    end

    subgraph Z4["Z4 · Safety Zone · SL-3"]
        FPLC[Safety PLC]
        FIO[F-I/O · E-Stop · Kapak · Işık Perdesi]
        STO[STO / SS1 / Kontaktör]
        STB[STB · hardwired]
    end

    VEN -- "C1: VPN + MFA (onaylı oturum)" --> VPN --> JS
    ERP -- "C2: OPC UA tek yön" --> BRK
    AD -. "C2: kimlik" .-> JS
    JS -- "C3: RDP/HTTPS kayıtlı" --> IPC
    JS -- "C3: mühendislik (yalnızca normal PLC)" --> PLC
    BRK -- "C3: reçete" --> IPC
    IPC -- "C3: log çıkış" --> SIEM
    IPC -- "C6: MQTT çıkış" --> PRX --> CLOUD
    CLOUD -- "C7: OTA (DMZ deposundan)" --> CAM
    KIOSK -- "C8: taranmış medya" --> IPC
    PLC <--> DRV
    PLC --> TC
    PLC <-- "C4: PROFIsafe + salt-okunur diag (DPI)" --> FPLC
    FPLC --> FIO
    FPLC --> STO
    STB --> STO
    LOCAL[Yerel mühendislik dizüstüsü<br/>anahtar şalter + 2 kişi] -- "C5: yalnızca fiziksel" --> FPLC
```

### 2.4 Zone / Conduit diyagramı (ASCII)

```
 Z0 İNTERNET / TEDARİKÇİ          Z1 ENTERPRISE IT (SL-1)
 ┌──────────────────────┐         ┌──────────────────────┐
 │ Tedarikçi teknisyeni │         │ ERP · AD · Ofis      │
 │ Bulut / Kamera OTA   │         └──────────┬───────────┘
 └─────────┬────────────┘                    │ C2 (OPC UA tek yön, AD auth)
           │ C1 (VPN + MFA, onaylı)          │
   ════════▼═════════ FW-1 ══════════════════▼═══════ FW-2 (IT/OT) ═══
 Z2 OT DMZ (SL-2)
 ┌───────────────────────────────────────────────────────────────────┐
 │ VPN GW → JUMP SERVER (MFA, kayıt)   MES/OPC UA BROKER   SIEM      │
 │ 4G Uzak Bakım Modülü (buraya taşındı)  Telemetri Proxy  USB Kiosk │
 └───────────────────────────────┬───────────────────────────────────┘
                                 │ C3 (allow-list: RDP/HTTPS → IPC/HMI,
                                 │     mühendislik → yalnızca normal PLC)
   ══════════════════════════════▼═══════ FW-3 (OT) ═══════════════════
 Z3 MACHINE ZONE (SL-2)
 ┌───────────────────────────────────────────────────────────────────┐
 │ IPC/SCADA   HMI (HTTPS)   NORMAL PLC   Servo ×2   VFD ×10          │
 │ Sıcaklık kontrolörü (Modbus)   [Z3a: YZ Kamera — ayrı VLAN]        │
 └───────────────────────────────┬───────────────────────────────────┘
                                 │ C4 (DPI: yalnızca PROFIsafe döngüsel
                                 │     + salt-okunur diag; YAZMA YOK)
   ══════════════════════════════▼═══════ FW-4 (DPI) ══════════════════
 Z4 SAFETY ZONE (SL-3)                              ▲
 ┌──────────────────────────────────────────────┐   │ C5 YEREL
 │ SAFETY PLC ─► F-I/O ─► STO/SS1/K1-K2          │◄──┘ anahtar şalter
 │ E-Stop · RFID kapak kilitleri · Işık perdesi  │     + F-parola
 │ STB (hardwired, ağsız)                        │     + 2 kişi kuralı
 └──────────────────────────────────────────────┘
```

### 2.5 Safety PLC neden ayrı bir Zone olmalı?

1. **Farklı sonuç = farklı güvenlik seviyesi.** IEC 62443-3-2 bölgeleri *aynı risk ve aynı güvenlik gereksinimi* üzerinden toplar. Z3'ün bozulması üretim kaybıdır. Z4'ün bozulması **parmak amputasyonu** demektir (Faz 1: SF2 PLr e). Aynı bölgeye koymak, Safety PLC'yi Z3'teki en zayıf cihazın (varsayılan parolalı sürücü web arayüzü, eski Windows IPC) seviyesine düşürür.
2. **PROFIsafe güvenlik değil, emniyet protokolüdür.** "Black channel" ilkesi, CRC ve watchdog ile **rastgele bozulmayı** yakalar, **kasıtlı saldırıyı** yakalamaz. CRC kriptografik değildir. Ağda aynı segmentteki bir saldırgan geçerli mühendislik komutlarıyla F-programı indirebilir. Koruma, ağ katmanında ayrıca kurulmalıdır.
3. **Bağımsızlık ilkesi (ISO 13849 + Bootcamp Lab 4 köprüsü).** Emniyet fonksiyonu IPC'den bağımsız olmalıdır. Bunun ağ karşılığı şudur: **Z3 tamamen ele geçse bile** C4 conduit'i yalnızca PROFIsafe döngüsel trafiğe ve salt-okunur diyagnostiğe izin verir. Saldırgan makineyi **durdurabilir** (safe state, üretim kaybı) ama **korumayı zayıflatamaz**.
4. **Farklı değişiklik rejimi.** Z3'te reçete günde onlarca kez değişir. Z4'te her değişiklik ISO 13849-2'ye göre **yeniden doğrulama** gerektirir. Ağ mimarisi bu farkı zorlamalıdır: Z4'e yazma yolu yalnızca C5'tir (fiziksel, iki kişi, loglu).
5. **Mevzuat kanıtı.** Makine Tüzüğü Ek III 1.1.9 ve 1.2.1, emniyet kontrol sisteminin kötü niyetli müdahaleye dayanıklılığını ve değişikliklerin kaydını ister. Ayrı bir Safety Zone ve C4/C5 kuralları bu maddenin **denetlenebilir kanıtıdır** (EP 05).

> **Tasarım tercihi:** En güçlü seçenek, STO sinyallerini Safety PLC'nin F-DQ çıkışlarından sürücülere **hardwired** götürmektir. Böylece C4 üzerinden geçen emniyet trafiği azalır ve sürücülerin emniyet parametre portu (DF02) devre dışı bırakılabilir. PROFIsafe ile sürücü emniyeti kullanılacaksa, sürücülerin **emniyet parametre arayüzü Z4'e ait bir conduit** gibi ele alınmalı ve ağdan yazmaya kapatılmalıdır.

---

## 3. Uzaktan Erişim — 6 Karar Matrisi

**Senaryo:** Makine tedarikçisi, besleme hızı ayarı ve bir freze ünitesinin arıza teşhisi için uzaktan PLC/IPC erişimi istiyor.

| # | Parametre | ❌ Reddedilen | ✅ Seçilen | Mühendislik gerekçesi | Uygulama | Kanıt (EP) |
|---|---|---|---|---|---|---|
| **1** | **Aracı** | Doğrudan (4G modem → PLC) | **Jump Server (Z2 · DMZ)** | Doğrudan bağlantı, internetle PLC arasında **sıfır kontrol noktası** demektir (EX01 bugün böyle). Jump Server tüm oturumları tek noktada sonlandırır, protokol kırılması sağlar (dış VPN → iç RDP/mühendislik) ve tedarikçi cihazının (HW14) ağa hiç dokunmamasını sağlar. Mühendislik yazılımı Jump Server'da kuruludur, dizüstüde değil. | 4G modül DMZ'ye taşınır; Jump Server'dan yalnızca IPC, HMI ve **normal PLC'ye** allow-list | 02, 05, 06 |
| **2** | **Tünel** | Açık (port yönlendirme, web 443 internete açık) | **VPN** (IPsec/WireGuard, sertifika tabanlı) → yalnızca Jump Server'a | Açık port, Bootcamp'teki "fırsatçı dış saldırgan" profilinin otomatik tarayıcılarına görünür. VPN, trafiği şifreler ve kimliği tünel kurulmadan önce doğrular. Tünel **Z3'e değil, yalnızca Jump Server'a** açılır (split-tunnel yok). | KC01/KC02 yeniden üretilir, parolalı ve süreli sertifika; eski PSK iptal | 06 |
| **3** | **Kimlik doğrulama** | Yalnızca parola | **MFA** (parola + TOTP/FIDO2) | Tedarikçi portal parolası 6 kişi arasında paylaşılıyor (AC11). Parola sızıntısı tek başına erişim vermemeli. MFA, çalınan VPN sertifikası (KC01) senaryosunu da kapatır: dizüstü çalınsa bile ikinci faktör yoktur. | VPN + Jump Server'da MFA; FIDO2 anahtarı kişiye zimmetli | 06, 07 |
| **4** | **Hesap tipi** | Paylaşılan (`service`, `admin`) | **Kişisel, adlandırılmış hesap** + en az yetki | Paylaşılan hesapla "**kim** yaptı?" sorusu cevapsız kalır. Bu, CRA olay incelemesini (Lab 6) ve Makine Tüzüğü 1.2.1'in müdahale kaydı şartını boşa düşürür. Kişisel hesap, ayrılan teknisyenin erişimini tek tıkla kapatmayı sağlar. Rol: `vendor-diag` (okuma) ve `vendor-eng` (normal PLC yazma, ayrı onay). | AC04, AC05, AC11 kaldırılır; tedarikçi için kişi başı hesap | 07 |
| **5** | **Kayıt** | Yok | **Tam oturum kaydı** (video + tuş vuruşu + komut/dosya transferi) + PLC değişiklik logu → SIEM | "Ne değişti?" sorusunun tek güvenilir cevabıdır. CRA 24 s erken uyarı için **farkına varma** anını ve olayın kapsamını kanıtlar. Değişmez (WORM) depolama, saldırganın log silmesini engeller. PLC tarafında program CRC karşılaştırması (SF11) oturum kaydıyla eşleştirilir. | Jump Server oturum kaydı; SIEM'e syslog/TLS; emniyetle ilgili müdahale kayıtları 5 yıl saklanır (Makine Tüzüğü Ek III 1.2.1), diğer oturum kayıtları en az 12 ay | 06, 13, 14 |
| **6** | **Zamanlama** | Sürekli açık | **Varsayılan kapalı + talep/onay + süre sınırlı** (ör. 2 saat, otomatik kapanış) | Sürekli açık bağlantı, saldırı penceresini 7/24'e çıkarır. Varsayılan kapalı modelde erişim yalnızca **iş emri numarası** ile talep edilir, fabrika OT sorumlusu onaylar, makine başında operatör bilgilendirilir ve süre dolunca tünel otomatik kapanır. Gece/vardiya dışı erişim ayrıca onay ister (Lab 6 "gece servis hesabı" senaryosuna karşı). | Jump Server'da zaman tabanlı erişim politikası; pano üzerinde **fiziksel "uzak erişim izni" anahtarı** | 06 |

### 3.1 Altı karara eklenen değişmez kural

> 🔒 **Safety PLC'ye ve sürücülerin emniyet parametrelerine uzaktan YAZMA asla yoktur.**
> Uzak oturum en fazla emniyet diyagnostiğini **okuyabilir** (C4 salt-okunur). Emniyet programı/parametre değişikliği yalnızca **C5 yolu** ile yapılır: sahada, anahtar şalter "PROGRAM" konumunda, F-parola, iki kişi (Safety sorumlusu + tedarikçi), değişiklik sonrası fonksiyon testi (EP 15).
> Bu kural sayesinde altı karardan biri başarısız olsa bile (ör. MFA atlatılsa) saldırganın ulaşabileceği en kötü sonuç **üretim duruşudur, yaralanma değil.**

### 3.2 Mevcut → Hedef özeti

| | Mevcut (savunmasız) | Hedef (güvenli) |
|---|---|---|
| Yol | İnternet → 4G modem → Z3 (PLC, IPC, sürücüler, Safety PLC aynı ağda) | İnternet → VPN → MFA → Jump Server (Z2) → allow-list → IPC/HMI/normal PLC |
| Kimlik | `service` / paylaşılan portal hesabı | Kişisel hesap + FIDO2 |
| İz | Yok | Video + komut kaydı + PLC CRC logu → SIEM (WORM) |
| Süre | 7/24 | İş emri başına ≤2 saat, onaylı |
| Safety | Uzaktan F-program indirilebilir | Uzaktan yalnızca okuma; yazma yalnızca yerel (C5) |

### 3.3 Evidence Pack durumu (Lab 2 sonrası)

| EP | Başlık | Durum | Not |
|---|---|---|---|
| 01 | Asset Inventory | **Taslak** | 27 varlık; sahada doğrulama ile "Var" |
| 02 | Network Architecture | **Taslak** | Hedef mimari; mevcut topoloji taraması (pasif) gerekli |
| 05 | Zone & Conduit | **Taslak** | Z0–Z4, C1–C8 |
| 06 | Remote Access Procedure | **Taslak** | 6 karar + değişmez kural; yazılı prosedüre dönüştürülecek |
| 07 | User/Role Matrix | **Taslak** | 14 hesap; hedef roller tanımlandı |
| 08 | Software/Firmware Inv. | **Taslak** | 13 kalem; 3 "bilinmiyor" → Lab 5 SBOM |
