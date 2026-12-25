import type { ReactNode } from 'react'
import { cn } from '@/cmn/utils/cn'

export type BadgeTone = 'primary' | 'success' | 'warning' | 'danger' | 'neutral'

const TONES: Record<BadgeTone, string> = {
  primary: 'bg-primary/8 text-primary',
  success: 'bg-success/12 text-success',
  warning: 'bg-warning/12 text-warning',
  danger: 'bg-destructive/8 text-destructive',
  neutral: 'bg-muted text-muted-foreground',
}

interface StatusBadgeProps {
  tone?: BadgeTone
  className?: string
  /** 색만으로 뜻을 알리지 않게 늘 글자를 넣는다. */
  children: ReactNode
}

/** 상태나 구분을 알리는 작은 표지. */
function StatusBadge({ tone = 'neutral', className, children }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap',
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

/** 사용여부 표지. */
export function UseYnBadge({ useYn }: { useYn: string }) {
  return useYn === 'Y'
    ? <StatusBadge tone="success">사용</StatusBadge>
    : <StatusBadge>미사용</StatusBadge>
}

export default StatusBadge
