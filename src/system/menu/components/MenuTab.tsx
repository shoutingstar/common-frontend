import { useState } from 'react'
import FormDialog, { FormField } from '@/cmn/components/FormDialog'
import ListCard, { EmptyRow } from '@/cmn/components/ListCard'
import SearchCard, { KeywordField, SearchField } from '@/cmn/components/SearchCard'
import { UseYnBadge } from '@/cmn/components/StatusBadge'
import UseYnSelect, { USE_YN_ALL } from '@/cmn/components/UseYnSelect'
import { PlusIcon } from '@/cmn/components/icons'
import { Button } from '@/cmn/components/ui/button'
import { Input } from '@/cmn/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/cmn/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/cmn/components/ui/table'
import { Textarea } from '@/cmn/components/ui/textarea'
import { useClientPaging } from '@/cmn/hooks/usePaging'
import type { MenuNode, MenuRequest, Program } from '@/cmn/menu/types/menu'
import { matchesKeyword } from '@/cmn/utils/search'
import { createMenu, deleteMenu, updateMenu } from '@/system/menu/services/systemService'
import { flattenMenus, indent, type MenuRow } from '@/system/menu/utils/menuTree'

const NONE = '__none__'

const emptySearch = { keyword: '', useYn: USE_YN_ALL }

interface Props {
  menus: MenuNode[]
  programs: Program[]
  onChanged: () => Promise<void>
  onError: (message: string) => void
}

