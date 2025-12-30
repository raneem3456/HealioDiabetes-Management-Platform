export default function ListCard({ title, items = [], renderItem, action }) {
  return (
    <div className="surface-card" style={{ padding: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <h3 style={{ margin: 0, fontSize: 16 }}>{title}</h3>
        {action || null}
      </div>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {items.length === 0 ? (
          <li className="helper">لا توجد عناصر حالياً</li>
        ) : (
          items.map((it, idx) => (
            <li key={idx} style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              {renderItem ? renderItem(it, idx) : JSON.stringify(it)}
            </li>
          ))
        )}
      </ul>
    </div>
  )
}


