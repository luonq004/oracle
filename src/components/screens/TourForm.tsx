import React from 'react'
import { motion } from 'framer-motion'
import { Save, MapPin, CalendarDays, AlertCircle, Plus, Trash2, ChevronDown } from 'lucide-react'
import type { Tour, DiaDiem, PhuongTien, LuuChu, TourDiaDiem } from '../../lib/tour-types'

interface TourFormProps {
  tour?: Tour
  tourLocations: TourDiaDiem[]
  attractions: DiaDiem[]
  vehicles: PhuongTien[]
  accommodations: LuuChu[]
  onSave: (
    tour: Omit<Tour, 'id_tour' | 'ngay_tao'>,
    itinerary: Omit<TourDiaDiem, 'id_tour_dia_diem' | 'id_tour'>[]
  ) => void
  onCancel: () => void
}

const STATUS_OPTIONS: { value: NonNullable<Tour['trang_thai']>; label: string }[] = [
  { value: 'DANG_MO', label: 'Đang mở' },
  { value: 'DA_DONG', label: 'Đã đóng' },
  { value: 'DA_HOAN_THANH', label: 'Đã hoàn thành' },
  { value: 'DA_HUY', label: 'Đã hủy' },
]

const containerVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: 'easeOut' as const, staggerChildren: 0.06 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' as const } },
}

