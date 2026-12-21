// Datoer lagres som 'ÅÅÅÅ-MM-DD' (uten klokkeslett), i telefonens lokale tid.

export function tilDato(d: Date) {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dag = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${dag}`;
}

export function fraDato(s: string) {
  const [a, m, d] = s.split('-').map(Number);
  return new Date(a, m - 1, d);
}

export function idag() {
  return tilDato(new Date());
}

// Antall dager i perioden, begge dager regnet med.
export function antallDager(start: string, slutt: string) {
  return Math.round((fraDato(slutt).getTime() - fraDato(start).getTime()) / 86400000) + 1;
}

// F.eks. «fre. 11. des.»
export function kortDato(s: string) {
  return fraDato(s).toLocaleDateString('nb-NO', { weekday: 'short', day: 'numeric', month: 'short' });
}

// F.eks. «11.–13. des.» eller «30. nov.–2. des.»
export function periode(start: string, slutt: string) {
  const a = fraDato(start);
  const b = fraDato(slutt);
  const tilB = b.toLocaleDateString('nb-NO', { day: 'numeric', month: 'short' });
  if (a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()) return `${a.getDate()}.–${tilB}`;
  return `${a.toLocaleDateString('nb-NO', { day: 'numeric', month: 'short' })}–${tilB}`;
}
