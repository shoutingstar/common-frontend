import type { ComponentType, SVGProps } from 'react'
import {
  ActivityIcon,
  BriefcaseIcon,
  BuildingIcon,
  CalendarIcon,
  CalendarOffIcon,
  ChartIcon,
  FileTextIcon,
  HashIcon,
  HelpIcon,
  HistoryIcon,
  HomeIcon,
  ImageIcon,
  LayersIcon,
  ListTreeIcon,
  MapPinIcon,
  MegaphoneIcon,
  MessageIcon,
  ShieldIcon,
  UserCheckIcon,
  UsersIcon,
} from '@/cmn/components/icons'

/** 화면 경로 → 메뉴 아이콘. 메뉴는 DB 에서 오므로 이름이 아니라 경로로 찾는다. */
const MENU_ICONS: Record<string, ComponentType<SVGProps<SVGSVGElement>>> = {
  '/': HomeIcon,
  '/notice': MegaphoneIcon,
  '/schedule': CalendarIcon,
  '/map': MapPinIcon,
  '/board': MessageIcon,
  '/inquiry': HelpIcon,
  '/system/menu': ListTreeIcon,
  '/system/holiday': CalendarOffIcon,
  '/system/dept': BuildingIcon,
  '/system/jbps': BriefcaseIcon,
  '/system/user': UsersIcon,
  '/system/work-auth': UserCheckIcon,
  '/system/access-hist': HistoryIcon,
  '/system/work-hist': ActivityIcon,
  '/system/auth-hist': ShieldIcon,
  '/system/administ-code': HashIcon,
  '/system/code': LayersIcon,
  '/system/banner': ImageIcon,
  '/system/inquiry': HelpIcon,
  '/system/stplat': FileTextIcon,
  '/system/access-stats': ChartIcon,
}

/** 표에 없는 화면은 문서 아이콘으로 둔다. */
export function menuIcon(programUrl: string) {
  return MENU_ICONS[programUrl] ?? FileTextIcon
}