/** 메뉴 등록·수정·삭제. 상위 메뉴를 골라 계층을 만든다. */
function MenuTab({ menus, programs, onChanged, onError }: Props) {
  const [search, setSearch] = useState(emptySearch)
  /** 열려 있는 입력 모달. menu 가 null 이면 새로 등록한다. */
  const [editing, setEditing] = useState<{ menu: MenuNode | null } | null>(null)

  const all = flattenMenus(menus)
  const found = all.filter(
    ({ menu, upperMenuNm }) => matchesKeyword(search.keyword, menu.menuNm, upperMenuNm, menu.programUrl, menu.menuDc)
      && (search.useYn === USE_YN_ALL || menu.useYn === search.useYn),
  )
  // 가려낸 목록에서는 위아래가 이어지지 않으므로 들여쓰지 않는다. 어디에 속하는지는 상위 메뉴 칸에 나온다.
  const searching = found.length < all.length
  const { rows, paging } = useClientPaging(found, JSON.stringify(search))

  const remove = async (menu: MenuNode) => {
    if (!window.confirm(`'${menu.menuNm}' 메뉴를 삭제할까요?`)) return
    try {
      await deleteMenu(menu.menuId)
      await onChanged()
    } catch (error) {
      onError(error instanceof Error ? error.message : '삭제하지 못했습니다.')
    }
  }

  return (
    <div className="space-y-5">
      <SearchCard onReset={() => { setSearch(emptySearch) }}>
        <SearchField label="사용여부" htmlFor="menuSearchUseYn" className="sm:w-36">
          <UseYnSelect
            id="menuSearchUseYn"
            withAll
            value={search.useYn}
            onChange={(useYn) => { setSearch({ ...search, useYn }) }}
          />
        </SearchField>
        <KeywordField
          id="menuKeyword"
          placeholder="메뉴명·상위 메뉴·URL·설명"
          value={search.keyword}
          onChange={(keyword) => { setSearch({ ...search, keyword }) }}
        />
      </SearchCard>

      <ListCard
        paging={paging}
        actions={(
          <Button size="sm" onClick={() => { setEditing({ menu: null }) }}>
            <PlusIcon />
            메뉴 등록
          </Button>
        )}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>메뉴명</TableHead>
              <TableHead>상위 메뉴</TableHead>
              <TableHead>프로그램 URL</TableHead>
              <TableHead className="w-24 text-right">정렬순서</TableHead>
              <TableHead className="w-28 text-center">사용여부</TableHead>
              <TableHead className="w-36 text-right">관리</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <EmptyRow colSpan={6}>
                {all.length === 0 ? '등록된 메뉴가 없습니다.' : '검색 결과가 없습니다.'}
              </EmptyRow>
            )}
            {rows.map(({ menu, depth, upperMenuNm }) => (
              <TableRow key={menu.menuId}>
                <TableCell className="font-medium whitespace-pre">
                  {!searching && <span className="text-muted-foreground">{indent(depth)}</span>}
                  {menu.menuNm}
                </TableCell>
                <TableCell className="text-muted-foreground">{upperMenuNm ?? '최상위'}</TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">
                  {menu.programUrl ?? '-'}
                </TableCell>
                <TableCell className="text-right tabular-nums">{menu.menuOrdr}</TableCell>
                <TableCell className="text-center"><UseYnBadge useYn={menu.useYn} /></TableCell>
                <TableCell className="space-x-1 text-right">
                  <Button variant="outline" size="sm" onClick={() => { setEditing({ menu }) }}>수정</Button>
                  <Button variant="ghost" size="sm" onClick={() => void remove(menu)}>삭제</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ListCard>

      {editing && (
        <MenuDialog
          menu={editing.menu}
          menus={all}
          programs={programs}
          onClose={() => { setEditing(null) }}
          onSaved={async () => {
            setEditing(null)
            await onChanged()
          }}
        />
      )}
    </div>
  )
}

interface MenuDialogProps {
  /** 고칠 메뉴. null 이면 새로 등록한다. */
  menu: MenuNode | null
  menus: MenuRow[]
  programs: Program[]
  onClose: () => void
  onSaved: () => Promise<void>
}

function MenuDialog({ menu, menus, programs, onClose, onSaved }: MenuDialogProps) {
  const [form, setForm] = useState<MenuRequest>({
    upperMenuId: menu?.upperMenuId ?? null,
    programId: menu?.programId ?? null,
    menuNm: menu?.menuNm ?? '',
    menuOrdr: menu?.menuOrdr ?? 0,
    menuDc: menu?.menuDc ?? null,
    useYn: menu?.useYn ?? 'Y',
  })

  return (
    <FormDialog
      title={menu ? '메뉴 수정' : '메뉴 등록'}
      description="등록한 메뉴는 권한별 메뉴 탭에서 권한에 연결해야 사이드바에 나타납니다."
      invalid={form.menuNm.trim() === ''}
      onClose={onClose}
      onSubmit={async () => {
        if (menu) await updateMenu(menu.menuId, form)
        else await createMenu(form)
        await onSaved()
      }}
    >
      <FormField label="메뉴명" htmlFor="menuNm" required>
        <Input
          id="menuNm"
          value={form.menuNm}
          maxLength={100}
          onChange={(e) => { setForm({ ...form, menuNm: e.target.value }) }}
        />
      </FormField>

      <FormField label="상위 메뉴" htmlFor="upperMenuId">
        <Select
          value={form.upperMenuId === null ? NONE : String(form.upperMenuId)}
          onValueChange={(v) => { setForm({ ...form, upperMenuId: v === NONE ? null : Number(v) }) }}
        >
          <SelectTrigger id="upperMenuId" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE}>최상위</SelectItem>
            {menus
              .filter((row) => row.menu.menuId !== menu?.menuId)
              .map((row) => (
                <SelectItem key={row.menu.menuId} value={String(row.menu.menuId)}>
                  {indent(row.depth)}
                  {row.menu.menuNm}
                </SelectItem>
              ))}
          </SelectContent>
        </Select>
      </FormField>

      <FormField label="프로그램" htmlFor="programId">
        <Select
          value={form.programId === null ? NONE : String(form.programId)}
          onValueChange={(v) => { setForm({ ...form, programId: v === NONE ? null : Number(v) }) }}
        >
          <SelectTrigger id="programId" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={NONE}>없음 (묶음 메뉴)</SelectItem>
            {programs.map((program) => (
              <SelectItem key={program.programId} value={String(program.programId)}>
                {program.programNm} ({program.programUrl})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FormField>

      <div className="grid grid-cols-2 gap-4">
        <FormField label="정렬순서" htmlFor="menuOrdr">
          <Input
            id="menuOrdr"
            type="number"
            value={form.menuOrdr}
            onChange={(e) => { setForm({ ...form, menuOrdr: Number(e.target.value) }) }}
          />
        </FormField>
        <FormField label="사용여부" htmlFor="useYn">
          <UseYnSelect id="useYn" value={form.useYn} onChange={(useYn) => { setForm({ ...form, useYn }) }} />
        </FormField>
      </div>

      <FormField label="설명" htmlFor="menuDc">
        <Textarea
          id="menuDc"
          value={form.menuDc ?? ''}
          maxLength={300}
          rows={2}
          onChange={(e) => { setForm({ ...form, menuDc: e.target.value || null }) }}
        />
      </FormField>
    </FormDialog>
  )
}

export default MenuTab
