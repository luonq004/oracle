import React from 'react'
import { motion } from 'framer-motion'
import {
  Users,
  Map,
  MapPin,
  Bus,
  Building2,
  Ticket,
  BarChart3,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Compass,
} from 'lucide-react'
import type { ScreenType } from '../../lib/tour-types'

interface SidebarProps {
  currentScreen: ScreenType
  onNavigate: (screen: ScreenType) => void
  isLoggedIn: boolean
  onLogout: () => void
  collapsed: boolean
  onToggleCollapse: () => void
}

const menuItems: { key: ScreenType; label: string; icon: React.ReactNode; group: string }[] = [
  { key: 'tour-list', label: 'Danh sách Tour', icon: <Map size={20} />, group: 'Tour' },
  { key: 'registration', label: 'Đăng ký Tour', icon: <Ticket size={20} />, group: 'Đặt chỗ' },
  { key: 'attractions', label: 'Địa điểm tham quan', icon: <MapPin size={20} />, group: 'Danh mục' },
  { key: 'transport', label: 'Phương tiện', icon: <Bus size={20} />, group: 'Danh mục' },
  { key: 'accommodation', label: 'Cơ sở lưu trú', icon: <Building2 size={20} />, group: 'Danh mục' },
  { key: 'accounts', label: 'Tài khoản', icon: <Users size={20} />, group: 'Hệ thống' },
  { key: 'statistics', label: 'Thống kê & Báo cáo', icon: <BarChart3 size={20} />, group: 'Hệ thống' },
]

export default function Sidebar({
  currentScreen,
  onNavigate,
  isLoggedIn,
  onLogout,
  collapsed,
  onToggleCollapse,
}: SidebarProps) {
  if (!isLoggedIn) return null

  const groups = [...new Set(menuItems.map((item) => item.group))]

  return (
    <motion.aside
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className={`fixed top-0 left-0 h-screen bg-white border-r border-slate-200 flex flex-col z-40 transition-all duration-300 ${
        collapsed ? 'w-[72px]' : 'w-[260px]'
      }`}
    >
      {/* Header / Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-100">
        <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center flex-shrink-0 shadow-md shadow-blue-600/20">
          <Compass size={22} className="text-white" />
        </div>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="overflow-hidden"
          >
            <h1 className="text-sm font-bold text-slate-800 whitespace-nowrap">
              Hệ thống Quản lý Tour
            </h1>
          </motion.div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {groups.map((group) => (
          <div key={group} className="mb-4">
            {!collapsed && (
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-3 mb-2">
                {group}
              </p>
            )}
            {menuItems
              .filter((item) => item.group === group)
              .map((item) => {
                const isActive = currentScreen === item.key
                return (
                  <button
                    key={item.key}
                    onClick={() => onNavigate(item.key)}
                    title={collapsed ? item.label : undefined}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group relative ${
                      isActive
                        ? 'bg-blue-50 text-blue-600 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="sidebar-active"
                        className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 bg-blue-600 rounded-r-full"
                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                      />
                    )}
                    <span className={`flex-shrink-0 transition-colors ${isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'}`}>
                      {item.icon}
                    </span>
                    {!collapsed && (
                      <span className="whitespace-nowrap overflow-hidden text-ellipsis">
                        {item.label}
                      </span>
                    )}
                  </button>
                )
              })}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-slate-100 p-3 space-y-2">
        <button
          onClick={onToggleCollapse}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors text-sm"
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          {!collapsed && <span>Thu gọn</span>}
        </button>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-500 hover:text-red-700 hover:bg-red-50 transition-all text-sm font-medium"
        >
          <LogOut size={18} />
          {!collapsed && <span>Đăng xuất</span>}
        </button>
      </div>
    </motion.aside>
  )
}
