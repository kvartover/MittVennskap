import Svg, { Path } from 'react-native-svg';

// V-hjertet fra app-ikonet (samme form som design/ikon-forslag/pen.swift, form 4).
export default function VHjerte({ storrelse, farge }: { storrelse: number; farge: string }) {
  return (
    <Svg width={(storrelse * 490.3) / 662.6} height={storrelse} viewBox="0 0 490.3 662.6" fill="none">
      <Path
        d="M273 633.4 L50.4 228.4 C12.2 168.4 20.7 48.4 116.1 31.4 C200.9 15.4 256 88.4 273 161.4 C287.8 78.4 328.1 35.4 379 41.4 C435.5 49.2 462 115.3 461.1 205.1"
        stroke={farge}
        strokeWidth={54.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path d="M273 633.4 L405.4 341.7" stroke={farge} strokeWidth={54.4} strokeLinecap="round" />
    </Svg>
  );
}
