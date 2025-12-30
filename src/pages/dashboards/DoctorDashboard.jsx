import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import StatCard from '../../components/StatCard'
import ListCard from '../../components/ListCard'
import Notifications from '../../components/Notifications'
import PatientsList from '../../components/PatientsList'
import GlucoseChart from '../../components/GlucoseChart'

export default function DoctorDashboard() {
  const { user } = useAuth()
  const [summary, setSummary] = useState(null)
  const [prescriptions, setPrescriptions] = useState([])
  const [labs, setLabs] = useState([])
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [patientData, setPatientData] = useState(null)
  const [patientGlucose, setPatientGlucose] = useState({ unit: 'mg/dL', points: [] })
  const [patientLogs, setPatientLogs] = useState({ meals: [], insulin: [], activity: [] })
  const [showRxModal, setShowRxModal] = useState(false)
  const [showLabModal, setShowLabModal] = useState(false)
  const [showPlanModal, setShowPlanModal] = useState(false)
  const [showPatientModal, setShowPatientModal] = useState(false)
  const [toast, setToast] = useState(null)
  const [advancedStats, setAdvancedStats] = useState(null)
  const [loadingStates, setLoadingStates] = useState({
    rx: false,
    lab: false,
    plan: false
  })

  const refresh = () => {
    if (!user?.email) return
    fetch(`/api/doctor/reports/summary?professionalEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then(setSummary)
      .catch(() => setSummary({ error: true }))
    fetch(`/api/doctor/prescriptions?professionalEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then(setPrescriptions)
      .catch(() => setPrescriptions([]))
    fetch(`/api/doctor/labs?professionalEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then(setLabs)
      .catch(() => setLabs([]))
  }

  useEffect(() => { refresh() }, [user?.email]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (selectedPatient && user?.email) {
      // Load patient data
      fetch(`/api/patient/overview?patientEmail=${encodeURIComponent(selectedPatient)}`)
        .then((r) => r.json())
        .then(setPatientData)
        .catch(() => setPatientData(null))

      fetch(`/api/patient/glucose?range=7d&patientEmail=${encodeURIComponent(selectedPatient)}`)
        .then((r) => r.json())
        .then(setPatientGlucose)
        .catch(() => setPatientGlucose({ unit: 'mg/dL', points: [] }))

      fetch(`/api/patient/logs?patientEmail=${encodeURIComponent(selectedPatient)}`)
        .then((r) => r.json())
        .then(setPatientLogs)
        .catch(() => setPatientLogs({ meals: [], insulin: [], activity: [] }))

      // Load advanced stats
      fetch(`/api/patient/glucose/analysis?patientEmail=${encodeURIComponent(selectedPatient)}`)
        .then((r) => r.json())
        .then(setAdvancedStats)
        .catch(() => setAdvancedStats(null))
    }
  }, [selectedPatient, user?.email])

  const handlePatientAccepted = () => {
    refresh()
  }

  const submitRx = async (e) => {
    e.preventDefault()
    if (!user?.email || loadingStates.rx) return
    setLoadingStates(prev => ({ ...prev, rx: true }))
    const f = new FormData(e.currentTarget)
    const payload = {
      patientEmail: f.get('patientEmail'),
      drug: f.get('drug'),
      dose: f.get('dose'),
      note: f.get('note') || '',
      professionalEmail: user.email
    }
    try {
      const response = await fetch('/api/doctor/prescriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      if (response.ok) {
        setShowRxModal(false)
        setToast('✅ تم حفظ الوصفة بنجاح!')
        setTimeout(() => setToast(null), 3000)
        e.currentTarget.reset()
        // Wait a moment to ensure backend has saved
        await new Promise(resolve => setTimeout(resolve, 200))
        refresh()
      } else {
        setToast('❌ حدث خطأ أثناء حفظ الوصفة')
        setTimeout(() => setToast(null), 3000)
      }
    } catch (error) {
      console.error('Error saving prescription:', error)
      setToast('❌ حدث خطأ أثناء حفظ الوصفة')
      setTimeout(() => setToast(null), 3000)
    } finally {
      setLoadingStates(prev => ({ ...prev, rx: false }))
    }
  }

  const submitLab = async (e) => {
    e.preventDefault()
    if (!user?.email || loadingStates.lab) return
    setLoadingStates(prev => ({ ...prev, lab: true }))
    const f = new FormData(e.currentTarget)
    const payload = {
      patientEmail: f.get('patientEmail'),
      test: f.get('test'),
      note: f.get('note') || '',
      professionalEmail: user.email
    }
    try {
      const response = await fetch('/api/doctor/labs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      if (response.ok) {
        setShowLabModal(false)
        setToast('✅ تم إرسال طلب التحليل بنجاح!')
        setTimeout(() => setToast(null), 3000)
        e.currentTarget.reset()
        refresh()
      } else {
        setToast('❌ حدث خطأ أثناء إرسال الطلب')
        setTimeout(() => setToast(null), 3000)
      }
    } catch (error) {
      console.error('Error submitting lab:', error)
      setToast('❌ حدث خطأ أثناء إرسال الطلب')
      setTimeout(() => setToast(null), 3000)
    } finally {
      setLoadingStates(prev => ({ ...prev, lab: false }))
    }
  }

  const submitPlan = async (e) => {
    e.preventDefault()
    if (!user?.email) return
    const f = new FormData(e.currentTarget)
    const payload = {
      patientEmail: f.get('patientEmail'),
      drug: f.get('drug'),
      dose: f.get('dose'),
      frequency: f.get('frequency'),
      duration: f.get('duration'),
      instructions: f.get('instructions') || '',
      professionalEmail: user.email
    }
    try {
      // Create prescription as treatment plan
      const response = await fetch('/api/doctor/prescriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientEmail: payload.patientEmail,
          drug: payload.drug,
          dose: payload.dose,
          note: `خطة علاج: ${payload.frequency}، المدة: ${payload.duration}، تعليمات: ${payload.instructions}`,
          professionalEmail: user.email
        })
      })
      if (response.ok) {
        setShowPlanModal(false)
        setToast('✅ تم إنشاء خطة العلاج بنجاح!')
        setTimeout(() => setToast(null), 3000)
        e.currentTarget.reset()
        // Wait a moment to ensure backend has saved
        await new Promise(resolve => setTimeout(resolve, 200))
        refresh()
      } else {
        setToast('❌ حدث خطأ أثناء إنشاء الخطة')
        setTimeout(() => setToast(null), 3000)
      }
    } catch (error) {
      console.error('Error creating plan:', error)
      setToast('❌ حدث خطأ أثناء إنشاء الخطة')
      setTimeout(() => setToast(null), 3000)
    } finally {
      setLoadingStates(prev => ({ ...prev, plan: false }))
    }
  }

  return (
    <div style={{ direction: 'rtl' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, margin: 0 }}>لوحة الطبيب</h1>
        <div style={{ display: 'flex', gap: 12 }}>
          <button
            className="btn-secondary"
            onClick={async () => {
              if (!user?.email) return
              try {
                setToast('📄 جاري إنشاء التقرير...')
                const res = await fetch(`/api/doctor/reports/pdf?professionalEmail=${encodeURIComponent(user.email)}`)
                const blob = await res.blob()
                const url = URL.createObjectURL(blob)
                const a = document.createElement('a')
                a.href = url
                a.download = `doctor_report_${new Date().toISOString().split('T')[0]}.pdf`
                a.click()
                URL.revokeObjectURL(url)
                setToast('✅ تم تحميل التقرير بنجاح!')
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
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            boxShadow: '0 6px 20px rgba(0,0,0,0.2)',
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

      {/* Summary Stats */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          <StatCard
            title="متوسط الجلوكوز"
            value={summary?.avgGlucose || '--'}
            hint="mg/dL"
            trend={summary?.avgGlucose ? (summary.avgGlucose > 180 ? -5 : summary.avgGlucose < 70 ? -10 : 2) : 0}
          />
          <StatCard
            title="eA1c"
            value={summary?.eA1c ? summary.eA1c.toFixed(1) : '--'}
            hint="%"
            trend={summary?.eA1c ? (summary.eA1c > 7 ? -3 : 1) : 0}
          />
          <StatCard
            title="عدد المرضى"
            value={summary?.patientsCount || 0}
            hint="مريض"
            trend={summary?.patientsCount > 0 ? 5 : 0}
          />
          <StatCard
            title="جرعات اليوم"
            value={summary?.dosesToday || 0}
            hint="جرعة"
            trend={summary?.dosesToday > 0 ? 3 : 0}
          />
        </div>
      </div>

      {/* Notifications & Patients */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 32 }}>
        <Notifications onAccept={handlePatientAccepted} />
        <PatientsList
          onPatientSelect={(email) => {
            setSelectedPatient(email)
            setShowPatientModal(true)
          }}
        />
      </div>

      {/* Quick Actions */}
      <div style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>إجراءات سريعة</h2>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button
            className="btn-primary"
            onClick={() => setShowRxModal(true)}
            style={{ padding: '12px 24px', fontSize: '0.95rem' }}
          >
            💊 إنشاء وصفة طبية
          </button>
          <button
            className="btn-primary"
            onClick={() => setShowLabModal(true)}
            style={{ padding: '12px 24px', fontSize: '0.95rem' }}
          >
            🧪 طلب تحليل
          </button>
          <button
            className="btn-primary"
            onClick={() => setShowPlanModal(true)}
            style={{ padding: '12px 24px', fontSize: '0.95rem' }}
          >
            📋 إنشاء خطة علاج
          </button>
        </div>
      </div>

      {/* Prescriptions & Lab Orders */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 32 }}>
        <ListCard
          title="الوصفات الطبية"
          items={prescriptions.slice().reverse()}
          renderItem={(rx) => (
            <div style={{ padding: '12px', borderBottom: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 8 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: 4 }}>
                    {rx.drug} — {rx.dose}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: 4 }}>
                    {rx.patientEmail}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                    {new Date(rx.ts).toLocaleString('ar-SA')}
                  </div>
                  {rx.note && (
                    <div style={{ fontSize: '0.85rem', marginTop: 8, padding: '8px', background: 'rgba(100,108,255,0.05)', borderRadius: '6px' }}>
                      {rx.note}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        />
        <ListCard
          title="طلبات التحليل"
          items={labs.slice().reverse()}
          renderItem={(lab) => (
            <div style={{ padding: '12px', borderBottom: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: 8 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.95rem', marginBottom: 4 }}>
                    {lab.test}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: 4 }}>
                    {lab.patientEmail}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                    {new Date(lab.ts).toLocaleString('ar-SA')}
                  </div>
                  {lab.note && (
                    <div style={{ fontSize: '0.85rem', marginTop: 8, padding: '8px', background: 'rgba(16,185,129,0.05)', borderRadius: '6px' }}>
                      {lab.note}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        />
      </div>

      {/* Patient Details Modal */}
      {showPatientModal && selectedPatient && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10000,
            padding: '20px'
          }}
          onClick={() => {
            setShowPatientModal(false)
            setSelectedPatient(null)
          }}
        >
          <div
            className="surface-card"
            style={{
              width: '90%',
              maxWidth: 900,
              maxHeight: '90vh',
              overflow: 'auto',
              padding: 24
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <h2 style={{ fontSize: 24, fontWeight: 700, margin: 0 }}>تفاصيل المريض</h2>
              <button
                onClick={() => {
                  setShowPatientModal(false)
                  setSelectedPatient(null)
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '28px',
                  cursor: 'pointer',
                  color: 'var(--muted)',
                  padding: '4px 8px'
                }}
              >
                ×
              </button>
            </div>

            <div style={{ marginBottom: 24 }}>
              <div style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 8 }}>البريد الإلكتروني</div>
              <div style={{ fontSize: '1rem', color: 'var(--muted)' }}>{selectedPatient}</div>
            </div>

            {/* Glucose Chart */}
            {patientGlucose.points.length > 0 && (
              <div style={{ marginBottom: 24 }}>
                <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>مخطط السكر (آخر 7 أيام)</h3>
                <div style={{ background: 'white', borderRadius: '12px', padding: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                  <GlucoseChart width={800} height={200} data={patientGlucose.points} unit={patientGlucose.unit} />
                </div>
              </div>
            )}

            {/* Advanced Stats */}
            {advancedStats && (
              <div style={{ marginBottom: 24 }}>
                <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 16 }}>التحليلات المتقدمة</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
                  <div className="surface-card" style={{ padding: 16, textAlign: 'center' }}>
                    <div style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: 8 }}>المتوسط اليومي</div>
                    <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--primary)' }}>
                      {advancedStats.dailyAvg?.toFixed(0) || '--'} mg/dL
                    </div>
                  </div>
                  <div className="surface-card" style={{ padding: 16, textAlign: 'center' }}>
                    <div style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: 8 }}>أعلى قراءة</div>
                    <div style={{ fontSize: '24px', fontWeight: 700, color: '#ef4444' }}>
                      {advancedStats.max?.toFixed(0) || '--'} mg/dL
                    </div>
                  </div>
                  <div className="surface-card" style={{ padding: 16, textAlign: 'center' }}>
                    <div style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: 8 }}>أدنى قراءة</div>
                    <div style={{ fontSize: '24px', fontWeight: 700, color: '#3b82f6' }}>
                      {advancedStats.min?.toFixed(0) || '--'} mg/dL
                    </div>
                  </div>
                  <div className="surface-card" style={{ padding: 16, textAlign: 'center' }}>
                    <div style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: 8 }}>الوقت في النطاق</div>
                    <div style={{ fontSize: '24px', fontWeight: 700, color: '#10b981' }}>
                      {advancedStats.timeInRange ? parseFloat(advancedStats.timeInRange).toFixed(0) : '--'}%
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Recent Activity */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
              <div className="surface-card" style={{ padding: 16 }}>
                <h4 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>الوجبات الأخيرة</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {patientLogs.meals.slice(-5).reverse().map((meal, idx) => (
                    <div key={idx} style={{ fontSize: '0.85rem' }}>
                      <div>{meal.carbs}g كربوهيدرات</div>
                      <div style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>
                        {new Date(meal.ts).toLocaleString('ar-SA')}
                      </div>
                    </div>
                  ))}
                  {patientLogs.meals.length === 0 && (
                    <div style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>لا توجد وجبات مسجلة</div>
                  )}
                </div>
              </div>
              <div className="surface-card" style={{ padding: 16 }}>
                <h4 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>جرعات الأنسولين</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {patientLogs.insulin.slice(-5).reverse().map((ins, idx) => (
                    <div key={idx} style={{ fontSize: '0.85rem' }}>
                      <div>{ins.units} وحدة ({ins.type})</div>
                      <div style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>
                        {new Date(ins.ts).toLocaleString('ar-SA')}
                      </div>
                    </div>
                  ))}
                  {patientLogs.insulin.length === 0 && (
                    <div style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>لا توجد جرعات مسجلة</div>
                  )}
                </div>
              </div>
              <div className="surface-card" style={{ padding: 16 }}>
                <h4 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>النشاط البدني</h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {patientLogs.activity.slice(-5).reverse().map((act, idx) => (
                    <div key={idx} style={{ fontSize: '0.85rem' }}>
                      <div>{act.minutes} دقيقة ({act.kind || 'نشاط'})</div>
                      <div style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>
                        {new Date(act.ts).toLocaleString('ar-SA')}
                      </div>
                    </div>
                  ))}
                  {patientLogs.activity.length === 0 && (
                    <div style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>لا يوجد نشاط مسجل</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Prescription Modal */}
      {showRxModal && (
        <div
          style={{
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
          onClick={() => setShowRxModal(false)}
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontSize: 20, fontWeight: 600 }}>إنشاء وصفة طبية</h3>
              <button
                onClick={() => setShowRxModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: 'var(--muted)' }}
              >
                ×
              </button>
            </div>
            <form onSubmit={submitRx}>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>البريد الإلكتروني للمريض</label>
                <input className="input" name="patientEmail" type="email" required />
              </div>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>اسم الدواء</label>
                <input className="input" name="drug" required />
              </div>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>الجرعة</label>
                <input className="input" name="dose" required placeholder="مثلاً: 500mg مرتين يومياً" />
              </div>
              <div className="form-row" style={{ marginBottom: 20 }}>
                <label>ملاحظات (اختياري)</label>
                <textarea className="input" name="note" rows="3" style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="submit-btn" type="submit" disabled={loadingStates.rx} style={{ flex: 1, opacity: loadingStates.rx ? 0.6 : 1, cursor: loadingStates.rx ? 'not-allowed' : 'pointer' }}>
                  {loadingStates.rx ? 'جاري الحفظ...' : 'حفظ الوصفة'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowRxModal(false)}
                  disabled={loadingStates.rx}
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: 'var(--border)',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: loadingStates.rx ? 'not-allowed' : 'pointer',
                    opacity: loadingStates.rx ? 0.6 : 1
                  }}
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lab Order Modal */}
      {showLabModal && (
        <div
          style={{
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
          onClick={() => setShowLabModal(false)}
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontSize: 20, fontWeight: 600 }}>طلب تحليل</h3>
              <button
                onClick={() => setShowLabModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: 'var(--muted)' }}
              >
                ×
              </button>
            </div>
            <form onSubmit={submitLab}>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>البريد الإلكتروني للمريض</label>
                <input className="input" name="patientEmail" type="email" required />
              </div>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>نوع التحليل</label>
                <input className="input" name="test" required placeholder="مثلاً: HbA1c، فحص السكر التراكمي" />
              </div>
              <div className="form-row" style={{ marginBottom: 20 }}>
                <label>ملاحظات (اختياري)</label>
                <textarea className="input" name="note" rows="3" style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="submit-btn" type="submit" disabled={loadingStates.lab} style={{ flex: 1, opacity: loadingStates.lab ? 0.6 : 1, cursor: loadingStates.lab ? 'not-allowed' : 'pointer' }}>
                  {loadingStates.lab ? 'جاري الإرسال...' : 'إرسال الطلب'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowLabModal(false)}
                  disabled={loadingStates.lab}
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: 'var(--border)',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: loadingStates.lab ? 'not-allowed' : 'pointer',
                    opacity: loadingStates.lab ? 0.6 : 1
                  }}
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Treatment Plan Modal */}
      {showPlanModal && (
        <div
          style={{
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
          onClick={() => setShowPlanModal(false)}
        >
          <div
            className="surface-card"
            style={{
              width: '90%',
              maxWidth: 600,
              padding: 24,
              maxHeight: '90vh',
              overflow: 'auto'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontSize: 20, fontWeight: 600 }}>إنشاء خطة علاج</h3>
              <button
                onClick={() => setShowPlanModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: 'var(--muted)' }}
              >
                ×
              </button>
            </div>
            <form onSubmit={submitPlan}>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>البريد الإلكتروني للمريض</label>
                <input className="input" name="patientEmail" type="email" required />
              </div>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>اسم الدواء</label>
                <input className="input" name="drug" required />
              </div>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>الجرعة</label>
                <input className="input" name="dose" required placeholder="مثلاً: 500mg" />
              </div>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>التكرار</label>
                <select className="select" name="frequency" required>
                  <option value="مرة واحدة يومياً">مرة واحدة يومياً</option>
                  <option value="مرتين يومياً">مرتين يومياً</option>
                  <option value="ثلاث مرات يومياً">ثلاث مرات يومياً</option>
                  <option value="أربع مرات يومياً">أربع مرات يومياً</option>
                  <option value="حسب الحاجة">حسب الحاجة</option>
                </select>
              </div>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>المدة</label>
                <input className="input" name="duration" required placeholder="مثلاً: 30 يوم" />
              </div>
              <div className="form-row" style={{ marginBottom: 20 }}>
                <label>تعليمات إضافية (اختياري)</label>
                <textarea className="input" name="instructions" rows="4" style={{ resize: 'vertical' }} placeholder="تعليمات خاصة للمريض..." />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="submit-btn" type="submit" disabled={loadingStates.plan} style={{ flex: 1, opacity: loadingStates.plan ? 0.6 : 1, cursor: loadingStates.plan ? 'not-allowed' : 'pointer' }}>
                  {loadingStates.plan ? 'جاري الإنشاء...' : 'إنشاء الخطة'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowPlanModal(false)}
                  disabled={loadingStates.plan}
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: 'var(--border)',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: loadingStates.plan ? 'not-allowed' : 'pointer',
                    opacity: loadingStates.plan ? 0.6 : 1
                  }}
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
