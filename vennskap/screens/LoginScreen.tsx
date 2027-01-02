import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text as SystemText,
  useColorScheme,
  View,
} from 'react-native';
import * as AppleAuthentication from 'expo-apple-authentication';
import { Text, TextInput } from '../components/Tekst';
import { Personvern } from '../components/Personvern';
import { bekreftEpostKode, sendEpostKode, signInWithApple, signInWithGoogle, VentMedKode } from '../lib/auth';
import { logoFont, useTheme } from '../lib/theme';
import { tekst } from '../lib/tekster';

type Metode = 'apple' | 'google' | 'epost';

// Supabase sender uansett ikke ny kode oftere enn ca. hvert minutt.
const VENT_SEKUNDER = 60;
// Koden fra Supabase har 8 siffer (Authentication → Email → «Email OTP Length»).
const KODE_LENGDE = 8;

export default function LoginScreen() {
  const t = useTheme();
  const [laster, setLaster] = useState<Metode | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [visPersonvern, setVisPersonvern] = useState(false);
  const [harApple, setHarApple] = useState(false);
  // E-post: null = vis knappene, 'epost' = skriv e-post, 'kode' = skriv kode.
  const [steg, setSteg] = useState<null | 'epost' | 'kode'>(null);
  const [epost, setEpost] = useState('');
  const [kode, setKode] = useState('');
  // Sekunder til man kan be om en ny kode.
  const [nyKodeOm, setNyKodeOm] = useState(0);
  // E-posten siste kode ble sendt til. Nedtellingen gjelder bare den.
  const [sendtTil, setSendtTil] = useState('');
  const mork = useColorScheme() === 'dark';

  // Apple-innlogging finnes bare på iPhone (og iPad).
  useEffect(() => {
    AppleAuthentication.isAvailableAsync().then(setHarApple).catch(() => setHarApple(false));
  }, []);

  // Teller ned ett sekund om gangen.
  useEffect(() => {
    if (nyKodeOm <= 0) return;
    const id = setTimeout(() => setNyKodeOm((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [nyKodeOm]);

  async function logginn(metode: Metode, handling: () => Promise<void>, feiltekst?: string) {
    if (laster) return;
    setLaster(metode);
    setError(null);
    try {
      await handling();
    } catch (e) {
      setError(feiltekst ?? (e instanceof Error ? e.message : tekst.felles.noeGikkGalt));
    } finally {
      setLaster(null);
    }
  }

  function sendKode() {
    const renset = epost.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(renset)) {
      setError(tekst.login.ugyldigEpost);
      return;
    }
    setEpost(renset);
    if (renset === sendtTil && nyKodeOm > 0) return;
    logginn('epost', async () => {
      try {
        await sendEpostKode(renset);
      } catch (e) {
        if (!(e instanceof VentMedKode)) throw e;
        setSendtTil(renset);
        setNyKodeOm(e.sekunder);
        return;
      }
      setKode('');
      setSteg('kode');
      setSendtTil(renset);
      setNyKodeOm(VENT_SEKUNDER);
    });
  }

  async function sendNyKode() {
    if (laster || nyKodeOm > 0) return;
    setError(null);
    setNyKodeOm(VENT_SEKUNDER);
    try {
      await sendEpostKode(epost);
    } catch (e) {
      if (e instanceof VentMedKode) setNyKodeOm(e.sekunder);
      else setError(e instanceof Error ? e.message : tekst.felles.noeGikkGalt);
    }
  }

  function bekreftKode() {
    logginn('epost', () => bekreftEpostKode(epost, kode.trim()), tekst.login.feilKode);
  }

  // Samme e-post som nettopp fikk en kode: vent til minuttet er gått.
  const venter = nyKodeOm > 0 && epost.trim().toLowerCase() === sendtTil;

  function tilbake() {
    setError(null);
    setSteg(steg === 'kode' ? 'epost' : null);
  }

  // Samme utseende som Apples hvite knapp: hvit, tynn kant i lys modus.
  const hvitKnapp = [styles.button, styles.hvit, !mork && styles.kant];

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[styles.container, { backgroundColor: t.bg }]}
    >
      {/* Tilbake øverst til venstre, så den alltid synes, også med tastaturet oppe. */}
      {steg !== null && (
        <Pressable onPress={tilbake} accessibilityRole="button" hitSlop={12} style={styles.tilbake}>
          <Text style={[styles.tilbakeTekst, { color: t.accent }]}>{tekst.login.tilbake}</Text>
        </Pressable>
      )}
      <View style={styles.top}>
        <Text style={[styles.logo, { color: t.accent }]}>vennskap</Text>
        <Text style={[styles.tagline, { color: t.muted }]}>{tekst.login.tagline}</Text>
      </View>

      <View style={styles.bottom}>
        {steg === null && (
          <>
            {harApple && (
              <AppleAuthentication.AppleAuthenticationButton
                buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
                buttonStyle={
                  mork
                    ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE
                    : AppleAuthentication.AppleAuthenticationButtonStyle.WHITE_OUTLINE
                }
                cornerRadius={27}
                style={[styles.button, laster && laster !== 'apple' && styles.dempet]}
                onPress={() => logginn('apple', signInWithApple)}
              />
            )}
            <Pressable
              onPress={() => logginn('google', signInWithGoogle)}
              accessibilityRole="button"
              style={({ pressed }) => [
                hvitKnapp,
                { transform: [{ scale: pressed ? 0.96 : 1 }] },
                laster && laster !== 'google' && styles.dempet,
              ]}
            >
              {laster === 'google' ? (
                <ActivityIndicator color="#000" />
              ) : (
                <View style={styles.rad}>
                  <Image source={require('../assets/google-g.png')} style={styles.g} />
                  <SystemText style={styles.hvitTekst}>{tekst.login.google}</SystemText>
                </View>
              )}
            </Pressable>
            <Pressable
              onPress={() => {
                setError(null);
                setSteg('epost');
              }}
              accessibilityRole="button"
              hitSlop={8}
            >
              <Text style={[styles.lenkeKnapp, { color: t.accent }]}>{tekst.login.epost}</Text>
            </Pressable>
          </>
        )}

        {steg === 'epost' && (
          <>
            <View style={[styles.inputRow, { backgroundColor: t.surface, borderColor: t.border }]}>
              <TextInput
                value={epost}
                onChangeText={setEpost}
                placeholder={tekst.login.epostPlassholder}
                placeholderTextColor={t.muted}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                autoFocus
                returnKeyType="send"
                onSubmitEditing={sendKode}
                style={[styles.input, { color: t.text }]}
              />
            </View>
            <Pressable
              onPress={sendKode}
              disabled={venter}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.button,
                { backgroundColor: t.fill, transform: [{ scale: pressed ? 0.96 : 1 }] },
                venter && styles.dempet,
              ]}
            >
              {laster ? (
                <ActivityIndicator color={t.onFill} />
              ) : (
                <Text style={[styles.buttonText, { color: t.onFill }]}>
                  {venter ? tekst.login.sendKodeOm(nyKodeOm) : tekst.login.sendKode}
                </Text>
              )}
            </Pressable>
          </>
        )}

        {steg === 'kode' && (
          <>
            <Text style={[styles.small, { color: t.text }]}>{tekst.login.kodeSendt(epost)}</Text>
            <View style={[styles.inputRow, { backgroundColor: t.surface, borderColor: t.border }]}>
              <TextInput
                value={kode}
                onChangeText={(v) => setKode(v.replace(/\D/g, ''))}
                placeholder={tekst.login.kodePlassholder}
                placeholderTextColor={t.muted}
                keyboardType="number-pad"
                textContentType="oneTimeCode"
                autoComplete="one-time-code"
                maxLength={KODE_LENGDE}
                autoFocus
                style={[styles.input, styles.kode, { color: t.text }]}
              />
            </View>
            <Pressable
              onPress={bekreftKode}
              disabled={kode.length < KODE_LENGDE}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.button,
                { backgroundColor: t.fill, transform: [{ scale: pressed ? 0.96 : 1 }] },
                kode.length < KODE_LENGDE && styles.dempet,
              ]}
            >
              {laster ? (
                <ActivityIndicator color={t.onFill} />
              ) : (
                <Text style={[styles.buttonText, { color: t.onFill }]}>{tekst.login.loggInn}</Text>
              )}
            </Pressable>
            <Pressable
              onPress={sendNyKode}
              disabled={nyKodeOm > 0}
              accessibilityRole="button"
              hitSlop={8}
            >
              <Text style={[styles.lenkeKnapp, { color: nyKodeOm > 0 ? t.muted : t.accent }]}>
                {nyKodeOm > 0 ? tekst.login.nyKodeOm(nyKodeOm) : tekst.login.nyKode}
              </Text>
            </Pressable>
          </>
        )}

        {error && <Text style={[styles.error, { color: t.feil }]}>{error}</Text>}

        <Text style={[styles.small, { color: t.muted }]}>{tekst.login.privat}</Text>
        <Pressable onPress={() => setVisPersonvern(true)} accessibilityRole="link" hitSlop={8}>
          <Text style={[styles.small, styles.lenke, { color: t.accent }]}>{tekst.personvern.loginLenke}</Text>
        </Pressable>
      </View>
      <Personvern synlig={visPersonvern} lukk={() => setVisPersonvern(false)} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24, paddingTop: 100, paddingBottom: 96 },
  tilbake: { position: 'absolute', top: 64, left: 24, zIndex: 1 },
  tilbakeTekst: { fontSize: 15, fontWeight: '600' },
  top: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  logo: { fontFamily: logoFont, fontSize: 48, lineHeight: 56 },
  tagline: { fontSize: 16 },
  bottom: { gap: 14 },
  button: { height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  hvit: { backgroundColor: '#FFFFFF' },
  kant: { borderWidth: 1, borderColor: '#000000' },
  rad: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  g: { width: 20, height: 20 },
  // Systemskrift, som i Apple-knappen.
  hvitTekst: { color: '#000000', fontSize: 20, fontWeight: '500' },
  buttonText: { fontSize: 16, fontWeight: '600' },
  lenkeKnapp: { fontSize: 16, fontWeight: '600', textAlign: 'center', paddingVertical: 10 },
  inputRow: { height: 50, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, justifyContent: 'center' },
  input: { fontSize: 16, height: '100%' },
  kode: { letterSpacing: 4 },
  dempet: { opacity: 0.5 },
  error: { fontSize: 14, textAlign: 'center' },
  small: { fontSize: 13, textAlign: 'center' },
  lenke: { fontWeight: '600' },
});
