/**
 * 비밀번호 규칙. 서버의 PasswordPolicy 와 같은 기준이다.
 * (KISA '패스워드 선택 및 이용 안내서')
 *
 * 화면에서 먼저 걸러 주는 것뿐이고, 실제 차단은 서버가 한다.
 * 규칙을 바꿀 때는 서버 쪽 PasswordPolicy 도 같이 고쳐야 한다.
 */

const MIN_LENGTH_3_KINDS = 8
const MIN_LENGTH_2_KINDS = 10
const MAX_LENGTH = 20

export const PASSWORD_DESCRIPTION =
  '영문·숫자·특수문자 3종을 모두 쓰면 8자 이상, 2종만 쓰면 10자 이상이어야 합니다. (최대 20자)'

/** 섞여 있는 문자 종류 수 (영문/숫자/특수문자). */
function countKinds(password: string): number {
  const letter = /[A-Za-z]/.test(password)
  const digit = /[0-9]/.test(password)
  const special = /[^A-Za-z0-9]/.test(password)
  return Number(letter) + Number(digit) + Number(special)
}

/** 규칙에 맞으면 null, 어긋나면 사용자에게 보여 줄 문구를 돌려준다. */
export function validatePassword(password: string): string | null {
  if (!password) return '비밀번호를 입력하세요.'
  if (password.length > MAX_LENGTH) return `비밀번호는 ${MAX_LENGTH}자를 넘을 수 없습니다.`
  if (password.includes(' ')) return '비밀번호에 공백은 쓸 수 없습니다.'

  const kinds = countKinds(password)
  if (kinds < 2) return `비밀번호는 ${PASSWORD_DESCRIPTION}`

  const required = kinds >= 3 ? MIN_LENGTH_3_KINDS : MIN_LENGTH_2_KINDS
  if (password.length < required) return `비밀번호는 ${PASSWORD_DESCRIPTION}`

  return null
}
