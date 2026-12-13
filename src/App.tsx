import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import HomePage from '@/cmn/components/HomePage'
import LoginPage from '@/cmn/components/LoginPage'
import ProtectedRoute from '@/cmn/components/ProtectedRoute'
import { AuthProvider } from '@/cmn/hooks/useAuth'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<HomePage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
