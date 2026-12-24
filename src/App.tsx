import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import AdminRoute from '@/cmn/login/components/AdminRoute'
import AppLayout from '@/cmn/layout/components/AppLayout'
import HomePage from '@/cmn/home/components/HomePage'
import FindIdPage from '@/cmn/login/components/FindIdPage'
import LoginPage from '@/cmn/login/components/LoginPage'
import ResetPasswordPage from '@/cmn/login/components/ResetPasswordPage'
import ProtectedRoute from '@/cmn/login/components/ProtectedRoute'
import MyPage from '@/cmn/user/components/MyPage'
import BbsPage from '@/cmn/bbs/components/BbsPage'
import { FREE_BOARD, NOTICE } from '@/cmn/bbs/types/bbs'
import InquiryPage from '@/cmn/inquiry/components/InquiryPage'
import SchedulePage from '@/cmn/schedule/components/SchedulePage'
import SignupPage from '@/cmn/login/components/SignupPage'
import { AuthProvider } from '@/cmn/login/hooks/useAuth'
import MenuManagePage from '@/system/menu/components/MenuManagePage'
import HolidayManagePage from '@/system/holiday/components/HolidayManagePage'
import CodeManagePage from '@/system/code/components/CodeManagePage'
import DeptManagePage from '@/system/dept/components/DeptManagePage'
import AccessHistPage from '@/system/accesshist/components/AccessHistPage'
import AdministCodeManagePage from '@/system/administcode/components/AdministCodeManagePage'
import BannerManagePage from '@/system/banner/components/BannerManagePage'
import AuthHistPage from '@/system/authhist/components/AuthHistPage'
import InquiryManagePage from '@/system/inquiry/components/InquiryManagePage'
import JbpsManagePage from '@/system/jbps/components/JbpsManagePage'
import AccessStatsPage from '@/system/accessstats/components/AccessStatsPage'
import StplatManagePage from '@/system/stplat/components/StplatManagePage'
import UserAccountPage from '@/system/user/components/UserAccountPage'
import WorkAuthManagePage from '@/system/workauth/components/WorkAuthManagePage'
import WorkHistPage from '@/system/workhist/components/WorkHistPage'

/** 지도 라이브러리가 커서 이 화면에 들어올 때 내려받는다. */
const MapPage = lazy(() => import('@/cmn/map/components/MapPage'))

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/find-id" element={<FindIdPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/mypage" element={<MyPage />} />
              {/* cmn_program.program_url 과 같은 경로여야 메뉴에서 이동한다. */}
              <Route path="/notice" element={<BbsPage key="notice" board={NOTICE} />} />
              <Route path="/schedule" element={<SchedulePage />} />
              <Route path="/map" element={<Suspense><MapPage /></Suspense>} />
              <Route path="/board" element={<BbsPage key="board" board={FREE_BOARD} />} />
              <Route path="/inquiry" element={<InquiryPage />} />
              <Route element={<AdminRoute />}>
                <Route path="/system/menu" element={<MenuManagePage />} />
                <Route path="/system/holiday" element={<HolidayManagePage />} />
                <Route path="/system/dept" element={<DeptManagePage />} />
                <Route path="/system/access-hist" element={<AccessHistPage />} />
                <Route path="/system/jbps" element={<JbpsManagePage />} />
                <Route path="/system/user" element={<UserAccountPage />} />
                <Route path="/system/work-hist" element={<WorkHistPage />} />
                <Route path="/system/work-auth" element={<WorkAuthManagePage />} />
                <Route path="/system/auth-hist" element={<AuthHistPage />} />
                <Route path="/system/administ-code" element={<AdministCodeManagePage />} />
                <Route path="/system/banner" element={<BannerManagePage />} />
                <Route path="/system/inquiry" element={<InquiryManagePage />} />
                <Route path="/system/code" element={<CodeManagePage />} />
                <Route path="/system/stplat" element={<StplatManagePage />} />
                <Route path="/system/access-stats" element={<AccessStatsPage />} />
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
