import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Ticket,
  UserCheck,
  CreditCard,
  Trash2,
  ClipboardList,
  Search,
  ChevronDown,
} from 'lucide-react'
import type { Tour, DangKyTour, TaiKhoan } from '../../lib/tour-types'

interface TourRegistrationProps {
  tours: Tour[]
  registrations: DangKyTour[]
  users: TaiKhoan[]
  onRegister: (
    reg: Omit<DangKyTour, 'id_dang_ky_tour' | 'thoi_gian_dang_ky' | 'ngay_tao'>
  ) => void
  onUpdateStatus: (id: number, status: DangKyTour['trang_thai_tour']) => void
  onDelete: (id: number) => void
}

const REG_STATUS_CONFIG: Record<
  NonNullable<DangKyTour['trang_thai_tour']>,
  { label: string; bg: string; text: string; border: string }
> = {
  CHO_XAC_NHAN: {
    label: 'Chờ xác nhận',
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
  },
  DA_XAC_NHAN: {
    label: 'Đã xác nhận',
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    border: 'border-blue-200',
  },
  DA_HUY: {
    label: 'Đã hủy',
    bg: 'bg-red-50',
    text: 'text-red-700',
    border: 'border-red-200',
  },
  DA_THANH_TOAN: {
    label: 'Đã thanh toán',
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
  },
}

const STATUS_OPTIONS: Array<{
  key: NonNullable<DangKyTour['trang_thai_tour']>
  label: string
}> = [
  { key: 'CHO_XAC_NHAN', label: 'Chờ xác nhận' },
  { key: 'DA_XAC_NHAN', label: 'Đã xác nhận' },
  { key: 'DA_THANH_TOAN', label: 'Đã thanh toán' },
  { key: 'DA_HUY', label: 'Đã hủy' },
]

const rowVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring' as const, stiffness: 300, damping: 28 },
  },
  exit: { opacity: 0, x: -20, transition: { duration: 0.2 } },
}

