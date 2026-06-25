import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MapPin, Plus, Pencil, Trash2, Search, X, Check, ChevronDown } from 'lucide-react'
import type { DiaDiem, DDTinh, DDXa } from '../../lib/tour-types'

interface AttractionManagementProps {
  attractions: DiaDiem[]
  provinces: DDTinh[]
  wards: DDXa[]
  onAdd: (attraction: Omit<DiaDiem, 'id_dia_diem' | 'ngay_tao'>) => void
  onDelete: (id: number) => void
  onUpdate: (attraction: DiaDiem) => void
}

interface AttractionFormData {
  ma_dia_diem: string
  ten_dia_diem: string
  dia_chi: string
  id_dd_tinh: string
  id_dd_xa: string
}

const emptyForm: AttractionFormData = {
  ma_dia_diem: '',
  ten_dia_diem: '',
  dia_chi: '',
  id_dd_tinh: '',
  id_dd_xa: '',
}

const inputCls =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder-slate-400 outline-none transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 shadow-xs'

const selectCls =
  'w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2 pr-8 text-sm text-slate-800 outline-none transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 shadow-xs'

function AttractionForm({
  initial,
  provinces,
  wards,
  onSubmit,
  onCancel,
  submitLabel,
}: {
  initial: AttractionFormData
  provinces: DDTinh[]
  wards: DDXa[]
  onSubmit: (data: AttractionFormData) => void
  onCancel: () => void
  submitLabel: string
}) {
  const [form, setForm] = React.useState<AttractionFormData>(initial)

  const set = <K extends keyof AttractionFormData>(key: K, value: AttractionFormData[K]) => {
    setForm((p) => {
      const next = { ...p, [key]: value }
      // Reset ward if province changes
      if (key === 'id_dd_tinh') {
        next.id_dd_xa = ''
      }
      return next
    })
  }

  const filteredWards = React.useMemo(() => {
    if (!form.id_dd_tinh) return []
    return wards.filter((w) => w.id_dd_tinh === Number(form.id_dd_tinh))
  }, [wards, form.id_dd_tinh])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.ten_dia_diem.trim() || !form.id_dd_xa || !form.ma_dia_diem) return
    onSubmit(form)
  }

  return (
    <motion.form
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.3 }}
      onSubmit={handleSubmit}
      className="overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-xs mb-6"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Mã địa điểm */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-slate-600">Mã địa điểm (NUMBER)</label>
          <input
            type="number"
            value={form.ma_dia_diem}
            onChange={(e) => set('ma_dia_diem', e.target.value)}
            placeholder="Ví dụ: 108"
            className={inputCls}
            required
          />
        </div>

        {/* Tên địa điểm */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-slate-600">Tên địa điểm</label>
          <input
            type="text"
            value={form.ten_dia_diem}
            onChange={(e) => set('ten_dia_diem', e.target.value)}
            placeholder="Nhập tên địa điểm..."
            className={inputCls}
            required
          />
        </div>

        {/* Địa chỉ chi tiết */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-slate-600">Địa chỉ chi tiết</label>
          <input
            type="text"
            value={form.dia_chi}
            onChange={(e) => set('dia_chi', e.target.value)}
            placeholder="Số nhà, tên đường..."
            className={inputCls}
          />
        </div>

        {/* Chọn Tỉnh/Thành */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-slate-600">Tỉnh / Thành phố</label>
          <div className="relative">
            <select
              value={form.id_dd_tinh}
              onChange={(e) => set('id_dd_tinh', e.target.value)}
              className={selectCls}
              required
            >
              <option value="" disabled>-- Chọn Tỉnh / Thành --</option>
              {provinces.map((p) => (
                <option key={p.id_dd_tinh} value={p.id_dd_tinh}>
                  {p.ten_tinh}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          </div>
        </div>

        {/* Chọn Xã/Phường */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-slate-600">Phường / Xã / Thị trấn</label>
          <div className="relative">
            <select
              value={form.id_dd_xa}
              onChange={(e) => set('id_dd_xa', e.target.value)}
              className={selectCls}
              disabled={!form.id_dd_tinh}
              required
            >
              <option value="" disabled>-- Chọn Phường / Xã --</option>
              {filteredWards.map((w) => (
                <option key={w.id_dd_xa} value={w.id_dd_xa}>
                  {w.ten_xa}
                </option>
              ))}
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
          {submitLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-800 hover:bg-slate-50"
        >
          <X className="h-4 w-4" />
          Hủy
        </button>
      </div>
    </motion.form>
  )
}

function AttractionCard({
  attraction,
  provinces,
  wards,
  onDelete,
  onUpdate,
}: {
  attraction: DiaDiem
  provinces: DDTinh[]
  wards: DDXa[]
  onDelete: (id: number) => void
  onUpdate: (attraction: DiaDiem) => void
}) {
  const [editing, setEditing] = React.useState(false)

  // Join address names
  const fullAddress = React.useMemo(() => {
    const xa = wards.find((w) => w.id_dd_xa === attraction.id_dd_xa)
    const tinh = xa ? provinces.find((p) => p.id_dd_tinh === xa.id_dd_tinh) : null
    
    return [
      attraction.dia_chi,
      xa?.ten_xa,
      tinh?.ten_tinh
    ].filter(Boolean).join(', ')
  }, [attraction, provinces, wards])

  const initialFormData = React.useMemo(() => {
    const xa = wards.find((w) => w.id_dd_xa === attraction.id_dd_xa)
    return {
      ma_dia_diem: String(attraction.ma_dia_diem),
      ten_dia_diem: attraction.ten_dia_diem,
      dia_chi: attraction.dia_chi || '',
      id_dd_tinh: xa ? String(xa.id_dd_tinh) : '',
      id_dd_xa: String(attraction.id_dd_xa),
    }
  }, [attraction, wards])

  return (
    <div className="mb-4">
      <AnimatePresence mode="wait">
        {editing ? (
          <AttractionForm
            key="edit"
            initial={initialFormData}
            provinces={provinces}
            wards={wards}
            submitLabel="Cập nhật"
            onCancel={() => setEditing(false)}
            onSubmit={(data) => {
              onUpdate({
                ...attraction,
                ma_dia_diem: Number(data.ma_dia_diem),
                ten_dia_diem: data.ten_dia_diem,
                dia_chi: data.dia_chi,
                id_dd_xa: Number(data.id_dd_xa),
              })
              setEditing(false)
            }}
          />
        ) : (
          <motion.div
            key="card"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="group relative flex gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-blue-500/30 hover:shadow-md hover:shadow-blue-500/5"
          >
            {/* Map pin icon */}
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 text-3xl border border-blue-100/50">
              📍
            </div>

            {/* Content */}
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex items-start justify-between gap-2">
                <h3 className="truncate text-base font-bold text-slate-800">
                  {attraction.ten_dia_diem}
                </h3>
                <span className="shrink-0 text-xs font-mono text-slate-400">
                  Mã: #{attraction.ma_dia_diem}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-2">
                <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <span className="truncate">{fullAddress || 'Chưa cập nhật địa chỉ'}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex shrink-0 flex-col gap-1 opacity-0 transition-opacity group-hover:opacity-100">
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="cursor-pointer rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-amber-600"
                title="Chỉnh sửa"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(attraction.id_dia_diem)}
                className="cursor-pointer rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                title="Xóa"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function AttractionManagement({
  attractions,
  provinces,
  wards,
  onAdd,
  onDelete,
  onUpdate,
}: AttractionManagementProps) {
  const [search, setSearch] = React.useState('')
  const [showAddForm, setShowAddForm] = React.useState(false)

  const filtered = React.useMemo(() => {
    const q = search.toLowerCase().trim()
    if (!q) return attractions
    return attractions.filter((a) => {
      // Find province & ward names
      const xa = wards.find((w) => w.id_dd_xa === a.id_dd_xa)
      const tinh = xa ? provinces.find((p) => p.id_dd_tinh === xa.id_dd_tinh) : null
      
      return (
        a.ten_dia_diem.toLowerCase().includes(q) ||
        a.dia_chi?.toLowerCase().includes(q) ||
        xa?.ten_xa.toLowerCase().includes(q) ||
        tinh?.ten_tinh.toLowerCase().includes(q)
      )
    })
  }, [attractions, search, provinces, wards])

  const handleAddSubmit = (data: AttractionFormData) => {
    onAdd({
      ma_dia_diem: Number(data.ma_dia_diem),
      ten_dia_diem: data.ten_dia_diem.trim(),
      dia_chi: data.dia_chi.trim(),
      id_dd_xa: Number(data.id_dd_xa),
    })
    setShowAddForm(false)
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-6"
      >
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-800">
              Quản lý Địa điểm Tham quan
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {attractions.length} địa điểm đã được khai báo theo thiết kế
            </p>
          </div>

          <button
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-2 self-start rounded-lg bg-blue-500 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition-colors hover:bg-blue-600"
          >
            {showAddForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {showAddForm ? 'Đóng' : 'Thêm địa điểm'}
          </button>
        </div>

        {/* Add form */}
        <AnimatePresence>
          {showAddForm && (
            <AttractionForm
              initial={emptyForm}
              provinces={provinces}
              wards={wards}
              submitLabel="Thêm địa điểm"
              onCancel={() => setShowAddForm(false)}
              onSubmit={handleAddSubmit}
            />
          )}
        </AnimatePresence>

        {/* Search bar */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên, địa chỉ, xã, tỉnh..."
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

        {/* Card grid */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {filtered.map((a) => (
              <AttractionCard
                key={a.id_dia_diem}
                attraction={a}
                provinces={provinces}
                wards={wards}
                onDelete={onDelete}
                onUpdate={onUpdate}
              />
            ))}
          </AnimatePresence>
        </div>

        {filtered.length === 0 && (
          <p className="text-center text-sm text-slate-400 py-8">
            Không tìm thấy địa điểm nào phù hợp.
          </p>
        )}
      </motion.div>
    </div>
  )
}
