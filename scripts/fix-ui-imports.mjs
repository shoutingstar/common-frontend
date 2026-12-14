// shadcn add 뒤에 한 번 돌려 import 경로를 이 저장소 규칙에 맞춘다.
//   npm run ui:add -- button    (컴포넌트 추가)
//   npm run ui:fix              (import 경로 교정)
//
// 고치는 것 두 가지:
//  1) `from "cn"` → `from "@/cmn/utils/cn"`
//     TypeScript 7 에서 baseUrl 이 없어져 shadcn 이 utils 별칭을 못 읽는다.
//  2) `from "lucide-react"` → `from "@/cmn/components/icons"`
//     아이콘 몇 개 때문에 lucide-react 를 넣지 않고 직접 그린 아이콘을 쓴다.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const uiDir = join(import.meta.dirname, '..', 'src', 'cmn', 'components', 'ui')
const rules = [
  [/from ["']cn["']/g, 'from "@/cmn/utils/cn"'],
  [/from ["']lucide-react["']/g, 'from "@/cmn/components/icons"'],
]
let fixed = 0

for (const file of readdirSync(uiDir).filter((f) => f.endsWith('.tsx'))) {
  const path = join(uiDir, file)
  const before = readFileSync(path, 'utf8')
  const after = rules.reduce((text, [from, to]) => text.replace(from, to), before)
  if (after !== before) {
    writeFileSync(path, after)
    console.log('fixed', file)
    fixed += 1
  }
}
console.log(fixed === 0 ? '고칠 것 없음' : `${fixed}개 파일 교정`)
