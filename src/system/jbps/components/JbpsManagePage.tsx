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
  createJbps,
  deleteJbps,
  fetchJbpsList,
  updateJbps,
} from '@/cmn/jbps/services/jbpsService'
import type { Jbps, JbpsRequest } from '@/cmn/jbps/types/jbps'

function emptyForm(): JbpsRequest {
  return { jbpsCd: '', jbpsNm: '', jbpsDc: null, jbpsOrdr: 0, useYn: 'Y' }
}

/**
 * 직위관리 화면 (관리자 전용).
 *
 * 사용자의 직위는 사용자계정관리 화면에서 지정한다.
 * 여기서는 고를 수 있는 직위 자체를 만든다.
 * 쓰는 사용자가 남아 있는 직위는 서버가 삭제를 막는다. 쓰지 않게 됐으면 사용여부를 N 으로 둔다.
 */
function JbpsManagePage() {
  const [jbpsList, setJbpsList] = useState<Jbps[]>([])
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState<JbpsRequest>(emptyForm)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setJbpsList(await fetchJbpsList())
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : '직위를 불러오지 못했습니다.')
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

  const startEdit = (jbps: Jbps) => {
    setEditingId(jbps.jbpsId)
    setForm({
      jbpsCd: jbps.jbpsCd,
      jbpsNm: jbps.jbpsNm,
      jbpsDc: jbps.jbpsDc,
      jbpsOrdr: jbps.jbpsOrdr,
      useYn: jbps.useYn,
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
        await createJbps(form)
        setNotice('직위를 등록했습니다.')
      } else {
        await updateJbps(editingId, form)
        setNotice('직위를 수정했습니다.')
      }
      setEditingId(null)
      setForm(emptyForm())
      await load()
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : '직위를 저장하지 못했습니다.')
    } finally {
      setSaving(false)
    }
  }

  const remove = async (jbps: Jbps) => {
    if (!window.confirm(`'${jbps.jbpsNm}' 직위를 지울까요?`)) return

    setError('')
    setNotice('')
    try {
      await deleteJbps(jbps.jbpsId)
      setNotice('직위를 지웠습니다.')
      if (editingId === jbps.jbpsId) {
        setEditingId(null)
        setForm(emptyForm())
      }
      await load()
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : '직위를 지우지 못했습니다.')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">직위관리</h1>
        <p className="text-sm text-muted-foreground">
          사용자 계정에 쓰는 직위를 관리합니다.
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
          <CardTitle>{editingId === null ? '직위 등록' : '직위 수정'}</CardTitle>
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
              <Label htmlFor="jbpsCd">직위코드</Label>
              <Input
                id="jbpsCd"
                value={form.jbpsCd}
                maxLength={30}
                placeholder="MGR"
                onChange={(e) => { setForm({ ...form, jbpsCd: e.target.value }) }}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="jbpsNm">직위명</Label>
              <Input
                id="jbpsNm"
                value={form.jbpsNm}
                maxLength={100}
                placeholder="과장"
                onChange={(e) => { setForm({ ...form, jbpsNm: e.target.value }) }}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="jbpsDc">설명</Label>
              <Input
                id="jbpsDc"
                value={form.jbpsDc ?? ''}
                maxLength={300}
                onChange={(e) => {
                  setForm({ ...form, jbpsDc: e.target.value === '' ? null : e.target.value })
                }}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="jbpsOrdr">정렬순서</Label>
              <Input
                id="jbpsOrdr"
                type="number"
                value={form.jbpsOrdr}
                onChange={(e) => { setForm({ ...form, jbpsOrdr: Number(e.target.value) }) }}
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
              <TableHead className="w-32">직위코드</TableHead>
              <TableHead>직위명</TableHead>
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
            {!loading && jbpsList.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-muted-foreground">
                  등록된 직위가 없습니다. 위에서 먼저 등록해 주세요.
                </TableCell>
              </TableRow>
            )}
            {jbpsList.map((jbps) => (
              <TableRow key={jbps.jbpsId}>
                <TableCell className="text-muted-foreground">{jbps.jbpsId}</TableCell>
                <TableCell className="font-mono text-sm">{jbps.jbpsCd}</TableCell>
                <TableCell>{jbps.jbpsNm}</TableCell>
                <TableCell className="text-muted-foreground">{jbps.jbpsDc ?? '-'}</TableCell>
                <TableCell>{jbps.jbpsOrdr}</TableCell>
                <TableCell>{jbps.useYn === 'Y' ? '사용' : '미사용'}</TableCell>
                <TableCell>{jbps.userCnt}명</TableCell>
                <TableCell className="space-x-2">
                  <Button size="sm" variant="outline" onClick={() => { startEdit(jbps) }}>
                    수정
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    /* 쓰는 사용자가 남아 있으면 서버가 막는다. 눌러도 되는 버튼만 보이게 미리 잠근다. */
                    disabled={jbps.userCnt > 0}
                    title={jbps.userCnt > 0 ? '쓰는 사용자가 있어 지울 수 없습니다.' : undefined}
                    onClick={() => { void remove(jbps) }}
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

export default JbpsManagePage
