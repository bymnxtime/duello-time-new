# Duello Time API Dokümantasyonu

## Base URL
```
http://localhost:3000/api
```

## İçindekiler
1. [Kimlik Doğrulama](#kimlik-doğrulama)
2. [Kullanıcı İşlemleri](#kullanıcı-işlemleri)
3. [Düello İşlemleri](#düello-işlemleri)
4. [Soru İşlemleri](#soru-işlemleri)
5. [Liderlik Tablosu](#liderlik-tablosu)
6. [AI Özellikleri](#ai-özellikleri)

---

## Kimlik Doğrulama

### Kayıt Ol
```http
POST /api/auth/register
```

**Request Body:**
```json
{
  "username": "kullanici_adi",
  "email": "email@example.com",
  "password": "güçlü_şifre",
  "full_name": "Ad Soyad"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Kayıt başarılı",
  "data": {
    "user": {...},
    "token": "jwt_token"
  }
}
```

### Giriş Yap
```http
POST /api/auth/login
```

**Request Body:**
```json
{
  "identifier": "kullanici_adi veya email",
  "password": "şifre"
}
```

---

## AI Özellikleri

### 🤖 AI ile Soru Üret
```http
POST /api/ai/generate-question
```

**Request Body:**
```json
{
  "userProfile": {
    "level": 12,
    "interests": ["Spor", "Müzik"]
  },
  "options": {
    "category": "Spor",
    "difficulty": "medium"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "ai_generated_id",
    "text": "2018 FIFA Dünya Kupası'nı hangi ülke kazandı?",
    "options": ["Brezilya", "Almanya", "Fransa", "Arjantin"],
    "correctIndex": 2,
    "category": "Spor",
    "difficulty": "medium",
    "aiGenerated": true,
    "generatedAt": "2024-01-15T10:30:00Z"
  }
}
```

### 🤖 Düello için AI Sorular
```http
POST /api/ai/generate-duel-questions
```

**Request Body:**
```json
{
  "player1": {
    "id": 1,
    "level": 12,
    "interests": ["Spor", "Müzik"]
  },
  "player2": {
    "id": 2,
    "level": 10,
    "interests": ["Sinema", "Spor"]
  },
  "count": 10,
  "difficulty": "medium"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "questions": [...],
    "count": 10,
    "aiGenerated": true
  }
}
```

### 🤖 Kişisel Soru Önerileri
```http
POST /api/ai/suggest-personal-questions
```

**Request Body:**
```json
{
  "user": {
    "id": 1,
    "interests": ["Spor", "Müzik"]
  },
  "count": 10
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "suggestions": [
      {
        "id": "suggestion_1",
        "questionText": "En sevdiğin renk nedir?",
        "suggestedOptions": ["Mavi", "Kırmızı", "Yeşil", "Sarı"],
        "aiGenerated": true,
        "relevance": 0.92,
        "reason": "Bu soru seni tanımak isteyenler için harika!"
      }
    ],
    "count": 10
  }
}
```

### 🤖 Şık Önerileri Al
```http
POST /api/ai/generate-options
```

**Request Body:**
```json
{
  "questionText": "Türkiye'nin başkenti neresidir?",
  "optionCount": 4
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "options": [
      {"text": "Ankara", "isPlausible": true, "aiGenerated": true},
      {"text": "İstanbul", "isPlausible": true, "aiGenerated": true},
      {"text": "İzmir", "isPlausible": true, "aiGenerated": true},
      {"text": "Bursa", "isPlausible": true, "aiGenerated": true}
    ],
    "aiGenerated": true
  }
}
```

### 🤖 Performans Analizi
```http
POST /api/ai/analyze-performance
```

**Request Body:**
```json
{
  "player": {
    "id": 1,
    "level": 12
  },
  "recentDuels": [...]
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "overallPerformance": 75.5,
    "strengths": ["Spor", "Müzik"],
    "weaknesses": ["Tarih"],
    "recommendations": [
      "Tarih kategorisinde pratik yap",
      "Spor kategorisinde uzmanlaş"
    ],
    "aiInsights": [
      "Son 10 düelloda performansın %15 arttı!",
      "Spor kategorisinde çok başarılısın."
    ]
  }
}
```

### 🤖 İçerik Moderasyonu
```http
POST /api/ai/moderate-content
```

**Request Body:**
```json
{
  "content": "Kontrol edilecek içerik"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "isApproved": true,
    "confidence": 0.95,
    "reasons": [],
    "suggestions": [],
    "aiProcessed": true
  }
}
```

### 🤖 Adaptif Zorluk
```http
POST /api/ai/adapt-difficulty
```

**Request Body:**
```json
{
  "player": {
    "id": 1,
    "level": 12
  },
  "recentPerformance": [...]
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "recommendedDifficulty": "hard",
    "aiProcessed": true
  }
}
```

### 🤖 AI Servis Durumu
```http
GET /api/ai/status
```

**Response:**
```json
{
  "success": true,
  "data": {
    "status": "active",
    "aiEnabled": true,
    "features": [
      "Otomatik soru üretimi",
      "Kişiselleştirilmiş içerik",
      "Performans analizi",
      "Adaptif zorluk",
      "İçerik moderasyonu",
      "Akıllı eşleştirme"
    ],
    "version": "1.0.0"
  }
}
```

---

## Düello İşlemleri

### Düello Oluştur (AI destekli)
```http
POST /api/duels/create
```

**Request Body:**
```json
{
  "challenger_id": 1,
  "opponent_id": 2,
  "mode": "duello_ring",
  "use_ai_questions": true
}
```

**Response:**
```json
{
  "success": true,
  "message": "Düello oluşturuldu",
  "data": {
    "duel_id": 123,
    "questions": [...],
    "ai_generated": true
  }
}
```

### Düello Tamamla (AI analizi ile)
```http
POST /api/duels/:id/complete
```

**Request Body:**
```json
{
  "player_score": 8,
  "opponent_score": 5,
  "answers": [...]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Düello tamamlandı",
  "data": {
    "winner": "player",
    "xp_earned": 120,
    "ai_analysis": {
      "overallPerformance": 80,
      "strengths": ["Spor"],
      "weaknesses": ["Tarih"],
      "recommendations": [...]
    }
  }
}
```

---

## Soru İşlemleri

### Kişisel Sorular Al (AI önerileri)
```http
GET /api/questions/personal/:user_id
```

**Response:**
```json
{
  "success": true,
  "data": {
    "suggestions": [...],
    "ai_generated": true
  }
}
```

### Soru Oluştur (AI şık önerileri ile)
```http
POST /api/questions
```

**Request Body:**
```json
{
  "question_text": "Soru metni",
  "options": [...],
  "category": "Genel Kültür",
  "use_ai": true
}
```

---

## Liderlik Tablosu

### Liderlik Tablosunu Getir
```http
GET /api/leaderboard?period=weekly&limit=50
```

**Response:**
```json
{
  "success": true,
  "data": {
    "period": "weekly",
    "leaderboard": [...]
  }
}
```

---

## Hata Kodları

| Kod | Açıklama |
|-----|----------|
| 200 | Başarılı |
| 201 | Oluşturuldu |
| 400 | Geçersiz istek |
| 401 | Yetkisiz |
| 403 | Yasak |
| 404 | Bulunamadı |
| 500 | Sunucu hatası |

---

## AI Özelliklerinin Kullanımı

### Temel Kullanım

1. **Soru Üretimi**: Her düello öncesi AI ile sorular üretin
2. **Şık Önerileri**: Kullanıcı soru oluştururken AI'dan şık önerileri alın
3. **Performans Analizi**: Her düello sonrası AI analizi yapın
4. **Adaptif Zorluk**: Kullanıcının performansına göre zorluk seviyesini ayarlayın
5. **Moderasyon**: Tüm kullanıcı içeriklerini AI ile kontrol edin

### Örnek Akış

```javascript
// 1. Düello oluştur ve AI'dan sorular al
const duel = await fetch('/api/duels/create', {
  method: 'POST',
  body: JSON.stringify({
    challenger_id: 1,
    opponent_id: 2,
    use_ai_questions: true
  })
});

// 2. Oyun bittikten sonra AI analizi al
const result = await fetch('/api/duels/123/complete', {
  method: 'POST',
  body: JSON.stringify({
    player_score: 8,
    opponent_score: 5,
    answers: [...]
  })
});

// 3. AI analizini kullanıcıya göster
console.log(result.data.ai_analysis);
```

---

## Rate Limiting

- Genel API: 100 istek/dakika
- AI endpoints: 50 istek/dakika
- Soru üretimi: 20 istek/dakika

---

## Notlar

- Tüm tarihler ISO 8601 formatındadır
- Token'lar 7 gün geçerlidir
- AI özellikleri tüm endpoint'lerde kullanılabilir
- Üretilen sorular otomatik olarak moderasyondan geçer

---

**Versiyon**: 1.0.0  
**Son Güncelleme**: 2024
