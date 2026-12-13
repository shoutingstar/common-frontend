import { api } from './apiClient'
import type { Health } from '../types/health'

/** 백엔드 연결 상태를 조회한다. */
export const fetchHealth = () => api.get<Health>('/api/health')
