# 개발 지침 (common-frontend)

React + TypeScript 프론트엔드 저장소의 개발 지침이다.
모든 개발 작업은 아래 지침을 반드시 준수한다.

## 0. 이 저장소의 현재 상태

| 항목 | 값 |
| --- | --- |
| 프레임워크 | React 19 |
| 언어 | TypeScript (`erasableSyntaxOnly` 활성 — 생성자 파라미터 프로퍼티 사용 불가) |
| 빌드 | Vite 8 |
| UI | Tailwind CSS v4 + shadcn/ui (new-york, Blue 테마) |
| 아이콘 | `cmn/components/icons.tsx` (직접 작성. lucide-react 미도입) |
| 라우팅 | react-router 8 |
| 인증 | httpOnly 쿠키 기반 JWT. 토큰을 JS 에서 다루지 않는다 |
| 권한 | 사용자당 권한 1개. 메뉴 노출은 서버가 권한으로 걸러서 내려준다 |
| 개발 서버 | `npm run dev` (포트 5173) |
| API 연동 | Vite dev proxy `/api` → `http://localhost:8080` |
| 백엔드 | https://github.com/shoutingstar/common-backend (eGovFrame 5.0.0) |

## 1. 기본 개발 원칙

- 기존 프로젝트의 소스코드와 디렉터리 구조를 먼저 분석한 후 개발을 진행한다.
- 기존 기술 스택, 라이브러리 및 버전을 우선적으로 준수한다.
- 기존 기능과 중복되는 기능이 있는지 먼저 확인한다.
- 기존 소스코드를 임의로 삭제하거나 불필요하게 변경하지 않는다.
- 개발 목적에 맞는 최소한의 변경을 원칙으로 한다.
- 요구사항이 불명확하거나 중요한 설계 결정이 필요한 경우 임의로 판단하지 않고 사용자에게 확인한다.

## 2. 공통 요소 관리 (CMN)

공통 기능은 반드시 `src/cmn/` 하위에서 관리한다.
`cmn` 안에서는 **기능 단위로 대표 폴더**를 만들고 그 아래에 종류별 폴더를 둔다.
종류를 먼저 나눈 뒤 그 밑에 모든 화면을 늘어놓지 않는다. (백엔드 저장소와 같은 기준이다.)

```
frontend/
└── src/
    ├── cmn/
    │   ├── components/      # 기능에 속하지 않는 횡단 UI (ui/, icons)
    │   ├── services/        # apiClient
    │   ├── utils/           # cn
    │   ├── styles/          # 전역 스타일
    │   └── <기능명>/        # 기능별 대표 폴더
    │       ├── components/
    │       ├── hooks/
    │       ├── services/
    │       └── types/
    └── <업무명>/
        └── <기능명>/        # 업무도 같은 구성
```

`components/ui` `components/icons.tsx` `services/apiClient.ts` `utils/cn.ts` `styles/`
는 특정 기능의 것이 아니므로 `cmn` 바로 아래에 둔다.
기능 폴더는 필요한 종류만 만든다 (예: `home` 은 `components` 만 있다).

### 현재 cmn 기능 폴더

| 기능 폴더 | 담당 |
| --- | --- |
| `cmn/login/` | 로그인·회원가입·아이디 찾기·비밀번호 재설정 화면, 세션 상태, 접근 차단 |
| `cmn/layout/` | 로그인 후 공통 틀 (사이드바 + 헤더) |
| `cmn/menu/` | 내 메뉴 조회와 메뉴 관련 타입 |
| `cmn/health/` | 백엔드 연결 상태 |
| `cmn/user/` | 마이페이지 (내 정보 수정, 비밀번호 변경, 프로필 사진) |
| `cmn/schedule/` | 일정관리 달력 화면, 일정 등록·수정 모달 |
| `cmn/holiday/` | 공휴일 타입과 API 호출 (달력·관리 화면이 함께 쓴다) |
| `cmn/dept/` | 부서 타입과 API 호출 (부서관리·사용자 권한 탭이 함께 쓴다) |
| `cmn/jbps/` | 직위 타입과 API 호출 (직위관리·사용자계정관리가 함께 쓴다) |
| `cmn/workauth/` | 업무권한 타입과 API 호출 (업무권한관리·사용자계정관리가 함께 쓴다) |
| `cmn/accesshist/` | 접속 이력(로그인·페이지·개인정보) 타입·API 호출·표시 형식, 페이지 접속 기록 |
| `cmn/banner/` | 배너 타입과 API 호출, 메인화면 하단 배너 (홈·배너관리가 함께 쓴다) |
| `cmn/inquiry/` | 문의하기 화면, 문의 타입과 API 호출 (문의관리가 함께 쓴다) |
| `cmn/code/` | 공통코드 타입과 API 호출, 코드 이름을 읽는 훅 (여러 화면이 함께 쓴다) |
| `cmn/bbs/` | 게시판 화면 (공지사항과 자유게시판이 함께 쓴다) |
| `cmn/stplat/` | 약관 동의 화면과 약관 API 호출 (회원가입, 로그인 뒤 재동의, 약관관리가 함께 쓴다) |
| `cmn/ntcn/` | 헤더의 알림 종, 알림 타입과 API 호출 |
| `cmn/map/` | 지도 (연속지적도 2D·3D, 필지 정보, 주소 검색, 거리·면적 재기) |
| `cmn/home/` | 로그인 후 첫 화면 |

