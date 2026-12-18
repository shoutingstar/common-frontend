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

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
  /** 파일 업로드. Content-Type 은 브라우저가 정하게 둔다. */
  upload: <T>(path: string, form: FormData) =>
    request<T>(path, { method: 'POST', body: form }),
}
