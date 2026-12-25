import {
  createWorkAuth,
  deleteWorkAuth,
  fetchWorkAuthList,
  updateWorkAuth,
} from '@/cmn/workauth/services/workAuthService'
import type { WorkAuthRequest } from '@/cmn/workauth/types/workAuth'
import BaseCodePage, { type BaseCode, type BaseCodeForm } from '@/system/components/BaseCodePage'

const fetchAll = async (): Promise<BaseCode[]> =>
  (await fetchWorkAuthList()).map((workAuth) => ({
    id: workAuth.workAuthId,
    cd: workAuth.workAuthCd,
    nm: workAuth.workAuthNm,
    dc: workAuth.workAuthDc,
    ordr: workAuth.workAuthOrdr,
    useYn: workAuth.useYn,
    userCnt: workAuth.userCnt,
  }))

const save = (id: number | null, form: BaseCodeForm) => {
  const request: WorkAuthRequest = {
    workAuthCd: form.cd,
    workAuthNm: form.nm,
    workAuthDc: form.dc,
    workAuthOrdr: form.ordr,
    useYn: form.useYn,
  }
  return id === null ? createWorkAuth(request) : updateWorkAuth(id, request)
}

/**
 * 업무권한관리 화면 (관리자 전용).
 * 사용자의 업무권한은 사용자계정관리 화면에서 지정한다. 여기서는 고를 수 있는 업무권한 자체를 만든다.
 * 기록과 표시에만 쓴다. 어떤 메뉴를 볼 수 있는지는 계정권한이 정한다.
 */
function WorkAuthManagePage() {
  return (
    <BaseCodePage
      title="업무권한관리"
      description="이용 신청과 사용자 계정에 쓰는 업무권한을 관리합니다. 메뉴 접근은 계정권한으로만 정해집니다."
      name="업무권한"
      nameObject="업무권한을"
      cdExample="HR"
      nmExample="인사담당"
      userCntLabel="사용 인원"
      fetchAll={fetchAll}
      save={save}
      remove={deleteWorkAuth}
    />
  )
}

export default WorkAuthManagePage
