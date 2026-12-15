# what 2 eat — 인수인계 가이드

D2SF 지하식당(화재서초) 주간 식단을 보여주는 사이트 **what 2 eat** 의 인수인계 문서입니다.
새로 맡는 팀이 이 문서 하나로 **운영 · 식단 업데이트 · 배포**를 이어갈 수 있도록 정리했습니다.

- 사이트: https://what2eat-d2sf.vercel.app/
- 기술: Vite + React + Tailwind CSS v3 (정적 사이트) · Vercel 배포 · Supabase(채팅, 선택)
- 이 문서 외 참고: [README.md](README.md)(개발/데이터 형식), [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md), [.github/scripts/menu-sync/README.md](.github/scripts/menu-sync/README.md)(자동 업데이트)

---

## 1. 무엇을 넘겨받나

| 구성 요소 | 위치 | 들어 있는 것 | 인수 방법 |
|---|---|---|---|
| 코드 | GitHub 저장소 | 소스, 식단 데이터, 자동 업데이트 워크플로우 | 저장소 Transfer ownership |
| 호스팅 · 주소 | Vercel 프로젝트 | `what2eat-d2sf.vercel.app`, 환경변수 | 프로젝트 Transfer (또는 새 프로젝트로 재연결) |
| 채팅 DB (선택) | Supabase 프로젝트 | 실시간 채팅 · 할로윈 랭킹 테이블 | 프로젝트 Transfer, 또는 새로 만들고 SQL 실행 |
| 자동 업데이트 (선택) | GitHub Actions | 매주 월 11:00 · 목 18:00 KST 실행 | **인수 팀 자신의 키**로 Secrets 등록 |

> 채팅 · 자동 업데이트는 **없어도 사이트는 정상 동작**합니다. 키가 없으면 해당 기능만 자동으로 숨겨지거나 휴면합니다.

---

## 2. 인계 체크리스트

### 넘겨주는 쪽 (전 운영팀)
- [ ] 저장소 **Actions Secrets 삭제**: `SLACK_BOT_TOKEN`, `SLACK_CHANNEL_ADMIN`, `SLACK_CHANNEL_NOTICE`, `SITE_URL` (+ 있으면 `ANTHROPIC_API_KEY`, `GDRIVE_SA_KEY`, `GDRIVE_FOLDER_ID`). 원본 쪽(슬랙 앱 등)에서도 폐기.
- [ ] Supabase 채팅 기록을 넘길지 결정 (넘기지 않으면 테이블 비우기 또는 새 프로젝트로 시작)
- [ ] GitHub 저장소 → **Settings → General → Danger Zone → Transfer ownership** → 인수 팀 계정/조직
- [ ] Vercel 프로젝트 → **Settings → General → Transfer Project** → 인수 팀 Vercel 팀
- [ ] (데이터 유지 시) Supabase → **Project Settings → General → Transfer project** → 인수 팀 조직
- [ ] 인수 팀이 직접 배포에 성공한 것을 확인한 뒤, 모든 서비스에서 본인 계정 권한 제거

