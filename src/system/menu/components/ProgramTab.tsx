import { useState } from 'react'
import { Button } from '@/cmn/components/ui/button'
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
import { Textarea } from '@/cmn/components/ui/textarea'
import type { Program, ProgramRequest } from '@/cmn/menu/types/menu'
import { createProgram, deleteProgram, updateProgram } from '@/system/menu/services/systemService'

const emptyForm: ProgramRequest = {
  programNm: '',
  programUrl: '',
  programDc: null,
  useYn: 'Y',
}

interface Props {
  programs: Program[]
  onChanged: () => Promise<void>
  onError: (message: string) => void
}

/** 프로그램(화면 URL) 등록·수정·삭제. 메뉴가 참조하는 실제 화면 목록이다. */
function ProgramTab({ programs, onChanged, onError }: Props) {
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState<ProgramRequest>(emptyForm)
  const [saving, setSaving] = useState(false)

  const startCreate = () => {
    setEditingId(null)
    setForm(emptyForm)
  }

  const startEdit = (program: Program) => {
    setEditingId(program.programId)
    setForm({
      programNm: program.programNm,
      programUrl: program.programUrl,
      programDc: program.programDc,
      useYn: program.useYn,
    })
  }

  const submit = async () => {
    setSaving(true)
    try {
      if (editingId === null) {
        await createProgram(form)
      } else {
        await updateProgram(editingId, form)
      }
      await onChanged()
      startCreate()
    } catch (error) {
      onError(error instanceof Error ? error.message : '저장하지 못했습니다.')
    } finally {
      setSaving(false)
    }
  }

  const remove = async (program: Program) => {
    if (!window.confirm(`'${program.programNm}' 프로그램을 삭제할까요?`)) return
    try {
      await deleteProgram(program.programId)
      await onChanged()
      if (editingId === program.programId) startCreate()
    } catch (error) {
      onError(error instanceof Error ? error.message : '삭제하지 못했습니다.')
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="min-w-0 overflow-x-auto rounded-md border bg-card shadow-xs">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>프로그램명</TableHead>
              <TableHead>URL</TableHead>
              <TableHead className="w-16">사용</TableHead>
              <TableHead className="w-32 text-right">관리</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {programs.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground">
                  등록된 프로그램이 없습니다.
                </TableCell>
              </TableRow>
            )}
            {programs.map((program) => (
              <TableRow
                key={program.programId}
                data-state={editingId === program.programId ? 'selected' : undefined}
              >
                <TableCell className="font-medium">{program.programNm}</TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">
                  {program.programUrl}
                </TableCell>
                <TableCell>{program.useYn === 'Y' ? '사용' : '미사용'}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" onClick={() => { startEdit(program) }}>
                    수정
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => void remove(program)}>
                    삭제
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <form
        className="flex h-fit flex-col gap-4 rounded-md border bg-card shadow-xs p-4"
        onSubmit={(event) => {
          event.preventDefault()
          void submit()
        }}
      >
        <p className="text-sm font-semibold">
          {editingId === null ? '프로그램 등록' : '프로그램 수정'}
        </p>

        <div className="grid gap-2">
          <Label htmlFor="programNm">프로그램명</Label>
          <Input
            id="programNm"
            value={form.programNm}
            onChange={(e) => { setForm({ ...form, programNm: e.target.value }) }}
            required
            maxLength={100}
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="programUrl">URL</Label>
          <Input
            id="programUrl"
            value={form.programUrl}
            onChange={(e) => { setForm({ ...form, programUrl: e.target.value }) }}
            placeholder="/system/menu"
            required
            maxLength={300}
          />
          <p className="text-xs text-muted-foreground">
            화면 경로를 / 로 시작해 적는다. 라우터에 등록된 경로여야 이동한다.
          </p>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="programUseYn">사용여부</Label>
          <Select
            value={form.useYn}
            onValueChange={(v) => { setForm({ ...form, useYn: v }) }}
          >
            <SelectTrigger id="programUseYn">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Y">사용</SelectItem>
              <SelectItem value="N">미사용</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="programDc">설명</Label>
          <Textarea
            id="programDc"
            value={form.programDc ?? ''}
            onChange={(e) => { setForm({ ...form, programDc: e.target.value || null }) }}
            maxLength={300}
            rows={2}
          />
        </div>

        <div className="flex gap-2">
          <Button type="submit" disabled={saving} className="flex-1">
            {editingId === null ? '등록' : '수정'}
          </Button>
          {editingId !== null && (
            <Button type="button" variant="outline" onClick={startCreate}>
              취소
            </Button>
          )}
        </div>
      </form>
    </div>
  )
}

export default ProgramTab
