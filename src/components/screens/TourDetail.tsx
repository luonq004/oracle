import React from 'react'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Bus,
  Hotel,
  Users,
  CreditCard,
  AlertCircle,
  CheckCircle,
  XCircle,
  Pencil,
} from 'lucide-react'
import type {
  Tour,
  DiaDiem,
  PhuongTien,
  LuuChu,
  DangKyTour,
  TaiKhoan,
  TourDiaDiem,
} from '../../lib/tour-types'

interface TourDetailProps {
  tour: Tour
  tourLocations: TourDiaDiem[]
  attractions: DiaDiem[]
  vehicles: PhuongTien[]
  accommodations: LuuChu[]
  registrations: DangKyTour[]
  users: TaiKhoan[] // We can just cast users list
  onBack: () => void
  onEdit: (tourId: number) => void
}

const fadeInUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.5, ease: 'easeOut' },
} as const

function formatCurrency(value: number): string {
  return value.toLocaleString('vi-VN') + ' ₫'
}

function formatDate(date?: string): string {
  if (!date) return '--'
  return new Date(date).toLocaleDateString('vi-VN')
}

const tourStatusConfig: Record<
  NonNullable<Tour['trang_thai']>,
  { label: string; color: string; border: string; bg: string }
> = {
  DANG_MO: { label: 'Đang mở', color: 'text-emerald-600', border: 'border-emerald-200', bg: 'bg-emerald-50' },
  DA_DONG: { label: 'Đã đóng', color: 'text-amber-600', border: 'border-amber-200', bg: 'bg-amber-50' },
  DA_HOAN_THANH: { label: 'Đã hoàn thành', color: 'text-blue-600', border: 'border-blue-200', bg: 'bg-blue-50' },
  DA_HUY: { label: 'Đã hủy', color: 'text-red-600', border: 'border-red-200', bg: 'bg-red-50' },
}

const registrationStatusConfig: Record<
  NonNullable<DangKyTour['trang_thai_tour']>,
  { label: string; color: string; border: string; bg: string; icon: React.ReactNode }
> = {
  CHO_XAC_NHAN: { label: 'Chờ xác nhận', color: 'text-amber-600', border: 'border-amber-200', bg: 'bg-amber-50', icon: <AlertCircle className="w-3 h-3" /> },
  DA_XAC_NHAN: { label: 'Đã xác nhận', color: 'text-blue-600', border: 'border-blue-200', bg: 'bg-blue-50', icon: <CheckCircle className="w-3 h-3" /> },
  DA_HUY: { label: 'Đã hủy', color: 'text-red-650', border: 'border-red-200', bg: 'bg-red-50', icon: <XCircle className="w-3 h-3" /> },
  DA_THANH_TOAN: { label: 'Đã thanh toán', color: 'text-emerald-600', border: 'border-emerald-200', bg: 'bg-emerald-50', icon: <CreditCard className="w-3 h-3" /> },
}

