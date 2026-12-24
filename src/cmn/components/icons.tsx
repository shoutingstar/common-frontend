/**
 * shadcn 컴포넌트가 쓰는 아이콘.
 *
 * shadcn 기본값은 lucide-react 지만, 아이콘 몇 개 때문에 의존성을 늘리지 않으려고
 * 같은 모양(lucide 규격: 24x24 viewBox, stroke 2)으로 직접 그렸다.
 * 아이콘이 많아지면 그때 lucide-react 도입을 논의한다.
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
