import { Redirect } from 'expo-router';

// Google sender deg tilbake hit etter innlogging. Selve innloggingen tas
// hånd om i lib/auth.ts, så her sender vi bare videre til startsiden.
export default function Auth() {
  return <Redirect href="/" />;
}
