import { useState, useEffect, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import { Accelerometer, Gyroscope, Pedometer } from 'expo-sensors';
import Svg, { Polyline } from 'react-native-svg';

import { COLORS } from '../../constants/theme';
import { Sayfa, Baslik, Yazi, Kart, Buton } from '../../components/UI';

export default function Sensorler() {
  const [active, setActive] = useState(false);
  const [accel, setAccel] = useState({ x: 0, y: 0, z: 0 });
  const [gyro, setGyro] = useState({ x: 0, y: 0, z: 0 });
  const [history, setHistory] = useState([]);
  const [pedometerAvailable, setPedometerAvailable] = useState(null);

  const subs = useRef({ accel: null, gyro: null });

  useEffect(() => {
    Pedometer.isAvailableAsync()
      .then((res) => setPedometerAvailable(res))
      .catch(() => setPedometerAvailable(false));

    return () => {
      subs.current.accel?.remove();
      subs.current.gyro?.remove();
    };
  }, []);

  function toggleSensor() {
    if (active) {
      subs.current.accel?.remove();
      subs.current.gyro?.remove();
      subs.current = { accel: null, gyro: null };
      setActive(false);
    } else {
      Accelerometer.setUpdateInterval(250);
      Gyroscope.setUpdateInterval(250);

      subs.current.accel = Accelerometer.addListener((data) => {
        setAccel(data);
        setHistory((prev) => [...prev.slice(-24), data]);
      });

      subs.current.gyro = Gyroscope.addListener((data) => {
        setGyro(data);
      });

      setActive(true);
    }
  }

  const toplamIvme = Math.sqrt(
    accel.x ** 2 + accel.y ** 2 + accel.z ** 2
  ).toFixed(2);

  // SVG Çizgi Grafiği noktaları
  const grafikGenislik = 280;
  const grafikYukseklik = 130;

  const pointsFor = (axis) => {
    if (history.length < 2) return '';
    return history
      .map((item, idx) => {
        const x = (idx / Math.max(1, history.length - 1)) * grafikGenislik;
        const val = Math.max(-2, Math.min(2, item[axis]));
        const y = grafikYukseklik / 2 - (val / 2) * (grafikYukseklik / 2 - 10);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  };

  return (
    <Sayfa>
      <Baslik style={styles.baslik}>Hareketini keşfet</Baslik>

      {/* İvmeölçer X, Y, Z Kutuları */}
      <View style={styles.xyzSatiri}>
        <Kart style={[styles.xyzKart, { backgroundColor: COLORS.rose }]}>
          <Yazi style={styles.xyzEtiket}>X</Yazi>
          <Yazi bold style={styles.xyzDeger}>
            {accel.x.toFixed(2)}
          </Yazi>
        </Kart>

        <Kart style={[styles.xyzKart, { backgroundColor: COLORS.blue }]}>
          <Yazi style={styles.xyzEtiket}>Y</Yazi>
          <Yazi bold style={styles.xyzDeger}>
            {accel.y.toFixed(2)}
          </Yazi>
        </Kart>

        <Kart style={[styles.xyzKart, { backgroundColor: COLORS.peach }]}>
          <Yazi style={styles.xyzEtiket}>Z</Yazi>
          <Yazi bold style={styles.xyzDeger}>
            {accel.z.toFixed(2)}
          </Yazi>
        </Kart>
      </View>

      {/* Gerçek Zamanlı İvme Grafiği */}
      <Kart style={{ alignItems: 'center' }}>
        <Yazi bold style={{ alignSelf: 'flex-start' }}>
          İvmeölçer (Accelerometer)
        </Yazi>
        <Svg width={grafikGenislik} height={grafikYukseklik}>
          {history.length > 1 && (
            <>
              <Polyline
                points={pointsFor('x')}
                fill="none"
                stroke={COLORS.accent}
                strokeWidth={2.5}
              />
              <Polyline
                points={pointsFor('y')}
                fill="none"
                stroke={COLORS.secondary}
                strokeWidth={2.5}
              />
              <Polyline
                points={pointsFor('z')}
                fill="none"
                stroke={COLORS.primary}
                strokeWidth={2.5}
              />
            </>
          )}
        </Svg>
        {history.length < 2 && (
          <Yazi style={{ fontSize: 12, color: COLORS.muted }}>
            Grafiği görmek için sensörü başlatın.
          </Yazi>
        )}
      </Kart>

      {/* Toplam İvme ve Jiroskop */}
      <Kart>
        <Yazi style={{ color: COLORS.muted, fontSize: 13 }}>Toplam ivme</Yazi>
        <Yazi bold style={{ fontSize: 22, color: COLORS.text }}>
          {toplamIvme} g
        </Yazi>
        <Yazi style={{ fontSize: 13, color: COLORS.muted }}>
          Jiroskop (rad/s): X: {gyro.x.toFixed(2)} | Y: {gyro.y.toFixed(2)} | Z:{' '}
          {gyro.z.toFixed(2)}
        </Yazi>
        <Yazi style={{ fontSize: 12, color: COLORS.muted }}>
          Adım sayar sensörü:{' '}
          {pedometerAvailable === null
            ? 'Kontrol ediliyor...'
            : pedometerAvailable
            ? 'Destekleniyor'
            : 'Kısıtlı / Desteklenmiyor'}
        </Yazi>
      </Kart>

      <Buton
        baslik={active ? 'Sensörü Durdur' : 'Sensörü Başlat'}
        renk={active ? COLORS.accent : COLORS.secondary}
        onPress={toggleSensor}
      />
    </Sayfa>
  );
}

const styles = StyleSheet.create({
  baslik: {
    fontSize: 34,
    lineHeight: 40,
  },
  xyzSatiri: {
    flexDirection: 'row',
    gap: 10,
  },
  xyzKart: {
    flex: 1,
    alignItems: 'center',
    padding: 12,
    gap: 2,
  },
  xyzEtiket: {
    fontSize: 12,
    color: COLORS.muted,
  },
  xyzDeger: {
    fontSize: 18,
    color: COLORS.text,
  },
});
