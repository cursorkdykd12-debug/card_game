-- 카드 뒤집기 게임 초기 스키마
-- Supabase Auth와 연동할 경우 profiles 테이블 사용

-- 1. profiles (선택 - Auth 사용 시)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. game_scores (점수 기록, user_id는 익명 플레이 시 NULL 허용)
CREATE TABLE IF NOT EXISTS game_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  moves INTEGER NOT NULL,
  time_seconds INTEGER NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. 인덱스
CREATE INDEX IF NOT EXISTS idx_scores_difficulty_moves ON game_scores(difficulty, moves ASC);
CREATE INDEX IF NOT EXISTS idx_scores_difficulty_time ON game_scores(difficulty, time_seconds ASC);

-- 4. RLS 활성화
ALTER TABLE game_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- 5. RLS 정책: game_scores - 모든 사용자 읽기, 누구나 삽입 (익명 포함)
CREATE POLICY "game_scores_select" ON game_scores FOR SELECT USING (true);
CREATE POLICY "game_scores_insert" ON game_scores FOR INSERT WITH CHECK (true);

-- 6. profiles 정책 (Auth 사용 시)
CREATE POLICY "profiles_select" ON profiles FOR SELECT USING (true);
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE USING (auth.uid() = id);
