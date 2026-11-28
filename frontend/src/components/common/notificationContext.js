import { createContext, useContext } from 'react';

export const NotificationContext = createContext({
  notify: () => {},
});

export function useNotification() {
  return useContext(NotificationContext);
}
