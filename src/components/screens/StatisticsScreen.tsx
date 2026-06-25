import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Map as MapIcon, Users, CreditCard, TrendingUp, BarChart3, Search, ChevronDown, ChevronUp } from 'lucide-react'
import type { Tour, DangKyTour, TaiKhoan } from '../../lib/tour-types'

interface StatisticsScreenProps {
  tours: Tour[]
  registrations: DangKyTour[]
  users: TaiKhoan[]
}

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.07 },
  },
}

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' as const } },
}

const statusLabels: Record<NonNullable<DangKyTour['trang_thai_tour']>, string> = {
  CHO_XAC_NHAN: 'Chờ xác nhận',
  DA_XAC_NHAN: 'Đã xác nhận',
  DA_HUY: 'Đã huỷ',
  DA_THANH_TOAN: 'Đã thanh toán',
}

const statusColors: Record<NonNullable<DangKyTour['trang_thai_tour']>, string> = {
  CHO_XAC_NHAN: 'text-amber-600 border-amber-200 bg-amber-50',
  DA_XAC_NHAN: 'text-blue-600 border-blue-200 bg-blue-50',
  DA_HUY: 'text-red-600 border-red-200 bg-red-50',
  DA_THANH_TOAN: 'text-emerald-600 border-emerald-200 bg-emerald-50',
}

function formatVND(value: number) {
  return value.toLocaleString('vi-VN') + ' ₫'
}

