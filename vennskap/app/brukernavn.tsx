import UsernameScreen from '../screens/UsernameScreen';
import { useSession } from '../lib/session';

export default function Brukernavn() {
  const { session, reloadProfile } = useSession();
  if (!session) return null;
  return <UsernameScreen userId={session.user.id} onDone={reloadProfile} />;
}
