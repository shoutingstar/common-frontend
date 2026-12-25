import { useCallback, useEffect, useState } from 'react'
import { Alert, AlertDescription } from '@/cmn/components/ui/alert'
import { Button } from '@/cmn/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/cmn/components/ui/card'
import { Input } from '@/cmn/components/ui/input'
import { Label } from '@/cmn/components/ui/label'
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
import {
  createWorkAuth,
  deleteWorkAuth,
  fetchWorkAuthList,
  updateWorkAuth,
} from '@/cmn/workauth/services/workAuthService'
import type { WorkAuth, WorkAuthRequest } from '@/cmn/workauth/types/workAuth'

function emptyForm(): WorkAuthRequest {
  return { workAuthCd: '', workAuthNm: '', workAuthDc: null, workAuthOrdr: 0, useYn: 'Y' }
}

/**
 * 업무권한관리 화면 (관리자 전용).
 *
 * 사용자의 업무권한은 사용자계정관리 화면에서 지정한다.
 * 여기서는 고를 수 있는 업무권한 자체를 만든다.
 * 기록과 표시에만 쓴다. 어떤 메뉴를 볼 수 있는지는 계정권한이 정한다.
 * 쓰는 사용자가 남아 있는 업무권한은 서버가 삭제를 막는다. 쓰지 않게 됐으면 사용여부를 N 으로 둔다.
 */
function WorkAuthManagePage() {
  const [workAuthList, setWorkAuthList] = useState<WorkAuth[]>([])
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState<WorkAuthRequest>(emptyForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setWorkAuthList(await fetchWorkAuthList())
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : '업무권한을 불러오지 못했습니다.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const startCreate = () => {
    setEditingId(null)
    setForm(emptyForm())
    setError('')
    setNotice('')
  }

  const startEdit = (workAuth: WorkAuth) => {
    setEditingId(workAuth.workAuthId)
    setForm({
      workAuthCd: workAuth.workAuthCd,
      workAuthNm: workAuth.workAuthNm,
      workAuthDc: workAuth.workAuthDc,
      workAuthOrdr: workAuth.workAuthOrdr,
      useYn: workAuth.useYn,
    })
    setError('')
    setNotice('')
  }

  const save = async () => {
    setSaving(true)
    setError('')
    setNotice('')
    try {
      if (editingId === null) {
        await createWorkAuth(form)
        setNotice('업무권한을 등록했습니다.')
      } else {
        await updateWorkAuth(editingId, form)
        setNotice('업무권한을 수정했습니다.')
      }
      setEditingId(null)
      setForm(emptyForm())
      await load()
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : '업무권한을 저장하지 못했습니다.')
    } finally {
      setSaving(false)
    }
  }

  const remove = async (workAuth: WorkAuth) => {
    if (!window.confirm(`'${workAuth.workAuthNm}' 업무권한을 지울까요?`)) return

    setError('')
    setNotice('')
    try {
      await deleteWorkAuth(workAuth.workAuthId)
      setNotice('업무권한을 지웠습니다.')
      if (editingId === workAuth.workAuthId) {
        setEditingId(null)
        setForm(emptyForm())
      }
      await load()
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : '업무권한을 지우지 못했습니다.')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">업무권한관리</h1>
        <p className="text-sm text-muted-foreground">
          이용 신청과 사용자 계정에 쓰는 업무권한을 관리합니다. 메뉴 접근은 계정권한으로만 정해집니다.
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {notice && (
        <Alert>
          <AlertDescription>{notice}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{editingId === null ? '업무권한 등록' : '업무권한 수정'}</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            className="grid gap-4 md:grid-cols-5"
            onSubmit={(e) => {
              e.preventDefault()
              void save()
            }}
          >
            <div className="grid gap-2">
              <Label htmlFor="workAuthCd">업무권한코드</Label>
              <Input
                id="workAuthCd"
                value={form.workAuthCd}
                maxLength={30}
                placeholder="HR"
                onChange={(e) => { setForm({ ...form, workAuthCd: e.target.value }) }}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="workAuthNm">업무권한명</Label>
              <Input
                id="workAuthNm"
                value={form.workAuthNm}
                maxLength={100}
                placeholder="인사담당"
                onChange={(e) => { setForm({ ...form, workAuthNm: e.target.value }) }}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="workAuthDc">설명</Label>
              <Input
                id="workAuthDc"
                value={form.workAuthDc ?? ''}
                maxLength={300}
                onChange={(e) => {
                  setForm({ ...form, workAuthDc: e.target.value === '' ? null : e.target.value })
                }}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="workAuthOrdr">정렬순서</Label>
              <Input
                id="workAuthOrdr"
                type="number"
                value={form.workAuthOrdr}
                onChange={(e) => { setForm({ ...form, workAuthOrdr: Number(e.target.value) }) }}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="useYn">사용여부</Label>
              <Select
                value={form.useYn}
                onValueChange={(v) => { setForm({ ...form, useYn: v }) }}
              >
                <SelectTrigger id="useYn">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Y">사용</SelectItem>
                  <SelectItem value="N">미사용</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end gap-2 md:col-span-5">
              <Button type="submit" disabled={saving}>
                {editingId === null ? '등록' : '수정'}
              </Button>
              {editingId !== null && (
                <Button type="button" variant="outline" onClick={startCreate}>
                  새로 등록
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="overflow-x-auto rounded-md border bg-card shadow-xs">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-20">번호</TableHead>
              <TableHead className="w-32">업무권한코드</TableHead>
              <TableHead>업무권한명</TableHead>
              <TableHead>설명</TableHead>
              <TableHead className="w-24">정렬순서</TableHead>
              <TableHead className="w-24">사용여부</TableHead>
              <TableHead className="w-24">사용 인원</TableHead>
              <TableHead className="w-40">관리</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-muted-foreground">
                  불러오는 중…
                </TableCell>
              </TableRow>
            )}
            {!loading && workAuthList.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-muted-foreground">
                  등록된 업무권한이 없습니다. 위에서 먼저 등록해 주세요.
                </TableCell>
              </TableRow>
            )}
            {workAuthList.map((workAuth) => (
              <TableRow key={workAuth.workAuthId}>
                <TableCell className="text-muted-foreground">{workAuth.workAuthId}</TableCell>
                <TableCell className="font-mono text-sm">{workAuth.workAuthCd}</TableCell>
                <TableCell>{workAuth.workAuthNm}</TableCell>
                <TableCell className="text-muted-foreground">{workAuth.workAuthDc ?? '-'}</TableCell>
                <TableCell>{workAuth.workAuthOrdr}</TableCell>
                <TableCell>{workAuth.useYn === 'Y' ? '사용' : '미사용'}</TableCell>
                <TableCell>{workAuth.userCnt}명</TableCell>
                <TableCell className="space-x-2">
                  <Button size="sm" variant="outline" onClick={() => { startEdit(workAuth) }}>
                    수정
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    /* 쓰는 사용자가 남아 있으면 서버가 막는다. 눌러도 되는 버튼만 보이게 미리 잠근다. */
                    disabled={workAuth.userCnt > 0}
                    title={workAuth.userCnt > 0 ? '쓰는 사용자가 있어 지울 수 없습니다.' : undefined}
                    onClick={() => { void remove(workAuth) }}
                  >
                    삭제
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

export default WorkAuthManagePage
