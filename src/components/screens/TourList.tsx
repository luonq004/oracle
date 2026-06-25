import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  MapPin,
  Calendar,
  Users,
  Plus,
  Eye,
  Trash2,
  Search,
  Pencil,
} from 'lucide-react'
import type { Tour, DangKyTour } from '../../lib/tour-types'

interface TourListProps {
  tours: Tour[]
  registrations: DangKyTour[]
  onViewDetail: (tourId: number) => void
  onAddTour: () => void
  onDeleteTour: (id: number) => void
  onEditTour: (id: number) => void
}

const STATUS_CONFIG: Record<
  NonNullable<Tour['trang_thai']>,
  { label: string; bg: string; text: string; border: string; dot: string }
> = {
  DANG_MO: {
    label: 'Đang mở',
    bg: 'bg-emerald-50',
    text: 'text-emerald-600',
    border: 'border-emerald-200',
    dot: 'bg-emerald-500',
  },
  DA_DONG: {
    label: 'Đã đóng',
    bg: 'bg-amber-50',
    text: 'text-amber-600',
    border: 'border-amber-200',
    dot: 'bg-amber-500',
  },
  DA_HOAN_THANH: {
    label: 'Hoàn thành',
    bg: 'bg-blue-50',
    text: 'text-blue-600',
    border: 'border-blue-200',
    dot: 'bg-blue-500',
  },
  DA_HUY: {
    label: 'Đã hủy',
    bg: 'bg-red-50',
    text: 'text-red-600',
    border: 'border-red-200',
    dot: 'bg-red-500',
  },
}

const STATUS_TABS: Array<{ key: NonNullable<Tour['trang_thai']> | 'ALL'; label: string }> = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'DANG_MO', label: 'Đang mở' },
  { key: 'DA_DONG', label: 'Đã đóng' },
  { key: 'DA_HOAN_THANH', label: 'Đã hoàn thành' },
  { key: 'DA_HUY', label: 'Đã hủy' },
]

const PROGRESS_COLORS: Record<string, { bar: string; bg: string }> = {
  low: { bar: 'bg-emerald-500', bg: 'bg-emerald-100' },
  mid: { bar: 'bg-amber-500', bg: 'bg-amber-100' },
  high: { bar: 'bg-red-500', bg: 'bg-red-100' },
}

function getProgressColor(pct: number) {
  if (pct >= 90) return PROGRESS_COLORS.high
  if (pct >= 60) return PROGRESS_COLORS.mid
  return PROGRESS_COLORS.low
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.07 },
  },
}

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring' as const, stiffness: 260, damping: 24 },
  },
}