| 경로 | 내용 |
| --- | --- |
| `cmn/login/components/LoginPage.tsx` | 로그인 화면 |
| `cmn/login/components/SignupPage.tsx` | 회원가입 화면 (1단계 약관 동의 → 2단계 입력) |
| `cmn/login/components/FindIdPage.tsx` | 아이디 찾기 화면 |
| `cmn/login/components/ResetPasswordPage.tsx` | 비밀번호 재설정 화면 |
| `cmn/login/components/EmailVerifyField.tsx` | 이메일 + 인증코드 입력 묶음 (세 화면 공용) |
| `cmn/login/components/PostcodeDialog.tsx` | 주소 검색 모달 |
| `cmn/login/components/ProtectedRoute.tsx` | 미인증 접근 차단, 약관 동의 확인(`StplatGate`) |
| `cmn/login/components/AdminRoute.tsx` | 관리자 아닌 사용자의 관리 화면 접근 차단 |
| `cmn/login/hooks/useAuth.tsx` | `AuthProvider` / `useAuth` (세션 상태, 권한 코드 포함) |
| `cmn/login/services/authService.ts` | 로그인·로그아웃·회원가입·아이디 찾기·비밀번호 재설정·토큰 재발급 |
| `cmn/login/types/auth.ts` | `AuthUser`, `LoginRequest`, `SignupRequest`, `IdCheckResponse` |
| `cmn/login/utils/password.ts` | 비밀번호 규칙 (서버 PasswordPolicy 와 같은 기준) |
| `cmn/login/utils/postcode.ts` | 카카오 우편번호 스크립트 로딩·embed 헬퍼 |
| `cmn/layout/components/AppLayout.tsx` | 사이드바(내 메뉴)·헤더(현재 위치)를 그리는 공통 틀. 좁은 화면에서는 메뉴를 접는다 |
| `cmn/layout/utils/menuIcons.ts` | 화면 경로 → 메뉴 아이콘 |
| `cmn/layout/utils/menuPath.ts` | 메뉴 트리에서 현재 위치와 바로가기를 찾는 헬퍼 |
| `cmn/menu/services/menuService.ts` | 내 메뉴 조회 (사이드바용) |
| `cmn/menu/types/menu.ts` | `MenuNode`, `Program`, `Authority` 등 |
| `cmn/user/components/MyPage.tsx` | 마이페이지 (내 정보 / 비밀번호 변경 탭) |
| `cmn/user/services/userService.ts` | 내 정보 조회·수정, 비밀번호 변경, 프로필 사진 업로드 |
| `cmn/user/types/user.ts` | `MyProfile`, `ProfileUpdateRequest`, `PasswordChangeRequest` |
| `cmn/banner/components/BannerStrip.tsx` | 메인화면 하단 배너 (한 줄, 자동 넘김) |
| `cmn/banner/services/bannerService.ts` | 배너 조회·등록·수정·삭제, 이미지 주소 |
| `cmn/banner/types/banner.ts` | `MainBanner`, `Banner`, `BannerRequest` |
| `cmn/inquiry/components/InquiryPage.tsx` | 문의하기 화면 (내 문의 목록, 상세와 답변) |
| `cmn/inquiry/components/InquiryFormDialog.tsx` | 문의 등록·수정 모달 |
| `cmn/inquiry/components/InquiryContent.tsx` | 문의 내용과 첨부 이미지 (두 화면이 함께 쓴다) |
| `cmn/inquiry/components/InquiryStatusBadge.tsx` | 처리상태 표시 (두 화면이 함께 쓴다) |
| `cmn/inquiry/services/inquiryService.ts` | 내 문의와 관리자용 문의 API, 이미지 주소 |
| `cmn/inquiry/types/inquiry.ts` | `Inquiry`, `InquiryRow`, `InquiryRequest`, `INQUIRY_STATUS` |
| `cmn/bbs/components/BbsPage.tsx` | 게시판 화면 (검색, 목록). `board` 로 어느 게시판인지 받는다 |
| `cmn/bbs/components/BbsDetailDialog.tsx` | 글 읽기 모달 (첨부파일 내려받기) |
| `cmn/bbs/components/BbsFormDialog.tsx` | 글 등록·수정 모달 (공지유형, 팝업 기간, 첨부파일 고르기) |
| `cmn/bbs/components/NoticePopups.tsx` | 메인화면 공지 팝업 |
| `cmn/bbs/components/NoticeTypeBadge.tsx` | 긴급·일반 표지 |
| `cmn/bbs/utils/hiddenPopups.ts` | '오늘 하루 보지 않기'로 닫은 팝업 기억 |
| `cmn/bbs/services/bbsService.ts` | 게시글 조회·등록·수정·삭제, 첨부파일 내려받기 |
| `cmn/bbs/types/bbs.ts` | `Bbs`, `BbsRow`, 게시판 설정(`NOTICE`, `FREE_BOARD`), 첨부 기준 |
| `cmn/bbs/utils/fileSize.ts` | 파일 크기 표시 |
| `cmn/stplat/components/StplatAgreeForm.tsx` | 약관 내용과 동의 체크 (회원가입과 재동의가 함께 쓴다) |
| `cmn/stplat/components/StplatGate.tsx` | 동의할 필수 약관이 있으면 화면 대신 동의를 받는다 |
| `cmn/stplat/services/stplatService.ts` | 약관 조회·동의·관리, 동의 이력 조회 |
| `cmn/stplat/types/stplat.ts` | `StplatContent`, `StplatRow`, `StplatAgre` |
| `cmn/ntcn/components/NtcnBell.tsx` | 헤더의 종 아이콘과 알림 목록. 1분마다 새 알림을 확인한다 |
| `cmn/ntcn/services/ntcnService.ts` | 내 알림 조회, 읽음 처리 |
| `cmn/ntcn/types/ntcn.ts` | `Ntcn`, `NtcnList` |
| `cmn/map/components/MapPage.tsx` | 지도 화면. 검색, 2D·3D 전환, 필지 카드 |
| `cmn/map/components/Map2d.tsx` | 2D 지도 (OpenLayers). 배경지도, 지적도, 거리·면적 재기 |
| `cmn/map/components/Map3d.tsx` | 3D 지도 (브이월드 WebGL). `public/map3d.html` 을 iframe 으로 띄운다 |
| `cmn/map/components/ParcelCard.tsx` | 누른 필지의 정보 |
| `cmn/map/services/mapService.ts` | 지도 설정, 필지, 주소 검색 |
| `cmn/map/utils/camera.ts` | 2D 에서 보던 곳과 3D 카메라 자리를 서로 바꾼다 |
| `cmn/map/utils/cadastral.ts` | 지적도를 그리는 확대 단계, 지번과 지목 나누기 |
| `cmn/code/hooks/useCodeNames.ts` | 선택란에 늘어놓을 공통코드 이름 |
| `cmn/code/services/codeService.ts` | 공통코드·상세코드 조회·등록·수정·삭제, 이름 조회 |
| `cmn/code/types/code.ts` | `Code`, `CodeDetail`, `CodeName`, `CODE_ID` |
| `cmn/health/components/HealthCard.tsx` | 메인화면의 백엔드 연결 상태 한 줄 |
| `cmn/health/services/healthService.ts` | `GET /api/health` 호출 |
| `cmn/health/types/health.ts` | `Health` 타입 |
| `cmn/schedule/components/SchedulePage.tsx` | 일정관리 화면 (월 달력 + 선택한 날 패널) |
| `cmn/schedule/components/ScheduleDialog.tsx` | 일정 등록·수정 모달 |
| `cmn/schedule/services/scheduleService.ts` | 일정 조회·등록·수정·삭제 |
| `cmn/schedule/types/schedule.ts` | `Schedule`, `ScheduleRequest`, `SCHEDULE_SE` |
| `cmn/schedule/utils/calendar.ts` | 달력 칸 계산과 날짜 포맷 (`toDateKey` 등) |
| `cmn/holiday/services/holidayService.ts` | 공휴일 조회·등록·수정·삭제·동기화 |
| `cmn/holiday/types/holiday.ts` | `Holiday`, `HolidayRequest`, `HOLIDAY_SE` |
| `cmn/dept/services/deptService.ts` | 부서 조회·등록·수정·삭제 |
| `cmn/dept/types/dept.ts` | `Dept`, `DeptRequest`, `DEPT_NONE` |
| `cmn/jbps/services/jbpsService.ts` | 직위 조회·등록·수정·삭제 |
| `cmn/jbps/types/jbps.ts` | `Jbps`, `JbpsRequest`, `JBPS_NONE` |
| `cmn/workauth/services/workAuthService.ts` | 업무권한 조회·등록·수정·삭제 |
| `cmn/workauth/types/workAuth.ts` | `WorkAuth`, `WorkAuthRequest`, `WORK_AUTH_NONE` |
| `cmn/accesshist/hooks/usePageAccessLog.ts` | 화면이 바뀔 때 페이지 접속이력을 남긴다 (`AppLayout` 에서 한 번만 부른다) |
| `cmn/accesshist/services/accessHistService.ts` | 세 이력의 조회·엑셀 다운로드, 페이지 접속 알림. `listOf`·`excelOf` 는 업무이력·접근권한이력도 쓴다 |
| `cmn/accesshist/types/accessHist.ts` | `LoginHist`, `PageAccessHist`, `PrvcAccessHist`, `AccessHistSearch`, `HIST_RSLT`, `AUTH_ALL` |
| `cmn/accesshist/utils/accessHistFormat.ts` | 일시 표시 형식, Blob 내려받기 |
| `cmn/home/components/HomePage.tsx` | 로그인 후 첫 화면 |

