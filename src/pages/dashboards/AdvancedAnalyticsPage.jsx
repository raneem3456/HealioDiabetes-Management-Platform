import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import StatCard from '../../components/StatCard'
import GlucoseChart from '../../components/GlucoseChart'

export default function AdvancedAnalyticsPage() {
  const { user } = useAuth()
  const [analytics, setAnalytics] = useState(null)
  const [range, setRange] = useState('30d')
  const [glucose, setGlucose] = useState({ unit: 'mg/dL', points: [] })

  useEffect(() => {
    if (!user?.email) return

    fetch(`/api/patient/glucose?range=${range}&patientEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then(setGlucose)
      .catch(() => setGlucose({ unit: 'mg/dL', points: [] }))

    fetch(`/api/patient/analytics/advanced?patientEmail=${encodeURIComponent(user.email)}&range=${range}`)
      .then((r) => r.json())
      .then(setAnalytics)
      .catch(() => setAnalytics(null))
  }, [range, user?.email])

  return (
    <div style={{ direction: 'rtl' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700 }}>التحليلات المتقدمة</h1>
        <select
          className="select"
          value={range}
          onChange={(e) => setRange(e.target.value)}
          style={{ padding: '8px 12px', fontSize: '14px' }}
        >
          <option value="7d">آخر 7 أيام</option>
          <option value="30d">آخر 30 يوم</option>
          <option value="90d">آخر 90 يوم</option>
          <option value="180d">آخر 6 أشهر</option>
          <option value="365d">آخر سنة</option>
        </select>
      </div>

      {analytics ? (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 32 }}>
            <StatCard
              title="متوسط السكر"
              value={`${analytics.avgGlucose?.toFixed(0) || '--'} mg/dL`}
              trend={analytics.glucoseTrend || 0}
            />
            <StatCard
              title="النسبة في النطاق"
              value={`${analytics.timeInRange?.toFixed(0) || '--'}%`}
              trend={analytics.rangeTrend || 0}
            />
            <StatCard
              title="معدل التباين"
              value={`${analytics.variability?.toFixed(0) || '--'}`}
              trend={analytics.variabilityTrend || 0}
            />
            <StatCard
              title="معدل الالتزام"
              value={`${analytics.adherenceRate?.toFixed(0) || '--'}%`}
              trend={analytics.adherenceTrend || 0}
            />
          </div>

          <div className="surface-card" style={{ padding: 24, marginBottom: 32 }}>
            <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>رسم بياني للسكر</h2>
            <GlucoseChart width={800} height={300} data={glucose.points || []} unit={glucose.unit} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 32 }}>
            <div className="surface-card" style={{ padding: 24 }}>
              <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>أنماط الوقت</h3>
              {analytics.timePatterns && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {Object.entries(analytics.timePatterns).map(([time, avg]) => (
                    <div key={time} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>{time}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: '200px', height: '8px', background: 'rgba(0,0,0,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                          <div
                            style={{
                              width: `${Math.min(100, (avg / 200) * 100)}%`,
                              height: '100%',
                              background: avg > 180 ? '#ef4444' : avg < 70 ? '#3b82f6' : '#10b981',
                              transition: 'width 0.3s'
                            }}
                          />
                        </div>
                        <span style={{ fontWeight: 600, minWidth: '60px' }}>{avg.toFixed(0)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="surface-card" style={{ padding: 24 }}>
              <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>التوصيات</h3>
              {analytics.recommendations && analytics.recommendations.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {analytics.recommendations.map((rec, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '12px',
                        background: rec.priority === 'high' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                        borderRadius: '8px',
                        border: `1px solid ${rec.priority === 'high' ? 'rgba(239, 68, 68, 0.3)' : 'rgba(245, 158, 11, 0.3)'}`
                      }}
                    >
                      <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{rec.title}</div>
                      <div style={{ fontSize: 13, color: 'var(--text)' }}>{rec.description}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ padding: '20px', textAlign: 'center', color: 'var(--muted)' }}>
                  لا توجد توصيات حالياً
                </div>
              )}
            </div>
          </div>

          <div className="surface-card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>إحصائيات مفصلة</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
              <div>
                <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 8 }}>أعلى قراءة</div>
                <div style={{ fontSize: 24, fontWeight: 700, color: '#ef4444' }}>
                  {analytics.maxGlucose?.toFixed(0) || '--'} mg/dL
                </div>
              </div>
              <div>
                <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 8 }}>أدنى قراءة</div>
                <div style={{ fontSize: 24, fontWeight: 700, color: '#3b82f6' }}>
                  {analytics.minGlucose?.toFixed(0) || '--'} mg/dL
                </div>
              </div>
              <div>
                <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 8 }}>عدد القراءات</div>
                <div style={{ fontSize: 24, fontWeight: 700 }}>
                  {analytics.totalReadings || 0}
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="surface-card" style={{ padding: 40, textAlign: 'center' }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>📈</div>
          <div>جارٍ تحميل التحليلات...</div>
        </div>
      )}
    </div>
  )
}

