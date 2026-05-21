import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Easing, SafeAreaView, Dimensions } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../context/LanguageContext';
import { COLORS, SPACING, SHADOWS } from '../theme';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { getDatabase, ref, onValue } from 'firebase/database';

import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming, 
  interpolateColor
} from 'react-native-reanimated';

import { Platform } from 'react-native';

const ETACard = ({ etaMinutes, distanceKm, status }: any) => {
  const { lang } = useLanguage();
  const isArrived = status === 'arrived';
  const progressValue = Math.min(100, Math.max(0, (etaMinutes ? (30 - etaMinutes) / 30 * 100 : 0)));
  
  const progressWidth = useSharedValue(0);

  useEffect(() => {
    progressWidth.value = withTiming(isArrived ? 100 : progressValue, { duration: 1000 });
  }, [progressValue, isArrived]);

  const animatedProgressStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value}%`,
  }));

  return (
    <View style={[styles.etaCard, isArrived && styles.etaCardArrived]}>
      <Text style={[styles.etaTitle, lang === 'ur' && styles.urduText]}>
        {isArrived 
          ? (lang === 'ur' ? 'پہنچ گیا! ✓' : 'Arrived! ✓') 
          : (lang === 'ur' ? 'ورکر راستے میں ہے' : 'Provider is on the way')}
      </Text>
      {!isArrived && (
        <View style={styles.etaStats}>
          <View style={styles.statItem}>
            <Ionicons name="time-outline" size={16} color={COLORS.primary} />
            <Text style={styles.etaStatText}>{etaMinutes || '--'} mins</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Ionicons name="location-outline" size={16} color={COLORS.primary} />
            <Text style={styles.etaStatText}>{distanceKm || '--'} km</Text>
          </View>
        </View>
      )}
      <View style={styles.progressBarContainer}>
        <Animated.View style={[styles.progressBarFill, animatedProgressStyle, isArrived && { backgroundColor: COLORS.success }]} />
      </View>
      <View style={styles.progressFooter}>
        <Text style={styles.etaProgressText}>
          {isArrived ? (lang === 'ur' ? '100% مکمل' : '100% complete') : (lang === 'ur' ? `${Math.round(progressValue)}% مکمل` : `${Math.round(progressValue)}% complete`)}
        </Text>
      </View>
    </View>
  );
};

export default function TrackingScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { booking_id, workerName = 'Muhammad Ali' } = route.params || { booking_id: 'TEST_ID' };
  const { t, lang } = useLanguage();
  
  const [trackingData, setTrackingData] = useState<any>(null);
  const mapRef = useRef<MapView>(null);
  
  const customerLocation = { latitude: 33.6844, longitude: 73.0479 };

  useEffect(() => {
    try {
      const db = getDatabase();
      const trackingRef = ref(db, `/tracking/${booking_id}`);

      const unsubscribe = onValue(trackingRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
          setTrackingData(data);
          if (mapRef.current && data.current_lat && data.current_lng) {
            mapRef.current.animateCamera({
              center: { latitude: data.current_lat, longitude: data.current_lng },
              zoom: 14,
            }, { duration: 800 });
          }
        }
      });

      return () => unsubscribe();
    } catch (e) {
      const timer = setInterval(() => {
        setTrackingData({
          status: 'en_route',
          current_lat: 33.6844 - 0.01,
          current_lng: 73.0479 - 0.01,
          eta_minutes: 18,
          distance_remaining_km: 2.4,
          path_history: [
            { latitude: 33.67, longitude: 73.03 },
            { latitude: 33.675, longitude: 73.035 }
          ]
        });
      }, 5000);
      return () => clearInterval(timer);
    }
  }, [booking_id]);

  const pathHistory = trackingData?.path_history?.map((p: any) => ({
    latitude: p.lat || p.latitude,
    longitude: p.lng || p.longitude
  })) || [];

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.navigate('Home')}>
        <Ionicons name={lang === 'ur' ? 'arrow-forward' : 'arrow-back'} size={24} color={COLORS.text} />
      </TouchableOpacity>

      <MapView 
        ref={mapRef} 
        style={styles.map}
        initialRegion={{
          latitude: customerLocation.latitude,
          longitude: customerLocation.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
        customMapStyle={MapStyle}
      >
        {trackingData?.current_lat && (
          <Marker
            coordinate={{
              latitude: trackingData.current_lat,
              longitude: trackingData.current_lng
            }}
          >
            <View style={styles.workerMarker}>
              <View style={styles.markerInner}>
                <Ionicons name="car" size={20} color={COLORS.white} />
              </View>
              <View style={styles.markerArrow} />
            </View>
          </Marker>
        )}
        
        <Marker coordinate={customerLocation}>
          <View style={styles.customerMarker}>
            <View style={[styles.markerInner, { backgroundColor: COLORS.text }]}>
              <Ionicons name="home" size={18} color={COLORS.white} />
            </View>
            <View style={[styles.markerArrow, { borderTopColor: COLORS.text }]} />
          </View>
        </Marker>

        {pathHistory.length > 0 && (
          <Polyline
            coordinates={pathHistory}
            strokeColor={COLORS.primary}
            strokeWidth={4}
            lineDashPattern={[8, 4]}
          />
        )}
      </MapView>

      <View style={styles.etaContainer}>
        <ETACard
          etaMinutes={trackingData?.eta_minutes}
          distanceKm={trackingData?.distance_remaining_km}
          status={trackingData?.status}
        />
      </View>

      <View style={styles.bottomSheet}>
        <View style={styles.sheetHandle} />
        <View style={styles.providerRow}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>{workerName.substring(0, 1)}</Text>
          </View>
          <View style={styles.providerInfo}>
            <Text style={[styles.providerName, lang === 'ur' && styles.urduSubtitle]}>{workerName}</Text>
            <View style={styles.ratingRow}>
              <Ionicons name="star" size={14} color={COLORS.warning} />
              <Text style={styles.ratingText}>4.8 • (120 reviews)</Text>
            </View>
          </View>
          <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('Chat', { booking_id })}>
              <Ionicons name="chatbubble-ellipses-outline" size={24} color={COLORS.primary} />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, { backgroundColor: COLORS.successLight }]}>
              <Ionicons name="call-outline" size={24} color={COLORS.success} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}

const MapStyle = [
  { "featureType": "poi", "stylers": [{ "visibility": "off" }] },
  { "featureType": "transit", "stylers": [{ "visibility": "off" }] }
];

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  map: { width: '100%', height: '100%' },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    ...SHADOWS.md
  },
  etaContainer: {
    position: 'absolute',
    top: 110,
    left: 20,
    right: 20,
    zIndex: 10,
  },
  etaCard: {
    backgroundColor: COLORS.white,
    padding: 20,
    borderRadius: 24,
    ...SHADOWS.lg,
    borderWidth: 1.5,
    borderColor: COLORS.border
  },
  etaCardArrived: {
    backgroundColor: COLORS.successLight,
    borderColor: COLORS.success,
  },
  etaTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text, marginBottom: 12 },
  urduText: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl', textAlign: 'right', fontSize: 14, lineHeight: 28 },
  urduSubtitle: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl', fontSize: 14 },
  etaStats: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statDivider: { width: 1.5, height: 16, backgroundColor: COLORS.border, marginHorizontal: 12, opacity: 0.5 },
  etaStatText: { fontSize: 14, color: COLORS.text, fontWeight: '700' },
  progressBarContainer: { height: 10, backgroundColor: COLORS.surface, borderRadius: 5, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: COLORS.primary },
  progressFooter: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 8 },
  etaProgressText: { fontSize: 12, color: COLORS.textMuted, fontWeight: '700' },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    padding: 24,
    ...SHADOWS.lg,
    paddingBottom: Platform.OS === 'ios' ? 44 : 24,
  },
  sheetHandle: { width: 40, height: 5, backgroundColor: COLORS.border, borderRadius: 3, alignSelf: 'center', marginBottom: 20 },
  providerRow: { flexDirection: 'row', alignItems: 'center' },
  avatarCircle: { width: 60, height: 60, borderRadius: 30, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  avatarText: { color: COLORS.white, fontSize: 26, fontWeight: '800' },
  providerInfo: { flex: 1 },
  providerName: { fontSize: 18, fontWeight: '800', color: COLORS.text, marginBottom: 4 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { fontSize: 13, fontWeight: '600', color: COLORS.textMuted },
  actionsRow: { flexDirection: 'row', gap: 12 },
  actionBtn: { width: 52, height: 52, borderRadius: 16, backgroundColor: COLORS.surface, alignItems: 'center', justifyContent: 'center' },
  workerMarker: { alignItems: 'center' },
  customerMarker: { alignItems: 'center' },
  markerInner: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: COLORS.white, ...SHADOWS.md },
  markerArrow: { width: 0, height: 0, borderLeftWidth: 8, borderRightWidth: 8, borderTopWidth: 10, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: COLORS.primary, marginTop: -2 },
});