### 횡단 요소

| 경로 | 내용 |
| --- | --- |
| `cmn/components/ui/` | shadcn/ui 컴포넌트 (button, input, label, card, alert, tabs, table, select, checkbox, radio-group, textarea, dialog, popover) |
| `cmn/components/PageHeader.tsx` | 화면 제목과 설명 |
| `cmn/components/SearchCard.tsx` | 목록 위 검색바 (`SearchField`, `PeriodField`, `KeywordField`) |
| `cmn/components/ListCard.tsx` | 목록 상자 (건수, 등록 버튼, 줄 수 선택, 쪽 번호), 빈 줄 `EmptyRow` |
| `cmn/components/Pagination.tsx` | 쪽 번호. `ListCard` 가 쓴다 |
| `cmn/components/FormDialog.tsx` | 등록·수정 모달과 입력 칸 `FormField` |
| `cmn/components/StatusBadge.tsx` | 상태 표지, 사용여부 표지 `UseYnBadge` |
| `cmn/components/UseYnSelect.tsx` | 사용여부 선택란 |
| `cmn/hooks/usePaging.ts` | 쪽 넘김 상태 (`usePageState`, `useClientPaging`) |
| `cmn/utils/search.ts` | 화면에서 걸러 낼 때 쓰는 `matchesKeyword` |
| `cmn/components/icons.tsx` | 화면과 shadcn 이 쓰는 아이콘. lucide-react 대신 직접 그렸다 |
| `cmn/services/apiClient.ts` | fetch 래퍼 (`api.get/post/put/delete/upload/download`), `ApiError` |
| `cmn/utils/cn.ts` | Tailwind 클래스 병합 (shadcn 필수) |
| `cmn/styles/index.css` | Tailwind v4 + shadcn 테마 변수 |

`components.json` 의 `hooks` 별칭은 `@/cmn/hooks` 를 가리킨다. 여러 화면이 함께 쓰는 Hook 도 이 폴더에 둔다.

### 업무 패키지

업무 화면도 `src/<업무명>/<기능명>/` 아래에 `components` / `services` / `types` / `utils` 로 나눈다.

| 경로 | 내용 |
| --- | --- |
| `system/components/BaseCodePage.tsx` | 부서·직위·업무권한 관리가 함께 쓰는 화면 (검색, 목록, 등록 모달) |
| `system/menu/components/MenuManagePage.tsx` | 메뉴관리 화면 (탭 4개) |
| `system/menu/components/MenuTab.tsx` | 메뉴 등록·수정·삭제 |
| `system/menu/components/ProgramTab.tsx` | 프로그램(화면 URL) 관리 |
| `system/menu/components/AuthorityTab.tsx` | 권한별 메뉴 매핑 |
| `system/menu/components/UserAuthorityTab.tsx` | 사용자 권한 부여 |
| `system/menu/components/AuthorityReasonDialog.tsx` | 권한을 바꾸기 전에 처리 사유를 묻는 모달 |
| `system/menu/services/systemService.ts` | 시스템 관리 API 호출 |
| `system/menu/utils/menuTree.ts` | 메뉴 트리를 평면 목록으로 펴는 헬퍼 |
| `system/holiday/components/HolidayManagePage.tsx` | 공휴일관리 화면 (직접 등록 + 공공데이터 동기화) |
| `system/dept/components/DeptManagePage.tsx` | 부서관리 화면 (등록·수정·삭제) |
| `system/jbps/components/JbpsManagePage.tsx` | 직위관리 화면 (등록·수정·삭제) |
| `system/user/components/UserAccountPage.tsx` | 사용자계정관리 화면 (검색조건 + 그리드) |
| `system/user/components/UserAccountDialog.tsx` | 권한·업무권한·직위·부서·담당 업무·계정상태 수정 모달 |
| `system/user/services/userAccountService.ts` | 사용자 계정 조회·수정 API 호출 |
| `system/user/types/userAccount.ts` | `UserAccount`, `UserAccountSearch`, `ACNT_STTS`, `isUnapproved`, `SEARCH_ALL` |
| `system/accesshist/components/AccessHistPage.tsx` | 접속이력조회 화면 (탭 3개) |
| `system/accesshist/components/AccessHistPanel.tsx` | 탭 하나의 검색조건 + 그리드 + 엑셀 + 쪽 넘김 (접속이력 세 탭, 업무이력 두 탭, 접근권한이력 두 탭 공용) |
| `system/accesshist/components/accessHistColumns.tsx` | 탭별 그리드 열 구성 |
| `system/accesshist/components/PrvcTargetCell.tsx` | 처리 대상자 칸 (여러 명이면 줄여 보이고 누르면 전체 명단) |
| `system/workhist/components/WorkHistPage.tsx` | 사용자활동이력 화면 (사용자 업무 / 관리자 업무 탭) |
| `system/workhist/components/workHistColumns.tsx` | 탭별 그리드 열 구성 |
| `system/workhist/services/workHistService.ts` | 업무이력 조회·엑셀 다운로드 |
| `system/workhist/types/workHist.ts` | `UserWorkHist`, `AdminWorkHist` |
| `system/workauth/components/WorkAuthManagePage.tsx` | 업무권한관리 화면 (등록·수정·삭제) |
| `system/authhist/components/AuthHistPage.tsx` | 접근권한이력조회 화면 (이용신청 / 권한변경 탭) |
| `system/authhist/components/UseAplyDialog.tsx` | 이용 신청 승인·반려 모달 |
| `system/authhist/components/authHistColumns.tsx` | 탭별 그리드 열 구성 |
| `system/authhist/services/authHistService.ts` | 접근권한이력 조회·엑셀 다운로드, 신청 처리 |
| `system/authhist/types/authHist.ts` | `UseAplyHist`, `AuthChgHist`, `APRV_RSLT` |
| `system/administcode/components/AdministCodeManagePage.tsx` | 행정코드관리 화면 (검색조건 + 그리드 + 법정동 동기화) |
| `system/administcode/components/AdministCodeDialog.tsx` | 행정코드 등록·수정 모달 |
| `system/administcode/services/administCodeService.ts` | 행정코드 조회·등록·수정·삭제·동기화 |
| `system/administcode/types/administCode.ts` | `AdministCode`, `AdministCodeRequest`, `ZONE_SE`, `SRC_API` |
| `system/banner/components/BannerManagePage.tsx` | 배너관리 화면 |
| `system/banner/components/BannerDialog.tsx` | 배너 등록·수정 모달 (이미지 미리보기) |
| `system/inquiry/components/InquiryManagePage.tsx` | 문의관리 화면 (검색, 목록) |
| `system/inquiry/components/InquiryAnswerDialog.tsx` | 문의 읽기와 답변 모달 |
| `system/code/components/CodeManagePage.tsx` | 공통코드관리 화면 (위 공통코드, 아래 상세코드) |
| `system/code/components/CodeDialog.tsx` | 공통코드·상세코드 등록·수정 모달 (둘이 함께 쓴다) |
| `system/stplat/components/StplatManagePage.tsx` | 약관관리 화면 (약관 / 동의 이력 탭) |
| `system/stplat/components/StplatDialog.tsx` | 약관 등록·새 버전·수정 모달 |
| `system/stplat/components/StplatAgrePanel.tsx` | 동의 이력 탭 (검색, 목록) |
| `system/accessstats/components/AccessStatsPage.tsx` | 접속통계 화면 (기간별 접속 / 화면별 이용 탭) |
| `system/accessstats/components/AccessStatsPanel.tsx` | 탭 하나의 기간·단위 조건과 엑셀 (두 탭 공용) |
| `system/accessstats/components/LoginStatsView.tsx` | 기간별 접속의 합계와 표 |
| `system/accessstats/components/LoginStatsChart.tsx` | 로그인 성공·실패를 쌓은 막대그래프 |
| `system/accessstats/components/PageStatsView.tsx` | 화면별 이용 그래프와 표 |
| `system/accessstats/services/accessStatsService.ts` | 접속통계 조회·엑셀 다운로드 |
| `system/accessstats/types/accessStats.ts` | `LoginStats`, `PageStatsRow`, `StatsSearch`, `StatsUnit` |

