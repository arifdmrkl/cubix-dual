# Cubix Dual (iOS & Web)

**Cubix Dual** (`com.arifdmrkl.cubixdual`) — 8×8 tahtada strateji, dinamik kombo temaları, 4 farklı blok stili (Kristal, Tuş, Neon, Ahşap), Kombo x4 Parça Değiştirme Jokeri, TR/EN dil desteği ve arkadaşlarla deterministik **Seed Yarışı** sunan modern bulmaca oyunu.

---

## Özellikler
* **Klasik Mod:** Boş 8×8 tahtada çevrimdışı rekor yarışı.
* **Macera Modu:** Önceden tasarlanmış dolu bölümlerde kristal toplama ve skor hedefleri (sonsuza kadar artan zorluk).
* **Arkadaşlar (Seed) Modu:** Aynı oda/seed koduyla birebir aynı bölümler ve blok sırası, kalıcı bölüm kaydı (checkpoint), lider sıfırlama yetkisi, anti-cheat doğrulamalı **Firebase Firestore** canlı liderlik tablosu.
* **Kombo x4 Jokeri:** 4'lü kombo serisinde açılan 3 seçenekli parça değiştirme jokeri.
* **4 Blok Stili + Dinamik Ses & Renk:** Kristal, Tuş, Neon ve Ahşap stilleri; her stile özel net Web Audio ses motoru ve komboyla dönüşen renk atmosferi.
* **Türkçe & İngilizce (TR / EN):** Cihaz dilini otomatik algılar, tek dokunuşla değişir.

---

## Hemen Oynama
* **Windows:** `www/index.html` dosyasını tarayıcıda aç.
* **iPhone (Yerel Wi-Fi / PWA):** `iphone-oyna.bat` dosyasını çalıştır, çıkan `http://<IP>:8080` adresini iPhone Safari'de aç → **Paylaş → Ana Ekrana Ekle**.

## iOS / App Store Derleme (Mac Gerekmez)
* **TestFlight & App Store (İmzalı):** [codemagic.yaml](./codemagic.yaml) dosyasını Codemagic'te App Store Connect entegrasyonu (`CloudBuild`) ile çalıştır.
* **Sideloadly / AltStore (İmzasız `.ipa`):** GitHub Actions → **Build Cubix Dual iOS (Capacitor)** iş akışı otomatik `.ipa` üretir.
* **App Store Hazırlık & Gizlilik:** [docs/app-store-listing.md](./docs/app-store-listing.md) ve [docs/privacy-policy.html](./docs/privacy-policy.html).
