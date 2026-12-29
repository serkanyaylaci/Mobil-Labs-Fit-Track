import { View, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../../context/AuthContext';
import { useActivities, useProfile, useBadges } from '../../hooks/useFitTrack';
import { COLORS } from '../../constants/theme';
import { Sayfa, Baslik, Yazi, Kart, Buton, Yukleniyor } from '../../components/UI';
import HedefGostergesi from '../../components/HedefGostergesi';
import {
  yerelTarih,
  toplamHesapla,
  sayiFormatla,
} from '../../utils/calculations';

export default function Dashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const { data: activities, loading: actLoading } = useActivities();
  const { data: profile, loading: profLoading } = useProfile();
  const { data: badges } = useBadges();

  if (actLoading && profLoading) {
    return <Yukleniyor />;
  }

  const bugun = yerelTarih();
  const bugunAktiviteleri = activities.filter((a) => a.date === bugun);
  const ozet = toplamHesapla(bugunAktiviteleri);

  const kullaniciAdi =
    profile?.name || user?.displayName || 'Sporcu';
  const gunlukHedef = profile?.dailyGoal || 8000;
  const aktifDakika = Math.round(ozet.duration / 60);

  return (
    <Sayfa>
      <View style={styles.ustSatir}>
        <View>
          <Baslik style={styles.karsilama}>Merhaba, {kullaniciAdi}!</Baslik>
          <Yazi style={{ color: COLORS.muted }}>Bugünkü aktivite özetin</Yazi>
        </View>

        <Pressable
          onPress={() => router.push('/profil')}
          style={styles.profilIkon}
          accessibilityLabel="Profil ayarlarına git"
        >
          <Ionicons name="settings-outline" size={22} color={COLORS.primary} />
        </Pressable>
      </View>

      <Kart style={styles.hedefKarti}>
        <HedefGostergesi adim={ozet.steps} hedef={gunlukHedef} />
      </Kart>

      <View style={styles.izgara}>
        <Kart style={[styles.statKart, { backgroundColor: COLORS.blue }]}>
          <Ionicons name="map-outline" size={20} color={COLORS.secondary} />
          <Yazi bold style={styles.statDeger}>
            {ozet.distance.toFixed(2).replace('.', ',')} km
          </Yazi>
          <Yazi style={styles.statEtiket}>Mesafe</Yazi>
        </Kart>

        <Kart style={[styles.statKart, { backgroundColor: COLORS.peach }]}>
          <Ionicons name="flame-outline" size={20} color={COLORS.accent} />
          <Yazi bold style={styles.statDeger}>
            {sayiFormatla(ozet.calories)} kcal
          </Yazi>
          <Yazi style={styles.statEtiket}>Tahmini kalori</Yazi>
        </Kart>

        <Kart style={[styles.statKart, { backgroundColor: COLORS.lavender }]}>
          <Ionicons name="time-outline" size={20} color={COLORS.primary} />
          <Yazi bold style={styles.statDeger}>
            {aktifDakika} dk
          </Yazi>
          <Yazi style={styles.statEtiket}>Aktif süre</Yazi>
        </Kart>

        <Kart style={[styles.statKart, { backgroundColor: COLORS.rose }]}>
          <Ionicons name="ribbon-outline" size={20} color={COLORS.accent} />
          <Yazi bold style={styles.statDeger}>
            {badges.length} rozet
          </Yazi>
          <Yazi style={styles.statEtiket}>Başarı</Yazi>
        </Kart>
      </View>

      <Buton
        baslik="+ Yeni Aktivite"
        renk={COLORS.primary}
        onPress={() => router.push('/aktivite')}
      />

      <View style={styles.ekButonlar}>
        <Buton
          baslik="İstatistikler"
          renk={COLORS.lavender}
          metinRengi={COLORS.text}
          onPress={() => router.push('/istatistik')}
          style={{ flex: 1 }}
        />
        <Buton
          baslik="Sensör Paneli"
          renk={COLORS.blue}
          metinRengi={COLORS.text}
          onPress={() => router.push('/sensorler')}
          style={{ flex: 1 }}
        />
      </View>
    </Sayfa>
  );
}

const styles = StyleSheet.create({
  ustSatir: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  karsilama: {
    fontSize: 34,
    lineHeight: 40,
  },
  profilIkon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.lavender,
    justifyContent: 'center',
    alignItems: 'center',
  },
  hedefKarti: {
    alignItems: 'center',
  },
  izgara: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statKart: {
    width: '48%',
    gap: 4,
    padding: 15,
  },
  statDeger: {
    fontSize: 18,
    color: COLORS.text,
    marginTop: 4,
  },
  statEtiket: {
    fontSize: 12,
    color: COLORS.muted,
  },
  ekButonlar: {
    flexDirection: 'row',
    gap: 10,
  },
});
