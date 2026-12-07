import { useContext } from 'react';
import { SocketContext, SocketContextValue } from '../context/SocketContext';

export function useSocket(): SocketContextValue {
  const context = useContext(SocketContext);
  if (!context) throw new Error('useSocket must be used inside <SocketProvider>.');
  return context;
}
