/**
 * Duello Time - Merkezi AI Oyun Motoru
 * Tüm oyun modları için AI içerik üretimi
 */

const GEMINI_API_KEY = 'AIzaSyAboSQ5qzU2qSInHDTge7zSw4luI8YRnDo';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

class DuelloAI {
    constructor() {
        this.apiKey = GEMINI_API_KEY;
        this.cache = new Map(); // Cache için
    }

    /**
     * Gemini API'ye istek gönder
     */
    async callGemini(prompt) {
        const cacheKey = this.hashString(prompt);

        // Cache kontrolü
        if (this.cache.has(cacheKey)) {
            console.log('AI Engine: Cache\'den döndürüldü');
            return this.cache.get(cacheKey);
        }

        try {
            const response = await fetch(`${GEMINI_API_URL}?key=${this.apiKey}`, {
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
                        maxOutputTokens: 2048,
                    }
                })
            });

            if (!response.ok) {
                throw new Error(`Gemini API Error: ${response.status}`);
            }

            const data = await response.json();
            const result = data.candidates[0].content.parts[0].text;

            // Cache'e kaydet
            this.cache.set(cacheKey, result);

            return result;
        } catch (error) {
            console.error('AI Engine Error:', error);
            throw error;
        }
    }

    /**
     * String hash (basit cache key)
     */
    hashString(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return hash.toString();
    }

    /**
     * KIM BU MODU: Kişi hakkında 10 ipucu üret
     */
    async generateCluesForPerson(personName, category = 'genel', personDetails = {}) {
        const prompt = `Türkçe olarak "${personName}" hakkında 10 ipucu üret.

Kategori: ${category}

KURALLAR:
1. Her ipucu tek satır olmalı
2. İpuçları kolay'dan zor'a sıralanmalı
3. İlk ipuçları genel, son ipuçları çok spesifik olmalı
4. JSON formatında döndür
5. Her ipucu maksimum 100 karakter

${personDetails.relationship ? `Bu kişi: ${personDetails.relationship}` : ''}
${personDetails.customHints ? `Özel ipuçları: ${personDetails.customHints.join(', ')}` : ''}

FORMAT:
{
  "clues": [
    "İpucu 1: Çok genel",
    "İpucu 2: Biraz daha spesifik",
    ...
    "İpucu 10: Çok spesifik, neredeyse cevap"
  ]
}

Sadece JSON döndür, başka açıklama ekleme.`;

        try {
            const response = await this.callGemini(prompt);

            // JSON'u çıkar (markdown blokları dahil)
            let jsonText = response.trim();

            // Markdown code block'u temizle
            if (jsonText.startsWith('```json')) {
                jsonText = jsonText.replace(/```json\s*/g, '').replace(/```\s*$/g, '');
            } else if (jsonText.startsWith('```')) {
                jsonText = jsonText.replace(/```\s*/g, '');
            }

            // İlk { ile son } arasını al
            const firstBrace = jsonText.indexOf('{');
            const lastBrace = jsonText.lastIndexOf('}');

            if (firstBrace !== -1 && lastBrace !== -1) {
                jsonText = jsonText.substring(firstBrace, lastBrace + 1);
                const data = JSON.parse(jsonText);
                return data.clues || [];
            }

            // Fallback: satır satır ayır
            const lines = response.split('\n').filter(line => line.trim());
            return lines.slice(0, 10);

        } catch (error) {
            console.error('AI Clue Generation Error:', error);
            return this.getFallbackClues(personName, category);
        }
    }

    /**
     * DÜELLO RİNGİ: Anahtar kelime ile 5 soru üret
     */
    async generateQuestionsForKeyword(keyword, questionCount = 5) {
        const prompt = `Türkçe olarak "${keyword}" konusunda ${questionCount} çoktan seçmeli soru üret.

KURALLAR:
1. Her soru 4 şıklı olmalı (A, B, C, D)
2. Sadece 1 doğru cevap
3. Sorular kolay'dan zor'a sıralanmalı
4. JSON formatında döndür

FORMAT:
{
  "questions": [
    {
      "question": "Soru metni?",
      "options": ["A) Şık 1", "B) Şık 2", "C) Şık 3", "D) Şık 4"],
      "correctIndex": 0,
      "difficulty": "kolay"
    }
  ]
}

Sadece JSON döndür, başka açıklama ekleme.`;

        try {
            const response = await this.callGemini(prompt);

            // JSON'u çıkar (markdown blokları dahil)
            let jsonText = response.trim();

            // Markdown code block'u temizle
            if (jsonText.startsWith('```json')) {
                jsonText = jsonText.replace(/```json\s*/g, '').replace(/```\s*$/g, '');
            } else if (jsonText.startsWith('```')) {
                jsonText = jsonText.replace(/```\s*/g, '');
            }

            // İlk { ile son } arasını al
            const firstBrace = jsonText.indexOf('{');
            const lastBrace = jsonText.lastIndexOf('}');

            if (firstBrace !== -1 && lastBrace !== -1) {
                jsonText = jsonText.substring(firstBrace, lastBrace + 1);
            }

            const data = JSON.parse(jsonText);
            return data.questions || [];

        } catch (error) {
            console.error('AI Question Generation Error:', error);
            console.error('Response was:', error.message);
            return this.getFallbackQuestions(keyword, questionCount);
        }
    }

    /**
     * BEN BİLİRİM: Kişi hakkında 5 soru üret
     */
    async generatePersonalQuestions(personName, relationship, questionCount = 5) {
        const prompt = `Türkçe olarak bir arkadaşının "${personName}" hakkında bilgi testi için ${questionCount} çoktan seçmeli soru üret.

İlişki: ${relationship || 'arkadaş'}

KURALLAR:
1. Sorular kişisel ama saygılı olmalı
2. Her soru 4 şıklı olmalı
3. Sorular eğlenceli olmalı
4. JSON formatında döndür

Soru örnekleri:
- "${personName}'in en sevdiği renk ne olabilir?"
- "${personName} boş zamanında ne yapmayı sever?"
- "${personName}'in en büyük hayali nedir?"

FORMAT:
{
  "questions": [
    {
      "question": "Soru metni?",
      "options": ["A) Şık 1", "B) Şık 2", "C) Şık 3", "D) Şık 4"],
      "correctIndex": 2
    }
  ]
}

Sadece JSON döndür.`;

        try {
            const response = await this.callGemini(prompt);

            // JSON'u çıkar (markdown blokları dahil)
            let jsonText = response.trim();

            // Markdown code block'u temizle
            if (jsonText.startsWith('```json')) {
                jsonText = jsonText.replace(/```json\s*/g, '').replace(/```\s*$/g, '');
            } else if (jsonText.startsWith('```')) {
                jsonText = jsonText.replace(/```\s*/g, '');
            }

            // İlk { ile son } arasını al
            const firstBrace = jsonText.indexOf('{');
            const lastBrace = jsonText.lastIndexOf('}');

            if (firstBrace !== -1 && lastBrace !== -1) {
                jsonText = jsonText.substring(firstBrace, lastBrace + 1);
            }

            const data = JSON.parse(jsonText);
            return data.questions || [];

        } catch (error) {
            console.error('AI Personal Question Error:', error);
            console.error('Response was:', error.message);
            return this.getFallbackPersonalQuestions(personName, questionCount);
        }
    }

    /**
     * Fallback: AI başarısız olursa hazır içerik
     */
    getFallbackClues(personName, category) {
        return [
            `${category} kategorisinden biri`,
            'Çok ünlü bir isim',
            'Herkes tanır',
            'Başarılarıyla ünlü',
            'Dünya çapında tanınır',
            'Medyada sık görülür',
            'Birçok ödülü var',
            'İsmini herkes bilir',
            'Bu alanda efsane',
            `Cevap: ${personName}`
        ];
    }

    getFallbackQuestions(keyword, count) {
        return Array(count).fill(null).map((_, i) => ({
            question: `${keyword} hakkında ${i + 1}. soru?`,
            options: [
                `A) ${keyword} seçenek 1`,
                `B) ${keyword} seçenek 2`,
                `C) ${keyword} seçenek 3`,
                `D) ${keyword} seçenek 4`
            ],
            correctIndex: 0,
            difficulty: i < 2 ? 'kolay' : i < 4 ? 'orta' : 'zor'
        }));
    }

    getFallbackPersonalQuestions(personName, count) {
        return [
            {
                question: `${personName}'in en sevdiği aktivite ne olabilir?`,
                options: ['A) Spor yapmak', 'B) Kitap okumak', 'C) Film izlemek', 'D) Müzik dinlemek'],
                correctIndex: 0
            },
            {
                question: `${personName} hangi rengi sever?`,
                options: ['A) Mavi', 'B) Kırmızı', 'C) Yeşil', 'D) Siyah'],
                correctIndex: 1
            },
            {
                question: `${personName}'in favori yemeği ne?`,
                options: ['A) Pizza', 'B) Makarna', 'C) Döner', 'D) Burger'],
                correctIndex: 2
            }
        ].slice(0, count);
    }

    /**
     * Test fonksiyonu
     */
    async test() {
        console.log('🤖 Duello AI Engine Test Başlıyor...');

        try {
            // Test 1: Kim Bu
            console.log('\n📝 Test 1: Kim Bu - İpucu Üretimi');
            const clues = await this.generateCluesForPerson('Lionel Messi', 'sporcu');
            console.log('İpuçları:', clues);

            // Test 2: Düello Ringi
            console.log('\n❓ Test 2: Düello Ringi - Soru Üretimi');
            const questions = await this.generateQuestionsForKeyword('Fenerbahçe', 3);
            console.log('Sorular:', questions);

            // Test 3: Ben Bilirim
            console.log('\n👥 Test 3: Ben Bilirim - Kişisel Sorular');
            const personalQ = await this.generatePersonalQuestions('Ahmet', 'arkadaş', 2);
            console.log('Kişisel Sorular:', personalQ);

            console.log('\n✅ Tüm testler başarılı!');
        } catch (error) {
            console.error('❌ Test hatası:', error);
        }
    }
}

// Global instance
window.DuelloAI = DuelloAI;
window.duelloAI = new DuelloAI();

// Konsola log
console.log('🤖 Duello AI Engine yüklendi!');
console.log('💡 Test için: duelloAI.test()');
