# 🛡️ Safety 4.0 ve Endüstriyel Siber Güvenlik Analizi
### Otomatik Kenar Bantlama Makinesi (Besleme Ünitesi dahil · AIMSAD kaynaklı)

Bu depo, **Yazılım Mühendisliği Güncel Konular** dersi kapsamında AIMSAD kaynaklı bir **otomatik kenar bantlama makinesi** için hazırlanan siber-fiziksel güvenlik projesini içerir. Proje, *Safety 4.0 Readiness Bootcamp* yöntemini yedi laboratuvar boyunca bu makineye uygular ve tek bir iddiayı kanıtlamaya çalışır:

> **Bir siber saldırı makineyi durdurabilir, ama operatörü yaralayamaz.**
> Emniyet fonksiyonları Safety PLC ve bağımsız sıcaklık sınırlayıcı (STB) üzerinde; IPC'den, uzak erişimden ve yapay zekâdan bağımsız tutulduğu sürece.

---

## 📁 Depo yapısı

| Klasör / dosya | İçerik |
| :--- | :--- |
| [`docs/Safety40_Proje_Raporu.md`](docs/Safety40_Proje_Raporu.md) | Yedi labı birleştiren proje raporu: özet, yöntem, varsayımlar, bulgular, SF1–SF10 PL hesapları, IEC 62443 SL-T/SL-C, mevzuat → kanıt eşlemesi, doğrulama planı, 90 günlük plan, kaynakça |
| [`labs/`](labs/) | Faz 1–7 ayrıntılı laboratuvar çalışmaları (Markdown) |
| [`simulator/`](simulator/) | **Safety 4.0 Dijital İkiz** · koyu temalı SCADA/HMI simülatörü: `index.html` + `css/style.css` + `js/app1–5.js` (sunucu veya kurulum gerekmez) |
| `Lab 1 … Lab 7 - Şişeleme ve PaketPro 3000.pdf` | Bootcamp'in çözümlü referans laboratuvar föyleri |
| `Otomatik Kenar Bantlama Makinesi - SWOT Analizi ve Proje Degerlendirmesi.pdf` | Makinenin SWOT analizi (proje girdisi) |
| `lab3 risk.pdf` | Lab 3 risk çalışması (proje girdisi) |

---

## 🧪 Laboratuvar çalışmaları

| Lab | Dosya | Konu | Ana çıktı |
| :--- | :--- | :--- | :--- |
| 1 | [Faz1 · Emniyet Mimarisi](labs/Faz1_Lab1_Emniyet_Mimarisi_Kenar_Bantlama.md) | ISO 12100, ISO 13849 | 11 emniyet fonksiyonlu Safety Function Map (SF1–SF11), 8 kritik soru, normal yol / emniyet yolu ayrımı |
| 2 | [Faz2 · Envanter ve Zone/Conduit](labs/Faz2_Lab2_Envanter_Zone_Conduit_Kenar_Bantlama.md) | IEC 62443-3-2 | 27 varlık, 14 hesap, 8 dış bağlantı; Z0–Z4 bölgeleri, C1–C8 geçişleri; uzak erişim 6 karar matrisi |
| 3 | [Faz3 · Tehdit ve Risk](labs/Faz3_Lab3_Tehdit_Risk_Register_Kenar_Bantlama.md) | Safety 4.0 L×S×E, STRIDE | 4 saldırgan profili × 5 adımlı zincir; S=3 öncelikli Risk Register |
| 4 | [Faz4 · Güvenli Erişim ve Olay Müdahalesi](labs/Faz4_Lab4_Guvenli_Erisim_Olay_Mudahale_Kenar_Bantlama.md) | IEC 62443, ISO 13849 bağımsızlık | Mevcut → hedef mimari, functional safety köprüsü (A1–A10), 7 adımlı IR planı |
| 5 | [Faz5 · SBOM ve CVE](labs/Faz5_Lab5_SBOM_CVE_Kenar_Bantlama.md) | CycloneDX, CVSS, VEX | 13 bileşenli SBOM, üç şartlı CVE etki testi ve karar |
| 6 | [Faz6 · CRA Olay Bildirimi](labs/Faz6_Lab6_CRA_Olay_Bildirim_Kenar_Bantlama.md) | AB CRA Madde 14 | 24 s / 72 s / yama + 14 gün bildirim zinciri, müşteri güvenlik bülteni |
| 7 | [Faz7 · YZ Fail-Safe ve Yönetişim](labs/Faz7_Lab7_YZ_FailSafe_Yonetisim_Kenar_Bantlama.md) | ISO 13849, ISO/IEC 42001 mantığı | 3 YZ arıza senaryosu, R1–R12 kuralları, Human Override, 15 başlıklı Evidence Pack, RACI |

