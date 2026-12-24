import { api } from '@/cmn/services/apiClient'
import type { Bbs, BbsPageData, BbsRequest, Board } from '@/cmn/bbs/types/bbs'

/** 게시판 API. 어느 게시판인지는 board 로 넘긴다. */

const onePath = (board: Board, bbsId: number) => `${board.api}/${String(bbsId)}`

/** 값은 JSON 으로, 첨부파일은 파일로 한 요청에 담는다. */
const toForm = (request: BbsRequest, files: File[]) => {
  const form = new FormData()
  form.append('bbs', new Blob([JSON.stringify(request)], { type: 'application/json' }))
  for (const file of files) form.append('files', file)
  return form
}

export const fetchBbsList = (board: Board, keyword: string, page: number, size: number) => {
  const params = new URLSearchParams({ page: String(page), size: String(size) })
  if (keyword.trim()) params.set('keyword', keyword.trim())
  return api.get<BbsPageData>(`${board.api}?${params.toString()}`)
}

/** 글을 열어 본다. 부를 때마다 조회수가 오른다. */
export const fetchBbs = (board: Board, bbsId: number) => api.get<Bbs>(onePath(board, bbsId))

export const createBbs = (board: Board, request: BbsRequest, files: File[]) =>
  api.upload<Bbs>(board.api, toForm(request, files))

export const updateBbs = (board: Board, bbsId: number, request: BbsRequest, files: File[]) =>
  api.upload<Bbs>(onePath(board, bbsId), toForm(request, files), 'PUT')

export const deleteBbs = (board: Board, bbsId: number) => api.delete<void>(onePath(board, bbsId))

export const downloadBbsFile = (board: Board, bbsId: number, fileId: number) =>
  api.download(`${onePath(board, bbsId)}/files/${String(fileId)}`)
