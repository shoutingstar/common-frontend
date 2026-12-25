import { useCallback, useEffect, useState } from 'react'
import FormDialog, { FormField } from '@/cmn/components/FormDialog'
import ListCard, { EmptyRow } from '@/cmn/components/ListCard'
import PageHeader from '@/cmn/components/PageHeader'
import SearchCard, { KeywordField, SearchField } from '@/cmn/components/SearchCard'
import { UseYnBadge } from '@/cmn/components/StatusBadge'
import UseYnSelect, { USE_YN_ALL } from '@/cmn/components/UseYnSelect'
import { PlusIcon } from '@/cmn/components/icons'
import { Alert, AlertDescription } from '@/cmn/components/ui/alert'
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
import { useClientPaging } from '@/cmn/hooks/usePaging'
import { matchesKeyword } from '@/cmn/utils/search'

/** 부서·직위·업무권한이 함께 쓰는 입력값. */
export interface BaseCodeForm {
  cd: string
  nm: string
  dc: string | null
  ordr: number
  useYn: string
}

export interface BaseCode extends BaseCodeForm {
  id: number
  /** 쓰고 있는 사용자 수. 0 이 아니면 서버가 삭제를 막는다. */
  userCnt: number
}

interface BaseCodePageProps {
  title: string
  description: string
  /** '부서' / '직위' / '업무권한' */
  name: string
  /** '부서를' 처럼 조사를 붙인 이름 */
  nameObject: string
  cdExample: string
  nmExample: string
  /** '소속 인원' / '사용 인원' */
  userCntLabel: string
  /** 아래 셋은 화면이 다시 그려져도 바뀌지 않는 함수여야 한다. */
  fetchAll: () => Promise<BaseCode[]>
  /** id 가 null 이면 새로 등록한다. */
  save: (id: number | null, form: BaseCodeForm) => Promise<unknown>
  remove: (id: number) => Promise<unknown>
}

const emptyForm: BaseCodeForm = { cd: '', nm: '', dc: null, ordr: 0, useYn: 'Y' }
const emptySearch = { keyword: '', useYn: USE_YN_ALL }

/**
 * 코드·이름·정렬순서·사용여부로 된 기준정보 관리 화면. 부서관리·직위관리·업무권한관리가 함께 쓴다.
 * 쓰지 않게 된 것은 지우지 않고 사용여부를 미사용으로 둔다. 쓰는 사용자가 남아 있으면 서버가 삭제를 막는다.
 */
