/** 지적도를 그리기 시작하는 확대 단계. 브이월드는 이보다 멀면 빈 그림을 준다. */
export const CADASTRAL_MIN_ZOOM = 17

/** 브이월드 배경지도와 지적도 그림이 있는 확대 단계. */
export const TILE_MIN_ZOOM = 6
export const TILE_MAX_ZOOM = 19

/** 브이월드는 지번 뒤에 지목을 붙여 준다. '산1-1임' 을 '산1-1' 과 '임' 으로 나눈다. */
export function splitJibun(jibun: string | null) {
  const matched = /^(.*\d)\s*(\D*)$/.exec(jibun ?? '')
  return { number: matched?.[1] ?? jibun, category: matched?.[2] || null }
}
