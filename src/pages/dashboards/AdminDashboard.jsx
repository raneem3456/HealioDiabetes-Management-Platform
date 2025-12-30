import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import StatCard from '../../components/StatCard'

export default function AdminDashboard() {
  const location = useLocation()
  const navigate = useNavigate()
  const [overview, setOverview] = useState(null)
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [pending, setPending] = useState([])
  const [assignments, setAssignments] = useState([])
  const [message, setMessage] = useState(null)
  const [health, setHealth] = useState(null)
  const [adminSettings, setAdminSettings] = useState({ allowRegistration: true, maintenanceMode: false, auditLogging: false, interface: { language: 'ar', theme: 'light' } })
  const [savingSettings, setSavingSettings] = useState(false)
  const [auditLogs, setAuditLogs] = useState([])
  const [systemInfo, setSystemInfo] = useState(null)
  
  // Search and filter states
  const [userSearch, setUserSearch] = useState('')
  const [userRoleFilter, setUserRoleFilter] = useState('all')
  const [userDisabledFilter, setUserDisabledFilter] = useState('all')
  const [editingUser, setEditingUser] = useState(null)
  
  // Audit log filters
  const [logActionFilter, setLogActionFilter] = useState('all')
  const [logFromDate, setLogFromDate] = useState('')
  const [logToDate, setLogToDate] = useState('')
  
  // Determine active tab based on URL
  const getActiveTab = (path) => {
    if (path.includes('/admin/users')) return 'users'
    if (path.includes('/admin/reports')) return 'reports'
    if (path.includes('/admin/audit')) return 'logs'
    if (path.includes('/admin/system')) return 'system'
    if (path.includes('/admin/backup')) return 'backup'
    return 'overview'
  }
  const [activeTab, setActiveTab] = useState(() => getActiveTab(location.pathname))
  
  // Update active tab when route changes
  useEffect(() => {
    setActiveTab(getActiveTab(location.pathname))
  }, [location.pathname])

  const refreshStats = () => {
    fetch('/api/admin/stats')
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data) => {
        console.log('Stats data received:', data);
        setStats(data);
      })
      .catch((err) => {
        console.error('Error fetching stats:', err);
        // Set default empty stats instead of null
        setStats({
          users: 0,
          patients: 0,
          doctors: 0,
          nutritionists: 0,
          coaches: 0,
          pendingProfessionals: 0,
          activeAssignments: 0,
          totalPrescriptions: 0,
          totalLabOrders: 0,
          totalDietPlans: 0,
          totalCoachPrograms: 0,
          totalMealLogs: 0,
          totalInsulinLogs: 0,
          totalActivityLogs: 0
        });
      });
  }

  const refresh = () => {
    fetch('/api/admin/overview')
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then(setOverview)
      .catch((err) => {
        console.error('Error fetching overview:', err);
        setOverview({ error: true });
      });
    
    refreshStats();
    
    fetchAllUsers();
    fetch('/api/admin/pending-professionals').then((r) => r.json()).then(setPending).catch(() => setPending([]));
    fetch('/api/admin/assignments').then((r) => r.json()).then(setAssignments).catch(() => setAssignments([]));
    fetch('/api/health').then((r) => r.json()).then(setHealth).catch(() => setHealth({ status: 'error' }));
    fetch('/api/admin/settings').then((r) => r.json()).then(setAdminSettings).catch(() => {});
    fetchAuditLogs();
    fetch('/api/admin/system-info').then((r) => r.json()).then(setSystemInfo).catch(() => setSystemInfo(null));
  }
  
  const fetchAllUsers = () => {
    // Fetch all users without filters for overview tab
    fetch('/api/admin/users').then((r) => r.json()).then(setUsers).catch(() => setUsers([]))
  }
  
  const fetchUsers = () => {
    const params = new URLSearchParams()
    if (userSearch) params.append('search', userSearch)
    if (userRoleFilter !== 'all') params.append('role', userRoleFilter)
    if (userDisabledFilter !== 'all') params.append('disabled', userDisabledFilter === 'disabled')
    fetch(`/api/admin/users?${params.toString()}`).then((r) => r.json()).then(setUsers).catch(() => setUsers([]))
  }
  
  const fetchAuditLogs = () => {
    const params = new URLSearchParams({ limit: '50' })
    if (logActionFilter !== 'all') params.append('action', logActionFilter)
    if (logFromDate) params.append('fromDate', logFromDate)
    if (logToDate) params.append('toDate', logToDate)
    fetch(`/api/admin/audit-logs?${params.toString()}`).then((r) => r.json()).then(setAuditLogs).catch(() => setAuditLogs([]))
  }

  useEffect(() => { refresh() }, [])
  useEffect(() => { fetchUsers() }, [userSearch, userRoleFilter, userDisabledFilter])
  useEffect(() => { fetchAuditLogs() }, [logActionFilter, logFromDate, logToDate])

  const approveProfessional = async (email) => {
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(email)}/approve`, { method: 'POST' })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data?.error || 'فشل قبول المهني')
      }
      setMessage({ type: 'success', text: 'تمت الموافقة' })
      setTimeout(() => setMessage(null), 3000)
      // Refresh stats immediately after approval
      refreshStats()
      refresh()
    } catch (e) {
      setMessage({ type: 'error', text: e.message })
      setTimeout(() => setMessage(null), 3000)
    }
  }

  const createAssignment = async (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const payload = {
      patientEmail: f.get('patientEmail'),
      professionalEmail: f.get('professionalEmail')
    }
    const res = await fetch('/api/admin/assignments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    if (res.ok) {
      e.currentTarget.reset()
      refresh()
      setMessage({ type: 'success', text: 'تم إنشاء الربط' })
      setTimeout(() => setMessage(null), 3000)
    } else {
      const data = await res.json().catch(() => ({}))
      setMessage({ type: 'error', text: data?.error || 'فشل إنشاء الربط' })
      setTimeout(() => setMessage(null), 3000)
    }
  }

  const deleteAssignment = async (patientEmail, professionalEmail) => {
    const res = await fetch('/api/admin/assignments', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ patientEmail, professionalEmail }) })
    if (res.status === 204) {
      refresh()
    }
  }

  const saveAdminSettings = async () => {
    setSavingSettings(true)
    try {
      const res = await fetch('/api/admin/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(adminSettings) })
      if (!res.ok) throw new Error('فشل حفظ الإعدادات')
      const data = await res.json()
      setAdminSettings(data)
      setMessage({ type: 'success', text: 'تم حفظ إعدادات الأدمن' })
      setTimeout(() => setMessage(null), 3000)
    } catch (e) {
      setMessage({ type: 'error', text: e.message })
      setTimeout(() => setMessage(null), 3000)
    } finally {
      setSavingSettings(false)
    }
  }

  const toggleUserDisabled = async (email) => {
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(email)}/toggle-disable`, { method: 'POST' })
      if (!res.ok) throw new Error('فشل تغيير حالة المستخدم')
      refresh()
      setMessage({ type: 'success', text: 'تم تحديث حالة المستخدم' })
      setTimeout(() => setMessage(null), 3000)
    } catch (e) {
      setMessage({ type: 'error', text: e.message })
      setTimeout(() => setMessage(null), 3000)
    }
  }

  const updateUser = async (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const payload = {
      name: f.get('name'),
      profileComplete: f.get('profileComplete') === 'on'
    }
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(editingUser.email)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      if (!res.ok) throw new Error('فشل تحديث المستخدم')
      setEditingUser(null)
      refresh()
      setMessage({ type: 'success', text: 'تم تحديث المستخدم' })
      setTimeout(() => setMessage(null), 3000)
    } catch (e) {
      setMessage({ type: 'error', text: e.message })
      setTimeout(() => setMessage(null), 3000)
    }
  }

  const exportData = (type, format = 'csv') => {
    window.open(`/api/admin/export?type=${type}&format=${format}`, '_blank')
  }

  return (
    <div style={{ direction: 'rtl' }}>
      <h2>لوحة المسؤول</h2>

      {message && (
        <div className={`alert ${message.type}`} style={{ marginBottom: 12 }}>{message.text}</div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, borderBottom: '2px solid var(--border)', flexWrap: 'wrap' }}>
        <button
          className={activeTab === 'overview' ? 'btn-primary' : 'btn-secondary'}
          onClick={() => { setActiveTab('overview'); navigate('/dashboard/admin') }}
          style={{ borderBottom: 'none', borderRadius: '0', borderBottomLeftRadius: '4px', borderBottomRightRadius: '4px' }}
        >
          نظرة عامة
        </button>
        <button
          className={activeTab === 'users' ? 'btn-primary' : 'btn-secondary'}
          onClick={() => { setActiveTab('users'); navigate('/dashboard/admin/users') }}
          style={{ borderBottom: 'none', borderRadius: '0', borderBottomLeftRadius: '4px', borderBottomRightRadius: '4px' }}
        >
          المستخدمون
        </button>
        <button
          className={activeTab === 'reports' ? 'btn-primary' : 'btn-secondary'}
          onClick={() => { setActiveTab('reports'); navigate('/dashboard/admin/reports') }}
          style={{ borderBottom: 'none', borderRadius: '0', borderBottomLeftRadius: '4px', borderBottomRightRadius: '4px' }}
        >
          التقارير والإحصائيات
        </button>
        <button
          className={activeTab === 'logs' ? 'btn-primary' : 'btn-secondary'}
          onClick={() => { setActiveTab('logs'); navigate('/dashboard/admin/audit') }}
          style={{ borderBottom: 'none', borderRadius: '0', borderBottomLeftRadius: '4px', borderBottomRightRadius: '4px' }}
        >
          السجلات
        </button>
        <button
          className={activeTab === 'system' ? 'btn-primary' : 'btn-secondary'}
          onClick={() => { setActiveTab('system'); navigate('/dashboard/admin/system') }}
          style={{ borderBottom: 'none', borderRadius: '0', borderBottomLeftRadius: '4px', borderBottomRightRadius: '4px' }}
        >
          معلومات النظام
        </button>
        <button
          className={activeTab === 'backup' ? 'btn-primary' : 'btn-secondary'}
          onClick={() => { setActiveTab('backup'); navigate('/dashboard/admin/backup') }}
          style={{ borderBottom: 'none', borderRadius: '0', borderBottomLeftRadius: '4px', borderBottomRightRadius: '4px' }}
        >
          النسخ الاحتياطي
        </button>
      </div>

      {activeTab === 'overview' && (
        <>

      {/* Overview and Stats */}
      <div className="surface-card" style={{ padding: 16, marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h3 style={{ margin: 0 }}>لمحة سريعة</h3>
          <button className="btn-secondary" onClick={refresh} style={{ fontSize: 14, padding: '6px 12px' }}>🔄 تحديث</button>
        </div>
        {stats !== null ? (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(120px, 1fr))', gap: 12, marginBottom: 16 }}>
              <StatCard title="المستخدمون" value={stats.users ?? 0} />
              <StatCard title="المرضى" value={stats.patients ?? 0} />
              <StatCard title="الأطباء" value={stats.doctors ?? 0} />
              <StatCard title="التغذية" value={stats.nutritionists ?? 0} />
              <StatCard title="الكوتش" value={stats.coaches ?? 0} />
              <StatCard title="قيد الموافقة" value={stats.pendingProfessionals ?? 0} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(120px, 1fr))', gap: 12, marginBottom: 12 }}>
              <StatCard title="الارتباطات النشطة" value={stats.activeAssignments ?? 0} />
              <StatCard title="الوصفات الطبية" value={stats.totalPrescriptions ?? 0} />
              <StatCard title="طلبات المختبر" value={stats.totalLabOrders ?? 0} />
              <StatCard title="خطط التغذية" value={stats.totalDietPlans ?? 0} />
              <StatCard title="برامج التدريب" value={stats.totalCoachPrograms ?? 0} />
              <StatCard title="سجلات الوجبات" value={stats.totalMealLogs ?? 0} />
            </div>
          </>
        ) : (
          <div className="helper" style={{ textAlign: 'center', padding: 20 }}>
            جارٍ تحميل البيانات...
            <div style={{ marginTop: 8 }}>
              <button className="btn-secondary" onClick={refresh} style={{ fontSize: 12 }}>إعادة المحاولة</button>
            </div>
          </div>
        )}
        <div style={{ marginTop: 12, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="helper">حالة السيرفر:</span>
          <span style={{ padding: '4px 10px', borderRadius: 999, background: (health?.status === 'ok') ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)', color: (health?.status === 'ok') ? '#059669' : '#ef4444' }}>
            {(health?.status === 'ok') ? 'متصل' : 'غير متصل'}
          </span>
          {overview?.timestamp && (
            <>
              <span className="helper">•</span>
              <span className="helper">آخر تحديث: {new Date(overview.timestamp).toLocaleString('ar-SA')}</span>
            </>
          )}
          {overview?.uptime && (
            <>
              <span className="helper">•</span>
              <span className="helper">وقت التشغيل: {overview.uptime}</span>
            </>
          )}
        </div>
      </div>

      {/* Admin Settings */}
      <div className="surface-card" style={{ padding: 16, marginBottom: 16 }}>
        <h3>إعدادات الأدمن</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>السماح بالتسجيل</span>
              <label style={{ position: 'relative', display: 'inline-block', width: 48, height: 24, cursor: 'pointer' }}>
                <input type="checkbox" checked={!!adminSettings.allowRegistration} onChange={(e) => setAdminSettings(s => ({ ...s, allowRegistration: e.target.checked }))} style={{ opacity: 0, width: 0, height: 0 }} />
                <span style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: adminSettings.allowRegistration ? 'var(--primary)' : '#ccc', borderRadius: 24, transition: '0.3s' }}>
                  <span style={{ position: 'absolute', height: 18, width: 18, left: adminSettings.allowRegistration ? 26 : 3, bottom: 3, background: '#fff', borderRadius: '50%', transition: '0.3s' }} />
                </span>
              </label>
            </div>
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>وضع الصيانة</span>
              <label style={{ position: 'relative', display: 'inline-block', width: 48, height: 24, cursor: 'pointer' }}>
                <input type="checkbox" checked={!!adminSettings.maintenanceMode} onChange={(e) => setAdminSettings(s => ({ ...s, maintenanceMode: e.target.checked }))} style={{ opacity: 0, width: 0, height: 0 }} />
                <span style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: adminSettings.maintenanceMode ? 'var(--primary)' : '#ccc', borderRadius: 24, transition: '0.3s' }}>
                  <span style={{ position: 'absolute', height: 18, width: 18, left: adminSettings.maintenanceMode ? 26 : 3, bottom: 3, background: '#fff', borderRadius: '50%', transition: '0.3s' }} />
                </span>
              </label>
            </div>
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>تفعيل سجل التدقيق</span>
              <label style={{ position: 'relative', display: 'inline-block', width: 48, height: 24, cursor: 'pointer' }}>
                <input type="checkbox" checked={!!adminSettings.auditLogging} onChange={(e) => setAdminSettings(s => ({ ...s, auditLogging: e.target.checked }))} style={{ opacity: 0, width: 0, height: 0 }} />
                <span style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: adminSettings.auditLogging ? 'var(--primary)' : '#ccc', borderRadius: 24, transition: '0.3s' }}>
                  <span style={{ position: 'absolute', height: 18, width: 18, left: adminSettings.auditLogging ? 26 : 3, bottom: 3, background: '#fff', borderRadius: '50%', transition: '0.3s' }} />
                </span>
              </label>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
          <div>
            <label>اللغة</label>
            <select className="select" value={adminSettings.interface?.language || 'ar'} onChange={(e) => setAdminSettings(s => ({ ...s, interface: { ...s.interface, language: e.target.value } }))}>
              <option value="ar">العربية</option>
              <option value="en">English</option>
            </select>
          </div>
          <div>
            <label>المظهر</label>
            <select className="select" value={adminSettings.interface?.theme || 'light'} onChange={(e) => setAdminSettings(s => ({ ...s, interface: { ...s.interface, theme: e.target.value } }))}>
              <option value="light">فاتح</option>
              <option value="dark">داكن</option>
              <option value="auto">تلقائي</option>
            </select>
          </div>
          <button className="btn-primary" onClick={saveAdminSettings} disabled={savingSettings} style={{ alignSelf: 'flex-end' }}>{savingSettings ? 'جارٍ الحفظ...' : 'حفظ الإعدادات'}</button>
        </div>
      </div>

      {/* Pending Professionals */}
      <div className="surface-card" style={{ padding: 16, marginBottom: 16 }}>
        <h3>مهنيون بانتظار الموافقة</h3>
        {pending.length === 0 ? (
          <div className="helper">لا يوجد طلبات حالياً</div>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {pending.map(p => (
              <li key={p.email} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong>{p.name}</strong> — {p.role} — {p.email}
                </div>
                <button className="btn-primary" onClick={() => approveProfessional(p.email)}>موافقة</button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Assignments */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className="surface-card" style={{ padding: 16 }}>
          <h3>الربط بين مرضى ومهنيين</h3>
          <form onSubmit={createAssignment} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8, alignItems: 'end' }}>
            <div>
              <label>بريد المريض</label>
              <input className="input" name="patientEmail" type="email" required />
            </div>
            <div>
              <label>بريد المهني</label>
              <input className="input" name="professionalEmail" type="email" required />
            </div>
            <button className="submit-btn" type="submit">إنشاء</button>
          </form>
          <div style={{ marginTop: 12 }}>
            {assignments.length === 0 ? (
              <div className="helper">لا توجد ارتباطات</div>
            ) : (
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {assignments.slice().reverse().map(a => (
                  <li key={`${a.patientEmail}-${a.professionalEmail}-${a.professionalRole}`} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <strong>{a.professionalRole}</strong> — {a.professionalEmail} ⇄ {a.patientEmail}
                      <div className="helper">{new Date(a.assignedAt).toLocaleString('ar-SA')}</div>
                    </div>
                    <button className="btn-secondary" onClick={() => deleteAssignment(a.patientEmail, a.professionalEmail)}>إزالة</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Users */}
        <div className="surface-card" style={{ padding: 16 }}>
          <h3>المستخدمون</h3>
          <div style={{ maxHeight: 360, overflow: 'auto' }}>
            {users.length === 0 ? (
              <div className="helper">لا يوجد مستخدمون بعد</div>
            ) : (
              <table className="table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th align="right">الاسم</th>
                    <th align="right">البريد</th>
                    <th align="right">الدور</th>
                    <th align="right">الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.email}>
                      <td>{u.name}</td>
                      <td>{u.email}</td>
                      <td>{u.role}</td>
                      <td>{u.profileComplete ? 'مكتمل' : 'غير مكتمل'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          {users.length > 0 && (
            <button className="btn-secondary" style={{ marginTop: 12 }}
              onClick={() => {
                const header = ['name','email','role','profileComplete']
                const rows = users.map(u => [u.name, u.email, u.role, u.profileComplete])
                const csv = [header, ...rows].map(r => r.map(x => `"${String(x).replace(/"/g,'""')}"`).join(',')).join('\n')
                const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
                const a = document.createElement('a'); a.href = url; a.download = 'users.csv'; a.click(); URL.revokeObjectURL(url)
              }}>تصدير CSV</button>
          )}
        </div>
      </div>

        </>
      )}

      {activeTab === 'users' && (
        <>
          {/* Users Management with Search and Filters */}
          <div className="surface-card" style={{ padding: 16, marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3>إدارة المستخدمين</h3>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn-secondary" onClick={() => exportData('users', 'csv')}>تصدير CSV</button>
                <button className="btn-secondary" onClick={() => exportData('users', 'json')}>تصدير JSON</button>
                <button className="btn-secondary" onClick={() => exportData('stats', 'json')}>تصدير الإحصائيات</button>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 12, marginBottom: 16 }}>
              <input
                className="input"
                placeholder="بحث بالاسم أو البريد الإلكتروني..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
              />
              <select className="select" value={userRoleFilter} onChange={(e) => setUserRoleFilter(e.target.value)}>
                <option value="all">جميع الأدوار</option>
                <option value="patient">مرضى</option>
                <option value="doctor">أطباء</option>
                <option value="nutritionist">أخصائي تغذية</option>
                <option value="coach">كوتش</option>
                <option value="admin">أدمن</option>
              </select>
              <select className="select" value={userDisabledFilter} onChange={(e) => setUserDisabledFilter(e.target.value)}>
                <option value="all">جميع الحالات</option>
                <option value="active">نشط</option>
                <option value="disabled">معطل</option>
              </select>
            </div>
            <div style={{ maxHeight: 500, overflow: 'auto' }}>
              {users.length === 0 ? (
                <div className="helper">لا يوجد مستخدمون</div>
              ) : (
                <table className="table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th align="right">الاسم</th>
                      <th align="right">البريد</th>
                      <th align="right">الدور</th>
                      <th align="right">الحالة</th>
                      <th align="right">الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.email} style={{ opacity: u.disabled ? 0.6 : 1 }}>
                        <td>{u.name}</td>
                        <td>{u.email}</td>
                        <td>{u.role}</td>
                        <td>
                          {u.disabled ? <span style={{ color: '#ef4444' }}>معطل</span> : <span style={{ color: '#22c55e' }}>نشط</span>}
                          {u.profileComplete ? ' ✓' : ' ✗'}
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button className="btn-secondary" onClick={() => setEditingUser(u)} style={{ fontSize: 12, padding: '4px 8px' }}>تعديل</button>
                            <button
                              className={u.disabled ? 'btn-primary' : 'btn-secondary'}
                              onClick={() => toggleUserDisabled(u.email)}
                              style={{ fontSize: 12, padding: '4px 8px' }}
                            >
                              {u.disabled ? 'تفعيل' : 'تعطيل'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </>
      )}

      {activeTab === 'logs' && (
        <>
          {/* Audit Logs with Filters */}
          <div className="surface-card" style={{ padding: 16, marginTop: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3>سجل التدقيق</h3>
              <button className="btn-secondary" onClick={() => { setLogActionFilter('all'); setLogFromDate(''); setLogToDate(''); }}>مسح الفلاتر</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 16 }}>
              <select className="select" value={logActionFilter} onChange={(e) => setLogActionFilter(e.target.value)}>
                <option value="all">جميع الإجراءات</option>
                <option value="approve_professional">موافقة مهني</option>
                <option value="delete_user">حذف مستخدم</option>
                <option value="create_assignment">إنشاء ربط</option>
                <option value="delete_assignment">حذف ربط</option>
                <option value="update_user">تحديث مستخدم</option>
                <option value="update_settings">تحديث إعدادات</option>
                <option value="disable_user">تعطيل مستخدم</option>
                <option value="enable_user">تفعيل مستخدم</option>
              </select>
              <input
                className="input"
                type="date"
                placeholder="من تاريخ"
                value={logFromDate}
                onChange={(e) => setLogFromDate(e.target.value)}
              />
              <input
                className="input"
                type="date"
                placeholder="إلى تاريخ"
                value={logToDate}
                onChange={(e) => setLogToDate(e.target.value)}
              />
            </div>
            {auditLogs.length === 0 ? (
              <div className="helper">لا يوجد سجلات</div>
            ) : (
              <div style={{ maxHeight: 500, overflow: 'auto' }}>
                <table className="table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th align="right">الوقت</th>
                      <th align="right">الإجراء</th>
                      <th align="right">التفاصيل</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLogs.map(log => (
                      <tr key={log.id}>
                        <td>{new Date(log.ts).toLocaleString('ar-SA')}</td>
                        <td>{log.action}</td>
                        <td className="helper" style={{ fontSize: 12 }}>{Object.keys(log.details || {}).map(k => `${k}: ${String(log.details[k])}`).join(' • ')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {activeTab === 'reports' && (
        <>
          {/* Reports and Statistics */}
          <div className="surface-card" style={{ padding: 16, marginBottom: 16 }}>
            <h3>التقارير والإحصائيات</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginTop: 16 }}>
              <button className="btn-primary" onClick={() => exportData('users', 'csv')} style={{ padding: '16px', fontSize: '16px' }}>
                📊 تصدير بيانات المستخدمين
              </button>
              <button className="btn-primary" onClick={() => exportData('stats', 'json')} style={{ padding: '16px', fontSize: '16px' }}>
                📈 تصدير الإحصائيات
              </button>
              <button className="btn-primary" onClick={() => exportData('logs', 'csv')} style={{ padding: '16px', fontSize: '16px' }}>
                📝 تصدير السجلات
              </button>
            </div>
            {stats && (
              <div style={{ marginTop: 24 }}>
                <h4 style={{ marginBottom: 16 }}>ملخص الإحصائيات</h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
                  <StatCard title="إجمالي المستخدمين" value={stats.users ?? 0} />
                  <StatCard title="المرضى" value={stats.patients ?? 0} />
                  <StatCard title="الأطباء" value={stats.doctors ?? 0} />
                  <StatCard title="أخصائي التغذية" value={stats.nutritionists ?? 0} />
                  <StatCard title="الكوتش" value={stats.coaches ?? 0} />
                  <StatCard title="الارتباطات النشطة" value={stats.activeAssignments ?? 0} />
                  <StatCard title="الوصفات الطبية" value={stats.totalPrescriptions ?? 0} />
                  <StatCard title="سجلات الوجبات" value={stats.totalMealLogs ?? 0} />
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {activeTab === 'system' && (
        <>
          {/* System Information */}
          <div className="surface-card" style={{ padding: 16, marginBottom: 16 }}>
            <h3>معلومات النظام</h3>
            {systemInfo ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, marginTop: 16 }}>
                <div>
                  <h4>معلومات الخادم</h4>
                  <table className="table" style={{ width: '100%' }}>
                    <tbody>
                      <tr><td>إصدار Node.js</td><td><strong>{systemInfo.nodeVersion}</strong></td></tr>
                      <tr><td>المنصة</td><td><strong>{systemInfo.platform}</strong></td></tr>
                      <tr><td>وقت التشغيل</td><td><strong>{systemInfo.uptimeFormatted}</strong></td></tr>
                      <tr><td>الذاكرة المستخدمة</td><td><strong>{systemInfo.memory.heapUsed} MB</strong></td></tr>
                      <tr><td>إجمالي الذاكرة</td><td><strong>{systemInfo.memory.heapTotal} MB</strong></td></tr>
                      <tr><td>الذاكرة المخصصة</td><td><strong>{systemInfo.memory.rss} MB</strong></td></tr>
                    </tbody>
                  </table>
                </div>
                <div>
                  <h4>حالة النظام</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div style={{ padding: 12, background: 'var(--surface)', borderRadius: 8 }}>
                      <div style={{ fontSize: 14, opacity: 0.7 }}>حالة السيرفر</div>
                      <div style={{ fontSize: 18, fontWeight: 700, color: (health?.status === 'ok') ? '#22c55e' : '#ef4444' }}>
                        {(health?.status === 'ok') ? 'متصل' : 'غير متصل'}
                      </div>
                    </div>
                    <div style={{ padding: 12, background: 'var(--surface)', borderRadius: 8 }}>
                      <div style={{ fontSize: 14, opacity: 0.7 }}>آخر تحديث</div>
                      <div style={{ fontSize: 18, fontWeight: 700 }}>
                        {systemInfo.timestamp ? new Date(systemInfo.timestamp).toLocaleString('ar-SA') : '-'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="helper">جارٍ تحميل معلومات النظام...</div>
            )}
          </div>
        </>
      )}

      {activeTab === 'backup' && (
        <>
          {/* Backup Management */}
          <div className="surface-card" style={{ padding: 16, marginBottom: 16 }}>
            <h3>النسخ الاحتياطي</h3>
            <div style={{ marginTop: 16 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, marginBottom: 24 }}>
                <div className="surface-card" style={{ padding: 20 }}>
                  <h4 style={{ marginBottom: 12 }}>إنشاء نسخة احتياطية</h4>
                  <p style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 16 }}>
                    قم بإنشاء نسخة احتياطية كاملة من قاعدة البيانات والإعدادات
                  </p>
                  <button
                    className="btn-primary"
                    onClick={async () => {
                      try {
                        setMessage({ type: 'info', text: 'جاري إنشاء النسخة الاحتياطية...' })
                        const response = await fetch('/api/admin/backup', { method: 'POST' })
                        if (response.ok) {
                          const blob = await response.blob()
                          const url = window.URL.createObjectURL(blob)
                          const a = document.createElement('a')
                          a.href = url
                          a.download = `backup_${new Date().toISOString().split('T')[0]}.json`
                          a.click()
                          window.URL.revokeObjectURL(url)
                          setMessage({ type: 'success', text: 'تم إنشاء النسخة الاحتياطية بنجاح!' })
                          setTimeout(() => setMessage(null), 3000)
                        } else {
                          throw new Error('فشل إنشاء النسخة الاحتياطية')
                        }
                      } catch (error) {
                        setMessage({ type: 'error', text: error.message || 'حدث خطأ أثناء إنشاء النسخة الاحتياطية' })
                        setTimeout(() => setMessage(null), 3000)
                      }
                    }}
                    style={{ width: '100%' }}
                  >
                    💾 إنشاء نسخة احتياطية
                  </button>
                </div>
                <div className="surface-card" style={{ padding: 20 }}>
                  <h4 style={{ marginBottom: 12 }}>استعادة نسخة احتياطية</h4>
                  <p style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 16 }}>
                    استعد البيانات من ملف نسخة احتياطية
                  </p>
                  <input
                    type="file"
                    accept=".json"
                    onChange={async (e) => {
                      const file = e.target.files?.[0]
                      if (!file) return
                      if (!confirm('هل أنت متأكد من استعادة هذه النسخة الاحتياطية؟ سيتم استبدال البيانات الحالية.')) {
                        e.target.value = ''
                        return
                      }
                      try {
                        setMessage({ type: 'info', text: 'جاري استعادة النسخة الاحتياطية...' })
                        const formData = new FormData()
                        formData.append('backup', file)
                        const response = await fetch('/api/admin/restore', {
                          method: 'POST',
                          body: formData
                        })
                        if (response.ok) {
                          setMessage({ type: 'success', text: 'تم استعادة النسخة الاحتياطية بنجاح!' })
                          setTimeout(() => {
                            setMessage(null)
                            window.location.reload()
                          }, 2000)
                        } else {
                          throw new Error('فشل استعادة النسخة الاحتياطية')
                        }
                      } catch (error) {
                        setMessage({ type: 'error', text: error.message || 'حدث خطأ أثناء استعادة النسخة الاحتياطية' })
                        setTimeout(() => setMessage(null), 3000)
                      } finally {
                        e.target.value = ''
                      }
                    }}
                    style={{ width: '100%', padding: '8px', marginBottom: 12 }}
                  />
                </div>
              </div>
              <div className="helper" style={{ padding: 16, background: 'rgba(245, 158, 11, 0.1)', borderRadius: 8 }}>
                <strong>⚠️ تنبيه:</strong> تأكد من إنشاء نسخة احتياطية قبل إجراء أي تغييرات كبيرة على النظام. 
                النسخ الاحتياطية تحتوي على جميع بيانات المستخدمين والإعدادات.
              </div>
            </div>
          </div>
        </>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }} onClick={() => setEditingUser(null)}>
          <div className="surface-card" style={{ padding: 24, maxWidth: 500, width: '90%' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginBottom: 16 }}>تعديل مستخدم</h3>
            <form onSubmit={updateUser}>
              <div style={{ marginBottom: 12 }}>
                <label>البريد الإلكتروني</label>
                <input className="input" value={editingUser.email} disabled style={{ opacity: 0.6 }} />
              </div>
              <div style={{ marginBottom: 12 }}>
                <label>الاسم</label>
                <input className="input" name="name" defaultValue={editingUser.name} required />
              </div>
              <div style={{ marginBottom: 12 }}>
                <label>
                  <input type="checkbox" name="profileComplete" defaultChecked={editingUser.profileComplete} />
                  الملف الشخصي مكتمل
                </label>
              </div>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                <button type="button" className="btn-secondary" onClick={() => setEditingUser(null)}>إلغاء</button>
                <button type="submit" className="btn-primary">حفظ</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}


