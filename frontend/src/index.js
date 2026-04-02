import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    console.error('App crash:', error, info);
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{
          minHeight: '100vh', background: '#0a0a0f', color: '#e8e8f0',
          fontFamily: 'monospace', padding: 40, display: 'flex',
          flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        }}>
          <div style={{
            background: '#1a0a0a', border: '1px solid #ef4444', borderRadius: 16,
            padding: 32, maxWidth: 700, width: '100%',
          }}>
            <div style={{ color: '#ef4444', fontSize: 18, fontWeight: 700, marginBottom: 16 }}>
              ⚠ App Error — Check below and browser console (F12)
            </div>
            <div style={{ color: '#fc5c7d', fontSize: 14, marginBottom: 12 }}>
              {this.state.error.toString()}
            </div>
            <pre style={{
              background: '#0a0a0f', borderRadius: 8, padding: 16, fontSize: 12,
              color: '#7070a0', overflow: 'auto', maxHeight: 300,
              whiteSpace: 'pre-wrap', wordBreak: 'break-all',
            }}>
              {this.state.error.stack}
            </pre>
            <button
              onClick={() => window.location.reload()}
              style={{
                marginTop: 20, background: '#ef4444', color: 'white',
                border: 'none', borderRadius: 8, padding: '10px 20px',
                cursor: 'pointer', fontFamily: 'monospace', fontSize: 13,
              }}
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);