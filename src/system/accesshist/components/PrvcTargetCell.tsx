import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/cmn/components/ui/dialog'

/** 처리 대상자 칸. 여러 명이면 '홍길동(hong) 외 4명' 으로 줄이고, 누르면 전체를 보여 준다. */
function PrvcTargetCell({ targets }: { targets: string[] }) {
  if (targets.length === 0) return '-'
  if (targets.length === 1) return targets[0]

  return (
    <Dialog>
      <DialogTrigger className="cursor-pointer underline underline-offset-4">
        {targets[0]} 외 {(targets.length - 1).toLocaleString()}명
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>처리 대상자</DialogTitle>
          <DialogDescription>
            모두 {targets.length.toLocaleString()}명입니다. 이름은 처리 당시의 값입니다.
          </DialogDescription>
        </DialogHeader>
        <ul className="max-h-80 space-y-1 overflow-y-auto text-sm">
          {targets.map((target) => (
            <li key={target}>{target}</li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  )
}

export default PrvcTargetCell