### 넘겨받는 쪽 (인수 팀)
- [ ] 저장소 이전 수락 → 로컬에서 `npm install && npm run dev` 동작 확인
- [ ] Vercel 프로젝트 수락 → **Settings → Git** 에서 이전된 저장소로 연결돼 있는지 확인 (끊겼다면 재연결)
- [ ] Vercel **Environment Variables** 확인: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (채팅 쓸 때만)
- [ ] main 에 아무 커밋이나 push → Vercel 자동 배포 확인
- [ ] (선택) 자동 업데이트용 Secrets 등록 → [5-2](#5-2-자동-업데이트-선택)
- [ ] 사이트 하단 출처 문구 · 크레딧을 팀에 맞게 수정 → [6](#6-운영팀이-바꾸면-되는-곳)

---

## 3. 로컬 개발

```bash
npm install        # 최초 1회 (puppeteer 가 Chromium 을 함께 받습니다)
npm run dev        # http://localhost:5173
npm run build      # 정적 빌드 → dist/
```

채팅까지 로컬에서 보려면 `.env.example` 을 `.env.local` 로 복사해 Supabase 두 값을 넣으세요.

---

## 4. 폴더 지도 (자주 만지는 곳)

```
src/
├─ data/
│  ├─ menu-2026-wNN.js     # 주차별 식단 데이터 (한 주 = 한 파일)
│  └─ index.js             # 주차 목록 등록 (최신 주차를 맨 앞에)
├─ components/
│  ├─ Header.jsx           # 상단 그린 바 · 주차 선택 · Chat 버튼
│  ├─ WeeklyLunchMenu.jsx  # 식단표 본문 · 하단 출처/크레딧 문구
│  ├─ WelcomePopup.jsx     # 방문 환영 팝업 (주 1회, 시즌별 변형)
│  └─ ChatPanel.jsx        # 실시간 채팅 (Supabase 키 있을 때만)
├─ lib/
│  ├─ season.js            # 크리스마스 시즌 기간 (11/27~12/31)
│  ├─ halloween.js         # 할로윈 이벤트 기간 · 상품 문구
│  └─ weekDates.js         # 오늘 날짜로 "이번 주" 판단
└─ theme.js                # 색상 · 유형 칩 · 태그 배지
generate-og.mjs            # 링크 미리보기(OG) 이미지 생성 → public/og/
api/og.js                  # 오늘 날짜에 맞는 OG 이미지를 골라 주는 Vercel 함수
supabase/                  # 채팅 · 랭킹 DB 스키마 (SQL)
.github/workflows/menu-auto-update.yml   # 식단 자동 업데이트
```

---

## 5. 매주 식단 올리기

### 5-1. 수동 (기본)
1. 직전 주 파일(예: `src/data/menu-2026-w28.js`)을 복사해 다음 번호로 만듭니다 (`menu-2026-w29.js`).
2. 식단표 이미지를 보고 `days`, `sets`, `staticTakeout`, `week`(id · label · range)를 고칩니다.
   - 형식: `S(식사, 요일, 코너, 가격, 유형, [[메뉴명, kcal], ...], 태그?, 사이드여부?)`
   - 유형: `한식` `중식` `일식` `양식` `분식` `기타`
   - 태그: `단가`(단가 10,500) · `건강` · `welgreen` · `맛집` · `수산물` — 목록은 `src/theme.js` 의 `TAG`
   - kcal 은 1인분 **추정치**입니다.
3. `src/data/index.js` 에 import 하고 `weeks` 배열 **맨 앞**에 추가합니다.
4. `npm run og` → 링크 미리보기 이미지 생성 (`public/og/<id>.png`, `manifest.json`, `index.html` 캐시버스터 자동 갱신)
   - 이 명령은 **예전 주차 이미지도 전부 다시 그립니다.** 바뀐 예전 주차 PNG 는 되돌리고(`git checkout -- public/og/<예전id>.png`) 새 주차 파일만 커밋하면 diff 가 깔끔합니다.
5. `npm run build` 로 확인 → 커밋 · push → Vercel 이 자동 배포합니다.

> 다음 주 식단을 미리 넣어도 됩니다. 처음 열리는 주차와 OG 이미지는 **오늘 날짜(KST)** 기준으로 정해져서, 그 주가 오기 전까지는 이번 주가 먼저 보입니다.

> Claude Code 같은 코딩 에이전트에게 식단표 이미지를 주고 "이번 주 식단 업데이트해줘"라고 하면 위 과정을 그대로 수행합니다. 이미지가 흐리면 일부 메뉴명은 꼭 원본과 대조하세요.

### 5-2. 자동 업데이트 (선택)
Google Drive 폴더에 올라온 최신 식단 이미지를 Claude 로 판독해 **검토 없이 main 에 바로 반영**하고, Slack 으로 알립니다.
현재는 키가 없어 **휴면 상태**입니다(실행돼도 아무것도 하지 않음). 쓰려면 인수 팀의 키로 아래 Secrets 를 등록하세요.

| Secret | 필수 | 내용 |
|---|---|---|
| `ANTHROPIC_API_KEY` | 필수 | 인수 팀의 Anthropic API 키 (사용량만큼 과금) |
| `GDRIVE_SA_KEY` | 필수 | 구글 서비스 계정 JSON 키 전체 |
| `GDRIVE_FOLDER_ID` | 필수 | 식단 이미지가 올라오는 Drive 폴더 ID (서비스 계정에 뷰어 공유) |
| `SLACK_BOT_TOKEN` | 선택 | 알림용 슬랙 봇 토큰 (`chat:write`) |
| `SLACK_CHANNEL_ADMIN` / `SLACK_CHANNEL_NOTICE` | 선택 | 관리자 / 공지 채널 ID |
| `SITE_URL` | 선택 | 공지에 붙일 사이트 주소 |

자세한 발급 방법: [.github/scripts/menu-sync/README.md](.github/scripts/menu-sync/README.md)
자동 판독 오차가 그대로 게시될 수 있으니 관리자 채널 알림으로 꼭 확인하세요.
쓰지 않을 거라면 `.github/workflows/menu-auto-update.yml` 을 지우거나 Actions 탭에서 Disable 해도 됩니다.

> `AUTOUPDATE.md` 는 예전 클라우드 루틴용 절차서입니다. 지금 자동 업데이트는 위 GitHub Actions 가 담당합니다.

---

## 6. 운영팀이 바꾸면 되는 곳

| 바꿀 것 | 파일 |
|---|---|
| 하단 출처 문구(Slack 채널명 등) · 크레딧 | `src/components/WeeklyLunchMenu.jsx` (파일 끝 `<footer>` 와 그 아래 `<p>`) |
| 헤더 타이틀 · 배지 문구 | `src/components/Header.jsx` |
| 환영 팝업 문구 · 업데이트 공지 | `src/components/WelcomePopup.jsx` (`MESSAGES`, `UPDATE`, `UPDATE_VERSION`) |
| 링크 미리보기 제목 · 설명 | `index.html` 의 `og:*` / `twitter:*` 메타 |
| 브랜드 색 | `src/theme.js` 의 `BRAND` |

---

## 7. 시즌 기능 (날짜로 자동 켜짐/꺼짐)

| 기능 | 기간 | 조정 위치 |
|---|---|---|
| 크리스마스 (눈송이 · 캔디케인 띠 · 산타 환영 팝업) | 2026-11-27 ~ 2026-12-31 KST, 이후 자동 종료 | `src/lib/season.js` 의 `START` / `END` |
| 할로윈 (호박 게임 · 랭킹) | 2026-10-23 ~ 10-31 (종료됨) | `src/lib/halloween.js` + `supabase/halloween.sql` 마감 시각 |

내년에 다시 쓰려면 기간 날짜만 바꾸면 됩니다. 미리보기: 주소 뒤에 `?xmas=1` / `?halloween=1`.

---

## 8. 알아둘 점

- 저장소는 **공개(public)** 입니다. 키 · 개인정보를 커밋하지 마세요. (Supabase `anon` 키는 공개 전제라 괜찮지만 `service_role` 키는 절대 넣지 마세요.)
- git 기록에는 이전 운영자의 커밋 이름이 남아 있습니다. 동작과는 무관합니다.
- 칼로리는 추정치이고, 원산지 표기는 식단표 원문을 옮긴 것입니다. 정확한 정보는 식당 게시물이 기준입니다.
