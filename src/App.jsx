import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Auth from './pages/Auth'
import DashboardLayout from './layout/DashboardLayout'
import PatientDashboard from './pages/dashboards/PatientDashboard'
import DoctorDashboard from './pages/dashboards/DoctorDashboard'
import DietitianDashboard from './pages/dashboards/DietitianDashboard'
import CoachDashboard from './pages/dashboards/CoachDashboard'
import AdminDashboard from './pages/dashboards/AdminDashboard'
import { AuthProvider, useAuth } from './auth/AuthContext'
import { SettingsProvider } from './context/SettingsContext'
import './App.css'
import CommunityPage from './pages/dashboards/CommunityPage'
import ChatPage from './pages/dashboards/ChatPage'
import LogbookPage from './pages/dashboards/LogbookPage'
import PlansPage from './pages/dashboards/PlansPage'
import SettingsPage from './pages/dashboards/SettingsPage'
import SymptomsPage from './pages/dashboards/SymptomsPage'
import InsulinCalculatorPage from './pages/dashboards/InsulinCalculatorPage'
import HealthRecordsPage from './pages/dashboards/HealthRecordsPage'
import AdvancedAnalyticsPage from './pages/dashboards/AdvancedAnalyticsPage'
import DoctorPatientsPage from './pages/dashboards/DoctorPatientsPage'
import DoctorPrescriptionsPage from './pages/dashboards/DoctorPrescriptionsPage'
import DoctorClinicalFilesPage from './pages/dashboards/DoctorClinicalFilesPage'
import DoctorSessionsPage from './pages/dashboards/DoctorSessionsPage'
import DoctorReportsPage from './pages/dashboards/DoctorReportsPage'
import DoctorStatisticsPage from './pages/dashboards/DoctorStatisticsPage'
import PatientMedicationsPage from './pages/dashboards/PatientMedicationsPage'
import PatientAppointmentsPage from './pages/dashboards/PatientAppointmentsPage'
import PatientRemindersPage from './pages/dashboards/PatientRemindersPage'
import PatientAchievementsPage from './pages/dashboards/PatientAchievementsPage'
import PatientReportsPage from './pages/dashboards/PatientReportsPage'
import PatientNutritionPage from './pages/dashboards/PatientNutritionPage'
import PatientExercisePage from './pages/dashboards/PatientExercisePage'
import PatientHealthPage from './pages/dashboards/PatientHealthPage'
import NutritionistPlansPage from './pages/dashboards/NutritionistPlansPage'
import NutritionistFoodDatabasePage from './pages/dashboards/NutritionistFoodDatabasePage'
import NutritionistRecommendationsPage from './pages/dashboards/NutritionistRecommendationsPage'
import NutritionistReportsPage from './pages/dashboards/NutritionistReportsPage'
import NutritionistStatisticsPage from './pages/dashboards/NutritionistStatisticsPage'
import CoachProgramsPage from './pages/dashboards/CoachProgramsPage'
import CoachExercisesPage from './pages/dashboards/CoachExercisesPage'
import CoachEvaluationsPage from './pages/dashboards/CoachEvaluationsPage'
import CoachSessionsPage from './pages/dashboards/CoachSessionsPage'
import CoachReportsPage from './pages/dashboards/CoachReportsPage'
import CoachStatisticsPage from './pages/dashboards/CoachStatisticsPage'
import ErrorBoundary from './components/ErrorBoundary'

function HomeLogos() {
  // Optional: Check backend health (commented out as not used in UI)
  // useEffect(() => {
  //   fetch('/api/health')
  //     .then((r) => r.json())
  //     .catch(() => {})
  // }, [])

  return (
    <div style={{
      minHeight: '100vh',
      width: '100vw',
      margin: 0,
      padding: 0,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      direction: 'rtl',
      fontFamily: 'Arial, sans-serif',
      overflowX: 'hidden',
      overflowY: 'auto'
    }}>
      <div style={{
        background: 'rgba(255, 255, 255, 0.15)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderRadius: '20px',
        padding: '3rem 2.5rem',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
        maxWidth: '500px',
        width: '90%',
        textAlign: 'center',
        border: '1px solid rgba(255, 255, 255, 0.2)'
      }}>
        <h1 style={{
          color: 'white',
          fontSize: '2.5rem',
          marginBottom: '1.5rem',
          fontWeight: 'bold',
          textShadow: '0 2px 10px rgba(0, 0, 0, 0.3)'
        }}>
          Healio
        </h1>

        <p style={{
          color: 'rgba(255, 255, 255, 0.95)',
          fontSize: '1.1rem',
          marginBottom: '2.5rem',
          lineHeight: '1.6',
          textShadow: '0 1px 5px rgba(0, 0, 0, 0.2)'
        }}>
          مرحباً بك في منصة Healio الشاملة لإدارة السكري
        </p>

        <div style={{ marginTop: '2rem' }}>
          <a
            href="/auth"
            style={{
              display: 'inline-block',
              background: 'rgba(255, 255, 255, 0.25)',
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
              color: 'white',
              padding: '1rem 2.5rem',
              borderRadius: '50px',
              textDecoration: 'none',
              fontSize: '1.1rem',
              fontWeight: '600',
              boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
              transition: 'all 0.3s ease',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              cursor: 'pointer',
              textShadow: '0 1px 3px rgba(0, 0, 0, 0.2)'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px)'
              e.target.style.background = 'rgba(255, 255, 255, 0.35)'
              e.target.style.boxShadow = '0 6px 20px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.4)'
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)'
              e.target.style.background = 'rgba(255, 255, 255, 0.25)'
              e.target.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.3)'
            }}
          >
            تسجيل الدخول / إنشاء حساب
          </a>
        </div>
      </div>
    </div>
  )
}

