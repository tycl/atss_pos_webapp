import { Navigate, createBrowserRouter } from 'react-router-dom'
import { ForgotPasswordPage } from '../features/auth/pages/ForgotPasswordPage'
import { OnboardingPage } from '../features/auth/pages/OnboardingPage'
import { ResetPasswordPage } from '../features/auth/pages/ResetPasswordPage'
import { SignInPage } from '../features/auth/pages/SignInPage'
import { SignUpPage } from '../features/auth/pages/SignUpPage'
import { StaffLoginPage } from '../features/auth/pages/StaffLoginPage'
import { WelcomePage } from '../features/auth/pages/WelcomePage'
import { TillsManagementPage } from '../features/device/pages/TillsManagementPage'
import { MenuManagementPage } from '../features/menu/pages/MenuManagementPage'
import { OutletManagementPage } from '../features/outlet/pages/OutletManagementPage'
import { OpenOrdersPage } from '../features/ordering/pages/OpenOrdersPage'
import { RecentOrdersPage } from '../features/ordering/pages/RecentOrdersPage'
import { PaymentPage } from '../features/payment/pages/PaymentPage'
import { DailySalesReportPage } from '../features/reports/pages/DailySalesReportPage'
import { OwnerDashboardPage } from '../features/reports/pages/OwnerDashboardPage'
import { BluetoothPrinterSettingsPage } from '../features/printing/pages/BluetoothPrinterSettingsPage'
import { OutletSettingsPage } from '../features/settings/pages/OutletSettingsPage'
import { StaffManagementPage } from '../features/staff/pages/StaffManagementPage'
import { SyncIssuesPage } from '../features/sync/pages/SyncIssuesPage'
import { TablesManagementPage } from '../features/tables/pages/TablesManagementPage'
import { BackofficeHome } from './backoffice/BackofficeHome'
import { PosHome } from './pos/PosHome'
import { PlatformAdminHome } from './platform-admin/PlatformAdminHome'
import { PlatformAdminSignInPage } from './platform-admin/PlatformAdminSignInPage'
import { RequirePlatformAdmin } from './platform-admin/RequirePlatformAdmin'

export const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/login" replace /> },
  { path: '/welcome', element: <WelcomePage /> },
  { path: '/signup', element: <SignUpPage /> },
  { path: '/signin', element: <SignInPage /> },
  { path: '/forgot-password', element: <ForgotPasswordPage /> },
  { path: '/reset-password', element: <ResetPasswordPage /> },
  { path: '/onboarding', element: <OnboardingPage /> },
  { path: '/login', element: <StaffLoginPage /> },
  { path: '/pos', element: <PosHome /> },
  { path: '/pos/open-orders', element: <OpenOrdersPage /> },
  { path: '/pos/orders', element: <RecentOrdersPage /> },
  { path: '/pos/pay/:orderId', element: <PaymentPage /> },
  { path: '/reports/daily-sales', element: <DailySalesReportPage /> },
  { path: '/backoffice', element: <BackofficeHome /> },
  { path: '/backoffice/menu', element: <MenuManagementPage /> },
  { path: '/backoffice/outlets', element: <OutletManagementPage /> },
  { path: '/backoffice/tables', element: <TablesManagementPage /> },
  { path: '/backoffice/settings', element: <OutletSettingsPage /> },
  { path: '/backoffice/android-printer', element: <BluetoothPrinterSettingsPage /> },
  { path: '/backoffice/staff', element: <StaffManagementPage /> },
  { path: '/backoffice/dashboard', element: <OwnerDashboardPage /> },
  { path: '/backoffice/sync-issues', element: <SyncIssuesPage /> },
  { path: '/backoffice/tills', element: <TillsManagementPage /> },
  { path: '/platform-admin/signin', element: <PlatformAdminSignInPage /> },
  {
    path: '/platform-admin',
    element: (
      <RequirePlatformAdmin>
        <PlatformAdminHome />
      </RequirePlatformAdmin>
    ),
  },
])
