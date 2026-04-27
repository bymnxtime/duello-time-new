// Soru Havuzu Seed Script
// 10 kategori × 100 soru = 1000 soru üretir ve Supabase'e kaydeder

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.SUPABASE_URL || 'YOUR_SUPABASE_URL';
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY || 'YOUR_SERVICE_KEY';

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

// Kategoriler ve her biri için soru sayısı
const CATEGORIES = [
    { name: 'Tarih', count: 100 },
    { name: 'Coğrafya', count: 100 },
    { name: 'Bilim', count: 100 },
    { name: 'Spor', count: 100 },
    { name: 'Sanat', count: 100 },
    { name: 'Matematik', count: 100 },
    { name: 'Edebiyat', count: 100 },
    { name: 'Teknoloji', count: 100 },
    { name: 'Müzik', count: 100 },
    { name: 'Genel Kültür', count: 100 }
];

// Gemini API (AI Engine kullanacağız)
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'AIzaSyC0MuTm-r808qwwzGBnHEzzmoUWC6t_mFc';
const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

// AI'dan soru üret
async function generateQuestion(category) {
    const timestamp = Date.now();
    const randomSeed = Math.floor(Math.random() * 1000000);

    const prompt = `Sen bir soru bankası AI'isın. ${category} kategorisinde TAMAMEN FARKLI ve BENZERSIZ bir soru olustur.

JSON formatinda:
{"q":"soru metni","o":["A","B","C","D"],"c":0}

ONEMLI KURALLAR:
- Her seferinde FARKLI bir soru uret (tekrar etme!)
- Soru kisa ve net (max 60 karakter)
- Secenekler kisa (max 20 karakter)
- Turkce karakterler kullanma (c->c, ş->s, ı->i, ğ->g, ü->u, ö->o)
- Zorluk: orta seviye
- Unique ID: ${randomSeed}-${timestamp}

SADECE JSON formatinda cevap ver, baska hicbir metin ekleme.`;

    const response = await fetch(`${GEMINI_ENDPOINT}?key=${GEMINI_API_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{
                parts: [{ text: prompt }]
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
        throw new Error(`API Error: ${response.status}`);
    }

    const data = await response.json();
    const generatedText = data.candidates[0].content.parts[0].text;

    // Regex ile soru verilerini çıkar
    const qMatch = generatedText.match(/"q"\s*:\s*"([^"]+)"/);
    const oMatch = generatedText.match(/"o"\s*:\s*\[(.*?)\]/s);
    const cMatch = generatedText.match(/"c"\s*:\s*(\d+)/);

    if (qMatch && oMatch && cMatch) {
        const options = oMatch[1]
            .match(/"([^"]+)"/g)
            .map(s => s.replace(/"/g, ''))
            .slice(0, 4);

        if (options.length === 4) {
            return {
                question: qMatch[1],
                options: options,
                correct_answer: parseInt(cMatch[1])
            };
        }
    }

    throw new Error('Question parsing failed');
}

// Havuzu doldur
async function seedQuestionPool() {
    console.log('🚀 Soru havuzu dolduruluyor...\n');

    let totalGenerated = 0;
    let totalFailed = 0;

    for (const category of CATEGORIES) {
        console.log(`📚 ${category.name} - ${category.count} soru üretiliyor...`);

        const questions = [];
        let generated = 0;
        let failed = 0;

        for (let i = 0; i < category.count; i++) {
            try {
                const q = await generateQuestion(category.name);

                questions.push({
                    category: category.name,
                    topic: null, // Genel sorular, topic yok
                    question: q.question,
                    options: q.options,
                    correct_answer: q.correct_answer,
                    difficulty: 'medium',
                    source: 'ai'
                });

                generated++;

                // Progress
                if ((i + 1) % 10 === 0) {
                    process.stdout.write(`  ✓ ${i + 1}/${category.count} tamamlandı\r`);
                }

                // Rate limiting - 1 saniye bekle
                await new Promise(resolve => setTimeout(resolve, 1000));

            } catch (error) {
                console.error(`  ✗ Soru ${i + 1} hatası:`, error.message);
                failed++;
            }
        }

        console.log(`  ✓ ${generated}/${category.count} tamamlandı (${failed} hata)\n`);

        // Batch insert (her kategori için)
        if (questions.length > 0) {
            const { error } = await supabase
                .from('question_pool')
                .insert(questions);

            if (error) {
                console.error(`  ❌ ${category.name} kaydedilemedi:`, error.message);
            } else {
                console.log(`  💾 ${questions.length} soru database'e kaydedildi\n`);
            }
        }

        totalGenerated += generated;
        totalFailed += failed;
    }

    console.log('\n✅ Tamamlandı!');
    console.log(`📊 Toplam: ${totalGenerated} soru üretildi, ${totalFailed} hata`);
}

// Çalıştır
seedQuestionPool()
    .then(() => {
        console.log('\n🎉 Soru havuzu başarıyla dolduruldu!');
        process.exit(0);
    })
    .catch(error => {
        console.error('\n❌ Fatal error:', error);
        process.exit(1);
    });