export default function TourForm({
  tour,
  tourLocations,
  attractions,
  vehicles,
  accommodations,
  onSave,
  onCancel,
}: TourFormProps) {
  const isEditing = !!tour

  // --- Tour fields state ---
  const [maTour, setMaTour] = React.useState(tour ? String(tour.ma_tour) : '')
  const [tenTour, setTenTour] = React.useState(tour?.ten_tour ?? '')
  const [moTa, setMoTa] = React.useState(tour?.mo_ta ?? '')
  const [giaTour, setGiaTour] = React.useState(tour ? String(tour.gia_tour) : '')
  const [ngayKhoiHanh, setNgayKhoiHanh] = React.useState(tour?.ngay_khoi_hanh ?? '')
  const [ngayKetThuc, setNgayKetThuc] = React.useState(tour?.ngay_ket_thuc ?? '')
  const [soNguoiToiDa, setSoNguoiToiDa] = React.useState(tour ? String(tour.so_nguoi_toi_da) : '')
  const [diaDiemKhoiHanh, setDiaDiemKhoiHanh] = React.useState(tour?.dia_diem_khoi_hanh ?? '')
  const [trangThai, setTrangThai] = React.useState<NonNullable<Tour['trang_thai']>>(tour?.trang_thai ?? 'DANG_MO')
  const [tenChuDe, setTenChuDe] = React.useState(tour?.ten_chu_de ?? '')

  // --- Itinerary chặng (TourDiaDiem list) state ---
  const initialItinerary = React.useMemo(() => {
    if (!tour) return []
    return tourLocations
      .filter((loc) => loc.id_tour === tour.id_tour)
      .map((loc) => ({
        id_dia_diem: loc.id_dia_diem,
        id_phuong_tien: loc.id_phuong_tien,
        id_luu_chu: loc.id_luu_chu,
      }))
  }, [tour, tourLocations])

  const [itinerary, setItinerary] = React.useState<Omit<TourDiaDiem, 'id_tour_dia_diem' | 'id_tour'>[]>(initialItinerary)

  const [errors, setErrors] = React.useState<Record<string, boolean>>({})
  const [submitted, setSubmitted] = React.useState(false)

  const addStage = () => {
    setItinerary((prev) => [
      ...prev,
      {
        id_dia_diem: attractions[0]?.id_dia_diem || 0,
        id_phuong_tien: vehicles[0]?.id_phuong_tien || 0,
        id_luu_chu: accommodations[0]?.id_luu_chu || 0,
      },
    ])
  }

  const removeStage = (index: number) => {
    setItinerary((prev) => prev.filter((_, i) => i !== index))
  }

  const updateStage = (index: number, field: keyof Omit<TourDiaDiem, 'id_tour_dia_diem' | 'id_tour'>, value: number) => {
    setItinerary((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    )
  }

  const validate = (): boolean => {
    const errs: Record<string, boolean> = {}
    if (!maTour || Number(maTour) <= 0) errs.maTour = true
    if (!tenTour.trim()) errs.tenTour = true
    if (!giaTour || Number(giaTour) <= 0) errs.giaTour = true
    if (!ngayKhoiHanh) errs.ngayKhoiHanh = true
    if (!ngayKetThuc) errs.ngayKetThuc = true
    if (ngayKhoiHanh && ngayKetThuc && new Date(ngayKetThuc) <= new Date(ngayKhoiHanh))
      errs.ngayKetThuc = true
    if (!soNguoiToiDa || Number(soNguoiToiDa) <= 0) errs.soNguoiToiDa = true
    if (!diaDiemKhoiHanh.trim()) errs.diaDiemKhoiHanh = true
    if (itinerary.length === 0) errs.itinerary = true
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    if (!validate()) return

    onSave(
      {
        ma_tour: Number(maTour),
        id_tai_khoan: tour?.id_tai_khoan || 1,
        ten_tour: tenTour.trim(),
        mo_ta: moTa.trim(),
        gia_tour: Number(giaTour),
        ngay_khoi_hanh: ngayKhoiHanh,
        ngay_ket_thuc: ngayKetThuc,
        so_nguoi_toi_da: Number(soNguoiToiDa),
        dia_diem_khoi_hanh: diaDiemKhoiHanh.trim(),
        trang_thai: trangThai,
        ten_chu_de: tenChuDe.trim() || undefined,
      },
      itinerary
    )
  }

  const inputBase =
    'w-full rounded-lg border bg-slate-50 px-4 py-2.5 text-slate-900 placeholder:text-slate-400 outline-none transition-colors duration-200 focus:ring-2 focus:ring-blue-500/10 focus:bg-white'
  const borderNormal = 'border-slate-200 hover:border-slate-300 focus:border-blue-500'
  const borderError = 'border-red-500/70 focus:border-red-500'

  const fieldBorder = (key: string) => (submitted && errors[key] ? borderError : borderNormal)

  const labelClass = 'mb-1.5 block text-sm font-medium text-slate-700'

  return (
    <motion.div
      className="space-y-6"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-800">
          {isEditing ? 'Cập nhật Tour' : 'Thêm Tour mới'}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {isEditing
            ? 'Chỉnh sửa thông tin tour du lịch hiện tại theo thiết kế'
            : 'Điền đầy đủ thông tin để tạo tour du lịch mới khớp với các bảng thiết kế'}
        </p>
      </motion.div>

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <motion.div
          variants={itemVariants}
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-6"
        >
          <h2 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-3 flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-blue-500" />
            Thông tin Tour cơ bản
          </h2>

          <div className="grid grid-cols-1 gap-x-8 gap-y-6 lg:grid-cols-2">
            {/* Mã tour */}
            <motion.div variants={itemVariants}>
              <label htmlFor="maTour" className={labelClass}>
                Mã số Tour (NUMBER) <span className="text-red-400">*</span>
              </label>
              <input
                id="maTour"
                type="number"
                placeholder="VD: 202605"
                value={maTour}
                onChange={(e) => setMaTour(e.target.value)}
                className={`${inputBase} ${fieldBorder('maTour')}`}
              />
              {submitted && errors.maTour && (
                <p className="mt-1 flex items-center gap-1 text-xs text-red-400">
                  <AlertCircle className="h-3 w-3" /> Vui lòng nhập mã số Tour hợp lệ
                </p>
              )}
            </motion.div>

            {/* Tên tour */}
            <motion.div variants={itemVariants}>
              <label htmlFor="tenTour" className={labelClass}>
                Tên tour <span className="text-red-400">*</span>
              </label>
              <input
                id="tenTour"
                type="text"
                placeholder="VD: Du lịch Đà Nẵng 3 ngày 2 đêm"
                value={tenTour}
                onChange={(e) => setTenTour(e.target.value)}
                className={`${inputBase} ${fieldBorder('tenTour')}`}
              />
              {submitted && errors.tenTour && (
                <p className="mt-1 flex items-center gap-1 text-xs text-red-400">
                  <AlertCircle className="h-3 w-3" /> Vui lòng nhập tên tour
                </p>
              )}
            </motion.div>

            {/* Giá tour */}
            <motion.div variants={itemVariants}>
              <label htmlFor="giaTour" className={labelClass}>
                Giá tour (VND) <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <input
                  id="giaTour"
                  type="number"
                  placeholder="VD: 5000000"
                  value={giaTour}
                  onChange={(e) => setGiaTour(e.target.value)}
                  className={`${inputBase} pr-12 ${fieldBorder('giaTour')}`}
                />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-slate-500 font-semibold">
                  ₫
                </span>
              </div>
              {submitted && errors.giaTour && (
                <p className="mt-1 flex items-center gap-1 text-xs text-red-400">
                  <AlertCircle className="h-3 w-3" /> Vui lòng nhập giá hợp lệ
                </p>
              )}
            </motion.div>

            {/* Số người tối đa */}
            <motion.div variants={itemVariants}>
              <label htmlFor="soNguoiToiDa" className={labelClass}>
                Số người tối đa <span className="text-red-400">*</span>
              </label>
              <input
                id="soNguoiToiDa"
                type="number"
                placeholder="VD: 30"
                value={soNguoiToiDa}
                onChange={(e) => setSoNguoiToiDa(e.target.value)}
                className={`${inputBase} ${fieldBorder('soNguoiToiDa')}`}
              />
              {submitted && errors.soNguoiToiDa && (
                <p className="mt-1 flex items-center gap-1 text-xs text-red-400">
                  <AlertCircle className="h-3 w-3" /> Vui lòng nhập số người tối đa hợp lệ
                </p>
              )}
            </motion.div>

            {/* Ngày khởi hành */}
            <motion.div variants={itemVariants}>
              <label htmlFor="ngayKhoiHanh" className={labelClass}>
                Ngày khởi hành <span className="text-red-400">*</span>
              </label>
              <input
                id="ngayKhoiHanh"
                type="date"
                value={ngayKhoiHanh}
                onChange={(e) => setNgayKhoiHanh(e.target.value)}
                className={`${inputBase} ${fieldBorder('ngayKhoiHanh')}`}
              />
              {submitted && errors.ngayKhoiHanh && (
                <p className="mt-1 flex items-center gap-1 text-xs text-red-400">
                  <AlertCircle className="h-3 w-3" /> Vui lòng chọn ngày khởi hành
                </p>
              )}
            </motion.div>

            {/* Ngày kết thúc */}
            <motion.div variants={itemVariants}>
              <label htmlFor="ngayKetThuc" className={labelClass}>
                Ngày kết thúc <span className="text-red-400">*</span>
              </label>
              <input
                id="ngayKetThuc"
                type="date"
                value={ngayKetThuc}
                onChange={(e) => setNgayKetThuc(e.target.value)}
                className={`${inputBase} ${fieldBorder('ngayKetThuc')}`}
              />
              {submitted && errors.ngayKetThuc && (
                <p className="mt-1 flex items-center gap-1 text-xs text-red-400">
                  <AlertCircle className="h-3 w-3" /> Ngày kết thúc phải sau ngày khởi hành
                </p>
              )}
            </motion.div>

            {/* Địa điểm khởi hành */}
            <motion.div variants={itemVariants}>
              <label htmlFor="diaDiemKhoiHanh" className={labelClass}>
                Địa điểm xuất phát <span className="text-red-400">*</span>
              </label>
              <input
                id="diaDiemKhoiHanh"
                type="text"
                placeholder="VD: Hà Nội, Đà Nẵng..."
                value={diaDiemKhoiHanh}
                onChange={(e) => setDiaDiemKhoiHanh(e.target.value)}
                className={`${inputBase} ${fieldBorder('diaDiemKhoiHanh')}`}
              />
              {submitted && errors.diaDiemKhoiHanh && (
                <p className="mt-1 flex items-center gap-1 text-xs text-red-400">
                  <AlertCircle className="h-3 w-3" /> Vui lòng nhập địa điểm khởi hành
                </p>
              )}
            </motion.div>

            {/* Tên chủ đề */}
            <motion.div variants={itemVariants}>
              <label htmlFor="tenChuDe" className={labelClass}>
                Chủ đề hành trình
              </label>
              <input
                id="tenChuDe"
                type="text"
                placeholder="VD: Biển đảo, Văn hóa di sản..."
                value={tenChuDe}
                onChange={(e) => setTenChuDe(e.target.value)}
                className={`${inputBase} ${fieldBorder('tenChuDe')}`}
              />
            </motion.div>

            {/* Trạng thái hoạt động */}
            <motion.div variants={itemVariants}>
              <label htmlFor="trangThai" className={labelClass}>
                Trạng thái đăng ký
              </label>
              <div className="relative">
                <select
                  id="trangThai"
                  value={trangThai}
                  onChange={(e) => setTrangThai(e.target.value as NonNullable<Tour['trang_thai']>)}
                  className={`${inputBase} appearance-none pr-10`}
                >
                  {STATUS_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>
            </motion.div>
          </div>

          {/* Mô tả chi tiết */}
          <motion.div variants={itemVariants}>
            <label htmlFor="moTa" className={labelClass}>
              Mô tả tour du lịch
            </label>
            <textarea
              id="moTa"
              rows={4}
              placeholder="Nhập nội dung mô tả chi tiết tour, các chính sách, chặng đi du lịch..."
              value={moTa}
              onChange={(e) => setMoTa(e.target.value)}
              className={`${inputBase} resize-none`}
            />
          </motion.div>
        </motion.div>

        {/* ───── Itinerary Builder Section (tour_dia_diem) ───── */}
        <motion.div
          variants={itemVariants}
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-5"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-emerald-500" />
              Lịch trình & Tuyến đường chặng (tour_dia_diem)
            </h2>
            <button
              type="button"
              onClick={addStage}
              disabled={attractions.length === 0 || vehicles.length === 0 || accommodations.length === 0}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-600 hover:bg-emerald-100 hover:text-emerald-700 px-3.5 py-2 text-xs font-bold transition-colors"
            >
              <Plus className="w-4 h-4" />
              Thêm chặng đi
            </button>
          </div>

          {submitted && errors.itinerary && (
            <p className="flex items-center gap-1 text-xs text-red-400 font-semibold bg-red-50 border border-red-100 rounded-lg p-3">
              <AlertCircle className="h-4 w-4" /> Vui lòng thêm ít nhất 1 chặng lịch trình cho tour.
            </p>
          )}

          <div className="space-y-4">
            {itinerary.map((stage, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-end gap-3 bg-slate-50/50 p-4 rounded-xl border border-slate-200/60"
              >
                <div className="text-xs font-mono font-bold w-12 text-slate-400 mb-3 text-center shrink-0">
                  Chặng {index + 1}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 flex-1">
                  {/* Địa điểm tham quan */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-bold text-slate-500">Địa điểm ghé thăm</label>
                    <div className="relative">
                      <select
                        value={stage.id_dia_diem}
                        onChange={(e) => updateStage(index, 'id_dia_diem', Number(e.target.value))}
                        className={`${inputBase} appearance-none pr-8 !py-1.5 !px-2.5 text-xs`}
                      >
                        {attractions.map((a) => (
                          <option key={a.id_dia_diem} value={a.id_dia_diem}>
                            {a.ten_dia_diem}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-450" />
                    </div>
                  </div>

                  {/* Phương tiện chặng */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-bold text-slate-500">Phương tiện chặng này</label>
                    <div className="relative">
                      <select
                        value={stage.id_phuong_tien}
                        onChange={(e) => updateStage(index, 'id_phuong_tien', Number(e.target.value))}
                        className={`${inputBase} appearance-none pr-8 !py-1.5 !px-2.5 text-xs`}
                      >
                        {vehicles.map((v) => (
                          <option key={v.id_phuong_tien} value={v.id_phuong_tien}>
                            {v.ten_phuong_tien}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-455" />
                    </div>
                  </div>

                  {/* Nơi lưu trú chặng */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-bold text-slate-500">Nơi nghỉ chặng này</label>
                    <div className="relative">
                      <select
                        value={stage.id_luu_chu}
                        onChange={(e) => updateStage(index, 'id_luu_chu', Number(e.target.value))}
                        className={`${inputBase} appearance-none pr-8 !py-1.5 !px-2.5 text-xs`}
                      >
                        {accommodations.map((a) => (
                          <option key={a.id_luu_chu} value={a.id_luu_chu}>
                            {a.ten_luu_chu}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-455" />
                    </div>
                  </div>
                </div>

                {/* Nút xóa chặng */}
                <button
                  type="button"
                  onClick={() => removeStage(index)}
                  className="flex items-center justify-center w-8 h-8 rounded-lg bg-red-50 border border-red-150 text-red-600 hover:bg-red-100 hover:text-red-700 transition-colors cursor-pointer mb-0.5"
                  title="Xóa chặng này"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </motion.div>
            ))}

            {itinerary.length === 0 && (
              <div className="text-center py-6 text-slate-450 border border-dashed border-slate-200 rounded-xl bg-slate-50/20">
                <MapPin className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                <p className="text-xs">Chưa có chặng hành trình nào.</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Nhấn "Thêm chặng đi" để lập chặng đi cho Tour này.</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Form Actions */}
        <motion.div variants={itemVariants} className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-800 hover:bg-slate-50"
          >
            Hủy bỏ
          </button>
          <button
            type="submit"
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition-colors hover:bg-blue-500"
          >
            <Save className="h-4.5 w-4.5" />
            Lưu Tour du lịch
          </button>
        </motion.div>
      </form>
    </motion.div>
  )
}
