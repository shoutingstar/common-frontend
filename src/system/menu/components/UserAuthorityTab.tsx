import { useState } from 'react'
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
import type { AuthUser } from '@/cmn/login/types/auth'
import type { Authority } from '@/cmn/menu/types/menu'
import { grantUserAuthority } from '@/system/menu/services/systemService'

interface Props {
  users: AuthUser[]
  authorities: Authority[]
  onChanged: () => Promise<void>
  onError: (message: string) => void
}

/** 사용자에게 권한을 부여한다. 바꾸는 즉시 반영된다. */
function UserAuthorityTab({ users, authorities, onChanged, onError }: Props) {
  const [savingUserId, setSavingUserId] = useState<number | null>(null)

  const grant = async (userId: number, authCd: string) => {
    setSavingUserId(userId)
    try {
      await grantUserAuthority(userId, authCd)
      await onChanged()
    } catch (error) {
      onError(error instanceof Error ? error.message : '권한을 바꾸지 못했습니다.')
    } finally {
      setSavingUserId(null)
    }
  }

  return (
    <div className="max-w-3xl overflow-x-auto rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-20">번호</TableHead>
            <TableHead>로그인 ID</TableHead>
            <TableHead>사용자명</TableHead>
            <TableHead className="w-52">권한</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.userId}>
              <TableCell className="text-muted-foreground">{user.userId}</TableCell>
              <TableCell className="font-mono text-sm">{user.loginId}</TableCell>
              <TableCell>{user.userNm}</TableCell>
              <TableCell>
                <Select
                  value={user.authCd ?? ''}
                  disabled={savingUserId === user.userId}
                  onValueChange={(v) => { void grant(user.userId, v) }}
                >
                  <SelectTrigger>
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
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

export default UserAuthorityTab
