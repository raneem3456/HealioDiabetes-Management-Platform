import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'

export default function DoctorClinicalFilesPage() {
  const { user } = useAuth()
  const [files, setFiles] = useState([])
  const [selectedFile, setSelectedFile] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [toast, setToast] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!user?.email) return
    fetch(`/api/doctor/clinical-files?professionalEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then((data) => setFiles(data.files || []))
      .catch(() => setFiles([]))
  }, [user?.email])

  const submitFile = async (e) => {
    e.preventDefault()
    if (!user?.email || loading) return
    setLoading(true)

    const form = new FormData(e.currentTarget)
    const payload = {
      patientEmail: form.get('patientEmail'),
      title: form.get('title'),
      category: form.get('category'),
      notes: form.get('notes') || '',
      professionalEmail: user.email
    }

    try {
      const response = await fetch('/api/doctor/clinical-files', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        setShowModal(false)
        setToast('✅ تم حفظ الملف بنجاح!')
        setTimeout(() => setToast(null), 3000)
        e.currentTarget.reset()
        // Wait a moment to ensure backend has saved
        await new Promise(resolve => setTimeout(resolve, 200))
        const refreshResponse = await fetch(`/api/doctor/clinical-files?professionalEmail=${encodeURIComponent(user.email)}`)
        if (refreshResponse.ok) {
          const data = await refreshResponse.json()
          setFiles(data.files || [])
        }
      } else {
        setToast('❌ حدث خطأ أثناء حفظ الملف')
        setTimeout(() => setToast(null), 3000)
      }
    } catch (error) {
      console.error('Error saving file:', error)
      setToast('❌ حدث خطأ أثناء حفظ الملف')
      setTimeout(() => setToast(null), 3000)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ direction: 'rtl' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700 }}>الملفات السريرية</h1>
        <button
          className="btn-primary"
          onClick={() => setShowModal(true)}
          style={{ padding: '12px 24px', fontSize: '0.95rem' }}
        >
          + ملف جديد
        </button>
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

      <div className="surface-card" style={{ padding: 24 }}>
        {files.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--muted)' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>📁</div>
            <div>لا توجد ملفات سريرية</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
            {files.slice().reverse().map((file, idx) => (
              <div
                key={idx}
                onClick={() => setSelectedFile(file)}
                style={{
                  padding: '20px',
                  background: 'rgba(100,108,255,0.05)',
                  borderRadius: '12px',
                  border: '1px solid var(--border)',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)'
                  e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)'
                  e.currentTarget.style.boxShadow = 'none'
                }}
              >
                <div style={{ fontSize: 20, marginBottom: 8 }}>
                  {file.category === 'diagnosis' ? '🔍' :
                   file.category === 'treatment' ? '💊' :
                   file.category === 'notes' ? '📝' : '📄'}
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>{file.title}</h3>
                <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 4 }}>
                  المريض: {file.patientEmail}
                </div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                  {new Date(file.ts || file.createdAt).toLocaleDateString('ar-SA')}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedFile && (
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
          onClick={() => setSelectedFile(null)}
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
              <h2 style={{ fontSize: 20, fontWeight: 600 }}>{selectedFile.title}</h2>
              <button
                onClick={() => setSelectedFile(null)}
                style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: 'var(--muted)' }}
              >
                ×
              </button>
            </div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 4 }}>المريض</div>
              <div style={{ fontSize: 16 }}>{selectedFile.patientEmail}</div>
            </div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 4 }}>التصنيف</div>
              <div style={{ fontSize: 16 }}>
                {selectedFile.category === 'diagnosis' ? '🔍 تشخيص' :
                 selectedFile.category === 'treatment' ? '💊 علاج' :
                 selectedFile.category === 'notes' ? '📝 ملاحظات' : '📄 أخرى'}
              </div>
            </div>
            {selectedFile.notes && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 4 }}>الملاحظات</div>
                <div style={{ fontSize: 16, whiteSpace: 'pre-wrap' }}>{selectedFile.notes}</div>
              </div>
            )}
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>
              {new Date(selectedFile.ts || selectedFile.createdAt).toLocaleString('ar-SA')}
            </div>
          </div>
        </div>
      )}

      {showModal && (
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
          onClick={() => setShowModal(false)}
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
              <h3 style={{ fontSize: 20, fontWeight: 600 }}>إنشاء ملف سريري</h3>
              <button
                onClick={() => setShowModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: 'var(--muted)' }}
              >
                ×
              </button>
            </div>
            <form onSubmit={submitFile}>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>البريد الإلكتروني للمريض</label>
                <input className="input" name="patientEmail" type="email" required />
              </div>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>العنوان</label>
                <input className="input" name="title" required />
              </div>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>التصنيف</label>
                <select className="select" name="category" required>
                  <option value="diagnosis">🔍 تشخيص</option>
                  <option value="treatment">💊 علاج</option>
                  <option value="notes">📝 ملاحظات</option>
                  <option value="other">📄 أخرى</option>
                </select>
              </div>
              <div className="form-row" style={{ marginBottom: 20 }}>
                <label>الملاحظات</label>
                <textarea className="input" name="notes" rows="5" style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="submit-btn" type="submit" disabled={loading} style={{ flex: 1, opacity: loading ? 0.6 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}>
                  {loading ? 'جاري الحفظ...' : 'حفظ الملف'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  disabled={loading}
                  style={{
                    flex: 1,
                    padding: '12px',
                    background: 'var(--border)',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    opacity: loading ? 0.6 : 1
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