function BaseCodePage({
  title,
  description,
  name,
  nameObject,
  cdExample,
  nmExample,
  userCntLabel,
  fetchAll,
  save,
  remove,
}: BaseCodePageProps) {
  const [codes, setCodes] = useState<BaseCode[]>([])
  const [search, setSearch] = useState(emptySearch)
  /** 열려 있는 입력 모달. code 가 null 이면 새로 등록한다. */
  const [editing, setEditing] = useState<{ code: BaseCode | null } | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setCodes(await fetchAll())
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : `${nameObject} 불러오지 못했습니다.`)
    } finally {
      setLoading(false)
    }
  }, [fetchAll, nameObject])

  useEffect(() => {
    void load()
  }, [load])

  const found = codes.filter(
    (code) => matchesKeyword(search.keyword, code.cd, code.nm, code.dc)
      && (search.useYn === USE_YN_ALL || code.useYn === search.useYn),
  )
  const { rows, offset, paging } = useClientPaging(found, JSON.stringify(search))

  const openForm = (code: BaseCode | null) => {
    setError('')
    setNotice('')
    setEditing({ code })
  }

  const removeOne = async (code: BaseCode) => {
    if (!window.confirm(`'${code.nm}' ${nameObject} 지울까요?`)) return
    setError('')
    setNotice('')
    try {
      await remove(code.id)
      setNotice(`${nameObject} 지웠습니다.`)
      await load()
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : `${nameObject} 지우지 못했습니다.`)
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader title={title} description={description} />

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

      <SearchCard onReset={() => { setSearch(emptySearch) }}>
        <SearchField label="사용여부" htmlFor="searchUseYn" className="sm:w-36">
          <UseYnSelect
            id="searchUseYn"
            withAll
            value={search.useYn}
            onChange={(useYn) => { setSearch({ ...search, useYn }) }}
          />
        </SearchField>
        <KeywordField
          id="searchKeyword"
          placeholder={`${name}코드·${name}명·설명`}
          value={search.keyword}
          onChange={(keyword) => { setSearch({ ...search, keyword }) }}
        />
      </SearchCard>

      <ListCard
        loading={loading}
        paging={paging}
        actions={(
          <Button size="sm" onClick={() => { openForm(null) }}>
            <PlusIcon />
            {name} 등록
          </Button>
        )}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-20 text-center">순번</TableHead>
              <TableHead className="w-40">{name}코드</TableHead>
              <TableHead>{name}명</TableHead>
              <TableHead>설명</TableHead>
              <TableHead className="w-24 text-right">정렬순서</TableHead>
              <TableHead className="w-28 text-right">{userCntLabel}</TableHead>
              <TableHead className="w-28 text-center">사용여부</TableHead>
              <TableHead className="w-36 text-right">관리</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <EmptyRow colSpan={8}>
                {loading
                  ? '불러오는 중…'
                  : codes.length === 0
                    ? `아직 없습니다. '${name} 등록' 을 눌러 먼저 등록해 주세요.`
                    : '검색 결과가 없습니다.'}
              </EmptyRow>
            )}
            {rows.map((code, index) => (
              <TableRow key={code.id}>
                <TableCell className="text-center text-muted-foreground tabular-nums">
                  {offset + index + 1}
                </TableCell>
                <TableCell className="font-mono text-xs">{code.cd}</TableCell>
                <TableCell className="font-medium">{code.nm}</TableCell>
                <TableCell className="max-w-96 truncate text-muted-foreground" title={code.dc ?? undefined}>
                  {code.dc ?? '-'}
                </TableCell>
                <TableCell className="text-right tabular-nums">{code.ordr}</TableCell>
                <TableCell className="text-right tabular-nums">{code.userCnt}명</TableCell>
                <TableCell className="text-center"><UseYnBadge useYn={code.useYn} /></TableCell>
                <TableCell className="space-x-1 text-right">
                  <Button size="sm" variant="outline" onClick={() => { openForm(code) }}>수정</Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    /* 쓰는 사용자가 남아 있으면 서버가 막는다. 눌러도 되는 버튼만 보이게 미리 잠근다. */
                    disabled={code.userCnt > 0}
                    title={code.userCnt > 0 ? '쓰고 있는 사용자가 있어 지울 수 없습니다.' : undefined}
                    onClick={() => void removeOne(code)}
                  >
                    삭제
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ListCard>

      {editing && (
        <BaseCodeDialog
          title={`${name} ${editing.code ? '수정' : '등록'}`}
          name={name}
          cdExample={cdExample}
          nmExample={nmExample}
          initial={editing.code ?? emptyForm}
          onClose={() => { setEditing(null) }}
          onSubmit={async (form) => {
            await save(editing.code?.id ?? null, form)
            setEditing(null)
            setNotice(`${nameObject} ${editing.code ? '수정' : '등록'}했습니다.`)
            await load()
          }}
        />
      )}
    </div>
  )
}

interface BaseCodeDialogProps {
  title: string
  name: string
  cdExample: string
  nmExample: string
  initial: BaseCodeForm
  onClose: () => void
  onSubmit: (form: BaseCodeForm) => Promise<void>
}

function BaseCodeDialog({ title, name, cdExample, nmExample, initial, onClose, onSubmit }: BaseCodeDialogProps) {
  const [form, setForm] = useState<BaseCodeForm>({
    cd: initial.cd,
    nm: initial.nm,
    dc: initial.dc,
    ordr: initial.ordr,
    useYn: initial.useYn,
  })

  return (
    <FormDialog
      title={title}
      invalid={form.cd.trim() === '' || form.nm.trim() === ''}
      onClose={onClose}
      onSubmit={() => onSubmit(form)}
    >
      <FormField label={`${name}코드`} htmlFor="cd" required hint="영문·숫자·-·_ 만 쓸 수 있습니다.">
        <Input
          id="cd"
          value={form.cd}
          maxLength={30}
          placeholder={`예: ${cdExample}`}
          onChange={(e) => { setForm({ ...form, cd: e.target.value }) }}
        />
      </FormField>
      <FormField label={`${name}명`} htmlFor="nm" required>
        <Input
          id="nm"
          value={form.nm}
          maxLength={100}
          placeholder={`예: ${nmExample}`}
          onChange={(e) => { setForm({ ...form, nm: e.target.value }) }}
        />
      </FormField>
      <FormField label="설명" htmlFor="dc">
        <Input
          id="dc"
          value={form.dc ?? ''}
          maxLength={300}
          onChange={(e) => { setForm({ ...form, dc: e.target.value === '' ? null : e.target.value }) }}
        />
      </FormField>
      <div className="grid grid-cols-2 gap-4">
        <FormField label="정렬순서" htmlFor="ordr" hint="작을수록 먼저 나옵니다.">
          <Input
            id="ordr"
            type="number"
            value={form.ordr}
            onChange={(e) => { setForm({ ...form, ordr: Number(e.target.value) }) }}
          />
        </FormField>
        <FormField label="사용여부" htmlFor="useYn">
          <UseYnSelect id="useYn" value={form.useYn} onChange={(useYn) => { setForm({ ...form, useYn }) }} />
        </FormField>
      </div>
    </FormDialog>
  )
}

export default BaseCodePage
