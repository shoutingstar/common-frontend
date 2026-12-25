import {
  createDept,
  deleteDept,
  fetchDepts,
  updateDept,
} from '@/cmn/dept/services/deptService'
import type { DeptRequest } from '@/cmn/dept/types/dept'
import BaseCodePage, { type BaseCode, type BaseCodeForm } from '@/system/components/BaseCodePage'

const fetchAll = async (): Promise<BaseCode[]> =>
  (await fetchDepts()).map((dept) => ({
    id: dept.deptId,
    cd: dept.deptCd,
    nm: dept.deptNm,
    dc: dept.deptDc,
    ordr: dept.deptOrdr,
    useYn: dept.useYn,
    userCnt: dept.userCnt,
  }))

const save = (id: number | null, form: BaseCodeForm) => {
  const request: DeptRequest = {
    deptCd: form.cd,
    deptNm: form.nm,
    deptDc: form.dc,
    deptOrdr: form.ordr,
    useYn: form.useYn,
  }
  return id === null ? createDept(request) : updateDept(id, request)
}

/**
 * 부서관리 화면 (관리자 전용).
 * 사용자의 소속 부서는 사용자계정관리와 메뉴관리 > 사용자 권한 탭에서 지정한다.
 * 여기서는 고를 수 있는 부서 자체를 만든다.
 */
function DeptManagePage() {
  return (
    <BaseCodePage
      title="부서관리"
      description="접속 이력과 사용자 정보에 쓰는 부서를 관리합니다."
      name="부서"
      nameObject="부서를"
      cdExample="DEV"
      nmExample="개발팀"
      userCntLabel="소속 인원"
      fetchAll={fetchAll}
      save={save}
      remove={deleteDept}
    />
  )
}

export default DeptManagePage
