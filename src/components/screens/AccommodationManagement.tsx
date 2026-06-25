import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Building2, Plus, Pencil, Trash2, Search, X, Check, ChevronDown } from 'lucide-react'
import type { LuuChu } from '../../lib/tour-types'

interface AccommodationManagementProps {
  accommodations: LuuChu[]
  onAdd: (acc: Omit<LuuChu, 'id_luu_chu' | 'ngay_tao'>) => void
  onDelete: (id: number) => void
  onUpdate: (acc: LuuChu) => void
}

type TrangThai = LuuChu['trang_thai']

const TRANG_THAI_CONFIG: Record<
  NonNullable<TrangThai>,
  { label: string; color: string; bg: string; border: string; dot: string }
> = {
  HOAT_DONG: { label: 'Hoạt động', color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200', dot: 'bg-emerald-500' },
  NGUNG_HOAT_DONG: { label: 'Ngừng hoạt động', color: 'text-red-700', bg: 'bg-red-50', border: 'border-red-200', dot: 'bg-red-500' },
}

interface AccFormData {
  ten_luu_chu: string
  lien_lac_sdt: string
  trang_thai: NonNullable<TrangThai>
}

const EMPTY_FORM: AccFormData = {
  ten_luu_chu: '',
  lien_lac_sdt: '',
  trang_thai: 'HOAT_DONG',
}

const inputCls =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder-slate-400 outline-none transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 shadow-xs'

const selectCls =
  'w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2 pr-8 text-sm text-slate-800 outline-none transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 shadow-xs'

export default function AccommodationManagement({
  accommodations,
  onAdd,
  onDelete,
  onUpdate,
}: AccommodationManagementProps) {
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState<AccFormData>(EMPTY_FORM)

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    if (!q) return accommodations
    return accommodations.filter(
      (a) =>
        a.ten_luu_chu.toLowerCase().includes(q) ||
        a.lien_lac_sdt?.toLowerCase().includes(q)
    )
  }, [accommodations, search])

  const resetForm = () => {
    setForm(EMPTY_FORM)
    setEditingId(null)
    setShowForm(false)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.ten_luu_chu.trim()) return

    if (editingId !== null) {
      const original = accommodations.find((a) => a.id_luu_chu === editingId)
      if (original) {
        onUpdate({
          ...original,
          ten_luu_chu: form.ten_luu_chu.trim(),
          lien_lac_sdt: form.lien_lac_sdt.trim(),
          trang_thai: form.trang_thai,
        })
      }
    } else {
      onAdd({
        ten_luu_chu: form.ten_luu_chu.trim(),
        lien_lac_sdt: form.lien_lac_sdt.trim(),
        trang_thai: form.trang_thai,
      })
    }
    resetForm()
  }

  const startEdit = (a: LuuChu) => {
    setEditingId(a.id_luu_chu)
    setForm({
      ten_luu_chu: a.ten_luu_chu,
      lien_lac_sdt: a.lien_lac_sdt || '',
      trang_thai: a.trang_thai || 'HOAT_DONG',
    })
    setShowForm(true)
  }

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-800">
            Quản lý Cơ sở Lưu trú
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {accommodations.length} cơ sở lưu trú trong hệ thống thiết kế
          </p>
        </div>

        <button
          onClick={() => {
            if (showForm) resetForm()
            else setShowForm(true)
          }}
          className="inline-flex cursor-pointer items-center gap-2 self-start rounded-lg bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition-colors hover:bg-blue-600"
        >
          {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showForm ? 'Đóng' : 'Thêm nơi lưu trú'}
        </button>
      </div>

      {/* Add / Edit Form */}
      <AnimatePresence>
        {showForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            onSubmit={handleSubmit}
            className="overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
          >
            <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-blue-500" />
              {editingId !== null ? 'Chỉnh sửa nơi lưu trú' : 'Thêm nơi lưu trú mới'}
            </h3>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {/* Tên lưu trú */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-slate-600">Tên cơ sở lưu trú</label>
                <input
                  type="text"
                  value={form.ten_luu_chu}
                  onChange={(e) => setForm({ ...form, ten_luu_chu: e.target.value })}
                  placeholder="Ví dụ: Khách sạn Mường Thanh..."
                  className={inputCls}
                  required
                />
              </div>

              {/* SĐT liên lạc */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-slate-600">Số điện thoại liên lạc</label>
                <input
                  type="text"
                  value={form.lien_lac_sdt}
                  onChange={(e) => setForm({ ...form, lien_lac_sdt: e.target.value })}
                  placeholder="Ví dụ: 024 xxxx..."
                  className={inputCls}
                />
              </div>

              {/* Trạng thái */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-slate-600">Trạng thái hoạt động</label>
                <div className="relative">
                  <select
                    value={form.trang_thai}
                    onChange={(e) => setForm({ ...form, trang_thai: e.target.value as NonNullable<TrangThai> })}
                    className={selectCls}
                  >
                    <option value="HOAT_DONG">Hoạt động</option>
                    <option value="NGUNG_HOAT_DONG">Ngừng hoạt động</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3">
              <button
                type="submit"
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition-colors hover:bg-blue-600"
              >
                <Check className="h-4 w-4" />
                {editingId !== null ? 'Lưu thay đổi' : 'Thêm mới'}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-800 hover:bg-slate-50"
              >
                <X className="h-4 w-4" />
                Hủy
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Search toolbar */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm theo tên nơi lưu trú, số điện thoại liên lạc..."
          className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-800 placeholder-slate-400 outline-none transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 shadow-xs"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Cards list */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <AnimatePresence mode="popLayout">
          {filtered.map((a) => {
            const status = TRANG_THAI_CONFIG[a.trang_thai || 'HOAT_DONG']
            return (
              <motion.div
                key={a.id_luu_chu}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="group relative flex gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-blue-500/30 hover:shadow-md hover:shadow-blue-500/5"
              >
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-500 text-3xl border border-slate-200/50">
                  🏨
                </div>

                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="truncate text-base font-bold text-slate-800">
                      {a.ten_luu_chu}
                    </h3>
                    <span className="shrink-0 text-xs text-slate-400 font-mono">
                      ID: #{a.id_luu_chu}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500">
                    Liên hệ: <span className="font-semibold text-slate-700">{a.lien_lac_sdt || 'Chưa có'}</span>
                  </p>

                  <div className="mt-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${status.bg} ${status.color} ${status.border}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                      {status.label}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex shrink-0 flex-col gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                  <button
                    type="button"
                    onClick={() => startEdit(a)}
                    className="cursor-pointer rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-amber-600"
                    title="Chỉnh sửa"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(a.id_luu_chu)}
                    className="cursor-pointer rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                    title="Xóa"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      {filtered.length === 0 && (
        <p className="text-center text-sm text-slate-400 py-8">
          Không tìm thấy nơi lưu trú nào.
        </p>
      )}
    </div>
  )
}
