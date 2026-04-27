-- ============================================
-- DUELLO TIME - TEK TIKLA KURULUM
-- ============================================
-- Bu dosyayı Supabase SQL Editor'e yapıştır ve RUN bas

-- Önce eski tabloları temizle
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS answers CASCADE;
DROP TABLE IF EXISTS match_questions CASCADE;
DROP TABLE IF EXISTS matches CASCADE;
DROP TABLE IF EXISTS challenges CASCADE;

-- ============================================
-- 1. CHALLENGES (Meydan Okumalar)
-- ============================================
CREATE TABLE challenges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID NOT NULL,
    creator_name TEXT,
    topic TEXT NOT NULL,
    link_code TEXT UNIQUE NOT NULL,
    status TEXT DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_challenges_link ON challenges(link_code);
CREATE INDEX idx_challenges_creator ON challenges(creator_id);

-- ============================================
-- 2. MATCHES (Maçlar - Her rakip için ayrı)
-- ============================================
CREATE TABLE matches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    challenge_id UUID REFERENCES challenges(id) ON DELETE CASCADE,
    creator_id UUID NOT NULL,
    opponent_id UUID NOT NULL,
    opponent_name TEXT,
    status TEXT DEFAULT 'active',
    current_turn UUID,
    current_question_index INT DEFAULT 0,
    creator_score INT DEFAULT 0,
    opponent_score INT DEFAULT 0,
    started_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    UNIQUE(challenge_id, opponent_id)
);

CREATE INDEX idx_matches_challenge ON matches(challenge_id);
CREATE INDEX idx_matches_creator ON matches(creator_id);
CREATE INDEX idx_matches_opponent ON matches(opponent_id);

-- ============================================
-- 3. MATCH_QUESTIONS (Her maçın 5 sorusu)
-- ============================================
CREATE TABLE match_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    match_id UUID REFERENCES matches(id) ON DELETE CASCADE,
    question_index INT NOT NULL,
    question TEXT NOT NULL,
    options JSONB NOT NULL,
    correct_answer INT NOT NULL,
    UNIQUE(match_id, question_index)
);

CREATE INDEX idx_questions_match ON match_questions(match_id);

-- ============================================
-- 4. ANSWERS (Cevaplar + 24 saat deadline)
-- ============================================
CREATE TABLE answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    match_id UUID REFERENCES matches(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    question_index INT NOT NULL,
    selected_answer INT,
    is_correct BOOLEAN,
    answered_at TIMESTAMPTZ DEFAULT NOW(),
    deadline TIMESTAMPTZ NOT NULL,
    time_taken INT,
    UNIQUE(match_id, user_id, question_index)
);

CREATE INDEX idx_answers_match ON answers(match_id);
CREATE INDEX idx_answers_user ON answers(user_id);
CREATE INDEX idx_answers_deadline ON answers(deadline);

-- ============================================
-- 5. NOTIFICATIONS (Bildirimler)
-- ============================================
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    match_id UUID REFERENCES matches(id) ON DELETE CASCADE,
    type TEXT NOT NULL,
    message TEXT NOT NULL,
    read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON notifications(user_id, read);

-- ============================================
-- RLS (Row Level Security) POLİTİKALARI
-- ============================================

-- Challenges için RLS
ALTER TABLE challenges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Herkes challenges görebilir"
    ON challenges FOR SELECT
    USING (true);

CREATE POLICY "Kullanıcılar challenge oluşturabilir"
    ON challenges FOR INSERT
    WITH CHECK (auth.uid() = creator_id);

-- Matches için RLS
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Kullanıcılar kendi maçlarını görebilir"
    ON matches FOR SELECT
    USING (auth.uid() = creator_id OR auth.uid() = opponent_id);

CREATE POLICY "Kullanıcılar maç oluşturabilir"
    ON matches FOR INSERT
    WITH CHECK (auth.uid() = opponent_id);

-- Match_questions için RLS
ALTER TABLE match_questions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Kullanıcılar match sorularını görebilir"
    ON match_questions FOR SELECT
    USING (
        match_id IN (
            SELECT id FROM matches
            WHERE creator_id = auth.uid() OR opponent_id = auth.uid()
        )
    );

-- Answers için RLS
ALTER TABLE answers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Kullanıcılar kendi cevaplarını görebilir"
    ON answers FOR SELECT
    USING (user_id = auth.uid());

CREATE POLICY "Kullanıcılar cevap verebilir"
    ON answers FOR INSERT
    WITH CHECK (user_id = auth.uid());

-- Notifications için RLS
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Kullanıcılar kendi bildirimlerini görebilir"
    ON notifications FOR SELECT
    USING (user_id = auth.uid());

-- ============================================
-- KURULUM TAMAMLANDI!
-- ============================================
-- Şimdi Table Editor'e git ve tabloları kontrol et:
-- ✓ challenges
-- ✓ matches
-- ✓ match_questions
-- ✓ answers
-- ✓ notifications
