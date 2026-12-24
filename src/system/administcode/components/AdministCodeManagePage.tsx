import { useCallback, useEffect, useState } from 'react'
import { Alert, AlertDescription } from '@/cmn/components/ui/alert'
import { Button } from '@/cmn/components/ui/button'
import { Card, CardContent } from '@/cmn/components/ui/card'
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

/** 한 쪽에 보여 줄 건수. 서버 AdministCodeSearchRequest.DEFAULT_SIZE 와 맞춘다. */
const PAGE_SIZE = 50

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
  const [page, setPage] = useState(1)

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
      setData(await fetchAdministCodes(applied, page, PAGE_SIZE))
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : '행정코드를 불러오지 못했습니다.')
    } finally {
      setLoading(false)
    }
  }, [applied, page])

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
    setApplied(next)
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
  const totalCount = data?.totalCount ?? 0
  const totalPages = data?.totalPages ?? 1
  const firstNo = data ? (data.page - 1) * data.size + 1 : 1
  const seEntries = Object.entries(options?.seCodes ?? {}).sort(([a], [b]) => a.localeCompare(b))

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">행정코드관리</h1>
          <p className="text-sm text-muted-foreground">
            법정동은 공공데이터에서 받아 오고, 행정동은 직접 등록합니다.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" disabled={!options || syncing} onClick={() => { openDialog(null) }}>
            직접 등록
          </Button>
          <Button onClick={() => void sync()} disabled={syncing || !options?.syncAvailable}>
            {syncing ? '받는 중…' : '법정동 동기화'}
          </Button>
        </div>
      </div>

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

      <Card>
        <CardContent className="pt-6">
          <form
            className="grid items-end gap-4 md:grid-cols-3"
            onSubmit={(e) => {
              e.preventDefault()
              runSearch(search)
            }}
          >
            <div className="grid gap-2">
              <Label htmlFor="searchZoneSe">구분</Label>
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
            </div>

            <div className="grid gap-2">
              <Label htmlFor="keyword">지역명 또는 코드</Label>
              <Input
                id="keyword"
                value={search.keyword}
                maxLength={50}
                placeholder="예: 종로구, 11110"
                onChange={(e) => { setSearch({ ...search, keyword: e.target.value }) }}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="searchUseYn">사용여부</Label>
              <Select
                value={search.useYn === '' ? SEARCH_ALL : search.useYn}
                onValueChange={(v) => { setSearch({ ...search, useYn: v === SEARCH_ALL ? '' : v }) }}
              >
                <SelectTrigger id="searchUseYn" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={SEARCH_ALL}>전체</SelectItem>
                  <SelectItem value="Y">Y (사용)</SelectItem>
                  <SelectItem value="N">N (폐지·미사용)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2 md:col-span-3">
              <Button type="submit" disabled={loading}>조회</Button>
              <Button type="button" variant="outline" onClick={() => { runSearch(EMPTY_SEARCH) }}>
                초기화
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="grid min-w-0 gap-3">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>전체 {totalCount.toLocaleString()}건</span>
          <span>{page} / {totalPages} 쪽</span>
        </div>

        <div className="overflow-x-auto rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">순번</TableHead>
                <TableHead>구분</TableHead>
                <TableHead>행정코드</TableHead>
                <TableHead>지역명</TableHead>
                <TableHead>상위코드</TableHead>
                <TableHead>생성일</TableHead>
                <TableHead>폐지일</TableHead>
                <TableHead>출처</TableHead>
                <TableHead>사용</TableHead>
                <TableHead className="text-right">관리</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={10} className="text-center text-muted-foreground">
                    {loading ? '불러오는 중…' : '조건에 맞는 행정코드가 없습니다.'}
                  </TableCell>
                </TableRow>
              )}
              {rows.map((code, index) => (
                <TableRow key={code.administCodeId}>
                  <TableCell className="tabular-nums text-muted-foreground">{firstNo + index}</TableCell>
                  <TableCell>{code.zoneSeNm}</TableCell>
                  <TableCell className="font-mono text-xs">{code.zoneCd}</TableCell>
                  <TableCell className="font-medium">{code.zoneNm}</TableCell>
                  <TableCell className="font-mono text-xs">{code.upperZoneCd ?? '-'}</TableCell>
                  <TableCell className="tabular-nums">{code.creatDe ?? '-'}</TableCell>
                  <TableCell className="tabular-nums">{code.ablDe ?? '-'}</TableCell>
                  <TableCell className="text-muted-foreground">{code.srcSeNm}</TableCell>
                  <TableCell>{code.useYn}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button size="sm" variant="outline" onClick={() => { openDialog(code) }}>
                        수정
                      </Button>
                      {/* 받은 줄은 지워도 다음 동기화에 다시 들어온다. 서버도 막는다. */}
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={code.srcSeCd === SRC_API}
                        title={
                          code.srcSeCd === SRC_API
                            ? '공공데이터에서 받은 코드는 지울 수 없습니다. 사용여부를 N 으로 바꾸세요.'
                            : undefined
                        }
                        onClick={() => void remove(code)}
                      >
                        삭제
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={loading || page <= 1}
            onClick={() => { setPage(page - 1) }}
          >
            이전
          </Button>
          <span className="text-sm text-muted-foreground">{page} / {totalPages}</span>
          <Button
            variant="outline"
            size="sm"
            disabled={loading || page >= totalPages}
            onClick={() => { setPage(page + 1) }}
          >
            다음
          </Button>
        </div>
      </div>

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
