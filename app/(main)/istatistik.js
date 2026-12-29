import { useState } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { useActivities } from '../../hooks/useFitTrack';
import { COLORS } from '../../constants/theme';
import { Sayfa, Baslik, Yazi, Kart, Yukleniyor } from '../../components/UI';
import { yerelTarih, toplamHesapla, sayiFormatla } from '../../utils/calculations';

const DONEMLER = ['Günlük', 'Haftalık', 'Aylık'];

export default function Istatistik() {
  const { data: activities, loading } = useActivities();
  const [period, setPeriod] = useState('Haftalık');

  if (loading) {
    return <Yukleniyor />;
  }

  const bugun = new Date();
  const bugunStr = yerelTarih(bugun);

  const filtrelenmis = activities.filter((item) => {
    if (!item.date) return false;
    if (period === 'Günlük') return item.date === bugunStr;

    const parts = item.date.split('-').map(Number);
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    const farkGun = Math.floor((bugun - d) / (1000 * 60 * 60 * 24));

    if (period === 'Haftalık') return farkGun >= 0 && farkGun < 7;
    return farkGun >= 0 && farkGun < 30;
  });

  const ozet = toplamHesapla(filtrelenmis);
  const toplamSayi = filtrelenmis.length;

  const yuzdeHesapla = (tur) => {
    if (toplamSayi === 0) return 0;
    const adet = filtrelenmis.filter((a) => a.type === tur).length;
    return Math.round((adet / toplamSayi) * 100);
  };

  const yuruyusYuzde = yuzdeHesapla('Yürüyüş');
  const kosuYuzde = yuzdeHesapla('Koşu');
  const bisikletYuzde = yuzdeHesapla('Bisiklet');

  // Donut grafik geometrisi
  const boyut = 190;
  const kalinlik = 26;
  const r = (boyut - kalinlik) / 2;
  const cevre = 2 * Math.PI * r;

  const p1 = (yuruyusYuzde / 100) * cevre;
  const p2 = (kosuYuzde / 100) * cevre;
  const p3 = (bisikletYuzde / 100) * cevre;

  return (
    <Sayfa>
      <Baslik style={styles.baslik}>İstatistiklerim</Baslik>

      {/* Dönem Sekmeleri */}
      <View style={styles.sekmeSatiri}>
        {DONEMLER.map((d) => {
          const aktif = period === d;
          return (
            <Pressable
              key={d}
              onPress={() => setPeriod(d)}
              style={[styles.sekme, aktif && styles.sekmeAktif]}
            >
              <Yazi
                bold={aktif}
                style={{
                  fontSize: 13,
                  color: aktif ? COLORS.white : COLORS.text,
                }}
              >
                {d}
              </Yazi>
            </Pressable>
          );
        })}
      </View>

      {/* Toplam Mesafe Kartı */}
      <Kart style={{ backgroundColor: COLORS.blue }}>
        <Yazi style={{ fontSize: 13, color: COLORS.muted }}>Toplam mesafe</Yazi>
        <Yazi bold style={{ fontSize: 28, color: COLORS.text }}>
          {ozet.distance.toFixed(2).replace('.', ',')} km
        </Yazi>
        <Yazi style={{ fontSize: 13, color: COLORS.muted }}>
          {sayiFormatla(ozet.steps)} adım • {sayiFormatla(ozet.calories)} kcal •{' '}
          {Math.round(ozet.duration / 60)} dk
        </Yazi>
      </Kart>

      {/* Donut Grafik Kartı */}
      <Kart style={{ alignItems: 'center', paddingVertical: 20 }}>
        <View style={[styles.donutKutu, { width: boyut, height: boyut }]}>
          <Svg width={boyut} height={boyut}>
            <Circle
              cx={boyut / 2}
              cy={boyut / 2}
              r={r}
              stroke={COLORS.lavender}
              strokeWidth={kalinlik}
              fill="none"
            />
            {yuruyusYuzde > 0 && (
              <Circle
                cx={boyut / 2}
                cy={boyut / 2}
                r={r}
                stroke={COLORS.mediumBlue}
                strokeWidth={kalinlik}
                fill="none"
                strokeDasharray={`${p1} ${cevre}`}
                rotation="-90"
                origin={`${boyut / 2}, ${boyut / 2}`}
              />
            )}
            {kosuYuzde > 0 && (
              <Circle
                cx={boyut / 2}
                cy={boyut / 2}
                r={r}
                stroke={COLORS.accent}
                strokeWidth={kalinlik}
                fill="none"
                strokeDasharray={`${p2} ${cevre}`}
                strokeDashoffset={-p1}
                rotation="-90"
                origin={`${boyut / 2}, ${boyut / 2}`}
              />
            )}
            {bisikletYuzde > 0 && (
              <Circle
                cx={boyut / 2}
                cy={boyut / 2}
                r={r}
                stroke={COLORS.mediumPeach}
                strokeWidth={kalinlik}
                fill="none"
                strokeDasharray={`${p3} ${cevre}`}
                strokeDashoffset={-(p1 + p2)}
                rotation="-90"
                origin={`${boyut / 2}, ${boyut / 2}`}
              />
            )}
          </Svg>

          <View style={styles.donutMerkez}>
            <Yazi bold style={{ fontSize: 30, color: COLORS.text }}>
              {toplamSayi}
            </Yazi>
            <Yazi style={{ fontSize: 13, color: COLORS.muted }}>aktivite</Yazi>
          </View>
        </View>

        {/* Açıklama Lejantı (Sadece renk değil metinle birlikte) */}
        <View style={styles.lejant}>
          <View style={styles.lejantSatir}>
            <View style={[styles.nokta, { backgroundColor: COLORS.mediumBlue }]} />
            <Yazi>Yürüyüş %{yuzdeHesapla('Yürüyüş')}</Yazi>
          </View>

          <View style={styles.lejantSatir}>
            <View style={[styles.nokta, { backgroundColor: COLORS.accent }]} />
            <Yazi>Koşu %{yuzdeHesapla('Koşu')}</Yazi>
          </View>

          <View style={styles.lejantSatir}>
            <View style={[styles.nokta, { backgroundColor: COLORS.mediumPeach }]} />
            <Yazi>Bisiklet %{yuzdeHesapla('Bisiklet')}</Yazi>
          </View>
        </View>
      </Kart>
    </Sayfa>
  );
}

const styles = StyleSheet.create({
  baslik: {
    fontSize: 34,
    lineHeight: 40,
  },
  sekmeSatiri: {
    flexDirection: 'row',
    backgroundColor: COLORS.lavender,
    borderRadius: 14,
    padding: 4,
    gap: 4,
  },
  sekme: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 11,
    alignItems: 'center',
  },
  sekmeAktif: {
    backgroundColor: COLORS.secondary,
  },
  donutKutu: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  donutMerkez: {
    position: 'absolute',
    alignItems: 'center',
  },
  lejant: {
    width: '100%',
    gap: 8,
    marginTop: 14,
    paddingHorizontal: 8,
  },
  lejantSatir: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  nokta: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
});
