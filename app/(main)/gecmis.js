import { useState } from 'react';
import { View, Pressable, Modal, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Rect } from 'react-native-svg';

import { useAuth } from '../../context/AuthContext';
import { useActivities } from '../../hooks/useFitTrack';
import { COLORS } from '../../constants/theme';
import { aktiviteSil, aktiviteGuncelle } from '../../services/firestoreService';
import {
  Sayfa,
  Baslik,
  Yazi,
  Kart,
  Alan,
  Buton,
  Yukleniyor,
} from '../../components/UI';
import {
  yerelTarih,
  sayiFormatla,
  adimMesafesi,
  hizHesapla,
  kaloriHesapla,
} from '../../utils/calculations';

const FILTRELER = ['Tümü', 'Yürüyüş', 'Koşu', 'Bisiklet'];
const GUN_HARFLERI = ['P', 'P', 'S', 'Ç', 'P', 'C', 'C'];

const TUR_IKONU = {
  Yürüyüş: 'walk-outline',
  Koşu: 'fitness-outline',
  Bisiklet: 'bicycle-outline',
};

export default function Gecmis() {
  const router = useRouter();
  const { user } = useAuth();
  const { data: activities, loading } = useActivities();

  const [filter, setFilter] = useState('Tümü');
  const [editing, setEditing] = useState(null);
  const [editSteps, setEditSteps] = useState('');
  const [editMinutes, setEditMinutes] = useState('');
  const [busy, setBusy] = useState(false);

  if (loading) {
    return <Yukleniyor />;
  }

  // Son 7 günün adım özeti
  const bugun = new Date();
  const son7Gun = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(bugun);
    d.setDate(bugun.getDate() - i);
    const tarihStr = yerelTarih(d);
    const gunAdim = activities
      .filter((a) => a.date === tarihStr)
      .reduce((s, a) => s + (a.steps || 0), 0);

    son7Gun.push({
      tarih: tarihStr,
      etiket: GUN_HARFLERI[d.getDay()],
      adim: gunAdim,
    });
  }

  const son7ToplamAdim = son7Gun.reduce((s, g) => s + g.adim, 0);
  const maxGunAdim = Math.max(1000, ...son7Gun.map((g) => g.adim));

  const filtrelenmis =
    filter === 'Tümü'
      ? activities
      : activities.filter((a) => a.type === filter);

  function duzenleAc(item) {
    setEditing(item);
    setEditSteps(String(item.steps || 0));
    setEditMinutes(String(Math.round((item.duration || 0) / 60)));
  }

  async function duzenleKaydet() {
    if (!editing || !user?.uid) return;

    const adim = parseInt(editSteps, 10) || 0;
    const dakika = parseInt(editMinutes, 10) || 0;
    const sure = dakika * 60;
    const mesafe = Number(adimMesafesi(adim).toFixed(2));
    const kalori = kaloriHesapla(editing.type, sure);
    const hiz = Number(hizHesapla(mesafe, sure).toFixed(2));

    setBusy(true);
    try {
      await aktiviteGuncelle(user.uid, editing.id, {
        steps: adim,
        duration: sure,
        distance: editing.distanceSource === 'gps' ? editing.distance : mesafe,
        calories: kalori,
        speed: hiz,
      });
      setEditing(null);
    } catch (error) {
      Alert.alert('Hata', 'Aktivite güncellenemedi.');
    } finally {
      setBusy(false);
    }
  }

  function silOnayla(item) {
    Alert.alert(
      'Aktiviteyi Sil',
      `${item.type} (${item.date}) kaydını silmek istiyor musunuz?`,
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            try {
              await aktiviteSil(user.uid, item.id);
            } catch (error) {
              Alert.alert('Hata', 'Aktivite silinemedi.');
            }
          },
        },
      ]
    );
  }

  return (
    <Sayfa>
      <View style={styles.ustSatir}>
        <Baslik style={styles.baslik}>Aktivite günlüğüm</Baslik>
        <Pressable
          onPress={() => router.push('/istatistik')}
          style={styles.istatistikBtn}
        >
          <Ionicons name="pie-chart-outline" size={18} color={COLORS.secondary} />
          <Yazi bold style={{ fontSize: 12, color: COLORS.secondary }}>
            İstatistikler
          </Yazi>
        </Pressable>
      </View>

      {/* Son 7 Gün Grafik Kartı */}
      <Kart>
        <Yazi style={{ fontSize: 12, color: COLORS.muted }}>Son 7 gün</Yazi>
        <Yazi bold style={{ fontSize: 22, color: COLORS.text }}>
          {sayiFormatla(son7ToplamAdim)} adım
        </Yazi>

        <View style={styles.grafikAlani}>
          {son7Gun.map((gun, idx) => {
            const yukseklik = Math.max(8, Math.round((gun.adim / maxGunAdim) * 90));
            const renk = idx === 6 ? COLORS.accent : COLORS.mediumBlue;

            return (
              <View key={gun.tarih} style={styles.sutunKapsayici}>
                <Svg width={22} height={95}>
                  <Rect
                    x={2}
                    y={95 - yukseklik}
                    width={18}
                    height={yukseklik}
                    rx={6}
                    fill={renk}
                  />
                </Svg>
                <Yazi style={{ fontSize: 12, color: COLORS.muted }}>
                  {gun.etiket}
                </Yazi>
              </View>
            );
          })}
        </View>
      </Kart>

      {/* Filtre Butonları */}
      <View style={styles.filtreSatiri}>
        {FILTRELER.map((item) => {
          const aktif = filter === item;
          return (
            <Pressable
              key={item}
              onPress={() => setFilter(item)}
              style={[styles.filtreChip, aktif && styles.filtreChipAktif]}
            >
              <Yazi
                bold={aktif}
                style={{
                  fontSize: 13,
                  color: aktif ? COLORS.white : COLORS.text,
                }}
              >
                {item}
              </Yazi>
            </Pressable>
          );
        })}
      </View>

      {/* Aktivite Listesi */}
      {filtrelenmis.length === 0 ? (
        <Kart style={{ alignItems: 'center', paddingVertical: 28 }}>
          <Ionicons name="calendar-clear-outline" size={36} color={COLORS.muted} />
          <Yazi style={{ color: COLORS.muted, textAlign: 'center' }}>
            Henüz kayıtlı aktivite bulunmuyor.
          </Yazi>
        </Kart>
      ) : (
        filtrelenmis.map((item) => {
          const dk = Math.round((item.duration || 0) / 60);
          const mesafe = Number(item.distance || 0).toFixed(2).replace('.', ',');

          return (
            <Kart key={item.id} style={styles.aktiviteKarti}>
              <View style={styles.aktiviteSol}>
                <View style={styles.ikonKutusu}>
                  <Ionicons
                    name={TUR_IKONU[item.type] || 'pulse-outline'}
                    size={22}
                    color={COLORS.secondary}
                  />
                </View>

                <View style={{ flex: 1 }}>
                  <Yazi bold style={{ fontSize: 16 }}>
                    {item.type}
                  </Yazi>
                  <Yazi style={{ fontSize: 13, color: COLORS.muted }}>
                    {dk} dk • {mesafe} km • {sayiFormatla(item.steps || 0)} adım
                  </Yazi>
                  <Yazi style={{ fontSize: 11, color: COLORS.muted }}>
                    {item.date}
                  </Yazi>
                </View>
              </View>

              <View style={styles.aksiyonlar}>
                <Pressable
                  onPress={() => duzenleAc(item)}
                  style={styles.aksiyonBtn}
                  accessibilityLabel="Aktiviteyi düzenle"
                >
                  <Ionicons name="create-outline" size={18} color={COLORS.secondary} />
                </Pressable>
                <Pressable
                  onPress={() => silOnayla(item)}
                  style={[styles.aksiyonBtn, { backgroundColor: COLORS.rose }]}
                  accessibilityLabel="Aktiviteyi sil"
                >
                  <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
                </Pressable>
              </View>
            </Kart>
          );
        })
      )}

      {/* Düzenleme Modalı */}
      <Modal
        visible={!!editing}
        transparent
        animationType="fade"
        onRequestClose={() => setEditing(null)}
      >
        <View style={styles.modalArkaplan}>
          <Kart style={styles.modalKart}>
            <Yazi bold style={{ fontSize: 18, color: COLORS.primary }}>
              Aktiviteyi Düzenle ({editing?.type})
            </Yazi>

            <Alan
              etiket="Adım Sayısı"
              keyboardType="numeric"
              value={editSteps}
              onChangeText={setEditSteps}
            />

            <Alan
              etiket="Süre (Dakika)"
              keyboardType="numeric"
              value={editMinutes}
              onChangeText={setEditMinutes}
            />

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Buton
                baslik="Vazgeç"
                renk={COLORS.lavender}
                metinRengi={COLORS.text}
                onPress={() => setEditing(null)}
                style={{ flex: 1 }}
              />
              <Buton
                baslik={busy ? 'Kaydediliyor...' : 'Kaydet'}
                disabled={busy}
                onPress={duzenleKaydet}
                style={{ flex: 1 }}
              />
            </View>
          </Kart>
        </View>
      </Modal>
    </Sayfa>
  );
}

const styles = StyleSheet.create({
  ustSatir: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  baslik: {
    fontSize: 32,
    lineHeight: 38,
  },
  istatistikBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.blue,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  grafikAlani: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 10,
    paddingHorizontal: 6,
  },
  sutunKapsayici: {
    alignItems: 'center',
    gap: 4,
  },
  filtreSatiri: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  filtreChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filtreChipAktif: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  aktiviteKarti: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
  },
  aktiviteSol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  ikonKutusu: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.blue,
    justifyContent: 'center',
    alignItems: 'center',
  },
  aksiyonlar: {
    flexDirection: 'row',
    gap: 8,
  },
  aksiyonBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.lavender,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalArkaplan: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: 20,
  },
  modalKart: {
    gap: 12,
  },
});
