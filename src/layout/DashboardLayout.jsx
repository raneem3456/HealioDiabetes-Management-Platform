import { useState, useEffect } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import '../pages/dashboards/Dashboard.css'

const navIcons = {
  'الرئيسية': '🏠',
  'المريض': '📋',
  'سجل المعلومات': '📖',
  'الخطط': '📝',
  'التقارير والتحليلات': '📊',
  'الأدوية': '💊',
  'المواعيد': '📅',
  'التذكيرات': '⏰',
  'الإنجازات': '🏆',
  'التغذية': '🍽️',
  'التمارين': '🏃',
  'الصحة العامة': '💚',
  'الأعراض': '🤒',
  'حاسبة الأنسولين': '🧮',
  'السجلات الصحية': '📑',
  'التحليلات المتقدمة': '📈',
  'الطبيب': '👨‍⚕️',
  'إدارة المرضى': '👥',
  'الوصفات الطبية': '💊',
  'الملفات السريرية': '📁',
  'الجلسات والاستشارات': '💬',
  'التقارير الطبية': '📄',
  'الإحصائيات': '📊',
  'أخصائي التغذية': '🥗',
  'الخطط الغذائية': '📝',
  'قاعدة البيانات الغذائية': '🍎',
  'التوصيات الغذائية': '💡',
  'التقارير الغذائية': '📊',
  'الإحصائيات الغذائية': '📈',
  'الكوتش': '🏋️',
  'برامج التدريب': '🏋️',
  'التمارين': '💪',
  'تقييمات اللياقة': '📊',
  'الجلسات التدريبية': '🎯',
  'التقارير الرياضية': '📄',
  'الإحصائيات الرياضية': '📈',
  'المسؤول': '⚙️',
  'إدارة المستخدمين': '👥',
  'سجلات التدقيق': '📋',
  'إعدادات النظام': '🔧',
  'النسخ الاحتياطي': '💾',
  'التواصل': '💬',
  'الدردشة': '💭',
  'المعلومات الشخصية': '👤',
}