export default function TourRegistration({
  tours,
  registrations,
  users,
  onRegister,
  onUpdateStatus,
  onDelete,
}: TourRegistrationProps) {
  // ── Form state ──
  const [selectedTourId, setSelectedTourId] = React.useState<number | ''>('')
  const [selectedUserId, setSelectedUserId] = React.useState<number | ''>('')
  const [soNguoiLon, setSoNguoiLon] = React.useState(1)
  const [soTreNho, setSoTreNho] = React.useState(0)
  const [sdtLienHe, setSdtLienHe] = React.useState('')
  const [mailLienHe, setMailLienHe] = React.useState('')

  // ── Search state for table ──
  const [search, setSearch] = React.useState('')

  // ── Derived data ──
  const customers = React.useMemo(
    () => users.filter((u) => u.vai_tro === 'KHACH_HANG'),
    [users]
  )

  const selectedTour = React.useMemo(
    () => tours.find((t) => t.id_tour === selectedTourId) ?? null,
    [tours, selectedTourId]
  )

  // Auto-fill customer contact when user selected
  React.useEffect(() => {
    if (selectedUserId !== '') {
      const user = users.find((u) => u.id_tai_khoan === selectedUserId)
      if (user) {
        setSdtLienHe(user.sdt || '')
        setMailLienHe(user.email || '')
      }
    } else {
      setSdtLienHe('')
      setMailLienHe('')
    }
  }, [selectedUserId, users])

  // Count registered tickets to know slots
  const selectedTourRegistrations = React.useMemo(() => {
    if (selectedTourId === '') return []
    return registrations.filter((r) => r.id_tour === selectedTourId)
  }, [registrations, selectedTourId])

  const totalBooked = React.useMemo(() => {
    return selectedTourRegistrations
      .filter((r) => r.trang_thai_tour === 'DA_THANH_TOAN' || r.trang_thai_tour === 'DA_XAC_NHAN')
      .reduce((sum, r) => sum + (r.so_nguoi_lon || 0) + (r.so_tre_nho || 0), 0)
  }, [selectedTourRegistrations])

  const availableSlots = selectedTour
    ? (selectedTour.so_nguoi_toi_da || 0) - totalBooked
    : 0

  const soLuongVe = soNguoiLon + soTreNho
  const tongTien = selectedTour ? soLuongVe * selectedTour.gia_tour : 0

  // Clamp counts
  React.useEffect(() => {
    if (selectedTour) {
      if (soNguoiLon + soTreNho > availableSlots) {
        setSoNguoiLon(Math.max(1, availableSlots - soTreNho))
      }
    }
  }, [selectedTour, soNguoiLon, soTreNho, availableSlots])

  const filteredRegistrations = React.useMemo(() => {
    if (!search.trim()) return registrations
    const q = search.toLowerCase()
    return registrations.filter((r) => {
      const tour = tours.find((t) => t.id_tour === r.id_tour)
      const user = users.find((u) => u.id_tai_khoan === r.id_tai_khoan)
      return (
        tour?.ten_tour.toLowerCase().includes(q) ||
        user?.ho_ten.toLowerCase().includes(q) ||
        r.sdt_lien_he?.toLowerCase().includes(q) ||
        r.mail_lien_he?.toLowerCase().includes(q) ||
        String(r.id_dang_ky_tour).includes(q)
      )
    })
  }, [registrations, tours, users, search])

  // ── Handlers ──
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (selectedTourId === '' || selectedUserId === '' || soNguoiLon < 1) return
    onRegister({
      id_tour: selectedTourId as number,
      id_tai_khoan: selectedUserId as number,
      so_nguoi_lon: soNguoiLon,
      so_tre_nho: soTreNho,
      sdt_lien_he: sdtLienHe.trim(),
      mail_lien_he: mailLienHe.trim(),
      trang_thai_tour: 'CHO_XAC_NHAN',
    })
    // Reset form
    setSelectedTourId('')
    setSelectedUserId('')
    setSoNguoiLon(1)
    setSoTreNho(0)
    setSdtLienHe('')
    setMailLienHe('')
  }

  // ── Helpers ──
  const getTourName = (id: number) =>
    tours.find((t) => t.id_tour === id)?.ten_tour ?? `Tour #${id}`

  const getUserName = (id: number) =>
    users.find((u) => u.id_tai_khoan === id)?.ho_ten ?? `User #${id}`

  const formatCurrency = (v: number) => v.toLocaleString('vi-VN') + ' ₫'

  const selectClass =
    'w-full px-4 py-2.5 rounded-lg bg-white border border-slate-200 text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-colors shadow-xs appearance-none cursor-pointer'

  const inputClass =
    'w-full px-4 py-2.5 rounded-lg bg-white border border-slate-200 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-colors shadow-xs'

  return (
    <div className="space-y-6">
      {/* ─── Header ─── */}
      <div>
        <motion.h1
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-bold tracking-tight text-slate-800"
        >
          Đăng ký Tham gia Tour
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mt-1 text-sm text-slate-500"
        >
          Đăng ký đặt vé tour và quản lý trạng thái thanh toán thiết kế SQL
        </motion.p>
      </div>

      {/* ─── Main Layout ─── */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* ───────── LEFT: Registration Form ───────── */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15, type: 'spring' as const, stiffness: 260, damping: 24 }}
          className="xl:col-span-4"
        >
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
            {/* Form header */}
            <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-blue-50 border border-blue-100">
                <Ticket className="w-5 h-5 text-blue-600" />
              </div>
              <h2 className="text-lg font-bold text-slate-800">Đăng ký mới</h2>
            </div>

            {/* Form body */}
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {/* Tour selection */}
              <div className="space-y-1.5">
                <label className="flex items-center gap-2 text-sm font-medium text-slate-600">
                  <ClipboardList className="w-4 h-4 text-slate-400" />
                  Chọn tour
                </label>
                <div className="relative">
                  <select
                    value={selectedTourId}
                    onChange={(e) =>
                      setSelectedTourId(
                        e.target.value ? Number(e.target.value) : ''
                      )
                    }
                    className={selectClass}
                    required
                  >
                    <option value="" disabled>
                      -- Chọn tour --
                    </option>
                    {tours
                      .filter((t) => t.trang_thai === 'DANG_MO')
                      .map((t) => (
                        <option key={t.id_tour} value={t.id_tour}>
                          {t.ten_tour} — {formatCurrency(t.gia_tour)}
                        </option>
                      ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                </div>
                {selectedTour && (
                  <p className="text-xs text-slate-500">
                    Còn trống:{' '}
                    <span className="font-semibold text-emerald-600">
                      {availableSlots}
                    </span>{' '}
                    / {selectedTour.so_nguoi_toi_da} chỗ
                  </p>
                )}
              </div>

              {/* Customer selection */}
              <div className="space-y-1.5">
                <label className="flex items-center gap-2 text-sm font-medium text-slate-600">
                  <UserCheck className="w-4 h-4 text-slate-400" />
                  Chọn khách hàng
                </label>
                <div className="relative">
                  <select
                    value={selectedUserId}
                    onChange={(e) =>
                      setSelectedUserId(
                        e.target.value ? Number(e.target.value) : ''
                      )
                    }
                    className={selectClass}
                    required
                  >
                    <option value="" disabled>
                      -- Chọn khách hàng --
                    </option>
                    {customers.map((u) => (
                      <option key={u.id_tai_khoan} value={u.id_tai_khoan}>
                        {u.ho_ten} ({u.ten_tai_khoan})
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                </div>
              </div>

              {/* Contact Phone & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-600">Số ĐT liên hệ</label>
                  <input
                    type="text"
                    value={sdtLienHe}
                    onChange={(e) => setSdtLienHe(e.target.value)}
                    placeholder="SĐT..."
                    className={inputClass}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-600">Email nhận vé</label>
                  <input
                    type="email"
                    value={mailLienHe}
                    onChange={(e) => setMailLienHe(e.target.value)}
                    placeholder="Email..."
                    className={inputClass}
                    required
                  />
                </div>
              </div>

              {/* Ticket counts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-600">Số người lớn</label>
                  <input
                    type="number"
                    min={1}
                    value={soNguoiLon}
                    onChange={(e) => setSoNguoiLon(Math.max(1, Number(e.target.value)))}
                    className={inputClass}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-600">Số trẻ nhỏ</label>
                  <input
                    type="number"
                    min={0}
                    value={soTreNho}
                    onChange={(e) => setSoTreNho(Math.max(0, Number(e.target.value)))}
                    className={inputClass}
                    required
                  />
                </div>
              </div>

              {/* Total display */}
              <div className="rounded-lg bg-slate-50 border border-slate-100 p-4 shadow-inner">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm text-slate-600">
                    <CreditCard className="w-4 h-4 text-slate-400" />
                    Tổng số tiền thanh toán
                  </span>
                  <span className="text-xl font-bold text-emerald-600">
                    {formatCurrency(tongTien)}
                  </span>
                </div>
                {selectedTour && soLuongVe > 0 && (
                  <p className="text-xs text-slate-500 mt-2 text-right">
                    {soLuongVe} vé ({soNguoiLon}L + {soTreNho}T) × {formatCurrency(selectedTour.gia_tour)}
                  </p>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={
                  selectedTourId === '' ||
                  selectedUserId === '' ||
                  soLuongVe < 1 ||
                  (availableSlots > 0 && soLuongVe > availableSlots)
                }
                className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-semibold shadow-lg shadow-blue-500/20 border disabled:border-transparent transition-colors cursor-pointer"
              >
                <Ticket className="w-5 h-5" />
                Đăng ký đặt vé
              </button>
            </form>
          </div>
        </motion.div>

        {/* ───────── RIGHT: Registrations Table ───────── */}
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2, type: 'spring' as const, stiffness: 260, damping: 24 }}
          className="xl:col-span-8"
        >
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
            {/* Table header bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-6 py-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-purple-50 border border-purple-100">
                  <ClipboardList className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-slate-800">
                    Danh sách đăng ký
                  </h2>
                  <p className="text-xs text-slate-500">
                    {registrations.length} lượt đăng ký tour
                  </p>
                </div>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Tìm theo tour, khách, SĐT, email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-lg bg-white border border-slate-200 text-slate-800 text-sm placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition-colors shadow-xs"
                />
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[800px]">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-slate-50/70 text-left text-xs uppercase tracking-wider text-slate-500 font-semibold">
                    <th className="px-4 py-3 w-16">ID</th>
                    <th className="px-4 py-3">Tour</th>
                    <th className="px-4 py-3">Khách hàng</th>
                    <th className="px-4 py-3 text-center w-28">Số lượng khách</th>
                    <th className="px-4 py-3 text-right w-36">Tổng tiền</th>
                    <th className="px-4 py-3 w-32">Ngày ĐK</th>
                    <th className="px-4 py-3 text-center w-40">Trạng thái</th>
                    <th className="px-4 py-3 text-center w-48">Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence mode="popLayout">
                    {filteredRegistrations.length === 0 ? (
                      <motion.tr
                        key="empty-row"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        <td
                          colSpan={8}
                          className="px-4 py-16 text-center text-slate-400"
                        >
                          <ClipboardList className="w-10 h-10 mx-auto mb-3 text-slate-300" />
                          <p className="font-medium text-slate-500">
                            Không có lượt đăng ký nào
                          </p>
                          <p className="text-xs mt-1">
                            Tạo lượt đăng ký mới bằng form bên trái
                          </p>
                        </td>
                      </motion.tr>
                    ) : (
                      filteredRegistrations.map((reg, idx) => {
                        const status = REG_STATUS_CONFIG[reg.trang_thai_tour || 'CHO_XAC_NHAN']
                        const tourItem = tours.find((t) => t.id_tour === reg.id_tour)
                        const computedTotal = tourItem ? ((reg.so_nguoi_lon || 0) + (reg.so_tre_nho || 0)) * tourItem.gia_tour : 0

                        return (
                          <motion.tr
                            key={reg.id_dang_ky_tour}
                            variants={rowVariants}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            transition={{ delay: idx * 0.04 }}
                            className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors"
                          >
                            {/* ID */}
                            <td className="px-4 py-3 font-mono text-slate-400 text-xs">
                              #{reg.id_dang_ky_tour}
                            </td>
                            {/* Tour */}
                            <td className="px-4 py-3 text-slate-800 font-semibold max-w-[200px] truncate">
                              {getTourName(reg.id_tour)}
                            </td>
                            {/* Customer */}
                            <td className="px-4 py-3">
                              <span className="flex flex-col text-slate-800 font-medium">
                                {getUserName(reg.id_tai_khoan)}
                                <span className="text-[10px] text-slate-400 font-mono mt-0.5">
                                  {reg.sdt_lien_he} {reg.mail_lien_he && `| ${reg.mail_lien_he}`}
                                </span>
                              </span>
                            </td>
                            {/* Guest Count */}
                            <td className="px-4 py-3 text-center text-slate-800">
                              <span className="font-semibold">{ (reg.so_nguoi_lon || 0) + (reg.so_tre_nho || 0) }</span>
                              <span className="text-[10px] text-slate-400 block font-mono">
                                ({reg.so_nguoi_lon || 0}L + {reg.so_tre_nho || 0}T)
                              </span>
                            </td>
                            {/* Total price */}
                            <td className="px-4 py-3 text-right font-bold text-emerald-600">
                              {formatCurrency(computedTotal)}
                            </td>
                            {/* Date */}
                            <td className="px-4 py-3 text-slate-500 font-mono text-xs">
                              {reg.thoi_gian_dang_ky ? formatDate(reg.thoi_gian_dang_ky) : '--'}
                            </td>
                            {/* Status badge */}
                            <td className="px-4 py-3 text-center whitespace-nowrap">
                              <span
                                className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${status.bg} ${status.text} ${status.border}`}
                              >
                                {status.label}
                              </span>
                            </td>
                            {/* Actions */}
                            <td className="px-4 py-3">
                              <div className="flex items-center justify-center gap-2">
                                <div className="relative">
                                  <select
                                    value={reg.trang_thai_tour || 'CHO_XAC_NHAN'}
                                    onChange={(e) =>
                                      onUpdateStatus(
                                        reg.id_dang_ky_tour,
                                        e.target.value as DangKyTour['trang_thai_tour']
                                      )
                                    }
                                    className="px-2 py-1 pr-6 rounded-md bg-white border border-slate-200 text-slate-650 text-xs focus:outline-none focus:border-blue-500 cursor-pointer appearance-none"
                                  >
                                    {STATUS_OPTIONS.map((opt) => (
                                      <option key={opt.key} value={opt.key}>
                                        {opt.label}
                                      </option>
                                    ))}
                                  </select>
                                  <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                                </div>
                                <button
                                  type="button"
                                  onClick={() => onDelete(reg.id_dang_ky_tour)}
                                  className="flex items-center justify-center w-7 h-7 rounded-md bg-red-50 border border-red-150 text-red-600 hover:bg-red-100 hover:text-red-700 transition-colors cursor-pointer"
                                  title="Xóa đăng ký"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </motion.tr>
                        )
                      })
                    )}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('vi-VN')
}