한 화면을 이루는 파일은 탭이 여러 개라도 한 기능 폴더에 같이 둔다.

### 기능 사이의 참조

- import 는 상대경로 대신 `@/` 절대경로로 쓴다. 파일을 옮겨도 경로가 깨지지 않는다.
- 다른 기능의 것을 쓸 때는 그 기능 폴더에서 바로 가져온다.
  (예: `import { useAuth } from '@/cmn/login/hooks/useAuth'`)
- 같은 타입·함수를 두 기능에 복사하지 않는다. 담당 기능 한 곳에만 둔다.

### 메뉴 연동 규칙

- 새 화면을 만들면 `App.tsx` 라우터에 경로를 등록하고,
  메뉴관리 화면의 `프로그램` 탭에서 **같은 경로**로 프로그램을 등록한다.
  두 경로가 다르면 메뉴를 눌러도 이동하지 않는다.
- 사이드바는 서버가 권한에 맞춰 걸러 준 메뉴를 그대로 그린다. 화면에서 다시 거르지 않는다.
- 관리자 전용 화면은 `AdminRoute` 로 감싼다.
  실제 차단은 서버가 하고, 이건 권한 없는 사용자에게 빈 화면을 보여 주지 않으려는 정리용이다.

### 회원가입·계정찾기 화면 규칙

- 회원가입은 두 단계다. 1단계에서 약관 동의를 받고, 필수 약관에 모두 동의해야 2단계 입력 화면이 열린다.
  약관 문구를 화면에 적지 않는다. 수집하는 항목이 늘면 약관관리에서 새 버전을 등록한다.
- **가입은 이용 신청이다.** 신청 뒤에 로그인된 것처럼 보이게 하지 않는다. 로그인 화면에서 승인을 기다리라고 알린다.
- 아이디 중복확인과 이메일 인증은 **끝내야 신청이 된다.** 아이디나 이메일을 고치면 그 결과는 무효가 된다.
- 비밀번호 규칙은 `cmn/login/utils/password.ts` 에 있다.
  서버 `cmn/login/util/PasswordPolicy.java` 와 같은 기준이니 바꿀 때 둘 다 고친다.
  화면 검사는 미리 알려 주는 용도일 뿐이고, 실제 차단은 서버가 한다.
- 주소 검색은 카카오 우편번호 서비스를 쓴다. 승인키는 필요 없다.
  스크립트는 `cmn/login/utils/postcode.ts` 가 처음 검색할 때 한 번만 내려받는다.
  (스크립트 주소는 `t1.kakaocdn.net`. 예전 `t1.daumcdn.net` 은 2026-12-20 종료 예정이다.)
- 검색 UI 는 팝업(`open`)이 아니라 shadcn `Dialog` 모달 안에 끼워 넣는다(`embed`).
  팝업은 브라우저 차단 설정에 걸리면 사용자가 손쓸 방법이 없다.
  모달은 `cmn/login/components/PostcodeDialog.tsx` 다. 다른 화면에서도 그대로 쓸 수 있다.
- **모달 안에 외부 스크립트를 그릴 때는 `useRef` 가 아니라 콜백 ref 를 쓴다.**
  Radix 는 모달 내용을 Portal 로 나중에 붙이기 때문에, effect 가 도는 시점에 `ref.current` 가
  아직 비어 있어서 한 번 걸러지면 다시 실행되지 않는다.
- 주소 검색 모달은 닫기(X)와 배경 클릭으로 닫힌다. **ESC 는 듣지 않는다.**
  검색 UI 가 교차 출처 iframe 이라 그 안에 포커스가 있으면 키 이벤트가 밖으로 나오지 않는다.
  고칠 수 있는 문제가 아니니 버그로 보지 않는다.
- **이메일 인증 입력은 `EmailVerifyField` 하나만 쓴다.** 회원가입·아이디 찾기·비밀번호 재설정이
  같은 절차라서 한 곳에 모았다. 절차를 바꿀 일이 생기면 이 컴포넌트만 고친다.
- 인증 목적(`SIGNUP` / `FIND_ID` / `RESET_PW`)을 `purpose` 로 넘긴다.
  목적이 다르면 서버가 코드를 받아 주지 않는다.
- 아이디 찾기·비밀번호 재설정은 **인증에 쓴 코드를 들고 있다가** 요청에 같이 보낸다.
  서버가 그 코드를 다시 확인한다. 화면의 "인증했다" 플래그만으로는 통과하지 않는다.
- 비밀번호 재설정은 인증을 마쳐야 입력란이 열린다. 이메일을 고치면 입력하던 비밀번호도 지운다.
- 인증코드·비밀번호를 화면 상태나 로그에 남기지 않는다.

### 마이페이지 화면 규칙

- 진입은 머리말의 자기 이름이다. 경로는 `/mypage` 이고 로그인해야 들어간다.
- 아이디와 이메일은 보여 주기만 하고 `disabled` 로 둔다. 서버도 안 받으니 모양만 맞추는 게 아니다.
- 주소 검색은 `PostcodeDialog` 를 그대로 쓴다. 회원가입과 같은 모달이다.
- 비밀번호 규칙은 `cmn/login/utils/password.ts` 하나를 쓴다. 마이페이지용을 따로 두지 않는다.
- **비밀번호를 바꾸면 서버가 모든 로그인을 끊는다.** 그러니 성공 뒤에는 화면에 그 사실을 알리고
  `logout()` 한 다음 로그인 화면으로 보낸다. 안 그러면 조금 뒤 아무 데서나 튕긴다.
