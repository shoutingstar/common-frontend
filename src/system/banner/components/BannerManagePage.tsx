import { useCallback, useEffect, useState } from 'react'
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
import { cn } from '@/cmn/utils/cn'
import BannerDialog from '@/system/banner/components/BannerDialog'

/** 게시기간 표시. 비워 둔 쪽은 비운 대로 보여 준다. */
const periodOf = (banner: Banner) =>
  banner.bgngDe || banner.endDe ? `${banner.bgngDe ?? ''} ~ ${banner.endDe ?? ''}` : '상시'

/** 배너관리 화면 (관리자 전용). */
function BannerManagePage() {
  const [banners, setBanners] = useState<Banner[]>([])
  /** 열려 있는 모달. banner 가 null 이면 새로 등록한다. */
  const [dialog, setDialog] = useState<{ banner: Banner | null } | null>(null)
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

  const nextOrdr = Math.min(9999, Math.max(0, ...banners.map((banner) => banner.bannerOrdr)) + 1)

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">배너관리</h1>
          <p className="text-sm text-muted-foreground">
            상태가 게시중인 배너가 메인화면 하단에 나옵니다.
          </p>
        </div>
        <Button onClick={() => { openDialog(null) }} disabled={loading}>배너 등록</Button>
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

      <div className="min-w-0 overflow-x-auto rounded-md border bg-card shadow-xs">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16">순서</TableHead>
              <TableHead>이미지</TableHead>
              <TableHead>배너명</TableHead>
              <TableHead>링크 주소</TableHead>
              <TableHead>게시기간</TableHead>
              <TableHead>상태</TableHead>
              <TableHead className="text-right">관리</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {banners.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground">
                  {loading ? '불러오는 중…' : '등록한 배너가 없습니다.'}
                </TableCell>
              </TableRow>
            )}
            {banners.map((banner) => (
              <TableRow key={banner.bannerId}>
                <TableCell className="tabular-nums">{banner.bannerOrdr}</TableCell>
                <TableCell>
                  <img
                    src={bannerImageUrl(banner)}
                    alt=""
                    className="h-8 w-24 max-w-none rounded border bg-white object-contain"
                  />
                </TableCell>
                <TableCell>
                  <p className="font-medium">{banner.bannerNm}</p>
                  {banner.bannerDc && (
                    <p className="max-w-40 truncate text-xs text-muted-foreground" title={banner.bannerDc}>
                      {banner.bannerDc}
                    </p>
                  )}
                </TableCell>
                <TableCell>
                  <p className="max-w-32 truncate" title={banner.linkUrl ?? undefined}>
                    {banner.linkUrl ?? '-'}
                  </p>
                </TableCell>
                <TableCell className="tabular-nums">{periodOf(banner)}</TableCell>
                <TableCell>
                  <span
                    className={cn(
                      'rounded-full border px-2 py-0.5 text-xs',
                      banner.dispSttsCd === 'SHOWING'
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'text-muted-foreground',
                    )}
                  >
                    {banner.dispSttsNm}
                  </span>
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
      </div>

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
