// Duello Time - Gemini AI Entegrasyonu
class DuelloAI {
    constructor() {
        // ⚠️ GÜVENLİK: API key artık Supabase Edge Function'da
        // Edge Function endpoint'i (deploy edildikten sonra güncellenecek)
        this.edgeFunctionUrl = null; // Henüz deploy edilmedi

        // ⚠️ GEÇİCİ: Edge Function deploy edilene kadar direkt API kullanımı
        // PRODUCTION'DA BU KODU KALDIR!
        this.directApiKey = 'AIzaSyC0MuTm-r808qwwzGBnHEzzmoUWC6t_mFc'; // GEÇİCİ - GÜVENLİ DEĞİL!
        this.directEndpoint = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';
    }

    async generateQuestion(category) {
        try {
            // Önce Edge Function'ı dene
            if (this.edgeFunctionUrl) {
                return await this.generateViaEdgeFunction(category);
            }

            // Fallback: Direkt API (GEÇİCİ - GÜVENLİ DEĞİL!)
            if (this.directApiKey) {
                console.warn('⚠️ GÜVENLİK UYARISI: Direkt API kullanılıyor. Edge Function deploy edin!');
                return await this.generateViaDirectAPI(category);
            }

            throw new Error('API yapılandırması eksik. Edge Function deploy edin veya geçici API key ekleyin.');

        } catch (error) {
            console.error('Soru üretimi hatası:', error);
            throw error;
        }
    }

