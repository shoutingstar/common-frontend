import { useCallback, useEffect, useRef, useState } from 'react'
import PageHeader from '@/cmn/components/PageHeader'
import { Alert, AlertDescription } from '@/cmn/components/ui/alert'
import { Button } from '@/cmn/components/ui/button'
import { Checkbox } from '@/cmn/components/ui/checkbox'
import { Input } from '@/cmn/components/ui/input'
import { Label } from '@/cmn/components/ui/label'
import Map2d from '@/cmn/map/components/Map2d'
import Map3d from '@/cmn/map/components/Map3d'
import ParcelCard from '@/cmn/map/components/ParcelCard'
import {
  fetchMapConfig, fetchParcel, findMapError, searchAddresses,
} from '@/cmn/map/services/mapService'
import type { Address, BaseMap, MapConfig, MapView, Measure, Parcel } from '@/cmn/map/types/map'
import { CADASTRAL_MIN_ZOOM } from '@/cmn/map/utils/cadastral'
import { cn } from '@/cmn/utils/cn'

/** 처음 보여 줄 곳. 서울시청이고, 지적도가 바로 보이는 확대 단계다. */
const FIRST_VIEW: MapView = { lon: 126.978, lat: 37.5665, zoom: 17 }

/** 검색 결과로 옮겨 갈 때의 확대 단계. */
const SEARCH_ZOOM = 18

const messageOf = (error: unknown, fallback: string) => error instanceof Error ? error.message : fallback

/** 잰 값 표시. 길면 km, 넓으면 ㎢ 로 바꾼다. */
function formatMeasure(kind: Measure, value: number) {
  const [unit, bigUnit, limit] = kind === 'length' ? ['m', 'km', 1_000] : ['㎡', '㎢', 1_000_000]
  return value < limit
    ? `${value.toLocaleString(undefined, { maximumFractionDigits: 1 })}${unit}`
    : `${(value / limit).toLocaleString(undefined, { maximumFractionDigits: 2 })}${bigUnit}`
}

/** 둘 가운데 하나를 고르는 버튼 묶음. */
function Choice<T extends string>({ label, value, options, onChange }: {
  label: string
  value: T | null
  options: [T, string][]
  onChange: (value: T) => void
}) {
  return (
    <div role="group" aria-label={label} className="flex gap-1">
      {options.map(([option, name]) => (
        <Button
          key={option}
          size="sm"
          variant={option === value ? 'default' : 'outline'}
          aria-pressed={option === value}
          onClick={() => { onChange(option) }}
        >
          {name}
        </Button>
      ))}
    </div>
  )
}

