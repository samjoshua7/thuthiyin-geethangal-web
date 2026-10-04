'use client';

import React, { useEffect, useState } from 'react';

interface ToastProps {
  message: string | null;
  duration?: number;
  onClose?: () => void;
}

export const Toast: React.FC<ToastProps> = ({ message, duration = 2500, onClose }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (message) {
      setVisible(true);
      const timer = setTimeout(() => {
        setVisible(false);
        if (onClose) onClose();
      }, duration);
      return () => clearTimeout(timer);
    } else {
      setVisible(false);
    }
  }, [message, duration, onClose]);

  if (!visible || !message) return null;

  return (
    <div
      role="alert"
      className="ios-toast"
    >
      {message}
    </div>
  );
};
