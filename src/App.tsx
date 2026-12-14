import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import AdminRoute from '@/cmn/components/AdminRoute'
import AppLayout from '@/cmn/components/AppLayout'
import HomePage from '@/cmn/components/HomePage'
import LoginPage from '@/cmn/components/LoginPage'
import ProtectedRoute from '@/cmn/components/ProtectedRoute'
import { AuthProvider } from '@/cmn/hooks/useAuth'
import MenuManagePage from '@/system/components/MenuManagePage'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route element={<AdminRoute />}>
                {/* cmn_program.program_url 과 같은 경로여야 메뉴에서 이동한다. */}
                <Route path="/system/menu" element={<MenuManagePage />} />
              </Route>
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
