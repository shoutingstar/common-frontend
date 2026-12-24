import { api } from '@/cmn/services/apiClient'
import type { Banner, BannerRequest, MainBanner } from '@/cmn/banner/types/banner'

/** 메인화면 하단에 지금 보여 줄 배너. 로그인한 모두가 부를 수 있다. 나머지는 관리자 전용이다. */
export const fetchMainBanners = () => api.get<MainBanner[]>('/api/banners/main')

export const bannerImageUrl = (banner: Pick<MainBanner, 'bannerId' | 'imgVer'>) =>
  `/api/banners/${String(banner.bannerId)}/image?v=${String(banner.imgVer)}`

export const fetchBanners = () => api.get<Banner[]>('/api/banners')

/** 값은 JSON 으로, 이미지는 파일로 한 요청에 담는다. 이미지가 없으면 넣지 않는다. */
const toForm = (request: BannerRequest, file: File | null) => {
  const form = new FormData()
  form.append('banner', new Blob([JSON.stringify(request)], { type: 'application/json' }))
  if (file) form.append('file', file)
  return form
}

export const createBanner = (request: BannerRequest, file: File | null) =>
  api.upload<Banner>('/api/banners', toForm(request, file))

/** 이미지를 넘기지 않으면 서버가 쓰던 이미지를 그대로 둔다. */
export const updateBanner = (bannerId: number, request: BannerRequest, file: File | null) =>
  api.upload<Banner>(`/api/banners/${String(bannerId)}`, toForm(request, file), 'PUT')

export const deleteBanner = (bannerId: number) =>
  api.delete<void>(`/api/banners/${String(bannerId)}`)