export default function DashboardLayout() {
  const { user, logout } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  
  const links = [
    { to: '/dashboard', label: 'الرئيسية', roles: ['patient','doctor','nutritionist','coach','admin'] },
    { to: '/dashboard/patient', label: 'المريض', roles: ['patient'] },
    { to: '/dashboard/logbook', label: 'سجل المعلومات', roles: ['patient'] },
    { to: '/dashboard/plans', label: 'الخطط', roles: ['patient'] },
    { to: '/dashboard/patient/reports', label: 'التقارير والتحليلات', roles: ['patient'] },
    { to: '/dashboard/patient/medications', label: 'الأدوية', roles: ['patient'] },
    { to: '/dashboard/patient/appointments', label: 'المواعيد', roles: ['patient'] },
    { to: '/dashboard/patient/reminders', label: 'التذكيرات', roles: ['patient'] },
    { to: '/dashboard/patient/achievements', label: 'الإنجازات', roles: ['patient'] },
    { to: '/dashboard/patient/nutrition', label: 'التغذية', roles: ['patient'] },
    { to: '/dashboard/patient/exercise', label: 'التمارين', roles: ['patient'] },
    { to: '/dashboard/patient/health', label: 'الصحة العامة', roles: ['patient'] },
    { to: '/dashboard/patient/symptoms', label: 'الأعراض', roles: ['patient'] },
    { to: '/dashboard/patient/insulin-calculator', label: 'حاسبة الأنسولين', roles: ['patient'] },
    { to: '/dashboard/patient/health-records', label: 'السجلات الصحية', roles: ['patient'] },
    { to: '/dashboard/patient/advanced-analytics', label: 'التحليلات المتقدمة', roles: ['patient'] },
    { to: '/dashboard/doctor', label: 'الطبيب', roles: ['doctor'] },
    { to: '/dashboard/doctor/patients', label: 'إدارة المرضى', roles: ['doctor'] },
    { to: '/dashboard/doctor/prescriptions', label: 'الوصفات الطبية', roles: ['doctor'] },
    { to: '/dashboard/doctor/clinical-files', label: 'الملفات السريرية', roles: ['doctor'] },
    { to: '/dashboard/doctor/sessions', label: 'الجلسات والاستشارات', roles: ['doctor'] },
    { to: '/dashboard/doctor/reports', label: 'التقارير الطبية', roles: ['doctor'] },
    { to: '/dashboard/doctor/statistics', label: 'الإحصائيات', roles: ['doctor'] },
    { to: '/dashboard/nutritionist', label: 'أخصائي التغذية', roles: ['nutritionist'] },
    { to: '/dashboard/nutritionist/plans', label: 'الخطط الغذائية', roles: ['nutritionist'] },
    { to: '/dashboard/nutritionist/food-database', label: 'قاعدة البيانات الغذائية', roles: ['nutritionist'] },
    { to: '/dashboard/nutritionist/recommendations', label: 'التوصيات الغذائية', roles: ['nutritionist'] },
    { to: '/dashboard/nutritionist/reports', label: 'التقارير الغذائية', roles: ['nutritionist'] },
    { to: '/dashboard/nutritionist/statistics', label: 'الإحصائيات الغذائية', roles: ['nutritionist'] },
    { to: '/dashboard/coach', label: 'الكوتش', roles: ['coach'] },
    { to: '/dashboard/coach/programs', label: 'برامج التدريب', roles: ['coach'] },
    { to: '/dashboard/coach/exercises', label: 'التمارين', roles: ['coach'] },
    { to: '/dashboard/coach/evaluations', label: 'تقييمات اللياقة', roles: ['coach'] },
    { to: '/dashboard/coach/sessions', label: 'الجلسات التدريبية', roles: ['coach'] },
    { to: '/dashboard/coach/reports', label: 'التقارير الرياضية', roles: ['coach'] },
    { to: '/dashboard/coach/statistics', label: 'الإحصائيات الرياضية', roles: ['coach'] },
    { to: '/dashboard/admin', label: 'المسؤول', roles: ['admin'] },
    { to: '/dashboard/admin/users', label: 'إدارة المستخدمين', roles: ['admin'] },
    { to: '/dashboard/admin/reports', label: 'التقارير والإحصائيات', roles: ['admin'] },
    { to: '/dashboard/admin/audit', label: 'سجلات التدقيق', roles: ['admin'] },
    { to: '/dashboard/admin/system', label: 'إعدادات النظام', roles: ['admin'] },
    { to: '/dashboard/admin/backup', label: 'النسخ الاحتياطي', roles: ['admin'] },
    { to: '/dashboard/community', label: 'التواصل', roles: ['patient','doctor','nutritionist','coach'] },
    { to: '/dashboard/settings', label: 'المعلومات الشخصية', roles: ['patient','doctor','nutritionist','coach','admin'] },
  ].filter((l) => !user || l.roles.includes(user.role))

  // Close sidebar when route changes on mobile
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 768) {
        setSidebarOpen(false)
      }
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen)
  }

  const closeSidebar = () => {
    setSidebarOpen(false)
  }

  return (
    <div className="dashboard-container">
      <button 
        className="dashboard-mobile-menu-btn"
        onClick={toggleSidebar}
        aria-label="Toggle menu"
      >
        {sidebarOpen ? '✕' : '☰'}
      </button>
      
      <div 
        className={`dashboard-sidebar-overlay ${sidebarOpen ? 'active' : ''}`}
        onClick={closeSidebar}
      />
      
      <div className="dashboard-layout">
        <aside className={`dashboard-sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="dashboard-user-info">
            <div className="dashboard-user-avatar">
              {user?.profileImage ? (
                <img 
                  src={user.profileImage} 
                  alt={user?.name || 'المستخدم'} 
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.parentElement.textContent = (user?.name || user?.email || 'U').charAt(0).toUpperCase();
                  }}
                />
              ) : (
                (user?.name || user?.email || 'U').charAt(0).toUpperCase()
              )}
            </div>
            <div className="dashboard-user-details">
              <div className="dashboard-user-name">{user?.name || 'مستخدم'}</div>
              <div className="dashboard-user-email">{user?.email || ''}</div>
            </div>
          </div>
          <nav className="dashboard-nav">
            {links.map((l, index) => (
              <NavLink 
                key={l.to} 
                to={l.to} 
                end={l.to === '/dashboard'}
                className={({ isActive }) => `dashboard-nav-link ${isActive ? 'active' : ''}`}
                style={{ animationDelay: `${0.1 * index}s` }}
                onClick={(e) => {
                  // Ensure user is authenticated before navigation
                  if (!user) {
                    e.preventDefault()
                    window.location.href = '/auth'
                    return
                  }
                  // Ensure user role matches
                  if (l.roles && !l.roles.includes(user.role)) {
                    e.preventDefault()
                    console.warn(`User role ${user.role} does not match required roles for ${l.to}`)
                    return
                  }
                  closeSidebar()
                }}
              >
                <span>{navIcons[l.label] || '•'}</span>
                <span>{l.label}</span>
              </NavLink>
            ))}
          </nav>
          <div className="dashboard-logout-btn">
            <button className="dashboard-button" style={{ width: '100%' }} onClick={logout}>تسجيل الخروج</button>
          </div>
        </aside>
        <main className="dashboard-main">
          <div className="dashboard-content">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}


