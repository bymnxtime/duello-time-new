-- Düello Ring Tam Sistem Migration
-- Turn-based + Soru Havuzu Sistemi

-- 1. Eski match_questions tablosunu kaldır (artık gerekli değil)
DROP TABLE IF EXISTS match_questions CASCADE;

-- 2. Challenge questions tablosu (daha önce oluşturulmuşsa skip)
CREATE TABLE IF NOT EXISTS challenge_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    challenge_id UUID REFERENCES challenges(id) ON DELETE CASCADE,
    question_index INTEGER NOT NULL,
    question TEXT NOT NULL,
    options JSONB NOT NULL,
    correct_answer INTEGER NOT NULL,
    UNIQUE(challenge_id, question_index)
);

-- 3. Question Pool (Soru Deposu)
CREATE TABLE IF NOT EXISTS question_pool (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category TEXT NOT NULL,
    topic TEXT,
    question TEXT NOT NULL,
    options JSONB NOT NULL,
    correct_answer INTEGER NOT NULL,
    difficulty TEXT DEFAULT 'medium',
    used_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    source TEXT DEFAULT 'ai'
);

-- 4. Pool Usage Tracking
CREATE TABLE IF NOT EXISTS pool_usage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    challenge_id UUID REFERENCES challenges(id) ON DELETE CASCADE,
    question_id UUID REFERENCES question_pool(id) ON DELETE CASCADE,
    used_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(challenge_id, question_id)
);

-- 5. Matches tablosunda current_turn nullable yap (zaten olabilir)
ALTER TABLE matches ALTER COLUMN current_turn DROP NOT NULL;

-- 6. İndeksler
CREATE INDEX IF NOT EXISTS idx_challenge_questions ON challenge_questions(challenge_id);
CREATE INDEX IF NOT EXISTS idx_question_pool_category ON question_pool(category);
CREATE INDEX IF NOT EXISTS idx_question_pool_topic ON question_pool(topic);
CREATE INDEX IF NOT EXISTS idx_pool_usage_challenge ON pool_usage(challenge_id);

-- 7. Notifications tablosunda eksik indeks varsa ekle
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read);

-- Migration tamamlandı!
-- Şimdi seed scripti çalıştırarak soru havuzunu doldurun:
-- node scripts/seed-question-pool.js
