// Otomatik Bot Eşleştirme Sistemi
// 2 saat içinde rakip bulunmayan challengelara bot eşleştir

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const SUPABASE_URL = process.env.SUPABASE_URL || 'YOUR_SUPABASE_URL';
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY || 'YOUR_SERVICE_KEY';

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

// Bot kullanıcılarını yükle
let botUsers = [];
try {
    botUsers = JSON.parse(fs.readFileSync('bot-users.json', 'utf8'));
} catch (error) {
    console.error('❌ bot-users.json bulunamadı!');
    process.exit(1);
}

// 2 saat içinde rakip bulunmayan challengeları bul
async function findLonelyChallenges() {
    console.log('🔍 Yalnız challengelar aranıyor...\n');

    try {
        // 2 saat önce
        const twoHoursAgo = new Date();
        twoHoursAgo.setHours(twoHoursAgo.getHours() - 2);

        // Aktif ama matchsiz challengeları bul
        const { data: challenges, error } = await supabase
            .from('challenges')
            .select('*, matches(id)')
            .eq('status', 'active')
            .lt('created_at', twoHoursAgo.toISOString());

        if (error) {
            console.error('❌ Challenge sorgusu hatası:', error.message);
            return [];
        }

        if (!challenges || challenges.length === 0) {
            console.log('✅ Yalnız challenge yok (herkes rakip bulmuş)\n');
            return [];
        }

        // Matchsiz olanları filtrele
        const lonelyChallenges = challenges.filter(c => !c.matches || c.matches.length === 0);

        console.log(`📊 ${lonelyChallenges.length} yalnız challenge bulundu\n`);

        return lonelyChallenges;

    } catch (error) {
        console.error('❌ Sorgu hatası:', error.message);
        return [];
    }
}

// Challenge'a bot eşleştir
async function matchBotToChallenge(challenge) {
    try {
        // Random bot seç
        const randomBot = botUsers[Math.floor(Math.random() * botUsers.length)];

        console.log(`🤖 ${challenge.topic} konusuna ${randomBot.name} eşleştiriliyor...`);

        // Match oluştur
        const { data: match, error: matchError } = await supabase
            .from('matches')
            .insert({
                challenge_id: challenge.id,
                creator_id: challenge.creator_id,
                opponent_id: randomBot.id,
                opponent_name: randomBot.name,
                status: 'active',
                current_turn: challenge.creator_id, // İlk sıra creator'da
                current_question_index: 0
            })
            .select()
            .single();

        if (matchError) {
            console.error(`  ❌ Match oluşturma hatası:`, matchError.message);
            return false;
        }

        // Answer kayıtları oluştur
        const deadline = new Date();
        deadline.setHours(deadline.getHours() + 24);

        const answerInserts = [];
        for (let i = 0; i < 5; i++) {
            answerInserts.push(
                {
                    match_id: match.id,
                    user_id: challenge.creator_id,
                    question_index: i,
                    deadline: deadline.toISOString()
                },
                {
                    match_id: match.id,
                    user_id: randomBot.id,
                    question_index: i,
                    deadline: deadline.toISOString()
                }
            );
        }

        await supabase
            .from('answers')
            .insert(answerInserts);

        // Creator'a bildirim gönder
        await supabase
            .from('notifications')
            .insert({
                user_id: challenge.creator_id,
                match_id: match.id,
                type: 'challenge_accepted',
                message: `🤖 ${randomBot.name} düellonu kabul etti! Sıra sende - Soru 1`
            });

        console.log(`  ✅ ${randomBot.name} eşleştirildi! Match ID: ${match.id}`);

        return true;

    } catch (error) {
        console.error(`  ❌ Eşleştirme hatası:`, error.message);
        return false;
    }
}

// Ana fonksiyon
async function runAutoMatcher() {
    console.log('🤖 Otomatik Bot Eşleştirme Başlatıldı\n');
    console.log('⏰ 2 saat içinde rakip bulunmayan challengelara bot eşleştirilecek...\n');

    const lonelyChallenges = await findLonelyChallenges();

    if (lonelyChallenges.length === 0) {
        console.log('✅ Eşleştirilecek challenge yok\n');
        return;
    }

    let matched = 0;
    let failed = 0;

    for (const challenge of lonelyChallenges) {
        const success = await matchBotToChallenge(challenge);
        if (success) {
            matched++;
        } else {
            failed++;
        }

        // Rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000));
    }

    console.log('\n📊 Sonuç:');
    console.log(`  ✅ Eşleştirilen: ${matched}`);
    console.log(`  ❌ Başarısız: ${failed}\n`);
}

// Manuel çalıştırma
if (process.argv.includes('--once')) {
    console.log('🎯 Tek seferlik bot eşleştirme...\n');
    runAutoMatcher()
        .then(() => {
            console.log('✅ Tamamlandı!');
            process.exit(0);
        })
        .catch(error => {
            console.error('❌ Fatal error:', error);
            process.exit(1);
        });
} else {
    // Cron modunda (her 30 dakikada bir kontrol et)
    console.log('🔄 Cron modu aktif - Her 30 dakikada bir kontrol edilecek...\n');

    runAutoMatcher(); // İlk çalıştırma

    setInterval(() => {
        console.log('\n⏰ Otomatik kontrol zamanı...');
        runAutoMatcher();
    }, 30 * 60 * 1000); // 30 dakika
}
