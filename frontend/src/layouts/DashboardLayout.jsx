import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Sidebar from '../components/navigation/Sidebar'
import Topbar from '../components/navigation/Topbar'
import DevModeBanner from '../components/common/DevModeBanner'
import NotificationDrawer from '../components/notifications/NotificationDrawer'
import AdminAnnouncementBanner from '../components/communications/AdminAnnouncementBanner'

export default function DashboardLayout() {
  const { user } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <DevModeBanner />
      <div className="flex flex-1 min-h-0">
        <Sidebar
          role={user?.role}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
        <div className="flex-1 flex flex-col min-w-0">
          <Topbar
            onOpenMenu={() => setSidebarOpen(true)}
            onOpenNotifications={() => setNotifOpen(true)}
          />
          <AdminAnnouncementBanner />
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-screen-2xl w-full mx-auto">
            <Outlet />
          </main>
        </div>
      </div>
      <NotificationDrawer open={notifOpen} onClose={() => setNotifOpen(false)} />
    </div>
  )
}
