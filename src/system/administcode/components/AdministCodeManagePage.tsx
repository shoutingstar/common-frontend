import { useCallback, useEffect, useState } from 'react'
import ListCard, { EmptyRow } from '@/cmn/components/ListCard'
import PageHeader from '@/cmn/components/PageHeader'
import SearchCard, { KeywordField, SearchField } from '@/cmn/components/SearchCard'
import StatusBadge, { UseYnBadge } from '@/cmn/components/StatusBadge'
import UseYnSelect, { USE_YN_ALL } from '@/cmn/components/UseYnSelect'
import { PlusIcon } from '@/cmn/components/icons'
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
import AdministCodeDialog from '@/system/administcode/components/AdministCodeDialog'
import {
  deleteAdministCode,
  fetchAdministCodeOptions,
  fetchAdministCodes,
  syncLegalDong,
} from '@/system/administcode/services/administCodeService'
import {
  SEARCH_ALL,
  SRC_API,
  type AdministCode,
  type AdministCodeOptions,
  type AdministCodePage,
  type AdministCodeSearch,
} from '@/system/administcode/types/administCode'

const EMPTY_SEARCH: AdministCodeSearch = { zoneSeCd: '', keyword: '', useYn: '' }

/**
 * 행정코드관리 화면 (관리자 전용).
 *
 * 법정동은 공공데이터에서 받아 온다. 받은 줄은 고쳐도 다음 동기화에 되돌아가므로 사용여부만 바꾼다.
 * 행정동은 여기서 직접 등록한다.
 */
