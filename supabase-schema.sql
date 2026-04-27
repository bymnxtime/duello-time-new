-- Düello Ringi için Supabase SQL Schema (Güncellenmiş - Aynı Sorular + Zaman Bazlı)

-- 1. Challenges (Ana meydan okuma - birden fazla kişi katılabilir)
CREATE TABLE IF NOT EXISTS challenges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID NOT NULL,
    creator_name TEXT,
    topic TEXT NOT NULL,
    link_code TEXT UNIQUE NOT NULL,
    status TEXT DEFAULT 'active',
    created_at TIMESTAMP DEFAULT NOW()
);

-- 2. Challenge Questions (Challenge'a ait sorular - tüm katılımcılar için aynı)
CREATE TABLE IF NOT EXISTS challenge_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    challenge_id UUID REFERENCES challenges(id) ON DELETE CASCADE,
    question_index INTEGER NOT NULL,
    question TEXT NOT NULL,
    options JSONB NOT NULL,
    correct_answer INTEGER NOT NULL,
    UNIQUE(challenge_id, question_index)
);

-- 3. Matches (Her rakip için ayrı maç - aynı sorularla)
CREATE TABLE IF NOT EXISTS matches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    challenge_id UUID REFERENCES challenges(id) ON DELETE CASCADE,
    creator_id UUID NOT NULL,
    opponent_id UUID NOT NULL,
    opponent_name TEXT,
    status TEXT DEFAULT 'active',
    current_turn UUID,
    current_question_index INTEGER DEFAULT 0,
    creator_score INTEGER DEFAULT 0,
    opponent_score INTEGER DEFAULT 0,
    started_at TIMESTAMP DEFAULT NOW(),
    completed_at TIMESTAMP,
    UNIQUE(challenge_id, opponent_id)
);

-- 4. Answers (Cevaplar + 24 saat deadline)
CREATE TABLE IF NOT EXISTS answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    match_id UUID REFERENCES matches(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    question_index INTEGER NOT NULL,
    selected_answer INTEGER,
    is_correct BOOLEAN,
    answered_at TIMESTAMP DEFAULT NOW(),
    deadline TIMESTAMP NOT NULL,
    time_taken INTEGER,
    UNIQUE(match_id, user_id, question_index)
);

-- 5. Bildirimler
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    match_id UUID REFERENCES matches(id) ON DELETE CASCADE,
    type TEXT NOT NULL,
    message TEXT NOT NULL,
    read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- 6. Question Pool (Soru Deposu - Önceden Üretilmiş Sorular)
CREATE TABLE IF NOT EXISTS question_pool (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category TEXT NOT NULL,           -- "Tarih", "Futbol", "Genel Kültür"
    topic TEXT,                       -- "Osmanlı Padişahları", null for general
    question TEXT NOT NULL,
    options JSONB NOT NULL,
    correct_answer INTEGER NOT NULL,
    difficulty TEXT DEFAULT 'medium', -- easy, medium, hard
    used_count INTEGER DEFAULT 0,     -- Kaç kez kullanıldı
    created_at TIMESTAMP DEFAULT NOW(),
    source TEXT DEFAULT 'ai'          -- ai, manual, imported
);

-- 7. Pool Usage Tracking (Hangi challenge hangi soruları kullandı)
CREATE TABLE IF NOT EXISTS pool_usage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    challenge_id UUID REFERENCES challenges(id) ON DELETE CASCADE,
    question_id UUID REFERENCES question_pool(id) ON DELETE CASCADE,
    used_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(challenge_id, question_id)
);

-- İndeksler
CREATE INDEX IF NOT EXISTS idx_challenges_link ON challenges(link_code);
CREATE INDEX IF NOT EXISTS idx_challenge_questions ON challenge_questions(challenge_id);
CREATE INDEX IF NOT EXISTS idx_matches_challenge ON matches(challenge_id);
CREATE INDEX IF NOT EXISTS idx_answers_deadline ON answers(deadline);
CREATE INDEX IF NOT EXISTS idx_question_pool_category ON question_pool(category);
CREATE INDEX IF NOT EXISTS idx_question_pool_topic ON question_pool(topic);
CREATE INDEX IF NOT EXISTS idx_pool_usage_challenge ON pool_usage(challenge_id);
