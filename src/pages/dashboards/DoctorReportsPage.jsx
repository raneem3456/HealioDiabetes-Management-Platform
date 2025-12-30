import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'

export default function DoctorReportsPage() {
  const { user } = useAuth()
  const [reports, setReports] = useState([])
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (!user?.email) return
    fetch(`/api/doctor/reports?professionalEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then((data) => setReports(data.reports || []))
      .catch(() => setReports([]))
  }, [user?.email])

  const generateReport = async (patientEmail, type) => {
    try {
      setToast('📄 جاري إنشاء التقرير...')
      const response = await fetch(`/api/doctor/reports/generate?professionalEmail=${encodeURIComponent(user.email)}&patientEmail=${encodeURIComponent(patientEmail)}&type=${type}`)
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `report_${patientEmail}_${new Date().toISOString().split('T')[0]}.pdf`
        a.click()
        window.URL.revokeObjectURL(url)
        setToast('✅ تم إنشاء التقرير بنجاح!')
        setTimeout(() => setToast(null), 3000)
      } else {
        throw new Error('فشل إنشاء التقرير')
      }
    } catch (error) {
      console.error('Error generating report:', error)
      setToast('❌ حدث خطأ أثناء إنشاء التقرير')
      setTimeout(() => setToast(null), 3000)
    }
  }

  return (
    <div style={{ direction: 'rtl' }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 32 }}>التقارير الطبية</h1>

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

      <div className="surface-card" style={{ padding: 24, marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 16 }}>إنشاء تقرير جديد</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12 }}>
          <input
            className="input"
            id="patientEmail"
            type="email"
            placeholder="البريد الإلكتروني للمريض"
            style={{ width: '100%', boxSizing: 'border-box' }}
          />
          <select className="select" id="reportType" style={{ width: '100%', boxSizing: 'border-box' }}>
            <option value="summary">ملخص شامل</option>
            <option value="glucose">تقرير السكر</option>
            <option value="medications">تقرير الأدوية</option>
            <option value="full">تقرير كامل</option>
          </select>
        </div>
        <button
          className="btn-primary"
          onClick={() => {
            const patientEmail = document.getElementById('patientEmail').value
            const reportType = document.getElementById('reportType').value
            if (patientEmail) {
              generateReport(patientEmail, reportType)
            } else {
              setToast('❌ يرجى إدخال بريد المريض')
              setTimeout(() => setToast(null), 3000)
            }
          }}
          style={{ marginTop: 12, width: '100%' }}
        >
          📄 إنشاء تقرير PDF
        </button>
      </div>

      <div className="surface-card" style={{ padding: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 20 }}>التقارير السابقة</h2>
        {reports.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--muted)' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>📄</div>
            <div>لا توجد تقارير سابقة</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {reports.slice().reverse().map((report, idx) => (
              <div
                key={idx}
                style={{
                  padding: '16px',
                  background: 'rgba(100,108,255,0.05)',
                  borderRadius: '8px',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>{report.type || 'تقرير شامل'}</div>
                  <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 4 }}>
                    المريض: {report.patientEmail}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                    {new Date(report.createdAt || report.ts).toLocaleString('ar-SA')}
                  </div>
                </div>
                <button
                  className="btn-secondary"
                  onClick={() => generateReport(report.patientEmail, report.type || 'summary')}
                  style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                >
                  📥 تحميل
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

