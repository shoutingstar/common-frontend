import { toDateKey } from '@/cmn/schedule/utils/calendar'

/**
 * "오늘 하루 보지 않기" 로 감춘 공지 팝업. 이 브라우저에만 남고 날짜가 바뀌면 저절로 풀린다.
 * 한 컴퓨터를 여럿이 쓸 수 있어 사용자 번호를 함께 적는다. 앞사람이 감춘 공지를 뒷사람이 놓치면 안 된다.
 */
const STORAGE_KEY = 'ldh.hiddenNoticePopups'

interface Hidden {
  userId: number
  /** 감춘 날 (yyyy-MM-dd) */
  date: string
  bbsIds: number[]
}

/** 오늘 이 사용자가 감춘 공지 번호. */
export function loadHiddenPopups(userId: number): number[] {
  try {
    const hidden = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Hidden | null
    return hidden?.userId === userId && hidden.date === toDateKey(new Date()) ? hidden.bbsIds : []
  } catch {
    // 저장소를 못 쓰거나 값이 깨졌으면 감춘 것이 없다고 본다. 못 보는 것보다 한 번 더 보는 편이 낫다.
    return []
  }
}

export function hidePopupToday(userId: number, bbsId: number): void {
  const hidden: Hidden = {
    userId,
    date: toDateKey(new Date()),
    bbsIds: [...loadHiddenPopups(userId), bbsId],
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(hidden))
  } catch {
    // 저장하지 못하면 다음에 한 번 더 뜰 뿐이다.
  }
}
