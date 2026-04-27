# 🤖 Bot Sistemi Kullanım Kılavuzu

## 📋 İçindekiler

1. [Bot Kullanıcıları Oluşturma](#1-bot-kullanıcıları-oluşturma)
2. [Bot Oyuncuyu Çalıştırma](#2-bot-oyuncuyu-çalıştırma)
3. [Test Düelloları Oluşturma](#3-test-düelloları-oluşturma)
4. [Otomatik Bot Eşleştirme (2 Saat Sonra)](#4-otomatik-bot-eşleştirme)
5. [Troubleshooting](#5-troubleshooting)

---

## 🚀 Hızlı Başlangıç

### Gereksinimler:
```bash
# .env dosyası oluşturun
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_KEY=your_service_key
GEMINI_API_KEY=your_gemini_key
```

### Tek Komut ile Hazırlık:
```bash
# 1. Botları oluştur
node scripts/create-bot-users.js

# 2. Test düelloları oluştur
node scripts/create-test-duels.js

# 3. Bot oyuncuyu başlat
node scripts/bot-player.js
```

---

## 1. Bot Kullanıcıları Oluşturma

### Script:
```bash
node scripts/create-bot-users.js
```

### Ne Yapar:
- 10 bot kullanıcı oluşturur
- Her biri Supabase Auth'a kayıt edilir
- `bot-users.json` dosyasına bilgileri kaydedilir

### Oluşturulan Botlar:
```
AI_Fatih       → ai_fatih@duellobot.ai
Bot_Mustafa    → bot_mustafa@duellobot.ai
YZ_Ayşe        → yz_ayşe@duellobot.ai
Robo_Mehmet    → robo_mehmet@duellobot.ai
AI_Zeynep      → ai_zeynep@duellobot.ai
Bot_Ahmet      → bot_ahmet@duellobot.ai
YZ_Elif        → yz_elif@duellobot.ai
Robo_Can       → robo_can@duellobot.ai
AI_Deniz       → ai_deniz@duellobot.ai
Bot_Ece        → bot_ece@duellobot.ai

Şifre (hepsi): BotPassword123!
```

### Çıktı:
```
🤖 10 Bot kullanıcı oluşturuluyor...

✅ AI_Fatih oluşturuldu (ai_fatih@duellobot.ai)
✅ Bot_Mustafa oluşturuldu (bot_mustafa@duellobot.ai)
...

✅ Toplam 10 bot kullanıcı oluşturuldu!
📝 Bot bilgileri bot-users.json dosyasına kaydedildi
```

---

## 2. Bot Oyuncuyu Çalıştırma

### Loop Modunda (Sürekli Çalışır):
```bash
node scripts/bot-player.js
```

### Tek Seferlik (Manuel Kontrol):
```bash
node scripts/bot-player.js --once
```

### Ne Yapar:
1. Her 10 saniyede bir botların sıralarını kontrol eder
2. Sıra gelmişse soruyu otomatik cevaplar
3. **Bot Stratejisi:**
   - %70 doğru cevap
   - %30 yanlış cevap
   - 3-8 saniye arası cevap süresi (gerçekçi)

### Örnek Çıktı:
```
🤖 Bot oyuncu başlatıldı!

Botlar her 10 saniyede bir sıralarını kontrol edecek...

⏰ Kontrol zamanı...
🎯 AI_Fatih: 1 sıra bulundu
  ✅ DOĞRU AI_Fatih: Soru 1 (5s) - Türkiye'nin başkenti...
  
🎯 Bot_Mustafa: 2 sıra bulundu
  ❌ YANLIŞ Bot_Mustafa: Soru 2 (7s) - En büyük okyanus...
  ✅ DOĞRU Bot_Mustafa: Soru 1 (4s) - Fatih Sultan Mehmet...
```

### Nasıl Durdurulur:
```
Ctrl + C
```

---

## 3. Test Düelloları Oluşturma

### Script:
```bash
node scripts/create-test-duels.js
```

### Ne Yapar:
- **3 bot vs bot** maçı oluşturur (botlar otomatik oynayacak)
- **2 boş challenge** oluşturur (sen test edebilirsin)

### Oluşturulan Düellolar:
```
📋 Challenge linkleri:
  ABC123 - Türk Tarihi (AI_Fatih vs Bot_Mustafa)
  DEF456 - Dünya Coğrafyası (YZ_Ayşe vs Robo_Mehmet)
  GHI789 - Matematik (AI_Zeynep vs Bot_Ahmet)
  JKL012 - Futbol (BOŞTA - katılabilirsin)
  MNO345 - Bilim ve Teknoloji (BOŞTA - katılabilirsin)
```

### Kullanım:
1. Boş challengelardan birine katıl: `https://duello-time.vercel.app/join-duel.html?code=JKL012`
2. Bot oyuncuyu başlat: `node scripts/bot-player.js`
3. Botlar otomatik cevap verecek, sen de oyna!

---

## 4. Otomatik Bot Eşleştirme

### ⚠️ ÖNEMLİ: Bu sistem şu anda PASIF!

Sistemi canlıya aldığında aktif etmek için:

### Manuel Çalıştırma (Test):
```bash
node scripts/auto-bot-matcher.js --once
```

### Cron Modunda (Her 30 Dakika):
```bash
node scripts/auto-bot-matcher.js
```

### Ne Yapar:
1. 2 saatten eski aktif challengeları bulur
2. Matchsiz olanları tespit eder
3. Random bir bot eşleştirir
4. Kullanıcıya bildirim gönderir

### Örnek Çıktı:
```
🔍 Yalnız challengelar aranıyor...

📊 3 yalnız challenge bulundu

🤖 Futbol Tarihi konusuna AI_Fatih eşleştiriliyor...
  ✅ AI_Fatih eşleştirildi! Match ID: xxx

🤖 Osmanlı Padişahları konusuna Bot_Mustafa eşleştiriliyor...
  ✅ Bot_Mustafa eşleştirildi! Match ID: yyy

📊 Sonuç:
  ✅ Eşleştirilen: 3
  ❌ Başarısız: 0
```

### Canlıya Alma (Sonra):

**Seçenek 1: PM2 ile (Önerilen)**
```bash
npm install -g pm2

# Bot oyuncu (sürekli çalışsın)
pm2 start scripts/bot-player.js --name "bot-player"

# Otomatik eşleştirme (her 30 dakika)
pm2 start scripts/auto-bot-matcher.js --name "auto-matcher"

# Durumu kontrol et
pm2 status

# Logları görüntüle
pm2 logs bot-player
pm2 logs auto-matcher
```

**Seçenek 2: Cron Job**
```bash
# crontab -e
*/30 * * * * cd /path/to/duello-time && node scripts/auto-bot-matcher.js --once
```

**Seçenek 3: Supabase Edge Function + Cron**
- Auto-bot-matcher'i Edge Function'a dönüştür
- Supabase Cron ile 30 dakikada bir tetikle

---

## 5. Troubleshooting

### Bot kullanıcıları oluşturulamıyor
```bash
# Supabase credentials kontrolü
echo $SUPABASE_URL
echo $SUPABASE_SERVICE_KEY

# Service key yetkisi var mı?
# Dashboard → Settings → API → service_role key
```

### Bot oyuncu sıra bulamıyor
```bash
# Database'de match var mı?
# bot-users.json dosyası var mı?

# Manuel kontrol:
node scripts/bot-player.js --once
```

### Test düelloları oluşturulamıyor
```bash
# Gemini API key kontrolü
echo $GEMINI_API_KEY

# Migration çalıştırıldı mı?
# migrate-complete-system.sql
```

### Botlar cevap vermiyor
```bash
# Bot oyuncu çalışıyor mu?
ps aux | grep bot-player

# Logları kontrol et
node scripts/bot-player.js --once
```

---

## 📊 Sistem Özeti

```
┌─────────────────────────┐
│  10 Bot Kullanıcı       │
│  (create-bot-users.js)  │
└───────────┬─────────────┘
            │
            ▼
┌─────────────────────────┐
│  Test Düelloları        │
│  (create-test-duels.js) │
│  - 3 bot vs bot         │
│  - 2 boş challenge      │
└───────────┬─────────────┘
            │
            ▼
┌─────────────────────────┐
│  Bot Oyuncu             │
│  (bot-player.js)        │
│  Her 10sn sıra kontrol  │
│  %70 doğru cevap        │
└───────────┬─────────────┘
            │
            ▼
┌─────────────────────────┐
│  Otomatik Eşleştirme    │ (ŞU ANDA PASIF)
│  (auto-bot-matcher.js)  │
│  2 saat sonra bot ekle  │
│  Her 30dk kontrol       │
└─────────────────────────┘
```

---

## 🎯 Test Senaryosu

1. **Botları oluştur:**
   ```bash
   node scripts/create-bot-users.js
   ```

2. **Test düelloları oluştur:**
   ```bash
   node scripts/create-test-duels.js
   ```

3. **Bot oyuncuyu başlat (ayrı terminal):**
   ```bash
   node scripts/bot-player.js
   ```

4. **Gerçek kullanıcıyla test et:**
   - Tarayıcıda: https://duello-time.vercel.app
   - Boş challengelardan birine katıl
   - Botla oyna!

5. **Sonuçları izle:**
   - Bildirimler: https://duello-time.vercel.app/notifications.html
   - Aktif maçlar: https://duello-time.vercel.app/duels.html

---

## 🚀 Production'a Alma

### Şu Anda:
- ✅ Bot kullanıcılar hazır
- ✅ Bot oyuncu scripti hazır
- ✅ Test için kullanılabilir
- ⏸️ Otomatik eşleştirme KAPALI

### Canlıya Aldığında:
1. PM2 ile bot-player'ı başlat
2. PM2 ile auto-matcher'ı başlat (veya cron job kur)
3. İzle ve logla

---

**🎉 SİSTEM HAZIR!**

Test etmek için yukarıdaki adımları takip et.