function ProtectedRoute({ children }) {
  const { user } = useAuth()
  if (!user) {
    return <Navigate to="/auth" replace />
  }
  return children
}

function RoleRoute({ allowed, children }) {
  const { user } = useAuth()
  if (!user) {
    console.warn('RoleRoute: No user found, redirecting to auth')
    return <Navigate to="/auth" replace />
  }
  if (!user.role) {
    console.warn('RoleRoute: User has no role property', user)
    return <Navigate to="/auth" replace />
  }
  if (!allowed.includes(user.role)) {
    console.warn(`RoleRoute: User role "${user.role}" not in allowed roles:`, allowed)
    return <Navigate to="/dashboard" replace />
  }
  return children
}

function RoleRedirect() {
  const { user } = useAuth()
  if (!user) {
    return <Navigate to="/auth" replace />
  }
  const role = user.role
  if (role === 'doctor') return <Navigate to="/dashboard/doctor" replace />
  if (role === 'nutritionist') return <Navigate to="/dashboard/nutritionist" replace />
  if (role === 'coach') return <Navigate to="/dashboard/coach" replace />
  if (role === 'admin') return <Navigate to="/dashboard/admin" replace />
  return <Navigate to="/dashboard/patient" replace />
}

export default function App() {
  console.log('App component rendering')
  return (
    <ErrorBoundary>
      <AuthProvider>
        <SettingsProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<HomeLogos />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }>
                <Route index element={<RoleRedirect />} />
                {/* Patient sub-routes must come before patient route */}
                <Route path="patient/reports" element={
                  <RoleRoute allowed={["patient"]}>
                    <PatientReportsPage />
                  </RoleRoute>
                } />
                <Route path="patient/medications" element={
                  <RoleRoute allowed={["patient"]}>
                    <PatientMedicationsPage />
                  </RoleRoute>
                } />
                <Route path="patient/appointments" element={
                  <RoleRoute allowed={["patient"]}>
                    <PatientAppointmentsPage />
                  </RoleRoute>
                } />
                <Route path="patient/reminders" element={
                  <RoleRoute allowed={["patient"]}>
                    <PatientRemindersPage />
                  </RoleRoute>
                } />
                <Route path="patient/achievements" element={
                  <RoleRoute allowed={["patient"]}>
                    <PatientAchievementsPage />
                  </RoleRoute>
                } />
                <Route path="patient/nutrition" element={
                  <RoleRoute allowed={["patient"]}>
                    <PatientNutritionPage />
                  </RoleRoute>
                } />
                <Route path="patient/exercise" element={
                  <RoleRoute allowed={["patient"]}>
                    <PatientExercisePage />
                  </RoleRoute>
                } />
                <Route path="patient/health" element={
                  <RoleRoute allowed={["patient"]}>
                    <PatientHealthPage />
                  </RoleRoute>
                } />
                <Route path="patient/symptoms" element={
                  <RoleRoute allowed={["patient"]}>
                    <SymptomsPage />
                  </RoleRoute>
                } />
                <Route path="patient/insulin-calculator" element={
                  <RoleRoute allowed={["patient"]}>
                    <InsulinCalculatorPage />
                  </RoleRoute>
                } />
                <Route path="patient/health-records" element={
                  <RoleRoute allowed={["patient"]}>
                    <HealthRecordsPage />
                  </RoleRoute>
                } />
                <Route path="patient/advanced-analytics" element={
                  <RoleRoute allowed={["patient"]}>
                    <AdvancedAnalyticsPage />
                  </RoleRoute>
                } />
                <Route path="patient" element={
                  <RoleRoute allowed={["patient"]}>
                    <PatientDashboard />
                  </RoleRoute>
                } />
                <Route path="doctor" element={
                  <RoleRoute allowed={["doctor"]}>
                    <DoctorDashboard />
                  </RoleRoute>
                } />
                <Route path="doctor/patients" element={
                  <RoleRoute allowed={["doctor"]}>
                    <DoctorPatientsPage />
                  </RoleRoute>
                } />
                <Route path="doctor/prescriptions" element={
                  <RoleRoute allowed={["doctor"]}>
                    <DoctorPrescriptionsPage />
                  </RoleRoute>
                } />
                <Route path="doctor/clinical-files" element={
                  <RoleRoute allowed={["doctor"]}>
                    <DoctorClinicalFilesPage />
                  </RoleRoute>
                } />
                <Route path="doctor/sessions" element={
                  <RoleRoute allowed={["doctor"]}>
                    <DoctorSessionsPage />
                  </RoleRoute>
                } />
                <Route path="doctor/reports" element={
                  <RoleRoute allowed={["doctor"]}>
                    <DoctorReportsPage />
                  </RoleRoute>
                } />
                <Route path="doctor/statistics" element={
                  <RoleRoute allowed={["doctor"]}>
                    <DoctorStatisticsPage />
                  </RoleRoute>
                } />
                {/* Nutritionist sub-routes must come before nutritionist route */}
                <Route path="nutritionist/plans" element={
                  <RoleRoute allowed={["nutritionist"]}>
                    <NutritionistPlansPage />
                  </RoleRoute>
                } />
                <Route path="nutritionist/food-database" element={
                  <RoleRoute allowed={["nutritionist"]}>
                    <NutritionistFoodDatabasePage />
                  </RoleRoute>
                } />
                <Route path="nutritionist/recommendations" element={
                  <RoleRoute allowed={["nutritionist"]}>
                    <NutritionistRecommendationsPage />
                  </RoleRoute>
                } />
                <Route path="nutritionist/reports" element={
                  <RoleRoute allowed={["nutritionist"]}>
                    <NutritionistReportsPage />
                  </RoleRoute>
                } />
                <Route path="nutritionist/statistics" element={
                  <RoleRoute allowed={["nutritionist"]}>
                    <NutritionistStatisticsPage />
                  </RoleRoute>
                } />
                <Route path="nutritionist" element={
                  <RoleRoute allowed={["nutritionist"]}>
                    <DietitianDashboard />
                  </RoleRoute>
                } />
                {/* Coach sub-routes must come before coach route */}
                <Route path="coach/programs" element={
                  <RoleRoute allowed={["coach"]}>
                    <CoachProgramsPage />
                  </RoleRoute>
                } />
                <Route path="coach/exercises" element={
                  <RoleRoute allowed={["coach"]}>
                    <CoachExercisesPage />
                  </RoleRoute>
                } />
                <Route path="coach/evaluations" element={
                  <RoleRoute allowed={["coach"]}>
                    <CoachEvaluationsPage />
                  </RoleRoute>
                } />
                <Route path="coach/sessions" element={
                  <RoleRoute allowed={["coach"]}>
                    <CoachSessionsPage />
                  </RoleRoute>
                } />
                <Route path="coach/reports" element={
                  <RoleRoute allowed={["coach"]}>
                    <CoachReportsPage />
                  </RoleRoute>
                } />
                <Route path="coach/statistics" element={
                  <RoleRoute allowed={["coach"]}>
                    <CoachStatisticsPage />
                  </RoleRoute>
                } />
                <Route path="coach" element={
                  <RoleRoute allowed={["coach"]}>
                    <CoachDashboard />
                  </RoleRoute>
                } />
                <Route path="admin" element={
                  <RoleRoute allowed={["admin"]}>
                    <AdminDashboard />
                  </RoleRoute>
                } />
                <Route path="admin/users" element={
                  <RoleRoute allowed={["admin"]}>
                    <AdminDashboard />
                  </RoleRoute>
                } />
                <Route path="admin/reports" element={
                  <RoleRoute allowed={["admin"]}>
                    <AdminDashboard />
                  </RoleRoute>
                } />
                <Route path="admin/audit" element={
                  <RoleRoute allowed={["admin"]}>
                    <AdminDashboard />
                  </RoleRoute>
                } />
                <Route path="admin/system" element={
                  <RoleRoute allowed={["admin"]}>
                    <AdminDashboard />
                  </RoleRoute>
                } />
                <Route path="admin/backup" element={
                  <RoleRoute allowed={["admin"]}>
                    <AdminDashboard />
                  </RoleRoute>
                } />
                <Route path="community" element={
                  <RoleRoute allowed={["patient", "doctor", "nutritionist", "coach"]}>
                    <CommunityPage />
                  </RoleRoute>
                } />
                <Route path="chat" element={
                  <RoleRoute allowed={["patient", "doctor", "nutritionist", "coach"]}>
                    <ChatPage />
                  </RoleRoute>
                } />
                <Route path="logbook" element={
                  <RoleRoute allowed={["patient"]}>
                    <LogbookPage />
                  </RoleRoute>
                } />
                <Route path="plans" element={
                  <RoleRoute allowed={["patient"]}>
                    <PlansPage />
                  </RoleRoute>
                } />
                <Route path="settings" element={
                  <ProtectedRoute>
                    <SettingsPage />
                  </ProtectedRoute>
                } />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </SettingsProvider>
      </AuthProvider>
    </ErrorBoundary>
  )
}
