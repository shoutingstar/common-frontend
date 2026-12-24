import { useState, type ReactNode } from 'react'
import { Button } from '@/cmn/components/ui/button'
import { Checkbox } from '@/cmn/components/ui/checkbox'
import { Label } from '@/cmn/components/ui/label'
import type { StplatContent } from '@/cmn/stplat/types/stplat'

interface Props {
  stplats: StplatContent[]
  submitting?: boolean
  /** 동의한 약관 번호를 넘긴다. */
  onAgree: (agreedStplatIds: number[]) => void
  /** '취소'나 '로그아웃' 버튼 */
  cancel: ReactNode
}

/** 약관을 읽고 동의하는 부분. 회원가입과 재동의 화면이 함께 쓴다. 필수 약관에 모두 동의해야 넘어간다. */
function StplatAgreeForm({ stplats, submitting = false, onAgree, cancel }: Props) {
  const [agreed, setAgreed] = useState<number[]>([])
  const ready = stplats.every((stplat) => !stplat.esntl || agreed.includes(stplat.stplatId))

  return (
    <div className="space-y-6">
      {stplats.map((stplat) => (
        <section key={stplat.stplatId} className="space-y-2">
          <h2 className="text-sm font-medium wrap-anywhere">
            {stplat.stplatNm}
            <span className="font-normal text-muted-foreground"> · {stplat.aplcDe} 시행</span>
          </h2>
          {/* 키보드로도 끝까지 읽을 수 있게 스크롤 상자에 초점을 준다. */}
          <div
            tabIndex={0}
            role="region"
            aria-label={`${stplat.stplatNm} 내용`}
            className="max-h-72 overflow-y-auto rounded-md border bg-background p-4 text-sm wrap-anywhere whitespace-pre-wrap text-muted-foreground"
          >
            {stplat.stplatCn}
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id={`stplat-${String(stplat.stplatId)}`}
              checked={agreed.includes(stplat.stplatId)}
              onCheckedChange={(checked) => {
                // 연달아 눌러도 앞의 선택이 덮이지 않게 바로 앞 상태에서 바꾼다.
                setAgreed((prev) => checked === true
                  ? [...prev, stplat.stplatId]
                  : prev.filter((id) => id !== stplat.stplatId))
              }}
            />
            <Label htmlFor={`stplat-${String(stplat.stplatId)}`} className="font-normal">
              위 내용에 동의합니다. ({stplat.esntl ? '필수' : '선택'})
            </Label>
          </div>
        </section>
      ))}

      <div className="flex gap-2">
        <Button type="button" disabled={!ready || submitting} onClick={() => { onAgree(agreed) }}>
          {submitting ? '저장 중…' : '동의하고 계속'}
        </Button>
        {cancel}
      </div>
    </div>
  )
}

export default StplatAgreeForm
