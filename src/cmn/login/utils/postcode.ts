/**
 * 카카오(다음) 우편번호 서비스 연동.
 *
 * 승인키나 가입 없이 쓸 수 있고, 스크립트는 처음 검색할 때 한 번만 내려받는다.
 * index.html 에 미리 넣지 않는 건, 회원가입 화면에 들어온 사람만 받으면 되기 때문이다.
 *
 * 검색 UI 는 팝업(open)이 아니라 전달받은 요소 안에 끼워 넣는다(embed).
 * 팝업은 브라우저 차단 설정에 걸리면 사용자가 손쓸 방법이 없다.
 * 실제로 띄우는 모달은 `cmn/login/components/PostcodeDialog.tsx` 가 담당한다.
 */

// 예전 주소 t1.daumcdn.net 은 2026-12-20 종료 예정이라 kakaocdn 쪽을 쓴다.
const SCRIPT_URL = 'https://t1.kakaocdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js'
const SCRIPT_ID = 'daum-postcode-script'

/** 검색 결과에서 우리가 쓰는 값만 추린 것. */
export interface PostcodeResult {
  /** 우편번호 (5자리) */
  zipCd: string
  /** 도로명주소. 사용자가 지번을 고르면 지번주소 */
  addr: string
}

/** 카카오 쪽이 넘겨주는 원본 데이터 중 쓰는 항목. */
interface DaumPostcodeData {
  zonecode: string
  roadAddress: string
  jibunAddress: string
  userSelectedType: 'R' | 'J'
  bname: string
  buildingName: string
  apartment: 'Y' | 'N'
}

interface DaumPostcodeOptions {
  oncomplete: (data: DaumPostcodeData) => void
  onclose?: (state: string) => void
  width?: string
  height?: string
}

interface DaumPostcodeInstance {
  embed: (element: HTMLElement, options?: { autoClose?: boolean }) => void
}

declare global {
  interface Window {
    daum?: {
      Postcode: new (options: DaumPostcodeOptions) => DaumPostcodeInstance
    }
  }
}

let loading: Promise<void> | null = null

/** 스크립트를 한 번만 내려받는다. */
export function loadPostcodeScript(): Promise<void> {
  if (window.daum?.Postcode) return Promise.resolve()
  if (loading) return loading

  loading = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.id = SCRIPT_ID
    script.src = SCRIPT_URL
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => {
      loading = null
      script.remove()
      reject(new Error('주소 검색을 불러오지 못했습니다. 잠시 후 다시 시도하세요.'))
    }
    document.head.appendChild(script)
  })
  return loading
}

/**
 * 검색 UI 를 `container` 안에 그린다.
 * 스크립트를 먼저 내려받으므로 호출하는 쪽에서 따로 챙기지 않아도 된다.
 *
 * @param onSelect 주소를 고르면 불린다.
 * @param onClose  검색 UI 의 닫기(X)로 닫으면 불린다. 주소를 골랐을 때도 불릴 수 있다.
 */
export async function embedPostcode(
  container: HTMLElement,
  onSelect: (result: PostcodeResult) => void,
  onClose?: () => void,
): Promise<void> {
  await loadPostcodeScript()
  const Postcode = window.daum?.Postcode
  if (!Postcode) throw new Error('주소 검색을 쓸 수 없습니다.')

  new Postcode({
    oncomplete: (data) => onSelect({ zipCd: data.zonecode, addr: pickAddress(data) }),
    onclose: () => onClose?.(),
    width: '100%',
    height: '100%',
  }).embed(container, { autoClose: true })
}

/**
 * 사용자가 고른 유형(도로명/지번)에 맞는 주소를 만든다.
 * 도로명주소일 때는 괄호 안에 법정동·건물명을 덧붙이는 게 카카오 권장 방식이다.
 */
function pickAddress(data: DaumPostcodeData): string {
  if (data.userSelectedType === 'J') return data.jibunAddress

  const extras: string[] = []
  if (data.bname && /[동|로|가]$/.test(data.bname)) extras.push(data.bname)
  if (data.buildingName && data.apartment === 'Y') extras.push(data.buildingName)

  return extras.length > 0 ? `${data.roadAddress} (${extras.join(', ')})` : data.roadAddress
}
