/** 메뉴 한 건. children 을 갖고 있어 그대로 트리로 그린다. */
export interface MenuNode {
  menuId: number
  upperMenuId: number | null
  programId: number | null
  menuNm: string
  menuDc: string | null
  menuOrdr: number
  useYn: string
  programNm: string | null
  /** 연결된 프로그램의 URL. 없으면 클릭해도 이동하지 않는 묶음 메뉴다. */
  programUrl: string | null
  children: MenuNode[]
}

/** 메뉴 등록·수정 요청. */
export interface MenuRequest {
  upperMenuId: number | null
  programId: number | null
  menuNm: string
  menuOrdr: number
  menuDc: string | null
  useYn: string
}

/** 프로그램(화면 URL) 한 건. */
export interface Program {
  programId: number
  programNm: string
  programUrl: string
  programDc: string | null
  useYn: string
}

/** 프로그램 등록·수정 요청. */
export interface ProgramRequest {
  programNm: string
  programUrl: string
  programDc: string | null
  useYn: string
}

/** 권한 한 건. */
export interface Authority {
  authCd: string
  authNm: string
  authDc: string | null
  useYn: string
}
