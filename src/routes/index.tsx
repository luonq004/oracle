import { createFileRoute } from '@tanstack/react-router'
import { useState, useCallback } from 'react'
import DashboardLayout from '../components/layout/DashboardLayout'
import LoginScreen from '../components/screens/LoginScreen'
import AccountManagement from '../components/screens/AccountManagement'
import TourList from '../components/screens/TourList'
import TourDetail from '../components/screens/TourDetail'
import TourForm from '../components/screens/TourForm'
import AttractionManagement from '../components/screens/AttractionManagement'
import TransportManagement from '../components/screens/TransportManagement'
import AccommodationManagement from '../components/screens/AccommodationManagement'
import TourRegistration from '../components/screens/TourRegistration'
import StatisticsScreen from '../components/screens/StatisticsScreen'
import {
  mockTinh,
  mockXa,
  mockUsers,
  mockTours,
  mockTourLocations,
  mockAttractions,
  mockVehicles,
  mockAccommodations,
  mockRegistrations,
} from '../data/mock-data'
import type {
  ScreenType,
  DDTinh,
  DDXa,
  TaiKhoan,
  Tour,
  TourDiaDiem,
  DiaDiem,
  PhuongTien,
  LuuChu,
  DangKyTour,
} from '../lib/tour-types'

export const Route = createFileRoute('/')({
  component: App,
})

