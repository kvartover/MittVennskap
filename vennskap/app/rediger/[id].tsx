import { useLocalSearchParams } from 'expo-router';
import LeggUtScreen from '../../screens/LeggUtScreen';

export default function Rediger() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <LeggUtScreen redigerId={id} />;
}