export default function TourDetail({
  tour,
  tourLocations,
  attractions,
  vehicles,
  accommodations,
  registrations,
  users,
  onBack,
  onEdit,
}: TourDetailProps) {
  // Lấy các chặng hành trình của tour này
  const itinerary = React.useMemo(() => {
    return tourLocations.filter((l) => l.id_tour === tour.id_tour)
  }, [tourLocations, tour.id_tour])

  // Lấy danh sách đăng ký
  const tourRegistrations = React.useMemo(() => {
    return registrations.filter((r) => r.id_tour === tour.id_tour)
  }, [registrations, tour.id_tour])

  // Tính số chỗ đã đặt từ các đơn đã xác nhận / thanh toán
  const soChoDaDat = React.useMemo(() => {
    return tourRegistrations
      .filter((r) => r.trang_thai_tour === 'DA_THANH_TOAN' || r.trang_thai_tour === 'DA_XAC_NHAN')
      .reduce((sum, r) => sum + (r.so_nguoi_lon || 0) + (r.so_tre_nho || 0), 0)
  }, [tourRegistrations])

  const totalSpots = tour.so_nguoi_toi_da || 0
  const spotsRemaining = Math.max(0, totalSpots - soChoDaDat)
  const bookingPercent = totalSpots > 0 ? Math.round((soChoDaDat / totalSpots) * 100) : 0

  const statusCfg = tourStatusConfig[tour.trang_thai || 'DANG_MO']

  function getUserName(id_tai_khoan: number): string {
    const user = users.find((u) => u.id_tai_khoan === id_tai_khoan)
    return user ? user.ho_ten : `Khách #${id_tai_khoan}`
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* Back button & Edit button */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
        className="px-6 pt-6 flex items-center justify-between"
      >
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors group cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-medium">Quay lại</span>
        </button>

        <button
          onClick={() => onEdit(tour.id_tour)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-600 hover:bg-amber-100 hover:border-amber-300 text-sm font-semibold transition-colors cursor-pointer"
        >
          <Pencil className="w-4 h-4" />
          Chỉnh sửa Tour
        </button>
      </motion.div>

      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="px-6 pt-6 pb-8"
      >
        <div className="max-w-none">
          <div className="flex items-start gap-5">
            <div className="text-6xl leading-none select-none">
              🏝️
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-3xl md:text-4xl font-bold text-slate-800 leading-tight mb-3">
                {tour.ten_tour}
              </h1>
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-xs font-bold uppercase border ${statusCfg.color} ${statusCfg.border} ${statusCfg.bg}`}
                >
                  {statusCfg.label}
                </span>
                {tour.ten_chu_de && (
                  <span className="text-xs bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded font-medium">
                    Chủ đề: {tour.ten_chu_de}
                  </span>
                )}
                <span className="text-slate-500 text-sm">
                  Mã tour: #{tour.ma_tour} (ID: {tour.id_tour})
                </span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="space-y-6 px-6">
        {/* Info Grid */}
        <motion.div {...fadeInUp}>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              {
                icon: <CreditCard className="w-5 h-5 text-emerald-500" />,
                label: 'Giá tour',
                value: formatCurrency(tour.gia_tour),
                accent: 'text-emerald-600',
              },
              {
                icon: <Calendar className="w-5 h-5 text-blue-500" />,
                label: 'Khởi hành',
                value: formatDate(tour.ngay_khoi_hanh),
                accent: 'text-blue-600',
              },
              {
                icon: <Calendar className="w-5 h-5 text-purple-500" />,
                label: 'Kết thúc',
                value: formatDate(tour.ngay_ket_thuc),
                accent: 'text-purple-600',
              },
              {
                icon: <MapPin className="w-5 h-5 text-amber-500" />,
                label: 'Xuất phát từ',
                value: tour.dia_diem_khoi_hanh || '--',
                accent: 'text-slate-700',
              },
              {
                icon: <Users className="w-5 h-5 text-cyan-500" />,
                label: 'Người tạo',
                value: getUserName(tour.id_tai_khoan),
                accent: 'text-slate-700',
              },
            ].map((item, i) => (
              <div
                key={i}
                className="bg-white rounded-xl border border-slate-200 p-4 hover:border-blue-500/30 hover:shadow-xs transition-all"
              >
                <div className="flex items-center gap-2 mb-2">
                  {item.icon}
                  <span className="text-xs text-slate-500 uppercase tracking-wider font-medium">
                    {item.label}
                  </span>
                </div>
                <p className={`text-base font-bold ${item.accent} truncate`}>
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Booking Progress */}
        <motion.div {...fadeInUp}>
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-500" />
                Tiến độ đặt chỗ
              </h3>
              <span className="text-sm text-slate-500 font-semibold">
                {soChoDaDat}/{totalSpots} chỗ
              </span>
            </div>
            <div className="relative h-4 bg-slate-100 border border-slate-200/40 rounded-full overflow-hidden mb-3">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${bookingPercent}%` }}
                transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
                className={`absolute inset-y-0 left-0 rounded-full ${
                  bookingPercent >= 90
                    ? 'bg-gradient-to-r from-red-500 to-red-400'
                    : bookingPercent >= 60
                      ? 'bg-gradient-to-r from-amber-500 to-amber-400'
                      : 'bg-gradient-to-r from-blue-500 to-emerald-400'
                }`}
              />
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">
                Đã đặt:{' '}
                <span className="text-blue-600 font-semibold">
                  {soChoDaDat} chỗ
                </span>
              </span>
              <span
                className={`font-bold text-lg ${
                  bookingPercent >= 90 ? 'text-red-600' : 'text-emerald-600'
                }`}
              >
                {bookingPercent}%
              </span>
              <span className="text-slate-500">
                Còn trống:{' '}
                <span className="text-emerald-600 font-semibold">
                  {spotsRemaining} chỗ
                </span>
              </span>
            </div>
          </div>
        </motion.div>

        {/* Mô tả */}
        <motion.div {...fadeInUp}>
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
            <h2 className="text-lg font-bold text-slate-800 mb-4 border-b border-slate-100 pb-2">
              📝 Mô tả chi tiết Tour
            </h2>
            <p className="text-slate-600 leading-relaxed whitespace-pre-line text-sm">
              {tour.mo_ta || 'Không có mô tả chi tiết cho tour này.'}
            </p>
          </div>
        </motion.div>

        {/* Itinerary Timeline (tour_dia_diem joins) */}
        <motion.div {...fadeInUp}>
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
            <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2 border-b border-slate-100 pb-3">
              <MapPin className="w-5 h-5 text-emerald-500" />
              Lịch trình chặng tuyến đi ({itinerary.length} chặng)
            </h2>

            {itinerary.length === 0 ? (
              <p className="text-slate-500 text-sm italic">
                Tour này chưa được lập lịch trình chi tiết.
              </p>
            ) : (
              <div className="relative border-l-2 border-slate-200 pl-6 ml-4 space-y-8">
                {itinerary.map((stage, idx) => {
                  const att = attractions.find((a) => a.id_dia_diem === stage.id_dia_diem)
                  const veh = vehicles.find((v) => v.id_phuong_tien === stage.id_phuong_tien)
                  const acc = accommodations.find((ac) => ac.id_luu_chu === stage.id_luu_chu)

                  return (
                    <div key={stage.id_tour_dia_diem} className="relative">
                      {/* Timeline dot */}
                      <span className="absolute -left-10 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-blue-50 border-2 border-blue-500 text-xs font-mono font-bold text-blue-600">
                        {idx + 1}
                      </span>

                      <div className="bg-slate-50 rounded-xl border border-slate-200 p-5 space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200/50 pb-2.5">
                          <h4 className="text-base font-bold text-slate-850 text-blue-600">
                            {att?.ten_dia_diem || `Địa điểm #${stage.id_dia_diem}`}
                          </h4>
                          <span className="text-xs text-slate-400 font-mono">
                            Mã địa điểm: #{att?.ma_dia_diem}
                          </span>
                        </div>

                        {att?.dia_chi && (
                          <div className="text-xs text-slate-500 flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            <span>Địa chỉ: {att.dia_chi}</span>
                          </div>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                          {/* Phương tiện chặng */}
                          <div className="flex items-start gap-3 bg-white p-3 rounded-lg border border-slate-200">
                            <Bus className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
                            <div>
                              <span className="font-bold text-slate-500 block mb-1">Phương tiện di chuyển</span>
                              <p className="text-slate-800 font-semibold">{veh?.ten_phuong_tien || 'Chưa cập nhật'}</p>
                              {veh?.lien_lac_sdt && <p className="text-[10px] text-slate-400 mt-0.5 font-mono">SĐT liên hệ: {veh.lien_lac_sdt}</p>}
                            </div>
                          </div>

                          {/* Cơ sở lưu trú chặng */}
                          <div className="flex items-start gap-3 bg-white p-3 rounded-lg border border-slate-200">
                            <Hotel className="w-5 h-5 text-purple-500 mt-0.5 shrink-0" />
                            <div>
                              <span className="font-bold text-slate-500 block mb-1">Nơi lưu trú & nghỉ ngơi</span>
                              <p className="text-slate-800 font-semibold">{acc?.ten_luu_chu || 'Chưa cập nhật'}</p>
                              {acc?.lien_lac_sdt && <p className="text-[10px] text-slate-400 mt-0.5 font-mono">SĐT liên hệ: {acc.lien_lac_sdt}</p>}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </motion.div>

        {/* Danh sách khách đã đăng ký */}
        <motion.div {...fadeInUp}>
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-xs">
            <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2 border-b border-slate-100 pb-3">
              <Users className="w-5 h-5 text-blue-500" />
              Danh sách khách đã đặt chỗ
              <span className="text-sm font-normal text-slate-450 ml-2">
                ({tourRegistrations.length} lượt đăng ký)
              </span>
            </h2>

            {tourRegistrations.length === 0 ? (
              <p className="text-slate-500 text-sm italic">
                Chưa có khách hàng nào đặt chỗ cho tour này.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-[800px]">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider bg-slate-50/70">
                      <th className="text-left py-3 px-4 w-12">#</th>
                      <th className="text-left py-3 px-4">Tên khách</th>
                      <th className="text-left py-3 px-4">Ngày đăng ký</th>
                      <th className="text-center py-3 px-4 w-28">Số người lớn</th>
                      <th className="text-center py-3 px-4 w-28">Số trẻ nhỏ</th>
                      <th className="text-right py-3 px-4 w-36">Tổng cộng tiền</th>
                      <th className="text-center py-3 px-4 w-36">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tourRegistrations.map((reg, idx) => {
                      const regStatus = registrationStatusConfig[reg.trang_thai_tour || 'CHO_XAC_NHAN']
                      const totalGuestCount = (reg.so_nguoi_lon || 0) + (reg.so_tre_nho || 0)
                      const computedTotal = totalGuestCount * tour.gia_tour

                      return (
                        <tr
                          key={reg.id_dang_ky_tour}
                          className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors"
                        >
                          <td className="py-3.5 px-4 text-slate-400 font-mono text-xs">
                            {idx + 1}
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-slate-800">
                            {getUserName(reg.id_tai_khoan)}
                            {(reg.sdt_lien_he || reg.mail_lien_he) && (
                              <p className="text-[10px] text-slate-400 font-normal font-mono mt-0.5">
                                {reg.sdt_lien_he} {reg.mail_lien_he && `| ${reg.mail_lien_he}`}
                              </p>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-slate-600">
                            {formatDate(reg.thoi_gian_dang_ky)}
                          </td>
                          <td className="py-3.5 px-4 text-center font-semibold text-slate-700">
                            {reg.so_nguoi_lon || 0}
                          </td>
                          <td className="py-3.5 px-4 text-center font-semibold text-slate-700">
                            {reg.so_tre_nho || 0}
                          </td>
                          <td className="py-3.5 px-4 text-right text-emerald-600 font-bold">
                            {formatCurrency(computedTotal)}
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${regStatus.color} ${regStatus.border} ${regStatus.bg}`}
                            >
                              {regStatus.icon}
                              {regStatus.label}
                            </span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>

                {/* Summary */}
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-200">
                  <span className="text-sm text-slate-650 text-slate-500">
                    Tổng vé đã bán:{' '}
                    <span className="text-blue-600 font-bold text-base">
                      {tourRegistrations.reduce(
                        (sum, r) => sum + (r.so_nguoi_lon || 0) + (r.so_tre_nho || 0),
                        0
                      )}
                    </span>
                  </span>
                  <span className="text-sm text-slate-650 text-slate-500">
                    Tổng doanh thu nhận về:{' '}
                    <span className="text-emerald-650 text-emerald-600 font-bold text-lg">
                      {formatCurrency(
                        tourRegistrations.reduce(
                          (sum, r) => sum + ((r.so_nguoi_lon || 0) + (r.so_tre_nho || 0)) * tour.gia_tour,
                          0
                        )
                      )}
                    </span>
                  </span>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
