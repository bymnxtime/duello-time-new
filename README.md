# Duello Time

Duello Time, kullanıcıların birbirlerine meydan okuyabildiği, bilgi, sosyal etkileşim, tanıma, rekabet ve eşleşme odaklı mobil uygulama platformudur.

## 🎮 Özellikler

### Oyun Modları
- **Beni Bil**: Kullanıcılar kendileriyle ilgili sorular oluşturur, karşı taraf ne kadar tanıdığını test eder
- **Beni Bul**: İpuçları ve profil detayları üzerinden doğru kişiyi bulma oyunu
- **Zirve Yarışı**: Puan, başarı ve seviye bazlı rekabet sistemi
- **Duello Ring**: 1v1 hızlı tempo bilgi savaşı
- **Duello Date**: Oyun tabanlı tanışma ve eşleşme modu

### Ana Özellikler
- ✅ Kullanıcı kaydı ve kimlik doğrulama
- ✅ Profil oluşturma ve özelleştirme
- ✅ Arkadaş davet sistemi
- ✅ Rastgele eşleşme
- ✅ Özel düello oluşturma
- ✅ Kullanıcı tarafından soru oluşturma
- ✅ Puan ve seviye sistemi
- ✅ Liderlik tablosu
- ✅ Başarı rozetleri
- ✅ Bildirim sistemi
- ✅ Admin paneli

## 🚀 Kurulum

### Gereksinimler
- Node.js v16 veya üzeri
- PostgreSQL 13 veya üzeri
- Redis (opsiyonel, canlı özellikler için)

### Backend Kurulumu
```bash
cd backend
npm install
cp .env.example .env
# .env dosyasını düzenleyin
npm run migrate
npm start
```

### Frontend Kurulumu
Frontend basit HTML/CSS/JS ile geliştirilmiştir ve doğrudan tarayıcıda çalışır.

```bash
cd frontend
# Herhangi bir web sunucusu ile çalıştırın
# Örnek: python -m http.server 8000
```

### Admin Panel Kurulumu
```bash
cd admin-panel
# Herhangi bir web sunucusu ile çalıştırın
```

## 📁 Proje Yapısı

```
duello-time/
├── frontend/           # Kullanıcı arayüzü
│   ├── css/           # Stil dosyaları
│   ├── js/            # JavaScript dosyaları
│   ├── images/        # Görseller
│   └── pages/         # HTML sayfaları
├── backend/           # API sunucusu
│   ├── src/
│   │   ├── routes/    # API rotaları
│   │   ├── models/    # Veritabanı modelleri
│   │   ├── controllers/ # İş mantığı
│   │   ├── middleware/  # Ara yazılımlar
│   │   └── utils/     # Yardımcı fonksiyonlar
│   └── config/        # Yapılandırma
├── admin-panel/       # Yönetim paneli
├── database/          # Veritabanı şemaları ve migration'lar
└── docs/              # Dokümantasyon

```

## 🎯 MVP Özellikleri

İlk versiyonda şunlar bulunmaktadır:
- Kullanıcı kaydı ve girişi
- Profil oluşturma
- Beni Bil modu
- Duello Ring modu
- Temel puan sistemi
- Liderlik tablosu
- Meydan okuma gönderme

## 🔐 Güvenlik

- Şifre hashleme (bcrypt)
- JWT token tabanlı kimlik doğrulama
- Rate limiting
- Input sanitization
- CORS koruması

## 📊 Veritabanı

PostgreSQL kullanılmaktadır. Şema detayları `database/schema.sql` dosyasında bulunabilir.

## 🛠️ Teknolojiler

### Frontend
- HTML5
- CSS3 (Responsive Design)
- Vanilla JavaScript
- LocalStorage (geçici veri saklama)

### Backend
- Node.js
- Express.js
- PostgreSQL
- JWT
- Bcrypt
- Socket.io (gerçek zamanlı özellikler)

## 📝 API Dokümantasyonu

API dokümantasyonu `docs/API.md` dosyasında bulunabilir.

## 🤝 Katkıda Bulunma

1. Bu repository'yi fork edin
2. Feature branch oluşturun (`git checkout -b feature/YeniOzellik`)
3. Değişikliklerinizi commit edin (`git commit -m 'Yeni özellik eklendi'`)
4. Branch'inizi push edin (`git push origin feature/YeniOzellik`)
5. Pull Request oluşturun

## 📄 Lisans

Bu proje MIT lisansı altındadır.

## 📧 İletişim

Sorularınız için: [email protected]

---

**Duello Time** - Meydan Okumaya Hazır mısın? 🎮
