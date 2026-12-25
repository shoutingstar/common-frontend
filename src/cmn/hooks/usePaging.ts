import { useState } from 'react'

/** 한 쪽에 볼 수 있는 줄 수. 모든 목록이 같은 것을 쓴다. */
export const PAGE_SIZES = [10, 20, 50, 100] as const
/** 처음 줄 수. 서버의 DEFAULT_SIZE 와 맞춘다. */
export const DEFAULT_PAGE_SIZE = 10

/** 목록 하나의 쪽 상태. ListCard 가 그대로 받아 쪽 번호와 줄 수 선택을 그린다. */
export interface Paging {
  /** 1 부터 */
  page: number
  size: number
  totalCount: number
  setPage: (page: number) => void
  /** 줄 수를 바꾸면 첫 쪽으로 돌아간다. */
  setSize: (size: number) => void
}

/** 서버가 나눠 주는 목록의 쪽 번호와 줄 수. 조건을 바꿀 때는 부르는 쪽이 setPage(1) 을 한다. */
export function usePageState() {
  const [page, setPage] = useState(1)
  const [size, setSizeState] = useState<number>(DEFAULT_PAGE_SIZE)
  const setSize = (next: number) => {
    setSizeState(next)
    setPage(1)
  }
  return { page, size, setPage, setSize }
}

/**
 * 이미 다 받아 둔 목록을 화면에서 나눈다. 부서·메뉴처럼 수가 많지 않은 목록에 쓴다.
 *
 * @param rows      검색까지 끝난 전체 줄
 * @param searchKey 검색조건. 바뀌면 첫 쪽으로 돌아간다. 3쪽을 보다가 검색하면 빈 화면이 나오기 때문이다.
 */
export function useClientPaging<T>(rows: T[], searchKey = ''): { paging: Paging; rows: T[]; offset: number } {
  const [size, setSizeState] = useState<number>(DEFAULT_PAGE_SIZE)
  const [picked, setPicked] = useState({ searchKey, page: 1 })
  // 줄이 줄어 지금 쪽이 없어지면 마지막 쪽을 보여 준다.
  const page = picked.searchKey === searchKey
    ? Math.min(picked.page, Math.max(1, Math.ceil(rows.length / size)))
    : 1
  const offset = (page - 1) * size

  return {
    paging: {
      page,
      size,
      totalCount: rows.length,
      setPage: (next) => { setPicked({ searchKey, page: next }) },
      setSize: (next) => {
        setSizeState(next)
        setPicked({ searchKey, page: 1 })
      },
    },
    rows: rows.slice(offset, offset + size),
    /** 이 쪽 첫 줄 앞에 있는 줄 수. 순번을 이어 매길 때 쓴다. */
    offset,
  }
}