export default function StatisticsScreen({ tours, registrations, users }: StatisticsScreenProps) {
  const [searchCustomer, setSearchCustomer] = useState('')
  const [sortRevenue, setSortRevenue] = useState<'desc' | 'asc'>('desc')

  // ─── KPI Calculations ──────────────────────────────────────
  const totalTours = tours.length

  const totalGuests = useMemo(() => {
    return registrations.reduce((sum, r) => sum + (r.so_nguoi_lon || 0) + (r.so_tre_nho || 0), 0)
  }, [registrations])

  const totalRevenue = useMemo(() => {
    return registrations
      .filter((r) => r.trang_thai_tour === 'DA_THANH_TOAN')
      .reduce((sum, r) => {
        const tour = tours.find((t) => t.id_tour === r.id_tour)
        const price = tour?.gia_tour || 0
        const qty = (r.so_nguoi_lon || 0) + (r.so_tre_nho || 0)
        return sum + qty * price
      }, 0)
  }, [registrations, tours])

  const activeTours = tours.filter((t) => t.trang_thai === 'DANG_MO').length

  // Calculate dynamic booked seats for each tour
  const tourBookingsMap = useMemo(() => {
    const map = new Map<number, number>()
    for (const t of tours) {
      map.set(t.id_tour, 0)
    }
    for (const r of registrations) {
      if (r.trang_thai_tour === 'DA_THANH_TOAN' || r.trang_thai_tour === 'DA_XAC_NHAN') {
        const current = map.get(r.id_tour) || 0
        const qty = (r.so_nguoi_lon || 0) + (r.so_tre_nho || 0)
        map.set(r.id_tour, current + qty)
      }
    }
    return map
  }, [tours, registrations])

  // Max bookings among tours to compute proportional widths
  const maxBooked = useMemo(() => {
    const bookings = Array.from(tourBookingsMap.values())
    return Math.max(...bookings, 1)
  }, [tourBookingsMap])

  // ─── Fill-rate calculation ────────────────────────────────
  const fillRates = useMemo(
    () =>
      tours.map((t) => {
        const booked = tourBookingsMap.get(t.id_tour) || 0
        const max = t.so_nguoi_toi_da || 0
        return {
          id_tour: t.id_tour,
          name: t.ten_tour || '',
          rate: max > 0 ? (booked / max) * 100 : 0,
          booked,
          max,
        }
      }),
    [tours, tourBookingsMap],
  )

  const fillBarColor = (rate: number) => {
    if (rate >= 80) return 'from-emerald-500 to-teal-400'
    if (rate >= 50) return 'from-amber-500 to-orange-400'
    return 'from-red-500 to-pink-400'
  }

  const fillTextColor = (rate: number) => {
    if (rate >= 80) return 'text-emerald-700'
    if (rate >= 50) return 'text-amber-700'
    return 'text-red-700'
  }

  // ─── Revenue per tour ─────────────────────────────────────
  const revenueByTour = useMemo(() => {
    const map = new Map<number, { count: number; revenue: number }>()
    for (const r of registrations) {
      const cur = map.get(r.id_tour) || { count: 0, revenue: 0 }
      cur.count += 1
      if (r.trang_thai_tour === 'DA_THANH_TOAN') {
        const tour = tours.find((t) => t.id_tour === r.id_tour)
        const price = tour?.gia_tour || 0
        const qty = (r.so_nguoi_lon || 0) + (r.so_tre_nho || 0)
        cur.revenue += qty * price
      }
      map.set(r.id_tour, cur)
    }
    return tours
      .map((t) => {
        const d = map.get(t.id_tour) || { count: 0, revenue: 0 }
        return { id_tour: t.id_tour, name: t.ten_tour || '', count: d.count, revenue: d.revenue }
      })
      .sort((a, b) => (sortRevenue === 'desc' ? b.revenue - a.revenue : a.revenue - b.revenue))
  }, [tours, registrations, sortRevenue])

  // ─── Customer list ─────────────────────────────────────────
  const customerRows = useMemo(() => {
    const userMap = new Map(users.map((u) => [u.id_tai_khoan, u.ho_ten]))
    const tourMap = new Map(tours.map((t) => [t.id_tour, t]))
    return registrations
      .map((r) => {
        const tour = tourMap.get(r.id_tour)
        const price = tour?.gia_tour || 0
        const qty = (r.so_nguoi_lon || 0) + (r.so_tre_nho || 0)
        return {
          id_dang_ky_tour: r.id_dang_ky_tour,
          hoTen: userMap.get(r.id_tai_khoan) || `Khách #${r.id_tai_khoan}`,
          tourName: tour?.ten_tour || `Tour #${r.id_tour}`,
          soLuongVe: qty,
          tongTien: qty * price,
          trangThai: r.trang_thai_tour || 'CHO_XAC_NHAN',
        }
      })
      .filter((row) => {
        if (!searchCustomer.trim()) return true
        const q = searchCustomer.toLowerCase()
        return row.hoTen.toLowerCase().includes(q) || row.tourName.toLowerCase().includes(q)
      })
  }, [users, tours, registrations, searchCustomer])

  const kpis = [
    {
      label: 'Tổng số Tour',
      value: totalTours.toString(),
      icon: MapIcon,
      border: 'border-l-blue-500',
      iconBg: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Tổng khách đăng ký',
      value: totalGuests.toLocaleString('vi-VN'),
      icon: Users,
      border: 'border-l-emerald-500',
      iconBg: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Tổng doanh thu (Paid)',
      value: formatVND(totalRevenue),
      icon: CreditCard,
      border: 'border-l-purple-500',
      iconBg: 'bg-purple-50 text-purple-600',
    },
    {
      label: 'Tour đang mở nhận khách',
      value: activeTours.toString(),
      icon: TrendingUp,
      border: 'border-l-amber-500',
      iconBg: 'bg-amber-50 text-amber-600',
    },
  ]

  // Steps for absolute grid lines (0, 25%, 50%, 75%, 100% of maxBooked)
  const participationTicks = useMemo(() => {
    return [
      0,
      Math.round(maxBooked * 0.25),
      Math.round(maxBooked * 0.5),
      Math.round(maxBooked * 0.75),
      maxBooked,
    ]
  }, [maxBooked])

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8">
      {/* ── KPI Cards ─────────────────────────────────────── */}
      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {kpis.map((kpi, idx) => (
          <motion.div
            key={idx}
            variants={item}
            whileHover={{ y: -4, transition: { duration: 0.2 } }}
            className={`relative rounded-xl border border-slate-200 bg-white p-5 border-l-4 ${kpi.border} shadow-xs hover:shadow-md transition-all duration-200`}
          >
            <div className={`absolute top-4 right-4 p-2.5 rounded-lg ${kpi.iconBg}`}>
              <kpi.icon className="w-5 h-5" />
            </div>
            <p className="text-xl lg:text-2xl font-bold text-slate-800 mt-1">{kpi.value}</p>
            <p className="text-xs font-medium text-slate-400 mt-1 uppercase tracking-wider">{kpi.label}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* ── Grid Container: Charts side-by-side on desktop ──── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ── Participation Chart ───────────────────────────── */}
        <motion.section variants={item} className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-bold text-slate-800 mb-6 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-blue-500" />
            Số lượng khách tham gia từng Tour
          </h2>
          
          <div className="relative pt-2 pb-6">
            {/* Grid Lines */}
            <div className="absolute inset-y-0 left-36 sm:left-44 lg:left-48 right-0 bottom-6 flex justify-between pointer-events-none z-0">
              <div className="w-px h-full border-l border-dashed border-slate-200/70" />
              <div className="w-px h-full border-l border-dashed border-slate-200/70" />
              <div className="w-px h-full border-l border-dashed border-slate-200/70" />
              <div className="w-px h-full border-l border-dashed border-slate-200/70" />
              <div className="w-px h-full border-l border-dashed border-slate-200/70" />
            </div>

            {/* Grid labels at bottom */}
            <div className="absolute left-36 sm:left-44 lg:left-48 right-0 bottom-0 flex justify-between text-[10px] text-slate-400 font-mono select-none">
              {participationTicks.map((tick, i) => (
                <span key={i} className="-translate-x-1/2 first:translate-x-0 last:-translate-x-full">
                  {tick} khách
                </span>
              ))}
            </div>

            {/* Chart Rows */}
            <div className="space-y-5 relative z-10">
              {tours.map((t, idx) => {
                const booked = tourBookingsMap.get(t.id_tour) || 0
                const pct = maxBooked > 0 ? (booked / maxBooked) * 100 : 0
                return (
                  <div key={t.id_tour} className="flex items-center gap-4">
                    <span className="text-xs font-medium text-slate-600 w-32 sm:w-40 lg:w-44 truncate flex-shrink-0" title={t.ten_tour}>
                      {t.ten_tour}
                    </span>
                    <div className="flex-1 h-6.5 bg-slate-100 rounded-md overflow-hidden relative border border-slate-200/40">
                      <motion.div
                        className="h-full rounded-r-md bg-gradient-to-r from-blue-500 to-indigo-500 opacity-90 shadow-sm"
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.max(pct, 2)}%` }}
                        whileHover={{ opacity: 1, filter: 'brightness(1.05)' }}
                        transition={{ duration: 0.8, delay: idx * 0.08, ease: 'easeOut' as const }}
                      />
                      <span className="absolute inset-y-0 right-2.5 flex items-center text-[11px] font-bold text-slate-700">
                        {booked}
                      </span>
                    </div>
                  </div>
                )
              })}
              {tours.length === 0 && <p className="text-slate-400 text-sm">Chưa có dữ liệu tour.</p>}
            </div>
          </div>
        </motion.section>

        {/* ── Fill‑rate Chart ────────────────────────────────── */}
        <motion.section variants={item} className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-bold text-slate-800 mb-6 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-500" />
            Tỉ lệ lấp đầy Tour (%)
          </h2>
          
          <div className="relative pt-2 pb-6">
            {/* Grid Lines */}
            <div className="absolute inset-y-0 left-36 sm:left-44 lg:left-48 right-0 bottom-6 flex justify-between pointer-events-none z-0">
              <div className="w-px h-full border-l border-dashed border-slate-200/70" />
              <div className="w-px h-full border-l border-dashed border-slate-200/70" />
              <div className="w-px h-full border-l border-dashed border-slate-200/70" />
              <div className="w-px h-full border-l border-dashed border-slate-200/70" />
              <div className="w-px h-full border-l border-dashed border-slate-200/70" />
            </div>

            {/* Grid labels at bottom */}
            <div className="absolute left-36 sm:left-44 lg:left-48 right-0 bottom-0 flex justify-between text-[10px] text-slate-400 font-mono select-none">
              <span>0%</span>
              <span>25%</span>
              <span>50%</span>
              <span>75%</span>
              <span>100%</span>
            </div>

            {/* Chart Rows */}
            <div className="space-y-5 relative z-10">
              {fillRates.map((fr, idx) => (
                <div key={fr.id_tour} className="flex items-center gap-4">
                  <span className="text-xs font-medium text-slate-600 w-32 sm:w-40 lg:w-44 truncate flex-shrink-0" title={fr.name}>
                    {fr.name}
                  </span>
                  <div className="flex-1 h-6.5 bg-slate-100 rounded-md overflow-hidden relative border border-slate-200/40">
                    <motion.div
                      className={`h-full rounded-r-md bg-gradient-to-r ${fillBarColor(fr.rate)} opacity-90 shadow-sm`}
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.max(fr.rate, 2)}%` }}
                      whileHover={{ opacity: 1, filter: 'brightness(1.05)' }}
                      transition={{ duration: 0.8, delay: idx * 0.08, ease: 'easeOut' as const }}
                    />
                    <span
                      className={`absolute inset-y-0 right-2.5 flex items-center text-[10px] font-bold ${fillTextColor(fr.rate)}`}
                    >
                      {fr.rate.toFixed(1)}% ({fr.booked}/{fr.max})
                    </span>
                  </div>
                </div>
              ))}
              {tours.length === 0 && <p className="text-slate-400 text-sm">Chưa có dữ liệu tour.</p>}
            </div>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-5 mt-4 pt-4 border-t border-slate-100 justify-end">
            <span className="flex items-center gap-1.5 text-xs text-slate-500">
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" /> ≥ 80% (Tốt)
            </span>
            <span className="flex items-center gap-1.5 text-xs text-slate-500">
              <span className="w-2.5 h-2.5 rounded-xs bg-amber-500" /> 50 – 79% (Trung bình)
            </span>
            <span className="flex items-center gap-1.5 text-xs text-slate-500">
              <span className="w-2.5 h-2.5 rounded-xs bg-red-500" /> &lt; 50% (Thấp)
            </span>
          </div>
        </motion.section>
      </div>

      {/* ── Grid Container: Tables side-by-side on desktop ──── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ── Revenue Table ─────────────────────────────────── */}
        <motion.section variants={item} className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-base font-bold text-slate-800 mb-5 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-purple-500" />
            Doanh thu theo Tour
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-slate-500 border-b border-slate-200 text-[13px]">
                  <th className="text-left py-3 px-4 font-semibold">Tour</th>
                  <th className="text-center py-3 px-4 font-semibold w-36">Số đăng ký (Lần)</th>
                  <th className="text-right py-3 px-4 font-semibold w-48">
                    <button
                      onClick={() => setSortRevenue((p) => (p === 'desc' ? 'asc' : 'desc'))}
                      className="inline-flex items-center gap-1 hover:text-slate-800 transition-colors cursor-pointer"
                    >
                      Tổng doanh thu
                      {sortRevenue === 'desc' ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronUp className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {revenueByTour.map((row, idx) => (
                  <motion.tr
                     key={row.id_tour}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.04 }}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3.5 px-4 text-slate-700 font-medium">{row.name}</td>
                    <td className="py-3.5 px-4 text-center text-slate-600">{row.count}</td>
                    <td className="py-3.5 px-4 text-right font-bold text-slate-800">{formatVND(row.revenue)}</td>
                  </motion.tr>
                ))}
                {revenueByTour.length === 0 && (
                  <tr>
                    <td colSpan={3} className="py-8 text-center text-slate-400">
                      Không có dữ liệu.
                    </td>
                  </tr>
                )}
              </tbody>
              {revenueByTour.length > 0 && (
                <tfoot>
                  <tr className="border-t border-slate-200 font-bold bg-slate-50/50">
                    <td className="py-3.5 px-4 text-slate-800">Tổng cộng</td>
                    <td className="py-3.5 px-4 text-center text-slate-800">
                      {revenueByTour.reduce((s, r) => s + r.count, 0)}
                    </td>
                    <td className="py-3.5 px-4 text-right text-blue-600 text-base">
                      {formatVND(revenueByTour.reduce((s, r) => s + r.revenue, 0))}
                    </td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </motion.section>

        {/* ── Customer Registration List ────────────────────── */}
        <motion.section variants={item} className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-500" />
              Danh sách khách hàng đã đăng ký Tour
            </h2>
            <div className="relative max-w-xs w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchCustomer}
                onChange={(e) => setSearchCustomer(e.target.value)}
                placeholder="Tìm theo tên hoặc tour..."
                className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 py-2 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-blue-500/50 focus:bg-white transition-all"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-slate-500 border-b border-slate-200 text-[13px]">
                  <th className="text-center py-3 px-3 font-semibold w-14">STT</th>
                  <th className="text-left py-3 px-3 font-semibold">Họ tên khách</th>
                  <th className="text-left py-3 px-3 font-semibold">Tour đăng ký</th>
                  <th className="text-center py-3 px-3 font-semibold w-20">Số vé</th>
                  <th className="text-right py-3 px-3 font-semibold w-36">Tổng tiền</th>
                  <th className="text-center py-3 px-3 font-semibold w-36">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customerRows.map((row, idx) => (
                  <motion.tr
                     key={row.id_dang_ky_tour}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3 px-3 text-center text-slate-400 font-mono">{idx + 1}</td>
                    <td className="py-3 px-3 text-slate-800 font-medium">{row.hoTen}</td>
                    <td className="py-3 px-3 text-slate-600">{row.tourName}</td>
                    <td className="py-3 px-3 text-center text-slate-600">{row.soLuongVe}</td>
                    <td className="py-3 px-3 text-right font-medium text-slate-800">{formatVND(row.tongTien)}</td>
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold uppercase border ${statusColors[row.trangThai]}`}
                      >
                        {statusLabels[row.trangThai]}
                      </span>
                    </td>
                  </motion.tr>
                ))}
                {customerRows.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      {searchCustomer.trim() ? 'Không tìm thấy kết quả.' : 'Chưa có đăng ký nào.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {customerRows.length > 0 && (
            <p className="text-xs text-slate-400 mt-4 text-right">
              Hiển thị {customerRows.length} / {registrations.length} bản ghi
            </p>
          )}
        </motion.section>
      </div>
    </motion.div>
  )
}
