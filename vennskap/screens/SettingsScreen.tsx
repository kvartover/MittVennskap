import { useEffect, useState } from 'react';
import * as Application from 'expo-application';
import Avatar from '../components/Avatar';
import { ProfilbildeArk } from '../components/ProfilbildeValg';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { Text, TextInput } from '../components/Tekst';
import { Personvern } from '../components/Personvern';
import { supabase } from '../lib/supabase';
import { signOut, slettKonto } from '../lib/auth';
import { useSession } from '../lib/session';
import { usePreventRemove } from 'expo-router';
import { useTheme } from '../lib/theme';
import { tekst } from '../lib/tekster';
import { VALID } from './UsernameScreen';
import { hentUtseende, settUtseende, type Utseende } from '../lib/utseende';

export default function SettingsScreen() {
  const t = useTheme();
  const { session, username: lagretBrukernavn, reloadProfile } = useSession();
  const userId = session?.user.id;

  const [username, setUsername] = useState(lagretBrukernavn ?? '');
  const [visNavn, setVisNavn] = useState(false);
  const [navn, setNavn] = useState('');
  const [bio, setBio] = useState('');
  const [busy, setBusy] = useState(false);
  const [melding, setMelding] = useState<string | null>(null);
  const [utseende, setUtseende] = useState<Utseende>('auto');
  const [avatar, setAvatar] = useState<string | null>(null);
  const [visBilde, setVisBilde] = useState(false);
  // Det som er lagret, så vi vet om noe er endret.
  const [sokbar, setSokbar] = useState(true);
  const [fra, setFra] = useState({ username: lagretBrukernavn ?? '', displayName: null as string | null, bio: '', sokbar: true });
  const [tillatForlat, setTillatForlat] = useState(false);

  useEffect(() => {
    hentUtseende().then(setUtseende);
  }, []);

  function velgUtseende(v: Utseende) {
    setUtseende(v);
    settUtseende(v);
  }

  // Hent nåværende navn. Er det ikke lagret, foreslå navnet fra Google.
  useEffect(() => {
    if (!userId) return;
    supabase
      .from('profiles')
      .select('display_name, bio, avatar_path, sokbar')
      .eq('id', userId)
      .single()
      .then(({ data }) => {
        setBio(data?.bio ?? '');
        setAvatar(data?.avatar_path ?? null);
        setSokbar(data?.sokbar ?? true);
        setFra((f) => ({ ...f, displayName: data?.display_name ?? null, bio: data?.bio ?? '', sokbar: data?.sokbar ?? true }));
        if (data?.display_name) {
          setVisNavn(true);
          setNavn(data.display_name);
        } else {
          const meta = session?.user.user_metadata;
          setNavn(meta?.full_name ?? meta?.name ?? '');
        }
      });
  }, [userId]);

  const brukernavnOk = VALID.test(username);
  const navnOk = !visNavn || navn.trim().length > 0;

  const nyttNavn = visNavn ? navn.trim().slice(0, 60) : null;
  const nyBio = bio.trim().slice(0, 300);
  const endret =
    username !== fra.username || nyttNavn !== fra.displayName || nyBio !== fra.bio.trim() || sokbar !== fra.sokbar;

  // Bytte av brukernavn må bekreftes.
  function bekreftBrukernavn() {
    return new Promise<boolean>((svar) =>
      Alert.alert(tekst.innstillinger.endreBrukernavnTittel(username), tekst.innstillinger.endreBrukernavnTekst, [
        { text: tekst.innstillinger.avbryt, style: 'cancel', onPress: () => svar(false) },
        { text: tekst.innstillinger.endre, onPress: () => svar(true) },
      ]),
    );
  }

  async function lagre(): Promise<boolean> {
    if (!userId) return false;
    if (!navnOk) {
      setMelding(tekst.innstillinger.navnMangler);
      return false;
    }
    if (!brukernavnOk) return false;
    if (username !== fra.username && !(await bekreftBrukernavn())) return false;
    setBusy(true);
    setMelding(null);
    const { error } = await supabase
      .from('profiles')
      .update({ username, display_name: nyttNavn, bio: nyBio || null, sokbar })
      .eq('id', userId);
    setBusy(false);
    if (error) {
      setMelding(error.code === '23505' ? tekst.brukernavn.tatt : tekst.felles.noeGikkGalt);
      return false;
    }
    setFra({ username, displayName: nyttNavn, bio: nyBio, sokbar });
    setMelding(tekst.innstillinger.lagret);
    await reloadProfile();
    return true;
  }

  // Går man tilbake med endringer som ikke er lagret: lagre eller forkaste?
  // Profilbilde og utseende lagres med en gang og teller ikke med.
  usePreventRemove(endret && !tillatForlat, ({ repeat }) => {
    Alert.alert(tekst.innstillinger.ulagretTittel, tekst.innstillinger.ulagretTekst, [
      { text: tekst.innstillinger.avbryt, style: 'cancel' },
      {
        text: tekst.innstillinger.forkast,
        style: 'destructive',
        onPress: () => {
          setTillatForlat(true);
          repeat();
        },
      },
      {
        text: tekst.innstillinger.lagre,
        onPress: async () => {
          if (await lagre()) {
            setTillatForlat(true);
            repeat();
          }
        },
      },
    ]);
  });

  const [sletter, setSletter] = useState(false);
  const [visPersonvern, setVisPersonvern] = useState(false);

  function spørOmSletting() {
    Alert.alert(tekst.innstillinger.slettSporsmal, tekst.innstillinger.slettBekreft, [
      { text: tekst.innstillinger.avbryt, style: 'cancel' },
      { text: tekst.innstillinger.slettJa, style: 'destructive', onPress: slett },
    ]);
  }

  async function slett() {
    if (!userId) return;
    setSletter(true);
    try {
      const svar = await slettKonto(userId);
      if (svar === 'aktive-lan') Alert.alert(tekst.innstillinger.aktiveLan);
    } catch {
      Alert.alert(tekst.felles.noeGikkGalt);
    }
    setSletter(false);
  }

  return (
    <ScrollView
      style={{ backgroundColor: t.bg }}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.group}>
        <Text style={[styles.label, { color: t.text }]}>{tekst.innstillinger.profilbilde}</Text>
        <Text style={[styles.help, { color: t.muted }]}>{tekst.innstillinger.profilbildeHjelp}</Text>
        <Pressable
          onPress={() => setVisBilde(true)}
          accessibilityRole="button"
          accessibilityLabel={tekst.innstillinger.endreProfilbilde}
          style={({ pressed }) => [styles.bildeRad, { transform: [{ scale: pressed ? 0.97 : 1 }] }]}
        >
          <Avatar sti={avatar} navn={visNavn && navn ? navn : username} storrelse={72} />
          <Text style={[styles.bildeLenke, { color: t.accent }]}>{tekst.innstillinger.endreProfilbilde}</Text>
        </Pressable>
        <ProfilbildeArk
          synlig={visBilde}
          onLukk={() => setVisBilde(false)}
          avatar={avatar}
          onEndret={setAvatar}
          navn={visNavn && navn ? navn : username}
        />
      </View>

      <View style={styles.group}>
        <Text style={[styles.label, { color: t.text }]}>{tekst.innstillinger.brukernavn}</Text>
        <View style={[styles.inputRow, { backgroundColor: t.surface, borderColor: t.border }]}>
          <Text style={[styles.at, { color: t.muted }]}>@</Text>
          <TextInput
            value={username}
            onChangeText={(v) => setUsername(v.toLowerCase().replace(/\s/g, ''))}
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={30}
            accessibilityLabel={tekst.innstillinger.brukernavn}
            style={[styles.input, { color: t.text }]}
          />
        </View>
        <Text style={[styles.help, { color: t.muted }]}>{tekst.innstillinger.brukernavnHjelp}</Text>
      </View>

      <View style={styles.group}>
        <View style={styles.switchRow}>
          <Text style={[styles.label, styles.switchLabel, { color: t.text }]}>{tekst.innstillinger.sokbar}</Text>
          <Switch
            value={sokbar}
            onValueChange={setSokbar}
            trackColor={{ true: t.fill, false: t.border }}
            thumbColor={sokbar ? (t.accent === t.fill ? t.text : t.accent) : undefined}
            accessibilityLabel={tekst.innstillinger.sokbar}
          />
        </View>
        <Text style={[styles.help, { color: t.muted }]}>
          {sokbar ? tekst.innstillinger.sokbarHjelp : tekst.innstillinger.ikkeSokbarHjelp}
        </Text>
      </View>

      <View style={styles.group}>
        <View style={styles.switchRow}>
          <Text style={[styles.label, styles.switchLabel, { color: t.text }]}>{tekst.innstillinger.visNavn}</Text>
          <Switch
            value={visNavn}
            onValueChange={setVisNavn}
            trackColor={{ true: t.fill, false: t.border }}
            // I mørk modus har fill og accent samme farge, så knotten får tekstfargen for å synes.
            thumbColor={visNavn ? (t.accent === t.fill ? t.text : t.accent) : undefined}
            accessibilityLabel={tekst.innstillinger.visNavn}
          />
        </View>
        <Text style={[styles.help, { color: t.muted }]}>{tekst.innstillinger.visNavnHjelp}</Text>
        {visNavn && (
          <View style={[styles.inputRow, { backgroundColor: t.surface, borderColor: t.border }]}>
            <TextInput
              value={navn}
              onChangeText={setNavn}
              placeholder={tekst.innstillinger.navn}
              placeholderTextColor={t.muted}
              maxLength={60}
              accessibilityLabel={tekst.innstillinger.navn}
              style={[styles.input, { color: t.text }]}
            />
          </View>
        )}
      </View>

      <View style={styles.group}>
        <Text style={[styles.label, { color: t.text }]}>{tekst.innstillinger.bio}</Text>
        <Text style={[styles.help, { color: t.muted }]}>{tekst.innstillinger.bioHjelp}</Text>
        <TextInput
          value={bio}
          onChangeText={setBio}
          placeholder={tekst.innstillinger.bioPlassholder}
          placeholderTextColor={t.muted}
          multiline
          maxLength={300}
          accessibilityLabel={tekst.innstillinger.bio}
          style={[styles.bio, { backgroundColor: t.surface, borderColor: t.border, color: t.text }]}
        />
        <Text style={[styles.teller, { color: t.muted }]}>{bio.length}/300</Text>
      </View>

      <View style={styles.group}>
        <Text style={[styles.label, { color: t.text }]}>{tekst.innstillinger.utseende}</Text>
        <View style={[styles.segment, { backgroundColor: t.surface, borderColor: t.border }]}>
          {(['auto', 'light', 'dark'] as const).map((v) => {
            const valgt = v === utseende;
            return (
              <Pressable
                key={v}
                onPress={() => velgUtseende(v)}
                accessibilityRole="button"
                accessibilityState={{ selected: valgt }}
                style={({ pressed }) => [
                  styles.segmentKnapp,
                  valgt && { backgroundColor: t.fill },
                  { transform: [{ scale: pressed ? 0.95 : 1 }] },
                ]}
              >
                <Text style={[styles.segmentTekst, { color: valgt ? t.onFill : t.text }]}>
                  {tekst.innstillinger.utseendeValg[v]}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {melding && <Text style={[styles.melding, { color: t.text }]}>{melding}</Text>}

      <Pressable
        onPress={lagre}
        disabled={busy || !brukernavnOk}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: brukernavnOk ? t.fill : t.border, transform: [{ scale: pressed ? 0.96 : 1 }] },
        ]}
      >
        {busy ? (
          <ActivityIndicator color={t.onFill} />
        ) : (
          <Text style={[styles.buttonText, { color: brukernavnOk ? t.onFill : t.muted }]}>
            {tekst.innstillinger.lagre}
          </Text>
        )}
      </Pressable>

      <Pressable
        onPress={signOut}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.button,
          styles.outline,
          { borderColor: t.border, transform: [{ scale: pressed ? 0.96 : 1 }] },
        ]}
      >
        <Text style={[styles.buttonText, { color: t.text }]}>{tekst.innstillinger.loggUt}</Text>
      </Pressable>

      <Pressable onPress={() => setVisPersonvern(true)} accessibilityRole="link" hitSlop={8} style={styles.personvern}>
        <Text style={[styles.slettTekst, { color: t.accent }]}>{tekst.personvern.lenke}</Text>
      </Pressable>
      <Personvern synlig={visPersonvern} lukk={() => setVisPersonvern(false)} />

      <View style={styles.slettGruppe}>
        <Pressable
          onPress={spørOmSletting}
          disabled={sletter}
          accessibilityRole="button"
          hitSlop={8}
          style={({ pressed }) => [styles.slettKnapp, { transform: [{ scale: pressed ? 0.96 : 1 }] }]}
        >
          {sletter ? (
            <ActivityIndicator color={t.feil} />
          ) : (
            <Text style={[styles.slettTekst, { color: t.feil }]}>{tekst.innstillinger.slettKonto}</Text>
          )}
        </Pressable>
        <Text style={[styles.help, styles.midt, { color: t.muted }]}>{tekst.innstillinger.slettHjelp}</Text>
      </View>

      <Text style={[styles.versjon, { color: t.muted }]}>
        {tekst.innstillinger.versjon(Application.nativeApplicationVersion, Application.nativeBuildVersion)}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 24 },
  group: { gap: 8 },
  label: { fontSize: 15, fontWeight: '600' },
  help: { fontSize: 13, lineHeight: 18 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 50,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
  },
  at: { fontSize: 16, marginRight: 2 },
  input: { flex: 1, fontSize: 16, height: '100%' },
  bildeRad: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 4, alignSelf: 'flex-start' },
  bildeLenke: { fontSize: 15, fontWeight: '600' },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  switchLabel: { flex: 1 },
  segment: { flexDirection: 'row', borderRadius: 14, borderWidth: 1, padding: 4, gap: 4 },
  segmentKnapp: { flex: 1, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  segmentTekst: { fontSize: 14, fontWeight: '500' },
  melding: { fontSize: 14, textAlign: 'center' },
  bio: { minHeight: 100, borderRadius: 14, borderWidth: 1, padding: 14, paddingTop: 12, fontSize: 16, textAlignVertical: 'top' },
  teller: { fontSize: 12, textAlign: 'right' },
  button: { height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  outline: { borderWidth: 1 },
  personvern: { alignSelf: 'center', paddingVertical: 8, paddingHorizontal: 16 },
  slettGruppe: { gap: 6, marginTop: -16, alignItems: 'center' },
  slettKnapp: { paddingVertical: 8, paddingHorizontal: 16 },
  slettTekst: { fontSize: 15, fontWeight: '600' },
  midt: { textAlign: 'center' },
  versjon: { fontSize: 12, textAlign: 'center' },
  buttonText: { fontSize: 16, fontWeight: '600' },
});
