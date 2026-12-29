import { useState, useEffect } from 'react';
import { View, Switch, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';

import { auth } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import { useProfile } from '../../hooks/useFitTrack';
import { COLORS } from '../../constants/theme';
import { profilKaydet } from '../../services/firestoreService';
import {
  hatirlaticiAyarla,
  hatirlaticiIptal,
  testBildirimi,
} from '../../services/notificationService';
import { Sayfa, Baslik, Yazi, Kart, Alan, Buton, Yukleniyor } from '../../components/UI';

export default function Profil() {
  const router = useRouter();
  const { user } = useAuth();
  const { data: profile, loading } = useProfile();

  const [dailyGoal, setDailyGoal] = useState('8000');
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderHour, setReminderHour] = useState('18');
  const [reminderMinute, setReminderMinute] = useState('00');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setDailyGoal(String(profile.dailyGoal || 8000));
      setReminderEnabled(Boolean(profile.reminderEnabled));
      setReminderHour(String(profile.reminderHour ?? 18).padStart(2, '0'));
      setReminderMinute(String(profile.reminderMinute ?? 0).padStart(2, '0'));
    }
  }, [profile]);

  if (loading) {
    return <Yukleniyor />;
  }

  const isim = profile?.name || user?.displayName || 'Sporcu';
  const email = profile?.email || user?.email || '';
  const basHarf = isim.charAt(0).toUpperCase();

  async function ayarlariKaydet() {
    if (!user?.uid) return;

    const hedefSayi = Math.max(500, parseInt(dailyGoal, 10) || 8000);
    const saat = Math.min(23, Math.max(0, parseInt(reminderHour, 10) || 18));
    const dakika = Math.min(59, Math.max(0, parseInt(reminderMinute, 10) || 0));

    setSaving(true);
    try {
      await profilKaydet(user.uid, {
        dailyGoal: hedefSayi,
        reminderEnabled,
        reminderHour: saat,
        reminderMinute: dakika,
      });

      if (reminderEnabled) {
        const ok = await hatirlaticiAyarla(user.uid, saat, dakika);
        if (!ok) {
          Alert.alert(
            'Bilgi',
            'Profil kaydedildi ancak bildirim izni alınamadı.'
          );
          return;
        }
      } else {
        await hatirlaticiIptal(user.uid);
      }

      Alert.alert('Kaydedildi', 'Profil ve bildirim ayarların güncellendi.');
    } catch (error) {
      Alert.alert('Hata', 'Ayarlar kaydedilemedi.');
    } finally {
      setSaving(false);
    }
  }

  async function bildirimTesti() {
    const ok = await testBildirimi();
    if (ok) {
      Alert.alert('Planlandı', '5 saniye sonra test bildirimi gönderilecek.');
    } else {
      Alert.alert('Uyarı', 'Bildirim izni verilmedi veya cihaz desteklemiyor.');
    }
  }

  async function cikisYap() {
    try {
      await signOut(auth);
    } catch (error) {
      Alert.alert('Hata', 'Çıkış yapılamadı.');
    }
  }

  return (
    <Sayfa>
      {/* Kullanıcı Bilgi Başlığı */}
      <View style={styles.avatarAlani}>
        <View style={styles.avatar}>
          <Yazi bold style={styles.avatarHarf}>
            {basHarf}
          </Yazi>
        </View>
        <Yazi bold style={{ fontSize: 20 }}>
          {isim}
        </Yazi>
        <Yazi style={{ fontSize: 13, color: COLORS.muted }}>{email}</Yazi>
      </View>

      <Baslik style={styles.baslik}>Benim profilim</Baslik>

      {/* Hedef & Hatırlatıcı Ayarları */}
      <Kart>
        <Alan
          etiket="Günlük hedef (adım)"
          keyboardType="numeric"
          value={dailyGoal}
          onChangeText={setDailyGoal}
        />

        <View style={styles.switchSatir}>
          <View>
            <Yazi bold>Hatırlatıcı</Yazi>
            <Yazi style={{ fontSize: 12, color: COLORS.muted }}>
              Günlük aktivite bildirimi
            </Yazi>
          </View>
          <Switch
            value={reminderEnabled}
            onValueChange={setReminderEnabled}
            trackColor={{ false: COLORS.border, true: COLORS.secondary }}
            thumbColor={COLORS.white}
          />
        </View>

        {reminderEnabled && (
          <View style={styles.saatSatiri}>
            <View style={{ flex: 1 }}>
              <Alan
                etiket="Saat"
                keyboardType="numeric"
                maxLength={2}
                value={reminderHour}
                onChangeText={setReminderHour}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Alan
                etiket="Dakika"
                keyboardType="numeric"
                maxLength={2}
                value={reminderMinute}
                onChangeText={setReminderMinute}
              />
            </View>
          </View>
        )}

        <Buton
          baslik={saving ? 'Kaydediliyor...' : 'Ayarları Kaydet'}
          disabled={saving}
          onPress={ayarlariKaydet}
        />

        <Buton
          baslik="Test Bildirimi Gönder (5 sn)"
          renk={COLORS.lavender}
          metinRengi={COLORS.text}
          onPress={bildirimTesti}
        />
      </Kart>

      {/* Alt Sayfalara Kısayollar */}
      <View style={styles.kisayollar}>
        <Buton
          baslik="Sensör Paneli"
          renk={COLORS.blue}
          metinRengi={COLORS.text}
          onPress={() => router.push('/sensorler')}
          style={{ flex: 1 }}
        />
        <Buton
          baslik="İstatistikler"
          renk={COLORS.peach}
          metinRengi={COLORS.text}
          onPress={() => router.push('/istatistik')}
          style={{ flex: 1 }}
        />
      </View>

      <Buton
        baslik="Çıkış Yap"
        renk={COLORS.rose}
        metinRengi={COLORS.danger}
        onPress={cikisYap}
      />
    </Sayfa>
  );
}

const styles = StyleSheet.create({
  avatarAlani: {
    alignItems: 'center',
    gap: 4,
    paddingVertical: 10,
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: COLORS.lavender,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  avatarHarf: {
    fontSize: 28,
    color: COLORS.primary,
  },
  baslik: {
    fontSize: 32,
    lineHeight: 38,
  },
  switchSatir: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  saatSatiri: {
    flexDirection: 'row',
    gap: 12,
  },
  kisayollar: {
    flexDirection: 'row',
    gap: 10,
  },
});
