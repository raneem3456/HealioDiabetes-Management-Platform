import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import StatCard from '../../components/StatCard'

export default function CoachStatisticsPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)

  useEffect(() => {
    if (!user?.email) return
    fetch(`/api/coach/statistics?professionalEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then(setStats)
      .catch(() => setStats(null))
  }, [user?.email])

  return (
    <div style={{ direction: 'rtl' }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 32 }}>الإحصائيات الرياضية</h1>

      {stats ? (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 }}>
            <StatCard
              title="إجمالي المرضى"
              value={stats.totalPatients || 0}
              trend={stats.patientsGrowth || 0}
            />
            <StatCard
              title="برامج التدريب"
              value={stats.totalPrograms || 0}
              trend={stats.programsGrowth || 0}
            />
            <StatCard
              title="الجلسات"
              value={stats.totalSessions || 0}
              trend={stats.sessionsGrowth || 0}
            />
            <StatCard
              title="التقييمات"
              value={stats.totalEvaluations || 0}
              trend={stats.evaluationsGrowth || 0}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 32 }}>
            <div className="surface-card" style={{ padding: 24 }}>
              <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>معدلات الالتزام</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 14, color: 'var(--muted)' }}>الالتزام بالبرامج</span>
                  <span style={{ fontSize: 18, fontWeight: 700, color: '#10b981' }}>
                    {stats.adherenceRate?.toFixed(0) || '--'}%
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 14, color: 'var(--muted)' }}>متوسط النشاط الأسبوعي</span>
                  <span style={{ fontSize: 18, fontWeight: 700 }}>
                    {stats.avgWeeklyActivity?.toFixed(0) || '--'} دقيقة
                  </span>
                </div>
              </div>
            </div>

            <div className="surface-card" style={{ padding: 24 }}>
              <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>النشاط هذا الشهر</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 14, color: 'var(--muted)' }}>الجلسات</span>
                  <span style={{ fontSize: 18, fontWeight: 700 }}>
                    {stats.monthlySessions || 0}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 14, color: 'var(--muted)' }}>البرامج الجديدة</span>
                  <span style={{ fontSize: 18, fontWeight: 700 }}>
                    {stats.monthlyPrograms || 0}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 14, color: 'var(--muted)' }}>التقييمات</span>
                  <span style={{ fontSize: 18, fontWeight: 700 }}>
                    {stats.monthlyEvaluations || 0}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="surface-card" style={{ padding: 40, textAlign: 'center' }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>📈</div>
          <div>جارٍ تحميل الإحصائيات...</div>
        </div>
      )}
    </div>
  )
}

