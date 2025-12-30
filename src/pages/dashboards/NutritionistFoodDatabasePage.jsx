import { useEffect, useState } from 'react'
import { useAuth } from '../../auth/AuthContext'

export default function NutritionistFoodDatabasePage() {
  const { user } = useAuth()
  const [foods, setFoods] = useState([])
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [toast, setToast] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!user?.email) return
    fetch(`/api/nutritionist/food-database?professionalEmail=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then((data) => setFoods(data.foods || []))
      .catch(() => setFoods([]))
  }, [user?.email])

  const addFood = async (e) => {
    e.preventDefault()
    if (!user?.email || loading) return
    setLoading(true)

    const form = new FormData(e.currentTarget)
    const payload = {
      name: form.get('name'),
      calories: Number(form.get('calories')),
      carbs: Number(form.get('carbs')),
      protein: Number(form.get('protein')),
      fat: Number(form.get('fat')),
      serving: form.get('serving') || '100g',
      category: form.get('category'),
      professionalEmail: user.email
    }

    try {
      const response = await fetch('/api/nutritionist/food-database', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        setShowModal(false)
        setToast('✅ تم إضافة الطعام بنجاح!')
        setTimeout(() => setToast(null), 3000)
        e.currentTarget.reset()
        // Wait a moment to ensure backend has saved
        await new Promise(resolve => setTimeout(resolve, 200))
        const refreshResponse = await fetch(`/api/nutritionist/food-database?professionalEmail=${encodeURIComponent(user.email)}`)
        if (refreshResponse.ok) {
          const data = await refreshResponse.json()
          setFoods(data.foods || [])
        }
      }
    } catch (error) {
      console.error('Error adding food:', error)
      setToast('❌ حدث خطأ أثناء إضافة الطعام')
      setTimeout(() => setToast(null), 3000)
    } finally {
      setLoading(false)
    }
  }

  const filteredFoods = foods.filter(food =>
    food.name?.toLowerCase().includes(search.toLowerCase()) ||
    food.category?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={{ direction: 'rtl' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700 }}>قاعدة البيانات الغذائية</h1>
        <button
          className="btn-primary"
          onClick={() => setShowModal(true)}
          style={{ padding: '12px 24px', fontSize: '0.95rem' }}
        >
          + إضافة طعام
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

      <div style={{ marginBottom: 24 }}>
        <input
          className="input"
          placeholder="بحث في قاعدة البيانات..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: '100%', maxWidth: '400px', boxSizing: 'border-box' }}
        />
      </div>

      <div className="surface-card" style={{ padding: 24 }}>
        {filteredFoods.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--muted)' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>🍎</div>
            <div>لا توجد أطعمة في قاعدة البيانات</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
            {filteredFoods.map((food, idx) => (
              <div
                key={idx}
                style={{
                  padding: '20px',
                  background: 'rgba(16,185,129,0.05)',
                  borderRadius: '12px',
                  border: '1px solid var(--border)'
                }}
              >
                <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 12 }}>{food.name}</h3>
                <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 12 }}>
                  الفئة: {food.category || 'عام'} | الحصة: {food.serving || '100g'}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>السعرات</div>
                    <div style={{ fontSize: 16, fontWeight: 600 }}>{food.calories} kcal</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>الكربوهيدرات</div>
                    <div style={{ fontSize: 16, fontWeight: 600 }}>{food.carbs}g</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>البروتين</div>
                    <div style={{ fontSize: 16, fontWeight: 600 }}>{food.protein}g</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>الدهون</div>
                    <div style={{ fontSize: 16, fontWeight: 600 }}>{food.fat}g</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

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
              <h3 style={{ fontSize: 20, fontWeight: 600 }}>إضافة طعام جديد</h3>
              <button
                onClick={() => setShowModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: 'var(--muted)' }}
              >
                ×
              </button>
            </div>
            <form onSubmit={addFood}>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>اسم الطعام</label>
                <input className="input" name="name" required />
              </div>
              <div className="form-row" style={{ marginBottom: 16 }}>
                <label>الفئة</label>
                <select className="select" name="category" required>
                  <option value="fruits">فواكه</option>
                  <option value="vegetables">خضروات</option>
                  <option value="grains">حبوب</option>
                  <option value="protein">بروتين</option>
                  <option value="dairy">ألبان</option>
                  <option value="other">أخرى</option>
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                <div className="form-row">
                  <label>السعرات</label>
                  <input className="input" name="calories" type="number" min="0" required />
                </div>
                <div className="form-row">
                  <label>الحصة</label>
                  <input className="input" name="serving" defaultValue="100g" />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
                <div className="form-row">
                  <label>الكربوهيدرات (جم)</label>
                  <input className="input" name="carbs" type="number" min="0" required />
                </div>
                <div className="form-row">
                  <label>البروتين (جم)</label>
                  <input className="input" name="protein" type="number" min="0" required />
                </div>
                <div className="form-row">
                  <label>الدهون (جم)</label>
                  <input className="input" name="fat" type="number" min="0" required />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="submit-btn" type="submit" disabled={loading} style={{ flex: 1, opacity: loading ? 0.6 : 1, cursor: loading ? 'not-allowed' : 'pointer' }}>
                  {loading ? 'جاري الحفظ...' : 'حفظ'}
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

