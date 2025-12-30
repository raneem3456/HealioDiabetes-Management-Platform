import { useState, useEffect } from 'react'
import { useAuth } from '../../auth/AuthContext'
import { useSettings } from '../../context/SettingsContext'
import './Dashboard.css'

export default function SettingsPage() {
  const { user, login } = useAuth()
  const { settings: appSettings, updateSettings: updateAppSettings } = useSettings()
  const [settings, setSettings] = useState({
    notifications: {
      email: true,
      push: true,
      reminders: true,
      highGlucose: true,
      lowGlucose: true
    },
    privacy: {
      shareData: false,
      supporterMode: false
    },
    interface: {
      language: 'ar',
      theme: 'light'
    },
    emergency: {
      contacts: []
    }
  })
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)

  useEffect(() => {
    if (!user?.email) {
      // Fallback to localStorage if not logged in
      const saved = localStorage.getItem('userSettings')
      if (saved) {
        try {
          setSettings(JSON.parse(saved))
        } catch (e) {
          console.error('Failed to load settings:', e)
        }
      }
      return
    }

    // Load settings from API
    const loadSettings = async () => {
      try {
        const response = await fetch(`/api/user/settings?email=${encodeURIComponent(user.email)}`)
        if (response.ok) {
          const data = await response.json()
          setSettings(data)
        } else {
          // Fallback to localStorage
          const saved = localStorage.getItem('userSettings')
          if (saved) {
            try {
              setSettings(JSON.parse(saved))
            } catch (e) {
              console.error('Failed to load settings:', e)
            }
          }
        }
      } catch (error) {
        console.error('Error loading settings:', error)
        // Fallback to localStorage
        const saved = localStorage.getItem('userSettings')
        if (saved) {
          try {
            setSettings(JSON.parse(saved))
          } catch (e) {
            console.error('Failed to load settings:', e)
          }
        }
      }
    }

    loadSettings()
  }, [user?.email])

  const saveSettings = async () => {
    setSaving(true)
    try {
      // Save interface settings to app settings immediately
      if (settings.interface) {
        updateAppSettings(settings.interface)
      }

      // Save all settings to backend if user is logged in
      if (user?.email) {
        const response = await fetch('/api/user/settings', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: user.email,
            settings: settings
          })
        })
        if (!response.ok) {
          throw new Error('فشل حفظ الإعدادات')
        }
      } else {
        // Fallback to localStorage if not logged in
        localStorage.setItem('userSettings', JSON.stringify(settings))
      }

      setMessage({ type: 'success', text: 'تم حفظ الإعدادات بنجاح' })
      setTimeout(() => setMessage(null), 3000)
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'فشل حفظ الإعدادات' })
    } finally {
      setSaving(false)
    }
  }

  const toggleSetting = (category, key) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: !prev[category][key]
      }
    }))
  }

  const SettingSection = ({ title, icon, children }) => (
    <div className="surface-card" style={{ padding: 24, marginBottom: 24 }}>
      <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
        <span>{icon}</span>
        <span>{title}</span>
      </h3>
      {children}
    </div>
  )

  const SettingItem = ({ label, description, icon, children }) => (
    <div style={{
      display: 'flex',
      alignItems: 'flex-start',
      gap: 16,
      padding: '16px 0',
      borderBottom: '1px solid var(--border)'
    }}>
      <div style={{ fontSize: '24px', flexShrink: 0 }}>{icon}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600, marginBottom: 4 }}>{label}</div>
        {description && (
          <div style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: 12 }}>
            {description}
          </div>
        )}
        {children}
      </div>
    </div>
  )

  const Toggle = ({ checked, onChange }) => (
    <label style={{
      position: 'relative',
      display: 'inline-block',
      width: 48,
      height: 24,
      cursor: 'pointer'
    }}>
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        style={{ opacity: 0, width: 0, height: 0 }}
      />
      <span style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: checked ? 'var(--primary)' : '#ccc',
        borderRadius: '24px',
        transition: '0.3s'
      }}>
        <span style={{
          position: 'absolute',
          height: '18px',
          width: '18px',
          left: checked ? '26px' : '3px',
          bottom: '3px',
          background: '#fff',
          borderRadius: '50%',
          transition: '0.3s',
          boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
        }} />
      </span>
    </label>
  )

  return (
    <div style={{ direction: 'rtl', maxWidth: '900px' }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 32 }}>المعلومات الشخصية والإعدادات</h1>

      {message && (
        <div
          className={`dashboard-alert ${message.type}`}
          style={{
            marginBottom: 24,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            cursor: 'pointer',
            position: 'relative'
          }}
          onClick={() => setMessage(null)}
        >
          <span style={{ fontSize: '18px', flexShrink: 0 }}>
            {message.type === 'success' ? '✅' : message.type === 'error' ? '❌' : message.type === 'info' ? 'ℹ️' : '⚠️'}
          </span>
          <span style={{ flex: 1 }}>{message.text}</span>
          <span
            style={{
              fontSize: '20px',
              opacity: 0.7,
              cursor: 'pointer',
              flexShrink: 0,
              paddingLeft: '8px'
            }}
            onClick={(e) => {
              e.stopPropagation();
              setMessage(null);
            }}
          >
            ×
          </span>
        </div>
      )}

      {/* Account Section */}
      <SettingSection title="الحساب" icon="👤">
        <SettingItem
          label="الصورة الشخصية"
          description="قم برفع أو تغيير صورتك الشخصية"
          icon="🖼️"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{
                width: 100,
                height: 100,
                borderRadius: '50%',
                overflow: 'hidden',
                border: '3px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: user?.profileImage ? 'transparent' : 'linear-gradient(135deg, var(--primary), var(--primary-600))',
                color: user?.profileImage ? 'transparent' : '#fff',
                fontWeight: 600,
                fontSize: 32
              }}>
                {user?.profileImage ? (
                  <img
                    src={user.profileImage}
                    alt="الصورة الشخصية"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.parentElement.style.background = 'linear-gradient(135deg, var(--primary), var(--primary-600))';
                      e.target.parentElement.style.color = '#fff';
                      e.target.parentElement.textContent = (user?.name || user?.email || 'U').charAt(0).toUpperCase();
                    }}
                  />
                ) : (
                  (user?.name || user?.email || 'U').charAt(0).toUpperCase()
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <input
                  type="file"
                  id="profileImageInput"
                  accept="image/jpeg,image/jpg,image/png"
                  style={{ display: 'none' }}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;

                    if (file.size > 5 * 1024 * 1024) {
                      setMessage({ type: 'error', text: 'حجم الملف يجب أن يكون أقل من 5 ميجابايت' });
                      return;
                    }

                    // Validate file type
                    if (!file.type.match(/^image\/(jpeg|jpg|png)$/)) {
                      setMessage({ type: 'error', text: 'يجب أن يكون الملف بصيغة JPG أو PNG' });
                      return;
                    }

                    setMessage({ type: 'info', text: 'جاري رفع الصورة...' });
                    try {
                      // Step 1: Upload file
                      const formData = new FormData();
                      formData.append('file', file);
                      const uploadRes = await fetch('/api/upload', {
                        method: 'POST',
                        body: formData
                      });

                      if (!uploadRes.ok) {
                        let errorText = 'فشل رفع الملف';
                        try {
                          const errorData = await uploadRes.text();
                          if (errorData) {
                            const parsed = JSON.parse(errorData);
                            errorText = parsed.error || parsed.message || errorText;
                          }
                        } catch {
                          // If parsing fails, use default error
                        }
                        throw new Error(errorText);
                      }

                      let uploadData;
                      try {
                        const responseText = await uploadRes.text();
                        uploadData = responseText ? JSON.parse(responseText) : {};
                      } catch (parseErr) {
                        console.error('Failed to parse upload response:', parseErr);
                        throw new Error('فشل قراءة استجابة السيرفر');
                      }

                      const imageUrl = uploadData.url || uploadData.path || uploadData.fileUrl;

                      if (!imageUrl) {
                        throw new Error('لم يتم الحصول على رابط الصورة من السيرفر');
                      }

                      // Step 2: Update profile image
                      const updateRes = await fetch('/api/user/profile-image', {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ email: user?.email, profileImage: imageUrl })
                      });

                      if (!updateRes.ok) {
                        let errorText = 'فشل تحديث الصورة الشخصية';
                        try {
                          const errorData = await updateRes.text();
                          if (errorData) {
                            const parsed = JSON.parse(errorData);
                            errorText = parsed.error || parsed.message || errorText;
                          }
                        } catch {
                          // If parsing fails, use default error
                        }
                        throw new Error(errorText);
                      }

                      let updateData;
                      try {
                        const responseText = await updateRes.text();
                        updateData = responseText ? JSON.parse(responseText) : {};
                      } catch (parseErr) {
                        console.error('Failed to parse update response:', parseErr);
                        throw new Error('فشل قراءة استجابة السيرفر');
                      }

                      // Update user in context
                      if (updateData.user && login) {
                        const updatedUser = { ...user, profileImage: updateData.user.profileImage || imageUrl };
                        login(updatedUser, null);
                      } else if (login) {
                        // Fallback: update with the imageUrl we got
                        const updatedUser = { ...user, profileImage: imageUrl };
                        login(updatedUser, null);
                      }

                      setMessage({ type: 'success', text: 'تم تحديث الصورة الشخصية بنجاح' });
                      setTimeout(() => setMessage(null), 3000);
                    } catch (err) {
                      console.error('Error uploading profile image:', err);
                      setMessage({ type: 'error', text: err.message || 'حدث خطأ أثناء رفع الصورة' });
                      setTimeout(() => setMessage(null), 5000);
                    }
                    e.target.value = '';
                  }}
                />
                <label
                  htmlFor="profileImageInput"
                  className="submit-btn"
                  style={{
                    padding: '8px 16px',
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    display: 'inline-block'
                  }}
                >
                  📤 اختر صورة جديدة
                </label>
                {user?.profileImage && (
                  <button
                    className="btn-secondary"
                    style={{ padding: '8px 16px', fontSize: '0.9rem' }}
                    disabled={saving}
                    onClick={async () => {
                      if (saving) return
                      if (!confirm('هل أنت متأكد من حذف الصورة الشخصية؟')) return;

                      setSaving(true)
                      setMessage({ type: 'info', text: 'جاري حذف الصورة...' });
                      try {
                        const updateRes = await fetch('/api/user/profile-image', {
                          method: 'PUT',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ email: user?.email, profileImage: null })
                        });

                        if (!updateRes.ok) {
                          let errorText = 'فشل حذف الصورة الشخصية';
                          try {
                            const errorData = await updateRes.text();
                            if (errorData) {
                              const parsed = JSON.parse(errorData);
                              errorText = parsed.error || parsed.message || errorText;
                            }
                          } catch {
                            // If parsing fails, use default error
                          }
                          throw new Error(errorText);
                        }

                        let updateData;
                        try {
                          const responseText = await updateRes.text();
                          updateData = responseText ? JSON.parse(responseText) : {};
                        } catch (parseErr) {
                          console.error('Failed to parse delete response:', parseErr);
                          // Continue with deletion even if parsing fails
                          updateData = {};
                        }

                        // Update user in context
                        if (updateData.user && login) {
                          const updatedUser = { ...user, profileImage: null };
                          login(updatedUser, null);
                        } else if (login) {
                          // Fallback: update without image
                          const updatedUser = { ...user, profileImage: null };
                          login(updatedUser, null);
                        }

                        setMessage({ type: 'success', text: 'تم حذف الصورة الشخصية بنجاح' });
                        setTimeout(() => setMessage(null), 3000);
                      } catch (err) {
                        console.error('Error deleting profile image:', err);
                        setMessage({ type: 'error', text: err.message || 'حدث خطأ أثناء حذف الصورة' });
                        setTimeout(() => setMessage(null), 5000);
                      } finally {
                        setSaving(false)
                      }
                    }}
                  >
                    🗑️ حذف الصورة
                  </button>
                )}
              </div>
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
              يمكنك رفع صور بصيغة JPG أو PNG بحجم أقصى 5 ميجابايت
            </div>
          </div>
        </SettingItem>
        <SettingItem
          label="المعلومات الشخصية"
          description="إدارة معلوماتك الشخصية"
          icon="📝"
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault()
              if (!user?.email || saving) return
              const form = new FormData(e.currentTarget)
              const name = form.get('name')?.trim()
              if (!name) {
                setMessage({ type: 'error', text: 'الاسم مطلوب' })
                return
              }

              setSaving(true)
              try {
                const response = await fetch('/api/auth/profile/name', {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    email: user.email,
                    name
                  })
                })

                if (!response.ok) {
                  const errorData = await response.json().catch(() => ({ error: 'فشل تحديث المعلومات' }))
                  throw new Error(errorData.error || 'فشل تحديث المعلومات')
                }

                const data = await response.json()
                if (data.user && login) {
                  login({
                    ...user,
                    name: data.user.name,
                    patientInfo: data.user.patientInfo,
                    professionalInfo: data.user.professionalInfo
                  }, null)
                }

                setMessage({ type: 'success', text: 'تم تحديث المعلومات بنجاح' })
                setTimeout(() => setMessage(null), 3000)
              } catch (err) {
                setMessage({ type: 'error', text: err.message || 'حدث خطأ أثناء تحديث المعلومات' })
              } finally {
                setSaving(false)
              }
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
          >
            <div>
              <label style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: 6, display: 'block' }}>الاسم الكامل</label>
              <input
                className="input"
                name="name"
                type="text"
                defaultValue={user?.name || ''}
                required
                style={{ width: '100%', maxWidth: '400px', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: 6, display: 'block' }}>البريد الإلكتروني</label>
              <input
                className="input"
                type="email"
                value={user?.email || ''}
                disabled
                style={{ width: '100%', maxWidth: '400px', boxSizing: 'border-box', opacity: 0.6, cursor: 'not-allowed' }}
              />
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>
                البريد الإلكتروني لا يمكن تغييره
              </div>
            </div>
            <div>
              <label style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: 6, display: 'block' }}>الدور</label>
              <input
                className="input"
                type="text"
                value={user?.role === 'patient' ? 'مريض' :
                  user?.role === 'doctor' ? 'طبيب' :
                    user?.role === 'nutritionist' ? 'أخصائي تغذية' :
                      user?.role === 'coach' ? 'كوتش' :
                        user?.role === 'admin' ? 'مدير' : user?.role || ''}
                disabled
                style={{ width: '100%', maxWidth: '400px', boxSizing: 'border-box', opacity: 0.6, cursor: 'not-allowed' }}
              />
            </div>

            {/* Role-specific information */}
            {user?.role === 'patient' && user?.patientInfo && (
              <div style={{ marginTop: 16, padding: '16px', background: 'rgba(100,108,255,0.05)', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: 12 }}>معلومات المرض</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, fontSize: '0.85rem' }}>
                  <div>
                    <span style={{ color: 'var(--muted)' }}>نوع السكري: </span>
                    <span>{user.patientInfo.diabetesType || 'غير محدد'}</span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--muted)' }}>العمر: </span>
                    <span>{user.patientInfo.age || 'غير محدد'}</span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--muted)' }}>تاريخ التشخيص: </span>
                    <span>{user.patientInfo.diagnosisDate ? new Date(user.patientInfo.diagnosisDate).toLocaleDateString('ar-SA') : 'غير محدد'}</span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--muted)' }}>تاريخ بداية المرض: </span>
                    <span>{user.patientInfo.diabetesStartDate ? new Date(user.patientInfo.diabetesStartDate).toLocaleDateString('ar-SA') : 'غير محدد'}</span>
                  </div>
                </div>
              </div>
            )}

            {(user?.role === 'doctor' || user?.role === 'nutritionist' || user?.role === 'coach') && user?.professionalInfo && (
              <div style={{ marginTop: 16, padding: '16px', background: 'rgba(100,108,255,0.05)', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: 12 }}>معلومات المهنية</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.85rem' }}>
                  <div>
                    <span style={{ color: 'var(--muted)' }}>رقم الترخيص: </span>
                    <span>{user.professionalInfo.licenseNumber || 'غير محدد'}</span>
                  </div>
                  <div>
                    <span style={{ color: 'var(--muted)' }}>التخصص: </span>
                    <span>{user.professionalInfo.specialization || 'غير محدد'}</span>
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="submit-btn"
              disabled={saving}
              style={{ width: 'fit-content', padding: '10px 20px', marginTop: 8 }}
            >
              {saving ? 'جاري الحفظ...' : 'حفظ التغييرات'}
            </button>
          </form>
        </SettingItem>
        <SettingItem
          label="كلمة المرور"
          description="تغيير كلمة المرور"
          icon="🔒"
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault()
              if (!user?.email || saving) return
              const form = new FormData(e.currentTarget)
              const currentPassword = form.get('currentPassword')
              const newPassword = form.get('newPassword')
              const confirmPassword = form.get('confirmPassword')

              if (!currentPassword || !newPassword || !confirmPassword) {
                setMessage({ type: 'error', text: 'جميع الحقول مطلوبة' })
                return
              }

              if (newPassword !== confirmPassword) {
                setMessage({ type: 'error', text: 'كلمات المرور غير متطابقة' })
                return
              }

              if (newPassword.length < 6) {
                setMessage({ type: 'error', text: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' })
                return
              }

              setSaving(true)
              try {
                // First verify current password
                const verifyResponse = await fetch('/api/auth/login', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    email: user.email,
                    password: currentPassword
                  })
                })

                if (!verifyResponse.ok) {
                  throw new Error('كلمة المرور الحالية غير صحيحة')
                }

                // Update password
                const updateResponse = await fetch('/api/auth/change-password', {
                  method: 'PUT',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    email: user.email,
                    currentPassword,
                    newPassword
                  })
                })

                if (!updateResponse.ok) {
                  const errorData = await updateResponse.json().catch(() => ({ error: 'فشل تغيير كلمة المرور' }))
                  throw new Error(errorData.error || 'فشل تغيير كلمة المرور')
                }

                setMessage({ type: 'success', text: 'تم تغيير كلمة المرور بنجاح' })
                setTimeout(() => setMessage(null), 3000)
                e.target.reset()
              } catch (err) {
                setMessage({ type: 'error', text: err.message || 'حدث خطأ أثناء تغيير كلمة المرور' })
              } finally {
                setSaving(false)
              }
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: '400px' }}
          >
            <div>
              <label style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: 6, display: 'block' }}>كلمة المرور الحالية</label>
              <input
                className="input"
                name="currentPassword"
                type="password"
                required
                style={{ width: '100%', boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: 6, display: 'block' }}>كلمة المرور الجديدة</label>
              <input
                className="input"
                name="newPassword"
                type="password"
                required
                minLength={6}
                style={{ width: '100%', boxSizing: 'border-box' }}
              />
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>
                يجب أن تكون 6 أحرف على الأقل
              </div>
            </div>
            <div>
              <label style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: 6, display: 'block' }}>تأكيد كلمة المرور</label>
              <input
                className="input"
                name="confirmPassword"
                type="password"
                required
                style={{ width: '100%', boxSizing: 'border-box' }}
              />
            </div>
            <button
              type="submit"
              className="submit-btn"
              disabled={saving}
              style={{ width: 'fit-content', padding: '10px 20px', marginTop: 8 }}
            >
              {saving ? 'جاري الحفظ...' : 'تغيير كلمة المرور'}
            </button>
          </form>
        </SettingItem>
      </SettingSection>

      {/* Notifications Section - Role-specific */}
      <SettingSection title="الإشعارات" icon="🔔">
        {Object.entries(settings.notifications || {}).map(([key, value]) => (
          <SettingItem
            key={key}
            label={getNotificationLabel(key, user?.role)}
            description={getNotificationDescription(key, user?.role)}
            icon="🔔"
          >
            <Toggle
              checked={value}
              onChange={() => toggleSetting('notifications', key)}
            />
          </SettingItem>
        ))}
      </SettingSection>

      {/* Role-specific Settings */}
      {user?.role === 'patient' && (
        <>
          {/* Health Settings */}
          <SettingSection title="الإعدادات الصحية" icon="🏥">
            <SettingItem
              label="نطاق السكر المستهدف"
              description="النطاق المستهدف لمستويات السكر في الدم"
              icon="📊"
            >
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <input
                  className="input"
                  type="number"
                  value={settings.health?.glucoseTargetRange?.min || 70}
                  onChange={(e) => {
                    setSettings(prev => ({
                      ...prev,
                      health: {
                        ...prev.health,
                        glucoseTargetRange: {
                          ...prev.health?.glucoseTargetRange,
                          min: Number(e.target.value)
                        }
                      }
                    }))
                  }}
                  style={{ width: '100px' }}
                />
                <span>إلى</span>
                <input
                  className="input"
                  type="number"
                  value={settings.health?.glucoseTargetRange?.max || 180}
                  onChange={(e) => {
                    setSettings(prev => ({
                      ...prev,
                      health: {
                        ...prev.health,
                        glucoseTargetRange: {
                          ...prev.health?.glucoseTargetRange,
                          max: Number(e.target.value)
                        }
                      }
                    }))
                  }}
                  style={{ width: '100px' }}
                />
                <span>mg/dL</span>
              </div>
            </SettingItem>
            <SettingItem
              label="هدف HbA1c"
              description="الهدف المطلوب لفحص HbA1c"
              icon="🎯"
            >
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <input
                  className="input"
                  type="number"
                  step="0.1"
                  value={settings.health?.hba1cTarget || 7.0}
                  onChange={(e) => {
                    setSettings(prev => ({
                      ...prev,
                      health: {
                        ...prev.health,
                        hba1cTarget: Number(e.target.value)
                      }
                    }))
                  }}
                  style={{ width: '100px' }}
                />
                <span>%</span>
              </div>
            </SettingItem>
            <SettingItem
              label="تسجيل تلقائي للأنسولين"
              description="تسجيل جرعات الأنسولين تلقائياً"
              icon="💉"
            >
              <Toggle
                checked={settings.health?.autoLogInsulin || false}
                onChange={() => {
                  setSettings(prev => ({
                    ...prev,
                    health: {
                      ...prev.health,
                      autoLogInsulin: !prev.health?.autoLogInsulin
                    }
                  }))
                }}
              />
            </SettingItem>
            <SettingItem
              label="تسجيل تلقائي للوجبات"
              description="تسجيل الوجبات تلقائياً"
              icon="🍽️"
            >
              <Toggle
                checked={settings.health?.autoLogMeals || false}
                onChange={() => {
                  setSettings(prev => ({
                    ...prev,
                    health: {
                      ...prev.health,
                      autoLogMeals: !prev.health?.autoLogMeals
                    }
                  }))
                }}
              />
            </SettingItem>
          </SettingSection>

          {/* Goals Settings */}
          <SettingSection title="الأهداف اليومية" icon="🎯">
            <SettingItem
              label="الكربوهيدرات اليومية"
              description="الهدف اليومي للكربوهيدرات بالجرام"
              icon="🍞"
            >
              <input
                className="input"
                type="number"
                value={settings.goals?.dailyCarbs || 150}
                onChange={(e) => {
                  setSettings(prev => ({
                    ...prev,
                    goals: {
                      ...prev.goals,
                      dailyCarbs: Number(e.target.value)
                    }
                  }))
                }}
                style={{ width: '150px' }}
              />
              <span style={{ marginLeft: 8 }}>جم</span>
            </SettingItem>
            <SettingItem
              label="جرعات الأنسولين اليومية"
              description="الهدف اليومي لجرعات الأنسولين"
              icon="💉"
            >
              <input
                className="input"
                type="number"
                value={settings.goals?.dailyInsulin || 4}
                onChange={(e) => {
                  setSettings(prev => ({
                    ...prev,
                    goals: {
                      ...prev.goals,
                      dailyInsulin: Number(e.target.value)
                    }
                  }))
                }}
                style={{ width: '150px' }}
              />
            </SettingItem>
            <SettingItem
              label="النشاط اليومي"
              description="الهدف اليومي للنشاط بالدقائق"
              icon="🏃"
            >
              <input
                className="input"
                type="number"
                value={settings.goals?.dailyActivity || 30}
                onChange={(e) => {
                  setSettings(prev => ({
                    ...prev,
                    goals: {
                      ...prev.goals,
                      dailyActivity: Number(e.target.value)
                    }
                  }))
                }}
                style={{ width: '150px' }}
              />
              <span style={{ marginLeft: 8 }}>دقيقة</span>
            </SettingItem>
            <SettingItem
              label="الخطوات الأسبوعية"
              description="الهدف الأسبوعي للخطوات"
              icon="👣"
            >
              <input
                className="input"
                type="number"
                value={settings.goals?.weeklySteps || 10000}
                onChange={(e) => {
                  setSettings(prev => ({
                    ...prev,
                    goals: {
                      ...prev.goals,
                      weeklySteps: Number(e.target.value)
                    }
                  }))
                }}
                style={{ width: '150px' }}
              />
            </SettingItem>
          </SettingSection>

          {/* Privacy Settings */}
          <SettingSection title="الخصوصية" icon="🛡️">
            <SettingItem
              label="مشاركة البيانات"
              description="السماح بمشاركة البيانات مع المختصين"
              icon="📊"
            >
              <Toggle
                checked={settings.privacy?.shareData || false}
                onChange={() => toggleSetting('privacy', 'shareData')}
              />
            </SettingItem>
            <SettingItem
              label="وضع الدعم"
              description="السماح لأفراد العائلة بمشاهدة بياناتك"
              icon="👨‍👩‍👧"
            >
              <Toggle
                checked={settings.privacy?.supporterMode || false}
                onChange={() => toggleSetting('privacy', 'supporterMode')}
              />
            </SettingItem>
          </SettingSection>
        </>
      )}

      {user?.role === 'doctor' && (
        <>
          {/* Work Settings */}
          <SettingSection title="إعدادات العمل" icon="💼">
            <SettingItem
              label="ساعات العمل"
              description="ساعات العمل اليومية"
              icon="🕐"
            >
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <input
                  className="input"
                  type="time"
                  value={settings.work?.workingHours?.start || '09:00'}
                  onChange={(e) => {
                    setSettings(prev => ({
                      ...prev,
                      work: {
                        ...prev.work,
                        workingHours: {
                          ...prev.work?.workingHours,
                          start: e.target.value
                        }
                      }
                    }))
                  }}
                  style={{ width: '120px' }}
                />
                <span>إلى</span>
                <input
                  className="input"
                  type="time"
                  value={settings.work?.workingHours?.end || '17:00'}
                  onChange={(e) => {
                    setSettings(prev => ({
                      ...prev,
                      work: {
                        ...prev.work,
                        workingHours: {
                          ...prev.work?.workingHours,
                          end: e.target.value
                        }
                      }
                    }))
                  }}
                  style={{ width: '120px' }}
                />
              </div>
            </SettingItem>
            <SettingItem
              label="الحد الأقصى للمرضى يومياً"
              description="عدد المرضى الأقصى في اليوم"
              icon="👥"
            >
              <input
                className="input"
                type="number"
                value={settings.work?.maxPatientsPerDay || 20}
                onChange={(e) => {
                  setSettings(prev => ({
                    ...prev,
                    work: {
                      ...prev.work,
                      maxPatientsPerDay: Number(e.target.value)
                    }
                  }))
                }}
                style={{ width: '150px' }}
              />
            </SettingItem>
            <SettingItem
              label="قبول المرضى تلقائياً"
              description="قبول المرضى الجدد تلقائياً"
              icon="✅"
            >
              <Toggle
                checked={settings.work?.autoAcceptPatients || false}
                onChange={() => {
                  setSettings(prev => ({
                    ...prev,
                    work: {
                      ...prev.work,
                      autoAcceptPatients: !prev.work?.autoAcceptPatients
                    }
                  }))
                }}
              />
            </SettingItem>
          </SettingSection>

          {/* Clinical Settings */}
          <SettingSection title="الإعدادات السريرية" icon="🔬">
            <SettingItem
              label="وحدة قياس السكر الافتراضية"
              description="الوحدة المستخدمة لعرض مستويات السكر"
              icon="📊"
            >
              <select
                className="select"
                value={settings.clinical?.defaultGlucoseUnit || 'mg/dL'}
                onChange={(e) => {
                  setSettings(prev => ({
                    ...prev,
                    clinical: {
                      ...prev.clinical,
                      defaultGlucoseUnit: e.target.value
                    }
                  }))
                }}
                style={{ width: '150px' }}
              >
                <option value="mg/dL">mg/dL</option>
                <option value="mmol/L">mmol/L</option>
              </select>
            </SettingItem>
            <SettingItem
              label="عرض المقاييس المتقدمة"
              description="عرض المقاييس والتحليلات المتقدمة"
              icon="📈"
            >
              <Toggle
                checked={settings.clinical?.showAdvancedMetrics !== false}
                onChange={() => {
                  setSettings(prev => ({
                    ...prev,
                    clinical: {
                      ...prev.clinical,
                      showAdvancedMetrics: !prev.clinical?.showAdvancedMetrics
                    }
                  }))
                }}
              />
            </SettingItem>
            <SettingItem
              label="إنشاء التقارير تلقائياً"
              description="إنشاء التقارير تلقائياً للمرضى"
              icon="📄"
            >
              <Toggle
                checked={settings.clinical?.autoGenerateReports || false}
                onChange={() => {
                  setSettings(prev => ({
                    ...prev,
                    clinical: {
                      ...prev.clinical,
                      autoGenerateReports: !prev.clinical?.autoGenerateReports
                    }
                  }))
                }}
              />
            </SettingItem>
          </SettingSection>
        </>
      )}

      {user?.role === 'nutritionist' && (
        <>
          {/* Work Settings */}
          <SettingSection title="إعدادات العمل" icon="💼">
            <SettingItem
              label="ساعات العمل"
              description="ساعات العمل اليومية"
              icon="🕐"
            >
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <input
                  className="input"
                  type="time"
                  value={settings.work?.workingHours?.start || '09:00'}
                  onChange={(e) => {
                    setSettings(prev => ({
                      ...prev,
                      work: {
                        ...prev.work,
                        workingHours: {
                          ...prev.work?.workingHours,
                          start: e.target.value
                        }
                      }
                    }))
                  }}
                  style={{ width: '120px' }}
                />
                <span>إلى</span>
                <input
                  className="input"
                  type="time"
                  value={settings.work?.workingHours?.end || '17:00'}
                  onChange={(e) => {
                    setSettings(prev => ({
                      ...prev,
                      work: {
                        ...prev.work,
                        workingHours: {
                          ...prev.work?.workingHours,
                          end: e.target.value
                        }
                      }
                    }))
                  }}
                  style={{ width: '120px' }}
                />
              </div>
            </SettingItem>
            <SettingItem
              label="الحد الأقصى للمرضى يومياً"
              description="عدد المرضى الأقصى في اليوم"
              icon="👥"
            >
              <input
                className="input"
                type="number"
                value={settings.work?.maxPatientsPerDay || 15}
                onChange={(e) => {
                  setSettings(prev => ({
                    ...prev,
                    work: {
                      ...prev.work,
                      maxPatientsPerDay: Number(e.target.value)
                    }
                  }))
                }}
                style={{ width: '150px' }}
              />
            </SettingItem>
            <SettingItem
              label="قبول المرضى تلقائياً"
              description="قبول المرضى الجدد تلقائياً"
              icon="✅"
            >
              <Toggle
                checked={settings.work?.autoAcceptPatients || false}
                onChange={() => {
                  setSettings(prev => ({
                    ...prev,
                    work: {
                      ...prev.work,
                      autoAcceptPatients: !prev.work?.autoAcceptPatients
                    }
                  }))
                }}
              />
            </SettingItem>
          </SettingSection>

          {/* Dietary Settings */}
          <SettingSection title="الإعدادات الغذائية" icon="🥗">
            <SettingItem
              label="وحدة الكربوهيدرات الافتراضية"
              description="الوحدة المستخدمة لعرض الكربوهيدرات"
              icon="🍞"
            >
              <select
                className="select"
                value={settings.dietary?.defaultCarbsUnit || 'g'}
                onChange={(e) => {
                  setSettings(prev => ({
                    ...prev,
                    dietary: {
                      ...prev.dietary,
                      defaultCarbsUnit: e.target.value
                    }
                  }))
                }}
                style={{ width: '150px' }}
              >
                <option value="g">جرام (g)</option>
                <option value="oz">أوقية (oz)</option>
              </select>
            </SettingItem>
            <SettingItem
              label="اقتراح الوجبات تلقائياً"
              description="اقتراح وجبات مناسبة تلقائياً"
              icon="🤖"
            >
              <Toggle
                checked={settings.dietary?.autoSuggestMeals !== false}
                onChange={() => {
                  setSettings(prev => ({
                    ...prev,
                    dietary: {
                      ...prev.dietary,
                      autoSuggestMeals: !prev.dietary?.autoSuggestMeals
                    }
                  }))
                }}
              />
            </SettingItem>
            <SettingItem
              label="تتبع أهداف التغذية"
              description="تتبع أهداف التغذية للمرضى"
              icon="📊"
            >
              <Toggle
                checked={settings.dietary?.trackNutritionGoals !== false}
                onChange={() => {
                  setSettings(prev => ({
                    ...prev,
                    dietary: {
                      ...prev.dietary,
                      trackNutritionGoals: !prev.dietary?.trackNutritionGoals
                    }
                  }))
                }}
              />
            </SettingItem>
          </SettingSection>
        </>
      )}

      {user?.role === 'coach' && (
        <>
          {/* Work Settings */}
          <SettingSection title="إعدادات العمل" icon="💼">
            <SettingItem
              label="ساعات العمل"
              description="ساعات العمل اليومية"
              icon="🕐"
            >
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <input
                  className="input"
                  type="time"
                  value={settings.work?.workingHours?.start || '09:00'}
                  onChange={(e) => {
                    setSettings(prev => ({
                      ...prev,
                      work: {
                        ...prev.work,
                        workingHours: {
                          ...prev.work?.workingHours,
                          start: e.target.value
                        }
                      }
                    }))
                  }}
                  style={{ width: '120px' }}
                />
                <span>إلى</span>
                <input
                  className="input"
                  type="time"
                  value={settings.work?.workingHours?.end || '17:00'}
                  onChange={(e) => {
                    setSettings(prev => ({
                      ...prev,
                      work: {
                        ...prev.work,
                        workingHours: {
                          ...prev.work?.workingHours,
                          end: e.target.value
                        }
                      }
                    }))
                  }}
                  style={{ width: '120px' }}
                />
              </div>
            </SettingItem>
            <SettingItem
              label="الحد الأقصى للمرضى يومياً"
              description="عدد المرضى الأقصى في اليوم"
              icon="👥"
            >
              <input
                className="input"
                type="number"
                value={settings.work?.maxPatientsPerDay || 20}
                onChange={(e) => {
                  setSettings(prev => ({
                    ...prev,
                    work: {
                      ...prev.work,
                      maxPatientsPerDay: Number(e.target.value)
                    }
                  }))
                }}
                style={{ width: '150px' }}
              />
            </SettingItem>
            <SettingItem
              label="قبول المرضى تلقائياً"
              description="قبول المرضى الجدد تلقائياً"
              icon="✅"
            >
              <Toggle
                checked={settings.work?.autoAcceptPatients || false}
                onChange={() => {
                  setSettings(prev => ({
                    ...prev,
                    work: {
                      ...prev.work,
                      autoAcceptPatients: !prev.work?.autoAcceptPatients
                    }
                  }))
                }}
              />
            </SettingItem>
          </SettingSection>

          {/* Fitness Settings */}
          <SettingSection title="إعدادات اللياقة" icon="🏋️">
            <SettingItem
              label="وحدة النشاط الافتراضية"
              description="الوحدة المستخدمة لعرض النشاط"
              icon="⏱️"
            >
              <select
                className="select"
                value={settings.fitness?.defaultActivityUnit || 'minutes'}
                onChange={(e) => {
                  setSettings(prev => ({
                    ...prev,
                    fitness: {
                      ...prev.fitness,
                      defaultActivityUnit: e.target.value
                    }
                  }))
                }}
                style={{ width: '150px' }}
              >
                <option value="minutes">دقائق</option>
                <option value="hours">ساعات</option>
              </select>
            </SettingItem>
            <SettingItem
              label="اقتراح التمارين تلقائياً"
              description="اقتراح تمارين مناسبة تلقائياً"
              icon="🤖"
            >
              <Toggle
                checked={settings.fitness?.autoSuggestExercises !== false}
                onChange={() => {
                  setSettings(prev => ({
                    ...prev,
                    fitness: {
                      ...prev.fitness,
                      autoSuggestExercises: !prev.fitness?.autoSuggestExercises
                    }
                  }))
                }}
              />
            </SettingItem>
            <SettingItem
              label="تتبع أهداف النشاط"
              description="تتبع أهداف النشاط للمرضى"
              icon="📊"
            >
              <Toggle
                checked={settings.fitness?.trackActivityGoals !== false}
                onChange={() => {
                  setSettings(prev => ({
                    ...prev,
                    fitness: {
                      ...prev.fitness,
                      trackActivityGoals: !prev.fitness?.trackActivityGoals
                    }
                  }))
                }}
              />
            </SettingItem>
          </SettingSection>
        </>
      )}

      {user?.role === 'admin' && (
        <>
          {/* System Settings */}
          <SettingSection title="إعدادات النظام" icon="⚙️">
            <SettingItem
              label="السماح بالتسجيل"
              description="السماح للمستخدمين الجدد بالتسجيل"
              icon="👥"
            >
              <Toggle
                checked={settings.system?.allowRegistration !== false}
                onChange={() => {
                  setSettings(prev => ({
                    ...prev,
                    system: {
                      ...prev.system,
                      allowRegistration: !prev.system?.allowRegistration
                    }
                  }))
                }}
              />
            </SettingItem>
            <SettingItem
              label="وضع الصيانة"
              description="تفعيل وضع الصيانة لإيقاف النظام مؤقتاً"
              icon="🔧"
            >
              <Toggle
                checked={settings.system?.maintenanceMode || false}
                onChange={() => {
                  setSettings(prev => ({
                    ...prev,
                    system: {
                      ...prev.system,
                      maintenanceMode: !prev.system?.maintenanceMode
                    }
                  }))
                }}
              />
            </SettingItem>
            <SettingItem
              label="تسجيل العمليات"
              description="تسجيل جميع العمليات في السجل"
              icon="📝"
            >
              <Toggle
                checked={settings.system?.auditLogging !== false}
                onChange={() => {
                  setSettings(prev => ({
                    ...prev,
                    system: {
                      ...prev.system,
                      auditLogging: !prev.system?.auditLogging
                    }
                  }))
                }}
              />
            </SettingItem>
            <SettingItem
              label="مدة الاحتفاظ بالبيانات"
              description="عدد الأيام للاحتفاظ بالبيانات"
              icon="💾"
            >
              <input
                className="input"
                type="number"
                value={settings.system?.dataRetentionDays || 365}
                onChange={(e) => {
                  setSettings(prev => ({
                    ...prev,
                    system: {
                      ...prev.system,
                      dataRetentionDays: Number(e.target.value)
                    }
                  }))
                }}
                style={{ width: '150px' }}
              />
              <span style={{ marginLeft: 8 }}>يوم</span>
            </SettingItem>
            <SettingItem
              label="الحد الأقصى لحجم الملف"
              description="الحد الأقصى لحجم الملفات المرفوعة (ميجابايت)"
              icon="📎"
            >
              <input
                className="input"
                type="number"
                value={settings.system?.maxFileUploadSize || 10}
                onChange={(e) => {
                  setSettings(prev => ({
                    ...prev,
                    system: {
                      ...prev.system,
                      maxFileUploadSize: Number(e.target.value)
                    }
                  }))
                }}
                style={{ width: '150px' }}
              />
              <span style={{ marginLeft: 8 }}>ميجابايت</span>
            </SettingItem>
          </SettingSection>

          {/* Security Settings */}
          <SettingSection title="إعدادات الأمان" icon="🔒">
            <SettingItem
              label="طلب كلمات مرور قوية"
              description="إلزام المستخدمين باستخدام كلمات مرور قوية"
              icon="🔐"
            >
              <Toggle
                checked={settings.security?.requireStrongPasswords !== false}
                onChange={() => {
                  setSettings(prev => ({
                    ...prev,
                    security: {
                      ...prev.security,
                      requireStrongPasswords: !prev.security?.requireStrongPasswords
                    }
                  }))
                }}
              />
            </SettingItem>
            <SettingItem
              label="مهلة الجلسة (دقائق)"
              description="مدة انتهاء الجلسة بعد عدم النشاط"
              icon="⏱️"
            >
              <input
                className="input"
                type="number"
                value={settings.security?.sessionTimeout || 30}
                onChange={(e) => {
                  setSettings(prev => ({
                    ...prev,
                    security: {
                      ...prev.security,
                      sessionTimeout: Number(e.target.value)
                    }
                  }))
                }}
                style={{ width: '150px' }}
              />
              <span style={{ marginLeft: 8 }}>دقيقة</span>
            </SettingItem>
            <SettingItem
              label="تفعيل المصادقة الثنائية"
              description="تفعيل المصادقة الثنائية للمستخدمين"
              icon="🔑"
            >
              <Toggle
                checked={settings.security?.enable2FA || false}
                onChange={() => {
                  setSettings(prev => ({
                    ...prev,
                    security: {
                      ...prev.security,
                      enable2FA: !prev.security?.enable2FA
                    }
                  }))
                }}
              />
            </SettingItem>
          </SettingSection>
        </>
      )}

      {/* Interface Settings - Common for all roles */}
      <SettingSection title="واجهة المستخدم" icon="🎨">
        <SettingItem
          label="اللغة"
          description="اختر لغتك المفضلة"
          icon="🌐"
        >
          <select
            className="select"
            value={appSettings?.language || settings.interface?.language || 'ar'}
            onChange={(e) => {
              const newLanguage = e.target.value
              // Update local state
              setSettings(prev => ({
                ...prev,
                interface: { ...prev.interface, language: newLanguage }
              }))
              // Update app settings immediately
              updateAppSettings({ language: newLanguage })
            }}
            style={{ width: '200px' }}
          >
            <option value="ar">العربية</option>
            <option value="en">English</option>
          </select>
        </SettingItem>
        <SettingItem
          label="المظهر"
          description="اختر المظهر المفضل"
          icon="☀️"
        >
          <select
            className="select"
            value={appSettings?.theme || settings.interface?.theme || 'light'}
            onChange={(e) => {
              const newTheme = e.target.value
              // Update local state
              setSettings(prev => ({
                ...prev,
                interface: { ...prev.interface, theme: newTheme }
              }))
              // Update app settings immediately
              updateAppSettings({ theme: newTheme })
            }}
            style={{ width: '200px' }}
          >
            <option value="light">فاتح</option>
            <option value="dark">داكن</option>
            <option value="auto">تلقائي</option>
          </select>
        </SettingItem>
      </SettingSection>

      {/* Emergency Contacts */}
      <SettingSection title="جهات الاتصال الطارئة" icon="📞">
        <SettingItem
          label="جهات الاتصال"
          description="إدارة جهات الاتصال الطارئة"
          icon="📞"
        >
          {settings.emergency.contacts.length === 0 ? (
            <div style={{ fontSize: '0.9rem', color: 'var(--muted)', marginBottom: 12 }}>
              لا توجد جهات اتصال طارئة
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {settings.emergency.contacts.map((contact, idx) => (
                <div key={idx} style={{ fontSize: '0.9rem' }}>
                  {contact.name} - {contact.phone}
                </div>
              ))}
            </div>
          )}
          <button
            className="btn-secondary"
            style={{ padding: '6px 12px', fontSize: '0.85rem', marginTop: 8 }}
            onClick={() => alert('ميزة إضافة جهات الاتصال قريباً')}
          >
            إضافة جهة اتصال
          </button>
        </SettingItem>
      </SettingSection>

      {/* Save Button */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 32 }}>
        <button
          className="btn-secondary"
          onClick={async () => {
            if (user?.email) {
              try {
                const response = await fetch(`/api/user/settings?email=${encodeURIComponent(user.email)}`)
                if (response.ok) {
                  const data = await response.json()
                  setSettings(data)
                  setMessage({ type: 'info', text: 'تم إلغاء التغييرات' })
                  setTimeout(() => setMessage(null), 3000)
                }
              } catch (error) {
                console.error('Error loading settings:', error)
              }
            } else {
              const saved = localStorage.getItem('userSettings')
              if (saved) {
                try {
                  setSettings(JSON.parse(saved))
                  setMessage({ type: 'info', text: 'تم إلغاء التغييرات' })
                  setTimeout(() => setMessage(null), 3000)
                } catch (e) {
                  console.error('Failed to load settings:', e)
                }
              }
            }
          }}
          style={{ padding: '10px 20px' }}
        >
          إلغاء
        </button>
        <button
          className="btn-primary"
          onClick={saveSettings}
          disabled={saving}
          style={{ padding: '10px 20px' }}
        >
          {saving ? 'جاري الحفظ...' : 'حفظ الإعدادات'}
        </button>
      </div>
    </div>
  )
}

