import { useCallback, useState } from 'react';
import { Alert, Snackbar } from '@mui/material';
import { NotificationContext } from './notificationContext';

/**
 * Global toast notification provider replacing intrusive browser alert() calls.
 */
export function NotificationProvider({ children }) {
  const [toast, setToast] = useState({
    open: false,
    message: '',
    severity: 'info',
  });

  const notify = useCallback((message, severity = 'info') => {
    setToast({
      open: true,
      message,
      severity,
    });
  }, []);

  const handleClose = (_, reason) => {
    if (reason === 'clickaway') return;
    setToast((prev) => ({ ...prev, open: false }));
  };

  return (
    <NotificationContext.Provider value={{ notify }}>
      {children}
      <Snackbar
        open={toast.open}
        autoHideDuration={4500}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={handleClose}
          severity={toast.severity}
          variant="filled"
          sx={{
            borderRadius: 2.5,
            fontWeight: 500,
            boxShadow: '0 12px 30px rgba(19, 38, 47, 0.2)',
            minWidth: 280,
          }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </NotificationContext.Provider>
  );
}
