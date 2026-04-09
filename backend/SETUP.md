# 🚀 Duello Time - Backend Kurulum Rehberi

Bu rehber Duello Time uygulamasının backend'ini Supabase ile nasıl kuracağınızı gösterir.

---

## 📋 Gereksinimler

- Supabase hesabı (ücretsiz)
- Twilio hesabı (SMS için - opsiyonel)

---

## Adım 1: Supabase Projesi Oluştur

### 1.1 Supabase'e Git
```
https://supabase.com
```

### 1.2 Hesap Aç
- "Start your project" tıkla
- GitHub ile giriş yap (veya email)

### 1.3 Yeni Proje Oluştur
- "New Project" tıkla
- **Name:** duello-time
- **Database Password:** Güçlü bir şifre (kaydet!)
- **Region:** Frankfurt (Türkiye'ye en yakın)
- **Pricing Plan:** Free
- "Create new project" tıkla

⏳ **2-3 dakika bekle** (proje hazırlanıyor)

---

## Adım 2: Database Şemasını Yükle

### 2.1 SQL Editor'ü Aç
- Sol menüden **"SQL Editor"** tıkla
- **"New query"** tıkla

### 2.2 Şemayı Kopyala
```
C:\Users\zeynep\duello-time\backend\database\schema.sql
```
Bu dosyayı aç, tüm içeriği kopyala

### 2.3 SQL'i Çalıştır
- SQL Editor'e yapıştır
- **"Run"** veya Ctrl+Enter
- ✅ "Success" görmelisin

---

## Adım 3: API Keys'leri Al

### 3.1 Project Settings'e Git
- Sol altta **⚙️ Project Settings** tıkla
- **API** sekmesine tıkla

### 3.2 Bilgileri Kopyala
```
Project URL: https://XXXXXXXX.supabase.co
anon public key: eyJhbGci...
```

### 3.3 Frontend'e Ekle
Dosya: `frontend/js/supabase-client.js`

Şu satırları güncelle:
```javascript
const SUPABASE_URL = 'https://XXXXXXXX.supabase.co'; // Project URL'ini buraya
const SUPABASE_ANON_KEY = 'eyJhbGci...'; // anon public key'i buraya
```

---

## Adım 4: Supabase Client Kütüphanesini Ekle

### 4.1 HTML Dosyalarını Güncelle

**ÖNEMLI:** Her HTML dosyasına (home.html, play-ben-bilirim.html, vb.) şunu ekle:

`<head>` tag'inin içine ekle:
```html
<!-- Supabase Client -->
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="js/supabase-client.js"></script>
```

Örnek:
```html
<head>
    <meta charset="UTF-8">
    <title>Duello Time</title>
    <link rel="stylesheet" href="css/mobile.css">
    
    <!-- Supabase Client -->
    <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
    <script src="js/supabase-client.js"></script>
</head>
```

---

## Adım 5: Authentication (Kullanıcı Girişi) Ayarla

### 5.1 Auth Settings
- Project Settings → **Authentication**
- **Site URL:** `https://project-29meh.vercel.app`
- **Redirect URLs:** `https://project-29meh.vercel.app/**`
- Save

### 5.2 Email Provider
- Authentication → **Providers**
- **Email** açık olmalı
- **Confirm email:** Kapalı yapabilirsin (daha hızlı test için)

---

## Adım 6: Test Et!

### 6.1 Test Kullanıcısı Oluştur

Tarayıcı console'unda (F12):
```javascript
// Test kullanıcısı kaydı
await duelloBackend.signUp('test@duellotime.com', 'test123', 'TestUser');

// Giriş yap
await duelloBackend.signIn('test@duellotime.com', 'test123');

// Kullanıcıyı kontrol et
const user = await duelloBackend.getCurrentUser();
console.log(user);
```

### 6.2 Test Oyunu Oluştur
```javascript
// Oyun oluştur
const game = await duelloBackend.createGame('ben-bilirim', user.id, {
    creatorName: 'TestUser'
});
console.log('Game created:', game);

// Oyunu al
const gameData = await duelloBackend.getGame(game.id);
console.log('Game data:', gameData);
```

---

## Adım 7: SMS Servisi (Beni Bul için - Opsiyonel)

### 7.1 Twilio Hesabı
```
https://www.twilio.com/try-twilio
```

### 7.2 Credentials
- Account SID
- Auth Token
- Phone Number

### 7.3 Supabase Edge Function
```sql
-- Supabase Dashboard → Edge Functions
-- SMS gönderme fonksiyonu eklenecek
```

---

## ✅ Tamamlandı!

Artık backend hazır! Şimdi frontend'i backend'e bağlamak için kodları güncellemelisin.

---

## 🔧 Sonraki Adımlar

1. ✅ Supabase kuruldu
2. ✅ Database şeması yüklendi
3. ✅ API keys eklendi
4. ⏭️ Frontend'i güncelle (LocalStorage → Supabase)
5. ⏭️ Realtime ekle
6. ⏭️ Vercel'e yeniden deploy et

---

## 📊 Database Yapısı

```
users          → Kullanıcılar
games          → Oyunlar
players        → Oyun katılımcıları
questions      → Sorular
turns          → Sıralar
clues          → İpuçları (Beni Bul)
attempts       → Tahminler (Beni Bul)
leaderboard    → Liderlik tablosu
```

---

## 🆘 Sorun mu var?

### Supabase Dashboard'a git:
```
https://supabase.com/dashboard
```

### Table Editor → Tables
- users, games, players, vb. tablolar görünmeli

### API → Logs
- Hataları buradan izle

---

## 💡 İpuçları

- **RLS (Row Level Security):** Otomatik açık, güvenlik sağlar
- **Realtime:** Oyun güncellemeleri canlı yayın
- **Ücretsiz Limit:** 500MB database, 50K aktif kullanıcı
- **Backup:** Otomatik günlük yedekleme

---

## 🎯 Hazır mısın?

Supabase'i kurduktan sonra, frontend kodlarını güncelleyeceğiz!

**SETUP.md dosyasını tamamladıktan sonra bana haber ver!**
