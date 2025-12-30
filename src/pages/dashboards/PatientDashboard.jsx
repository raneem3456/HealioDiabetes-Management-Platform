import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import GlucoseChart from '../../components/GlucoseChart'
import StatCard from '../../components/StatCard'
import Reminders from '../../components/Reminders'

export default function PatientDashboard() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [overview, setOverview] = useState(null)
  const [glucose, setGlucose] = useState({ unit: 'mg/dL', points: [] })
  const [logs, setLogs] = useState({ meals: [], insulin: [], activity: [] })
  const [toast, setToast] = useState(null)
  const [range, setRange] = useState('7d')
  const [goals, setGoals] = useState({ carbs: 150, insulin: 4, activity: 30 })
  const [progress, setProgress] = useState({ carbs: { current: 0, target: 150 }, insulin: { current: 0, target: 4 }, activity: { current: 0, target: 30 } })
  const [plans, setPlans] = useState({ treatment: [], dietary: [], exercise: [] })
  const [mood, setMood] = useState(null)
  const [weight, setWeight] = useState(null)
  const [weightHistory, setWeightHistory] = useState([])
  const [moodHistory, setMoodHistory] = useState([])
  const [dailyTips, setDailyTips] = useState(null)
  const [achievements, setAchievements] = useState([])
  const [appointments, setAppointments] = useState([])
  const [glucoseAnalysis, setGlucoseAnalysis] = useState(null)
  const [showAppointmentModal, setShowAppointmentModal] = useState(false)
  const [medications, setMedications] = useState([])
  const [weeklyStats, setWeeklyStats] = useState(null)
  const [monthlyStats, setMonthlyStats] = useState(null)
  const [moodGlucoseCorrelation, setMoodGlucoseCorrelation] = useState(null)
  const [showMedModal, setShowMedModal] = useState(false)
  const [loadingStates, setLoadingStates] = useState({
    meal: false,
    insulin: false,
    activity: false,
    weight: false,
    insulinCalc: false,
    appointment: false,
    mood: false,
    medication: false
  })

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

  const refreshLogs = () => {
    if (!user?.email) return
    fetch(`/api/patient/logs?patientEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then(setLogs)
      .catch(() => setLogs({ meals: [], insulin: [], activity: [] }))
  }

  useEffect(() => { refreshLogs() }, [user?.email]) // eslint-disable-line react-hooks/exhaustive-deps

  const refreshGoals = () => {
    if (!user?.email) return
    fetch(`/api/patient/goals?patientEmail=${encodeURIComponent(user.email)}`).then((r) => r.json()).then(setGoals).catch(() => { })
    fetch(`/api/patient/goals/progress?patientEmail=${encodeURIComponent(user.email)}`).then((r) => r.json()).then(setProgress).catch(() => { })
  }
  useEffect(() => { refreshGoals() }, [user?.email]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (user?.email) {
      fetch(`/api/patient/plans?patientEmail=${encodeURIComponent(user.email)}`)
        .then((r) => r.json())
        .then(setPlans)
        .catch(() => setPlans({ treatment: [], dietary: [], exercise: [] }))

      // Load mood and weight history
      fetch(`/api/patient/logbook?patientEmail=${encodeURIComponent(user.email)}`)
        .then((r) => r.json())
        .then((data) => {
          setMoodHistory(data.moods || [])
          setWeightHistory(data.weight || [])
          if (data.moods && data.moods.length > 0) {
            setMood(data.moods[data.moods.length - 1].mood)
          }
          if (data.weight && data.weight.length > 0) {
            setWeight(data.weight[data.weight.length - 1].value)
          }
        })
        .catch(() => { })

      // Load daily tips
      fetch(`/api/patient/daily-tips?patientEmail=${encodeURIComponent(user.email)}`)
        .then((r) => r.json())
        .then(setDailyTips)
        .catch(() => setDailyTips(null))

      // Load achievements
      fetch(`/api/patient/achievements?patientEmail=${encodeURIComponent(user.email)}`)
        .then((r) => r.json())
        .then(setAchievements)
        .catch(() => setAchievements([]))

      // Load appointments
      fetch(`/api/patient/appointments?patientEmail=${encodeURIComponent(user.email)}`)
        .then((r) => r.json())
        .then(setAppointments)
        .catch(() => setAppointments([]))

      // Load glucose analysis
      fetch(`/api/patient/glucose/analysis?patientEmail=${encodeURIComponent(user.email)}`)
        .then((r) => r.json())
        .then(setGlucoseAnalysis)
        .catch(() => setGlucoseAnalysis(null))

      // Load medications
      fetch(`/api/patient/medications?patientEmail=${encodeURIComponent(user.email)}`)
        .then((r) => r.json())
        .then(setMedications)
        .catch(() => setMedications([]))

      // Load weekly and monthly stats
      fetch(`/api/patient/stats/weekly?patientEmail=${encodeURIComponent(user.email)}`)
        .then((r) => r.json())
        .then(setWeeklyStats)
        .catch(() => setWeeklyStats(null))

      fetch(`/api/patient/stats/monthly?patientEmail=${encodeURIComponent(user.email)}`)
        .then((r) => r.json())
        .then(setMonthlyStats)
        .catch(() => setMonthlyStats(null))

      // Load mood-glucose correlation
      fetch(`/api/patient/analysis/mood-glucose?patientEmail=${encodeURIComponent(user.email)}`)
        .then((r) => r.json())
        .then(setMoodGlucoseCorrelation)
        .catch(() => setMoodGlucoseCorrelation(null))
    }
  }, [user?.email])

  const submitMeal = async (e) => {
    e.preventDefault()
    if (!user?.email || loadingStates.meal) return
    setLoadingStates(prev => ({ ...prev, meal: true }))
    const form = new FormData(e.currentTarget)
    const carbs = Number(form.get('carbs'))
    const note = String(form.get('note') || '')
    if (Number.isNaN(carbs)) {
      setLoadingStates(prev => ({ ...prev, meal: false }))
      return
    }
    try {
      const response = await fetch('/api/patient/logs/meal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ carbs, note, patientEmail: user.email })
      })

      if (!response.ok) {
        const errorText = await response.text().catch(() => 'Unknown error')
        throw new Error(`HTTP ${response.status}: ${errorText}`)
      }

      await response.json().catch(() => { })
      e.currentTarget.reset()
      refreshLogs()
      refreshGoals()
      setToast('✅ تم حفظ الوجبة بنجاح!')
      setTimeout(() => setToast(null), 3000)
    } catch (error) {
      console.error('Error saving meal:', error)
      if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
        setToast('❌ خطأ في الاتصال بالخادم. يرجى المحاولة مرة أخرى.')
      } else {
        setToast('❌ حدث خطأ أثناء حفظ الوجبة')
      }
      setTimeout(() => setToast(null), 3000)
    } finally {
      setLoadingStates(prev => ({ ...prev, meal: false }))
    }
  }

  const submitInsulin = async (e) => {
    e.preventDefault()
    if (!user?.email || loadingStates.insulin) return
    setLoadingStates(prev => ({ ...prev, insulin: true }))
    const form = new FormData(e.currentTarget)
    const units = Number(form.get('units'))
    const type = String(form.get('type') || 'bolus')
    if (Number.isNaN(units)) {
      setLoadingStates(prev => ({ ...prev, insulin: false }))
      return
    }
    try {
      const response = await fetch('/api/patient/logs/insulin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ units, type, patientEmail: user.email })
      })

      if (!response.ok) {
        const errorText = await response.text().catch(() => 'Unknown error')
        throw new Error(`HTTP ${response.status}: ${errorText}`)
      }

      await response.json().catch(() => { })
      e.currentTarget.reset()
      refreshLogs()
      refreshGoals()
      setToast('✅ تم حفظ جرعة الأنسولين بنجاح!')
      setTimeout(() => setToast(null), 3000)
    } catch (error) {
      console.error('Error saving insulin:', error)
      if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
        setToast('❌ خطأ في الاتصال بالخادم. يرجى المحاولة مرة أخرى.')
      } else {
        setToast('❌ حدث خطأ أثناء حفظ جرعة الأنسولين')
      }
      setTimeout(() => setToast(null), 3000)
    } finally {
      setLoadingStates(prev => ({ ...prev, insulin: false }))
    }
  }

  const submitActivity = async (e) => {
    e.preventDefault()
    if (!user?.email || loadingStates.activity) return
    setLoadingStates(prev => ({ ...prev, activity: true }))
    const form = new FormData(e.currentTarget)
    const minutes = Number(form.get('minutes'))
    const kind = String(form.get('kind') || 'walk')
    if (Number.isNaN(minutes)) {
      setLoadingStates(prev => ({ ...prev, activity: false }))
      return
    }

    try {
      const response = await fetch('/api/patient/logs/activity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ minutes, kind, patientEmail: user.email })
      })

      if (!response.ok) {
        const errorText = await response.text().catch(() => 'Unknown error')
        throw new Error(`HTTP ${response.status}: ${errorText}`)
      }

      // Parse response to ensure it's valid JSON
      await response.json().catch(() => { }) // Ignore parsing errors, data is already saved

      e.currentTarget.reset()
      refreshLogs()
      refreshGoals()
      setToast('✅ تم حفظ النشاط بنجاح!')
      setTimeout(() => setToast(null), 3000)
    } catch (error) {
      console.error('Error saving activity:', error)
      // Check if it's a network error or actual API error
      if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
        setToast('❌ خطأ في الاتصال بالخادم. يرجى المحاولة مرة أخرى.')
      } else {
        setToast('❌ حدث خطأ أثناء حفظ النشاط')
      }
      setTimeout(() => setToast(null), 3000)
    } finally {
      setLoadingStates(prev => ({ ...prev, activity: false }))
    }
  }

  const avgGlucose = overview?.glucose?.avg || 0
  const weeklyAvg = avgGlucose || 0
  const hba1c = avgGlucose > 0 ? ((avgGlucose + 46.7) / 28.7).toFixed(1) : '0.0'
  const steps = progress.steps || (progress.activity?.current || 0) * 130 || 0
  const calories = (progress.carbs?.current || 0) * 4 || 0


  return (
    <div style={{ direction: 'rtl' }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 32 }}>لوحة التحكم</h1>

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
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            boxShadow: '0 6px 20px rgba(0,0,0,0.2)',
            animation: 'slideDown 0.3s ease-out',
            zIndex: 9999,
            minWidth: '300px',
            textAlign: 'center',
            direction: 'rtl'
          }}
          role="status"
        >
          <span style={{ fontSize: '20px' }}>{toast.includes('✅') ? '✅' : '❌'}</span>
          <span>{toast.replace('✅', '').replace('❌', '').trim()}</span>
        </div>
      )}

      {/* Health Summary Section */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{
            fontSize: 28,
            fontWeight: 700,
            color: 'white',
            textShadow: '0 2px 10px rgba(0, 0, 0, 0.3)',
            marginBottom: 4
          }}>
            ملخص الصحة
          </h2>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <select
              className="select"
              value={range}
              onChange={(e) => setRange(e.target.value)}
              style={{ padding: '6px 12px', fontSize: '0.9rem' }}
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
                  console.error('Export error:', error)
                  setToast('❌ حدث خطأ أثناء التصدير')
                  setTimeout(() => setToast(null), 3000)
                }
              }}
              style={{ padding: '6px 12px', fontSize: '0.9rem', whiteSpace: 'nowrap' }}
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
                  console.error('Report error:', error)
                  setToast('❌ حدث خطأ أثناء إنشاء التقرير')
                  setTimeout(() => setToast(null), 3000)
                }
              }}
              style={{ padding: '6px 12px', fontSize: '0.9rem', whiteSpace: 'nowrap' }}
            >
              📄 تقرير PDF
            </button>
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
          <StatCard
            title="مستويات السكر في الدم"
            value={`${avgGlucose} mg/dL`}
            trend={avgGlucose > 0 ? 5 : 0}
            hint="آخر 7 أيام"
            chart={<GlucoseChart width={280} height={80} data={glucose.points || []} unit={glucose.unit} />}
          />
          <StatCard
            title="المتوسط الأسبوعي"
            value={`${weeklyAvg} mg/dL`}
            trend={weeklyAvg > 0 ? -2 : 0}
            hint="آخر 4 أسابيع"
            chart={<div style={{ height: 60, display: 'flex', alignItems: 'flex-end', gap: 8 }}>
              {avgGlucose > 0 ? [1, 2, 3, 4].map((i) => (
                <div key={i} style={{ flex: 1, height: `${30 + i * 10}%`, background: 'rgba(0,0,0,0.1)', borderRadius: 4 }} />
              )) : null}
            </div>}
          />
          <StatCard
            title="HbA1c"
            value={`${hba1c}%`}
            trend={avgGlucose > 0 ? 1 : 0}
            hint="آخر 6 أشهر"
            chart={<div style={{ height: 60, display: 'flex', alignItems: 'flex-end', gap: 4 }}>
              {avgGlucose > 0 ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map((m, i) => (
                <div key={m} style={{ flex: 1, height: `${40 + i * 8}%`, background: 'rgba(0,0,0,0.1)', borderRadius: 4 }} />
              )) : null}
            </div>}
          />
        </div>
      </div>

      {/* Medication Schedule & Daily Activity */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 32 }}>
        <div className="surface-card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h3 style={{ fontSize: 18, fontWeight: 600 }}>💊 جدول الأدوية</h3>
            <button
              className="btn-primary"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                setShowMedModal(true)
              }}
              style={{ padding: '6px 12px', fontSize: '0.85rem' }}
            >
              + إضافة
            </button>
          </div>
          {medications.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {medications.map((med, i) => {
                const medTime = new Date(`2000-01-01T${med.time}`)
                const now = new Date()
                const medDateTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), medTime.getHours(), medTime.getMinutes())
                const isUpcoming = medDateTime > now && medDateTime <= new Date(now.getTime() + 2 * 60 * 60 * 1000) // Next 2 hours
                return (
                  <div
                    key={med.id || i}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: '12px',
                      borderBottom: i < medications.length - 1 ? '1px solid var(--border)' : 'none',
                      background: isUpcoming ? 'rgba(100,108,255,0.05)' : 'transparent',
                      borderRadius: '8px',
                      border: isUpcoming ? '2px solid var(--primary)' : 'none'
                    }}
                  >
                    <div style={{ fontSize: 20 }}>💊</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8 }}>
                        {med.name}
                        {isUpcoming && <span style={{ fontSize: '10px', color: 'var(--primary)', background: 'rgba(100,108,255,0.1)', padding: '2px 6px', borderRadius: '4px' }}>قريباً</span>}
                      </div>
                      <div style={{ fontSize: 12, opacity: 0.7 }}>
                        {med.dose && `${med.dose} - `}
                        {medTime.toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                      {med.frequency && (
                        <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>
                          {med.frequency}
                        </div>
                      )}
                    </div>
                    <button
                      onClick={async () => {
                        if (!user?.email) {
                          setToast('❌ يرجى تسجيل الدخول أولاً')
                          setTimeout(() => setToast(null), 3000)
                          return
                        }
                        if (!confirm('هل أنت متأكد من حذف هذا الدواء؟')) return
                        try {
                          const response = await fetch(`/api/patient/medications/${med.id}?patientEmail=${encodeURIComponent(user.email)}`, {
                            method: 'DELETE',
                            headers: { 'Content-Type': 'application/json' }
                          })

                          if (!response.ok) {
                            const errorText = await response.text().catch(() => 'Unknown error')
                            throw new Error(`HTTP ${response.status}: ${errorText}`)
                          }

                          setToast('✅ تم حذف الدواء بنجاح!')
                          setTimeout(() => setToast(null), 3000)

                          // Reload medications list
                          try {
                            const medResponse = await fetch(`/api/patient/medications?patientEmail=${encodeURIComponent(user.email)}`)
                            if (medResponse.ok) {
                              const medications = await medResponse.json()
                              setMedications(medications || [])
                            }
                          } catch (refreshError) {
                            console.error('Error refreshing medications:', refreshError)
                          }
                        } catch (error) {
                          console.error('Error deleting medication:', error)
                          if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
                            setToast('❌ خطأ في الاتصال بالخادم. يرجى المحاولة مرة أخرى.')
                          } else {
                            setToast('❌ حدث خطأ أثناء حذف الدواء: ' + error.message)
                          }
                          setTimeout(() => setToast(null), 3000)
                        }
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#ef4444',
                        cursor: 'pointer',
                        fontSize: '18px',
                        padding: '4px 8px',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'
                        e.currentTarget.style.borderRadius = '4px'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'none'
                      }}
                    >
                      ×
                    </button>
                  </div>
                )
              })}
            </div>
          ) : (
            <div style={{ padding: '20px', textAlign: 'center', color: 'var(--muted)' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>💊</div>
              <div>لا توجد أدوية</div>
              <button
                className="btn-primary"
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  setShowMedModal(true)
                  // Scroll to top to show modal immediately
                  setTimeout(() => {
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }, 100)
                }}
                style={{ marginTop: 12, padding: '8px 16px', fontSize: '0.85rem' }}
              >
                إضافة دواء
              </button>
            </div>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <StatCard
            title="خطوات"
            value={steps.toLocaleString()}
            trend={steps > 0 ? 10 : 0}
            hint="اليوم"
          />
          <StatCard
            title="سعرات حرارية"
            value={calories}
            trend={calories > 0 ? -5 : 0}
            hint="اليوم"
          />
        </div>
      </div>

      {/* Daily Goals Progress */}
      <div style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>الأهداف اليومية</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          <div className="surface-card" style={{ padding: 20 }}>
            <div style={{ fontSize: 14, marginBottom: 8, color: 'var(--muted)' }}>الكربوهيدرات</div>
            <div style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>
              {progress.carbs?.current || 0} / {goals.carbs}g
            </div>
            <div style={{ height: 8, background: 'rgba(0,0,0,0.1)', borderRadius: 4, overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${Math.min(100, ((progress.carbs?.current || 0) / goals.carbs) * 100)}%`,
                background: 'var(--primary)',
                transition: 'width 0.3s'
              }} />
            </div>
          </div>
          <div className="surface-card" style={{ padding: 20 }}>
            <div style={{ fontSize: 14, marginBottom: 8, color: 'var(--muted)' }}>جرعات الأنسولين</div>
            <div style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>
              {progress.insulin?.current || 0} / {goals.insulin}
            </div>
            <div style={{ height: 8, background: 'rgba(0,0,0,0.1)', borderRadius: 4, overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${Math.min(100, ((progress.insulin?.current || 0) / goals.insulin) * 100)}%`,
                background: 'var(--primary)',
                transition: 'width 0.3s'
              }} />
            </div>
          </div>
          <div className="surface-card" style={{ padding: 20 }}>
            <div style={{ fontSize: 14, marginBottom: 8, color: 'var(--muted)' }}>النشاط البدني</div>
            <div style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>
              {progress.activity?.current || 0} / {goals.activity} دقيقة
            </div>
            <div style={{ height: 8, background: 'rgba(0,0,0,0.1)', borderRadius: 4, overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${Math.min(100, ((progress.activity?.current || 0) / goals.activity) * 100)}%`,
                background: 'var(--primary)',
                transition: 'width 0.3s'
              }} />
            </div>
          </div>
        </div>
      </div>

      {/* Insulin Calculator */}
      <div className="surface-card" style={{ padding: 24, marginBottom: 32 }}>
        <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>🧮 حاسبة جرعات الأنسولين</h3>
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            if (!user?.email || loadingStates.insulinCalc) return
            setLoadingStates(prev => ({ ...prev, insulinCalc: true }))
            try {
              const form = new FormData(e.currentTarget)
              const carbs = Number(form.get('carbs'))
              const currentGlucose = Number(form.get('currentGlucose'))
              const targetGlucose = Number(form.get('targetGlucose') || 100)
              const icRatio = Number(form.get('icRatio') || 15) // Insulin to Carb ratio
              const correctionFactor = Number(form.get('correctionFactor') || 50) // mg/dL per unit

              if (Number.isNaN(carbs) || carbs <= 0) {
                setToast('❌ يرجى إدخال كمية الكربوهيدرات')
                setTimeout(() => setToast(null), 3000)
                return
              }

              // Calculate meal bolus
              const mealBolus = carbs / icRatio

              // Calculate correction bolus
              let correctionBolus = 0
              if (!Number.isNaN(currentGlucose) && currentGlucose > targetGlucose) {
                const glucoseDiff = currentGlucose - targetGlucose
                correctionBolus = glucoseDiff / correctionFactor
              }

              const totalBolus = mealBolus + correctionBolus

              // Show calculation result
              const result = `الجرعة المقترحة: ${totalBolus.toFixed(1)} وحدة\n` +
                `(للوجبة: ${mealBolus.toFixed(1)} وحدة` +
                (correctionBolus > 0 ? `، للتصحيح: ${correctionBolus.toFixed(1)} وحدة` : '') + ')'

              if (confirm(result + '\n\nهل تريد تسجيل هذه الجرعة؟')) {
                // Auto-submit insulin log
                try {
                  const response = await fetch('/api/patient/logs/insulin', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      units: totalBolus,
                      type: 'bolus',
                      note: `حاسبة: ${carbs}g كربوهيدرات${!Number.isNaN(currentGlucose) ? `، السكر: ${currentGlucose} mg/dL` : ''}`,
                      patientEmail: user.email
                    })
                  })

                  if (response.ok) {
                    e.currentTarget.reset()
                    setToast('✅ تم تسجيل الجرعة بنجاح!')
                    setTimeout(() => setToast(null), 3000)
                    refreshLogs()
                    refreshGoals()
                  }
                } catch (error) {
                  console.error('Error logging insulin:', error)
                  setToast('❌ حدث خطأ أثناء تسجيل الجرعة')
                  setTimeout(() => setToast(null), 3000)
                }
              }
            } catch (error) {
              console.error('Error calculating insulin:', error)
              setToast('❌ حدث خطأ أثناء الحساب')
              setTimeout(() => setToast(null), 3000)
            } finally {
              setLoadingStates(prev => ({ ...prev, insulinCalc: false }))
            }
          }}
          style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}
        >
          <div>
            <label style={{ fontSize: 13, marginBottom: 6, display: 'block' }}>الكربوهيدرات (جم)</label>
            <input className="input" name="carbs" type="number" min="0" step="1" required style={{ width: '100%', boxSizing: 'border-box' }} />
          </div>
          <div>
            <label style={{ fontSize: 13, marginBottom: 6, display: 'block' }}>السكر الحالي (mg/dL) - اختياري</label>
            <input className="input" name="currentGlucose" type="number" min="0" step="1" style={{ width: '100%', boxSizing: 'border-box' }} />
          </div>
          <div>
            <label style={{ fontSize: 13, marginBottom: 6, display: 'block' }}>نسبة الأنسولين/الكربوهيدرات (افتراضي: 15)</label>
            <input className="input" name="icRatio" type="number" min="1" step="1" defaultValue="15" style={{ width: '100%', boxSizing: 'border-box' }} />
            <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>1 وحدة لكل 15 جم كربوهيدرات</div>
          </div>
          <div>
            <label style={{ fontSize: 13, marginBottom: 6, display: 'block' }}>عامل التصحيح (افتراضي: 50)</label>
            <input className="input" name="correctionFactor" type="number" min="1" step="1" defaultValue="50" style={{ width: '100%', boxSizing: 'border-box' }} />
            <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>1 وحدة تخفض 50 mg/dL</div>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <button className="submit-btn" type="submit" disabled={loadingStates.insulinCalc} style={{ width: '100%', opacity: loadingStates.insulinCalc ? 0.6 : 1, cursor: loadingStates.insulinCalc ? 'not-allowed' : 'pointer' }}>
              {loadingStates.insulinCalc ? 'جاري الحساب...' : 'حساب وتسجيل الجرعة'}
            </button>
          </div>
        </form>
      </div>

      {/* Quick Entry Forms */}
      <div style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>تسجيل سريع</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          <form onSubmit={submitMeal} className="surface-card" style={{ padding: 20 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>تسجيل وجبة</h3>
            <div className="form-row" style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 13, marginBottom: 6, display: 'block' }}>الكربوهيدرات (جم)</label>
              <input className="input" name="carbs" type="number" min="0" step="1" required style={{ width: '100%', boxSizing: 'border-box' }} />
            </div>
            <div className="form-row" style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 13, marginBottom: 6, display: 'block' }}>ملاحظة</label>
              <input className="input" name="note" style={{ width: '100%', boxSizing: 'border-box' }} />
            </div>
            <button className="submit-btn" type="submit" disabled={loadingStates.meal} style={{ width: '100%', marginTop: 4, opacity: loadingStates.meal ? 0.6 : 1, cursor: loadingStates.meal ? 'not-allowed' : 'pointer' }}>
              {loadingStates.meal ? 'جاري الحفظ...' : 'حفظ'}
            </button>
          </form>

          <form onSubmit={submitInsulin} className="surface-card" style={{ padding: 20 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>تسجيل الأنسولين</h3>
            <div className="form-row" style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 13, marginBottom: 6, display: 'block' }}>الوحدات</label>
              <input className="input" name="units" type="number" min="0" step="0.5" required style={{ width: '100%', boxSizing: 'border-box' }} disabled={loadingStates.insulin} />
            </div>
            <div className="form-row" style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 13, marginBottom: 6, display: 'block' }}>النوع</label>
              <select className="select" name="type" defaultValue="bolus" style={{ width: '100%', boxSizing: 'border-box' }} disabled={loadingStates.insulin}>
                <option value="bolus">Bolus</option>
                <option value="basal">Basal</option>
              </select>
            </div>
            <button className="submit-btn" type="submit" disabled={loadingStates.insulin} style={{ width: '100%', marginTop: 4, opacity: loadingStates.insulin ? 0.6 : 1, cursor: loadingStates.insulin ? 'not-allowed' : 'pointer' }}>
              {loadingStates.insulin ? 'جاري الحفظ...' : 'حفظ'}
            </button>
          </form>

          <form onSubmit={submitActivity} className="surface-card" style={{ padding: 20 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>تسجيل نشاط</h3>
            <div className="form-row" style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 13, marginBottom: 6, display: 'block' }}>الدقائق</label>
              <input className="input" name="minutes" type="number" min="0" step="5" required style={{ width: '100%', boxSizing: 'border-box' }} disabled={loadingStates.activity} />
            </div>
            <div className="form-row" style={{ marginBottom: 12 }}>
              <label style={{ fontSize: 13, marginBottom: 6, display: 'block' }}>النوع</label>
              <input className="input" name="kind" placeholder="مثلاً: مشي" style={{ width: '100%', boxSizing: 'border-box' }} disabled={loadingStates.activity} />
            </div>
            <button className="submit-btn" type="submit" disabled={loadingStates.activity} style={{ width: '100%', marginTop: 4, opacity: loadingStates.activity ? 0.6 : 1, cursor: loadingStates.activity ? 'not-allowed' : 'pointer' }}>
              {loadingStates.activity ? 'جاري الحفظ...' : 'حفظ'}
            </button>
          </form>
        </div>
      </div>

      {/* Plans Summary Section */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h2 style={{ fontSize: 20, fontWeight: 600, margin: 0 }}>الخطط</h2>
          <button
            onClick={() => navigate('/dashboard/plans')}
            className="btn-primary"
            style={{ padding: '8px 16px', fontSize: '0.9rem' }}
          >
            عرض جميع الخطط →
          </button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          {/* Treatment Plans */}
          <div
            className="surface-card"
            style={{
              padding: 20,
              border: '2px solid rgba(100,108,255,0.2)',
              borderRadius: 12,
              background: 'linear-gradient(135deg, rgba(100,108,255,0.05) 0%, rgba(100,108,255,0.02) 100%)',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onClick={() => navigate('/dashboard/plans')}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)'
              e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.1)'
              e.currentTarget.style.borderColor = 'rgba(100,108,255,0.4)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.boxShadow = 'var(--shadow)'
              e.currentTarget.style.borderColor = 'rgba(100,108,255,0.2)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <div style={{
                width: 40,
                height: 40,
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #646cff 0%, #6d73ff 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '20px'
              }}>💊</div>
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 600, margin: 0 }}>خطط العلاج</h3>
                <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>من الطبيب</div>
              </div>
            </div>
            <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--primary)', marginBottom: 4 }}>
              {plans.treatment.length}
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
              {plans.treatment.length > 0 ? 'خطة متاحة' : 'لا توجد خطط'}
            </div>
          </div>

          {/* Dietary Plans */}
          <div
            className="surface-card"
            style={{
              padding: 20,
              border: '2px solid rgba(16,185,129,0.2)',
              borderRadius: 12,
              background: 'linear-gradient(135deg, rgba(16,185,129,0.05) 0%, rgba(16,185,129,0.02) 100%)',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onClick={() => navigate('/dashboard/plans')}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)'
              e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.1)'
              e.currentTarget.style.borderColor = 'rgba(16,185,129,0.4)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.boxShadow = 'var(--shadow)'
              e.currentTarget.style.borderColor = 'rgba(16,185,129,0.2)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <div style={{
                width: 40,
                height: 40,
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '20px'
              }}>🥗</div>
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 600, margin: 0 }}>الخطط الغذائية</h3>
                <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>من أخصائي التغذية</div>
              </div>
            </div>
            <div style={{ fontSize: '24px', fontWeight: 700, color: '#10b981', marginBottom: 4 }}>
              {plans.dietary.length}
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
              {plans.dietary.length > 0 ? 'خطة متاحة' : 'لا توجد خطط'}
            </div>
          </div>

          {/* Exercise Plans */}
          <div
            className="surface-card"
            style={{
              padding: 20,
              border: '2px solid rgba(245,158,11,0.2)',
              borderRadius: 12,
              background: 'linear-gradient(135deg, rgba(245,158,11,0.05) 0%, rgba(245,158,11,0.02) 100%)',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onClick={() => navigate('/dashboard/plans')}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)'
              e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.1)'
              e.currentTarget.style.borderColor = 'rgba(245,158,11,0.4)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.boxShadow = 'var(--shadow)'
              e.currentTarget.style.borderColor = 'rgba(245,158,11,0.2)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <div style={{
                width: 40,
                height: 40,
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '20px'
              }}>🏃</div>
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 600, margin: 0 }}>خطط التمارين</h3>
                <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>من الكوتش</div>
              </div>
            </div>
            <div style={{ fontSize: '24px', fontWeight: 700, color: '#f59e0b', marginBottom: 4 }}>
              {plans.exercise.length}
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
              {plans.exercise.length > 0 ? 'خطة متاحة' : 'لا توجد خطط'}
            </div>
          </div>
        </div>
      </div>

      {/* Symptoms Tracking */}
      <div className="surface-card" style={{ padding: 24, marginBottom: 32 }}>
        <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>🤒 تتبع الأعراض</h3>
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            if (!user?.email) return
            const form = new FormData(e.currentTarget)
            const symptom = form.get('symptom')?.trim()
            const severity = form.get('severity') || 'moderate'
            const notes = form.get('notes')?.trim() || ''

            if (!symptom) {
              setToast('❌ يرجى إدخال العرض')
              setTimeout(() => setToast(null), 3000)
              return
            }

            try {
              const response = await fetch('/api/patient/logbook/symptom', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  symptom,
                  severity,
                  notes,
                  patientEmail: user.email
                })
              })

              if (response.ok) {
                e.currentTarget.reset()
                setToast('✅ تم حفظ العرض بنجاح!')
                setTimeout(() => setToast(null), 2000)
              }
            } catch (error) {
              console.error('Error saving symptom:', error)
              setToast('❌ حدث خطأ أثناء حفظ العرض')
              setTimeout(() => setToast(null), 2000)
            }
          }}
          style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 12, alignItems: 'flex-end' }}
        >
          <div>
            <label style={{ fontSize: 13, marginBottom: 6, display: 'block' }}>العرض</label>
            <input
              className="input"
              name="symptom"
              placeholder="مثلاً: دوار، تعب، عطش..."
              required
              style={{ width: '100%', boxSizing: 'border-box' }}
            />
          </div>
          <div>
            <label style={{ fontSize: 13, marginBottom: 6, display: 'block' }}>الشدة</label>
            <select className="select" name="severity" style={{ width: '100%', boxSizing: 'border-box' }}>
              <option value="mild">خفيف</option>
              <option value="moderate">متوسط</option>
              <option value="severe">شديد</option>
            </select>
          </div>
          <div>
            <button className="submit-btn" type="submit" style={{ width: '100%' }}>
              حفظ
            </button>
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={{ fontSize: 13, marginBottom: 6, display: 'block' }}>ملاحظات (اختياري)</label>
            <input
              className="input"
              name="notes"
              placeholder="وصف إضافي..."
              style={{ width: '100%', boxSizing: 'border-box' }}
            />
          </div>
        </form>
      </div>

      {/* Mood & Weight Tracking */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 32 }}>
        {/* Mood Tracking */}
        <div className="surface-card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>💭 تتبع المزاج</h3>
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 12 }}>كيف تشعر اليوم؟</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {['😊', '😄', '😐', '😔', '😢'].map((emoji, idx) => {
                const moods = ['ممتاز', 'جيد', 'عادي', 'سيء', 'سيء جداً']
                const isSelected = mood === moods[idx]
                return (
                  <button
                    key={idx}
                    disabled={loadingStates.mood}
                    onClick={async () => {
                      if (!user?.email || loadingStates.mood) return
                      setLoadingStates(prev => ({ ...prev, mood: true }))
                      try {
                        const response = await fetch('/api/patient/logbook/mood', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ mood: moods[idx], patientEmail: user.email })
                        })
                        if (response.ok) {
                          setMood(moods[idx])
                          setToast('✅ تم حفظ المزاج بنجاح!')
                          setTimeout(() => setToast(null), 2000)
                        }
                      } catch (error) {
                        console.error('Error saving mood:', error)
                      } finally {
                        setLoadingStates(prev => ({ ...prev, mood: false }))
                      }
                    }}
                    style={{
                      padding: '12px 16px',
                      borderRadius: '12px',
                      border: `2px solid ${isSelected ? 'var(--primary)' : 'var(--border)'}`,
                      background: isSelected ? 'rgba(100,108,255,0.1)' : 'transparent',
                      fontSize: '24px',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 4,
                      minWidth: '70px'
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) e.currentTarget.style.borderColor = 'var(--primary)'
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) e.currentTarget.style.borderColor = 'var(--border)'
                    }}
                  >
                    <span>{emoji}</span>
                    <span style={{ fontSize: '10px', color: 'var(--muted)' }}>{moods[idx]}</span>
                  </button>
                )
              })}
            </div>
          </div>
          {moodHistory.length > 0 && (
            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 8 }}>
              آخر تسجيل: {new Date(moodHistory[moodHistory.length - 1].ts).toLocaleDateString('ar-SA')}
            </div>
          )}
        </div>

        {/* Weight Tracking */}
        <div className="surface-card" style={{
          padding: 28,
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Decorative gradient overlay */}
          <div style={{
            position: 'absolute',
            top: 0,
            right: 0,
            width: '150px',
            height: '150px',
            background: 'radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, transparent 70%)',
            borderRadius: '50%',
            transform: 'translate(40px, -40px)',
            pointerEvents: 'none'
          }} />

          <h3 style={{
            fontSize: 22,
            fontWeight: 700,
            marginBottom: 20,
            color: 'white',
            textShadow: '0 2px 8px rgba(0, 0, 0, 0.3)',
            position: 'relative',
            zIndex: 1
          }}>
            ⚖️ تتبع الوزن
          </h3>
          <form
            onSubmit={async (e) => {
              e.preventDefault()
              if (!user?.email || loadingStates.weight) return
              setLoadingStates(prev => ({ ...prev, weight: true }))
              const form = new FormData(e.currentTarget)
              const weightValue = Number(form.get('weight'))
              if (Number.isNaN(weightValue) || weightValue <= 0) {
                setLoadingStates(prev => ({ ...prev, weight: false }))
                return
              }

              try {
                const response = await fetch('/api/patient/logbook/weight', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ weight: weightValue, patientEmail: user.email })
                })
                if (response.ok) {
                  setWeight(weightValue)
                  e.currentTarget.reset()
                  setToast('✅ تم حفظ الوزن بنجاح!')
                  setTimeout(() => setToast(null), 2000)

                  // Refresh weight history
                  fetch(`/api/patient/logbook?patientEmail=${encodeURIComponent(user.email)}`)
                    .then((r) => r.json())
                    .then((data) => setWeightHistory(data.weight || []))
                    .catch(() => { })
                }
              } catch (error) {
                console.error('Error saving weight:', error)
                setToast('❌ حدث خطأ أثناء حفظ الوزن')
                setTimeout(() => setToast(null), 2000)
              } finally {
                setLoadingStates(prev => ({ ...prev, weight: false }))
              }
            }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
              position: 'relative',
              zIndex: 1
            }}
          >
            <div>
              <label style={{
                fontSize: 14,
                color: 'rgba(255, 255, 255, 0.9)',
                marginBottom: 10,
                display: 'block',
                fontWeight: 600,
                textShadow: '0 1px 2px rgba(0, 0, 0, 0.2)'
              }}>
                الوزن (كجم)
              </label>
              <input
                className="input"
                name="weight"
                type="number"
                min="30"
                max="300"
                step="0.1"
                placeholder={weight ? weight.toString() : "أدخل وزنك"}
                required
                disabled={loadingStates.weight}
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  fontSize: '16px',
                  padding: '14px 16px'
                }}
              />
            </div>
            <button
              className="submit-btn"
              type="submit"
              disabled={loadingStates.weight}
              style={{
                width: '100%',
                padding: '14px 20px',
                fontSize: '16px',
                fontWeight: 600,
                opacity: loadingStates.weight ? 0.6 : 1,
                cursor: loadingStates.weight ? 'not-allowed' : 'pointer'
              }}
            >
              {loadingStates.weight ? 'جاري الحفظ...' : 'حفظ'}
            </button>
          </form>
          {weight && (
            <div style={{
              marginTop: 20,
              padding: '18px 20px',
              background: 'rgba(255, 255, 255, 0.15)',
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
              borderRadius: '12px',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
              position: 'relative',
              zIndex: 1
            }}>
              <div style={{
                fontSize: 13,
                color: 'rgba(255, 255, 255, 0.8)',
                marginBottom: 8,
                textShadow: '0 1px 2px rgba(0, 0, 0, 0.2)'
              }}>
                الوزن الحالي
              </div>
              <div style={{
                fontSize: 32,
                fontWeight: 700,
                color: 'white',
                textShadow: '0 2px 8px rgba(0, 0, 0, 0.3)'
              }}>
                {weight} كجم
              </div>
            </div>
          )}
          {weightHistory.length > 1 && (
            <div style={{
              fontSize: 12,
              color: 'rgba(255, 255, 255, 0.7)',
              marginTop: 12,
              textShadow: '0 1px 2px rgba(0, 0, 0, 0.2)',
              position: 'relative',
              zIndex: 1
            }}>
              آخر تسجيل: {new Date(weightHistory[weightHistory.length - 1].ts).toLocaleDateString('ar-SA')}
            </div>
          )}
        </div>
      </div>

      {/* Daily Tips & Achievements */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20, marginBottom: 32 }}>
        {/* Daily Tips */}
        <div className="surface-card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>💡 نصائح يومية</h3>
          {dailyTips ? (
            <div>
              <div style={{ fontSize: 16, lineHeight: '1.6', marginBottom: 12, color: 'var(--text)' }}>
                {dailyTips.tip}
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                {dailyTips.source && `مصدر: ${dailyTips.source}`}
              </div>
            </div>
          ) : (
            <div style={{ padding: '20px', textAlign: 'center', color: 'var(--muted)' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>💡</div>
              <div>جاري تحميل النصائح...</div>
            </div>
          )}
        </div>

        {/* Achievements */}
        <div className="surface-card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>🏆 الإنجازات</h3>
          {achievements.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {achievements.slice(0, 3).map((ach, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '12px',
                    background: 'rgba(100,108,255,0.05)',
                    borderRadius: 8,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12
                  }}
                >
                  <div style={{ fontSize: '24px' }}>{ach.icon || '🏆'}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{ach.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>{ach.description}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ padding: '20px', textAlign: 'center', color: 'var(--muted)' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>🏆</div>
              <div style={{ fontSize: 14 }}>لا توجد إنجازات حتى الآن</div>
              <div style={{ fontSize: 12, marginTop: 4 }}>استمر في متابعة صحتك!</div>
            </div>
          )}
        </div>
      </div>

      {/* Smart Assistant */}
      <div className="surface-card" style={{ padding: 24, marginBottom: 32 }}>
        <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 12 }}>🤖 المساعد الذكي</h3>
        <p style={{ fontSize: 14, opacity: 0.7, marginBottom: 16 }}>
          اسألني أي شيء عن إدارة مرض السكري. على سبيل المثال، "ما كان متوسط السكر في الدم الأسبوع الماضي؟"
        </p>
        <div style={{ display: 'flex', gap: 8 }}>
          <input className="input" placeholder="اكتب سؤالك..." style={{ flex: 1, width: '100%', boxSizing: 'border-box' }} />
          <button className="btn-primary" style={{ whiteSpace: 'nowrap' }}>اسأل</button>
        </div>
      </div>

      {/* Recent Logs */}
      {logs && (logs.meals.length > 0 || logs.insulin.length > 0 || logs.activity.length > 0) && (
        <div style={{ marginBottom: 32 }}>
          <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>السجلات الأخيرة</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            {logs.meals.length > 0 && (
              <div className="surface-card" style={{ padding: 16 }}>
                <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>الوجبات</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {logs.meals.slice(-3).reverse().map((meal, idx) => (
                    <div key={idx} style={{ fontSize: '0.85rem' }}>
                      <div>{meal.carbs}g كربوهيدرات</div>
                      <div style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>
                        {new Date(meal.ts).toLocaleString('ar-EG')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {logs.insulin.length > 0 && (
              <div className="surface-card" style={{ padding: 16 }}>
                <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>الأنسولين</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {logs.insulin.slice(-3).reverse().map((ins, idx) => (
                    <div key={idx} style={{ fontSize: '0.85rem' }}>
                      <div>{ins.units} وحدة ({ins.type})</div>
                      <div style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>
                        {new Date(ins.ts).toLocaleString('ar-EG')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {logs.activity.length > 0 && (
              <div className="surface-card" style={{ padding: 16 }}>
                <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>النشاط</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {logs.activity.slice(-3).reverse().map((act, idx) => (
                    <div key={idx} style={{ fontSize: '0.85rem' }}>
                      <div>{act.minutes} دقيقة ({act.kind})</div>
                      <div style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>
                        {new Date(act.ts).toLocaleString('ar-EG')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Advanced Glucose Analysis */}
      {glucoseAnalysis && glucose.points.length > 0 && (
        <div style={{ marginBottom: 32 }}>
          <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>📊 تحليل متقدم للسكر</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
            <div className="surface-card" style={{ padding: 20 }}>
              <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 8 }}>المعدل اليومي</div>
              <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--primary)' }}>
                {glucoseAnalysis.dailyAvg?.toFixed(0) || '--'} mg/dL
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>
                {glucoseAnalysis.dailyAvg && glucoseAnalysis.dailyAvg > 180 ? '⚠️ مرتفع' :
                  glucoseAnalysis.dailyAvg && glucoseAnalysis.dailyAvg < 70 ? '⚠️ منخفض' : '✅ طبيعي'}
              </div>
            </div>
            <div className="surface-card" style={{ padding: 20 }}>
              <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 8 }}>أعلى قراءة</div>
              <div style={{ fontSize: 24, fontWeight: 700, color: '#ef4444' }}>
                {glucoseAnalysis.max?.toFixed(0) || '--'} mg/dL
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>
                {glucoseAnalysis.maxTime ? new Date(glucoseAnalysis.maxTime).toLocaleDateString('ar-SA') : ''}
              </div>
            </div>
            <div className="surface-card" style={{ padding: 20 }}>
              <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 8 }}>أدنى قراءة</div>
              <div style={{ fontSize: 24, fontWeight: 700, color: '#3b82f6' }}>
                {glucoseAnalysis.min?.toFixed(0) || '--'} mg/dL
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>
                {glucoseAnalysis.minTime ? new Date(glucoseAnalysis.minTime).toLocaleDateString('ar-SA') : ''}
              </div>
            </div>
            <div className="surface-card" style={{ padding: 20 }}>
              <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 8 }}>معدل التباين</div>
              <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)' }}>
                {glucoseAnalysis.variance?.toFixed(0) || '--'}
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>
                {glucoseAnalysis.variance && glucoseAnalysis.variance > 50 ? '⚠️ تباين عالي' : '✅ مستقر'}
              </div>
            </div>
          </div>
          {glucoseAnalysis.timeInRange && (
            <div className="surface-card" style={{ padding: 20, marginTop: 16 }}>
              <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>نسبة الوقت في النطاق الطبيعي</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ height: 8, background: 'rgba(0,0,0,0.1)', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      width: `${Math.min(100, parseFloat(glucoseAnalysis.timeInRange))}%`,
                      background: parseFloat(glucoseAnalysis.timeInRange) >= 70 ? '#10b981' : '#f59e0b',
                      transition: 'width 0.3s'
                    }} />
                  </div>
                </div>
                <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--primary)' }}>
                  {glucoseAnalysis.timeInRange}%
                </div>
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 8 }}>
                الهدف: 70% أو أكثر
              </div>
            </div>
          )}
        </div>
      )}

      {/* Appointments Calendar */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h2 style={{ fontSize: 20, fontWeight: 600 }}>📅 المواعيد</h2>
          <button
            className="btn-primary"
            onClick={() => setShowAppointmentModal(true)}
            style={{ padding: '8px 16px', fontSize: '0.9rem' }}
          >
            + إضافة موعد
          </button>
        </div>
        {appointments.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
            {appointments.slice(0, 6).map((apt, idx) => {
              const aptDate = new Date(apt.date)
              const isPast = aptDate < new Date()
              const isToday = aptDate.toDateString() === new Date().toDateString()
              return (
                <div
                  key={idx}
                  className="surface-card"
                  style={{
                    padding: 20,
                    border: isToday ? '2px solid var(--primary)' : '1px solid var(--border)',
                    background: isPast ? 'rgba(0,0,0,0.02)' : 'var(--surface)',
                    opacity: isPast ? 0.7 : 1
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                    <div style={{
                      fontSize: '24px',
                      padding: '8px',
                      background: isToday ? 'rgba(100,108,255,0.1)' : 'rgba(0,0,0,0.05)',
                      borderRadius: '8px'
                    }}>
                      {apt.type === 'doctor' ? '👨‍⚕️' : apt.type === 'lab' ? '🧪' : apt.type === 'nutritionist' ? '🥗' : '📋'}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 16, fontWeight: 600 }}>{apt.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                        {apt.type === 'doctor' ? 'طبيب' : apt.type === 'lab' ? 'مختبر' : apt.type === 'nutritionist' ? 'أخصائي تغذية' : 'موعد عام'}
                      </div>
                    </div>
                  </div>
                  <div style={{ fontSize: 14, marginBottom: 8 }}>
                    📅 {aptDate.toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                  </div>
                  <div style={{ fontSize: 14, marginBottom: 8 }}>
                    🕐 {apt.time || '--:--'}
                  </div>
                  {apt.location && (
                    <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                      📍 {apt.location}
                    </div>
                  )}
                  {apt.notes && (
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 8, paddingTop: 8, borderTop: '1px solid var(--border)' }}>
                      {apt.notes}
                    </div>
                  )}
                  {isToday && (
                    <div style={{
                      marginTop: 12,
                      padding: '6px 12px',
                      background: 'rgba(100,108,255,0.1)',
                      borderRadius: '6px',
                      fontSize: 12,
                      color: 'var(--primary)',
                      fontWeight: 600,
                      textAlign: 'center'
                    }}>
                      موعد اليوم
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        ) : (
          <div className="surface-card" style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>📅</div>
            <div>لا توجد مواعيد</div>
            <button
              className="btn-primary"
              onClick={() => setShowAppointmentModal(true)}
              style={{ marginTop: 16, padding: '8px 16px' }}
            >
              إضافة موعد جديد
            </button>
          </div>
        )}
      </div>

      {/* Appointment Modal */}
      {showAppointmentModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000
        }}
          onClick={() => setShowAppointmentModal(false)}
        >
          <div
            className="surface-card"
            style={{
              width: '90%',
              maxWidth: 500,
              padding: 24,
              maxHeight: '90vh',
              overflow: 'auto'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <h3 style={{ fontSize: 20, fontWeight: 600 }}>إضافة موعد جديد</h3>
              <button
                onClick={() => setShowAppointmentModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: 'var(--muted)' }}
              >
                ×
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault()
                if (!user?.email) return
                const form = new FormData(e.currentTarget)
                const payload = {
                  title: form.get('title'),
                  type: form.get('type'),
                  date: form.get('date'),
                  time: form.get('time'),
                  location: form.get('location') || '',
                  notes: form.get('notes') || '',
                  patientEmail: user.email
                }
                try {
                  const response = await fetch('/api/patient/appointments', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                  })
                  if (response.ok) {
                    setShowAppointmentModal(false)
                    setToast('✅ تم إضافة الموعد بنجاح!')
                    setTimeout(() => setToast(null), 2000)
                    // Wait a moment to ensure backend has saved
                    await new Promise(resolve => setTimeout(resolve, 200))
                    const refreshResponse = await fetch(`/api/patient/appointments?patientEmail=${encodeURIComponent(user.email)}`)
                    if (refreshResponse.ok) {
                      const appointments = await refreshResponse.json()
                      setAppointments(appointments || [])
                    }
                  }
                } catch (error) {
                  console.error('Error adding appointment:', error)
                } finally {
                  setLoadingStates(prev => ({ ...prev, appointment: false }))
                }
              }}
            >
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>عنوان الموعد</label>
                <input className="input" name="title" required />
              </div>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>النوع</label>
                <select className="select" name="type" required>
                  <option value="doctor">طبيب</option>
                  <option value="lab">مختبر</option>
                  <option value="nutritionist">أخصائي تغذية</option>
                  <option value="other">أخرى</option>
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                <div className="form-row">
                  <label>التاريخ</label>
                  <input className="input" name="date" type="date" required />
                </div>
                <div className="form-row">
                  <label>الوقت</label>
                  <input className="input" name="time" type="time" required />
                </div>
              </div>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>الموقع (اختياري)</label>
                <input className="input" name="location" />
              </div>
              <div className="form-row" style={{ marginBottom: 20 }}>
                <label>ملاحظات (اختياري)</label>
                <textarea className="input" name="notes" rows="3" style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="submit-btn" type="submit" disabled={loadingStates.appointment} style={{ flex: 1, opacity: loadingStates.appointment ? 0.6 : 1, cursor: loadingStates.appointment ? 'not-allowed' : 'pointer' }}>
                  {loadingStates.appointment ? 'جاري الحفظ...' : 'حفظ'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowAppointmentModal(false)}
                  disabled={loadingStates.appointment}
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: 'var(--border)',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: loadingStates.appointment ? 'not-allowed' : 'pointer',
                    opacity: loadingStates.appointment ? 0.6 : 1
                  }}
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Weekly & Monthly Statistics */}
      {(weeklyStats || monthlyStats) && (
        <div style={{ marginBottom: 32 }}>
          <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>📈 إحصائيات متقدمة</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            {weeklyStats && (
              <div className="surface-card" style={{ padding: 24 }}>
                <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>📊 الأسبوع الحالي</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 14, color: 'var(--muted)' }}>متوسط السكر</span>
                    <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--primary)' }}>
                      {weeklyStats.avgGlucose?.toFixed(0) || '--'} mg/dL
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 14, color: 'var(--muted)' }}>إجمالي الوجبات</span>
                    <span style={{ fontSize: 18, fontWeight: 700 }}>{weeklyStats.totalMeals || 0}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 14, color: 'var(--muted)' }}>إجمالي النشاط</span>
                    <span style={{ fontSize: 18, fontWeight: 700 }}>{weeklyStats.totalActivity || 0} دقيقة</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 14, color: 'var(--muted)' }}>معدل الالتزام</span>
                    <span style={{ fontSize: 18, fontWeight: 700, color: '#10b981' }}>
                      {weeklyStats.adherenceRate ? (weeklyStats.adherenceRate * 100).toFixed(0) : '--'}%
                    </span>
                  </div>
                </div>
              </div>
            )}
            {monthlyStats && (
              <div className="surface-card" style={{ padding: 24 }}>
                <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>📅 الشهر الحالي</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 14, color: 'var(--muted)' }}>متوسط السكر</span>
                    <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--primary)' }}>
                      {monthlyStats.avgGlucose?.toFixed(0) || '--'} mg/dL
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 14, color: 'var(--muted)' }}>إجمالي الأيام النشطة</span>
                    <span style={{ fontSize: 18, fontWeight: 700 }}>{monthlyStats.activeDays || 0} يوم</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 14, color: 'var(--muted)' }}>تحسين من الأسبوع الماضي</span>
                    <span style={{ fontSize: 18, fontWeight: 700, color: monthlyStats.improvement > 0 ? '#10b981' : '#ef4444' }}>
                      {monthlyStats.improvement > 0 ? '+' : ''}{monthlyStats.improvement?.toFixed(1) || '0'}%
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 14, color: 'var(--muted)' }}>أفضل أسبوع</span>
                    <span style={{ fontSize: 18, fontWeight: 700, color: '#10b981' }}>
                      {monthlyStats.bestWeek || '--'}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mood-Glucose Correlation */}
      {moodGlucoseCorrelation && (
        <div style={{ marginBottom: 32 }}>
          <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>🔗 تحليل الارتباط بين المزاج والسكر</h2>
          <div className="surface-card" style={{ padding: 24 }}>
            {moodGlucoseCorrelation.hasData ? (
              <div>
                <div style={{ fontSize: 16, marginBottom: 16, lineHeight: '1.6' }}>
                  {moodGlucoseCorrelation.insight}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
                  {moodGlucoseCorrelation.moodAverages && Object.entries(moodGlucoseCorrelation.moodAverages).map(([mood, avg]) => (
                    <div key={mood} style={{
                      padding: '16px',
                      background: 'rgba(100,108,255,0.05)',
                      borderRadius: '8px',
                      textAlign: 'center'
                    }}>
                      <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 8 }}>{mood}</div>
                      <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--primary)' }}>
                        {avg.toFixed(0)} mg/dL
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div style={{ padding: '20px', textAlign: 'center', color: 'var(--muted)' }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>📊</div>
                <div>لا توجد بيانات كافية للتحليل</div>
                <div style={{ fontSize: 12, marginTop: 4 }}>تابع تسجيل المزاج وقراءات السكر</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Medication Modal */}
      {showMedModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000,
            padding: '20px',
            overflowY: 'auto'
          }}
          onClick={(e) => {
            if (!loadingStates.medication && e.target === e.currentTarget) {
              setShowMedModal(false)
            }
          }}
        >
          <div
            className="surface-card"
            style={{
              width: '100%',
              maxWidth: 500,
              padding: 24,
              maxHeight: '90vh',
              overflow: 'auto',
              position: 'relative',
              zIndex: 10001,
              margin: 'auto'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <h3 style={{ fontSize: 20, fontWeight: 600 }}>إضافة دواء جديد</h3>
              <button
                onClick={() => {
                  if (!loadingStates.medication) {
                    setShowMedModal(false)
                  }
                }}
                disabled={loadingStates.medication}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: loadingStates.medication ? 'not-allowed' : 'pointer',
                  color: 'var(--muted)',
                  opacity: loadingStates.medication ? 0.5 : 1
                }}
              >
                ×
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault()
                if (!user?.email || loadingStates.medication) {
                  if (!user?.email) {
                    setToast('❌ يرجى تسجيل الدخول أولاً')
                    setTimeout(() => setToast(null), 3000)
                  }
                  return
                }
                setLoadingStates(prev => ({ ...prev, medication: true }))
                const form = new FormData(e.currentTarget)
                const name = form.get('name')?.trim()
                const time = form.get('time')

                if (!name || !time) {
                  setToast('❌ يرجى إدخال اسم الدواء والوقت')
                  setTimeout(() => setToast(null), 3000)
                  setLoadingStates(prev => ({ ...prev, medication: false }))
                  return
                }

                const payload = {
                  name,
                  dose: form.get('dose')?.trim() || '',
                  time,
                  frequency: form.get('frequency') || 'يومياً',
                  patientEmail: user.email
                }

                try {
                  const response = await fetch('/api/patient/medications', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                  })

                  if (!response.ok) {
                    const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
                    throw new Error(errorData.error || `HTTP ${response.status}`)
                  }

                  // Try to parse JSON, but don't fail if body is empty or not JSON
                  await response
                    .clone()
                    .json()
                    .catch(() => null)

                  // Reset form and close modal
                  e.currentTarget.reset()
                  setShowMedModal(false)
                  setToast('✅ تم إضافة الدواء بنجاح!')
                  setTimeout(() => setToast(null), 3000)

                  // Wait a moment to ensure backend has saved
                  await new Promise(resolve => setTimeout(resolve, 200))
                  // Reload medications list
                  try {
                    const medResponse = await fetch(`/api/patient/medications?patientEmail=${encodeURIComponent(user.email)}`)
                    if (medResponse.ok) {
                      const medications = await medResponse.json()
                      setMedications(medications || [])
                    }
                  } catch (refreshError) {
                    console.error('Error refreshing medications:', refreshError)
                  }
                } catch (error) {
                  console.error('Error adding medication:', error)
                  if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
                    setToast('❌ خطأ في الاتصال بالخادم. يرجى المحاولة مرة أخرى.')
                  } else {
                    setToast('❌ حدث خطأ أثناء إضافة الدواء: ' + error.message)
                  }
                  setTimeout(() => setToast(null), 3000)
                } finally {
                  setLoadingStates(prev => ({ ...prev, medication: false }))
                }
              }}
            >
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>اسم الدواء</label>
                <input
                  className="input"
                  name="name"
                  required
                  disabled={loadingStates.medication}
                  style={{ width: '100%', boxSizing: 'border-box' }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                <div className="form-row">
                  <label>الجرعة (اختياري)</label>
                  <input
                    className="input"
                    name="dose"
                    placeholder="مثلاً: 500mg"
                    disabled={loadingStates.medication}
                    style={{ width: '100%', boxSizing: 'border-box' }}
                  />
                </div>
                <div className="form-row">
                  <label>الوقت</label>
                  <input
                    className="input"
                    name="time"
                    type="time"
                    required
                    disabled={loadingStates.medication}
                    style={{ width: '100%', boxSizing: 'border-box' }}
                  />
                </div>
              </div>
              <div className="form-row" style={{ marginBottom: 20 }}>
                <label>التكرار</label>
                <select
                  className="select"
                  name="frequency"
                  defaultValue="يومياً"
                  disabled={loadingStates.medication}
                  style={{ width: '100%', boxSizing: 'border-box' }}
                >
                  <option value="يومياً">يومياً</option>
                  <option value="مرتين يومياً">مرتين يومياً</option>
                  <option value="ثلاث مرات يومياً">ثلاث مرات يومياً</option>
                  <option value="أسبوعياً">أسبوعياً</option>
                  <option value="حسب الحاجة">حسب الحاجة</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button
                  className="submit-btn"
                  type="submit"
                  disabled={loadingStates.medication}
                  style={{
                    flex: 1,
                    opacity: loadingStates.medication ? 0.6 : 1,
                    cursor: loadingStates.medication ? 'not-allowed' : 'pointer'
                  }}
                >
                  {loadingStates.medication ? 'جاري الحفظ...' : 'حفظ'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowMedModal(false)}
                  disabled={loadingStates.medication}
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: 'var(--border)',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: loadingStates.medication ? 'not-allowed' : 'pointer',
                    opacity: loadingStates.medication ? 0.6 : 1
                  }}
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reminders Section */}
      <div>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>التذكيرات</h2>
        <Reminders />
      </div>
    </div>
  )
}
