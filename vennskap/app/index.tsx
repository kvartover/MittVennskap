import { Redirect } from 'expo-router';
import { useSession } from '../lib/session';

// Startpunkt: sender deg til riktig sted ut fra om du er logget inn
// og har valgt brukernavn.
export default function Start() {
  const { session, username } = useSession();
  if (!session) return <Redirect href="/login" />;
  if (!username) return <Redirect href="/brukernavn" />;
  return <Redirect href="/hjem" />;
}
