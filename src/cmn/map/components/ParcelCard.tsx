import { XIcon } from '@/cmn/components/icons'
import { Button } from '@/cmn/components/ui/button'
import type { Parcel } from '@/cmn/map/types/map'
import { splitJibun } from '@/cmn/map/utils/cadastral'

/** 누른 필지의 정보. 지도 위에 띄운다. */
function ParcelCard({ parcel, onClose }: { parcel: Parcel; onClose: () => void }) {
  const { number, category } = splitJibun(parcel.jibun)
  const base = parcel.gosiYear
    ? ` (${parcel.gosiYear}년${parcel.gosiMonth ? ` ${String(Number(parcel.gosiMonth))}월` : ''} 기준)`
    : ''
  const rows = [
    ['지번', number],
    ['지목', category],
    ['개별공시지가', parcel.jiga === null ? null : `${parcel.jiga.toLocaleString()}원/㎡${base}`],
    ['필지 고유번호', parcel.pnu],
  ]

  return (
    <section aria-label="필지 정보" className="rounded-md border bg-background p-4 text-sm shadow-md">
      <div className="mb-3 flex items-start justify-between gap-2">
        <h2 className="font-semibold">{parcel.addr ?? '주소 없음'}</h2>
        <Button variant="ghost" size="icon" className="-mt-2 -mr-2 size-8 shrink-0" aria-label="필지 정보 닫기" onClick={onClose}>
          <XIcon className="size-4" />
        </Button>
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="break-all">{value ?? '-'}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export default ParcelCard
