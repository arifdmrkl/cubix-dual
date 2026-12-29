# Cubix Dual — App Store Connect Hazırlık Paketi

## 1. Temel Kimlik Bilgileri
- **Uygulama Adı (App Name):** `Cubix Dual`
- **Alt Başlık (Subtitle — TR, max 30 kar.):** `8x8 Strateji & Arkadaş Yarışı`
- **Alt Başlık (Subtitle — EN, max 30 kar.):** `8x8 Combo Puzzle & Seed Race`
- **Bundle ID:** `com.arifdmrkl.cubixdual`
- **Kategori:** Oyunlar → Bulmaca (Primary) / Strateji (Secondary)
- **Yaş Derecelendirmesi:** `4+` (Reklam yok, satın alma yok, küfür filtresi ve gizleme aktif)
- **Fiyat:** Ücretsiz (Uygulama içi satın alma yok)

## 2. Görsel Varlıklar (Hazır Dosyalar)
- **App Store İkonu (`1024×1024` RGB, şeffaflıksız):** `resources/icon-1024.png`
- **Açılış Ekranı (`2732×2732` RGB):** `resources/splash-2732.png`
- **iOS Privacy Manifest:** `ios-templates/PrivacyInfo.xcprivacy`

## 3. Ekran Görüntüsü Çekim Listesi (iPhone 6.9" — `1320×2868` veya `1290×2796` Dikey)
1. **Ana Menü & 4 Blok Stili:** Kristal, Tuş, Neon ve Ahşap stillerini gösteren şık açılış ekranı.
2. **Klasik Mod — Kombo & Renk Dönüşümü:** Yüksek kombo anında (x3 Alev veya x4 Aurora) renk değiştiren tahta ve patlama efekti.
3. **Macera Modu:** Kristal toplama (`◆`) hedefli dolu tahta bölümü.
4. **Kombo x4 Jokeri:** 3 seçenekli Parça Değiştirme penceresi açıkken.
5. **Arkadaşlar (Seed) Modu:** Oda kodu ve `● Canlı Firebase` liderlik tablosu görünümü.

## 4. App Store Açıklama Metni (Türkçe)
> **Cubix Dual**, 8×8 tahtada strateji, kombo zincirleri ve arkadaşlarla adil rekabeti bir araya getiren modern bir blok bulmaca oyunudur.
>
> • **Klasik Mod:** Boş 8×8 tahtada kendi rekorunu kır, çevrimdışı dilediğin yerde oyna.
> • **Macera Modu:** Önceden tasarlanmış dolu bölümlerde kristalleri topla ve giderek artan zorluğu aş.
> • **Arkadaşlar (Seed) Modu:** Tek tıkla oda kodu oluştur ve arkadaşına gönder! Aynı kodu giren herkes birebir aynı bölümler ve blok sırasıyla yarışır; hile korumalı canlı liderlik tablosunda zirveye çık.
> • **Kombo x4 Jokeri:** Üst üste 4 kombo yaparak Parça Değiştirme Jokeri kazan, sıkıştığın anda 3 yeni seçenekten birini seçerek oyunu çevir.
> • **4 Benzersiz Blok Stili & Dinamik Ses:** Kristal, Tuş, Neon ve Ahşap stillerinden istediğini seç; kombon yükseldikçe hem renk atmosferi hem de ses efektleri seninle birlikte canlansın!
>
> Reklamsız, kesintisiz ve tamamen ücretsiz.

## 5. Anahtar Kelimeler (Keywords — max 100 karakter, rakip marka yok!)
- **TR:** `blok,bulmaca,8x8,kombo,strateji,zeka,arkadaş,yarış,çevrimdışı,küp,kristal,joker`
- **EN:** `cube,puzzle,8x8,combo,strategy,brain,offline,friends,seed,leaderboard,crystal,grid`

## 6. App Privacy (Gizlilik Etiketleri) & İnceleme Notları
- **Privacy Policy URL:** `docs/privacy-policy.html` dosyasını GitHub Pages'te yayınlayıp HTTPS linkini gir.
- **Data Used to Track You:** Hiçbiri (**Tracking = Hayır**, ATT izni gerekmez).
- **Data Not Linked to You:** `Other User Content` (isteğe bağlı liderlik tablosu takma adı ve skor) → Amaç: `App Functionality`.
- **App Review Notes:**
  > Classic and Adventure modes work 100% offline with zero ads or in-app purchases. To test the optional online Friends (Seed) leaderboard mode, tap "Arkadaşlar", enter any nickname and seed code `TEST-2026`, and place blocks to sync a verified score.
