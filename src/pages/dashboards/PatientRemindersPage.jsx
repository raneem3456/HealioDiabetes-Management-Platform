import Reminders from '../../components/Reminders'

export default function PatientRemindersPage() {
  return (
    <div style={{ direction: 'rtl' }}>
      <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 32 }}>التذكيرات</h1>
      <Reminders />
    </div>
  )
}



