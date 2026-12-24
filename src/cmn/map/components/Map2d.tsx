import { useEffect, useEffectEvent, useRef, useState } from 'react'
import type { RefObject } from 'react'
import Map from 'ol/Map'
import View from 'ol/View'
import { defaults as defaultControls } from 'ol/control/defaults'
import ScaleLine from 'ol/control/ScaleLine'
import GeoJSON from 'ol/format/GeoJSON'
import type Geometry from 'ol/geom/Geometry'
import Draw from 'ol/interaction/Draw'
import TileLayer from 'ol/layer/Tile'
import VectorLayer from 'ol/layer/Vector'
import { fromLonLat, toLonLat, transformExtent } from 'ol/proj'
import VectorSource from 'ol/source/Vector'
import XYZ from 'ol/source/XYZ'
import { getArea, getLength } from 'ol/sphere'
import { Fill, Stroke, Style } from 'ol/style'
import 'ol/ol.css'
import { CADASTRAL_URL } from '@/cmn/map/services/mapService'
import type { BaseMap, MapView, Measure, Parcel, VworldConfig } from '@/cmn/map/types/map'
import { CADASTRAL_MIN_ZOOM, TILE_MAX_ZOOM, TILE_MIN_ZOOM } from '@/cmn/map/utils/cadastral'

interface Props {
  config: VworldConfig
  /** 보고 있는 곳. 처음 띄울 때 읽고, 지도를 움직이면 여기에 적는다. */
  viewRef: RefObject<MapView>
  /** 이동할 곳. 값이 바뀌면 그리로 옮긴다. */
  target: MapView | null
  base: BaseMap
  showCadastral: boolean
  measure: Measure | null
  parcel: Parcel | null
  onPick: (lon: number, lat: number) => void
  onMeasure: (value: number | null) => void
  onZoom: (zoom: number) => void
  onTileError: () => void
}

/** 지도를 옮길 수 있는 범위 (경위도). 우리나라 밖에는 그림이 없다. */
const KOREA = [124, 32.5, 132.5, 39.5]

const PARCEL_STYLE = new Style({
  stroke: new Stroke({ color: '#ea580c', width: 3 }),
  fill: new Fill({ color: 'rgba(249, 115, 22, 0.25)' }),
})

const MEASURE_STYLE = new Style({
  stroke: new Stroke({ color: '#2563eb', width: 3 }),
  fill: new Fill({ color: 'rgba(37, 99, 235, 0.15)' }),
})

interface Layers {
  map: Map
  normal: TileLayer
  satellite: TileLayer[]
  cadastral: TileLayer
  parcel: VectorSource
  drawing: VectorSource
}

