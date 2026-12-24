/**
 * 브이월드 WebGL 3D 지도 API 3.0 가운데 쓰는 것만 적은 타입.
 * 스크립트로만 제공돼 타입 정의가 없다. Cesium 도 이 스크립트가 함께 올린다.
 */
export interface Vworld3dWindow extends Window {
  /** 인증키가 맞으면 'true' */
  vworldIsValid?: string
  vworldErrMsg?: string
  vw?: {
    Map: new () => VwMap
    CoordZ: new (lon: number, lat: number, height: number) => object
    Direction: new (heading: number, tilt: number, roll: number) => object
    CameraPosition: new (coord: object, direction: object) => object
    /** 지도가 다 올라온 뒤 한 번 불린다. */
    ws3dInitCallBack?: () => void
  }
  ws3d?: { viewer: Viewer }
  Cesium?: Cesium
}

export interface VwMap {
  setOption: (options: {
    mapId: string
    initPosition: object
    logo: boolean
    navigation: boolean
  }) => void
  start: () => void
  onClick: {
    addEventListener: (
      listener: (
        window: unknown, ecef: unknown, position?: { longitudeDD: number; latitudeDD: number },
      ) => void,
    ) => void
  }
}

interface ImageryLayer {
  show: boolean
}

interface Cartographic {
  longitude: number
  latitude: number
  height: number
}

interface Scene {
  globe: { pick: (ray: object, scene: Scene) => object | undefined }
}

export interface Viewer {
  canvas: HTMLCanvasElement
  camera: {
    position: object
    frustum: { fovy: number }
    /** 돌려주는 함수를 부르면 더 듣지 않는다. */
    moveEnd: { addEventListener: (listener: () => void) => () => void }
    getPickRay: (point: object) => object | undefined
    flyTo: (options: { destination: object; orientation: object; duration: number }) => void
  }
  scene: Scene
  terrainProvider: object
  imageryLayers: { add: (layer: ImageryLayer) => void }
  dataSources: {
    add: (source: object) => Promise<unknown>
    remove: (source: object, destroy: boolean) => boolean
  }
}

export interface Cesium {
  Cartesian2: new (x: number, y: number) => object
  Cartesian3: {
    distance: (left: object, right: object) => number
    fromDegrees: (lon: number, lat: number, height: number) => object
  }
  Cartographic: {
    fromCartesian: (position: object) => Cartographic
    fromDegrees: (lon: number, lat: number) => Cartographic
  }
  Color: { fromCssColorString: (color: string) => { withAlpha: (alpha: number) => object } }
  GeoJsonDataSource: { load: (data: object, options: object) => Promise<object> }
  ImageryLayer: new (provider: object, options: { minimumTerrainLevel: number }) => ImageryLayer
  Rectangle: { fromDegrees: (west: number, south: number, east: number, north: number) => object }
  /** 지형의 높이를 채워 돌려준다. 읽지 못한 자리는 height 가 비어 있다. */
  sampleTerrain: (terrainProvider: object, level: number, positions: Cartographic[]) => Promise<Cartographic[]>
  UrlTemplateImageryProvider: new (options: object) => object
}
