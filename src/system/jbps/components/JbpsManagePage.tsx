import {
  createJbps,
  deleteJbps,
  fetchJbpsList,
  updateJbps,
} from '@/cmn/jbps/services/jbpsService'
import type { JbpsRequest } from '@/cmn/jbps/types/jbps'
import BaseCodePage, { type BaseCode, type BaseCodeForm } from '@/system/components/BaseCodePage'

const fetchAll = async (): Promise<BaseCode[]> =>
  (await fetchJbpsList()).map((jbps) => ({
    id: jbps.jbpsId,
    cd: jbps.jbpsCd,
    nm: jbps.jbpsNm,
    dc: jbps.jbpsDc,
    ordr: jbps.jbpsOrdr,
    useYn: jbps.useYn,
    userCnt: jbps.userCnt,
  }))

const save = (id: number | null, form: BaseCodeForm) => {
  const request: JbpsRequest = {
    jbpsCd: form.cd,
    jbpsNm: form.nm,
    jbpsDc: form.dc,
    jbpsOrdr: form.ordr,
    useYn: form.useYn,
  }
  return id === null ? createJbps(request) : updateJbps(id, request)
}

/**
 * 직위관리 화면 (관리자 전용).
 * 사용자의 직위는 사용자계정관리 화면에서 지정한다. 여기서는 고를 수 있는 직위 자체를 만든다.
 */
function JbpsManagePage() {
  return (
    <BaseCodePage
      title="직위관리"
      description="사용자 계정에 쓰는 직위를 관리합니다."
      name="직위"
      nameObject="직위를"
      cdExample="MGR"
      nmExample="과장"
      userCntLabel="사용 인원"
      fetchAll={fetchAll}
      save={save}
      remove={deleteJbps}
    />
  )
}

export default JbpsManagePage