- 이름을 바꾸면 `useAuth` 의 `reloadUser()` 를 불러 머리말 이름도 같이 맞춘다.
- 프로필 사진은 경로를 받지 않고 `hasProfileImage` 만 받는다.
  사진은 `GET /api/users/me/profile-image` 로 가져오고, 바꾼 뒤에는 `?v=` 를 올려 다시 받게 한다.
- 파일 전송은 `api.upload` 를 쓴다. `FormData` 일 때 `Content-Type` 을 직접 달면 안 된다.
  브라우저가 multipart 경계까지 넣어 만들어야 하기 때문이다 (`apiClient.ts` 가 알아서 뺀다).
- 화면에서 형식·크기를 미리 거르는 것은 사용자 편의일 뿐이다. 실제 차단은 서버가 한다.

### 아이디 저장·프로필 사진 규칙

- **아이디 저장은 아이디만 담는다. 비밀번호는 어떤 경우에도 담지 않는다.**
  `localStorage` 는 같은 출처의 자바스크립트가 모두 읽는다. 비밀번호를 두면 XSS 한 번에 샌다.
  토큰을 httpOnly 쿠키로 받는 것과 같은 이유다.
- 기본값은 꺼짐이다. 공용 PC 를 쓰는 사람이 있으므로 사용자가 켤 때만 저장한다.
- **로그인에 성공한 아이디만 기억한다.** 입력하는 대로 저장하면 오타가 남아 다음에 더 헷갈린다.
- `localStorage` 접근은 `try/catch` 로 감싼다. 시크릿 모드나 저장 공간 차단에서 예외가 난다.
  아이디 기억은 편의 기능이라, 안 되면 조용히 포기하고 로그인은 되게 둔다.
- `localStorage` 는 렌더 중에 읽지 않는다. 순수하지 않아 oxlint 가 잡는다.
  `useState(loadSavedLoginId)` 처럼 초기값으로 한 번만 읽는다.
- **프로필 사진 주소는 늘 같다**(`/api/users/me/profile-image`). 서버가 토큰에서 본인을 꺼내므로
  사용자 번호를 주소에 싣지 않는다. 그래서 주소만으로는 브라우저가 바뀐 걸 모른다.
  `useAuth` 의 `profileImageVersion` 을 붙여서 받고, 사진을 바꾼 쪽이
  `markProfileImageChanged()` 를 부른다. 화면마다 따로 버전을 세면 헤더와 마이페이지가 어긋난다.
- 사진을 바꾼 뒤에는 `reloadUser()` 도 부른다. 헤더는 `AuthUser.hasProfileImage` 를 보고
  사진을 그릴지 정하므로, 처음 올린 경우 이것까지 해야 헤더에 나타난다.
- 사진이 있다고 했는데 못 받으면(`onError`) 이름 첫 글자로 되돌린다. 깨진 이미지를 두지 않는다.

### 일정관리·공휴일 화면 규칙

- 달력은 **직접 그린다.** 외부 달력 라이브러리를 넣지 않았다.
  칸 계산은 `cmn/schedule/utils/calendar.ts` 한 곳에만 둔다.
- **날짜는 `Date#toISOString` 으로 만들지 않는다.** UTC 로 바뀌면서 하루가 밀린다.
  `toDateKey()` 로만 `yyyy-MM-dd` 를 만든다. 비교도 이 문자열끼리 한다.
- **`new Date()` 를 렌더 중에 부르지 않는다.** 순수하지 않아 oxlint 가 잡는다.
  `useState(() => ...)` 안에서 한 번만 계산한다.
- 한 달은 늘 6 주(42 칸)로 그린다. 조회 기간도 그 42 칸 전체로 잡는다.
  보이는 칸만큼만 받아야 달을 걸친 일정이 빠지지 않는다.
- **`editable` 은 서버가 준 값을 그대로 쓴다.** 화면에서 권한을 다시 계산하지 않는다.
  계산이 어긋나면 눌러 봐야 거절당하는 버튼이 생긴다.
- 전사공용일정 선택지는 관리자가 아니면 잠근다. **잠그는 것은 편의일 뿐이고**
  실제 차단은 서버가 한다 (화면을 건너뛰고 API 만 불러도 403).
- 남의 개인일정은 애초에 내려오지 않는다. 화면에서 거르는 코드를 두지 않는다.
- 일정구분·휴일구분 목록은 `/api/schedules/codes`, `/api/holidays/codes` 로 받는다.
  코드표를 화면에 복사해 두지 않는다. 서버와 갈라지면 고칠 곳이 둘이 된다.
- 공휴일 동기화 버튼은 `syncAvailable` 이 거짓이면 잠그고 **이유를 적어 둔다.**
  버튼만 회색이면 사용자는 무엇이 잘못됐는지 알 수 없다.
- 공휴일 조회는 `cmn/holiday/` 에 두고, 관리 화면만 `system/holiday/` 에 둔다.
  달력(일반 사용자)과 관리 화면(관리자)이 같은 서비스를 쓴다. 메뉴관리와 같은 구성이다.

### UI 작성 규칙

- 스타일은 Tailwind CSS v4 유틸리티로 작성한다. 별도 CSS 파일을 새로 만들지 않는다.
- 버튼·입력·카드 등은 `cmn/components/ui` 의 shadcn 컴포넌트를 먼저 쓴다.
- 색은 `cmn/styles/index.css` 의 테마 변수로만 바꾼다. 화면 바탕은 `bg-canvas`, 사이드바는 `bg-sidebar` 다.
- 상자는 `rounded-xl border bg-card shadow-xs` 로 한다. `bg-card` 를 빼면 바탕색이 비친다.
- 제목은 `PageHeader`, 검색바는 `SearchCard`, 목록은 `ListCard` 로 만든다. 화면마다 여백과 크기를 따로 정하지 않는다.
- **모든 목록은 쪽을 나눈다.** 기본 10개이고 10·20·50·100 가운데 고른다 (`PAGE_SIZES`).
  - 서버가 쪽을 나눠 주는 목록은 `usePageState` 의 `page`·`size` 를 그대로 보낸다. 조회 버튼을 눌러야 다시 읽는다.
  - 한꺼번에 받는 짧은 목록은 `useClientPaging` 으로 화면에서 나누고, 검색도 `matchesKeyword` 로 바로 거른다.
    이때 `SearchCard` 에 `onSearch` 를 주지 않으면 조회 버튼이 없다.
- **등록과 수정은 모달로 한다.** 버튼은 목록 상자 오른쪽 위에 둔다.
  칸 몇 개짜리는 `FormDialog` 를 쓴다. `onSubmit` 이 오류를 던지면 모달이 닫히지 않고 그 문구를 보여 준다.
