import { useEffect, useState } from 'react'
import ListCard, { EmptyRow } from '@/cmn/components/ListCard'
import SearchCard, { KeywordField } from '@/cmn/components/SearchCard'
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
import { fetchDepts } from '@/cmn/dept/services/deptService'
import { DEPT_NONE } from '@/cmn/dept/types/dept'
import type { Dept } from '@/cmn/dept/types/dept'
import { useClientPaging } from '@/cmn/hooks/usePaging'
import { useAuth } from '@/cmn/login/hooks/useAuth'
import type { AuthUser } from '@/cmn/login/types/auth'
import type { Authority } from '@/cmn/menu/types/menu'
import { matchesKeyword } from '@/cmn/utils/search'
import AuthorityReasonDialog from '@/system/menu/components/AuthorityReasonDialog'
import { grantUserAuthority, setUserDept } from '@/system/menu/services/systemService'

interface Props {
  users: AuthUser[]
  authorities: Authority[]
  onChanged: () => Promise<void>
  onError: (message: string) => void
}

/** 사용자에게 권한과 소속 부서를 지정한다. 부서는 바꾸는 즉시, 권한은 사유를 적으면 반영된다. */
function UserAuthorityTab({ users, authorities, onChanged, onError }: Props) {
  const { user: me } = useAuth()
  const [changing, setChanging] = useState<{ user: AuthUser; authority: Authority } | null>(null)
  const [savingUserId, setSavingUserId] = useState<number | null>(null)
  const [depts, setDepts] = useState<Dept[]>([])
  const [keyword, setKeyword] = useState('')

  const found = users.filter((user) => matchesKeyword(keyword, user.loginId, user.userNm, user.deptNm))
  const { rows, offset, paging } = useClientPaging(found, keyword)

  useEffect(() => {
    fetchDepts()
      .then(setDepts)
      .catch(() => { setDepts([]) })
  }, [])

  /** 권한·부서 지정을 같은 방식으로 처리한다. */
  const save = async (userId: number, action: () => Promise<unknown>, failMessage: string) => {
    setSavingUserId(userId)
    try {
      await action()
      await onChanged()
    } catch (error) {
      onError(error instanceof Error ? error.message : failMessage)
    } finally {
      setSavingUserId(null)
    }
  }

  // 미사용으로 꺼 둔 부서는 새로 고를 수 없게 한다.
  // 다만 이미 그 부서에 속한 사용자가 있으면 그 줄에서는 보여 줘야 무엇이 들어 있는지 알 수 있다.
  const selectableDepts = depts.filter((dept) => dept.useYn === 'Y')

  const optionsFor = (user: AuthUser): Dept[] => {
    if (user.deptId === null) return selectableDepts
    if (selectableDepts.some((dept) => dept.deptId === user.deptId)) return selectableDepts

    const current = depts.find((dept) => dept.deptId === user.deptId)
    return current ? [current, ...selectableDepts] : selectableDepts
  }

  return (
    <div className="space-y-5">
      <SearchCard onReset={() => { setKeyword('') }}>
        <KeywordField
          id="userKeyword"
          placeholder="로그인 ID·사용자명·부서"
          value={keyword}
          onChange={setKeyword}
        />
      </SearchCard>

      <ListCard paging={paging}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-20 text-center">순번</TableHead>
              <TableHead>로그인 ID</TableHead>
              <TableHead>사용자명</TableHead>
              <TableHead className="w-52">권한</TableHead>
              <TableHead className="w-52">부서</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && <EmptyRow colSpan={5}>검색 결과가 없습니다.</EmptyRow>}
            {rows.map((user, index) => (
              <TableRow key={user.userId}>
                <TableCell className="text-center text-muted-foreground tabular-nums">{offset + index + 1}</TableCell>
                <TableCell className="font-mono text-xs">{user.loginId}</TableCell>
                <TableCell className="font-medium">{user.userNm}</TableCell>
                <TableCell>
                  <Select
                    value={user.authCd ?? ''}
                    /* 본인의 권한은 바꿀 수 없다. 되돌려 줄 관리자가 없을 수 있다. */
                    disabled={savingUserId === user.userId || user.userId === me?.userId}
                    onValueChange={(v) => {
                      const authority = authorities.find((a) => a.authCd === v)
                      if (authority) setChanging({ user, authority })
                    }}
                  >
                    <SelectTrigger size="sm" className="w-full" aria-label={`${user.userNm} 권한`}>
                      <SelectValue placeholder="권한 없음" />
                    </SelectTrigger>
                    <SelectContent>
                      {authorities.map((authority) => (
                        <SelectItem key={authority.authCd} value={authority.authCd}>
                          {authority.authNm} ({authority.authCd})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell>
                  <Select
                    value={user.deptId === null ? DEPT_NONE : String(user.deptId)}
                    disabled={savingUserId === user.userId}
                    onValueChange={(v) => {
                      void save(user.userId,
                        () => setUserDept(user.userId, v === DEPT_NONE ? null : Number(v)),
                        '부서를 바꾸지 못했습니다.')
                    }}
                  >
                    <SelectTrigger size="sm" className="w-full" aria-label={`${user.userNm} 부서`}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={DEPT_NONE}>지정 안 함</SelectItem>
                      {optionsFor(user).map((dept) => (
                        <SelectItem key={dept.deptId} value={String(dept.deptId)}>
                          {dept.deptNm}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ListCard>

      {changing && (
        <AuthorityReasonDialog
          description={`${changing.user.userNm} (${changing.user.loginId}) → ${changing.authority.authNm}`}
          onClose={() => { setChanging(null) }}
          onSubmit={(prcsRsn) => {
            const { user, authority } = changing
            setChanging(null)
            void save(user.userId, () => grantUserAuthority(user.userId, authority.authCd, prcsRsn),
              '권한을 바꾸지 못했습니다.')
          }}
        />
      )}
    </div>
  )
}

export default UserAuthorityTab
