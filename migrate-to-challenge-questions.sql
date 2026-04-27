-- Düello Ring sistemini güncelle: match_questions -> challenge_questions

-- Eski tabloyu kaldır
DROP TABLE IF EXISTS match_questions;

-- Yeni challenge_questions tablosunu oluştur
CREATE TABLE IF NOT EXISTS challenge_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    challenge_id UUID REFERENCES challenges(id) ON DELETE CASCADE,
    question_index INTEGER NOT NULL,
    question TEXT NOT NULL,
    options JSONB NOT NULL,
    correct_answer INTEGER NOT NULL,
    UNIQUE(challenge_id, question_index)
);

-- İndeks ekle
CREATE INDEX IF NOT EXISTS idx_challenge_questions ON challenge_questions(challenge_id);

-- Matches tablosunda current_turn'u nullable yap (aynı anda oynanabilir)
ALTER TABLE matches ALTER COLUMN current_turn DROP NOT NULL;
