import { useState, useCallback, useEffect } from 'react';

interface ToastProps {
  message: string;
  type?: 'info' | 'error' | 'success';
  duration?: number;
}

export function Toast({ message, type = 'info', duration = 3000 }: ToastProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), duration);
    return () => clearTimeout(timer);
  }, [duration]);

  if (!visible) return null;

  const bgColor = type === 'error' ? '#EF4444' : type === 'success' ? '#10B981' : '#8B5CF6';

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        background: bgColor,
        color: 'white',
        padding: '12px 24px',
        borderRadius: '8px',
        zIndex: 1000,
        fontSize: '14px',
      }}
    >
      {message}
    </div>
  );
}

interface ToastHook {
  showToast: (message: string, type?: 'info' | 'error' | 'success') => void;
}

export function useToast(): ToastHook {
  const [, setToast] = useState<{ message: string; type: 'info' | 'error' | 'success' } | null>(null);

  const showToast = useCallback((message: string, type: 'info' | 'error' | 'success' = 'info') => {
    setToast({ message, type });
  }, []);

  return { showToast };
}
