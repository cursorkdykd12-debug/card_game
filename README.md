# 🃏 카드 뒤집기 게임 (메모리 매칭)

간단한 웹 기반 메모리 매칭 게임입니다. Supabase를 사용해 점수 저장 및 리더보드 기능을 제공합니다.

## 실행 방법

```bash
npm install
npm run dev
```

브라우저에서 http://localhost:5173/ 접속

## 빌드

```bash
npm run build
npm run preview   # dist 폴더 미리보기
```

## 기능

- **난이도 선택**: 쉬움(4쌍), 보통(6쌍), 어려움(8쌍)
- **카드 플립 애니메이션**: 3D 뒤집기 효과
- **점수 기록**: 이동 횟수 + 타이머
- **Supabase 연동**: 점수 저장, 리더보드

## Supabase 설정

`.env` 파일이 이미 설정되어 있습니다 (card-flip-game 프로젝트). 다른 프로젝트를 사용하려면:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## 프로젝트 구조

```
src/
├── game/       # 덱, 매칭, 상태 관리
├── ui/         # 카드 렌더링
├── supabase/   # 클라이언트, 점수 API
└── styles/     # CSS
```
