import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/cmn/components/ui/dialog'
import { embedPostcode, type PostcodeResult } from '@/cmn/login/utils/postcode'

interface Props {
  open: boolean
  /** 모달이 닫힐 때 호출된다 (배경 클릭, ESC, 닫기 버튼). */
  onOpenChange: (open: boolean) => void
  /** 주소를 고르면 호출된다. 모달은 이 뒤에 저절로 닫힌다. */
  onSelect: (result: PostcodeResult) => void
}

/**
 * 카카오(다음) 우편번호 검색 모달.
 *
 * 검색 UI 는 카카오 스크립트가 직접 그리므로 React 가 관리하지 않는 영역이다.
 * 그려 넣을 자리를 `useRef` 가 아니라 **콜백 ref(상태)** 로 받는다.
 * 모달 내용은 Portal 로 나중에 붙기 때문에, ref 로 받으면 effect 가 도는 시점에
 * 아직 비어 있어서 한 번 걸러진 뒤 다시 실행되지 않는다.
 */
export default function PostcodeDialog({ open, onOpenChange, onSelect }: Props) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!container) return

    let cancelled = false
    setError('')

    embedPostcode(
      container,
      (result) => {
        if (cancelled) return
        onSelect(result)
        onOpenChange(false)
      },
      () => {
        if (!cancelled) onOpenChange(false)
      },
    ).catch((e: unknown) => {
      if (!cancelled) setError(e instanceof Error ? e.message : '주소 검색을 불러오지 못했습니다.')
    })

    // 닫았다 열면 이전 검색 결과가 남지 않도록 비운다.
    return () => {
      cancelled = true
      container.replaceChildren()
    }
  }, [container, onSelect, onOpenChange])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>주소 검색</DialogTitle>
          <DialogDescription>
            도로명, 지번, 건물명 중 하나로 검색하세요. 상세주소는 닫은 뒤에 직접 입력합니다.
          </DialogDescription>
        </DialogHeader>

        {error ? (
          <p className="py-10 text-center text-sm text-destructive">{error}</p>
        ) : (
          <div ref={setContainer} className="h-[460px] w-full" />
        )}
      </DialogContent>
    </Dialog>
  )
}
