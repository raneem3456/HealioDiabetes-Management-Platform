import { useState } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { useNavigate } from 'react-router-dom'

export default function InsulinCalculatorPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [toast, setToast] = useState(null)
  const [result, setResult] = useState(null)
  const [history, setHistory] = useState([])

  const calculateInsulin = async (e) => {
    e.preventDefault()
    if (!user?.email) return

    const form = new FormData(e.currentTarget)
    const carbs = Number(form.get('carbs'))
    const currentGlucose = Number(form.get('currentGlucose')) || null
    const targetGlucose = Number(form.get('targetGlucose') || 100)
    const icRatio = Number(form.get('icRatio') || 15)
    const correctionFactor = Number(form.get('correctionFactor') || 50)

    if (Number.isNaN(carbs) || carbs <= 0) {
      setToast('❌ يرجى إدخال كمية الكربوهيدرات')
      setTimeout(() => setToast(null), 3000)
      return
    }

    // Calculate meal bolus
    const mealBolus = carbs / icRatio

    // Calculate correction bolus
    let correctionBolus = 0
    if (currentGlucose && currentGlucose > targetGlucose) {
      const glucoseDiff = currentGlucose - targetGlucose
      correctionBolus = glucoseDiff / correctionFactor
    }

    const totalBolus = mealBolus + correctionBolus

    const calculation = {
      carbs,
      currentGlucose,
      targetGlucose,
      icRatio,
      correctionFactor,
      mealBolus: mealBolus.toFixed(1),
      correctionBolus: correctionBolus.toFixed(1),
      totalBolus: totalBolus.toFixed(1),
      timestamp: new Date().toISOString()
    }

    setResult(calculation)
    setHistory(prev => [calculation, ...prev].slice(0, 10))
  }

  const logInsulin = async () => {
    if (!result || !user?.email) return

    try {
      const response = await fetch('/api/patient/logs/insulin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          units: parseFloat(result.totalBolus),
          type: 'bolus',
          note: `حاسبة: ${result.carbs}g كربوهيدرات${result.currentGlucose ? `، السكر: ${result.currentGlucose} mg/dL` : ''}`,
          patientEmail: user.email
        })
      })

      if (response.ok) {
        setToast('✅ تم تسجيل الجرعة بنجاح!')
        setTimeout(() => {
          setToast(null)
          navigate('/dashboard/patient')
        }, 2000)
      }
    } catch (error) {
      console.error('Error logging insulin:', error)
      setToast('❌ حدث خطأ أثناء تسجيل الجرعة')
      setTimeout(() => setToast(null), 3000)
    }
  }

  return (
    <div style={{ direction: 'rtl' }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 32 }}>حاسبة جرعات الأنسولين الذكية</h1>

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

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        <div className="surface-card" style={{ padding: 24 }}>
          <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>حاسبة الأنسولين</h2>
          <form onSubmit={calculateInsulin}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 13, marginBottom: 6, display: 'block' }}>الكربوهيدرات (جم) *</label>
              <input
                className="input"
                name="carbs"
                type="number"
                min="0"
                step="1"
                required
                style={{ width: '100%', boxSizing: 'border-box' }}
              />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 13, marginBottom: 6, display: 'block' }}>السكر الحالي (mg/dL) - اختياري</label>
              <input
                className="input"
                name="currentGlucose"
                type="number"
                min="0"
                step="1"
                style={{ width: '100%', boxSizing: 'border-box' }}
              />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 13, marginBottom: 6, display: 'block' }}>السكر المستهدف (mg/dL)</label>
              <input
                className="input"
                name="targetGlucose"
                type="number"
                min="0"
                step="1"
                defaultValue="100"
                style={{ width: '100%', boxSizing: 'border-box' }}
              />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 13, marginBottom: 6, display: 'block' }}>نسبة الأنسولين/الكربوهيدرات</label>
              <input
                className="input"
                name="icRatio"
                type="number"
                min="1"
                step="1"
                defaultValue="15"
                style={{ width: '100%', boxSizing: 'border-box' }}
              />
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>
                1 وحدة لكل 15 جم كربوهيدرات (افتراضي)
              </div>
            </div>
            <div style={{ marginBottom: 20 }}>
              <label style={{ fontSize: 13, marginBottom: 6, display: 'block' }}>عامل التصحيح</label>
              <input
                className="input"
                name="correctionFactor"
                type="number"
                min="1"
                step="1"
                defaultValue="50"
                style={{ width: '100%', boxSizing: 'border-box' }}
              />
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>
                1 وحدة تخفض 50 mg/dL (افتراضي)
              </div>
            </div>
            <button className="submit-btn" type="submit" style={{ width: '100%' }}>
              🧮 احسب الجرعة
            </button>
          </form>
        </div>

        <div>
          {result && (
            <div className="surface-card" style={{ padding: 24, marginBottom: 24 }}>
              <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>نتيجة الحساب</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ padding: '16px', background: 'rgba(100,108,255,0.1)', borderRadius: '8px' }}>
                  <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 4 }}>الجرعة المقترحة</div>
                  <div style={{ fontSize: 32, fontWeight: 700, color: 'var(--primary)' }}>
                    {result.totalBolus} وحدة
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div style={{ padding: '12px', background: 'var(--surface)', borderRadius: '8px' }}>
                    <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 4 }}>للوجبة</div>
                    <div style={{ fontSize: 18, fontWeight: 600 }}>{result.mealBolus} وحدة</div>
                  </div>
                  {parseFloat(result.correctionBolus) > 0 && (
                    <div style={{ padding: '12px', background: 'var(--surface)', borderRadius: '8px' }}>
                      <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 4 }}>للتصحيح</div>
                      <div style={{ fontSize: 18, fontWeight: 600 }}>{result.correctionBolus} وحدة</div>
                    </div>
                  )}
                </div>
                <button
                  className="btn-primary"
                  onClick={logInsulin}
                  style={{ width: '100%', marginTop: 8 }}
                >
                  💾 تسجيل الجرعة
                </button>
              </div>
            </div>
          )}

          {history.length > 0 && (
            <div className="surface-card" style={{ padding: 24 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>سجل الحسابات</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: '400px', overflow: 'auto' }}>
                {history.map((calc, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '12px',
                      background: 'rgba(100,108,255,0.05)',
                      borderRadius: '8px',
                      fontSize: 14
                    }}
                  >
                    <div style={{ fontWeight: 600, marginBottom: 4 }}>
                      {calc.totalBolus} وحدة - {calc.carbs}g كربوهيدرات
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                      {new Date(calc.timestamp).toLocaleString('ar-SA')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

