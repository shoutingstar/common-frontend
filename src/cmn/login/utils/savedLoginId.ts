/**
 * "아이디 저장" 으로 기억해 둔 로그인 아이디.
 *
 * **아이디만 담는다. 비밀번호는 절대 담지 않는다.**
 * localStorage 는 같은 출처의 자바스크립트가 모두 읽을 수 있어서, 비밀번호를 두면
 * XSS 한 번에 그대로 샌다. 그래서 토큰도 여기 두지 않고 httpOnly 쿠키로 받는다.
 *
 * 공용 PC 를 쓰는 사람이 있으므로 기본값은 꺼짐이고, 사용자가 켤 때만 저장한다.
 */
const STORAGE_KEY = 'ldh.savedLoginId'

/** 아이디 길이 상한. 화면 입력란과 서버 컬럼(50)에 맞춘다. */
const MAX_LENGTH = 50

/**
 * localStorage 는 쓸 수 없는 상황이 있다(시크릿 모드, 저장 공간 차단, 용량 초과).
 * 아이디를 기억하는 건 편의 기능이라, 안 되면 조용히 포기하고 로그인은 되게 둔다.
 */
export function loadSavedLoginId(): string {
  try {
    return localStorage.getItem(STORAGE_KEY)?.slice(0, MAX_LENGTH) ?? ''
  } catch {
    return ''
  }
}

export function saveLoginId(loginId: string): void {
  try {
    const trimmed = loginId.trim()
    if (trimmed) {
      localStorage.setItem(STORAGE_KEY, trimmed.slice(0, MAX_LENGTH))
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  } catch {
    // 저장하지 못해도 로그인 자체는 막지 않는다.
  }
}

export function clearSavedLoginId(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // 지우지 못해도 로그인 자체는 막지 않는다.
  }
}
