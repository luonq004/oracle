import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { UserPlus, Search, Pencil, Trash2, Shield, Users, X, Check, ChevronDown } from 'lucide-react'
import type { TaiKhoan } from '../../lib/tour-types'

interface AccountManagementProps {
  users: TaiKhoan[]
  onAddUser: (user: Omit<TaiKhoan, 'id_tai_khoan' | 'ngay_tao'>) => void
  onDeleteUser: (id: number) => void
  onUpdateUser: (user: TaiKhoan) => void
}

type VaiTro = 'ADMIN' | 'NHAN_VIEN' | 'KHACH_HANG'
type GioiTinh = 'NAM' | 'NU' | 'KHAC'

interface UserFormData {
  ma_tai_khoan: string
  ten_tai_khoan: string
  mat_khau: string
  ho_ten: string
  vai_tro: VaiTro
  email: string
  sdt: string
  gioi_tinh: GioiTinh
  ngay_sinh: string
  anh_the: string
}

const emptyForm: UserFormData = {
  ma_tai_khoan: '',
  ten_tai_khoan: '',
  mat_khau: '',
  ho_ten: '',
  vai_tro: 'KHACH_HANG',
  email: '',
  sdt: '',
  gioi_tinh: 'NAM',
  ngay_sinh: '',
  anh_the: '🧑',
}

