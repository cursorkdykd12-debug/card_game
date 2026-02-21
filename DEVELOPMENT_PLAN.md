# 카드 뒤집기 게임 개발 계획 (Sequential Thinking)

## 1. 게임 개요 및 핵심 요구사항

### 1.1 게임 정의
- **장르**: 메모리 매칭 게임 (Memory/Concentration Game)
- **목표**: 뒤집힌 카드 쌍을 기억하여 모두 맞추는 것
- **난이도**: 카드 개수로 조절 (쉬움: 8장/4쌍, 보통: 12장/6쌍, 어려움: 16장/8쌍)

### 1.2 핵심 기능 범위
1. **오프라인 플레이**: 로그인 없이 즉시 게임 가능
2. **온라인 기능**: Supabase 연동 시 점수 저장, 리더보드, 사용자 인증
3. **반응형 UI**: 모바일/데스크톱 모두 지원

---

## 2. 기술 스택 결정 (Sequential Reasoning)

### Step 2.1: "간단한 웹 기술" 해석
- **선택지 A**: Vanilla HTML/CSS/JS → 가장 단순, 의존성 없음
- **선택지 B**: React/Vue 등 SPA → 구조화에 유리, 번들러 필요
- **선택지 C**: Vite + Vanilla JS → 현대적 도구, 간단한 설정

**결정**: **Vite + Vanilla JS** (또는 HTML 단일 페이지)
- 이유: 빠른 개발 환경, ES 모듈 지원, Supabase SDK와 호환
- 프레임워크 없이 순수 JS로 충분히 구현 가능

### Step 2.2: Supabase 사용 범위
- **인증**: Supabase Auth (이메일/소셜 로그인)
- **데이터**: PostgreSQL 기반
  - `profiles` — 사용자 프로필
  - `scores` — 게임 점수 (시도 횟수, 걸린 시간)
  - `leaderboard` — 리더보드 조회용 뷰

---

## 3. 데이터베이스 스키마 설계

### 3.1 테이블 구조

```sql
-- 1. profiles (Supabase Auth와 연동)
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. game_scores (점수 기록)
CREATE TABLE game_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  moves INTEGER NOT NULL,           -- 시도 횟수 (낮을수록 좋음)
  time_seconds INTEGER NOT NULL,   -- 걸린 시간(초)
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. 인덱스 (리더보드 조회 최적화)
CREATE INDEX idx_scores_difficulty_moves ON game_scores(difficulty, moves ASC);
CREATE INDEX idx_scores_difficulty_time ON game_scores(difficulty, time_seconds ASC);
```

### 3.2 RLS (Row Level Security) 정책
- `profiles`: 본인만 읽기/수정
- `game_scores`: 모든 사용자 읽기, 본인만 INSERT

---

## 4. 기능 모듈 분할 (Sequential)

### Phase 1: 코어 게임 로직 (DB 미연동)
| 순서 | 모듈 | 설명 | 의존성 |
|------|------|------|--------|
| 1.1 | 카드 덱 생성 | 쌍 단위로 카드 배열 생성, 셔플 | 없음 |
| 1.2 | 카드 플립 애니메이션 | CSS 3D transform 또는 transition | 없음 |
| 1.3 | 매칭 로직 | 2장 뒤집기 → 비교 → 일치/불일치 처리 | 1.1 |
| 1.4 | 게임 종료 감지 | 모든 쌍 매칭 시 승리 | 1.3 |
| 1.5 | 난이도 선택 UI | easy/medium/hard 선택 | 1.1 |

### Phase 2: UI/UX
| 순서 | 모듈 | 설명 | 의존성 |
|------|------|------|--------|
| 2.1 | 그리드 레이아웃 | 카드 개수에 따른 반응형 그리드 | - |
| 2.2 | 점수 표시 | 이동 횟수, 타이머 | 1.3, 1.4 |
| 2.3 | 재시작/새 게임 | 상태 초기화 | Phase 1 전체 |

