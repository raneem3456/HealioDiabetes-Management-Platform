import React from 'react'

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null, errorInfo: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo)
    this.setState({ errorInfo })
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 40, textAlign: 'center', direction: 'rtl' }}>
          <h2 style={{ color: '#ef4444' }}>حدث خطأ</h2>
          <details style={{ marginTop: 20, textAlign: 'left', background: '#f0f0f0', padding: 20, borderRadius: 8 }}>
            <summary style={{ cursor: 'pointer', fontWeight: 600 }}>تفاصيل الخطأ</summary>
            <pre style={{ overflow: 'auto', marginTop: 10 }}>
              {this.state.error?.toString()}
              {this.state.errorInfo?.componentStack}
            </pre>
          </details>
          <button 
            onClick={() => window.location.reload()} 
            style={{ marginTop: 20, padding: '10px 20px', background: '#646cff', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer' }}
          >
            إعادة تحميل الصفحة
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
