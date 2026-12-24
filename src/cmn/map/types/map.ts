/** 지도를 띄울 때 쓰는 값. 인증키가 없으면 configured 가 false 이고 나머지는 null 이다. */
export type MapConfig =
  | { configured: false }
  | { configured: true; apiKey: string; domain: string; baseUrl: string }

export type VworldConfig = Extract<MapConfig, { configured: true }>

/** 연속지적도의 필지 하나. */
export interface Parcel {
  pnu: string | null
  /** 지번 뒤에 지목이 붙어 온다 (예: 2-1대) */
  jibun: string | null
  addr: string | null
  /** 개별공시지가 (원/㎡) */
  jiga: number | null
  gosiYear: string | null
  gosiMonth: string | null
  /** GeoJSON (EPSG:4326) */
  geometry: object
}

export interface Address {
  roadAddr: string | null
  parcelAddr: string | null
  bldNm: string | null
  lon: number
  lat: number
}

/** 보고 있는 곳. 2D 와 3D 를 오갈 때 같은 자리를 이어서 본다. */
export interface MapView {
  lon: number
  lat: number
  zoom: number
}

export type BaseMap = 'normal' | 'satellite'

export type Measure = 'length' | 'area'
