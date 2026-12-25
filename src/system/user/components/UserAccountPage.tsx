import { useCallback, useEffect, useState } from 'react'
import ListCard, { EmptyRow } from '@/cmn/components/ListCard'
import PageHeader from '@/cmn/components/PageHeader'
import SearchCard, { KeywordField, SearchField } from '@/cmn/components/SearchCard'
import StatusBadge, { type BadgeTone } from '@/cmn/components/StatusBadge'
import { Alert, AlertDescription } from '@/cmn/components/ui/alert'
import { Button } from '@/cmn/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/cmn/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/cmn/components/ui/table'
import { usePageState } from '@/cmn/hooks/usePaging'
import { fetchDepts } from '@/cmn/dept/services/deptService'
import type { Dept } from '@/cmn/dept/types/dept'
import { fetchJbpsList } from '@/cmn/jbps/services/jbpsService'
import type { Jbps } from '@/cmn/jbps/types/jbps'
import { useAuth } from '@/cmn/login/hooks/useAuth'
import type { Authority } from '@/cmn/menu/types/menu'
import { toDateKey } from '@/cmn/schedule/utils/calendar'
import { fetchWorkAuthList } from '@/cmn/workauth/services/workAuthService'
import type { WorkAuth } from '@/cmn/workauth/types/workAuth'
import { fetchAuthorities } from '@/system/menu/services/systemService'
import UserAccountDialog from '@/system/user/components/UserAccountDialog'
import {
  fetchAccountStatusCodes,
  fetchUserAccounts,
} from '@/system/user/services/userAccountService'
import {
  ACNT_STTS,
  SEARCH_ALL,
  isUnapproved,
  type UserAccount,
  type UserAccountPage as UserAccountPageData,
  type UserAccountSearch,
} from '@/system/user/types/userAccount'

/** 정상은 초록, 승인을 기다리면 노랑, 로그인이 막힌 상태는 빨강. */
const statusTone = (acntSttsCd: string): BadgeTone => {
  if (acntSttsCd === ACNT_STTS.NORMAL) return 'success'
  return acntSttsCd === ACNT_STTS.WAITING ? 'warning' : 'danger'
}

const EMPTY_SEARCH: UserAccountSearch = { authCd: '', acntSttsCd: '', loginId: '' }

/**
 * 사용자 계정 관리 화면 (관리자 전용).
 *
 * 비밀번호를 5번 잇달아 틀린 계정은 서버가 '잠금'으로 바꾼다. 여기서 '정상'으로 되돌리면 풀린다.
 */
