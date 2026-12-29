import { useEffect, useRef } from 'react';
import { Platform, StyleSheet } from 'react-native';
import { Kart, Yazi } from './UI';
import { COLORS } from '../constants/theme';

export default function RotaHaritasi({ route = [] }) {
  const map = useRef(null);

  useEffect(() => {
    if (Platform.OS !== 'web' && route.length > 1) {
      map.current?.fitToCoordinates(route, {
        edgePadding: {
          top: 35,
          bottom: 35,
          left: 35,
          right: 35,
        },
        animated: false,
      });
    }
  }, [route]);

  if (!route.length) {
    return (
      <Kart style={{ backgroundColor: COLORS.blue }}>
        <Yazi bold>GPS rotası</Yazi>
        <Yazi style={{ color: COLORS.muted }}>
          Henüz geçerli konum verisi alınmadı. Açık alanda tekrar deneyiniz.
        </Yazi>
      </Kart>
    );
  }

  if (Platform.OS === 'web') {
    return (
      <Kart style={{ backgroundColor: COLORS.blue }}>
        <Yazi bold>GPS rotası</Yazi>
        <Yazi style={{ color: COLORS.muted }}>
          Harita görünümü mobil cihazda (Expo Go) desteklenmektedir. Kaydedilen nokta sayısı: {route.length}
        </Yazi>
      </Kart>
    );
  }

  const MapViewModule = require('react-native-maps');
  const MapView = MapViewModule.default;
  const { Marker, Polyline } = MapViewModule;

  const groups = {};
  route.forEach((point) => {
    const key = point.segment || 1;
    if (!groups[key]) groups[key] = [];
    groups[key].push(point);
  });

  return (
    <MapView
      ref={map}
      style={styles.map}
      initialRegion={{
        latitude: route[0].latitude,
        longitude: route[0].longitude,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      }}
    >
      {Object.entries(groups).map(([id, points]) => (
        <Polyline
          key={id}
          coordinates={points}
          strokeColor={COLORS.secondary}
          strokeWidth={5}
        />
      ))}

      <Marker
        coordinate={route[0]}
        title="Başlangıç"
        pinColor={COLORS.secondary}
      />

      {route.length > 1 && (
        <Marker
          coordinate={route[route.length - 1]}
          title="Son konum"
          pinColor={COLORS.accent}
        />
      )}
    </MapView>
  );
}

const styles = StyleSheet.create({
  map: {
    width: '100%',
    height: 250,
    borderRadius: 18,
  },
});
