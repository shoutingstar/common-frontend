// 개발 중에는 비워 두면 Vite proxy(/api → localhost:8080)를 탄다.
// 배포 시에는 .env.production 에 VITE_API_BASE_URL 을 넣는다.
const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  // FormData 를 보낼 때는 Content-Type 을 직접 달면 안 된다.
  // 브라우저가 multipart 경계(boundary)까지 넣어 만들어 주기 때문이다.
  const isFormData = init?.body instanceof FormData

  const response = await fetch(`${BASE_URL}${path}`, {
    headers: isFormData
      ? { ...init?.headers }
      : { 'Content-Type': 'application/json', ...init?.headers },
    ...init,
  })

  if (!response.ok) {
    let message = `${response.status} ${response.statusText}`
    try {
      const body = (await response.json()) as { message?: string }
      if (body.message) message = body.message
    } catch {
      // 본문이 JSON 이 아니면 기본 메시지를 쓴다
    }
    throw new ApiError(response.status, message)
  }

  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

/** 응답 본문을 파일로 받는다. 엑셀처럼 JSON 이 아닌 것을 내려받을 때 쓴다. */
export interface DownloadedFile {
  blob: Blob
  /** 서버가 Content-Disposition 에 적어 준 파일명. 못 읽으면 null. */
  fileName: string | null
}

/**
 * 파일 내려받기.
 *
 * request() 는 본문을 JSON 으로 읽어서 엑셀에 쓸 수 없다. 그래서 따로 두었다.
 * 실패 응답은 JSON(ApiError 모양)으로 오므로 그때는 평소처럼 메시지를 꺼낸다.
 */
async function download(path: string): Promise<DownloadedFile> {
  const response = await fetch(`${BASE_URL}${path}`)

  if (!response.ok) {
    let message = `${response.status} ${response.statusText}`
    try {
      const body = (await response.json()) as { message?: string }
      if (body.message) message = body.message
    } catch {
      // 본문이 JSON 이 아니면 기본 메시지를 쓴다
    }
    throw new ApiError(response.status, message)
  }

  return { blob: await response.blob(), fileName: fileNameOf(response) }
}

/**
 * Content-Disposition 에서 파일명을 꺼낸다.
 * 한글 파일명은 filename*=UTF-8'' 쪽에 퍼센트 인코딩으로 들어온다.
 */
function fileNameOf(response: Response): string | null {
  const header = response.headers.get('Content-Disposition')
  if (!header) return null

  const encoded = /filename\*=UTF-8''([^;]+)/i.exec(header)
  if (encoded) {
    try {
      return decodeURIComponent(encoded[1])
    } catch {
      // 인코딩이 깨졌으면 아래 평범한 filename 으로 넘어간다
    }
  }

  const plain = /filename="?([^";]+)"?/i.exec(header)
  return plain ? plain[1] : null
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
  /** 파일 업로드. Content-Type 은 브라우저가 정하게 둔다. */
  upload: <T>(path: string, form: FormData, method: 'POST' | 'PUT' = 'POST') =>
    request<T>(path, { method, body: form }),
  /** 파일 내려받기. 응답을 Blob 으로 받는다. */
  download: (path: string) => download(path),
}
