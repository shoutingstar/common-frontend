# common-frontend

React 19 + TypeScript + Vite 프론트엔드.
백엔드는 별도 저장소: https://github.com/shoutingstar/common-backend
(전자정부 표준프레임워크 5.0.0 / Spring Boot 3.5.6 / MyBatis / PostgreSQL 17)

```
common-frontend
├─ src
│  ├─ api
│  │  ├─ client.ts     fetch 래퍼 (에러 메시지 파싱 포함)
│  │  └─ todos.ts      API 호출 + 타입 정의
│  ├─ App.tsx          백엔드 연결 상태 + Todo 샘플 화면
│  └─ main.tsx
├─ vite.config.ts      /api → http://localhost:8080 dev proxy
└─ .env.example
```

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
- API 호출은 `src/api/client.ts` 의 `api.get/post/put/delete` 를 통해서 한다.
  백엔드가 에러 본문에 담아 주는 `message` 를 꺼내 `ApiError` 로 던진다.

## 화면

- **백엔드 연결 상태** — `/api/health` 를 호출해 상태·앱 이름·시각을 보여 준다.
- **Todo 샘플** — 백엔드의 `/api/todos` CRUD 를 그대로 사용한다.
  실제 도메인 작업을 시작할 때 `src/api/todos.ts` 와 `App.tsx` 를 교체하면 된다.