- 상태와 사용여부는 `StatusBadge`·`UseYnBadge` 로 보여 준다. 색만으로 알리지 않게 글자를 함께 넣는다.
- 메뉴를 더하면 `menuIcons.ts` 에 아이콘을 넣는다. 없으면 문서 아이콘이 나온다.
- `input`, `select`, `textarea`, `table`, `tabs`, `dialog` 는 이 테마에 맞게 색을 고쳤다.
  `ui:add` 로 다시 받으면 되돌아가므로 `git diff src/cmn/components/ui` 로 확인한다.
- 새 shadcn 컴포넌트는 이렇게 받는다.

  ```powershell
  npm run ui:add -- dialog
  npm run ui:fix
  ```

  `ui:fix` 가 꼭 필요하다. TypeScript 7 에서 `baseUrl` 이 없어져 shadcn 이 별칭을 못 읽는 탓에
  `import { cn } from "cn"` 처럼 잘못된 경로를 쓰고, 아이콘도 lucide-react 를 끌어온다.
  이 스크립트가 둘 다 이 저장소 규칙으로 바꿔 준다.
- **`ui:add` 뒤에는 `git diff package.json` 을 꼭 본다.**
  shadcn 이 위의 잘못된 `from "cn"` 을 진짜 패키지로 알고 엉뚱한 `cn` 패키지를 설치한다.
  들어왔으면 `npm uninstall cn` 으로 지운다. radix 는 통합 `radix-ui` 패키지만 쓴다.
- shadcn 이 `@/cmn/components/icons` 에 없는 아이콘을 쓰면 그 아이콘을 `icons.tsx` 에 추가한다.
- 아이콘이 더 필요하면 `cmn/components/icons.tsx` 에 추가한다.
  수가 많아지면 그때 lucide-react 도입을 논의한다.
- 경로 별칭은 `@/` → `src/` 이다 (`tsconfig.json`, `vite.config.ts`).

### 접속이력·부서 화면 규칙

- 접속이력조회는 `/system/access-hist`, 부서관리는 `/system/dept` 다. 둘 다 관리자 전용이다.
- **입력 중인 검색조건과 조회에 쓴 조건을 따로 둔다** (`form` / `applied`).
  날짜를 고치는 중간중간 목록이 흔들리지 않게 하려는 것이다. 조회 버튼을 눌러야 다시 읽는다.
  조건을 바꾸면 쪽 번호를 1 로 되돌린다. 3쪽을 보던 중에 조건을 바꾸면 빈 화면이 나온다.
- **그리드의 이름·권한·부서명은 접속 당시의 값이다.** 서버가 그렇게 내려 준다.
  화면에서 사용자 목록을 다시 조인해 현재 값으로 바꾸지 않는다. 이력이 이력이 아니게 된다.
- 세 탭은 `AccessHistPanel` 하나를 함께 쓴다. 열은 `accessHistColumns.tsx` 에서만 고치고
  서버 엑셀(`AccessHistExcelColumns`)과 차례를 맞춘다.
- 업무이력(`/system/work-hist`)도 `AccessHistPanel` 을 쓴다. `authorities` 나 `rsltLabel` 을 주지 않으면 그 검색조건이 빠진다.
  열은 `workHistColumns.tsx` 에서만 고치고 서버 엑셀(`WorkHistExcelColumns`)과 차례를 맞춘다.
- 접근권한이력(`/system/auth-hist`)도 `AccessHistPanel` 을 쓴다. 승인 결과처럼 보기가 다르면 `rsltOptions` 를,
  처리한 뒤 목록을 다시 읽게 하려면 `reloadKey` 를 넘긴다. 열은 `authHistColumns.tsx` 와 서버 `AuthHistExcelColumns` 를 맞춘다.
- **페이지 접속 기록은 경로만 보낸다.** 이름·권한·성공 여부는 서버가 정한다. 기록에 실패해도 화면을 막지 않는다.
- **다른 사람의 개인정보를 읽는 조회는 effect 안에서 바로 부르지 않는다.** 부를 때마다 서버에 이력이 남는데
  개발 모드(StrictMode)는 effect 를 두 번 돌린다. `setTimeout` 으로 미루고 정리할 때 취소해 한 번만 나가게 한다.
- 값이 없는 칸은 빈칸이 아니라 `-` 로 채운다. 빈칸이면 잘린 것처럼 보인다.
- **엑셀은 `api.download` 로 받는다.** 기존 `request()` 는 본문을 JSON 으로 읽어 엑셀에 쓸 수 없다.
  파일명은 서버가 `Content-Disposition` 에 적어 준 것을 쓴다
  (한글이라 `filename*=UTF-8''` 쪽에서 꺼낸다). 화면에서 파일명을 지어내지 않는다.
  이 헤더는 CORS 가 기본으로 가리므로 서버가 `exposedHeaders` 로 열어 줘야 보인다.
- **0 건이면 엑셀 버튼을 잠근다.** 머리글만 있는 파일을 받아 봐야 쓸모가 없다.
- **Radix `Select` 는 빈 문자열을 값으로 쓸 수 없다.** "전체"·"지정 안 함" 같은 자리에는
  `AUTH_ALL` / `DEPT_NONE` 상수를 쓰고, 서버에 보낼 때 빈 값이나 `null` 로 바꾼다.
- **검색조건은 이름을 칸 왼쪽에 적고 칸마다 알맞은 너비를 준다.** 화면 너비를 똑같이 나누면 날짜 칸만 휑하게 넓어진다.
  너비는 `SearchField` 의 `className` 으로 준다(이름은 빼고 입력 칸만). 남는 자리는 검색어 칸이 채운다(`grow`).
  자리가 모자라면 `SearchCard` 가 다음 줄로 넘기고, 휴대폰 너비에서는 이름이 칸 위로 올라간다.
  비워 둘 수 없는 칸에만 `required` 로 별표를 붙인다. 라디오 글자에는 `whitespace-nowrap` 을 준다.
- 소속 인원이 있는 부서는 삭제 버튼을 잠그고 `title` 로 이유를 적어 둔다.
  **잠그는 것은 편의일 뿐이고** 실제 차단은 서버가 한다.
- 미사용(`use_yn='N'`) 부서는 새로 고를 수 없게 하되, **이미 그 부서에 있는 사용자 줄에는 보여 준다.**
  안 그러면 그 사람의 부서가 화면에서 사라져 무엇이 들어 있는지 알 수 없다.

### 사용자계정·직위 화면 규칙

- 계정상태 이름은 `/api/users/accounts/status-codes` 로 받는다. 화면에 한글명을 복사해 두지 않는다.
- 권한·직위·부서·상태 목록을 다 받기 전에는 수정 버튼을 잠근다. 목록 없이 열면 지금 값이 빈칸으로 보인다.
- 본인 계정은 권한과 상태 선택란을 잠그고 이유를 적는다. 실제 차단은 서버가 한다.
- 권한이나 업무권한을 바꾸는 화면은 **처리 사유를 받아 함께 보낸다.** 사유가 없으면 서버가 400 을 준다.
- 승인대기·반려 계정은 수정 버튼을 잠그고, 상태 선택란에도 두 상태를 넣지 않는다. 이용 신청 처리로만 바뀐다.
- 수정 모달은 열 때마다 새로 만든다(`editing && <UserAccountDialog key=… />`).
  그래야 앞사람 값이 남지 않고, 값을 맞추는 effect 도 필요 없다.
