import { useEffect, useEffectEvent, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { CADASTRAL_URL } from '@/cmn/map/services/mapService'
import type { MapView, Parcel, VworldConfig } from '@/cmn/map/types/map'
import type { Cesium, Viewer, Vworld3dWindow, VwMap } from '@/cmn/map/types/vworld3d'
import { TILE_MAX_ZOOM, TILE_MIN_ZOOM } from '@/cmn/map/utils/cadastral'
import { CAMERA_TILT, halfScreen, moveCamera, toMapView } from '@/cmn/map/utils/camera'

/**
 * 지적도를 그리기 시작하는 지형 조각의 단계. 브이월드 지형의 13단계는 지도 그림의 16단계와 크기가 비슷하다.
 * 이보다 멀면 브이월드가 빈 그림을 준다.
 */
const CADASTRAL_MIN_TERRAIN_LEVEL = 13

interface Props {
  config: VworldConfig
  viewRef: RefObject<MapView>
  target: MapView | null
  showCadastral: boolean
  parcel: Parcel | null
  onPick: (lon: number, lat: number) => void
  onError: (message: string) => void
}

interface Loaded {
  map: VwMap
  viewer: Viewer
  cesium: Cesium
  setCadastral: (show: boolean) => void
}

/** 3D 지도 (브이월드 WebGL 3D 지도 API 3.0). 지형과 건물은 브이월드가 올려 준다. */
function Map3d({ config, viewRef, target, showCadastral, parcel, onPick, onError }: Props) {
  const frameRef = useRef<HTMLIFrameElement>(null)
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const handlePick = useEffectEvent(onPick)

  const start = () => {
    const win = frameRef.current?.contentWindow as Vworld3dWindow | null
    const { vw } = win ?? {}
    if (!win || !vw || win.vworldIsValid !== 'true') {
      onError(win?.vworldErrMsg
        ? `브이월드가 요청을 거절했습니다: ${win.vworldErrMsg}`
        : '브이월드 3D 지도를 불러오지 못했습니다.')
      return
    }

    const first = viewRef.current
    const map = new vw.Map()
    map.setOption({
      mapId: 'map3d',
      // 비스듬히 볼 때 브이월드는 좌표를 카메라 자리가 아니라 바라볼 곳으로 읽는다.
      initPosition: new vw.CameraPosition(
        new vw.CoordZ(first.lon, first.lat, halfScreen(first, win.innerHeight)),
        new vw.Direction(0, CAMERA_TILT, 0),
      ),
      logo: true,
      navigation: true,
    })
    map.start()

    vw.ws3dInitCallBack = () => {
      const { Cesium: cesium, ws3d } = win
      if (!cesium || !ws3d) return
      const cadastral = new cesium.ImageryLayer(
        new cesium.UrlTemplateImageryProvider({
          url: `${window.location.origin}${CADASTRAL_URL}?line=true`,
          rectangle: cesium.Rectangle.fromDegrees(124, 32.5, 132.5, 39.5),
          minimumLevel: TILE_MIN_ZOOM,
          maximumLevel: TILE_MAX_ZOOM,
        }),
        { minimumTerrainLevel: CADASTRAL_MIN_TERRAIN_LEVEL },
      )
      ws3d.viewer.imageryLayers.add(cadastral)
      // 처음 위치에는 땅 높이가 빠져 있어 다시 맞춘다.
      void moveCamera(ws3d.viewer, cesium, first, 0)
      setLoaded({
        map, viewer: ws3d.viewer, cesium, setCadastral: (show) => { cadastral.show = show },
      })
    }
  }

  useEffect(() => {
    if (!loaded) return
    loaded.map.onClick.addEventListener((_window, _ecef, position) => {
      // 하늘을 누르면 위치가 없다.
      if (position) handlePick(position.longitudeDD, position.latitudeDD)
    })
    // 2D 로 돌아갈 때 넘길 보던 곳. 화면을 떠날 때 구하면 틀이 이미 빠져 크기가 0 이다.
    return loaded.viewer.camera.moveEnd.addEventListener(() => {
      const view = toMapView(loaded.viewer, loaded.cesium)
      if (view) viewRef.current = view
    })
  }, [loaded, viewRef])

  useEffect(() => {
    loaded?.setCadastral(showCadastral)
  }, [loaded, showCadastral])

  useEffect(() => {
    if (loaded && target) void moveCamera(loaded.viewer, loaded.cesium, target, 1)
  }, [loaded, target])

  useEffect(() => {
    if (!loaded || !parcel) return
    const { viewer, cesium } = loaded
    let source: object | null = null
    let removed = false
    void cesium.GeoJsonDataSource.load(
      { type: 'Feature', geometry: parcel.geometry, properties: {} },
      { fill: cesium.Color.fromCssColorString('#f97316').withAlpha(0.5), clampToGround: true },
    ).then((created) => {
      if (removed) return
      source = created
      void viewer.dataSources.add(created)
    })
    return () => {
      removed = true
      if (source) viewer.dataSources.remove(source, true)
    }
  }, [loaded, parcel])

  return (
    <iframe
      ref={frameRef}
      src="/map3d.html"
      title="3D 지도"
      className="absolute inset-0 size-full border-0"
      data-api-key={config.apiKey}
      data-domain={config.domain}
      onLoad={start}
    />
  )
}

export default Map3d
