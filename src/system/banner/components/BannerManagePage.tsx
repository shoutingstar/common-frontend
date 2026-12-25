import { useCallback, useEffect, useState } from 'react'
import ListCard, { EmptyRow } from '@/cmn/components/ListCard'
import PageHeader from '@/cmn/components/PageHeader'
import SearchCard, { KeywordField } from '@/cmn/components/SearchCard'
import StatusBadge from '@/cmn/components/StatusBadge'
import { PlusIcon } from '@/cmn/components/icons'
import { Alert, AlertDescription } from '@/cmn/components/ui/alert'
import { Button } from '@/cmn/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/cmn/components/ui/table'
import { bannerImageUrl, deleteBanner, fetchBanners } from '@/cmn/banner/services/bannerService'
import type { Banner } from '@/cmn/banner/types/banner'
import { useClientPaging } from '@/cmn/hooks/usePaging'
import { matchesKeyword } from '@/cmn/utils/search'
import BannerDialog from '@/system/banner/components/BannerDialog'

/** 게시기간 표시. 비워 둔 쪽은 비운 대로 보여 준다. */
const periodOf = (banner: Banner) =>
  banner.bgngDe || banner.endDe ? `${banner.bgngDe ?? ''} ~ ${banner.endDe ?? ''}` : '상시'

/** 배너관리 화면 (관리자 전용). */
function BannerManagePage() {
  const [banners, setBanners] = useState<Banner[]>([])
  /** 열려 있는 모달. banner 가 null 이면 새로 등록한다. */
  const [dialog, setDialog] = useState<{ banner: Banner | null } | null>(null)
  const [keyword, setKeyword] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = useCallback(async () => {
    try {
      setBanners(await fetchBanners())
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : '배너를 불러오지 못했습니다.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const openDialog = (banner: Banner | null) => {
    setError('')
    setNotice('')
    setDialog({ banner })
  }

  const remove = async (banner: Banner) => {
    if (!window.confirm(`배너 '${banner.bannerNm}'을(를) 삭제할까요? 이미지도 함께 지워집니다.`)) return
    setError('')
    setNotice('')
    try {
      await deleteBanner(banner.bannerId)
      await load()
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : '삭제하지 못했습니다.')
    }
  }

  const found = banners.filter(
    (banner) => matchesKeyword(keyword, banner.bannerNm, banner.bannerDc, banner.linkUrl, banner.dispSttsNm),
  )
  const { rows, paging } = useClientPaging(found, keyword)
  const nextOrdr = Math.min(9999, Math.max(0, ...banners.map((banner) => banner.bannerOrdr)) + 1)

  return (
    <div className="space-y-5">
      <PageHeader title="배너관리" description="상태가 게시중인 배너가 메인화면 하단에 나옵니다." />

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

      <SearchCard onReset={() => { setKeyword('') }}>
        <KeywordField
          id="searchKeyword"
          placeholder="배너명·설명·링크 주소·상태"
          value={keyword}
          onChange={setKeyword}
        />
      </SearchCard>

      <ListCard
        loading={loading}
        paging={paging}
        actions={(
          <Button size="sm" onClick={() => { openDialog(null) }} disabled={loading}>
            <PlusIcon />
            배너 등록
          </Button>
        )}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-20 text-center">순서</TableHead>
              <TableHead>이미지</TableHead>
              <TableHead>배너명</TableHead>
              <TableHead>링크 주소</TableHead>
              <TableHead>게시기간</TableHead>
              <TableHead>상태</TableHead>
              <TableHead className="text-right">관리</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <EmptyRow colSpan={7}>
                {loading ? '불러오는 중…' : banners.length === 0 ? '등록한 배너가 없습니다.' : '검색 결과가 없습니다.'}
              </EmptyRow>
            )}
            {rows.map((banner) => (
              <TableRow key={banner.bannerId}>
                <TableCell className="text-center text-muted-foreground tabular-nums">{banner.bannerOrdr}</TableCell>
                <TableCell>
                  <img
                    src={bannerImageUrl(banner)}
                    alt=""
                    className="h-10 w-30 max-w-none rounded-md border bg-white object-contain"
                  />
                </TableCell>
                <TableCell>
                  <p className="font-medium">{banner.bannerNm}</p>
                  {banner.bannerDc && (
                    <p className="max-w-72 truncate text-xs text-muted-foreground" title={banner.bannerDc}>
                      {banner.bannerDc}
                    </p>
                  )}
                </TableCell>
                <TableCell>
                  <p className="max-w-60 truncate text-muted-foreground" title={banner.linkUrl ?? undefined}>
                    {banner.linkUrl ?? '-'}
                  </p>
                </TableCell>
                <TableCell className="tabular-nums">{periodOf(banner)}</TableCell>
                <TableCell>
                  <StatusBadge tone={banner.dispSttsCd === 'SHOWING' ? 'success' : 'neutral'}>
                    {banner.dispSttsNm}
                  </StatusBadge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button size="sm" variant="outline" onClick={() => { openDialog(banner) }}>수정</Button>
                    <Button size="sm" variant="ghost" onClick={() => void remove(banner)}>삭제</Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ListCard>

      {dialog && (
        <BannerDialog
          key={dialog.banner?.bannerId ?? 'new'}
          banner={dialog.banner}
          nextOrdr={nextOrdr}
          onClose={() => { setDialog(null) }}
          onSaved={async (saved) => {
            setNotice(`배너 '${saved.bannerNm}'을(를) 저장했습니다. 지금 상태는 ${saved.dispSttsNm}입니다.`)
            await load()
          }}
        />
      )}
    </div>
  )
}

export default BannerManagePage