/** 2D 지도 (OpenLayers). */
function Map2d({
  config, viewRef, target, base, showCadastral, measure, parcel, onPick, onMeasure, onZoom, onTileError,
}: Props) {
  const elementRef = useRef<HTMLDivElement>(null)
  // 지도가 새로 만들어지면 아래 설정들도 새 지도에 다시 적용되도록 state 로 둔다.
  const [layers, setLayers] = useState<Layers | null>(null)

  const handleClick = useEffectEvent((lon: number, lat: number) => {
    // 재는 동안의 클릭은 점을 찍는 것이다.
    if (!measure) onPick(lon, lat)
  })
  const handleMove = useEffectEvent((view: MapView) => {
    viewRef.current = view
    onZoom(view.zoom)
  })
  const handleTileError = useEffectEvent(onTileError)
  const handleMeasure = useEffectEvent(onMeasure)

  useEffect(() => {
    const wmts = (layer: string, type: string, zIndex: number) => {
      const source = new XYZ({
        url: `${config.baseUrl}/req/wmts/1.0.0/${config.apiKey}/${layer}/{z}/{y}/{x}.${type}`,
        minZoom: TILE_MIN_ZOOM,
        maxZoom: TILE_MAX_ZOOM,
        attributions: '© 국토교통부 브이월드',
      })
      source.on('tileloaderror', () => { handleTileError() })
      // 고른 배경지도만 아래에서 켠다. 켜 두면 안 볼 그림까지 받는다.
      return new TileLayer({ source, zIndex, visible: false })
    }

    const cadastralSource = new XYZ({
      url: CADASTRAL_URL,
      minZoom: TILE_MIN_ZOOM,
      maxZoom: TILE_MAX_ZOOM,
    })
    cadastralSource.on('tileloaderror', () => { handleTileError() })

    const normal = wmts('Base', 'png', 0)
    const satellite = [wmts('Satellite', 'jpeg', 0), wmts('Hybrid', 'png', 1)]
    // minZoom 은 그 값을 넘어야 보인다. 딱 그 단계에서도 보이게 조금 낮춘다.
    const cadastral = new TileLayer({
      source: cadastralSource, zIndex: 2, minZoom: CADASTRAL_MIN_ZOOM - 0.01,
    })
    const parcelSource = new VectorSource()
    const drawing = new VectorSource()

    const { lon, lat, zoom } = viewRef.current
    const map = new Map({
      target: elementRef.current ?? undefined,
      controls: defaultControls().extend([new ScaleLine()]),
      layers: [
        normal, ...satellite, cadastral,
        new VectorLayer({ source: parcelSource, style: PARCEL_STYLE, zIndex: 3 }),
        new VectorLayer({ source: drawing, style: MEASURE_STYLE, zIndex: 4 }),
      ],
      view: new View({
        center: fromLonLat([lon, lat]),
        zoom,
        minZoom: 7,
        maxZoom: 21,
        extent: transformExtent(KOREA, 'EPSG:4326', 'EPSG:3857'),
        constrainOnlyCenter: true,
      }),
    })
    map.on('singleclick', (event) => {
      const [clickLon, clickLat] = toLonLat(event.coordinate)
      handleClick(clickLon, clickLat)
    })
    map.on('moveend', () => {
      const view = map.getView()
      const [centerLon, centerLat] = toLonLat(view.getCenter() ?? [0, 0])
      handleMove({ lon: centerLon, lat: centerLat, zoom: view.getZoom() ?? zoom })
    })

    setLayers({ map, normal, satellite, cadastral, parcel: parcelSource, drawing })
    return () => {
      map.setTarget(undefined)
    }
  }, [config, viewRef])

  useEffect(() => {
    layers?.normal.setVisible(base === 'normal')
    layers?.satellite.forEach((layer) => { layer.setVisible(base === 'satellite') })
  }, [layers, base])

  useEffect(() => {
    layers?.cadastral.setVisible(showCadastral)
  }, [layers, showCadastral])

  useEffect(() => {
    if (!target) return
    layers?.map.getView().animate({
      center: fromLonLat([target.lon, target.lat]), zoom: target.zoom, duration: 500,
    })
  }, [layers, target])

  useEffect(() => {
    const source = layers?.parcel
    source?.clear()
    if (!parcel) return
    source?.addFeatures(new GeoJSON().readFeatures(
      { type: 'Feature', geometry: parcel.geometry, properties: {} },
      { featureProjection: 'EPSG:3857' },
    ))
  }, [layers, parcel])

  useEffect(() => {
    if (!layers || !measure) return
    const { map, drawing } = layers
    const sizeOf = (geometry: Geometry) => measure === 'length' ? getLength(geometry) : getArea(geometry)

    const draw = new Draw({
      source: drawing, type: measure === 'length' ? 'LineString' : 'Polygon', style: MEASURE_STYLE,
    })
    draw.on('drawstart', (event) => {
      drawing.clear()
      const geometry = event.feature.getGeometry()
      geometry?.on('change', () => { handleMeasure(sizeOf(geometry)) })
    })
    map.addInteraction(draw)
    return () => {
      map.removeInteraction(draw)
      drawing.clear()
      handleMeasure(null)
    }
  }, [layers, measure])

  return <div ref={elementRef} className="absolute inset-0" />
}

export default Map2d
