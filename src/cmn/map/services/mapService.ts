import { api } from '@/cmn/services/apiClient'
import type { Address, MapConfig, Parcel } from '@/cmn/map/types/map'

/** 연속지적도 그림 주소. 지도 라이브러리가 {z}·{x}·{y} 를 칸 번호로 바꿔 부른다. */
export const CADASTRAL_URL = '/api/map/cadastral/{z}/{x}/{y}'

export const fetchMapConfig = () => api.get<MapConfig>('/api/map/config')

export const fetchParcel = (lon: number, lat: number) =>
  api.get<Parcel>(`/api/map/parcel?lon=${String(lon)}&lat=${String(lat)}`)

export const searchAddresses = (keyword: string) =>
  api.get<Address[]>(`/api/map/addresses?keyword=${encodeURIComponent(keyword)}`)

/**
 * 지도 그림이 뜨지 않는 까닭을 알아본다. 그림(img)이 실패하면 서버가 보낸 사유를 읽을 수 없어 한 칸을 따로 부른다.
 * 서울시청이 있는 칸이라 지적도가 늘 있다. 이상이 없으면 null 이다.
 */
export async function findMapError(): Promise<string | null> {
  try {
    await api.download('/api/map/cadastral/17/111768/50764')
    return null
  } catch (error) {
    return error instanceof Error ? error.message : '지도를 불러오지 못했습니다.'
  }
}
