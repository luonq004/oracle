// ============================================================
// Types cho hệ thống quản lý Tour Du lịch (Theo Schema SQL)
// ============================================================

export interface DDTinh {
  id_dd_tinh: number
  ma_tinh: number
  ten_tinh: string
  ngay_tao?: string
  nguoi_tao?: number
  ngay_sua?: string
  nguoi_sua?: number
}

export interface DDXa {
  id_dd_xa: number
  ma_xa: number
  id_dd_tinh: number
  ten_xa: string
  ngay_tao?: string
  nguoi_tao?: number
  ngay_sua?: string
  nguoi_sua?: number
}

export interface TaiKhoan {
  id_tai_khoan: number
  ma_tai_khoan: number
  ten_tai_khoan: string
  mat_khau: string
  vai_tro: 'ADMIN' | 'NHAN_VIEN' | 'KHACH_HANG'
  ho_ten: string
  ngay_sinh?: string
  anh_the?: string // CLOB
  gioi_tinh?: 'NAM' | 'NU' | 'KHAC'
  sdt?: string
  email?: string
  ngay_tao?: string
  nguoi_tao?: number
  ngay_sua?: string
  nguoi_sua?: number
}

export interface Anh {
  id_anh: number
  id_lien_ket: number
  ten_anh: number
  url_anh: string
  ngay_tao?: string
  nguoi_tao?: number
  ngay_sua?: string
  nguoi_sua?: number
}

export interface LuuChu {
  id_luu_chu: number
  ten_luu_chu: string
  lien_lac_sdt?: string
  trang_thai?: 'HOAT_DONG' | 'NGUNG_HOAT_DONG'
  ngay_tao?: string
  nguoi_tao?: number
  ngay_sua?: string
  nguoi_sua?: number
}

export interface PhuongTien {
  id_phuong_tien: number
  ten_phuong_tien: string
  lien_lac_sdt?: string
  trang_thai?: 'HOAT_DONG' | 'BAO_TRI' | 'NGUNG_HOAT_DONG'
  ngay_tao?: string
  nguoi_tao?: number
  ngay_sua?: string
  nguoi_sua?: number
}

export interface Tour {
  id_tour: number
  ma_tour: number
  id_tai_khoan: number // Người tạo/hướng dẫn viên
  ten_tour: string
  ngay_khoi_hanh?: string
  ngay_ket_thuc?: string
  so_nguoi_toi_da?: number
  gia_tour: number
  dia_diem_khoi_hanh?: string
  trang_thai?: 'DANG_MO' | 'DA_DONG' | 'DA_HOAN_THANH' | 'DA_HUY'
  ten_chu_de?: string
  mo_ta?: string
  ngay_tao?: string
  nguoi_tao?: number
  ngay_sua?: string
  nguoi_sua?: number
}

export interface DangKyTour {
  id_dang_ky_tour: number
  id_tour: number
  id_tai_khoan: number // Khách hàng đăng ký
  sdt_lien_he?: string
  mail_lien_he?: string
  thoi_gian_dang_ky?: string
  so_nguoi_lon?: number
  so_tre_nho?: number
  trang_thai_tour?: 'CHO_XAC_NHAN' | 'DA_XAC_NHAN' | 'DA_HUY' | 'DA_THANH_TOAN'
  ngay_tao?: string
  nguoi_tao?: number
  ngay_sua?: string
  nguoi_sua?: number
}

export interface DiaDiem {
  id_dia_diem: number
  ma_dia_diem: number
  id_dd_xa: number
  ten_dia_diem: string
  dia_chi?: string
  ngay_tao?: string
  nguoi_tao?: number
  ngay_sua?: string
  nguoi_sua?: number
}

export interface TourDiaDiem {
  id_tour_dia_diem: number
  id_tour: number
  id_dia_diem: number
  id_phuong_tien: number
  id_luu_chu: number
  ngay_tao?: string
  nguoi_tao?: number
  ngay_sua?: string
  nguoi_sua?: number
}

export type ScreenType =
  | 'login'
  | 'accounts'
  | 'tour-list'
  | 'tour-detail'
  | 'tour-form'
  | 'attractions'
  | 'transport'
  | 'accommodation'
  | 'registration'
  | 'statistics'
