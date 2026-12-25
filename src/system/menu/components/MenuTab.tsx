import { useState } from 'react'
import { Button } from '@/cmn/components/ui/button'
import { Input } from '@/cmn/components/ui/input'
import { Label } from '@/cmn/components/ui/label'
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
import type { MenuNode, MenuRequest, Program } from '@/cmn/menu/types/menu'
import { createMenu, deleteMenu, updateMenu } from '@/system/menu/services/systemService'
import { flattenMenus, indent } from '@/system/menu/utils/menuTree'

const NONE = '__none__'

const emptyForm: MenuRequest = {
  upperMenuId: null,
  programId: null,
  menuNm: '',
  menuOrdr: 0,
  menuDc: null,
  useYn: 'Y',
}

interface Props {
  menus: MenuNode[]
  programs: Program[]
  onChanged: () => Promise<void>
  onError: (message: string) => void
}

/** 메뉴 등록·수정·삭제. 상위 메뉴를 골라 계층을 만든다. */
function MenuTab({ menus, programs, onChanged, onError }: Props) {
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState<MenuRequest>(emptyForm)
  const [saving, setSaving] = useState(false)

  const rows = flattenMenus(menus)

  const startCreate = () => {
    setEditingId(null)
    setForm(emptyForm)
  }

  const startEdit = (menu: MenuNode) => {
    setEditingId(menu.menuId)
    setForm({
      upperMenuId: menu.upperMenuId,
      programId: menu.programId,
      menuNm: menu.menuNm,
      menuOrdr: menu.menuOrdr,
      menuDc: menu.menuDc,
      useYn: menu.useYn,
    })
  }

  const submit = async () => {
    setSaving(true)
    try {
      if (editingId === null) {
        await createMenu(form)
      } else {
        await updateMenu(editingId, form)
      }
      await onChanged()
      startCreate()
    } catch (error) {
      onError(error instanceof Error ? error.message : '저장하지 못했습니다.')
    } finally {
      setSaving(false)
    }
  }

  const remove = async (menu: MenuNode) => {
    if (!window.confirm(`'${menu.menuNm}' 메뉴를 삭제할까요?`)) return
    try {
      await deleteMenu(menu.menuId)
      await onChanged()
      if (editingId === menu.menuId) startCreate()
    } catch (error) {
      onError(error instanceof Error ? error.message : '삭제하지 못했습니다.')
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="min-w-0 overflow-x-auto rounded-md border bg-card shadow-xs">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>메뉴명</TableHead>
              <TableHead>프로그램 URL</TableHead>
              <TableHead className="w-20 text-right">순서</TableHead>
              <TableHead className="w-16">사용</TableHead>
              <TableHead className="w-32 text-right">관리</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  등록된 메뉴가 없습니다.
                </TableCell>
              </TableRow>
            )}
            {rows.map(({ menu, depth }) => (
              <TableRow key={menu.menuId} data-state={editingId === menu.menuId ? 'selected' : undefined}>
                <TableCell className="font-medium">
                  {indent(depth)}
                  {menu.menuNm}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {menu.programUrl ?? '—'}
                </TableCell>
                <TableCell className="text-right">{menu.menuOrdr}</TableCell>
                <TableCell>{menu.useYn === 'Y' ? '사용' : '미사용'}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" onClick={() => { startEdit(menu) }}>
                    수정
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => void remove(menu)}>
                    삭제
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <form
        className="flex h-fit flex-col gap-4 rounded-md border bg-card shadow-xs p-4"
        onSubmit={(event) => {
          event.preventDefault()
          void submit()
        }}
      >
        <p className="text-sm font-semibold">
          {editingId === null ? '메뉴 등록' : '메뉴 수정'}
        </p>

        <div className="grid gap-2">
          <Label htmlFor="menuNm">메뉴명</Label>
          <Input
            id="menuNm"
            value={form.menuNm}
            onChange={(e) => { setForm({ ...form, menuNm: e.target.value }) }}
            required
            maxLength={100}
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="upperMenuId">상위 메뉴</Label>
          <Select
            value={form.upperMenuId === null ? NONE : String(form.upperMenuId)}
            onValueChange={(v) => { setForm({ ...form, upperMenuId: v === NONE ? null : Number(v) }) }}
          >
            <SelectTrigger id="upperMenuId">
              <SelectValue placeholder="최상위" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NONE}>최상위</SelectItem>
              {rows
                .filter(({ menu }) => menu.menuId !== editingId)
                .map(({ menu, depth }) => (
                  <SelectItem key={menu.menuId} value={String(menu.menuId)}>
                    {indent(depth)}
                    {menu.menuNm}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="programId">프로그램</Label>
          <Select
            value={form.programId === null ? NONE : String(form.programId)}
            onValueChange={(v) => { setForm({ ...form, programId: v === NONE ? null : Number(v) }) }}
          >
            <SelectTrigger id="programId">
              <SelectValue placeholder="없음 (묶음 메뉴)" />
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
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="grid gap-2">
            <Label htmlFor="menuOrdr">정렬순서</Label>
            <Input
              id="menuOrdr"
              type="number"
              value={form.menuOrdr}
              onChange={(e) => { setForm({ ...form, menuOrdr: Number(e.target.value) }) }}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="useYn">사용여부</Label>
            <Select
              value={form.useYn}
              onValueChange={(v) => { setForm({ ...form, useYn: v }) }}
            >
              <SelectTrigger id="useYn">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Y">사용</SelectItem>
                <SelectItem value="N">미사용</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="menuDc">설명</Label>
          <Textarea
            id="menuDc"
            value={form.menuDc ?? ''}
            onChange={(e) => { setForm({ ...form, menuDc: e.target.value || null }) }}
            maxLength={300}
            rows={2}
          />
        </div>

        <div className="flex gap-2">
          <Button type="submit" disabled={saving} className="flex-1">
            {editingId === null ? '등록' : '수정'}
          </Button>
          {editingId !== null && (
            <Button type="button" variant="outline" onClick={startCreate}>
              취소
            </Button>
          )}
        </div>
      </form>
    </div>
  )
}

export default MenuTab