/** 지도 화면. 연속지적도를 2D 와 3D 로 본다. */
function MapPage() {
  const [config, setConfig] = useState<MapConfig | null>(null)
  const [mode, setMode] = useState<'2d' | '3d'>('2d')
  const [base, setBase] = useState<BaseMap>('normal')
  const [showCadastral, setShowCadastral] = useState(true)
  const [zoom, setZoom] = useState(FIRST_VIEW.zoom)
  const [measure, setMeasure] = useState<Measure | null>(null)
  const [measured, setMeasured] = useState<number | null>(null)
  const [parcel, setParcel] = useState<Parcel | null>(null)
  const [keyword, setKeyword] = useState('')
  const [addresses, setAddresses] = useState<Address[] | null>(null)
  const [target, setTarget] = useState<MapView | null>(null)
  const [error, setError] = useState('')

  const viewRef = useRef(FIRST_VIEW)
  /** 마지막으로 누른 곳의 조회만 화면에 쓴다. 늦게 온 앞 조회는 버린다. */
  const pickSeq = useRef(0)
  /** 그림 여러 칸이 한꺼번에 실패해도 까닭은 한 번만 알아본다. */
  const tileErrorChecked = useRef(false)

  useEffect(() => {
    fetchMapConfig()
      .then(setConfig)
      .catch((e: unknown) => { setError(messageOf(e, '지도를 불러오지 못했습니다.')) })
  }, [])

  const pick = async (lon: number, lat: number) => {
    const seq = ++pickSeq.current
    setError('')
    try {
      const found = await fetchParcel(lon, lat)
      if (seq === pickSeq.current) setParcel(found)
    } catch (e) {
      if (seq !== pickSeq.current) return
      setParcel(null)
      setError(messageOf(e, '필지 정보를 불러오지 못했습니다.'))
    }
  }

  const closeParcel = () => {
    pickSeq.current++
    setParcel(null)
  }

  const search = async () => {
    setError('')
    try {
      setAddresses(await searchAddresses(keyword))
    } catch (e) {
      setAddresses(null)
      setError(messageOf(e, '주소를 찾지 못했습니다.'))
    }
  }

  const moveTo = ({ lon, lat }: Address) => {
    setAddresses(null)
    setParcel(null)
    setTarget({ lon, lat, zoom: SEARCH_ZOOM })
    void pick(lon, lat)
  }

  const changeMode = (next: '2d' | '3d') => {
    setError('')
    setMeasure(null)
    // 남겨 두면 새로 뜬 지도가 보던 곳이 아니라 예전 검색 결과로 간다.
    setTarget(null)
    setMode(next)
  }

  const handleTileError = useCallback(() => {
    if (tileErrorChecked.current) return
    tileErrorChecked.current = true
    void findMapError().then((message) => { if (message) setError(message) })
  }, [])

  return (
    <div className="flex flex-1 flex-col gap-4">
      <PageHeader
        title="지도"
        description="연속지적도를 2D와 3D로 봅니다. 참고용이며 측량이나 법적 증빙에는 쓸 수 없습니다."
      />

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {config?.configured === false && (
        <Alert>
          <AlertDescription>
            브이월드 인증키가 등록되지 않아 지도를 띄울 수 없습니다. 관리자에게 문의하세요.
          </AlertDescription>
        </Alert>
      )}

      {config?.configured && (
        <>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border bg-card p-3 shadow-xs">
            <form
              className="flex w-full gap-2 sm:w-auto"
              onSubmit={(e) => {
                e.preventDefault()
                void search()
              }}
            >
              <Input
                aria-label="주소 또는 지번"
                placeholder="주소 또는 지번"
                className="sm:w-64"
                value={keyword}
                onChange={(e) => { setKeyword(e.target.value) }}
              />
              <Button type="submit" variant="outline">검색</Button>
            </form>
            <Choice label="지도 종류" value={mode} options={[['2d', '2D'], ['3d', '3D']]} onChange={changeMode} />
            <div className="flex items-center gap-2">
              <Checkbox
                id="showCadastral"
                checked={showCadastral}
                onCheckedChange={(checked) => { setShowCadastral(checked === true) }}
              />
              <Label htmlFor="showCadastral">지적도</Label>
            </div>
            {/* 3D 는 늘 위성사진 위에 그려지고, 재기는 2D 에서만 한다. */}
            {mode === '2d' && (
              <>
                <Choice
                  label="배경지도"
                  value={base}
                  options={[['normal', '일반'], ['satellite', '위성']]}
                  onChange={setBase}
                />
                <Choice
                  label="재기"
                  value={measure}
                  options={[['length', '거리 재기'], ['area', '면적 재기']]}
                  onChange={(next) => { setMeasure(next === measure ? null : next) }}
                />
              </>
            )}
          </div>

          <div className="relative min-h-[32rem] flex-1 overflow-hidden rounded-xl border bg-muted shadow-xs">
            {mode === '2d' ? (
              <Map2d
                config={config}
                viewRef={viewRef}
                target={target}
                base={base}
                showCadastral={showCadastral}
                measure={measure}
                parcel={parcel}
                onPick={(lon, lat) => void pick(lon, lat)}
                onMeasure={setMeasured}
                onZoom={setZoom}
                onTileError={handleTileError}
              />
            ) : (
              <Map3d
                config={config}
                viewRef={viewRef}
                target={target}
                showCadastral={showCadastral}
                parcel={parcel}
                onPick={(lon, lat) => void pick(lon, lat)}
                onError={setError}
              />
            )}

            {/* 조작 버튼이 2D 는 왼쪽 위, 3D 는 오른쪽 위에 있어 반대쪽에 띄운다. */}
            <div
              className={cn(
                'pointer-events-none absolute top-3 z-10 flex flex-col gap-3 *:pointer-events-auto *:w-full *:max-w-80',
                mode === '2d' ? 'right-3 left-12 items-end' : 'right-16 left-3 items-start',
              )}
            >
              {addresses && (
                <section aria-label="검색 결과" className="rounded-md border bg-background text-sm shadow-md">
                  <div className="flex items-center justify-between border-b py-1 pr-1 pl-4">
                    <h2 className="font-semibold">검색 결과 {addresses.length}건</h2>
                    <Button variant="ghost" size="sm" onClick={() => { setAddresses(null) }}>닫기</Button>
                  </div>
                  {addresses.length === 0 && (
                    <p className="p-4 text-muted-foreground">
                      찾는 주소가 없습니다. 동 이름과 지번, 또는 도로명과 건물번호로 찾아 보세요.
                    </p>
                  )}
                  <ul className="max-h-72 overflow-y-auto">
                    {addresses.map((address, index) => (
                      <li key={index} className="border-b last:border-b-0">
                        <button
                          type="button"
                          className="w-full px-4 py-2 text-left hover:bg-accent"
                          onClick={() => { moveTo(address) }}
                        >
                          {address.roadAddr ?? address.parcelAddr}
                          {address.bldNm && ` (${address.bldNm})`}
                          {address.roadAddr && address.parcelAddr && (
                            <span className="block text-xs text-muted-foreground">{address.parcelAddr}</span>
                          )}
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {parcel && <ParcelCard parcel={parcel} onClose={closeParcel} />}
            </div>

            {measure && (
              <p role="status" className="absolute bottom-3 left-1/2 z-10 -translate-x-1/2 rounded-md border bg-background px-3 py-1.5 text-sm shadow-md">
                {measured === null
                  ? '지도를 눌러 점을 찍고, 두 번 누르면 끝납니다.'
                  : `${measure === 'length' ? '거리' : '면적'} ${formatMeasure(measure, measured)}`}
              </p>
            )}
            {mode === '2d' && !measure && showCadastral && zoom < CADASTRAL_MIN_ZOOM && (
              <p className="absolute bottom-3 left-1/2 z-10 -translate-x-1/2 rounded-md border bg-background px-3 py-1.5 text-sm shadow-md">
                지도를 확대하면 지적도가 보입니다.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default MapPage
