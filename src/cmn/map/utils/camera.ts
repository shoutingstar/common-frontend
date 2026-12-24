import type { MapView } from '@/cmn/map/types/map'
import type { Cesium, Viewer } from '@/cmn/map/types/vworld3d'

/** 3D 지도를 비스듬히 내려다보는 각도. 수평에서 아래로 45도다. */
export const CAMERA_TILT = -45

/** 확대 단계 0 에서 적도의 한 픽셀 크기 (m). */
const PIXEL_AT_ZOOM_0 = 156543.03

const METERS_PER_DEGREE = 111320

/** 땅 높이를 읽을 지형 단계. 카메라 자리를 잡는 데는 이 정도면 충분하다. */
const GROUND_LEVEL = 11

const toRadians = (degrees: number) => (degrees * Math.PI) / 180
const toDegrees = (radians: number) => (radians * 180) / Math.PI

/** 그 위도와 확대 단계에서 화면 한 픽셀이 몇 m 인지. */
const pixelSize = (latitude: number, zoom: number) => (PIXEL_AT_ZOOM_0 * Math.cos(latitude)) / 2 ** zoom

/** 화면 세로의 절반이 그 자리에서 몇 m 인지. 브이월드의 처음 위치가 높이로 이 값을 받는다. */
export const halfScreen = ({ lat, zoom }: MapView, screenHeight: number) =>
  (pixelSize(toRadians(lat), zoom) * screenHeight) / 2

/**
 * 2D 에서 보던 곳이 화면 가운데에 비슷한 크기로 보이게 카메라를 옮긴다.
 * 브이월드의 moveTo 는 땅 높이를 0m 로 보아 고지대에서 카메라가 땅에 붙는다. 그래서 쓰지 않는다.
 */
export async function moveCamera({ camera, canvas, terrainProvider }: Viewer, cesium: Cesium, view: MapView, seconds: number) {
  const { lon, lat } = view
  // 땅 높이를 읽지 못해도 지도는 옮긴다.
  const [ground] = await cesium
    .sampleTerrain(terrainProvider, GROUND_LEVEL, [cesium.Cartographic.fromDegrees(lon, lat)])
    .catch(() => [])
  const distance = halfScreen(view, canvas.clientHeight) / Math.tan(camera.frustum.fovy / 2)
  // 북쪽을 보고 45도로 내려다보므로 땅에서 올라간 만큼 남쪽에 선다.
  const up = distance * Math.sin(toRadians(-CAMERA_TILT))
  camera.flyTo({
    destination: cesium.Cartesian3.fromDegrees(lon, lat - up / METERS_PER_DEGREE, (ground?.height ?? 0) + up),
    orientation: { heading: 0, pitch: toRadians(CAMERA_TILT), roll: 0 },
    duration: seconds,
  })
}

/** 지금 3D 화면의 가운데와, 2D 로 치면 어느 확대 단계인지. 하늘을 보고 있으면 null 이다. */
export function toMapView({ canvas, camera, scene }: Viewer, cesium: Cesium): MapView | null {
  const { clientWidth, clientHeight } = canvas
  const ray = camera.getPickRay(new cesium.Cartesian2(clientWidth / 2, clientHeight / 2))
  const center = ray && scene.globe.pick(ray, scene)
  if (!center) return null

  const { longitude, latitude } = cesium.Cartographic.fromCartesian(center)
  const distance = cesium.Cartesian3.distance(camera.position, center)
  const pixel = (2 * distance * Math.tan(camera.frustum.fovy / 2)) / clientHeight
  const zoom = Math.log2(pixelSize(latitude, 0) / pixel)
  return {
    lon: toDegrees(longitude),
    lat: toDegrees(latitude),
    zoom: Math.min(Math.max(zoom, 7), 21),
  }
}
