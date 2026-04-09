# Duello Time - Kurulum Kılavuzu

## 📋 Gereksinimler

### Sistem Gereksinimleri
- **Node.js**: v16 veya üzeri
- **PostgreSQL**: v13 veya üzeri
- **Redis**: v6 veya üzeri (opsiyonel, performans için önerilir)
- **npm** veya **yarn**: Paket yöneticisi

### Önerilen Donanım
- **CPU**: 2+ çekirdek
- **RAM**: 4GB minimum, 8GB önerilir
- **Disk**: 10GB boş alan

---

## 🚀 Hızlı Başlangıç

### 1. Projeyi İndir
```bash
git clone https://github.com/your-username/duello-time.git
cd duello-time
```

### 2. Veritabanını Kur

#### PostgreSQL Kurulumu
```bash
# Windows (Chocolatey ile)
choco install postgresql

# macOS (Homebrew ile)
brew install postgresql

# Linux (Ubuntu/Debian)
sudo apt-get install postgresql
```

#### Veritabanını Oluştur
```bash
# PostgreSQL'e bağlan
psql -U postgres

# Veritabanı oluştur
CREATE DATABASE duello_time;

# Kullanıcı oluştur (opsiyonel)
CREATE USER duello_user WITH PASSWORD 'güçlü_şifre';
GRANT ALL PRIVILEGES ON DATABASE duello_time TO duello_user;

# Çıkış
\q
```

#### Veritabanı Şemasını Yükle
```bash
psql -U postgres -d duello_time -f database/schema.sql
```

### 3. Backend Kurulumu

```bash
cd backend

# Bağımlılıkları yükle
npm install

# .env dosyasını oluştur
cp .env.example .env

# .env dosyasını düzenle (aşağıdaki örnekteki gibi)
```

#### .env Dosyası Yapılandırması
```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=duello_time
DB_USER=postgres
DB_PASSWORD=your_password

# JWT Configuration
JWT_SECRET=super_secret_key_change_this
JWT_EXPIRE=7d

# Redis Configuration (Opsiyonel)
REDIS_HOST=localhost
REDIS_PORT=6379

# AI Configuration (Opsiyonel)
# Gerçek uygulamada OpenAI API Key ekleyin
OPENAI_API_KEY=your_openai_api_key
# veya Claude API
ANTHROPIC_API_KEY=your_anthropic_api_key

# Frontend URL
FRONTEND_URL=http://localhost:8000

# Admin URL
ADMIN_URL=http://localhost:8001
```

### 4. Backend'i Başlat

```bash
# Development mode
npm run dev

# Production mode
npm start
```

✅ Backend başarılı şekilde `http://localhost:3000` adresinde çalışıyor olmalı.

### 5. Frontend Kurulumu

Frontend basit HTML/CSS/JS kullandığı için ekstra kurulum gerektirmez. Herhangi bir web sunucusu ile çalıştırabilirsiniz:

#### Yöntem 1: Python HTTP Server (En Kolay)
```bash
cd frontend
python -m http.server 8000
```

#### Yöntem 2: Node.js HTTP Server
```bash
npm install -g http-server
cd frontend
http-server -p 8000
```

#### Yöntem 3: VS Code Live Server
- VS Code'da Live Server eklentisini yükleyin
- `frontend/index.html` dosyasına sağ tıklayıp "Open with Live Server" seçin

✅ Frontend `http://localhost:8000` adresinde erişilebilir olmalı.

### 6. Admin Panel Kurulumu

```bash
cd admin-panel
python -m http.server 8001
```

✅ Admin Panel `http://localhost:8001` adresinde erişilebilir olmalı.

---

## 🤖 AI Entegrasyonu

Duello Time'ın en önemli özelliği **yapay zeka desteğidir**. Tüm soru üretimi, analiz ve moderasyon işlemleri AI tarafından yapılır.

### AI API Seçenekleri

#### 1. OpenAI (GPT-4)
```bash
# .env dosyasına ekleyin
OPENAI_API_KEY=sk-...
AI_PROVIDER=openai
AI_MODEL=gpt-4
```

#### 2. Anthropic (Claude)
```bash
# .env dosyasına ekleyin
ANTHROPIC_API_KEY=sk-ant-...
AI_PROVIDER=anthropic
AI_MODEL=claude-3-opus-20240229
```

#### 3. Azure OpenAI
```bash
# .env dosyasına ekleyin
AZURE_OPENAI_KEY=...
AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com/
AI_PROVIDER=azure
```

### AI Servisini Aktifleştirme

`backend/src/utils/aiService.js` dosyasında:

```javascript
// Gerçek AI API'yi kullanmak için
const { OpenAI } = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

async function generateQuestion(userProfile, options) {
  const response = await openai.chat.completions.create({
    model: 'gpt-4',
    messages: [
      {
        role: 'system',
        content: 'Sen Duello Time için soru üreten bir AI asistanısın.'
      },
      {
        role: 'user',
        content: `Kullanıcı profili: ${JSON.stringify(userProfile)}
                  Seçenekler: ${JSON.stringify(options)}
                  Bu bilgilere göre bir trivia sorusu üret.`
      }
    ]
  });

  return JSON.parse(response.choices[0].message.content);
}
```

