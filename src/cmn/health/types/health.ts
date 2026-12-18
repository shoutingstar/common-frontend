/** 백엔드 상태 조회 응답 (GET /api/health). */
export interface Health {
  status: string
  app: string
  time: string
}