### Phase 3: Supabase 연동
| 순서 | 모듈 | 설명 | 의존성 |
|------|------|------|--------|
| 3.1 | Supabase 초기화 | 프로젝트 설정, 클라이언트 생성 | Supabase 프로젝트 |
| 3.2 | Auth (선택) | 로그인/회원가입 UI | 3.1 |
| 3.3 | 점수 저장 | 게임 종료 시 `game_scores` INSERT | 1.4, 3.1 |
| 3.4 | 리더보드 | difficulty별 TOP N 조회 | 3.3 |

### Phase 4: 최종 마무리
| 순서 | 모듈 | 설명 |
|------|------|------|
| 4.1 | 오프라인 모드 | 로그인 없이 로컬 플레이 가능하도록 분기 |
| 4.2 | 반응형 테스트 | 모바일/태블릿 뷰포트 확인 |
| 4.3 | 접근성 | 키보드 네비게이션, ARIA 라벨 |

---

## 5. 파일 구조 제안

```
card_game/
├── index.html
├── package.json
├── vite.config.js
├── .env.example          # SUPABASE_URL, SUPABASE_ANON_KEY
├── src/
│   ├── main.js           # 진입점
│   ├── game/
│   │   ├── deck.js       # 덱 생성, 셔플
│   │   ├── match.js      # 매칭 로직
│   │   └── state.js      # 게임 상태 관리
│   ├── ui/
│   │   ├── cards.js      # 카드 렌더링
│   │   ├── grid.js       # 그리드 레이아웃
│   │   └── overlay.js    # 모달, 리더보드
│   ├── supabase/
│   │   ├── client.js     # Supabase 클라이언트
│   │   ├── auth.js       # 인증 헬퍼
│   │   └── scores.js     # 점수 CRUD
│   └── styles/
│       └── main.css
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql
└── public/
    └── (카드 이미지 또는 이모지/아이콘)
```

---

## 6. 구현 순서 (Recommended)

1. **Day 1**: HTML/CSS 골격 + 카드 덱 생성 + 기본 플립 애니메이션
2. **Day 2**: 매칭 로직 + 게임 종료 + 난이도 선택 + 점수/타이머 표시
3. **Day 3**: Supabase 프로젝트 생성 + 마이그레이션 적용 + 점수 저장 API
4. **Day 4**: 리더보드 UI + (선택) 인증 + 오프라인 분기 처리

---

## 7. 기술적 고려사항

### 7.1 카드 데이터 표현
- 이미지: `public/cards/` 폴더에 1.png ~ 8.png
- 또는 이모지/유니코드: 🐶🐱🐭🐹🐰🦊🐻🐼 (폰트 의존성 없음)
- 또는 CSS로 카드 뒷면만 스타일링 (가장 단순)

### 7.2 상태 관리
- 전역 객체 또는 `CustomEvent` 기반 이벤트 버스
- 복잡도 낮음 → Redux 등 불필요

### 7.3 Supabase 프로젝트
- `list_projects`로 기존 프로젝트 확인
- 없으면 `create_project` 또는 Supabase 대시보드에서 생성
- `.env`에 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` 설정

---

## 8. 체크리스트

- [ ] Vite 프로젝트 초기화
- [ ] 카드 덱 생성 및 셔플 로직
- [ ] CSS 플립 애니메이션
- [ ] 매칭/게임 종료 로직
- [ ] 난이도 선택 및 그리드 크기 조절
- [ ] Supabase 프로젝트 생성/연결
- [ ] DB 마이그레이션 적용
- [ ] 점수 저장 API
- [ ] 리더보드 UI
- [ ] (선택) Auth 연동
- [ ] 반응형 및 접근성 검토

---

*이 계획서는 Sequential Thinking 방식으로 의존성 순서를 고려해 작성되었습니다.*
