import { excelOf, listOf } from '@/cmn/accesshist/services/accessHistService'
import type { AdminWorkHist, UserWorkHist } from '@/system/workhist/types/workHist'

/** 사용자 활동(업무) 이력 API. 관리자 전용이다. 조건과 쪽 나눔은 접속이력과 같다. */

export const fetchUserWorkHists = listOf<UserWorkHist>('/api/work-hist/user')
export const downloadUserWorkHistExcel = excelOf('/api/work-hist/user')

export const fetchAdminWorkHists = listOf<AdminWorkHist>('/api/work-hist/admin')
export const downloadAdminWorkHistExcel = excelOf('/api/work-hist/admin')
