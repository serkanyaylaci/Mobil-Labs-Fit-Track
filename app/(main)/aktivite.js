import { useState } from 'react';
import { View, Pressable, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { useAuth } from '../../context/AuthContext';
import { useActivities, useProfile } from '../../hooks/useFitTrack';
import { useWorkout } from '../../hooks/useWorkout';
import { COLORS } from '../../constants/theme';
import { kazanilabilirRozetler } from '../../constants/badges';
import { aktiviteEkle, rozetKaydet } from '../../services/firestoreService';
import { anlikBildirim } from '../../services/notificationService';
import { Sayfa, Baslik, Yazi, Kart, Alan, Buton } from '../../components/UI';
import RotaHaritasi from '../../components/RotaHaritasi';
import {
  sureFormatla,
  adimMesafesi,
  hizHesapla,
  kaloriHesapla,
  yerelTarih,
  toplamHesapla,
} from '../../utils/calculations';

const TURLER = [
  { key: 'Yürüyüş', icon: 'walk-outline' },
  { key: 'Koşu', icon: 'fitness-outline' },
  { key: 'Bisiklet', icon: 'bicycle-outline' },
];

export default function Aktivite() {
  const { user } = useAuth();
  const { data: activities } = useActivities();
  const { data: profile } = useProfile();

  const workout = useWorkout();
  const [type, setType] = useState('Yürüyüş');
  const [saving, setSaving] = useState(false);

  // Manuel giriş alanları
  const [manualSteps, setManualSteps] = useState('');
  const [manualMinutes, setManualMinutes] = useState('');
  const [manualDistance, setManualDistance] = useState('');

  const hesaplananMesafe = workout.hasGPS
    ? workout.distance
    : adimMesafesi(workout.steps);
  const ortalamaHiz = hizHesapla(hesaplananMesafe, workout.seconds);

  async function rozetVeBildirimKontrol(yeniAktivite) {
    const guncelAktiviteler = [yeniAktivite, ...activities];
    const hakEdilenler = kazanilabilirRozetler(guncelAktiviteler);

    for (const badge of hakEdilenler) {
      const yeniKazanildi = await rozetKaydet(user.uid, badge);
      if (yeniKazanildi) {
        await anlikBildirim(
          'Yeni bir rozet kazandın!',
          `${badge.name} rozeti başarılarına eklendi.`
        );
      }
    }

    const bugun = yerelTarih();
    const bugunOzet = toplamHesapla(
      guncelAktiviteler.filter((a) => a.date === bugun)
    );
    const hedef = profile?.dailyGoal || 8000;

    if (bugunOzet.steps >= hedef) {
      await anlikBildirim(
        'Hedef tamamlandı!',
        'Günlük adım hedefine ulaştın.'
      );
    }
  }

  async function canliKaydet() {
    if (!user?.uid) return;

    setSaving(true);
    try {
      const distanceSource = workout.hasGPS ? 'gps' : 'steps';
      const stepSource = workout.hasStepSensor ? 'pedometer' : 'none';
      const finalDistance = Number(hesaplananMesafe.toFixed(2));
      const finalCalories = kaloriHesapla(type, workout.seconds);
      const finalSpeed = Number(ortalamaHiz.toFixed(2));

      const activity = {
        type,
        steps: workout.steps,
        stepSource,
        duration: workout.seconds,
        distance: finalDistance,
        distanceSource,
        calories: finalCalories,
        speed: finalSpeed,
        date: workout.date,
        goalAtSave: profile?.dailyGoal || 8000,
        route: workout.route,
      };

      await aktiviteEkle(user.uid, activity);
      await rozetVeBildirimKontrol(activity);

      try {
        await Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success
        );
      } catch (e) {}

      Alert.alert('Kaydedildi', 'Aktiviten başarıyla Firestore’a kaydedildi.');
      workout.reset();
    } catch (error) {
      Alert.alert('Hata', 'Aktivite kaydedilemedi.');
    } finally {
      setSaving(false);
    }
  }

  async function manuelKaydet() {
    if (!user?.uid) return;

    const adim = parseInt(manualSteps, 10) || 0;
    const dakika = parseInt(manualMinutes, 10) || 0;
    const mesafeGirilen = parseFloat(manualDistance.replace(',', '.'));
    const sureSaniye = dakika * 60;

    if (adim <= 0 && dakika <= 0 && (!mesafeGirilen || mesafeGirilen <= 0)) {
      Alert.alert('Eksik Bilgi', 'Lütfen en az bir geçerli değer giriniz.');
      return;
    }

    const finalDistance =
      !isNaN(mesafeGirilen) && mesafeGirilen > 0
        ? Number(mesafeGirilen.toFixed(2))
        : Number(adimMesafesi(adim).toFixed(2));

    const finalSpeed = Number(hizHesapla(finalDistance, sureSaniye).toFixed(2));
    const finalCalories = kaloriHesapla(type, sureSaniye);

    setSaving(true);
    try {
      const activity = {
        type,
        steps: type === 'Bisiklet' ? 0 : adim,
        stepSource: 'manual',
        duration: sureSaniye,
        distance: finalDistance,
        distanceSource: !isNaN(mesafeGirilen) && mesafeGirilen > 0 ? 'manual' : 'steps',
        calories: finalCalories,
        speed: finalSpeed,
        date: yerelTarih(),
        goalAtSave: profile?.dailyGoal || 8000,
        route: [],
      };

      await aktiviteEkle(user.uid, activity);
      await rozetVeBildirimKontrol(activity);

      try {
        await Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success
        );
      } catch (e) {}

      Alert.alert('Kaydedildi', 'Manuel aktiviten başarıyla kaydedildi.');
      setManualSteps('');
      setManualMinutes('');
      setManualDistance('');
      workout.reset();
    } catch (error) {
      Alert.alert('Hata', 'Aktivite kaydedilemedi.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Sayfa>
      <Baslik style={styles.baslik}>Hareket zamanı</Baslik>

      {/* Aktivite Türü Seçimi */}
      <View style={styles.turSatiri}>
        {TURLER.map((item) => {
          const secili = type === item.key;
          const kilitli =
            workout.status === 'running' || workout.status === 'paused';

          return (
            <Pressable
              key={item.key}
              disabled={kilitli}
              onPress={() => setType(item.key)}
              style={[
                styles.turKart,
                secili && styles.turKartSecili,
                kilitli && { opacity: 0.6 },
              ]}
            >
              <Ionicons
                name={item.icon}
                size={22}
                color={secili ? COLORS.white : COLORS.primary}
              />
              <Yazi
                bold={secili}
                style={{
                  fontSize: 13,
                  color: secili ? COLORS.white : COLORS.text,
                }}
              >
                {item.key}
              </Yazi>
            </Pressable>
          );
        })}
      </View>

      {workout.status === 'manual' ? (
        <Kart>
          <Yazi bold style={{ fontSize: 17, color: COLORS.primary }}>
            Manuel Aktivite Girişi
          </Yazi>
          <Yazi style={{ fontSize: 13, color: COLORS.muted }}>
            Expo Go üzerinde adım sayar kısıtlıysa değerleri elle girebilirsiniz.
          </Yazi>

          {type !== 'Bisiklet' && (
            <Alan
              etiket="Adım Sayısı"
              placeholder="Örn: 3500"
              keyboardType="numeric"
              value={manualSteps}
              onChangeText={setManualSteps}
            />
          )}

          <Alan
            etiket="Süre (Dakika)"
            placeholder="Örn: 30"
            keyboardType="numeric"
            value={manualMinutes}
            onChangeText={setManualMinutes}
          />

          <Alan
            etiket="Mesafe (km - isteğe bağlı)"
            placeholder="Boş bırakılırsa adımdan hesaplanır"
            keyboardType="decimal-pad"
            value={manualDistance}
            onChangeText={setManualDistance}
          />

          <Buton
            baslik={saving ? 'Kaydediliyor...' : 'Kaydet'}
            disabled={saving}
            onPress={manuelKaydet}
          />

          <Buton
            baslik="Canlı Takibe Dön"
            renk={COLORS.lavender}
            metinRengi={COLORS.text}
            disabled={saving}
            onPress={() => workout.reset()}
          />
        </Kart>
      ) : (
        <>
          {/* Kronometre & Sensör Durum Kartı */}
          <Kart style={styles.sureKarti}>
            <Yazi style={{ color: COLORS.muted, fontSize: 13 }}>Aktif süre</Yazi>
            <Yazi bold style={styles.kronometre}>
              {sureFormatla(workout.seconds)}
            </Yazi>

            <View style={styles.durumRozetleri}>
              <View
                style={[
                  styles.rozet,
                  {
                    backgroundColor: workout.gpsReady
                      ? COLORS.blue
                      : COLORS.lavender,
                  },
                ]}
              >
                <Yazi style={{ fontSize: 12 }}>
                  {workout.gpsReady
                    ? 'GPS takibi devam ediyor'
                    : workout.status === 'running'
                    ? 'GPS aranıyor...'
                    : 'GPS hazır'}
                </Yazi>
              </View>

              {type !== 'Bisiklet' && (
                <View
                  style={[
                    styles.rozet,
                    {
                      backgroundColor: workout.stepSensor
                        ? COLORS.peach
                        : COLORS.lavender,
                    },
                  ]}
                >
                  <Yazi style={{ fontSize: 12 }}>
                    Adım: {workout.steps}
                  </Yazi>
                </View>
              )}
            </View>
          </Kart>

          {/* Canlı Harita */}
          <RotaHaritasi route={workout.route} />

          {/* Mesafe ve Hız Kartları */}
          <View style={styles.olcumSatiri}>
            <Kart style={[styles.olcumKart, { backgroundColor: COLORS.blue }]}>
              <Yazi bold style={styles.olcumDeger}>
                {hesaplananMesafe.toFixed(2).replace('.', ',')} km
              </Yazi>
              <Yazi style={styles.olcumEtiket}>GPS mesafesi</Yazi>
            </Kart>

            <Kart style={[styles.olcumKart, { backgroundColor: COLORS.peach }]}>
              <Yazi bold style={styles.olcumDeger}>
                {ortalamaHiz.toFixed(2).replace('.', ',')} km/sa
              </Yazi>
              <Yazi style={styles.olcumEtiket}>Ortalama hız</Yazi>
            </Kart>
          </View>

          {/* Kontrol Butonları */}
          {workout.status === 'ready' && (
            <View style={{ gap: 10 }}>
              <Buton
                baslik={workout.starting ? 'Başlatılıyor...' : 'Başlat'}
                disabled={workout.starting}
                onPress={() => workout.start(type)}
              />
              <Buton
                baslik="Manuel Giriş Yap"
                renk={COLORS.lavender}
                metinRengi={COLORS.text}
                onPress={() => workout.manual()}
              />
            </View>
          )}

          {workout.status === 'running' && (
            <View style={{ gap: 10 }}>
              <Buton
                baslik="Duraklat"
                renk={COLORS.primary}
                onPress={() => workout.pause()}
              />
              <Buton
                baslik="Aktiviteyi Bitir"
                renk={COLORS.accent}
                onPress={() => workout.finish()}
              />
            </View>
          )}

          {workout.status === 'paused' && (
            <View style={{ gap: 10 }}>
              <Buton
                baslik={workout.starting ? 'Başlatılıyor...' : 'Devam Et'}
                disabled={workout.starting}
                onPress={() => workout.start(type)}
              />
              <Buton
                baslik="Aktiviteyi Bitir"
                renk={COLORS.accent}
                onPress={() => workout.finish()}
              />
            </View>
          )}

          {workout.status === 'finished' && (
            <View style={{ gap: 10 }}>
              <Buton
                baslik={saving ? 'Kaydediliyor...' : 'Firestore’a Kaydet'}
                renk={COLORS.success}
                disabled={saving}
                onPress={canliKaydet}
              />
              <Buton
                baslik="İptal Et / Sıfırla"
                renk={COLORS.lavender}
                metinRengi={COLORS.text}
                disabled={saving}
                onPress={() => workout.reset()}
              />
            </View>
          )}
        </>
      )}
    </Sayfa>
  );
}

const styles = StyleSheet.create({
  baslik: {
    fontSize: 34,
    lineHeight: 40,
  },
  turSatiri: {
    flexDirection: 'row',
    gap: 10,
  },
  turKart: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  turKartSecili: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },
  sureKarti: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  kronometre: {
    fontSize: 42,
    color: COLORS.text,
    letterSpacing: 1,
  },
  durumRozetleri: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 6,
  },
  rozet: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  olcumSatiri: {
    flexDirection: 'row',
    gap: 12,
  },
  olcumKart: {
    flex: 1,
    padding: 14,
    gap: 2,
  },
  olcumDeger: {
    fontSize: 18,
    color: COLORS.text,
  },
  olcumEtiket: {
    fontSize: 12,
    color: COLORS.muted,
  },
});