function App() {
  // ============================================================
  // TRẠNG THÁI CHÍNH
  // ============================================================
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('tour-list')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  // ============================================================
  // DỮ LIỆU QUẢN LÝ (local state thay cho API)
  // ============================================================
  const [users, setUsers] = useState<TaiKhoan[]>(mockUsers)
  const [tours, setTours] = useState<Tour[]>(mockTours)
  const [tourLocations, setTourLocations] = useState<TourDiaDiem[]>(mockTourLocations)
  const [attractions, setAttractions] = useState<DiaDiem[]>(mockAttractions)
  const [vehicles, setVehicles] = useState<PhuongTien[]>(mockVehicles)
  const [accommodations, setAccommodations] = useState<LuuChu[]>(mockAccommodations)
  const [registrations, setRegistrations] = useState<DangKyTour[]>(mockRegistrations)
  const [provinces] = useState<DDTinh[]>(mockTinh)
  const [wards] = useState<DDXa[]>(mockXa)

  // Tour đang xem chi tiết / đang sửa
  const [selectedTourId, setSelectedTourId] = useState<number | null>(null)
  const [editingTour, setEditingTour] = useState<Tour | undefined>(undefined)

  // ============================================================
  // HANDLERS: ĐĂNG NHẬP / ĐĂNG XUẤT
  // ============================================================
  const handleLogin = useCallback(() => {
    setIsLoggedIn(true)
    setCurrentScreen('tour-list')
  }, [])

  const handleLogout = useCallback(() => {
    setIsLoggedIn(false)
    setCurrentScreen('login')
  }, [])

  // ============================================================
  // HANDLERS: NGƯỜI DÙNG
  // ============================================================
  const handleAddUser = useCallback((user: Omit<TaiKhoan, 'id_tai_khoan' | 'ngay_tao'>) => {
    setUsers((prev) => [
      ...prev,
      {
        ...user,
        id_tai_khoan: Math.max(...prev.map((u) => u.id_tai_khoan), 0) + 1,
        ngay_tao: new Date().toISOString().split('T')[0],
      },
    ])
  }, [])

  const handleDeleteUser = useCallback((id: number) => {
    setUsers((prev) => prev.filter((u) => u.id_tai_khoan !== id))
  }, [])

  const handleUpdateUser = useCallback((user: TaiKhoan) => {
    setUsers((prev) => prev.map((u) => (u.id_tai_khoan === user.id_tai_khoan ? user : u)))
  }, [])

  // ============================================================
  // HANDLERS: TOUR
  // ============================================================
  const handleAddTour = useCallback(() => {
    setEditingTour(undefined)
    setCurrentScreen('tour-form')
  }, [])

  const handleSaveTour = useCallback(
    (tourData: Omit<Tour, 'id_tour' | 'ngay_tao'>, itinerary: Omit<TourDiaDiem, 'id_tour_dia_diem' | 'id_tour'>[]) => {
      let targetTourId = editingTour?.id_tour
      if (editingTour) {
        setTours((prev) =>
          prev.map((t) => (t.id_tour === editingTour.id_tour ? { ...t, ...tourData } : t))
        )
      } else {
        const newId = Math.max(...tours.map((t) => t.id_tour), 0) + 1
        targetTourId = newId
        setTours((prev) => [
          ...prev,
          {
            ...tourData,
            id_tour: newId,
            id_tai_khoan: 1, // Mặc định admin tạo
            ngay_tao: new Date().toISOString().split('T')[0],
          },
        ])
      }

      // Cập nhật các chặng trong tour_dia_diem
      if (targetTourId) {
        setTourLocations((prev) => {
          // Xóa các chặng cũ của tour này
          const filtered = prev.filter((l) => l.id_tour !== targetTourId)
          // Sinh ID tự tăng cho chặng mới
          let maxLocId = Math.max(...prev.map((l) => l.id_tour_dia_diem), 0)
          const newLocs = itinerary.map((item, idx) => ({
            ...item,
            id_tour_dia_diem: maxLocId + 1 + idx,
            id_tour: targetTourId!,
            ngay_tao: new Date().toISOString().split('T')[0],
          }))
          return [...filtered, ...newLocs]
        })
      }

      setCurrentScreen('tour-list')
      setEditingTour(undefined)
    },
    [editingTour, tours],
  )

  const handleDeleteTour = useCallback((id: number) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa tour này?')) {
      setTours((prev) => prev.filter((t) => t.id_tour !== id))
      setTourLocations((prev) => prev.filter((l) => l.id_tour !== id))
    }
  }, [])

  const handleViewTourDetail = useCallback((tourId: number) => {
    setSelectedTourId(tourId)
    setCurrentScreen('tour-detail')
  }, [])

  const handleEditTour = useCallback(
    (tourId: number) => {
      const tour = tours.find((t) => t.id_tour === tourId)
      setEditingTour(tour)
      setCurrentScreen('tour-form')
    },
    [tours],
  )

  // ============================================================
  // HANDLERS: ĐỊA ĐIỂM
  // ============================================================
  const handleAddAttraction = useCallback((attraction: Omit<DiaDiem, 'id_dia_diem' | 'ngay_tao'>) => {
    setAttractions((prev) => [
      ...prev,
      {
        ...attraction,
        id_dia_diem: Math.max(...prev.map((a) => a.id_dia_diem), 0) + 1,
        ngay_tao: new Date().toISOString().split('T')[0],
      },
    ])
  }, [])

  const handleDeleteAttraction = useCallback((id: number) => {
    if (window.confirm('Xóa địa điểm này?')) {
      setAttractions((prev) => prev.filter((a) => a.id_dia_diem !== id))
      setTourLocations((prev) => prev.filter((l) => l.id_dia_diem !== id))
    }
  }, [])

  const handleUpdateAttraction = useCallback((attraction: DiaDiem) => {
    setAttractions((prev) =>
      prev.map((a) => (a.id_dia_diem === attraction.id_dia_diem ? attraction : a))
    )
  }, [])

  // ============================================================
  // HANDLERS: PHƯƠNG TIỆN
  // ============================================================
  const handleAddVehicle = useCallback((vehicle: Omit<PhuongTien, 'id_phuong_tien' | 'ngay_tao'>) => {
    setVehicles((prev) => [
      ...prev,
      {
        ...vehicle,
        id_phuong_tien: Math.max(...prev.map((v) => v.id_phuong_tien), 0) + 1,
        ngay_tao: new Date().toISOString().split('T')[0],
      },
    ])
  }, [])

  const handleDeleteVehicle = useCallback((id: number) => {
    if (window.confirm('Xóa phương tiện này?')) {
      setVehicles((prev) => prev.filter((v) => v.id_phuong_tien !== id))
      setTourLocations((prev) => prev.filter((l) => l.id_phuong_tien !== id))
    }
  }, [])

  const handleUpdateVehicle = useCallback((vehicle: PhuongTien) => {
    setVehicles((prev) =>
      prev.map((v) => (v.id_phuong_tien === vehicle.id_phuong_tien ? vehicle : v))
    )
  }, [])

  // ============================================================
  // HANDLERS: LƯU TRÚ
  // ============================================================
  const handleAddAccommodation = useCallback((acc: Omit<LuuChu, 'id_luu_chu' | 'ngay_tao'>) => {
    setAccommodations((prev) => [
      ...prev,
      {
        ...acc,
        id_luu_chu: Math.max(...prev.map((a) => a.id_luu_chu), 0) + 1,
        ngay_tao: new Date().toISOString().split('T')[0],
      },
    ])
  }, [])

  const handleDeleteAccommodation = useCallback((id: number) => {
    if (window.confirm('Xóa cơ sở lưu trú này?')) {
      setAccommodations((prev) => prev.filter((a) => a.id_luu_chu !== id))
      setTourLocations((prev) => prev.filter((l) => l.id_luu_chu !== id))
    }
  }, [])

  const handleUpdateAccommodation = useCallback((acc: LuuChu) => {
    setAccommodations((prev) =>
      prev.map((a) => (a.id_luu_chu === acc.id_luu_chu ? acc : a))
    )
  }, [])

  // ============================================================
  // HANDLERS: ĐĂNG KÝ TOUR
  // ============================================================
  const handleRegisterTour = useCallback(
    (reg: Omit<DangKyTour, 'id_dang_ky_tour' | 'thoi_gian_dang_ky' | 'ngay_tao'>) => {
      const newId = Math.max(...registrations.map((r) => r.id_dang_ky_tour), 0) + 1
      setRegistrations((prev) => [
        ...prev,
        {
          ...reg,
          id_dang_ky_tour: newId,
          thoi_gian_dang_ky: new Date().toISOString().split('T')[0],
          ngay_tao: new Date().toISOString().split('T')[0],
        },
      ])
    },
    [registrations],
  )

  const handleUpdateRegistrationStatus = useCallback(
    (id: number, status: DangKyTour['trang_thai_tour']) => {
      setRegistrations((prev) =>
        prev.map((r) => (r.id_dang_ky_tour === id ? { ...r, trang_thai_tour: status } : r))
      )
    },
    [],
  )

  const handleDeleteRegistration = useCallback((id: number) => {
    if (window.confirm('Xóa đăng ký này?')) {
      setRegistrations((prev) => prev.filter((r) => r.id_dang_ky_tour !== id))
    }
  }, [])

  // ============================================================
  // RENDER MÀN HÌNH HIỆN TẠI
  // ============================================================
  const renderScreen = () => {
    if (!isLoggedIn) {
      return <LoginScreen onLogin={handleLogin} />
    }

    switch (currentScreen) {
      case 'accounts':
        return (
          <AccountManagement
            users={users}
            onAddUser={handleAddUser}
            onDeleteUser={handleDeleteUser}
            onUpdateUser={handleUpdateUser}
          />
        )

      case 'tour-list':
        return (
          <TourList
            tours={tours}
            registrations={registrations}
            onViewDetail={handleViewTourDetail}
            onAddTour={handleAddTour}
            onDeleteTour={handleDeleteTour}
            onEditTour={handleEditTour}
          />
        )

      case 'tour-detail': {
        const tour = tours.find((t) => t.id_tour === selectedTourId)
        if (!tour) {
          return (
            <div className="flex items-center justify-center h-full text-slate-400">
              <p>Vui lòng chọn một tour từ danh sách để xem chi tiết.</p>
            </div>
          )
        }
        return (
          <TourDetail
            tour={tour}
            tourLocations={tourLocations}
            attractions={attractions}
            vehicles={vehicles}
            accommodations={accommodations}
            registrations={registrations}
            users={users}
            onBack={() => setCurrentScreen('tour-list')}
            onEdit={handleEditTour}
          />
        )
      }

      case 'tour-form':
        return (
          <TourForm
            tour={editingTour}
            tourLocations={tourLocations}
            attractions={attractions}
            vehicles={vehicles}
            accommodations={accommodations}
            onSave={handleSaveTour}
            onCancel={() => setCurrentScreen('tour-list')}
          />
        )

      case 'attractions':
        return (
          <AttractionManagement
            attractions={attractions}
            provinces={provinces}
            wards={wards}
            onAdd={handleAddAttraction}
            onDelete={handleDeleteAttraction}
            onUpdate={handleUpdateAttraction}
          />
        )

      case 'transport':
        return (
          <TransportManagement
            vehicles={vehicles}
            onAdd={handleAddVehicle}
            onDelete={handleDeleteVehicle}
            onUpdate={handleUpdateVehicle}
          />
        )

      case 'accommodation':
        return (
          <AccommodationManagement
            accommodations={accommodations}
            onAdd={handleAddAccommodation}
            onDelete={handleDeleteAccommodation}
            onUpdate={handleUpdateAccommodation}
          />
        )

      case 'registration':
        return (
          <TourRegistration
            tours={tours}
            registrations={registrations}
            users={users}
            onRegister={handleRegisterTour}
            onUpdateStatus={handleUpdateRegistrationStatus}
            onDelete={handleDeleteRegistration}
          />
        )

      case 'statistics':
        return (
          <StatisticsScreen
            tours={tours}
            registrations={registrations}
            users={users}
          />
        )

      default:
        return (
          <TourList
            tours={tours}
            registrations={registrations}
            onViewDetail={handleViewTourDetail}
            onAddTour={handleAddTour}
            onDeleteTour={handleDeleteTour}
            onEditTour={handleEditTour}
          />
        )
    }
  }

  // Lấy tài khoản admin đăng nhập làm mặc định hiển thị
  const currentUser = users.find((u) => u.ten_tai_khoan === 'admin') || users[0]

  return (
    <DashboardLayout
      currentScreen={currentScreen}
      onNavigate={setCurrentScreen}
      isLoggedIn={isLoggedIn}
      onLogout={handleLogout}
      sidebarCollapsed={sidebarCollapsed}
      onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
      currentUser={currentUser}
    >
      {renderScreen()}
    </DashboardLayout>
  )
}
