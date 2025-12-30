import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import StatCard from '../../components/StatCard'

export default function DoctorStatisticsPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)

  useEffect(() => {
    if (!user?.email) return
    fetch(`/api/doctor/statistics?professionalEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then(setStats)
      .catch(() => setStats(null))
  }, [user?.email])

  return (
    <div style={{ direction: 'rtl' }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 32 }}>الإحصائيات</h1>

      {stats ? (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 }}>
            <StatCard
              title="إجمالي المرضى"
              value={stats.totalPatients || 0}
              trend={stats.patientsGrowth || 0}
            />
            <StatCard
              title="الوصفات الطبية"
              value={stats.totalPrescriptions || 0}
              trend={stats.prescriptionsGrowth || 0}
            />
            <StatCard
              title="طلبات التحليل"
              value={stats.totalLabOrders || 0}
              trend={stats.labOrdersGrowth || 0}
            />
            <StatCard
              title="الجلسات"
              value={stats.totalSessions || 0}
              trend={stats.sessionsGrowth || 0}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 32 }}>
            <div className="surface-card" style={{ padding: 24 }}>
              <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>متوسطات السكر</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 14, color: 'var(--muted)' }}>المتوسط العام</span>
                  <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--primary)' }}>
                    {stats.avgGlucose?.toFixed(0) || '--'} mg/dL
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 14, color: 'var(--muted)' }}>أفضل مريض</span>
                  <span style={{ fontSize: 18, fontWeight: 700 }}>
                    {stats.bestPatientGlucose?.toFixed(0) || '--'} mg/dL
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 14, color: 'var(--muted)' }}>المرضى في النطاق</span>
                  <span style={{ fontSize: 18, fontWeight: 700, color: '#10b981' }}>
                    {stats.patientsInRange || 0} / {stats.totalPatients || 0}
                  </span>
                </div>
              </div>
            </div>

            <div className="surface-card" style={{ padding: 24 }}>
              <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>النشاط هذا الشهر</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 14, color: 'var(--muted)' }}>الوصفات</span>
                  <span style={{ fontSize: 18, fontWeight: 700 }}>
                    {stats.monthlyPrescriptions || 0}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 14, color: 'var(--muted)' }}>الجلسات</span>
                  <span style={{ fontSize: 18, fontWeight: 700 }}>
                    {stats.monthlySessions || 0}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 14, color: 'var(--muted)' }}>طلبات التحليل</span>
                  <span style={{ fontSize: 18, fontWeight: 700 }}>
                    {stats.monthlyLabOrders || 0}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="surface-card" style={{ padding: 24 }}>
            <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>الاتجاهات</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
              <div>
                <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 8 }}>نمو المرضى</div>
                <div style={{ fontSize: 24, fontWeight: 700, color: stats.patientsGrowth > 0 ? '#10b981' : '#ef4444' }}>
                  {stats.patientsGrowth > 0 ? '+' : ''}{stats.patientsGrowth || 0}%
                </div>
              </div>
              <div>
                <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 8 }}>نمو الوصفات</div>
                <div style={{ fontSize: 24, fontWeight: 700, color: stats.prescriptionsGrowth > 0 ? '#10b981' : '#ef4444' }}>
                  {stats.prescriptionsGrowth > 0 ? '+' : ''}{stats.prescriptionsGrowth || 0}%
                </div>
              </div>
              <div>
                <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 8 }}>معدل الالتزام</div>
                <div style={{ fontSize: 24, fontWeight: 700, color: '#10b981' }}>
                  {stats.adherenceRate?.toFixed(0) || '--'}%
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="surface-card" style={{ padding: 40, textAlign: 'center' }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>📊</div>
          <div>جارٍ تحميل الإحصائيات...</div>
        </div>
      )}
    </div>
  )
}

