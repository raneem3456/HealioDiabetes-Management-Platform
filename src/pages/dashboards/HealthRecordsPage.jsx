import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'

export default function HealthRecordsPage() {
  const { user } = useAuth()
  const [records, setRecords] = useState([])
  const [filter, setFilter] = useState('all')
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (!user?.email) return
    fetch(`/api/patient/health-records?patientEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then((data) => setRecords(data.records || []))
      .catch(() => setRecords([]))
  }, [user?.email])

  const addRecord = async (e) => {
    e.preventDefault()
    if (!user?.email) return

    const form = new FormData(e.currentTarget)
    const payload = {
      type: form.get('type'),
      value: form.get('value'),
      unit: form.get('unit'),
      notes: form.get('notes') || '',
      date: form.get('date') || new Date().toISOString().split('T')[0],
      patientEmail: user.email
    }

    try {
      const response = await fetch('/api/patient/health-records', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        e.currentTarget.reset()
        setToast('✅ تم حفظ السجل بنجاح!')
        setTimeout(() => setToast(null), 3000)
        // Wait a moment to ensure backend has saved
        await new Promise(resolve => setTimeout(resolve, 200))
        const refreshResponse = await fetch(`/api/patient/health-records?patientEmail=${encodeURIComponent(user.email)}`)
        if (refreshResponse.ok) {
          const data = await refreshResponse.json()
          setRecords(data.records || [])
        }
      }
    } catch (error) {
      console.error('Error saving record:', error)
      setToast('❌ حدث خطأ أثناء حفظ السجل')
      setTimeout(() => setToast(null), 3000)
    }
  }

  const filteredRecords = filter === 'all' 
    ? records 
    : records.filter(r => r.type === filter)

  return (
    <div style={{ direction: 'rtl' }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 32 }}>السجلات الصحية</h1>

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

      <div className="surface-card" style={{ padding: 24, marginBottom: 32 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>إضافة سجل صحي جديد</h2>
        <form onSubmit={addRecord}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div>
              <label style={{ fontSize: 13, marginBottom: 6, display: 'block' }}>نوع السجل</label>
              <select className="select" name="type" required style={{ width: '100%', boxSizing: 'border-box' }}>
                <option value="blood_pressure">ضغط الدم</option>
                <option value="heart_rate">معدل النبض</option>
                <option value="temperature">درجة الحرارة</option>
                <option value="cholesterol">الكوليسترول</option>
                <option value="hba1c">HbA1c</option>
                <option value="other">أخرى</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: 13, marginBottom: 6, display: 'block' }}>القيمة</label>
              <input
                className="input"
                name="value"
                type="number"
                step="0.1"
                required
                style={{ width: '100%', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ fontSize: 13, marginBottom: 6, display: 'block' }}>الوحدة</label>
              <input
                className="input"
                name="unit"
                placeholder="مثلاً: mmHg, bpm, °C"
                required
                style={{ width: '100%', boxSizing: 'border-box' }}
              />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div>
              <label style={{ fontSize: 13, marginBottom: 6, display: 'block' }}>التاريخ</label>
              <input
                className="input"
                name="date"
                type="date"
                defaultValue={new Date().toISOString().split('T')[0]}
                style={{ width: '100%', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ fontSize: 13, marginBottom: 6, display: 'block' }}>ملاحظات (اختياري)</label>
              <input
                className="input"
                name="notes"
                placeholder="ملاحظات إضافية..."
                style={{ width: '100%', boxSizing: 'border-box' }}
              />
            </div>
          </div>
          <button className="submit-btn" type="submit" style={{ width: '100%' }}>
            حفظ السجل
          </button>
        </form>
      </div>

      <div style={{ marginBottom: 16 }}>
        <select
          className="select"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          style={{ padding: '8px 12px', fontSize: '14px' }}
        >
          <option value="all">جميع السجلات</option>
          <option value="blood_pressure">ضغط الدم</option>
          <option value="heart_rate">معدل النبض</option>
          <option value="temperature">درجة الحرارة</option>
          <option value="cholesterol">الكوليسترول</option>
          <option value="hba1c">HbA1c</option>
          <option value="other">أخرى</option>
        </select>
      </div>

      <div className="surface-card" style={{ padding: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>السجلات المسجلة</h2>
        {filteredRecords.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--muted)' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>📑</div>
            <div>لا توجد سجلات صحية</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
            {filteredRecords.slice().reverse().map((record, idx) => (
              <div
                key={idx}
                style={{
                  padding: '16px',
                  background: 'rgba(100, 108, 255, 0.05)',
                  borderRadius: '8px',
                  border: '1px solid var(--border)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <h3 style={{ fontSize: 16, fontWeight: 600, margin: 0 }}>
                    {record.type === 'blood_pressure' ? '🩺 ضغط الدم' :
                     record.type === 'heart_rate' ? '❤️ معدل النبض' :
                     record.type === 'temperature' ? '🌡️ درجة الحرارة' :
                     record.type === 'cholesterol' ? '🩸 الكوليسترول' :
                     record.type === 'hba1c' ? '📊 HbA1c' : '📝 أخرى'}
                  </h3>
                </div>
                <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--primary)', marginBottom: 8 }}>
                  {record.value} {record.unit}
                </div>
                {record.notes && (
                  <div style={{ fontSize: 14, color: 'var(--text)', marginBottom: 8 }}>
                    {record.notes}
                  </div>
                )}
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                  {new Date(record.date || record.ts).toLocaleDateString('ar-SA')}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

