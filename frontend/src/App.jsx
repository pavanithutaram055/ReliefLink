import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { PreviewDataProvider } from './context/PreviewDataContext'
import { NotificationProvider } from './context/NotificationContext'
import AppRoutes from './routes/AppRoutes'
import ToastContainer from './components/common/ToastContainer'

export default function App() {
  return (
    <BrowserRouter>
      <NotificationProvider>
        <AuthProvider>
          <PreviewDataProvider>
            <AppRoutes />
            <ToastContainer />
          </PreviewDataProvider>
        </AuthProvider>
      </NotificationProvider>
    </BrowserRouter>
  )
}
