# Supabase Edge Functions - Deployment

## 🔒 API Güvenliği

AI API key'i artık güvenli bir şekilde backend'de saklanıyor.

## 📦 Kurulum

### 1. Supabase CLI Yükle

```bash
npm install -g supabase
```

### 2. Supabase'e Login

```bash
supabase login
```

### 3. Proje Link Et

```bash
cd duello-time
supabase link --project-ref edasmobbaxtvgsefuisk
```

### 4. API Key'i Secret Olarak Ekle

```bash
supabase secrets set GEMINI_API_KEY=YOUR_GEMINI_API_KEY
```

**API Key'inizi buradan alın:** https://makersuite.google.com/app/apikey

### 5. Edge Function Deploy Et

```bash
supabase functions deploy generate-question
```

### 6. Frontend'i Güncelle

Deploy edildikten sonra Edge Function URL'ini `frontend/js/ai-engine.js` dosyasına ekleyin:

```javascript
this.edgeFunctionUrl = 'https://edasmobbaxtvgsefuisk.supabase.co/functions/v1/generate-question';
```

## 🧪 Test

Edge Function'ı test edin:

```bash
curl -X POST https://edasmobbaxtvgsefuisk.supabase.co/functions/v1/generate-question \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_SUPABASE_ANON_KEY" \
  -d '{"category":"Tarih"}'
```

## ⚠️ GEÇİCİ ÇÖZÜM (Geliştirme İçin)

Edge Function deploy edilene kadar geçici olarak direkt API kullanabilirsiniz:

**frontend/js/ai-engine.js** içinde:

```javascript
this.directApiKey = 'YOUR_GEMINI_API_KEY'; // Sadece geliştirme için!
```

**UYARI:** Bu güvenli değildir! Sadece local geliştirme için kullanın. Production'a deploy etmeden önce Edge Function'ı mutlaka deploy edin.

## 📚 Daha Fazla Bilgi

- [Supabase Edge Functions Docs](https://supabase.com/docs/guides/functions)
- [Gemini API Docs](https://ai.google.dev/docs)
