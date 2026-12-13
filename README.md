# common-frontend

React 19 + TypeScript + Vite 프론트엔드.
백엔드는 별도 저장소: https://github.com/shoutingstar/common-backend
(전자정부 표준프레임워크 5.0.0 / Spring Boot 3.5.6 / MyBatis / PostgreSQL 17)

```
common-frontend
├─ src
│  ├─ cmn                공통 영역 (CLAUDE.md 2항)
│  │  ├─ components      공통 컴포넌트 (HealthCard)
│  │  ├─ services        apiClient(fetch 래퍼), healthService
│  │  ├─ types           공통 타입
│  │  └─ styles          index.css(전역), app.css(레이아웃·카드·버튼)
│  ├─ App.tsx            화면 조립
│  └─ main.tsx
├─ vite.config.ts        /api → http://localhost:8080 dev proxy
└─ .env.example
```

업무 화면은 `src/<업무명>/` 디렉터리를 만들어 추가한다 (`components` / `services` / `types` / `styles`).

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

- **백엔드 연결 상태** — `/api/health` 를 호출해 상태·앱 이름·시각을 보여 준다.

업무 화면은 아직 없다. 추가할 때는 `src/<업무명>/` 디렉터리를 만들고 `App.tsx` 에서 조립한다.