    // Supabase Edge Function üzerinden soru üret (GÜVENLİ)
    async generateViaEdgeFunction(category) {
        const response = await fetch(this.edgeFunctionUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${supabase.auth.session()?.access_token}`
            },
            body: JSON.stringify({ category })
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Edge Function Error:', response.status, errorText);
            throw new Error(`Edge Function Error: ${response.status}`);
        }

        const data = await response.json();
        if (!data.success) {
            throw new Error(data.error || 'Soru üretilemedi');
        }

        return data.question;
    }

    // Direkt API çağrısı (GEÇİCİ - GÜVENSİZ!)
    async generateViaDirectAPI(category) {
        try {
            const timestamp = Date.now();
            const randomSeed = Math.floor(Math.random() * 1000000);
            const randomContext = Math.random().toString(36).substring(7);
            const prompt = `Sen bir soru bankası AI'isın. ${category} hakkinda TAMAMEN FARKLI ve BENZERSIZ bir soru olustur.

MUTLAKA FARKLI bir sor! Onceki sorulardan FARKLI olmali!

JSON formatinda:
{"q":"soru metni","o":["A","B","C","D"],"c":0}

ONEMLI KURALLAR:
- Her seferinde FARKLI bir soru uret (tekrar etme!)
- Soru kisa ve net (max 60 karakter)
- Secenekler kisa (max 20 karakter)
- Turkce karakterler kullanma (c->c, ş->s, ı->i, ğ->g, ü->u, ö->o)
- Zorluk: orta seviye
- Unique ID: ${randomContext}-${randomSeed}-${timestamp}
- Konu: ${category}
- Bu soruda FARKLI bir aci/detay kullan

SADECE JSON formatinda cevap ver, baska hicbir metin ekleme.

Ornek formatlar:
{"q":"Turkiye'nin baskenti neresi?","o":["Istanbul","Ankara","Izmir","Bursa"],"c":1}
{"q":"Dunya'nin en buyuk okyanusu?","o":["Atlas","Hint","Pasifik","Arktik"],"c":2}

Simdi ${category} icin benzersiz soru uret:`;

            const response = await fetch(`${this.directEndpoint}?key=${this.directApiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }],
                generationConfig: {
                    temperature: 0.9,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 1024,
                }
            })
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('API Error:', response.status, errorText);
                throw new Error(`API Error: ${response.status}`);
            }

            const data = await response.json();
            console.log('API Response:', data);

            // Gemini response'dan text'i çıkar
            const generatedText = data.candidates[0].content.parts[0].text;
            console.log('AI Response:', generatedText.substring(0, 100) + '...');

            // Regex ile direkt soru verilerini çıkar (JSON parse etmeden)
            const qMatch = generatedText.match(/"q"\s*:\s*"([^"]+)"/);
            const oMatch = generatedText.match(/"o"\s*:\s*\[(.*?)\]/s);
            const cMatch = generatedText.match(/"c"\s*:\s*(\d+)/);

            if (qMatch && oMatch && cMatch) {
                // Başarılı - regex ile çıkarıldı
                const options = oMatch[1]
                    .match(/"([^"]+)"/g)
                    .map(s => s.replace(/"/g, ''))
                    .slice(0, 4);

                if (options.length === 4) {
                    const questionData = {
                        question: qMatch[1],
                        options: options,
                        correct: parseInt(cMatch[1])  // UI 'correct' bekliyor
                    };

                    console.log('✅ AI SORU BAŞARILI:', questionData.question, '| Doğru:', questionData.correct);

                    return {
                        category: category,
                        ...questionData
                    };
                }
            }

            // Regex başarısız - fallback kullan
            console.warn('⚠️ AI parsing başarısız, fallback kullanılıyor');
            return this.getFallbackQuestion(category);

        } catch (error) {
            console.error('AI Question Generation Error:', error);
            // Hata durumunda fallback kullan
            return this.getFallbackQuestion(category);
        }
    }

    async generateQuestions(category, count = 1) {
        const questions = [];

        for (let i = 0; i < count; i++) {
            try {
                const question = await this.generateQuestion(category);
                questions.push(question);

                // Rate limiting - API'ye çok hızlı istek atmayalım
                if (i < count - 1) {
                    await new Promise(resolve => setTimeout(resolve, 1000));
                }
            } catch (error) {
                console.error(`Failed to generate question ${i + 1}:`, error);
                // Hata durumunda fallback soru ekle
                questions.push(this.getFallbackQuestion(category));
            }
        }

        return questions;
    }

    getFallbackQuestion(category) {
        const fallbacks = {
            "Tarih": [
                {question: "Türkiye Cumhuriyeti hangi yılda kuruldu?", options: ["1920", "1923", "1925", "1930"], correct: 1},
                {question: "1. Dünya Savaşı hangi yıl başladı?", options: ["1912", "1914", "1916", "1918"], correct: 1},
                {question: "Atatürk kaç yılında doğdu?", options: ["1879", "1881", "1883", "1885"], correct: 1}
            ],
            "Futbol": [
                {question: "Futbolda kaç oyuncu oynar?", options: ["9", "10", "11", "12"], correct: 2},
                {question: "Dünya Kupası kaç yılda bir düzenlenir?", options: ["2", "3", "4", "5"], correct: 2},
                {question: "Penaltı noktası kaleye kaç metre?", options: ["9", "10", "11", "12"], correct: 2}
            ],
            "Coğrafya": [
                {question: "Türkiye'nin başkenti neresidir?", options: ["İstanbul", "Ankara", "İzmir", "Bursa"], correct: 1},
                {question: "En büyük okyanus hangisidir?", options: ["Atlas", "Pasifik", "Hint", "Arktik"], correct: 1},
                {question: "Dünya'nın en büyük çölü?", options: ["Gobi", "Kalahari", "Sahra", "Arabistan"], correct: 2}
            ],
            "Bilim": [
                {question: "Su'nun kimyasal formülü nedir?", options: ["H2O", "CO2", "O2", "H2"], correct: 0},
                {question: "Işık hızı saniyede kaç km?", options: ["100000", "200000", "300000", "400000"], correct: 2},
                {question: "İnsan vücudunda kaç kemik var?", options: ["186", "206", "226", "246"], correct: 1}
            ],
            "Spor": [
                {question: "Futbolda kaç oyuncu oynar?", options: ["9", "10", "11", "12"], correct: 2},
                {question: "Basketbol maçı kaç periyottur?", options: ["2", "3", "4", "5"], correct: 2},
                {question: "Olimpiyatlar kaç yılda bir?", options: ["2", "3", "4", "5"], correct: 2}
            ],
            "Sanat": [
                {question: "Kaç nota vardır?", options: ["5", "7", "9", "12"], correct: 1},
                {question: "Guernica tablosunun sanatçısı?", options: ["Dali", "Picasso", "Monet", "Van Gogh"], correct: 1}
            ],
            "Matematik": [
                {question: "5 çarpı 8 kaçtır?", options: ["35", "40", "45", "50"], correct: 1},
                {question: "Bir üçgenin iç açıları toplamı?", options: ["90", "180", "270", "360"], correct: 1},
                {question: "Pi sayısının yaklaşık değeri?", options: ["2.14", "3.14", "4.14", "5.14"], correct: 1}
            ],
            "Edebiyat": [
                {question: "Nutuk'un yazarı kimdir?", options: ["Atatürk", "İnönü", "Nazım", "Orhan"], correct: 0},
                {question: "Haiku kaç dizelidir?", options: ["2", "3", "4", "5"], correct: 1}
            ],
            "Teknoloji": [
                {question: "HTTP ne demektir?", options: ["HyperText", "HighTech", "HomeText", "HotText"], correct: 0},
                {question: "İlk bilgisayar hangi yıl yapıldı?", options: ["1936", "1946", "1956", "1966"], correct: 1}
            ],
            "Müzik": [
                {question: "Piyano kaç tuşludur?", options: ["76", "88", "96", "100"], correct: 1},
                {question: "Gitar kaç tellidir?", options: ["4", "5", "6", "7"], correct: 2}
            ],
            "Genel Kültür": [
                {question: "Bir yılda kaç gün vardır?", options: ["364", "365", "366", "367"], correct: 1},
                {question: "Bir saatte kaç dakika var?", options: ["50", "60", "70", "80"], correct: 1}
            ]
        };

        const categoryQuestions = fallbacks[category] || fallbacks["Genel Kültür"];
        const randomQuestion = categoryQuestions[Math.floor(Math.random() * categoryQuestions.length)];

        return {
            category: category,
            ...randomQuestion
        };
    }
}

// Global instance
window.duelloAI = new DuelloAI();