---

## 📊 Veritabanı Seed (Demo Veriler)

Demo verilerle test etmek için:

```bash
cd backend
npm run seed
```

Bu komut şunları ekler:
- 100 demo kullanıcı
- 1000 soru (AI tarafından üretilmiş)
- 500 düello geçmişi
- Liderlik tablosu verileri

---

## 🔧 Yapılandırma

### Port Değiştirme

#### Backend
```env
# .env dosyasında
PORT=3001
```

#### Frontend & Admin
```bash
# Python HTTP Server
python -m http.server 8080

# Node HTTP Server
http-server -p 8080
```

### Veritabanı Bağlantısı

```env
# Uzak veritabanı için
DB_HOST=your-db-host.com
DB_PORT=5432
DB_NAME=duello_time
DB_USER=your_user
DB_PASSWORD=your_password
DB_SSL=true
```

### Redis Kurulumu (Opsiyonel)

Redis, canlı özellikler ve performans için önerilir:

```bash
# Windows
choco install redis

# macOS
brew install redis
brew services start redis

# Linux
sudo apt-get install redis-server
sudo systemctl start redis
```

---

## 🧪 Test Etme

### Backend Testleri
```bash
cd backend
npm test
```

### API Testi
```bash
# Health check
curl http://localhost:3000/api/health

# AI Status
curl http://localhost:3000/api/ai/status
```

---

## 🐛 Sorun Giderme

### Backend başlamıyor
```bash
# Port kullanımda mı kontrol et
netstat -ano | findstr :3000  # Windows
lsof -i :3000  # macOS/Linux

# Veritabanı bağlantısını test et
psql -U postgres -d duello_time
```

### Frontend API'ye erişemiyor
- CORS ayarlarını kontrol edin
- `backend/src/server.js` dosyasında:
```javascript
app.use(cors({
  origin: ['http://localhost:8000', 'http://localhost:8001']
}));
```

### AI sorular üretilmiyor
- API key'inizi kontrol edin
- Rate limit'e takılmış olabilirsiniz
- `backend/src/utils/aiService.js` dosyasındaki logları kontrol edin

### Veritabanı bağlantı hatası
```bash
# PostgreSQL çalışıyor mu?
# Windows
pg_ctl status

# Linux/macOS
pg_isready
```

---

## 📱 Mobil Uygulama (Gelecek Özellik)

Şu anki versiyon web tabanlıdır. Mobil uygulama için:
- React Native veya Flutter kullanılabilir
- Aynı backend API'yi kullanır
- Progressive Web App (PWA) olarak da dağıtılabilir

---

## 🚀 Production Deployment

### Backend (Node.js)

#### Heroku
```bash
# Heroku CLI ile
heroku create duello-time-api
heroku addons:create heroku-postgresql:hobby-dev
git push heroku main
```

#### AWS EC2
```bash
# PM2 ile
npm install -g pm2
pm2 start src/server.js --name duello-api
pm2 save
pm2 startup
```

### Frontend

#### Netlify / Vercel
- GitHub repo'yu bağlayın
- Build command: Yok (static site)
- Publish directory: `frontend`

#### Nginx
```nginx
server {
    listen 80;
    server_name duellotime.com;
    
    location / {
        root /var/www/duello-time/frontend;
        try_files $uri $uri/ /index.html;
    }
    
    location /api {
        proxy_pass http://localhost:3000;
    }
}
```

### Veritabanı

#### Managed Services
- **AWS RDS**: PostgreSQL managed
- **Heroku Postgres**: Kolay kurulum
- **DigitalOcean Managed Database**: Uygun fiyatlı

---

## 🔒 Güvenlik

### Production için Önemli
1. ✅ `JWT_SECRET` güçlü bir key ile değiştirin
2. ✅ `NODE_ENV=production` ayarlayın
3. ✅ HTTPS kullanın
4. ✅ Rate limiting aktif edin
5. ✅ Veritabanı şifrelerini güçlü tutun
6. ✅ CORS ayarlarını production domain'e göre yapın
7. ✅ API key'leri environment variable'larda saklayın

---

## 📞 Destek

Sorunlarınız için:
- GitHub Issues: https://github.com/your-username/duello-time/issues
- Email: [email protected]
- Dokümantasyon: `/docs` klasörü

---

## ✨ Başarıyla Kuruldu!

Artık Duello Time uygulamanız çalışıyor! 🎮

- **Frontend**: http://localhost:8000
- **Backend API**: http://localhost:3000
- **Admin Panel**: http://localhost:8001
- **API Docs**: http://localhost:3000/api

İyi düellolar! ⚔️
