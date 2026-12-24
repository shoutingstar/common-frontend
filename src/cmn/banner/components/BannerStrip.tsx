import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@/cmn/components/ui/button'
import { bannerImageUrl, fetchMainBanners } from '@/cmn/banner/services/bannerService'
import type { MainBanner } from '@/cmn/banner/types/banner'

/** 자동으로 넘어가는 간격 (밀리초) */
const SLIDE_INTERVAL = 4000

/** 배너 하나. 사이트 안 경로는 그 자리에서, 바깥 주소는 새 창에서 연다. */
function BannerItem({ banner }: { banner: MainBanner }) {
  const image = (
    <img
      src={bannerImageUrl(banner)}
      alt={banner.bannerNm}
      className="size-full object-contain"
      draggable={false}
    />
  )
  const box =
    'block h-16 w-48 overflow-hidden rounded-md border bg-white p-1 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring'

  if (!banner.linkUrl) return <div className={box}>{image}</div>
  if (banner.linkUrl.startsWith('/')) {
    return <Link to={banner.linkUrl} title={banner.bannerNm} className={box}>{image}</Link>
  }
  return (
    <a
      href={banner.linkUrl}
      target="_blank"
      rel="noopener noreferrer"
      title={`${banner.bannerNm} (새 창)`}
      className={box}
    >
      {image}
    </a>
  )
}

/**
 * 메인화면 하단 배너. 한 줄로 놓고, 화면보다 많으면 하나씩 자동으로 넘긴다.
 *
 * 마우스를 올리거나 키보드로 들어와 있는 동안에는 멈춘다. 누르려는 순간 움직이면 엉뚱한 것을 누른다.
 * 게시 중인 배너가 없으면 아무것도 그리지 않는다.
 */
function BannerStrip() {
  const [banners, setBanners] = useState<MainBanner[]>([])
  const listRef = useRef<HTMLUListElement>(null)
  /** 부드럽게 넘어가는 중일 때의 도착 위치. 멈추면 null 이다. */
  const goalRef = useRef<number | null>(null)
  /** 배너가 한 줄을 넘치는지. 넘칠 때만 넘기는 버튼을 보여 준다. */
  const [overflowing, setOverflowing] = useState(false)
  // 움직임을 줄이도록 설정한 사람에게는 멈춘 채로 시작한다.
  const [playing, setPlaying] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [held, setHeld] = useState(false)

  useEffect(() => {
    // 배너는 곁들임이라, 못 불러와도 메인화면에 오류를 띄우지 않는다.
    fetchMainBanners().then(setBanners).catch(() => { setBanners([]) })
  }, [])

  useEffect(() => {
    const list = listRef.current
    if (!list) return
    const observer = new ResizeObserver(() => {
      setOverflowing(list.scrollWidth > list.clientWidth + 1)
    })
    observer.observe(list)
    return () => { observer.disconnect() }
  }, [banners])

  /** 한 칸 옮긴다. 끝에서는 처음으로, 처음에서는 끝으로 돌아간다. */
  const move = useCallback((direction: 1 | -1) => {
    const list = listRef.current
    const [first, second] = list?.children ?? []
    if (!list || !(first instanceof HTMLElement) || !(second instanceof HTMLElement)) return

    const step = second.offsetLeft - first.offsetLeft
    const end = list.scrollWidth - list.clientWidth
    // 넘어가는 도중에 또 누르면 도착할 자리를 기준으로 센다. 지금 위치로 세면 칸이 어긋난다.
    const from = goalRef.current ?? list.scrollLeft
    let left: number
    if (direction === 1) {
      left = from >= end - 1 ? 0 : Math.min(end, (Math.floor(from / step + 0.01) + 1) * step)
    } else {
      left = from <= 1 ? end : Math.max(0, (Math.ceil(from / step - 0.01) - 1) * step)
    }
    goalRef.current = left
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    list.scrollTo({ left, behavior: reduced ? 'auto' : 'smooth' })
  }, [])

  useEffect(() => {
    if (!overflowing || !playing || held) return
    const timer = window.setInterval(() => { move(1) }, SLIDE_INTERVAL)
    return () => { window.clearInterval(timer) }
  }, [overflowing, playing, held, move])

  if (banners.length === 0) return null

  return (
    <section aria-label="배너" className="flex min-w-0 flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center">
      <ul
        ref={listRef}
        className="flex min-w-0 gap-3 overflow-x-auto sm:flex-1 [scrollbar-width:none]"
        onScrollEnd={() => { goalRef.current = null }}
        onMouseEnter={() => { setHeld(true) }}
        onMouseLeave={() => { setHeld(false) }}
        onFocus={() => { setHeld(true) }}
        onBlur={() => { setHeld(false) }}
      >
        {banners.map((banner) => (
          <li key={banner.bannerId} className="shrink-0">
            <BannerItem banner={banner} />
          </li>
        ))}
      </ul>

      {overflowing && (
        <div className="flex shrink-0 gap-1">
          <Button size="sm" variant="outline" onClick={() => { move(-1) }}>이전</Button>
          <Button size="sm" variant="outline" onClick={() => { setPlaying(!playing) }}>
            {playing ? '멈춤' : '재생'}
          </Button>
          <Button size="sm" variant="outline" onClick={() => { move(1) }}>다음</Button>
        </div>
      )}
    </section>
  )
}

export default BannerStrip
