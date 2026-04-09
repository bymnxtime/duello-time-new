-- Duello Time - Database Schema
-- Supabase PostgreSQL

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE,
    phone TEXT,
    avatar_url TEXT,
    level INTEGER DEFAULT 1,
    total_points INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Games Table
CREATE TABLE games (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    mode TEXT NOT NULL CHECK (mode IN ('ben-bilirim', 'duello-ringi', 'zirve-yarisi', 'duello-date', 'beni-bul')),
    creator_id UUID REFERENCES users(id) ON DELETE CASCADE,
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'completed', 'expired')),
    settings JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE DEFAULT (NOW() + INTERVAL '24 hours'),
    completed_at TIMESTAMP WITH TIME ZONE
);

-- Players Table (oyuncular ve skorları)
CREATE TABLE players (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    game_id UUID REFERENCES games(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    player_name TEXT NOT NULL,
    score INTEGER DEFAULT 0,
    is_creator BOOLEAN DEFAULT FALSE,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(game_id, user_id)
);

-- Questions Table (oyun soruları)
CREATE TABLE questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    game_id UUID REFERENCES games(id) ON DELETE CASCADE,
    question_text TEXT NOT NULL,
    options JSONB, -- ["option1", "option2", "option3", "option4"]
    correct_index INTEGER,
    category TEXT,
    difficulty TEXT,
    created_by UUID REFERENCES users(id),
    order_index INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Turns Table (sıra sistemi)
CREATE TABLE turns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    game_id UUID REFERENCES games(id) ON DELETE CASCADE,
    question_id UUID REFERENCES questions(id) ON DELETE CASCADE,
    current_player_id UUID REFERENCES users(id),
    player_answer INTEGER,
    is_correct BOOLEAN,
    time_taken INTEGER, -- saniye
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Clues Table (Beni Bul modu için)
CREATE TABLE clues (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    game_id UUID REFERENCES games(id) ON DELETE CASCADE,
    clue_text TEXT NOT NULL,
    order_index INTEGER NOT NULL,
    revealed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Attempts Table (Beni Bul modu için tahminler)
CREATE TABLE attempts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    game_id UUID REFERENCES games(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id),
    guess TEXT NOT NULL,
    clue_index INTEGER NOT NULL,
    is_correct BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Leaderboard Table
CREATE TABLE leaderboard (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    mode TEXT NOT NULL,
    score INTEGER NOT NULL,
    rank INTEGER,
    game_id UUID REFERENCES games(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_games_creator ON games(creator_id);
CREATE INDEX idx_games_status ON games(status);
CREATE INDEX idx_games_mode ON games(mode);
CREATE INDEX idx_players_game ON players(game_id);
CREATE INDEX idx_players_user ON players(user_id);
CREATE INDEX idx_questions_game ON questions(game_id);
CREATE INDEX idx_turns_game ON turns(game_id);
CREATE INDEX idx_leaderboard_user ON leaderboard(user_id);
CREATE INDEX idx_leaderboard_mode ON leaderboard(mode);

-- Row Level Security (RLS) Policies

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE games ENABLE ROW LEVEL SECURITY;
ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE turns ENABLE ROW LEVEL SECURITY;
ALTER TABLE clues ENABLE ROW LEVEL SECURITY;
ALTER TABLE attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE leaderboard ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Users can view their own profile" ON users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON users
    FOR UPDATE USING (auth.uid() = id);

-- Games policies
CREATE POLICY "Anyone can view games" ON games
    FOR SELECT TO authenticated USING (true);

CREATE POLICY "Users can create games" ON games
    FOR INSERT TO authenticated WITH CHECK (auth.uid() = creator_id);

CREATE POLICY "Creator can update their games" ON games
    FOR UPDATE TO authenticated USING (auth.uid() = creator_id);

-- Players policies
CREATE POLICY "Players can view game participants" ON players
    FOR SELECT TO authenticated USING (true);

CREATE POLICY "Players can join games" ON players
    FOR INSERT TO authenticated WITH CHECK (true);

-- Questions policies
CREATE POLICY "Players can view questions in their games" ON questions
    FOR SELECT TO authenticated USING (
        EXISTS (
            SELECT 1 FROM players
            WHERE players.game_id = questions.game_id
            AND players.user_id = auth.uid()
        )
    );

CREATE POLICY "Creators can add questions" ON questions
    FOR INSERT TO authenticated WITH CHECK (
        EXISTS (
            SELECT 1 FROM games
            WHERE games.id = questions.game_id
            AND games.creator_id = auth.uid()
        )
    );

-- Turns policies
CREATE POLICY "Players can view turns in their games" ON turns
    FOR SELECT TO authenticated USING (
        EXISTS (
            SELECT 1 FROM players
            WHERE players.game_id = turns.game_id
            AND players.user_id = auth.uid()
        )
    );

CREATE POLICY "Players can submit their turns" ON turns
    FOR INSERT TO authenticated WITH CHECK (
        current_player_id = auth.uid()
    );

-- Leaderboard policies
CREATE POLICY "Anyone can view leaderboard" ON leaderboard
    FOR SELECT TO authenticated USING (true);

-- Functions

-- Update user stats after game
CREATE OR REPLACE FUNCTION update_user_stats()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE users
    SET total_points = (
        SELECT COALESCE(SUM(score), 0)
        FROM players
        WHERE user_id = NEW.user_id
    )
    WHERE id = NEW.user_id;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_user_stats_trigger
AFTER INSERT OR UPDATE ON players
FOR EACH ROW
EXECUTE FUNCTION update_user_stats();

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Expire old games
CREATE OR REPLACE FUNCTION expire_old_games()
RETURNS void AS $$
BEGIN
    UPDATE games
    SET status = 'expired'
    WHERE expires_at < NOW()
    AND status = 'active';
END;
$$ LANGUAGE plpgsql;

-- Sample data (optional - for testing)
-- INSERT INTO users (username, email) VALUES
-- ('DemoUser', 'demo@duellotime.com'),
-- ('TestUser', 'test@duellotime.com');

-- Grant permissions
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
