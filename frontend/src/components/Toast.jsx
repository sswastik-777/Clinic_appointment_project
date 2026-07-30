import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';

export default function Toast() {
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const handleShowToast = (e) => {
      const { message, type = 'success' } = e.detail;
      setToast({ message, type, id: Date.now() });
    };

    window.addEventListener('show-toast', handleShowToast);
    return () => window.removeEventListener('show-toast', handleShowToast);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      setToast(null);
    }, 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  if (!toast) return null;

  const getIcon = () => {
    switch (toast.type) {
      case 'success':
        return <CheckCircle size={20} style={{ color: 'var(--success-500)' }} />;
      case 'error':
        return <XCircle size={20} style={{ color: 'var(--danger-500)' }} />;
      case 'warning':
        return <AlertTriangle size={20} style={{ color: 'var(--warning-500)' }} />;
      case 'info':
      default:
        return <Info size={20} style={{ color: 'var(--primary-500)' }} />;
    }
  };

  const getBorderColor = () => {
    switch (toast.type) {
      case 'success':
        return 'var(--success-500)';
      case 'error':
        return 'var(--danger-500)';
      case 'warning':
        return 'var(--warning-500)';
      case 'info':
      default:
        return 'var(--primary-500)';
    }
  };

  return (
    <div style={{
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      zIndex: 9999,
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '14px 18px',
      borderRadius: '14px',
      background: 'var(--glass-bg)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      border: '1px solid var(--glass-border)',
      borderLeft: `4px solid ${getBorderColor()}`,
      boxShadow: 'var(--glass-shadow)',
      maxWidth: '380px',
      animation: 'toast-in 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
        {getIcon()}
        <span style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--surface-900)' }}>
          {toast.message}
        </span>
      </div>
      <button 
        onClick={() => setToast(null)}
        style={{
          background: 'none',
          border: 'none',
          padding: '4px',
          cursor: 'pointer',
          color: 'var(--text-muted)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: '50%',
          transition: 'background-color 0.2s',
        }}
      >
        <X size={16} />
      </button>

      <style>{`
        @keyframes toast-in {
          from {
            transform: translateY(24px) scale(0.95);
            opacity: 0;
          }
          to {
            transform: translateY(0) scale(1);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}
