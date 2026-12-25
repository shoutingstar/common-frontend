/**
 * shadcn 컴포넌트가 쓰는 아이콘.
 *
 * shadcn 기본값은 lucide-react 지만, 아이콘 몇 개 때문에 의존성을 늘리지 않으려고
 * 같은 모양(lucide 규격: 24x24 viewBox, stroke 2)으로 직접 그렸다.
 * 아래쪽 아이콘은 LineIcon 에 선만 적으면 되므로, 하나 더 필요할 때 한 줄을 더한다.
 */
import type { SVGProps } from 'react'

const base: SVGProps<SVGSVGElement> = {
  xmlns: 'http://www.w3.org/2000/svg',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

export function BellIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  )
}

export function CheckIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}

export function ChevronDownIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

export function ChevronUpIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="m18 15-6-6-6 6" />
    </svg>
  )
}

export function XIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} {...props}>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  )
}

/** 라디오 버튼의 가운데 점. radio-group 이 fill 로 칠하므로 stroke 는 끈다. */
export function CircleIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...base} stroke="none" {...props}>
      <circle cx="12" cy="12" r="10" />
    </svg>
  )
}

type IconProps = SVGProps<SVGSVGElement>

/** 선 여러 개로 된 아이콘. 원과 네모도 선으로 적었다. */
function LineIcon({ lines, ...props }: IconProps & { lines: string[] }) {
  return (
    <svg {...base} {...props}>
      {lines.map((d) => <path key={d} d={d} />)}
    </svg>
  )
}

const CIRCLE = 'M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0'

export const ActivityIcon = (props: IconProps) => <LineIcon {...props} lines={['M22 12h-4l-3 9L9 3l-3 9H2']} />
export const AlertIcon = (props: IconProps) => <LineIcon {...props} lines={['m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z', 'M12 9v4', 'M12 17h.01']} />
export const BriefcaseIcon = (props: IconProps) => <LineIcon {...props} lines={['M4 7h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z', 'M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16']} />
export const BuildingIcon = (props: IconProps) => <LineIcon {...props} lines={['M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z', 'M9 22v-4h6v4', 'M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01']} />
export const CalendarIcon = (props: IconProps) => <LineIcon {...props} lines={['M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z', 'M8 2v4M16 2v4', 'M3 10h18']} />
export const CalendarOffIcon = (props: IconProps) => <LineIcon {...props} lines={['M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z', 'M8 2v4M16 2v4', 'M3 10h18', 'm10 14 4 4M14 14l-4 4']} />
export const ChartIcon = (props: IconProps) => <LineIcon {...props} lines={['M3 3v18h18', 'M18 17V9M13 17V5M8 17v-3']} />
export const ChevronLeftIcon = (props: IconProps) => <LineIcon {...props} lines={['m15 18-6-6 6-6']} />
export const ChevronRightIcon = (props: IconProps) => <LineIcon {...props} lines={['m9 18 6-6-6-6']} />
export const ChevronsLeftIcon = (props: IconProps) => <LineIcon {...props} lines={['m11 17-5-5 5-5', 'm18 17-5-5 5-5']} />
export const ChevronsRightIcon = (props: IconProps) => <LineIcon {...props} lines={['m6 17 5-5-5-5', 'm13 17 5-5-5-5']} />
export const DownloadIcon = (props: IconProps) => <LineIcon {...props} lines={['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'm7 10 5 5 5-5', 'M12 15V3']} />
export const FileTextIcon = (props: IconProps) => <LineIcon {...props} lines={['M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z', 'M14 2v4a2 2 0 0 0 2 2h4', 'M10 9H8M16 13H8M16 17H8']} />
export const HashIcon = (props: IconProps) => <LineIcon {...props} lines={['M4 9h16M4 15h16', 'M10 3 8 21M16 3l-2 18']} />
export const HelpIcon = (props: IconProps) => <LineIcon {...props} lines={[CIRCLE, 'M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3', 'M12 17h.01']} />
export const HistoryIcon = (props: IconProps) => <LineIcon {...props} lines={['M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8', 'M3 3v5h5', 'M12 7v5l4 2']} />
export const HomeIcon = (props: IconProps) => <LineIcon {...props} lines={['m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', 'M9 22V12h6v10']} />
export const ImageIcon = (props: IconProps) => <LineIcon {...props} lines={['M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z', 'M7 9a2 2 0 1 0 4 0a2 2 0 1 0-4 0', 'm21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21']} />
export const LayersIcon = (props: IconProps) => <LineIcon {...props} lines={['M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z', 'm22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65', 'm22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65']} />
export const ListTreeIcon = (props: IconProps) => <LineIcon {...props} lines={['M21 12h-8M21 6H8M21 18h-8', 'M3 6v4a2 2 0 0 0 2 2h3', 'M3 10v6a2 2 0 0 0 2 2h3']} />
export const LogOutIcon = (props: IconProps) => <LineIcon {...props} lines={['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', 'm16 17 5-5-5-5', 'M21 12H9']} />
export const MapPinIcon = (props: IconProps) => <LineIcon {...props} lines={['M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z', 'M9 10a3 3 0 1 0 6 0a3 3 0 1 0-6 0']} />
export const MegaphoneIcon = (props: IconProps) => <LineIcon {...props} lines={['m3 11 18-5v12L3 14v-3z', 'M11.6 16.8a3 3 0 1 1-5.8-1.6']} />
export const MenuIcon = (props: IconProps) => <LineIcon {...props} lines={['M4 6h16M4 12h16M4 18h16']} />
export const MessageIcon = (props: IconProps) => <LineIcon {...props} lines={['M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z']} />
export const PaperclipIcon = (props: IconProps) => <LineIcon {...props} lines={['m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48']} />
export const PlusIcon = (props: IconProps) => <LineIcon {...props} lines={['M5 12h14M12 5v14']} />
export const SearchIcon = (props: IconProps) => <LineIcon {...props} lines={['M3 11a8 8 0 1 0 16 0a8 8 0 1 0-16 0', 'm21 21-4.3-4.3']} />
export const ShieldIcon = (props: IconProps) => <LineIcon {...props} lines={['M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10', 'm9 12 2 2 4-4']} />
export const UserCheckIcon = (props: IconProps) => <LineIcon {...props} lines={['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M5 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0', 'm16 11 2 2 4-4']} />
export const UsersIcon = (props: IconProps) => <LineIcon {...props} lines={['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M5 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0', 'M22 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75']} />