- 순번은 사용자 번호가 아니라 목록에서의 차례다. 쪽을 넘겨도 이어지게 `(page - 1) * size` 를 더한다.

### 행정코드 화면 규칙

- 공공데이터에서 받은 코드는 사용여부 말고는 잠그고, 삭제 버튼을 보여 주지 않는다. 실제 차단은 서버가 한다.
- 동기화는 오래 걸릴 수 있으니 버튼을 잠그고 받는 중임을 알린다. 끝나면 서버가 준 건수를 그대로 보여 준다.

### 배너 화면 규칙

- 배너 이미지 주소에는 `imgVer` 를 붙인다(`bannerImageUrl`). 서버가 한 시간 캐시하게 하므로 빼면 옛 이미지가 남는다.
- 바깥 링크는 `target="_blank"` 와 `rel="noopener noreferrer"` 를 함께 단다.
- 자동으로 움직이는 것에는 멈춤 버튼을 두고, 마우스나 키보드가 올라와 있으면 멈춘다.
  `prefers-reduced-motion` 이면 멈춘 채로 시작한다.
- 홈 배너를 불러오지 못해도 오류를 띄우지 않고 그리지 않는다. 곁들임이 첫 화면을 가리면 안 된다.
- 값과 파일을 함께 보낼 때는 `api.upload(path, form, 'PUT')` 처럼 메서드를 넘긴다.
- `AppLayout` 의 `main` 은 세로 flex 다. 화면 바깥 틀에 `mx-auto` 를 쓰면 `w-full` 도 함께 단다. 빼면 폭이 줄어든다.

### 문의 화면 규칙

- 문의하기는 `/api/inquiries`, 문의관리는 `/api/inquiries/manage` 만 부른다. 이미지 주소도 둘로 나뉜다.
- 고칠 수 있는지는 서버가 준 `editable` 로 가른다. 화면에서 상태를 보고 따로 계산하지 않는다.
- 문의와 답변은 글자 그대로 보여 준다(`whitespace-pre-wrap`). HTML 로 넣지 않는다.
- 답변할 때는 열어 본 때의 처리상태를 함께 보낸다. 409 가 오면 쓰던 답변을 지우지 않고 문구만 띄운다.

### 로그인 연장 규칙

- 401 뒤의 로그인 연장은 `apiClient` 한 곳에서만 한다. 화면이나 서비스에서 `/api/auth/refresh` 를 따로 부르지 않는다.
- Refresh 토큰은 한 번 쓰면 폐기된다. 연장은 한꺼번에 여러 번 하지 않고, 탭끼리도 `navigator.locks` 로 차례를 지킨다.
- API 는 `api` 로만 부른다. `fetch` 를 직접 쓰면 30분 뒤에 막힌다.
- 로그인 전에 쓰는 `/api/auth/` 의 401 은 만료가 아니므로 연장하지 않는다 (`/api/auth/me` 만 예외).

### 알림 규칙

- 읽음 처리는 화면에서 먼저 바꾸지 않고 서버가 돌려준 목록으로 갈아 끼운다. 늦게 온 응답은 버린다.
- 알림에서 이동할 때는 `state: { fromNtcn: true }` 를 넘긴다. `AppLayout` 이 이것을 보고 이미 열린 화면도 새로 불러온다.
- 갈 곳은 서버가 준 `linkUrl` 을 그대로 쓴다. 화면에서 알림 종류로 가르지 않는다.

### 지도 화면 규칙

- 2D 는 OpenLayers(`ol`), 3D 는 브이월드 WebGL 을 쓴다. 지도 화면은 `App.tsx` 에서 `lazy` 로 불러 다른 화면이 무거워지지 않게 한다.
- **3D 는 `public/map3d.html` 안에서만 돈다.** 브이월드 스크립트가 `document.write` 를 써서 React 화면에서 바로 부를 수 없다.
- 인증키는 서버가 준 값을 쓴다. 화면 코드나 `.env` 에 적지 않고, iframe 주소에도 싣지 않는다.
- 배경지도 바꾸기와 재기는 2D 에만 있다. 브이월드 3D 는 배경을 바꿀 수 없다.
- 3D 카메라는 `utils/camera.ts` 의 `moveCamera` 로만 옮긴다. 브이월드의 `moveTo` 는 땅 높이를 0m 로 본다.
- 3D 에서 보던 곳은 카메라가 멈출 때마다 적어 둔다. 화면을 떠날 때는 iframe 크기가 0 이라 구할 수 없다.
- 지적도 그림은 `/api/map/cadastral` 로 받는다. 브이월드를 직접 부르면 3D 에서 막힌다.

### 약관 화면 규칙

- 동의를 받는 부분은 `StplatAgreeForm` 하나만 쓴다. 약관 내용은 글자 그대로 보여 준다. HTML 로 넣지 않는다.
- `StplatGate` 는 `ProtectedRoute` 안에서 사용자마다 한 번 확인한다. 쓰던 중에는 다시 확인하지 않는다. 쓰던 글을 잃을 수 있어서다.
- 확인하지 못했으면 화면을 열지 않고 다시 시도하게 한다. 넘어가게 하면 동의를 받지 않은 채 쓰게 된다.
- 수정·삭제·새 버전 버튼은 서버가 준 `editable`·`latest` 로만 가른다.

### 접속통계 화면 규칙

- 그래프는 라이브러리 없이 HTML 로 그린다. 색은 `index.css` 의 `--chart-1`·`--chart-2` 만 쓰고, 글자에는 그래프 색을 쓰지 않는다.
- 주황은 흰 바탕에서 대비가 낮다. 같은 숫자의 표를 그래프 아래에 늘 함께 둔다.
- **세로축은 하나만 둔다.** 접속자 수는 횟수와 단위가 달라 막대로 그리지 않고 말풍선과 표에만 적는다.
- 말풍선은 마우스, 터치, 방향키로 모두 볼 수 있어야 한다.
- `AccessStatsPanel` 에 넘기는 조회 함수는 컴포넌트 밖에 둔 것을 쓴다. 렌더할 때마다 새로 만들면 조회가 되풀이된다.

### 게시판 화면 규칙

- 두 게시판은 `BbsPage` 하나를 쓴다. 다른 점은 `types/bbs.ts` 의 `Board` 에만 둔다.
  `App.tsx` 에서 `key` 를 다르게 준다. 같으면 옮겨 다닐 때 앞 게시판의 쪽 번호와 검색어가 남는다.
