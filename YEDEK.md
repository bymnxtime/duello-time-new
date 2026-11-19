# YEDEK — duello-time
> 19 Kasım 2026'da oluşturuldu. Sır ve değer yazılmaz; sadece adlar.

## Nerede
- Bu bilgisayarda: `C:/Users/zeynep/duello-time` (OneDrive DIŞINDA: bilgisayar giderse kaybolur)
- Git: var, dal `master`
- GitHub: https://github.com/bymnxtime/duello-time-new
- Vercel: duello-time (mehmet11)

## Gerekli ortam değişkenleri (değerleri Vercel'de ya da şifre yöneticisinde)
- Yerel .env dosyası yok ya da değişken tanımlı değil.

## Geri kurulum
1. `git clone https://github.com/bymnxtime/duello-time-new`
2. Bağımlılıklar: `npm ci` (package.json varsa) ya da `pip install -r requirements.txt`.
3. Ortam değişkenleri: Vercel projesi varsa `vercel link` + `vercel env pull .env.local`; yoksa yukarıdaki adları elle doldur.
4. Yayın: `vercel deploy --prod` (Vercel GitHub'a bağlıysa `main`e push yeterli).
