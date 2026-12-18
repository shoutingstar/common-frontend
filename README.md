# common-frontend

React 19 + TypeScript + Vite 프론트엔드.
백엔드는 별도 저장소: https://github.com/shoutingstar/common-backend
(전자정부 표준프레임워크 5.0.0 / Spring Boot 3.5.6 / MyBatis / PostgreSQL 17)

```
common-frontend
├─ src
│  ├─ cmn                        공통 영역 (CLAUDE.md 2항)
│  │  ├─ components              횡단 UI — ui/(shadcn), icons
│  │  ├─ services                apiClient (fetch 래퍼)
│  │  ├─ utils                   cn (Tailwind 클래스 병합)
│  │  ├─ styles                  index.css (Tailwind v4 + shadcn 테마 변수)
│  │  ├─ login                   로그인 화면, useAuth, ProtectedRoute, AdminRoute
│  │  ├─ layout                  AppLayout (사이드바 + 헤더)
│  │  ├─ menu                    내 메뉴 조회, 메뉴 타입
│  │  ├─ health                  백엔드 연결 상태
│  │  └─ home                    로그인 후 첫 화면
│  ├─ system                     시스템 관리 업무
│  │  └─ menu                    메뉴관리 화면 (MenuManagePage + 탭 4개, systemService, menuTree)
│  ├─ App.tsx                    라우터 + AuthProvider
│  └─ main.tsx
├─ scripts
│  └─ fix-ui-imports.mjs         shadcn add 뒤 import 경로 교정 (npm run ui:fix)
├─ components.json               shadcn/ui 설정
├─ vite.config.ts                @ 별칭, tailwind 플러그인, /api dev proxy
└─ .env.example
```

`cmn` 과 업무 디렉터리 모두 **기능 폴더가 먼저**고, 그 아래에 `components` / `hooks` /
`services` / `types` / `utils` 중 필요한 것만 둔다. 백엔드 저장소와 같은 기준이다.

```
<기능명>/
├─ components/   화면·조각
├─ hooks/        그 기능 전용 Hook
├─ services/     API 호출
├─ types/        타입
└─ utils/        헬퍼
```

업무 화면은 `src/<업무명>/<기능명>/` 으로 추가한다.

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

| 경로 | 화면 | 권한 |
| --- | --- | --- |
| `/login` | 로그인 | 없음 |
| `/signup` | 회원가입 | 없음 |
| `/find-id` | 아이디 찾기 | 없음 |
| `/reset-password` | 비밀번호 찾기(재설정) | 없음 |
| `/` | 홈 (백엔드 연결 상태) | 로그인 |
| `/mypage` | 마이페이지 | 로그인 |
| `/system/menu` | 메뉴관리 | 관리자 |

- 로그인하면 좌측 사이드바에 내 권한으로 볼 수 있는 메뉴가 뜬다.
  메뉴 목록은 서버(`GET /api/menus/my`)가 권한에 맞춰 걸러서 준다.
- UI 는 Tailwind CSS v4 + shadcn/ui 로 만든다. 컴포넌트는 `src/cmn/components/ui` 에 있다.
- 새 shadcn 컴포넌트: `npm run ui:add -- <name>` 한 뒤 **반드시** `npm run ui:fix` 를 돌린다.

## 회원가입

로그인 화면의 `회원가입` 으로 들어간다 (`/signup`). 화면은 두 단계다.

1. **필수정보 수집·이용 동의** — 체크해야 `동의하고 계속` 이 눌린다.
2. **정보 입력** — 아이디·이름·비밀번호·이메일·휴대전화·주소·집전화(선택)

`신청` 을 누르려면 **아이디 중복확인**과 **이메일 인증**이 끝나 있어야 한다.
아이디나 이메일을 고치면 그 결과는 무효가 되어 다시 해야 한다.

| 항목 | 설명 |
| --- | --- |
| 비밀번호 | `src/cmn/login/utils/password.ts` 의 규칙. 서버 `PasswordPolicy` 와 같은 기준이다 |
| 이메일 인증 | `인증요청` → 6자리 코드 → `확인`. 코드는 10분간 쓸 수 있다 |
| 주소 | `주소 검색` 으로 우편번호·주소를 채우고 상세주소만 직접 적는다 |

### 개발 중 이메일 인증코드 확인

백엔드가 메일을 보내지 않고 **서버 로그에만** 코드를 남긴다. 콘솔에서 이 줄을 찾는다.

```
WARN ... LogEmailSender : [개발용] 메일을 보내지 않고 인증코드를 로그에만 남긴다. email=..., code=123456
```

### 주소 검색

