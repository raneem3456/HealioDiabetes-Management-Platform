import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import ListCard from '../../components/ListCard'
import StatCard from '../../components/StatCard'
import Notifications from '../../components/Notifications'
import PatientsList from '../../components/PatientsList'

export default function DietitianDashboard() {
  const { user } = useAuth()
  const [plans, setPlans] = useState([])
  const [summary, setSummary] = useState(null)
  const [feedback, setFeedback] = useState([])

  const refresh = () => {
    if (!user?.email) return
    fetch(`/api/nutritionist/plans?professionalEmail=${encodeURIComponent(user.email)}`).then((r) => r.json()).then(setPlans).catch(() => setPlans([]))
    fetch(`/api/nutritionist/overview?professionalEmail=${encodeURIComponent(user.email)}`).then((r) => r.json()).then(setSummary).catch(() => setSummary({}))
    fetch(`/api/nutritionist/feedback?professionalEmail=${encodeURIComponent(user.email)}`).then((r) => r.json()).then(setFeedback).catch(() => setFeedback([]))
  }
  useEffect(() => { refresh() }, [user?.email])

  const handlePatientAccepted = () => {
    refresh()
  }

  const submitPlan = async (e) => {
    e.preventDefault()
    if (!user?.email) return
    const f = new FormData(e.currentTarget)
    const payload = {
      patientEmail: f.get('patientEmail'),
      title: f.get('title'),
      calories: Number(f.get('calories')) || undefined,
      meals: (f.get('meals') || '').split('\n').filter(Boolean),
      professionalEmail: user.email
    }
    await fetch('/api/nutritionist/plans', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    e.currentTarget.reset()
    refresh()
  }

  const sendFeedback = async (e) => {
    e.preventDefault()
    if (!user?.email) return
    const f = new FormData(e.currentTarget)
    const payload = { 
      patientEmail: f.get('patientEmail'), 
      text: f.get('text'),
      professionalEmail: user.email
    }
    await fetch('/api/nutritionist/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    e.currentTarget.reset()
    refresh()
  }

  return (
    <div>
      <h2>لوحة أخصائي التغذية</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <Notifications onAccept={handlePatientAccepted} />
        <PatientsList />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
        <ListCard title="الخطط الحالية" items={plans.slice().reverse()} renderItem={(p) => (
          <div>
            <div style={{ fontWeight: 600 }}>{p.title} {p.calories ? `— ${p.calories} kcal` : ''}</div>
            <div className="helper">{p.patientEmail} — {new Date(p.ts).toLocaleDateString('ar-SA')}</div>
            {p.meals && p.meals.length > 0 && (
              <div className="helper" style={{ fontSize: '0.85rem', marginTop: 4 }}>
                {p.meals.slice(0, 2).join(' • ')}
                {p.meals.length > 2 && ` + ${p.meals.length - 2} وجبات أخرى`}
              </div>
            )}
          </div>
        )} />
        <div className="surface-card" style={{ padding: 16 }}>
          <h3>نظرة عامة</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <StatCard title="خطط فعالة" value={summary?.plansActive ?? plans.length} />
            <StatCard title="التوصيات" value={summary?.feedbackPending ?? feedback.length} />
            <StatCard title="متوسط الكربوهيدرات" value={summary?.avgCarbsPerMeal ?? 0} hint="جم/وجبة" />
            <StatCard title="عدد المرضى" value={summary?.patientsCount ?? 0} />
          </div>
        </div>
      </div>
      
      {feedback.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <ListCard title="التوصيات المرسلة" items={feedback.slice().reverse()} renderItem={(fb) => (
            <div>
              <div style={{ fontWeight: 600 }}>{fb.text}</div>
              <div className="helper">{fb.patientEmail} — {new Date(fb.ts).toLocaleDateString('ar-SA')}</div>
            </div>
          )} />
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
        <form className="surface-card" style={{ padding: 16 }} onSubmit={submitPlan}>
          <h3>إنشاء خطة غذائية</h3>
          <div className="form-row"><label>البريد</label><input className="input" name="patientEmail" type="email" required /></div>
          <div className="form-row"><label>العنوان</label><input className="input" name="title" required /></div>
          <div className="form-row"><label>السعرات</label><input className="input" name="calories" type="number" /></div>
          <div className="form-row"><label>الوجبات (كل سطر وجبة)</label><textarea className="input" name="meals" rows="4" /></div>
          <button className="submit-btn" type="submit">حفظ الخطة</button>
        </form>

        <form className="surface-card" style={{ padding: 16 }} onSubmit={sendFeedback}>
          <h3>إرسال توصية</h3>
          <div className="form-row"><label>البريد</label><input className="input" name="patientEmail" type="email" required /></div>
          <div className="form-row"><label>التوصية</label><input className="input" name="text" required /></div>
          <button className="submit-btn" type="submit">إرسال</button>
        </form>
      </div>
    </div>
  )
}