// Helper functions for notification labels
function getNotificationLabel(key, role) {
  const labels = {
    patient: {
      email: 'إشعارات البريد الإلكتروني',
      push: 'الإشعارات الفورية',
      reminders: 'تذكيرات الأدوية',
      highGlucose: 'تنبيهات السكر المرتفع',
      lowGlucose: 'تنبيهات السكر المنخفض',
      medicationReminders: 'تذكيرات الأدوية',
      appointmentReminders: 'تذكيرات المواعيد'
    },
    doctor: {
      email: 'إشعارات البريد الإلكتروني',
      push: 'الإشعارات الفورية',
      newPatientAlerts: 'تنبيهات المرضى الجدد',
      criticalGlucoseAlerts: 'تنبيهات السكر الحرجة',
      appointmentReminders: 'تذكيرات المواعيد',
      reportReady: 'تنبيهات التقارير الجاهزة'
    },
    nutritionist: {
      email: 'إشعارات البريد الإلكتروني',
      push: 'الإشعارات الفورية',
      newPatientAlerts: 'تنبيهات المرضى الجدد',
      mealPlanReminders: 'تذكيرات خطط التغذية',
      appointmentReminders: 'تذكيرات المواعيد'
    },
    coach: {
      email: 'إشعارات البريد الإلكتروني',
      push: 'الإشعارات الفورية',
      newPatientAlerts: 'تنبيهات المرضى الجدد',
      exercisePlanReminders: 'تذكيرات خطط التمارين',
      appointmentReminders: 'تذكيرات المواعيد',
      activityGoalAlerts: 'تنبيهات أهداف النشاط'
    },
    admin: {
      email: 'إشعارات البريد الإلكتروني',
      push: 'الإشعارات الفورية',
      systemAlerts: 'تنبيهات النظام',
      userRegistrationAlerts: 'تنبيهات التسجيل',
      securityAlerts: 'تنبيهات الأمان',
      maintenanceAlerts: 'تنبيهات الصيانة'
    }
  };
  return labels[role]?.[key] || key;
}