const roleBadge: Record<VaiTro, { label: string; cls: string }> = {
  ADMIN: {
    label: 'Admin',
    cls: 'border-purple-200 bg-purple-50 text-purple-700',
  },
  NHAN_VIEN: {
    label: 'Nhân viên',
    cls: 'border-blue-200 bg-blue-50 text-blue-700',
  },
  KHACH_HANG: {
    label: 'Khách hàng',
    cls: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
}

const genderBadge: Record<GioiTinh, { label: string; cls: string }> = {
  NAM: {
    label: 'Nam',
    cls: 'border-slate-200 bg-slate-50 text-slate-700',
  },
  NU: {
    label: 'Nữ',
    cls: 'border-pink-200 bg-pink-50 text-pink-700',
  },
  KHAC: {
    label: 'Khác',
    cls: 'border-slate-200 bg-slate-50 text-slate-700',
  },
}

const roleOptions: { value: VaiTro; label: string }[] = [
  { value: 'ADMIN', label: 'Admin' },
  { value: 'NHAN_VIEN', label: 'Nhân viên' },
  { value: 'KHACH_HANG', label: 'Khách hàng' },
]

const genderOptions: { value: GioiTinh; label: string }[] = [
  { value: 'NAM', label: 'Nam' },
  { value: 'NU', label: 'Nữ' },
  { value: 'KHAC', label: 'Khác' },
]

const inputCls =
  'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 placeholder-slate-400 outline-none transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 shadow-xs'

const selectCls =
  'w-full appearance-none rounded-lg border border-slate-200 bg-white px-3 py-2 pr-8 text-sm text-slate-800 outline-none transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 shadow-xs'

// ─── Inline Add / Edit Form ────────────────────────────────────────
function UserForm({
  initial,
  onSubmit,
  onCancel,
  submitLabel,
}: {
  initial: UserFormData
  onSubmit: (data: UserFormData) => void
  onCancel: () => void
  submitLabel: string
}) {
  const [form, setForm] = React.useState<UserFormData>(initial)

  const set = <K extends keyof UserFormData>(key: K, value: UserFormData[K]) =>
    setForm((p) => ({ ...p, [key]: value }))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(form)
  }

  return (
    <motion.form
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.3 }}
      onSubmit={handleSubmit}
      className="overflow-hidden border-b border-slate-200 bg-slate-50/50 p-6 shadow-inner"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Mã tài khoản */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-slate-600">Mã tài khoản (Number)</label>
          <input
            type="number"
            value={form.ma_tai_khoan}
            onChange={(e) => set('ma_tai_khoan', e.target.value)}
            placeholder="Ví dụ: 1004"
            className={inputCls}
            required
          />
        </div>

        {/* Tên đăng nhập */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-slate-600">Tên tài khoản (username)</label>
          <input
            type="text"
            value={form.ten_tai_khoan}
            onChange={(e) => set('ten_tai_khoan', e.target.value)}
            placeholder="Nhập tên đăng nhập..."
            className={inputCls}
            required
          />
        </div>

        {/* Mật khẩu */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-slate-600">Mật khẩu</label>
          <input
            type="password"
            value={form.mat_khau}
            onChange={(e) => set('mat_khau', e.target.value)}
            placeholder="••••••••"
            className={inputCls}
            required
          />
        </div>

        {/* Họ tên */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-slate-600">Họ và tên</label>
          <input
            type="text"
            value={form.ho_ten}
            onChange={(e) => set('ho_ten', e.target.value)}
            placeholder="Nhập họ và tên..."
            className={inputCls}
            required
          />
        </div>

        {/* Email */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-slate-600">Email</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => set('email', e.target.value)}
            placeholder="example@mail.com"
            className={inputCls}
            required
          />
        </div>

        {/* Số điện thoại */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-slate-600">Số điện thoại</label>
          <input
            type="tel"
            value={form.sdt}
            onChange={(e) => set('sdt', e.target.value)}
            placeholder="Nhập số điện thoại..."
            className={inputCls}
          />
        </div>

        {/* Giới tính */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-slate-600">Giới tính</label>
          <div className="relative">
            <select
              value={form.gioi_tinh}
              onChange={(e) => set('gioi_tinh', e.target.value as GioiTinh)}
              className={selectCls}
            >
              {genderOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          </div>
        </div>

        {/* Ngày sinh */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-slate-600">Ngày sinh</label>
          <input
            type="date"
            value={form.ngay_sinh}
            onChange={(e) => set('ngay_sinh', e.target.value)}
            className={inputCls}
          />
        </div>

        {/* Vai trò */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-slate-600">Vai trò</label>
          <div className="relative">
            <select
              value={form.vai_tro}
              onChange={(e) => set('vai_tro', e.target.value as VaiTro)}
              className={selectCls}
            >
              {roleOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          </div>
        </div>

        {/* Ảnh đại diện/Ảnh thẻ */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-slate-600">Emoji ảnh đại diện (CLOB)</label>
          <input
            type="text"
            value={form.anh_the}
            onChange={(e) => set('anh_the', e.target.value)}
            placeholder="🧑"
            className={inputCls}
          />
        </div>
      </div>

      {/* Actions */}
      <div className="mt-4 flex items-center gap-3">
        <button
          type="submit"
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition-colors hover:bg-blue-500"
        >
          <Check className="h-4 w-4" />
          {submitLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:border-slate-300 hover:text-slate-800 hover:bg-slate-50"
        >
          <X className="h-4 w-4" />
          Huỷ
        </button>
      </div>
    </motion.form>
  )
}

// ─── Main Component ────────────────────────────────────────────────
export default function AccountManagement({
  users,
  onAddUser,
  onDeleteUser,
  onUpdateUser,
}: AccountManagementProps) {
  const [search, setSearch] = React.useState('')
  const [showAddForm, setShowAddForm] = React.useState(false)
  const [editingId, setEditingId] = React.useState<number | null>(null)

  // ── Derived ────────────────────────────────────────────────
  const filtered = React.useMemo(() => {
    const q = search.toLowerCase().trim()
    if (!q) return users
    return users.filter(
      (u) =>
        u.ho_ten.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.ten_tai_khoan.toLowerCase().includes(q)
    )
  }, [search, users])

  // ── Handlers ───────────────────────────────────────────────
  const handleAdd = (data: UserFormData) => {
    onAddUser({
      ma_tai_khoan: Number(data.ma_tai_khoan),
      ten_tai_khoan: data.ten_tai_khoan.trim(),
      mat_khau: data.mat_khau,
      ho_ten: data.ho_ten.trim(),
      vai_tro: data.vai_tro,
      email: data.email.trim(),
      sdt: data.sdt.trim(),
      gioi_tinh: data.gioi_tinh,
      ngay_sinh: data.ngay_sinh,
      anh_the: data.anh_the.trim(),
    })
    setShowAddForm(false)
  }

  const handleDelete = (id: number, name: string) => {
    if (window.confirm(`Bạn có chắc muốn xoá tài khoản "${name}"?`)) {
      onDeleteUser(id)
    }
  }

  const handleUpdate = (user: TaiKhoan, data: UserFormData) => {
    onUpdateUser({
      ...user,
      ma_tai_khoan: Number(data.ma_tai_khoan),
      ten_tai_khoan: data.ten_tai_khoan.trim(),
      mat_khau: data.mat_khau,
      ho_ten: data.ho_ten.trim(),
      vai_tro: data.vai_tro,
      email: data.email.trim(),
      sdt: data.sdt.trim(),
      gioi_tinh: data.gioi_tinh,
      ngay_sinh: data.ngay_sinh,
      anh_the: data.anh_the.trim(),
    })
    setEditingId(null)
  }

  // ── Stats ──────────────────────────────────────────────────
  const stats = React.useMemo(() => {
    const admins = users.filter((u) => u.vai_tro === 'ADMIN').length
    const employees = users.filter((u) => u.vai_tro === 'NHAN_VIEN').length
    return { total: users.length, admins, employees }
  }, [users])

  // ── Render ─────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-6"
      >
        <h1 className="text-3xl font-bold tracking-tight text-slate-800">
          Quản lý Tài khoản
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Quản lý người dùng, phân quyền và thông tin tài khoản thiết kế
        </p>
      </motion.div>

      {/* Stat cards */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="grid gap-4 sm:grid-cols-3"
      >
        {[
          {
            label: 'Tổng tài khoản',
            value: stats.total,
            icon: Users,
            accent: 'text-blue-600',
            bg: 'bg-blue-50',
          },
          {
            label: 'Quản trị viên',
            value: stats.admins,
            icon: Shield,
            accent: 'text-purple-600',
            bg: 'bg-purple-50',
          },
          {
            label: 'Nhân viên hệ thống',
            value: stats.employees,
            icon: Users,
            accent: 'text-emerald-600',
            bg: 'bg-emerald-50',
          },
        ].map((s) => (
          <div
            key={s.label}
            className="flex items-center gap-4 rounded-xl border border-slate-200/80 bg-white p-4 shadow-xs"
          >
            <div className={`rounded-lg ${s.bg} p-2.5`}>
              <s.icon className={`h-5 w-5 ${s.accent}`} />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{s.value}</p>
              <p className="text-xs text-slate-500">{s.label}</p>
            </div>
          </div>
        ))}
      </motion.div>

      {/* Toolbar: search + add button */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        {/* Search */}
        <div className="relative max-w-sm flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Tìm theo tên, email, tài khoản…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 shadow-xs"
          />
        </div>

        <button
          type="button"
          onClick={() => {
            setShowAddForm((v) => !v)
            setEditingId(null)
          }}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/20 transition-colors hover:bg-blue-500"
        >
          <UserPlus className="h-4 w-4" />
          Thêm tài khoản
        </button>
      </motion.div>

      {/* Add form */}
      <AnimatePresence>
        {showAddForm && (
          <div className="mb-4">
            <UserForm
              initial={emptyForm}
              onSubmit={handleAdd}
              onCancel={() => setShowAddForm(false)}
              submitLabel="Thêm"
            />
          </div>
        )}
      </AnimatePresence>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs"
      >
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200/80 text-xs font-semibold uppercase tracking-wider text-slate-500 bg-slate-50/70">
              <th className="px-4 py-3 w-20">ID</th>
              <th className="px-4 py-3 w-32">Mã TK</th>
              <th className="px-4 py-3">Họ tên</th>
              <th className="px-4 py-3">Tài khoản</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Số điện thoại</th>
              <th className="px-4 py-3">Giới tính</th>
              <th className="px-4 py-3">Vai trò</th>
              <th className="px-4 py-3 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence mode="popLayout">
              {filtered.length === 0 && (
                <motion.tr
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <td
                    colSpan={9}
                    className="px-4 py-12 text-center text-slate-400"
                  >
                    Không tìm thấy tài khoản nào.
                  </td>
                </motion.tr>
              )}

              {filtered.map((user, idx) => {
                const role = roleBadge[user.vai_tro] ?? roleBadge.KHACH_HANG
                const gender = genderBadge[user.gioi_tinh as GioiTinh] ?? genderBadge.NAM
                const isEditing = editingId === user.id_tai_khoan

                return (
                  <React.Fragment key={user.id_tai_khoan}>
                    <motion.tr
                      layout
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.25, delay: idx * 0.03 }}
                      className="group border-b border-slate-100 transition-colors hover:bg-slate-50/50"
                    >
                      <td className="px-4 py-3 font-mono text-xs text-slate-400">
                        #{user.id_tai_khoan}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">
                        {user.ma_tai_khoan}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800">
                        <span className="mr-2">{user.anh_the || '🧑'}</span>
                        {user.ho_ten}
                      </td>
                      <td className="px-4 py-3 text-slate-700 font-mono text-xs">
                        {user.ten_tai_khoan}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {user.email || '--'}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {user.sdt || '--'}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded border px-2 py-0.5 text-[10px] font-bold uppercase ${gender.cls}`}
                        >
                          {gender.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded border px-2 py-0.5 text-xs font-bold uppercase ${role.cls}`}
                        >
                          {role.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            title="Chỉnh sửa"
                            onClick={() => {
                              setEditingId(
                                isEditing ? null : user.id_tai_khoan
                              )
                              setShowAddForm(false)
                            }}
                            className={`rounded-lg p-1.5 transition-colors cursor-pointer ${
                              isEditing
                                ? 'bg-blue-50 text-blue-600'
                                : 'text-slate-400 hover:bg-slate-100 hover:text-blue-600'
                            }`}
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            title="Xoá"
                            onClick={() =>
                              handleDelete(user.id_tai_khoan, user.ho_ten)
                            }
                            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>

                    {/* Inline edit form row */}
                    {isEditing && (
                      <tr>
                        <td colSpan={9} className="p-0">
                          <AnimatePresence>
                            <UserForm
                              key={`edit-${user.id_tai_khoan}`}
                              initial={{
                                ma_tai_khoan: String(user.ma_tai_khoan),
                                ten_tai_khoan: user.ten_tai_khoan,
                                mat_khau: user.mat_khau,
                                ho_ten: user.ho_ten,
                                email: user.email || '',
                                sdt: user.sdt || '',
                                vai_tro: user.vai_tro,
                                gioi_tinh: (user.gioi_tinh as GioiTinh) || 'NAM',
                                ngay_sinh: user.ngay_sinh || '',
                                anh_the: user.anh_the || '🧑',
                              }}
                              onSubmit={(data) => handleUpdate(user, data)}
                              onCancel={() => setEditingId(null)}
                              submitLabel="Lưu"
                            />
                          </AnimatePresence>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                )
              })}
            </AnimatePresence>
          </tbody>
        </table>
      </motion.div>

      {/* Footer info */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mt-3 text-right text-xs text-slate-500"
      >
        Hiển thị {filtered.length} / {users.length} tài khoản
      </motion.p>
    </div>
  )
}
