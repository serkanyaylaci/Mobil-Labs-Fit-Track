import { View, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { COLORS } from '../constants/theme';
import { Yazi } from './UI';
import { sayiFormatla } from '../utils/calculations';

export default function HedefGostergesi({
  adim = 0,
  hedef = 8000,
  boyut = 190,
  kalinlik = 16,
}) {
  const guvenliHedef = Math.max(1, Number(hedef) || 8000);
  const oran = Math.min(1, Math.max(0, adim / guvenliHedef));
  const yuzde = Math.round((adim / guvenliHedef) * 100);

  const r = (boyut - kalinlik) / 2;
  const cevre = 2 * Math.PI * r;
  const dashOffset = cevre * (1 - oran);

  return (
    <View style={styles.kapsayici}>
      <View style={[styles.halkaKutusu, { width: boyut, height: boyut }]}>
        <Svg width={boyut} height={boyut}>
          <Circle
            cx={boyut / 2}
            cy={boyut / 2}
            r={r}
            stroke={COLORS.lavender}
            strokeWidth={kalinlik}
            fill="none"
          />
          <Circle
            cx={boyut / 2}
            cy={boyut / 2}
            r={r}
            stroke={oran >= 1 ? COLORS.success : COLORS.accent}
            strokeWidth={kalinlik}
            fill="none"
            strokeDasharray={cevre}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
            rotation="-90"
            origin={`${boyut / 2}, ${boyut / 2}`}
          />
        </Svg>

        <View style={styles.merkezYazi}>
          <Yazi bold style={styles.adimSayisi}>
            {sayiFormatla(adim)}
          </Yazi>
          <Yazi style={styles.hedefYazisi}>
            / {sayiFormatla(guvenliHedef)} adım
          </Yazi>
        </View>
      </View>

      <Yazi bold style={styles.yuzdeYazisi}>
        Günlük hedef %{yuzde}
      </Yazi>
    </View>
  );
}

const styles = StyleSheet.create({
  kapsayici: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
  },
  halkaKutusu: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  merkezYazi: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  adimSayisi: {
    fontSize: 32,
    color: COLORS.text,
    lineHeight: 38,
  },
  hedefYazisi: {
    fontSize: 13,
    color: COLORS.muted,
  },
  yuzdeYazisi: {
    fontSize: 15,
    color: COLORS.primary,
  },
});
