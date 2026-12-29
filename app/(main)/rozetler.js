import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useBadges } from '../../hooks/useFitTrack';
import { BADGES } from '../../constants/badges';
import { COLORS } from '../../constants/theme';
import { Sayfa, Baslik, Yazi, Kart, Yukleniyor } from '../../components/UI';

const RENKLER = [
  COLORS.blue,
  COLORS.rose,
  COLORS.peach,
  COLORS.lavender,
  COLORS.peach,
  COLORS.blue,
];

export default function Rozetler() {
  const { data: earnedBadges, loading } = useBadges();

  if (loading) {
    return <Yukleniyor />;
  }

  const earnedIds = new Set(earnedBadges.map((b) => b.id));

  return (
    <Sayfa>
      <Baslik style={styles.baslik}>Başarılarım</Baslik>

      <Kart style={{ backgroundColor: COLORS.rose }}>
        <Yazi bold style={{ fontSize: 26, color: COLORS.accent }}>
          {earnedBadges.length} / {BADGES.length}
        </Yazi>
        <Yazi style={{ color: COLORS.muted }}>Kazanılan rozetler</Yazi>
      </Kart>

      <View style={styles.izgara}>
        {BADGES.map((badge, index) => {
          const kazanildi = earnedIds.has(badge.id);

          return (
            <Kart
              key={badge.id}
              style={[
                styles.rozetKart,
                !kazanildi && styles.rozetKilitli,
              ]}
            >
              <View
                style={[
                  styles.ikonDairesi,
                  {
                    backgroundColor: kazanildi
                      ? RENKLER[index % RENKLER.length]
                      : COLORS.lavender,
                  },
                ]}
              >
                <Ionicons
                  name={kazanildi ? badge.icon : 'lock-closed-outline'}
                  size={24}
                  color={kazanildi ? COLORS.primary : COLORS.muted}
                />
              </View>

              <Yazi bold style={styles.rozetAd}>
                {badge.name}
              </Yazi>

              <Yazi style={styles.rozetAciklama}>{badge.description}</Yazi>
            </Kart>
          );
        })}
      </View>
    </Sayfa>
  );
}

const styles = StyleSheet.create({
  baslik: {
    fontSize: 34,
    lineHeight: 40,
  },
  izgara: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  rozetKart: {
    width: '48%',
    alignItems: 'center',
    padding: 16,
    gap: 6,
  },
  rozetKilitli: {
    opacity: 0.55,
  },
  ikonDairesi: {
    width: 54,
    height: 54,
    borderRadius: 27,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  rozetAd: {
    fontSize: 15,
    textAlign: 'center',
  },
  rozetAciklama: {
    fontSize: 12,
    color: COLORS.muted,
    textAlign: 'center',
  },
});
