import { useState } from 'react'
import FormDialog, { FormField } from '@/cmn/components/FormDialog'
import ListCard, { EmptyRow } from '@/cmn/components/ListCard'
import SearchCard, { KeywordField, SearchField } from '@/cmn/components/SearchCard'
import { UseYnBadge } from '@/cmn/components/StatusBadge'
import UseYnSelect, { USE_YN_ALL } from '@/cmn/components/UseYnSelect'
import { PlusIcon } from '@/cmn/components/icons'
import { Button } from '@/cmn/components/ui/button'
import { Input } from '@/cmn/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/cmn/components/ui/table'
import { Textarea } from '@/cmn/components/ui/textarea'
import { useClientPaging } from '@/cmn/hooks/usePaging'
import type { Program, ProgramRequest } from '@/cmn/menu/types/menu'
import { matchesKeyword } from '@/cmn/utils/search'
import { createProgram, deleteProgram, updateProgram } from '@/system/menu/services/systemService'

const emptySearch = { keyword: '', useYn: USE_YN_ALL }

interface Props {
  programs: Program[]
  onChanged: () => Promise<void>
  onError: (message: string) => void
}

/** 프로그램(화면 URL) 등록·수정·삭제. 메뉴가 참조하는 실제 화면 목록이다. */
function ProgramTab({ programs, onChanged, onError }: Props) {
  const [search, setSearch] = useState(emptySearch)
  /** 열려 있는 입력 모달. program 이 null 이면 새로 등록한다. */
  const [editing, setEditing] = useState<{ program: Program | null } | null>(null)

  const found = programs.filter(
    (program) => matchesKeyword(search.keyword, program.programNm, program.programUrl, program.programDc)
      && (search.useYn === USE_YN_ALL || program.useYn === search.useYn),
  )
  const { rows, paging } = useClientPaging(found, JSON.stringify(search))

  const remove = async (program: Program) => {
    if (!window.confirm(`'${program.programNm}' 프로그램을 삭제할까요?`)) return
    try {
      await deleteProgram(program.programId)
      await onChanged()
    } catch (error) {
      onError(error instanceof Error ? error.message : '삭제하지 못했습니다.')
    }
  }

  return (
    <div className="space-y-5">
      <SearchCard onReset={() => { setSearch(emptySearch) }}>
        <SearchField label="사용여부" htmlFor="programSearchUseYn" className="sm:w-36">
          <UseYnSelect
            id="programSearchUseYn"
            withAll
            value={search.useYn}
            onChange={(useYn) => { setSearch({ ...search, useYn }) }}
          />
        </SearchField>
        <KeywordField
          id="programKeyword"
          placeholder="프로그램명·URL·설명"
          value={search.keyword}
          onChange={(keyword) => { setSearch({ ...search, keyword }) }}
        />
      </SearchCard>

      <ListCard
        paging={paging}
        actions={(
          <Button size="sm" onClick={() => { setEditing({ program: null }) }}>
            <PlusIcon />
            프로그램 등록
          </Button>
        )}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>프로그램명</TableHead>
              <TableHead>URL</TableHead>
              <TableHead>설명</TableHead>
              <TableHead className="w-28 text-center">사용여부</TableHead>
              <TableHead className="w-36 text-right">관리</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <EmptyRow colSpan={5}>
                {programs.length === 0 ? '등록된 프로그램이 없습니다.' : '검색 결과가 없습니다.'}
              </EmptyRow>
            )}
            {rows.map((program) => (
              <TableRow key={program.programId}>
                <TableCell className="font-medium">{program.programNm}</TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">{program.programUrl}</TableCell>
                <TableCell className="max-w-96 truncate text-muted-foreground" title={program.programDc ?? undefined}>
                  {program.programDc ?? '-'}
                </TableCell>
                <TableCell className="text-center"><UseYnBadge useYn={program.useYn} /></TableCell>
                <TableCell className="space-x-1 text-right">
                  <Button variant="outline" size="sm" onClick={() => { setEditing({ program }) }}>수정</Button>
                  <Button variant="ghost" size="sm" onClick={() => void remove(program)}>삭제</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ListCard>

      {editing && (
        <ProgramDialog
          program={editing.program}
          onClose={() => { setEditing(null) }}
          onSaved={async () => {
            setEditing(null)
            await onChanged()
          }}
        />
      )}
    </div>
  )
}

interface ProgramDialogProps {
  /** 고칠 프로그램. null 이면 새로 등록한다. */
  program: Program | null
  onClose: () => void
  onSaved: () => Promise<void>
}

function ProgramDialog({ program, onClose, onSaved }: ProgramDialogProps) {
  const [form, setForm] = useState<ProgramRequest>({
    programNm: program?.programNm ?? '',
    programUrl: program?.programUrl ?? '',
    programDc: program?.programDc ?? null,
    useYn: program?.useYn ?? 'Y',
  })

  return (
    <FormDialog
      title={program ? '프로그램 수정' : '프로그램 등록'}
      invalid={form.programNm.trim() === '' || form.programUrl.trim() === ''}
      onClose={onClose}
      onSubmit={async () => {
        if (program) await updateProgram(program.programId, form)
        else await createProgram(form)
        await onSaved()
      }}
    >
      <FormField label="프로그램명" htmlFor="programNm" required>
        <Input
          id="programNm"
          value={form.programNm}
          maxLength={100}
          onChange={(e) => { setForm({ ...form, programNm: e.target.value }) }}
        />
      </FormField>
      <FormField
        label="URL"
        htmlFor="programUrl"
        required
        hint="화면 경로를 / 로 시작해 적습니다. 실제로 있는 화면이어야 메뉴에서 이동합니다."
      >
        <Input
          id="programUrl"
          value={form.programUrl}
          maxLength={300}
          placeholder="/system/menu"
          onChange={(e) => { setForm({ ...form, programUrl: e.target.value }) }}
        />
      </FormField>
      <FormField label="사용여부" htmlFor="programUseYn">
        <UseYnSelect id="programUseYn" value={form.useYn} onChange={(useYn) => { setForm({ ...form, useYn }) }} />
      </FormField>
      <FormField label="설명" htmlFor="programDc">
        <Textarea
          id="programDc"
          value={form.programDc ?? ''}
          maxLength={300}
          rows={2}
          onChange={(e) => { setForm({ ...form, programDc: e.target.value || null }) }}
        />
      </FormField>
    </FormDialog>
  )
}

export default ProgramTab
