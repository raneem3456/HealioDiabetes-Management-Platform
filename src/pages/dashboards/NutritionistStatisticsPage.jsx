import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import StatCard from '../../components/StatCard'

export default function NutritionistStatisticsPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)

  useEffect(() => {
    if (!user?.email) return
    fetch(`/api/nutritionist/statistics?professionalEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then(setStats)
      .catch(() => setStats(null))
  }, [user?.email])

  return (
    <div style={{ direction: 'rtl' }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 32 }}>الإحصائيات الغذائية</h1>

      {stats ? (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 }}>
            <StatCard
              title="إجمالي المرضى"
              value={stats.totalPatients || 0}
              trend={stats.patientsGrowth || 0}
            />
            <StatCard
              title="الخطط الغذائية"
              value={stats.totalPlans || 0}
              trend={stats.plansGrowth || 0}
            />
            <StatCard
              title="التوصيات"
              value={stats.totalRecommendations || 0}
              trend={stats.recommendationsGrowth || 0}
            />
            <StatCard
              title="متوسط الكربوهيدرات"
              value={`${stats.avgCarbsPerMeal?.toFixed(0) || 0}g`}
              trend={0}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 32 }}>
            <div className="surface-card" style={{ padding: 24 }}>
              <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>معدلات الالتزام</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 14, color: 'var(--muted)' }}>الالتزام بالخطط</span>
                  <span style={{ fontSize: 18, fontWeight: 700, color: '#10b981' }}>
                    {stats.adherenceRate?.toFixed(0) || '--'}%
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 14, color: 'var(--muted)' }}>المرضى النشطون</span>
                  <span style={{ fontSize: 18, fontWeight: 700 }}>
                    {stats.activePatients || 0}
                  </span>
                </div>
              </div>
            </div>

            <div className="surface-card" style={{ padding: 24 }}>
              <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>النشاط هذا الشهر</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 14, color: 'var(--muted)' }}>الخطط المضافة</span>
                  <span style={{ fontSize: 18, fontWeight: 700 }}>
                    {stats.monthlyPlans || 0}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 14, color: 'var(--muted)' }}>التوصيات المرسلة</span>
                  <span style={{ fontSize: 18, fontWeight: 700 }}>
                    {stats.monthlyRecommendations || 0}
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