function UserAccountPage() {
  const { user } = useAuth()

  // 입력 중인 조건과 조회에 쓴 조건을 따로 둔다. 조회 버튼을 눌러야 다시 읽는다.
  const [form, setForm] = useState<UserAccountSearch>(EMPTY_SEARCH)
  const [applied, setApplied] = useState<UserAccountSearch>(EMPTY_SEARCH)
  const { page, size, setPage, setSize } = usePageState()

  const [data, setData] = useState<UserAccountPageData | null>(null)
  const [authorities, setAuthorities] = useState<Authority[]>([])
  const [jbpsList, setJbpsList] = useState<Jbps[]>([])
  const [depts, setDepts] = useState<Dept[]>([])
  const [workAuths, setWorkAuths] = useState<WorkAuth[]>([])
  const [statusCodes, setStatusCodes] = useState<Record<string, string>>({})
  const [optionsReady, setOptionsReady] = useState(false)
  const [editing, setEditing] = useState<UserAccount | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [optionsError, setOptionsError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setData(await fetchUserAccounts(applied, page, size))
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : '사용자 계정을 불러오지 못했습니다.')
    } finally {
      setLoading(false)
    }
  }, [applied, page, size])

  // 부를 때마다 서버에 개인정보 접속이력이 한 줄씩 남는다. 개발 모드(StrictMode)는 effect 를
  // 두 번 돌리므로, 한 박자 미뤄 두고 정리될 때 취소해서 실제 조회는 한 번만 나가게 한다.
  useEffect(() => {
    const timer = setTimeout(() => { void load() })
    return () => { clearTimeout(timer) }
  }, [load])

  useEffect(() => {
    Promise.all([
      fetchAuthorities(),
      fetchJbpsList(),
      fetchDepts(),
      fetchWorkAuthList(),
      fetchAccountStatusCodes(),
    ])
      .then(([nextAuthorities, nextJbpsList, nextDepts, nextWorkAuths, nextStatusCodes]) => {
        setAuthorities(nextAuthorities)
        setJbpsList(nextJbpsList)
        setDepts(nextDepts)
        setWorkAuths(nextWorkAuths)
        setStatusCodes(nextStatusCodes)
        setOptionsReady(true)
      })
      // 선택 목록 없이 수정 창을 열면 지금 값이 빈칸으로 보인다. 그래서 수정 버튼도 잠근 채로 둔다.
      .catch(() => { setOptionsError('권한·직위·부서·업무권한 목록을 불러오지 못해 수정할 수 없습니다.') })
  }, [])

  const search = (next: UserAccountSearch) => {
    setForm(next)
    setApplied({ ...next })
    setPage(1)
    setNotice('')
  }

  const rows = data?.content ?? []
  const firstNo = data ? (data.page - 1) * data.size + 1 : 1

  return (
    <div className="space-y-5">
      <PageHeader
        title="사용자계정관리"
        description="사용자의 권한·직위·부서·계정상태를 관리합니다. 비밀번호를 5번 잇달아 틀리면 자동으로 잠깁니다."
      />

      {(error || optionsError) && (
        <Alert variant="destructive">
          <AlertDescription>{error || optionsError}</AlertDescription>
        </Alert>
      )}
      {notice && (
        <Alert>
          <AlertDescription>{notice}</AlertDescription>
        </Alert>
      )}

      <SearchCard
        searching={loading}
        onSearch={() => { search(form) }}
        onReset={() => { search(EMPTY_SEARCH) }}
      >
        <SearchField label="계정권한" htmlFor="authCd">
              <Select
                value={form.authCd === '' ? SEARCH_ALL : form.authCd}
                onValueChange={(v) => { setForm({ ...form, authCd: v === SEARCH_ALL ? '' : v }) }}
              >
                <SelectTrigger id="authCd" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={SEARCH_ALL}>전체</SelectItem>
                  {authorities.map((authority) => (
                    <SelectItem key={authority.authCd} value={authority.authCd}>
                      {authority.authNm}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
        </SearchField>
        <SearchField label="계정상태" htmlFor="acntSttsCd">
              <Select
                value={form.acntSttsCd === '' ? SEARCH_ALL : form.acntSttsCd}
                onValueChange={(v) => {
                  setForm({ ...form, acntSttsCd: v === SEARCH_ALL ? '' : v })
                }}
              >
                <SelectTrigger id="acntSttsCd" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={SEARCH_ALL}>전체</SelectItem>
                  {Object.entries(statusCodes)
                    .map(([code, name]) => (
                      <SelectItem key={code} value={code}>{name}</SelectItem>
                    ))}
                </SelectContent>
              </Select>
        </SearchField>
        <KeywordField
          id="loginId"
          label="아이디"
          placeholder="일부만 입력해도 됩니다"
          value={form.loginId}
          onChange={(loginId) => { setForm({ ...form, loginId }) }}
        />
      </SearchCard>

      <ListCard loading={loading} paging={{ page, size, totalCount: data?.totalCount ?? 0, setPage, setSize }}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-20 text-center">순번</TableHead>
              <TableHead>계정권한</TableHead>
              <TableHead>아이디</TableHead>
              <TableHead>이름</TableHead>
              <TableHead>직위</TableHead>
              <TableHead>부서명</TableHead>
              <TableHead>계정상태</TableHead>
              <TableHead>상태변경일</TableHead>
              <TableHead className="w-20">관리</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <EmptyRow colSpan={9}>
                {loading ? '불러오는 중…' : '조건에 맞는 사용자가 없습니다.'}
              </EmptyRow>
            )}
            {rows.map((account, index) => (
              <TableRow key={account.userId}>
                <TableCell className="text-center text-muted-foreground tabular-nums">
                  {firstNo + index}
                </TableCell>
                <TableCell>{account.authNm ?? account.authCd ?? '-'}</TableCell>
                <TableCell className="font-mono text-xs">{account.loginId}</TableCell>
                <TableCell className="font-medium">{account.userNm}</TableCell>
                <TableCell>{account.jbpsNm ?? '-'}</TableCell>
                <TableCell>{account.deptNm ?? '-'}</TableCell>
                <TableCell>
                  <StatusBadge tone={statusTone(account.acntSttsCd)}>{account.acntSttsNm}</StatusBadge>
                </TableCell>
                <TableCell className="tabular-nums text-muted-foreground">
                  {account.sttsChgDt ? toDateKey(new Date(account.sttsChgDt)) : '-'}
                </TableCell>
                <TableCell>
                  <Button
                    size="sm"
                    variant="outline"
                    /* 승인 전 계정은 서버가 막는다. 눌러도 되는 버튼만 보이게 미리 잠근다. */
                    disabled={!optionsReady || isUnapproved(account.acntSttsCd)}
                    title={
                      isUnapproved(account.acntSttsCd)
                        ? '접근권한이력조회에서 이용 신청을 먼저 처리하세요.'
                        : undefined
                    }
                    onClick={() => {
                      setNotice('')
                      setEditing(account)
                    }}
                  >
                    수정
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ListCard>

      {editing && (
        <UserAccountDialog
          key={editing.userId}
          account={editing}
          isSelf={editing.userId === user?.userId}
          authorities={authorities}
          jbpsList={jbpsList}
          depts={depts}
          workAuths={workAuths}
          statusCodes={statusCodes}
          onClose={() => { setEditing(null) }}
          onSaved={async () => {
            setNotice(`${editing.userNm} (${editing.loginId}) 계정을 수정했습니다.`)
            await load()
          }}
        />
      )}
    </div>
  )
}

export default UserAccountPage
