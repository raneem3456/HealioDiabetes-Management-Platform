import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import GlucoseChart from '../../components/GlucoseChart'
import StatCard from '../../components/StatCard'

export default function PatientReportsPage() {
  const { user } = useAuth()
  const [overview, setOverview] = useState(null)
  const [glucose, setGlucose] = useState({ unit: 'mg/dL', points: [] })
  const [range, setRange] = useState('7d')
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (!user?.email) return
    fetch(`/api/patient/overview?patientEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then(setOverview)
      .catch(() => setOverview({ error: true }))
  }, [user?.email])

  useEffect(() => {
    if (!user?.email) return
    fetch(`/api/patient/glucose?range=${range}&patientEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then(setGlucose)
      .catch(() => setGlucose({ unit: 'mg/dL', points: [] }))
  }, [range, user?.email])

  const avgGlucose = overview?.glucose?.avg || 0
  const hba1c = avgGlucose > 0 ? ((avgGlucose + 46.7) / 28.7).toFixed(1) : '0.0'

  return (
    <div style={{ direction: 'rtl' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700 }}>التقارير والتحليلات</h1>
        <div style={{ display: 'flex', gap: 12 }}>
          <select
            className="select"
            value={range}
            onChange={(e) => setRange(e.target.value)}
            style={{ padding: '8px 12px', fontSize: '14px' }}
          >
            <option value="24h">آخر 24 ساعة</option>
            <option value="7d">آخر 7 أيام</option>
            <option value="30d">آخر 30 يوم</option>
          </select>
          <button
            className="btn-secondary"
            onClick={async () => {
              if (!user?.email) return
              try {
                setToast('📥 جاري تصدير البيانات...')
                const response = await fetch(`/api/patient/export/csv?patientEmail=${encodeURIComponent(user.email)}&range=${range}`)
                if (!response.ok) throw new Error('فشل التصدير')
                const blob = await response.blob()
                const url = window.URL.createObjectURL(blob)
                const a = document.createElement('a')
                a.href = url
                a.download = `sugar_data_${range}_${new Date().toISOString().split('T')[0]}.csv`
                a.click()
                window.URL.revokeObjectURL(url)
                setToast('✅ تم تصدير البيانات بنجاح!')
                setTimeout(() => setToast(null), 3000)
              } catch (error) {
                setToast('❌ حدث خطأ أثناء التصدير')
                setTimeout(() => setToast(null), 3000)
              }
            }}
            style={{ padding: '8px 16px', fontSize: '0.9rem' }}
          >
            📥 تصدير CSV
          </button>
          <button
            className="btn-secondary"
            onClick={async () => {
              if (!user?.email) return
              try {
                setToast('📄 جاري إنشاء التقرير...')
                const response = await fetch(`/api/patient/report/pdf?patientEmail=${encodeURIComponent(user.email)}&range=${range}`)
                if (!response.ok) throw new Error('فشل إنشاء التقرير')
                const blob = await response.blob()
                const url = window.URL.createObjectURL(blob)
                const a = document.createElement('a')
                a.href = url
                a.download = `report_${range}_${new Date().toISOString().split('T')[0]}.pdf`
                a.click()
                window.URL.revokeObjectURL(url)
                setToast('✅ تم إنشاء التقرير بنجاح!')
                setTimeout(() => setToast(null), 3000)
              } catch (error) {
                setToast('❌ حدث خطأ أثناء إنشاء التقرير')
                setTimeout(() => setToast(null), 3000)
              }
            }}
            style={{ padding: '8px 16px', fontSize: '0.9rem' }}
          >
            📄 تقرير PDF
          </button>
        </div>
      </div>

      {toast && (
        <div
          style={{
            position: 'fixed',
            top: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            padding: '14px 24px',
            borderRadius: '10px',
            background: toast.includes('✅') ? '#10b981' : '#ef4444',
            color: 'white',
            fontWeight: 600,
            fontSize: '16px',
            zIndex: 9999,
            direction: 'rtl'
          }}
        >
          {toast}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20, marginBottom: 32 }}>
        <StatCard
          title="مستويات السكر في الدم"
          value={`${avgGlucose} mg/dL`}
          trend={avgGlucose > 0 ? 5 : 0}
          hint="آخر 7 أيام"
          chart={<GlucoseChart width={280} height={80} data={glucose.points || []} unit={glucose.unit} />}
        />
        <StatCard
          title="HbA1c"
          value={`${hba1c}%`}
          trend={avgGlucose > 0 ? 1 : 0}
          hint="آخر 6 أشهر"
        />
        <StatCard
          title="عدد القراءات"
          value={glucose.points?.length || 0}
          trend={0}
          hint={`في آخر ${range === '24h' ? '24 ساعة' : range === '7d' ? '7 أيام' : '30 يوم'}`}
        />
      </div>

      <div className="surface-card" style={{ padding: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>رسم بياني للسكر</h2>
        <GlucoseChart width={800} height={300} data={glucose.points || []} unit={glucose.unit} />
      </div>
    </div>
  )
}