카카오(다음) 우편번호 서비스를 쓴다. 승인키나 가입이 필요 없다.
`src/cmn/login/utils/postcode.ts` 가 처음 검색할 때 스크립트를 한 번만 내려받고,
`src/cmn/login/components/PostcodeDialog.tsx` 모달 안에 검색 UI 를 끼워 넣는다.
팝업으로 띄우지 않는 건 브라우저 차단 설정에 걸릴 수 있어서다.

모달은 닫기(X)나 배경 클릭으로 닫는다. 검색 UI 가 교차 출처 iframe 이라
그 안에 포커스가 있으면 ESC 는 듣지 않는다.

## 아이디 찾기 · 비밀번호 찾기

로그인 화면 아래 `아이디 찾기` / `비밀번호 찾기` 링크로 들어간다. 둘 다 이메일 인증을 거친다.

| 화면 | 흐름 |
| --- | --- |
| `/find-id` | 이메일 인증 → 아이디를 보여 주고 `로그인으로 돌아가기` |
| `/reset-password` | 이메일 인증 → 새 비밀번호·확인 입력 → `재설정` / `취소` |

이메일 + 인증코드 입력은 회원가입과 같은 `EmailVerifyField` 를 쓴다.
`purpose` 만 다르게 넘긴다 (`SIGNUP` / `FIND_ID` / `RESET_PW`).
가입은 아직 안 쓴 이메일이어야 하고, 찾기·재설정은 반대로 가입된 이메일이어야 한다.

인증에 쓴 코드는 화면이 들고 있다가 찾기·재설정 요청에 같이 보낸다.
서버가 그 코드를 다시 확인하므로, 화면의 "인증했다" 표시만으로는 통과하지 않는다.

비밀번호를 바꾸면 그 계정의 로그인이 모든 기기에서 끊긴다.

## 마이페이지

로그인한 뒤 머리말의 자기 이름을 누르면 `/mypage` 로 간다. 탭 두 개다.

### 내 정보

- **프로필 사진** — JPG / PNG / GIF / WEBP, 2MB 까지. 올리면 바로 바뀌고 쓰던 사진은 지워진다.
  SVG 는 받지 않는다 (스크립트를 넣을 수 있어서다).
- **기본 정보** — 이름, 휴대전화번호, 주소(검색), 상세주소, 집전화번호(선택).
  아이디와 이메일은 보여 주기만 한다.
- 주소 검색은 회원가입과 같은 모달(`PostcodeDialog`)을 쓴다.
- 이름을 바꾸면 머리말에 보이는 이름도 같이 바뀐다.

### 비밀번호 변경

이메일 인증이 아니라 **기존 비밀번호**로 본인을 확인한다. 이미 로그인한 사람이기 때문이다.
새 비밀번호 규칙은 회원가입·재설정과 같다.

바꾸고 나면 **쓰던 기기를 포함해 모든 로그인이 끊긴다.** 화면이 그 사실을 알리고
로그인 화면으로 보낸다. 끊는 쪽이 안전해서 일부러 이렇게 두었다.

## 새 화면 추가하기

1. `src/<업무명>/<기능명>/components/` 에 화면을 만든다.
2. `App.tsx` 라우터에 경로를 등록한다.
3. 메뉴관리 화면 `프로그램` 탭에서 **2번과 같은 경로**로 프로그램을 등록한다.
4. `메뉴` 탭에서 메뉴를 만들고 그 프로그램을 연결한다.
5. `권한별 메뉴` 탭에서 어떤 권한이 이 메뉴를 볼지 체크한다.

라우터 경로와 프로그램 URL 이 다르면 메뉴를 눌러도 이동하지 않는다.

## 로그인

- 토큰은 서버가 **httpOnly 쿠키**로 내려주므로 프론트에서 토큰을 저장하거나 헤더에 싣지 않는다.
  `fetch` 는 같은 출처(dev 는 프록시)라 쿠키가 자동으로 실린다.
- 세션 상태는 `cmn/login/hooks/useAuth` 의 `AuthProvider` 가 들고 있다.
  새로고침하면 `/api/auth/me` 로 복구하고, 401 이면 `/api/auth/refresh` 를 한 번 시도한다.
- 로그인 안 한 상태로 보호 화면에 들어가면 `ProtectedRoute` 가 `/login` 으로 돌려보낸다.
- 관리자 전용 화면은 `AdminRoute` 가 막는다. 실제 차단은 서버가 하고 이건 화면 정리용이다.
- 계정이 없으면 백엔드의 `POST /api/auth/signup` 으로 먼저 만든다. 기본 권한은 `USER` 다.
