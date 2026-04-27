// Bot Oyuncu - Otomatik Düello Cevaplama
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
    console.error('❌ bot-users.json bulunamadı. Önce create-bot-users.js çalıştırın!');
    process.exit(1);
}

// Bot'un sırası mı kontrol et
async function checkBotTurns() {
    console.log('🤖 Botların sıraları kontrol ediliyor...\n');

    for (const bot of botUsers) {
        try {
            // Bu bot'un sırası olan matchleri bul
            const { data: matches, error } = await supabase
                .from('matches')
                .select('*, challenges(topic, creator_name), challenge_questions!inner(*)')
                .eq('current_turn', bot.id)
                .eq('status', 'active');

            if (error) {
                console.error(`❌ ${bot.name} match sorgusu hatası:`, error.message);
                continue;
            }

            if (!matches || matches.length === 0) {
                console.log(`⏸️  ${bot.name}: Sıra yok`);
                continue;
            }

            console.log(`🎯 ${bot.name}: ${matches.length} sıra bulundu`);

            // Her match için cevap ver
            for (const match of matches) {
                await botAnswerQuestion(bot, match);
                await new Promise(resolve => setTimeout(resolve, 2000)); // 2 saniye bekle
            }

        } catch (error) {
            console.error(`❌ ${bot.name} hatası:`, error.message);
        }
    }
}

// Bot soruyu cevapla
async function botAnswerQuestion(bot, match) {
    try {
        const questionIndex = match.current_question_index;

        // Soruyu al
        const { data: questions } = await supabase
            .from('challenge_questions')
            .select('*')
            .eq('challenge_id', match.challenge_id)
            .order('question_index');

        if (!questions || questionIndex >= questions.length) {
            console.log(`  ℹ️  ${bot.name}: Tüm sorular cevaplanmış (Match ${match.id})`);
            return;
        }

        const question = questions[questionIndex];

        // Bot stratejisi: %70 doğru, %30 yanlış (gerçekçi olsun)
        const isCorrect = Math.random() < 0.7;
        const correctAnswer = question.correct_answer;
        let selectedAnswer;

        if (isCorrect) {
            selectedAnswer = correctAnswer;
        } else {
            // Yanlış cevap seç (doğru hariç random)
            const wrongOptions = [0, 1, 2, 3].filter(i => i !== correctAnswer);
            selectedAnswer = wrongOptions[Math.floor(Math.random() * wrongOptions.length)];
        }

        // Bot cevap süresi: 3-8 saniye arası (gerçekçi)
        const timeTaken = Math.floor(Math.random() * 6) + 3;

        // Cevabı kaydet
        await supabase
            .from('answers')
            .update({
                selected_answer: selectedAnswer,
                is_correct: isCorrect,
                answered_at: new Date().toISOString(),
                time_taken: timeTaken
            })
            .eq('match_id', match.id)
            .eq('user_id', bot.id)
            .eq('question_index', questionIndex);

        // Skoru güncelle
        const scoreField = bot.id === match.creator_id ? 'creator_score' : 'opponent_score';
        const currentScore = bot.id === match.creator_id ? match.creator_score : match.opponent_score;
        const newScore = isCorrect ? currentScore + 10 : currentScore;

        // Sırayı rakibe geç
        const nextTurn = bot.id === match.creator_id ? match.opponent_id : match.creator_id;

        await supabase
            .from('matches')
            .update({
                [scoreField]: newScore,
                current_turn: nextTurn,
                current_question_index: questionIndex
            })
            .eq('id', match.id);

        // Rakibe bildirim
        await supabase
            .from('notifications')
            .insert({
                user_id: nextTurn,
                match_id: match.id,
                type: 'your_turn',
                message: `${bot.name} cevap verdi! Sıra sende - Soru ${questionIndex + 1}`
            });

        const result = isCorrect ? '✅ DOĞRU' : '❌ YANLIŞ';
        console.log(`  ${result} ${bot.name}: Soru ${questionIndex + 1} (${timeTaken}s) - ${question.question.substring(0, 30)}...`);

        // Son soru muydu?
        if (questionIndex >= questions.length - 1) {
            // Her iki oyuncu da bitirdi mi kontrol et
            const { data: answers } = await supabase
                .from('answers')
                .select('*')
                .eq('match_id', match.id)
                .not('selected_answer', 'is', null);

            if (answers && answers.length >= questions.length * 2) {
                // Match'i completed yap
                await supabase
                    .from('matches')
                    .update({
                        status: 'completed',
                        completed_at: new Date().toISOString()
                    })
                    .eq('id', match.id);

                console.log(`  🏆 Match tamamlandı! (${match.id})`);
            }
        }

    } catch (error) {
        console.error(`  ❌ ${bot.name} cevap hatası:`, error.message);
    }
}

// Ana loop - her 10 saniyede bir kontrol et
async function startBotLoop() {
    console.log('🤖 Bot oyuncu başlatıldı!\n');
    console.log('Botlar her 10 saniyede bir sıralarını kontrol edecek...\n');

    // İlk kontrol
    await checkBotTurns();

    // Her 10 saniyede bir
    setInterval(async () => {
        console.log('\n⏰ Kontrol zamanı...');
        await checkBotTurns();
    }, 10000); // 10 saniye
}

// Manuel tek seferlik çalıştırma
if (process.argv.includes('--once')) {
    console.log('🤖 Tek seferlik bot kontrolü...\n');
    checkBotTurns()
        .then(() => {
            console.log('\n✅ Kontrol tamamlandı!');
            process.exit(0);
        })
        .catch(error => {
            console.error('❌ Hata:', error);
            process.exit(1);
        });
} else {
    // Loop modunda çalıştır
    startBotLoop();
}
