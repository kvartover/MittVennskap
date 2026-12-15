import { createContext, use } from 'react';
import type { Session } from '@supabase/supabase-js';

// Innloggingen og brukernavnet, delt med alle skjermer.
type SessionState = {
  session: Session | null;
  username: string | null;
  reloadProfile: () => Promise<void>;
};

export const SessionContext = createContext<SessionState | null>(null);

export function useSession() {
  const value = use(SessionContext);
  if (!value) throw new Error('useSession må brukes inni SessionContext');
  return value;
}