export default function TourList({
  tours,
  registrations,
  onViewDetail,
  onAddTour,
  onDeleteTour,
  onEditTour,
}: TourListProps) {
  const [search, setSearch] = React.useState('')
  const [activeTab, setActiveTab] = React.useState<NonNullable<Tour['trang_thai']> | 'ALL'>(
    'ALL',
  )

  const filtered = React.useMemo(() => {
    return tours.filter((t) => {
      const matchSearch = (t.ten_tour || '')
        .toLowerCase()
        .includes(search.toLowerCase())
      const matchStatus = activeTab === 'ALL' || t.trang_thai === activeTab
      return matchSearch && matchStatus
    })
  }, [tours, search, activeTab])

  const tabCounts = React.useMemo(() => {
    const counts: Record<string, number> = { ALL: tours.length }
    for (const t of tours) {
      if (t.trang_thai) {
        counts[t.trang_thai] = (counts[t.trang_thai] || 0) + 1
      }
    }
    return counts
  }, [tours])

  return (
    <div className="space-y-6">
      {/* Toolbar: search + add button */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="flex flex-col sm:flex-row gap-3 mb-6"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm kiếm tour theo tên..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-slate-200 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 transition-all shadow-xs"
          />
        </div>
        <button
          onClick={onAddTour}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium shadow-md shadow-blue-500/10 transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Thêm tour mới
        </button>
      </motion.div>

      {/* Status filter tabs */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex flex-wrap gap-2 mb-6"
      >
        {STATUS_TABS.map((tab) => {
          const isActive = activeTab === tab.key
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer border ${
                isActive
                  ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/10'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-blue-500/30 hover:text-slate-900 shadow-xs'
              }`}
            >
              {tab.label}
              <span
                className={`ml-2 text-xs px-1.5 py-0.5 rounded-full ${
                  isActive
                    ? 'bg-blue-400/20 text-blue-100'
                    : 'bg-slate-100 text-slate-500 border border-slate-200/50'
                }`}
              >
                {tabCounts[tab.key] || 0}
              </span>
            </button>
          )
        })}
      </motion.div>

      {/* Tour cards grid */}
      <AnimatePresence mode="wait">
        {filtered.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <MapPin className="w-12 h-12 text-slate-300 mb-4" />
            <p className="text-slate-600 text-lg font-medium">
              Không tìm thấy tour nào
            </p>
            <p className="text-slate-400 text-sm mt-1">
              Thử thay đổi bộ lọc hoặc thêm tour mới
            </p>
          </motion.div>
        ) : (
          <motion.div
            key={`${activeTab}-${search}`}
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5"
          >
            {filtered.map((tour) => {
              const status = STATUS_CONFIG[tour.trang_thai || 'DANG_MO']

              // Tính số chỗ đã đặt từ registrations
              const soChoDaDat = registrations
                .filter((r) => r.id_tour === tour.id_tour && (r.trang_thai_tour === 'DA_THANH_TOAN' || r.trang_thai_tour === 'DA_XAC_NHAN'))
                .reduce((sum, r) => sum + (r.so_nguoi_lon || 0) + (r.so_tre_nho || 0), 0)

              const totalSpots = tour.so_nguoi_toi_da || 0
              const bookingPct =
                totalSpots > 0
                  ? Math.round((soChoDaDat / totalSpots) * 100)
                  : 0
              const progressColor = getProgressColor(bookingPct)

              // Số ngày đi
              let soNgay = 0
              if (tour.ngay_khoi_hanh && tour.ngay_ket_thuc) {
                const start = new Date(tour.ngay_khoi_hanh)
                const end = new Date(tour.ngay_ket_thuc)
                const diffTime = Math.abs(end.getTime() - start.getTime())
                soNgay = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
              }

              // Chủ đề -> Emoji
              const getThemeEmoji = (theme?: string) => {
                if (!theme) return '🏝️'
                if (theme.includes('Biển')) return '🏝️'
                if (theme.includes('di sản') || theme.includes('Văn hóa')) return '🏛️'
                if (theme.includes('dưỡng')) return '🏨'
                if (theme.includes('Tây Bắc') || theme.includes('núi')) return '🏔️'
                return '🗺️'
              }

              return (
                <motion.div
                  key={tour.id_tour}
                  variants={cardVariants}
                  layout
                  className="group relative rounded-xl border border-slate-200 bg-white overflow-hidden hover:border-blue-500/50 hover:shadow-md hover:shadow-slate-200/50 transition-all duration-300"
                >
                  {/* Image / Emoji header */}
                  <div className="relative h-40 bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center overflow-hidden border-b border-slate-100">
                    <span className="text-6xl select-none drop-shadow-md">
                      {getThemeEmoji(tour.ten_chu_de)}
                    </span>
                    {/* Status badge overlay */}
                    <div className="absolute top-3 right-3">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-bold uppercase border ${status.bg} ${status.text} ${status.border}`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${status.dot}`}
                        />
                        {status.label}
                      </span>
                    </div>
                  </div>

                  {/* Card body */}
                  <div className="p-5 space-y-4">
                    {/* Tour name */}
                    <h3 className="text-base font-bold text-slate-800 leading-snug line-clamp-1 group-hover:text-blue-600 transition-colors">
                      {tour.ten_tour}
                    </h3>

                    {/* Description */}
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {tour.mo_ta}
                    </p>

                    {/* Price */}
                    <div className="text-lg font-extrabold text-emerald-600">
                      {(tour.gia_tour || 0).toLocaleString('vi-VN')} ₫
                    </div>

                    {/* Meta info */}
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center gap-2 text-slate-500">
                        <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                        <span>
                          {tour.ngay_khoi_hanh ? new Date(tour.ngay_khoi_hanh).toLocaleDateString('vi-VN') : '--'}{' '}
                          -{' '}
                          {tour.ngay_ket_thuc ? new Date(tour.ngay_ket_thuc).toLocaleDateString('vi-VN') : '--'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-500">
                        <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                        <span>{soNgay} ngày {soNgay > 1 ? `${soNgay - 1} đêm` : ''}</span>
                      </div>
                    </div>

                    {/* Booking progress */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                          <Users className="w-4 h-4 text-slate-400" />
                          <span>Đặt chỗ</span>
                        </div>
                        <span className="text-xs font-semibold text-slate-700">
                          {soChoDaDat}/{totalSpots}{' '}
                          <span className="text-slate-450 font-normal">
                            ({bookingPct}%)
                          </span>
                        </span>
                      </div>
                      <div
                        className={`h-2 rounded-full ${progressColor.bg} overflow-hidden border border-slate-200/40`}
                      >
                        <motion.div
                          className={`h-full rounded-full ${progressColor.bar}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${bookingPct}%` }}
                          transition={{
                            duration: 0.8,
                            delay: 0.3,
                            ease: 'easeOut' as const,
                          }}
                        />
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 pt-3 border-t border-slate-100">
                      <button
                        onClick={() => onViewDetail(tour.id_tour)}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-50 border border-blue-200 text-blue-600 hover:bg-blue-100 hover:border-blue-300 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Eye className="w-4 h-4" />
                        Xem chi tiết
                      </button>
                      <button
                        onClick={() => onEditTour(tour.id_tour)}
                        className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-600 hover:bg-amber-100 hover:border-amber-300 text-xs font-semibold transition-colors cursor-pointer"
                        title="Chỉnh sửa Tour"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDeleteTour(tour.id_tour)}
                        className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-red-600 hover:bg-red-100 hover:border-red-300 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
