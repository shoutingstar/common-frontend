/** 검색어가 값 가운데 하나에라도 들어 있는지. 대소문자를 가리지 않고, 검색어가 비면 언제나 참이다. */
export function matchesKeyword(keyword: string, ...values: (string | null | undefined)[]): boolean {
  const wanted = keyword.trim().toLowerCase()
  return wanted === '' || values.some((value) => value?.toLowerCase().includes(wanted))
}