Her Faz dosyası o labın ilk çıktısıdır; labların birleştirilmiş ve güncellenmiş hâli rapordadır.

---

## 🖥️ Dijital İkiz Simülatörü

`simulator/` klasörünü olduğu gibi indirip (veya depoyu klonlayıp) `simulator/index.html` dosyasını tarayıcıda açmanız yeterlidir; `css/` ve `js/` alt klasörleri `index.html` ile aynı yerde durmalıdır. Yedi sekme:

1. **Canlı Makine & Mimari** · hareketli makine, normal / emniyet yolu, Z0–Z4 topolojisi, 6 güvenlik anahtarı, ISO 13849 PL hesaplayıcı (SF1–SF10 özeti dahil)
2. **Saldırı & Fiziksel Etki** · 4 saldırgan profili, saldırı zinciri, canlı L×S×E skoru, MITRE ATT&CK for ICS zaman çizelgesi, risk ısı haritası
3. **SBOM & CVE** · 13 bileşenli SBOM, üç şartlı etki testi
4. **CRA Bildirim Kronometresi** · hızlandırılmış 24 s / 72 s / 14 g saati ve görev kartları
5. **YZ Fail-Safe Testi** · canlı kamera, hata enjeksiyonu, 12 kural, fiziksel butonlu Human Override
6. **Evidence Pack & RACI** · durumu değiştirilebilen 15 başlık, tek-A denetimli RACI, oturum raporu
7. **Mevcut vs Hedef** · aynı saldırının iki mimaride eş zamanlı karşılaştırması

Üst şeritteki **Sunum modu** 12 adımda tüm senaryoları açıklamalı olarak oynatır.

---

## 🛡️ Standartlar ve mevzuat

* **ISO 12100 & ISO 13849-1/-2** · risk değerlendirmesi, emniyetle ilgili kontrol sistemleri, PLr / PL doğrulaması
* **IEC 62443-3-2 / 3-3 / 4-2** · Zone & Conduit, FR1–FR7 bazında SL-T / SL-C
* **AB Makine Tüzüğü 2023/1230** · Ek III 1.1.9 (bozulmaya karşı koruma) ve 1.2.1 (kötü niyetli girişimlere dayanıklılık, 5 yıllık müdahale kaydı) · uygulama tarihi 20 Ocak 2027
* **AB Siber Dayanıklılık Yasası (CRA) 2024/2847** · Madde 14 bildirim yükümlülüğü 11 Eylül 2026'dan beri uygulanıyor; Ek I temel gereksinimleri 11 Aralık 2027
* **ISO 19085-17:2021 / EN ISO 18217:2015** · kenar bantlama makineleri C-tipi standardı (eski EN 1218-4'ün yerini almıştır)

---

## 📊 Temel bulgular

* **Emniyet mimarisi:** 11 emniyet fonksiyonu; SF1–SF10'un hepsi üretici veri sayfalarıyla hesaplanan PFHd değerleriyle gerekli PLr'yi karşılıyor.
* **Saldırı yüzeyi:** "3 varlık" sanılan sistemde 27 varlık; Safety PLC ayrı bölgeye (SL-3) alındı, uzaktan emniyet yazması hiçbir koşulda yok.
* **Risk:** Dört saldırgan profilinin dördü de mevcut mimaride fiziksel zararla bitiyor (en yüksek skor 27); hedef mimaride S=3 senaryoların artık riski 3'e iniyor.
* **Zafiyet yönetimi:** CVSS'i 9'un üzerindeki dört "kritik" alarmdan yalnızca biri gerçek eylem gerektiriyor.
* **Yönetişim:** Evidence Pack'te 7 başlık "Var", 8 başlık "Taslak". "Doğrulanmış" düzeyi bağımsız teyit gerektirdiği için masa başı çalışmada hiçbir başlık bu düzeyde değil.

## ⚠️ Sınırlamalar

Bu bir masa başı ve dijital ikiz çalışmasıdır. Bileşen değerleri bu makine sınıfı için seçilmiş bir referans sete dayanır; F-DI/F-DQ, STB ve bazı anahtarların değerleri varsayımdır. CRA senaryosundaki üretici, ürün ve zafiyet kurgusaldır. Gerçek makinede bileşen listesi, ISO 19085-17 karşılaştırması ve bağımsız tanıklı A1–A10 testleri gerekir (rapor Bölüm 3 ve 4.8).

---

👤 **Yazar:** Berçem Biçer · **Ders:** Yazılım Mühendisliği Güncel Konular · 2026