function AdministCodeManagePage() {
  // 입력 중인 조건과 조회에 쓴 조건을 따로 둔다. 조회 버튼을 눌러야 다시 읽는다.
  const [search, setSearch] = useState<AdministCodeSearch>(EMPTY_SEARCH)
  const [applied, setApplied] = useState<AdministCodeSearch>(EMPTY_SEARCH)
  const { page, size, setPage, setSize } = usePageState()

  const [data, setData] = useState<AdministCodePage | null>(null)
  const [options, setOptions] = useState<AdministCodeOptions | null>(null)
  /** 열려 있는 모달. code 가 null 이면 새로 등록한다. */
  const [dialog, setDialog] = useState<{ code: AdministCode | null } | null>(null)
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setData(await fetchAdministCodes(applied, page, size))
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : '행정코드를 불러오지 못했습니다.')
    } finally {
      setLoading(false)
    }
  }, [applied, page, size])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    fetchAdministCodeOptions()
      .then(setOptions)
      .catch(() => { setError('구분 목록을 불러오지 못했습니다. 화면을 새로 고쳐 주세요.') })
  }, [])

  const clearMessages = () => {
    setError('')
    setNotice('')
  }

  const runSearch = (next: AdministCodeSearch) => {
    clearMessages()
    setSearch(next)
    setApplied({ ...next })
    setPage(1)
  }

  const openDialog = (code: AdministCode | null) => {
    clearMessages()
    setDialog({ code })
  }

  const remove = async (code: AdministCode) => {
    if (!window.confirm(`${code.zoneNm}(${code.zoneCd})을(를) 삭제할까요?`)) return
    clearMessages()
    try {
      await deleteAdministCode(code.administCodeId)
      // 마지막 쪽의 한 줄뿐이던 것을 지웠으면 앞쪽으로 간다. 그대로 두면 빈 쪽이 보인다.
      if (data?.content.length === 1 && page > 1) setPage(page - 1)
      else await load()
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : '삭제하지 못했습니다.')
    }
  }

  const sync = async () => {
    setSyncing(true)
    clearMessages()
    try {
      const result = await syncLegalDong()
      setNotice(
        `법정동 ${result.fetched.toLocaleString()}건을 확인했습니다. ` +
          `추가 ${result.inserted.toLocaleString()}건, 변경 ${result.updated.toLocaleString()}건, ` +
          `폐지 ${result.abolished.toLocaleString()}건입니다.`,
      )
      await load()
    } catch (syncError) {
      setError(syncError instanceof Error ? syncError.message : '동기화하지 못했습니다.')
    } finally {
      setSyncing(false)
    }
  }

  const rows = data?.content ?? []
  const firstNo = data ? (data.page - 1) * data.size + 1 : 1
  const seEntries = Object.entries(options?.seCodes ?? {})

  return (
    <div className="space-y-5">
      <PageHeader
        title="행정코드관리"
        description="법정동은 공공데이터에서 받아 오고, 행정동은 직접 등록합니다."
      />

      {options && !options.syncAvailable && (
        <Alert>
          <AlertDescription>
            공공데이터 서비스키가 없어 동기화 버튼이 닫혀 있습니다. 환경변수
            <code className="mx-1 rounded bg-muted px-1">HOLIDAY_SERVICE_KEY</code>
            를 넣고 백엔드를 다시 띄우면 열립니다. 그 전에도 직접 등록은 됩니다.
          </AlertDescription>
        </Alert>
      )}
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

      <SearchCard
        searching={loading}
        onSearch={() => { runSearch(search) }}
        onReset={() => { runSearch(EMPTY_SEARCH) }}
      >
        <SearchField label="구분" htmlFor="searchZoneSe" className="sm:w-36">
          <Select
            value={search.zoneSeCd === '' ? SEARCH_ALL : search.zoneSeCd}
            onValueChange={(v) => { setSearch({ ...search, zoneSeCd: v === SEARCH_ALL ? '' : v }) }}
          >
            <SelectTrigger id="searchZoneSe" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={SEARCH_ALL}>전체</SelectItem>
              {seEntries.map(([code, name]) => (
                <SelectItem key={code} value={code}>{name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </SearchField>
        <SearchField label="사용여부" htmlFor="searchUseYn" className="sm:w-36">
          <UseYnSelect
            id="searchUseYn"
            withAll
            value={search.useYn === '' ? USE_YN_ALL : search.useYn}
            onChange={(v) => { setSearch({ ...search, useYn: v === USE_YN_ALL ? '' : v }) }}
          />
        </SearchField>
        <KeywordField
          id="keyword"
          label="지역명 또는 코드"
          placeholder="예: 종로구, 11110"
          value={search.keyword}
          onChange={(keyword) => { setSearch({ ...search, keyword }) }}
        />
      </SearchCard>

      <ListCard
        loading={loading}
        paging={{ page, size, totalCount: data?.totalCount ?? 0, setPage, setSize }}
        actions={(
          <>
            <Button
              size="sm"
              variant="outline"
              disabled={syncing || !options?.syncAvailable}
              onClick={() => void sync()}
            >
              {syncing ? '받는 중…' : '법정동 동기화'}
            </Button>
            <Button size="sm" disabled={!options || syncing} onClick={() => { openDialog(null) }}>
              <PlusIcon />
              행정코드 등록
            </Button>
          </>
        )}
      >
        <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-20 text-center">순번</TableHead>
                <TableHead>구분</TableHead>
                <TableHead>행정코드</TableHead>
                <TableHead>지역명</TableHead>
                <TableHead>상위코드</TableHead>
                <TableHead>생성일</TableHead>
                <TableHead>폐지일</TableHead>
                <TableHead>출처</TableHead>
                <TableHead className="text-center">사용여부</TableHead>
                <TableHead className="text-right">관리</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 && (
                <EmptyRow colSpan={10}>
                  {loading ? '불러오는 중…' : '조건에 맞는 행정코드가 없습니다.'}
                </EmptyRow>
              )}
              {rows.map((code, index) => (
                <TableRow key={code.administCodeId}>
                  <TableCell className="text-center text-muted-foreground tabular-nums">{firstNo + index}</TableCell>
                  <TableCell><StatusBadge tone="primary">{code.zoneSeNm}</StatusBadge></TableCell>
                  <TableCell className="font-mono text-xs">{code.zoneCd}</TableCell>
                  <TableCell className="font-medium">{code.zoneNm}</TableCell>
                  <TableCell className="font-mono text-xs">{code.upperZoneCd ?? '-'}</TableCell>
                  <TableCell className="tabular-nums">{code.creatDe ?? '-'}</TableCell>
                  <TableCell className="tabular-nums">{code.ablDe ?? '-'}</TableCell>
                  <TableCell className="text-muted-foreground">{code.srcSeNm}</TableCell>
                  <TableCell className="text-center"><UseYnBadge useYn={code.useYn} /></TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button size="sm" variant="outline" onClick={() => { openDialog(code) }}>
                        수정
                      </Button>
                      {/* 받은 줄은 지워도 다음 동기화에 다시 들어온다. 서버도 막는다. */}
                      {code.srcSeCd !== SRC_API && (
                        <Button size="sm" variant="ghost" onClick={() => void remove(code)}>
                          삭제
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
        </Table>
      </ListCard>

      {dialog && (
        <AdministCodeDialog
          key={dialog.code?.administCodeId ?? 'new'}
          code={dialog.code}
          seCodes={options?.seCodes ?? {}}
          onClose={() => { setDialog(null) }}
          onSaved={async (saved) => {
            setNotice(`${saved.zoneNm}(${saved.zoneCd})을(를) 저장했습니다.`)
            await load()
          }}
        />
      )}
    </div>
  )
}

export default AdministCodeManagePage
