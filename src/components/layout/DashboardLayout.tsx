import React from 'react'
import { motion } from 'framer-motion'
import { Bell, Search } from 'lucide-react'
import type { ScreenType, TaiKhoan } from '../../lib/tour-types'
import Sidebar from './Sidebar'

interface DashboardLayoutProps {
  children: React.ReactNode
  currentScreen: ScreenType
  onNavigate: (screen: ScreenType) => void
  isLoggedIn: boolean
  onLogout: () => void
  sidebarCollapsed: boolean
  onToggleSidebar: () => void
  currentUser?: TaiKhoan
}

const screenTitles: Record<ScreenType, string> = {
  login: 'Đăng nhập',
  accounts: 'Quản lý Tài khoản',
  'tour-list': 'Danh sách Tour Du lịch',
  'tour-detail': 'Chi tiết Tour Du lịch',
  'tour-form': 'Biểu mẫu Tour',
  attractions: 'Quản lý Địa điểm Tham quan',
  transport: 'Quản lý Phương tiện Di chuyển',
  accommodation: 'Quản lý Cơ sở Lưu trú',
  registration: 'Đăng ký tham gia Tour',
  statistics: 'Thống kê & Báo cáo Doanh thu',
}

export default function DashboardLayout({
  children,
  currentScreen,
  onNavigate,
  isLoggedIn,
  onLogout,
  sidebarCollapsed,
  onToggleSidebar,
  currentUser,
}: DashboardLayoutProps) {
  if (!isLoggedIn) {
    return <>{children}</>
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex">
      {/* Sidebar navigation */}
      <Sidebar
        currentScreen={currentScreen}
        onNavigate={onNavigate}
        isLoggedIn={isLoggedIn}
        onLogout={onLogout}
        collapsed={sidebarCollapsed}
        onToggleCollapse={onToggleSidebar}
      />

      {/* Main content wrapper */}
      <div
        className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${
          sidebarCollapsed ? 'ml-[72px]' : 'ml-[260px]'
        }`}
      >
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 h-16 border-b border-slate-200/80 bg-white/80 backdrop-blur-md flex items-center justify-between px-6 lg:px-8">
          {/* Left: Breadcrumbs / Title */}
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
              <span>Hệ thống</span>
              <span>/</span>
              <span className="text-slate-500">{screenTitles[currentScreen]}</span>
            </div>
            <h1 className="text-base font-bold text-slate-800 mt-0.5">
              {screenTitles[currentScreen]}
            </h1>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-4">
            {/* Global Search Mock */}
            <div className="relative hidden md:block w-64">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Search size={16} />
              </span>
              <input
                type="text"
                placeholder="Tìm kiếm nhanh..."
                className="w-full bg-slate-100 border border-slate-200 rounded-lg pl-9 pr-4 py-1.5 text-xs text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 transition-all"
              />
            </div>

            {/* Notification Icon */}
            <button className="relative w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-700 hover:bg-slate-50 transition-colors shadow-xs">
              <Bell size={18} />
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-blue-500 border border-white" />
            </button>

            {/* User Profile */}
            <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-sm font-bold text-white shadow-md shadow-blue-500/10">
                {currentUser?.anh_the || currentUser?.ho_ten.charAt(0) || 'A'}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-semibold text-slate-800 leading-none">
                  {currentUser?.ho_ten || 'Quản trị viên'}
                </p>
                <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                  {currentUser?.email || 'admin@tour.vn'}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 p-6 lg:p-8">
          <motion.div
            key={currentScreen}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' as const }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  )
}
