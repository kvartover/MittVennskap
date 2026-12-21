import { Redirect } from 'expo-router';

// Startpunkt når du er logget inn og har brukernavn: gå til Hjem.
export default function Start() {
  return <Redirect href="/hjem" />;
}