function getNotificationDescription(key, role) {
  const descriptions = {
    patient: {
      email: 'استلام الإشعارات عبر البريد الإلكتروني',
      push: 'استلام الإشعارات الفورية',
      reminders: 'تذكيرك بأوقات الأدوية',
      highGlucose: 'تنبيه عند ارتفاع السكر',
      lowGlucose: 'تنبيه عند انخفاض السكر',
      medicationReminders: 'تذكيرك بأوقات الأدوية',
      appointmentReminders: 'تذكيرك بالمواعيد القادمة'
    },
    doctor: {
      email: 'استلام الإشعارات عبر البريد الإلكتروني',
      push: 'استلام الإشعارات الفورية',
      newPatientAlerts: 'تنبيه عند تسجيل مريض جديد',
      criticalGlucoseAlerts: 'تنبيه عند حالات السكر الحرجة',
      appointmentReminders: 'تذكيرك بالمواعيد القادمة',
      reportReady: 'تنبيه عند جاهزية التقارير'
    },
    nutritionist: {
      email: 'استلام الإشعارات عبر البريد الإلكتروني',
      push: 'استلام الإشعارات الفورية',
      newPatientAlerts: 'تنبيه عند تسجيل مريض جديد',
      mealPlanReminders: 'تذكير بخطط التغذية',
      appointmentReminders: 'تذكيرك بالمواعيد القادمة'
    },
    coach: {
      email: 'استلام الإشعارات عبر البريد الإلكتروني',
      push: 'استلام الإشعارات الفورية',
      newPatientAlerts: 'تنبيه عند تسجيل مريض جديد',
      exercisePlanReminders: 'تذكير بخطط التمارين',
      appointmentReminders: 'تذكيرك بالمواعيد القادمة',
      activityGoalAlerts: 'تنبيه عند تحقيق أهداف النشاط'
    },
    admin: {
      email: 'استلام الإشعارات عبر البريد الإلكتروني',
      push: 'استلام الإشعارات الفورية',
      systemAlerts: 'تنبيهات عن حالة النظام',
      userRegistrationAlerts: 'تنبيه عند تسجيل مستخدمين جدد',
      securityAlerts: 'تنبيهات الأمان والنظام',
      maintenanceAlerts: 'تنبيهات الصيانة'
    }
  };
  return descriptions[role]?.[key] || '';
}

