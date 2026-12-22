/** 접속 이력 화면에서 쓰는 표시 형식. */

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

/**
 * 서버가 준 ISO 일시를 'yyyy-MM-dd HH:mm:ss' 로 바꾼다.
 *
 * 서버는 시간대가 붙은 값(OffsetDateTime)을 주므로 브라우저가 알아서 현지 시각으로 읽는다.
 * 비어 있으면 '-' 를 준다. 로그아웃하지 않은 줄을 빈칸으로 두면 잘린 것처럼 보인다.
 */
export function formatDateTime(iso: string | null): string {
  if (!iso) return '-'

  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '-'

  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    ` ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
  )
}

/** 브라우저에 Blob 을 파일로 내려받게 시킨다. */
export function saveBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = fileName
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  // 바로 지우면 다운로드가 끊기는 브라우저가 있어 한 박자 뒤에 놓아 준다.
  setTimeout(() => { URL.revokeObjectURL(url) }, 1000)
}
