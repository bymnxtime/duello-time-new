// Test Düelloları Oluşturma Scripti
// Sistemi test etmek için hazır düellolar oluşturur

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const SUPABASE_URL = process.env.SUPABASE_URL || 'YOUR_SUPABASE_URL';
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY || 'YOUR_SERVICE_KEY';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'AIzaSyC0MuTm-r808qwwzGBnHEzzmoUWC6t_mFc';

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

// Bot kullanıcıları
let botUsers = [];
try {
    botUsers = JSON.parse(fs.readFileSync('bot-users.json', 'utf8'));
} catch (error) {
    console.error('❌ bot-users.json bulunamadı!');
    process.exit(1);
}

// Test konuları
const TEST_TOPICS = [
    'Türk Tarihi',
    'Dünya Coğrafyası',
    'Matematik',
    'Futbol',
    'Bilim ve Teknoloji'
];

// Soru üret (basit version)
async function generateQuestion(topic) {
    const GEMINI_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

    const prompt = `${topic} konusunda bir çoktan seçmeli soru oluştur.
JSON formatında: {"q":"soru","o":["A","B","C","D"],"c":0}
Türkçe karakter kullanma.`;

    try {
        const response = await fetch(`${GEMINI_ENDPOINT}?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: { temperature: 0.9, topK: 40, topP: 0.95, maxOutputTokens: 1024 }
            })
        });

        const data = await response.json();
        const text = data.candidates[0].content.parts[0].text;

        const qMatch = text.match(/"q"\s*:\s*"([^"]+)"/);
        const oMatch = text.match(/"o"\s*:\s*\[(.*?)\]/s);
        const cMatch = text.match(/"c"\s*:\s*(\d+)/);

        if (qMatch && oMatch && cMatch) {
            const options = oMatch[1].match(/"([^"]+)"/g).map(s => s.replace(/"/g, '')).slice(0, 4);
            if (options.length === 4) {
                return {
                    question: qMatch[1],
                    options: options,
                    correct: parseInt(cMatch[1])
                };
            }
        }
    } catch (error) {
        // Fallback
    }

    // Fallback soru
    return {
        question: `${topic} hakkında bir soru`,
        options: ['A seçeneği', 'B seçeneği', 'C seçeneği', 'D seçeneği'],
        correct: Math.floor(Math.random() * 4)
    };
}

// Düello oluştur
async function createTestDuel(topic, creatorBot, opponentBot = null) {
    try {
        console.log(`\n📝 "${topic}" konusunda düello oluşturuluyor...`);

        // Link kodu oluştur
        const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        let linkCode = '';
        for (let i = 0; i < 6; i++) {
            linkCode += chars.charAt(Math.floor(Math.random() * chars.length));
        }

        // Challenge oluştur
        const { data: challenge, error: challengeError } = await supabase
            .from('challenges')
            .insert({
                creator_id: creatorBot.id,
                creator_name: creatorBot.name,
                topic: topic,
                link_code: linkCode,
                status: 'active'
            })
            .select()
            .single();

        if (challengeError) throw challengeError;

        console.log(`  ✅ Challenge oluşturuldu: ${linkCode}`);

        // 5 soru üret
        const questions = [];
        for (let i = 0; i < 5; i++) {
            const q = await generateQuestion(topic);
            questions.push(q);
            await new Promise(resolve => setTimeout(resolve, 800));
        }

        // Soruları kaydet
        const questionInserts = questions.map((q, index) => ({
            challenge_id: challenge.id,
            question_index: index,
            question: q.question,
            options: q.options,
            correct_answer: q.correct
        }));

        await supabase
            .from('challenge_questions')
            .insert(questionInserts);

        console.log(`  ✅ 5 soru eklendi`);

        // Eğer opponent varsa match oluştur
        if (opponentBot) {
            const { data: match, error: matchError } = await supabase
                .from('matches')
                .insert({
                    challenge_id: challenge.id,
                    creator_id: creatorBot.id,
                    opponent_id: opponentBot.id,
                    opponent_name: opponentBot.name,
                    status: 'active',
                    current_turn: creatorBot.id,
                    current_question_index: 0
                })
                .select()
                .single();

            if (!matchError) {
                // Answer kayıtları
                const deadline = new Date();
                deadline.setHours(deadline.getHours() + 24);

                const answerInserts = [];
                for (let i = 0; i < 5; i++) {
                    answerInserts.push(
                        { match_id: match.id, user_id: creatorBot.id, question_index: i, deadline: deadline.toISOString() },
                        { match_id: match.id, user_id: opponentBot.id, question_index: i, deadline: deadline.toISOString() }
                    );
                }

                await supabase.from('answers').insert(answerInserts);

                console.log(`  ✅ Match oluşturuldu: ${creatorBot.name} vs ${opponentBot.name}`);
            }
        }

        return { challenge, linkCode };

    } catch (error) {
        console.error(`  ❌ Hata:`, error.message);
        return null;
    }
}

// Ana fonksiyon
async function createAllTestDuels() {
    console.log('🎮 Test düelloları oluşturuluyor...\n');

    const results = [];

    // 1. Botlar arası maçlar (3 tane)
    for (let i = 0; i < 3; i++) {
        const creator = botUsers[i];
        const opponent = botUsers[i + 1];
        const topic = TEST_TOPICS[i];

        const result = await createTestDuel(topic, creator, opponent);
        if (result) results.push(result);
    }

    // 2. Boş challengelar (2 tane - kullanıcı test için)
    for (let i = 3; i < 5; i++) {
        const creator = botUsers[i];
        const topic = TEST_TOPICS[i];

        const result = await createTestDuel(topic, creator, null);
        if (result) results.push(result);
    }

    console.log('\n✅ Tüm test düelloları oluşturuldu!\n');

    console.log('📋 Challenge linkleri:');
    results.forEach(r => {
        console.log(`  ${r.linkCode} - ${r.challenge.topic}`);
    });

    console.log('\n🎯 Kullanım:');
    console.log('  1. Bot oyuncuları başlatın: node scripts/bot-player.js');
    console.log('  2. Gerçek kullanıcıyla test edin veya boş challengelara katılın\n');
}

// Çalıştır
createAllTestDuels()
    .then(() => {
        console.log('🎉 Hazır!');
        process.exit(0);
    })
    .catch(error => {
        console.error('❌ Fatal error:', error);
        process.exit(1);
    });
