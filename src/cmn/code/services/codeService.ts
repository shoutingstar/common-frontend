import { api } from '@/cmn/services/apiClient'
import type {
  Code,
  CodeDetail,
  CodeDetailRequest,
  CodeName,
  CodeRequest,
} from '@/cmn/code/types/code'

/**
 * 공통코드 API.
 * 이름 조회(fetchCodeNames)만 로그인한 모두가 쓰고, 나머지는 관리자 전용이다.
 */

const codePath = (codeId: string) => `/api/codes/${encodeURIComponent(codeId)}`

const detailPath = (codeId: string, dtlCd: string) =>
  `${codePath(codeId)}/details/${encodeURIComponent(dtlCd)}`

export const fetchCodeNames = (codeId: string) => api.get<CodeName[]>(`${codePath(codeId)}/names`)

export const fetchCodes = () => api.get<Code[]>('/api/codes')

export const createCode = (body: CodeRequest) => api.post<Code>('/api/codes', body)

export const updateCode = (codeId: string, body: CodeRequest) =>
  api.put<Code>(codePath(codeId), body)

export const deleteCode = (codeId: string) => api.delete<void>(codePath(codeId))

export const fetchCodeDetails = (codeId: string) =>
  api.get<CodeDetail[]>(`${codePath(codeId)}/details`)

export const createCodeDetail = (codeId: string, body: CodeDetailRequest) =>
  api.post<CodeDetail>(`${codePath(codeId)}/details`, body)

export const updateCodeDetail = (codeId: string, dtlCd: string, body: CodeDetailRequest) =>
  api.put<CodeDetail>(detailPath(codeId, dtlCd), body)

export const deleteCodeDetail = (codeId: string, dtlCd: string) =>
  api.delete<void>(detailPath(codeId, dtlCd))
