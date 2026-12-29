# FitTrack – Fiziksel Aktivite Takip Uygulaması

**Ders:** Mobil Programlama  
**Öğrenci:** Serkan Yaylacı (2410238523)  
**Dil & Framework:** JavaScript, React Native – Expo (Expo Router)  
**Veritabanı & Kimlik Doğrulama:** Firebase Authentication, Cloud Firestore  
**Tipografi:** Marck Script (Başlıklar), Andika (Genel Metinler)

---

## 📁 Proje Klasör Yapısı

```text
fittrack/
├── app/
│   ├── _layout.js            # Font yükleme (Marck Script, Andika), AuthProvider ve Stack
│   ├── index.js              # Oturum durumuna göre /dashboard veya /giris yönlendirmesi
│   ├── (auth)/
│   │   ├── _layout.js        # Giriş yapmamış kullanıcılar için Stack
│   │   ├── giris.js          # E-posta/Şifre ile giriş ve şifre sıfırlama
│   │   └── kayit.js          # Yeni hesap oluşturma ve Firestore profil kaydı
│   └── (main)/
│       ├── _layout.js        # 5 sekmeli alt navigasyon (Tabs) + gizli ekranlar (href: null)
│       ├── dashboard.js      # Günlük adım hedefi halkası, mesafe, kalori, süre, rozet özeti
│       ├── aktivite.js       # Canlı GPS, Pedometer, kronometre ve manuel aktivite girişi
│       ├── gecmis.js         # Son 7 gün adım grafiği, filtreleme, düzenleme ve silme
│       ├── istatistik.js     # Günlük / Haftalık / Aylık donut grafik ve toplam mesafe
│       ├── sensorler.js      # Canlı Accelerometer, Gyroscope ve Pedometer paneli
│       ├── rozetler.js       # 6 başarı rozeti ve kazanım durumu
│       └── profil.js         # Günlük hedef, günlük hatırlatıcı bildirimleri ve çıkış
├── components/
│   ├── UI.js                 # Yazi, Baslik, Buton, Alan, Kart, Sayfa, Yukleniyor
│   ├── HedefGostergesi.js    # SVG tabanlı dairesel günlük hedef göstergesi
│   └── RotaHaritasi.js       # Segment bazlı Polyline ve Marker destekli harita
├── config/
│   └── firebase.js           # Firebase App, AsyncStorage kalıcılıklı Auth ve Firestore
├── constants/
│   ├── theme.js              # Pastel renk paleti (COLORS) ve font tanımları (FONTS)
│   └── badges.js             # Rozet kuralları ve kazanilabilirRozetler hesaplayıcısı
├── context/
│   └── AuthContext.js        # onAuthStateChanged dinleyicisi ve useAuth hook'u
├── hooks/
│   ├── useFitTrack.js        # Firestore gerçek zamanlı dinleyicileri (useActivities, useProfile, useBadges)
│   └── useWorkout.js         # GPS, Haversine, hız/doğruluk filtresi, Pedometer ve kronometre
├── services/
│   ├── firestoreService.js   # CRUD işlemleri ve Transaction tabanlı rozetKaydet
│   └── notificationService.js# Yerel bildirim izinleri, günlük hatırlatıcı ve anlık bildirimler
├── utils/
│   └── calculations.js       # yerelTarih, sureFormatla, haversine, kaloriHesapla, toplamHesapla
├── firestore.rules           # Kullanıcı izolasyonu sağlayan Firestore güvenlik kuralları
├── app.json                  # Expo Router, konum, sensör ve bildirim izinleri
└── package.json              # Expo giriş noktası (expo-router/entry)
```

---

## 🔥 Firebase Kurulumu (Çalıştırmadan Önce)

1. [Firebase Console](https://console.firebase.google.com/) üzerinden **FitTrack** adlı bir proje oluşturun.
2. **Authentication → Sign-in method** altından **Email/Password** sağlayıcısını etkinleştirin.
3. **Firestore Database** oluşturun (Production mode) ve proje kökündeki `firestore.rules` içeriğini **Firestore Database → Rules** sekmesine yapıştırıp **Publish** edin.
4. Firebase projenize bir **Web uygulaması** (`FitTrack Mobile`) ekleyin ve size verilen `firebaseConfig` değerlerini `config/firebase.js` dosyasındaki ilgili alanlara yapıştırın.

---

## 🚀 Çalıştırma

```bash
cd "c:\Mobil Programlama\fittrack"
npx expo start --clear
```

Expo Go uygulaması ile QR kodu taratarak fiziksel cihazda test edebilirsiniz.