- 수정·삭제 버튼은 서버가 준 `editable`·`deletable` 로만 가른다.
- 내용은 글자 그대로 보여 준다(`whitespace-pre-wrap`). HTML 로 넣지 않는다.
- 첨부파일은 `downloadBbsFile` 로 내려받는다. 그림이라도 `<img>` 로 띄우지 않는다. 서버가 늘 내려받기로 준다.
- 공지유형과 팝업은 공지사항에만 있다. 팝업을 켜면 시작일과 종료일이 모두 있어야 한다.
- 어느 공지를 팝업으로 띄울지는 서버가 정한다(`/api/notices/popups`). 화면은 '오늘 하루 보지 않기'로 닫은 것만 뺀다.
  그 기록은 사용자 번호와 날짜로 `localStorage` 에 둔다. 다른 브라우저에서는 다시 뜬다.
- 첨부 기준(`MAX_FILES`, `MAX_FILE_BYTES`, `FILE_EXTENSIONS`)은 서버의 `AttachFileStore`, `EgovBbsServiceImpl` 과 맞춘다.

### 공통코드 규칙

- **선택란과 목록에 코드 이름을 직접 적지 않는다.** 목록은 서버가 준 이름을, 선택란은 `useCodeNames(CODE_ID.…)` 를 쓴다.
  적어 두면 관리자가 이름을 바꿔도 그 화면만 옛 이름으로 남는다.
- 판단에 쓰는 코드값은 각 기능의 `types/*.ts` 상수로 둔다. 이름으로 판단하지 않는다.
- 코드 순서는 서버가 준 그대로 쓴다. 관리자가 정한 정렬순서다.

### 세부 규칙

- 여러 업무에서 사용하는 기능은 공통 영역으로 분리한다.
- 동일한 기능을 업무별로 중복 구현하지 않는다.
- 기존 공통 기능이 있다면 우선적으로 재사용한다.
- 특정 업무에서만 사용하는 기능은 공통 영역에 무분별하게 포함하지 않는다.
- 공통 기능 변경 시 해당 기능을 사용하는 다른 업무에 미치는 영향을 검토한다.

## 3. 개발 프레임워크 및 기술 표준

- 프론트엔드는 기존 프로젝트에서 사용하는 프레임워크와 라이브러리를 유지한다.
- 새로운 라이브러리 도입이 필요한 경우 도입 목적과 필요성을 먼저 설명하고 확인받는다.
- 백엔드는 전자정부프레임워크(eGovFrame) 기반이므로, API 규격은 백엔드 저장소의
  계층 구조(Controller → Service → ServiceImpl → Mapper)에서 정의된 응답 형태를 따른다.

## 4. 데이터베이스 관리 및 객체 생성

**가장 중요한 필수 준수 사항이다.**
DDL 은 백엔드 저장소에서 관리하지만, 프론트엔드 작업 중 테이블이 필요해진 경우에도
동일한 규칙을 따른다.

신규 DB 객체를 만들 때는 **테이블명만** 사용자에게 사전 확인을 받는다.
컬럼명·데이터 타입 등 나머지 설계는 요구사항에 맞게 작성해도 된다.
단, 생성 후 **모든 컬럼에 한글명 코멘트를 반드시 단다.**

### 사전 승인이 필요한 것

- 테이블명 (CREATE TABLE 의 이름)
- 테이블 삭제 (DROP TABLE)
- 기존 테이블의 구조 변경 (컬럼 삭제, 타입 변경 등 기존 데이터에 영향이 가는 ALTER)

### 승인 없이 진행해도 되는 것

- 컬럼명, 데이터 타입, NULL 허용 여부, 기본값
- PK, FK, 인덱스, 시퀀스
- 신규 테이블에 대한 컬럼 추가
- 뷰 생성

### 필수 진행 절차

1. 요구사항을 분석하고 DB 구조의 필요성을 검토한다.
2. 기존 테이블 및 컬럼을 먼저 확인한다 (중복 생성 방지).
3. 신규 테이블이 필요한 이유와 **테이블명**을 제안하고 승인을 요청한다.
4. 승인 후 컬럼 설계를 포함한 DDL 을 작성하고 실행한다.
5. **모든 컬럼에 한글명 코멘트를 단다.** 코멘트 없는 컬럼을 남기지 않는다.

```sql
COMMENT ON COLUMN user_info.user_nm IS '사용자명';
```

### 절대 금지 사항

- 사용자 승인 없이 테이블명을 임의로 결정하지 않는다.
- 사용자 승인 없이 테이블을 삭제하지 않는다.
- 기존 테이블 구조를 임의로 변경하지 않는다.
- 기존 데이터를 삭제하거나 초기화하지 않는다.
- 한글 코멘트가 없는 컬럼을 만들지 않는다.
- DB 구조에 대한 판단이 불명확하면 반드시 사용자에게 질문한다.

**DB 테이블 명칭의 결정 권한은 사용자에게 있다.**

## 5. 소스코드 작성 및 수정 원칙

- 기존 코딩 스타일과 네이밍 규칙을 유지한다.
- 불필요한 중복 코드를 작성하지 않는다.
- 공통 기능은 반드시 `cmn` 영역을 활용한다.
- 함수, 컴포넌트, 변수명은 역할과 목적이 명확하도록 작성한다.
- 예외 처리를 누락하지 않는다. (API 호출은 `ApiError` 처리를 포함한다.)
- 불필요한 하드코딩을 지양한다. API 주소 등은 환경변수(`VITE_*`)와 프록시 설정을 사용한다.
- 보안에 민감한 정보(API Key, 비밀번호, DB 접속 정보 등)를 소스코드에 직접 노출하지 않는다.
  `.env` 는 커밋하지 않고 `.env.example` 에 키 이름만 남긴다.
- 기존 API 규격 및 데이터 구조와의 호환성을 고려한다.

## 6. 작업 진행 방식

1. **현황 분석** — 기존 프로젝트 구조와 관련 소스 확인
2. **요구사항 분석** — 구현 목적과 필요한 기능 정리
3. **설계 제안** — 변경 대상, 디렉터리 구조, DB 구조 및 처리 방식 제안
4. **사용자 확인** — 중요한 설계 및 DB 명칭에 대한 승인
5. **개발 진행** — 승인된 설계를 기준으로 구현
6. **검증** — 빌드(`npm run build`), 실행 및 기능 테스트
7. **결과 보고** — 변경 파일, 주요 변경 내용, 테스트 결과 정리

## 7. AI 개발 도구의 행동 원칙

- 사용자가 요청하지 않은 추가 기능을 임의로 구현하지 않는다.
- 기존 구조를 충분히 확인하지 않고 새로운 구조를 만들지 않는다.
- DB 테이블 명칭을 임의로 확정하지 않는다. 컬럼 설계는 진행하되 한글 코멘트를 빠뜨리지 않는다.
- 중요한 설계 선택이 필요한 경우 먼저 사용자에게 질문한다.
- 오류 발생 시 원인을 먼저 분석하고 최소한의 수정으로 해결한다.
- 코드 수정 시 수정한 파일과 변경 이유를 명확히 설명한다.
- 실제로 실행하거나 검증하지 않은 사항을 완료했다고 보고하지 않는다.

## 최종 원칙

기존 프로젝트 구조를 존중하고, 공통 기능은 `src/cmn` 에서 통합 관리한다.
특히 테이블명은 사용자의 사전 승인 없이 정하지 않으며, 생성한 모든 컬럼에는 한글명 코멘트를 단다.
