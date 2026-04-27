// 10 Bot Kullanıcı Oluşturma Scripti
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.SUPABASE_URL || 'YOUR_SUPABASE_URL';
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY || 'YOUR_SERVICE_KEY';

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
});

// Bot kullanıcı isimleri
const BOT_NAMES = [
    'AI_Fatih',
    'Bot_Mustafa',
    'YZ_Ayşe',
    'Robo_Mehmet',
    'AI_Zeynep',
    'Bot_Ahmet',
    'YZ_Elif',
    'Robo_Can',
    'AI_Deniz',
    'Bot_Ece'
];

// Bot kullanıcıları oluştur
async function createBotUsers() {
    console.log('🤖 10 Bot kullanıcı oluşturuluyor...\n');

    const createdBots = [];

    for (const botName of BOT_NAMES) {
        try {
            const email = `${botName.toLowerCase()}@duellobot.ai`;
            const password = 'BotPassword123!';

            // Kullanıcı oluştur
            const { data, error } = await supabase.auth.admin.createUser({
                email: email,
                password: password,
                email_confirm: true,
                user_metadata: {
                    username: botName,
                    is_bot: true
                }
            });

            if (error) {
                console.error(`❌ ${botName} oluşturulamadı:`, error.message);
                continue;
            }

            console.log(`✅ ${botName} oluşturuldu (${email})`);

            createdBots.push({
                id: data.user.id,
                name: botName,
                email: email
            });

            // Rate limiting
            await new Promise(resolve => setTimeout(resolve, 500));

        } catch (error) {
            console.error(`❌ ${botName} hatası:`, error.message);
        }
    }

    console.log(`\n✅ Toplam ${createdBots.length} bot kullanıcı oluşturuldu!\n`);

    // Bot bilgilerini dosyaya kaydet
    const fs = await import('fs');
    fs.writeFileSync(
        'bot-users.json',
        JSON.stringify(createdBots, null, 2)
    );

    console.log('📝 Bot bilgileri bot-users.json dosyasına kaydedildi\n');

    return createdBots;
}

// Çalıştır
createBotUsers()
    .then((bots) => {
        console.log('🎉 Bot kullanıcılar hazır!');
        console.log('\nGiriş bilgileri:');
        bots.forEach(bot => {
            console.log(`  ${bot.name}: ${bot.email} / BotPassword123!`);
        });
        process.exit(0);
    })
    .catch(error => {
        console.error('❌ Fatal error:', error);
        process.exit(1);
    });
