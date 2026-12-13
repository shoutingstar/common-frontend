# common-frontend

React 19 + TypeScript + Vite 프론트엔드.
백엔드는 별도 저장소: https://github.com/shoutingstar/common-backend
(전자정부 표준프레임워크 5.0.0 / Spring Boot 3.5.6 / MyBatis / PostgreSQL 17)

```
common-frontend
├─ src
│  ├─ cmn                공통 영역 (CLAUDE.md 2항)
│  │  ├─ components      ui/(shadcn), LoginPage, HomePage, ProtectedRoute, HealthCard
│  │  ├─ hooks           useAuth (AuthProvider / 세션 상태)
│  │  ├─ services        apiClient(fetch 래퍼), authService, healthService
│  │  ├─ types           auth, health
│  │  ├─ utils           cn (Tailwind 클래스 병합)
│  │  └─ styles          index.css (Tailwind v4 + shadcn 테마 변수)
│  ├─ App.tsx            라우터 + AuthProvider
│  └─ main.tsx
├─ components.json       shadcn/ui 설정
├─ vite.config.ts        @ 별칭, tailwind 플러그인, /api dev proxy
└─ .env.example
```

업무 화면은 `src/<업무명>/` 디렉터리를 만들어 추가한다 (`components` / `services` / `types`).

## 요구 사항

- Node.js 20 이상 (개발 환경 기준 26 LTS)
- 백엔드가 `http://localhost:8080` 에서 떠 있어야 화면이 정상 동작한다

## 실행 (http://localhost:5173)

```powershell
npm install
```

```powershell
npm run dev
```

빌드 / 린트:

```powershell
npm run build
```

```powershell
npm run lint
```

## 백엔드 연동

- `/api` 로 시작하는 요청은 Vite dev server 가 `http://localhost:8080` 으로 프록시한다
  (`vite.config.ts`). 개발 중에는 동일 출처가 되므로 CORS 설정이 필요 없다.
- 다른 호스트의 백엔드를 쓰려면 `.env.example` 을 복사해 `.env.local` 을 만들고
  `VITE_API_BASE_URL` 을 지정한다. 비워 두면 프록시를 탄다.
- API 호출은 `src/cmn/services/apiClient.ts` 의 `api.get/post/put/delete` 를 통해서 한다.
  백엔드가 에러 본문에 담아 주는 `message` 를 꺼내 `ApiError` 로 던진다.

## 화면

| 경로 | 화면 | 인증 |
| --- | --- | --- |
| `/login` | 로그인 | 불필요 (로그인 상태면 `/` 로 보냄) |
| `/` | 홈 (백엔드 연결 상태 + 로그아웃) | 필요 |

- UI 는 Tailwind CSS v4 + shadcn/ui 로 만든다. 컴포넌트는 `src/cmn/components/ui` 에 있다.
- 새 shadcn 컴포넌트 추가: `npx shadcn@latest add <name>`

## 로그인

- 토큰은 서버가 **httpOnly 쿠키**로 내려주므로 프론트에서 토큰을 저장하거나 헤더에 싣지 않는다.
  `fetch` 는 같은 출처(dev 는 프록시)라 쿠키가 자동으로 실린다.
- 세션 상태는 `cmn/hooks/useAuth` 의 `AuthProvider` 가 들고 있다.
  새로고침하면 `/api/auth/me` 로 복구하고, 401 이면 `/api/auth/refresh` 를 한 번 시도한다.
- 로그인 안 한 상태로 보호 화면에 들어가면 `ProtectedRoute` 가 `/login` 으로 돌려보낸다.
- 계정이 없으면 백엔드의 `POST /api/auth/signup` 으로 먼저 만든다.
