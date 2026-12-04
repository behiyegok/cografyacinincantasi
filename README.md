# 🗺️ Coğrafyacının Çantası — Etkileşimli Harita & Materyal Atölyesi

Ders sunumları, çalışma yaprakları, sınav soruları ve dizgi süreçleri için özelleştirilebilir, vektörel ve yüksek çözünürlüklü coğrafya materyalleri üreten açık kaynaklı web uygulamasıdır.

🌐 **Canlı Site & Ana Sayfa:** [behiyegokbozkurt.github.io/cografyacinincantasi](https://behiyegokbozkurt.github.io/cografyacinincantasi/)

---

## 🚀 Aktif Araçlar

* **Ana Vitrin (`index.html`):** Tüm etkileşimli harita ve materyal araçlarına tek noktadan erişim sağlayan ana sayfa.
* **Dilsiz Türkiye Haritası Oluşturucu (`dilsizTurkiyeHaritasi.html`):**
  * 81 il seçimi, arama filtresi ve tek tıkla renklendirme.
  * 7 coğrafi bölge sınırı, aktif fay hatları (KAF, DAF, BAF), sıradağlar, akarsu-göl ağı, komşu ülkeler, çevre denizler ve 36°–42° K / 26°–45° D koordinat ağı katmanları.
* **Dilsiz Dünya Haritası Oluşturucu (`dilsizDunyaHaritasi.html`):**
  * Ülke boyama, küçük ada ülkeleri filtresi, tektonik levha sınırları, büyük sıradağ kuşakları, ana akarsular, okyanus etiketleri ve Ekvator–dönence koordinat ağı.

---

## ✨ Ortak Özellikler

* **Adobe Tarzı Renk Seçici:** RGB, HEX ve şeffaf (renksiz) dolgu seçenekleriyle harita zemini, sınırlar, katmanlar ve etiketler için tam renk kontrolü.
* **Metin & Şekil Ekleme:** Özelleştirilebilir punto ve renkte metin, Romen rakamı (I–V), harf/rakam ve geometrik işaretler (daire, üçgen, kare, beşgen, elips, yıldız) ekleyip harita üzerinde sürükleyebilme; çift tıklamayla hızlı silme.
* **Baskıya & Dizgiye Hazır Çıktı:**
  * **SVG (Vektör):** Adobe Illustrator ve InDesign gibi programlarda katmanlı düzenleme için temiz vektör çıktısı.
  * **PNG / JPEG:** Sınav kağıtları ve sunumlar için 20 cm genişlikte 600 DPI yüksek çözünürlüklü görsel çıktısı.

---

## 📁 Proje Klasör Yapısı

Yeni araçların hızlıca eklenebilmesi için ortak stil ve motorlar modüler olarak ayrılmıştır:

```text
cografyacinincantasi/
├── index.html                   # Ana sayfa ve araç vitrini
├── dilsizTurkiyeHaritasi.html   # Türkiye haritası modülü
├── dilsizDunyaHaritasi.html     # Dünya haritası modülü
├── README.md                    # Proje dokümantasyonu
└── assets/
    ├── css/
    │   └── map-base.css         # Ortak arayüz, renk seçici, anahtar ve rehber stilleri
    └── js/
        ├── color-picker.js      # RGB / HEX / Renksiz pencere motoru
        └── map-tools.js         # Zoom, sürükleme, şekil/metin ekleme, 600 DPI/SVG indirme ve sürüm rozeti