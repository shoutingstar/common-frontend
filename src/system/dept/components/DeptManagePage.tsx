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
  createDept,
  deleteDept,
  fetchDepts,
  updateDept,
} from '@/cmn/dept/services/deptService'
import type { Dept, DeptRequest } from '@/cmn/dept/types/dept'

function emptyForm(): DeptRequest {
  return { deptCd: '', deptNm: '', deptDc: null, deptOrdr: 0, useYn: 'Y' }
}

/**
 * 부서관리 화면 (관리자 전용).
 *
 * 사용자의 소속 부서는 메뉴관리 > 사용자 권한 탭에서 지정한다.
 * 여기서는 고를 수 있는 부서 자체를 만든다.
 * 소속이 남아 있는 부서는 서버가 삭제를 막는다. 쓰지 않게 됐으면 사용여부를 N 으로 둔다.
 */
function DeptManagePage() {
  const [depts, setDepts] = useState<Dept[]>([])
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState<DeptRequest>(emptyForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setDepts(await fetchDepts())
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : '부서를 불러오지 못했습니다.')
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

  const startEdit = (dept: Dept) => {
    setEditingId(dept.deptId)
    setForm({
      deptCd: dept.deptCd,
      deptNm: dept.deptNm,
      deptDc: dept.deptDc,
      deptOrdr: dept.deptOrdr,
      useYn: dept.useYn,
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
        await createDept(form)
        setNotice('부서를 등록했습니다.')
      } else {
        await updateDept(editingId, form)
        setNotice('부서를 수정했습니다.')
      }
      setEditingId(null)
      setForm(emptyForm())
      await load()
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : '부서를 저장하지 못했습니다.')
    } finally {
      setSaving(false)
    }
  }

  const remove = async (dept: Dept) => {
    if (!window.confirm(`'${dept.deptNm}' 부서를 지울까요?`)) return

    setError('')
    setNotice('')
    try {
      await deleteDept(dept.deptId)
      setNotice('부서를 지웠습니다.')
      if (editingId === dept.deptId) {
        setEditingId(null)
        setForm(emptyForm())
      }
      await load()
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : '부서를 지우지 못했습니다.')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">부서관리</h1>
        <p className="text-sm text-muted-foreground">
          접속 이력과 사용자 정보에 쓰는 부서를 관리합니다.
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
          <CardTitle>{editingId === null ? '부서 등록' : '부서 수정'}</CardTitle>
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
              <Label htmlFor="deptCd">부서코드</Label>
              <Input
                id="deptCd"
                value={form.deptCd}
                maxLength={30}
                placeholder="DEV"
                onChange={(e) => { setForm({ ...form, deptCd: e.target.value }) }}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="deptNm">부서명</Label>
              <Input
                id="deptNm"
                value={form.deptNm}
                maxLength={100}
                placeholder="개발팀"
                onChange={(e) => { setForm({ ...form, deptNm: e.target.value }) }}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="deptDc">설명</Label>
              <Input
                id="deptDc"
                value={form.deptDc ?? ''}
                maxLength={300}
                onChange={(e) => {
                  setForm({ ...form, deptDc: e.target.value === '' ? null : e.target.value })
                }}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="deptOrdr">정렬순서</Label>
              <Input
                id="deptOrdr"
                type="number"
                value={form.deptOrdr}
                onChange={(e) => { setForm({ ...form, deptOrdr: Number(e.target.value) }) }}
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
              <TableHead className="w-32">부서코드</TableHead>
              <TableHead>부서명</TableHead>
              <TableHead>설명</TableHead>
              <TableHead className="w-24">정렬순서</TableHead>
              <TableHead className="w-24">사용여부</TableHead>
              <TableHead className="w-24">소속 인원</TableHead>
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
            {!loading && depts.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-muted-foreground">
                  등록된 부서가 없습니다. 위에서 먼저 등록해 주세요.
                </TableCell>
              </TableRow>
            )}
            {depts.map((dept) => (
              <TableRow key={dept.deptId}>
                <TableCell className="text-muted-foreground">{dept.deptId}</TableCell>
                <TableCell className="font-mono text-sm">{dept.deptCd}</TableCell>
                <TableCell>{dept.deptNm}</TableCell>
                <TableCell className="text-muted-foreground">{dept.deptDc ?? '-'}</TableCell>
                <TableCell>{dept.deptOrdr}</TableCell>
                <TableCell>{dept.useYn === 'Y' ? '사용' : '미사용'}</TableCell>
                <TableCell>{dept.userCnt}명</TableCell>
                <TableCell className="space-x-2">
                  <Button size="sm" variant="outline" onClick={() => { startEdit(dept) }}>
                    수정
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    /* 소속이 남아 있으면 서버가 막는다. 눌러도 되는 버튼만 보이게 미리 잠근다. */
                    disabled={dept.userCnt > 0}
                    title={dept.userCnt > 0 ? '소속된 사용자가 있어 지울 수 없습니다.' : undefined}
                    onClick={() => { void remove(dept) }}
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

export default DeptManagePage
