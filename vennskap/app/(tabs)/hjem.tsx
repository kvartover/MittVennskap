import HomeScreen from '../../screens/HomeScreen';
import { useSession } from '../../lib/session';

export default function Hjem() {
  const { username } = useSession();
  return <HomeScreen username={username ?? ''} />;
}
