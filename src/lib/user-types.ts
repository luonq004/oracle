export type NguoiDung = {
  nguoiDungId: number
  tenDangNhap: string
  hoTen: string
  email: string
  soDienThoai: string
  vaiTro: string
  trangThai: string
  ngayTao: string
}

export type ApiResponse = {
  content: Array<NguoiDung>
}
