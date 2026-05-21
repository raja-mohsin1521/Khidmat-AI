import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, Text, View, FlatList, TouchableOpacity, 
  SafeAreaView, RefreshControl, Platform
} from 'react-native';
import { useLanguage } from '../context/LanguageContext';
import { NoProvidersState } from './EdgeCaseScreens';
import { SkeletonLoader } from '../components/SkeletonLoader';
import { COLORS, SPACING, SHADOWS } from '../theme';
import { Ionicons } from '@expo/vector-icons';

const MOCK_PROVIDERS = [
  { id: '1', name: 'Ahmed Services', rating: '4.8', distance: '1.2 km', price: 'Rs. 1500', composite: 0.95 },
  { id: '2', name: 'Zubair Pro', rating: '4.5', distance: '2.5 km', price: 'Rs. 800', composite: 0.88 },
  { id: '3', name: 'Quick Fix Team', rating: '4.2', distance: '3.1 km', price: 'Rs. 1200', composite: 0.82 },
];

import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming, 
  withDelay,
  FadeInUp
} from 'react-native-reanimated';

const ProviderCard = ({ item, index, onSelect, t, lang }: any) => {
  return (
    <Animated.View 
      entering={FadeInUp.delay(index * 100).duration(500)}
    >
      <TouchableOpacity 
        style={styles.card}
        onPress={() => onSelect(item)}
        activeOpacity={0.9}
      >
        {index === 0 && (
          <View style={styles.recommendedBadge}>
            <Ionicons name="shield-checkmark" size={14} color={COLORS.white} />
            <Text style={[styles.recommendedText, lang === 'ur' && styles.urduSubtitle]}>
              {lang === 'ur' ? 'بہترین انتخاب' : 'Khidmat Recommended'}
            </Text>
          </View>
        )}

        <View style={styles.cardTop}>
          <View style={styles.providerInfo}>
            <Text style={[styles.name, lang === 'ur' && styles.urduText]}>{item.name}</Text>
            <View style={styles.scoreContainer}>
              <View style={styles.scoreBar}>
                <View style={[styles.scoreProgress, { width: `${(item.composite || item.composite_score || 0.8) * 100}%` }]} />
              </View>
              <Text style={[styles.scoreText, lang === 'ur' && styles.urduSubtitle]}>
                {Math.round((item.composite || item.composite_score || 0.8) * 100)}% {lang === 'ur' ? 'میچ' : 'Match'}
              </Text>
            </View>
          </View>
          <View style={styles.ratingBadge}>
            <Ionicons name="star" size={14} color={COLORS.warning} />
            <Text style={styles.ratingText}>{item.rating}</Text>
          </View>
        </View>

        <View style={styles.cardDivider} />

        <View style={styles.cardBottom}>
          <View style={styles.metaInfo}>
            <View style={styles.metaItem}>
              <Ionicons name="location-outline" size={16} color={COLORS.textMuted} />
              <Text style={styles.metaText}>{item.distance || `${item.distance_km} km`}</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={16} color={COLORS.primary} />
              <Text style={[styles.metaText, { color: COLORS.primary }]}>
                {lang === 'ur' ? 'ابھی دستیاب ہے' : 'Available Now'}
              </Text>
            </View>
          </View>
          <View style={styles.priceContainer}>
             <Text style={[styles.priceLabel, lang === 'ur' && styles.urduSubtitle]}>
               {lang === 'ur' ? 'شروع سے:' : 'Starting From'}
             </Text>
             <Text style={styles.priceText}>{item.price || `Rs. ${item.hourly_rate_pkr}`}</Text>
          </View>
        </View>

        {item.why_chosen && (
          <View style={styles.whyChosen}>
            <Ionicons name="sparkles" size={14} color={COLORS.primary} />
            <Text style={[styles.whyText, lang === 'ur' && styles.urduSubtitle]} numberOfLines={1}>{item.why_chosen}</Text>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

const ProvidersScreen = ({ navigation, route }: any) => {
  const { t, lang } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [providers, setProviders] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [showEmpty, setShowEmpty] = useState(false);

  const fetchProviders = () => {
    const passedProviders = route.params?.providers;
    
    if (passedProviders && passedProviders.length > 0) {
      setProviders(passedProviders);
      setLoading(false);
      setShowEmpty(false);
      return;
    }

    setLoading(true);
    setShowEmpty(false);
    
    const query = route.params?.query || '';
    if (query.includes('G-13') || query.includes('G13')) {
      setShowEmpty(true);
      setTimeout(() => {
        setShowEmpty(false);
        setProviders(MOCK_PROVIDERS);
        setLoading(false);
      }, 2500);
    } else {
      setTimeout(() => {
        setProviders(MOCK_PROVIDERS);
        setLoading(false);
      }, 1500);
    }
  };

  useEffect(() => {
    fetchProviders();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchProviders();
    setTimeout(() => setRefreshing(false), 2000);
  };

  if (showEmpty) return <NoProvidersState onRetry={fetchProviders} />;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name={lang === 'ur' ? 'arrow-forward' : 'arrow-back'} size={24} color={COLORS.text} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={[styles.headerTitle, lang === 'ur' && styles.urduText]}>
            {lang === 'ur' ? 'بہترین ماہرین' : t('providers.title') || 'Best Matches'}
          </Text>
          <Text style={[styles.headerSubtitle, lang === 'ur' && styles.urduSubtitle]} numberOfLines={1}>
            {route.params?.serviceType?.replace('_', ' ') || 'Service Request'}
          </Text>
        </View>
      </View>

      {loading ? (
        <View style={{ paddingHorizontal: SPACING.lg, paddingTop: 20 }}>
          {[1, 2, 3].map(i => <SkeletonLoader key={i} height={180} style={{ marginBottom: 20, borderRadius: 28 }} />)}
        </View>
      ) : (
        <FlatList
          data={providers}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: SPACING.lg, paddingBottom: 100 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} tintColor={COLORS.primary} />
          }
          renderItem={({ item, index }) => (
            <ProviderCard 
              item={item} 
              index={index} 
              t={t} 
              lang={lang}
              onSelect={(p: any) => navigation.navigate('Booking', { provider: p })} 
            />
          )}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.surface },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: SPACING.lg, 
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
  },
  backButton: { 
    width: 44, 
    height: 44, 
    borderRadius: 14, 
    backgroundColor: COLORS.surface, 
    alignItems: 'center', 
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  headerTitle: { fontSize: 22, fontWeight: '700', color: COLORS.text, letterSpacing: -0.5 },
  urduText: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl', textAlign: 'right' },
  headerSubtitle: { fontSize: 13, fontWeight: '700', color: COLORS.primary, textTransform: 'uppercase', letterSpacing: 1 },
  urduSubtitle: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl', fontSize: 11 },
  card: { 
    backgroundColor: COLORS.white, 
    borderRadius: 28, 
    padding: 24, 
    paddingTop: 32,
    marginBottom: 20, 
    ...SHADOWS.md,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.02)',
    position: 'relative',
    overflow: 'hidden',
  },
  recommendedBadge: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.primary,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  recommendedText: { color: COLORS.white, fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  providerInfo: { flex: 1 },
  name: { fontSize: 20, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  scoreContainer: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  scoreBar: { width: 80, height: 6, backgroundColor: COLORS.surface, borderRadius: 3, overflow: 'hidden' },
  scoreProgress: { height: '100%', backgroundColor: COLORS.primary, borderRadius: 3 },
  scoreText: { fontSize: 11, fontWeight: '700', color: COLORS.primary, textTransform: 'uppercase' },
  ratingBadge: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 4, 
    backgroundColor: '#fffbeb', 
    paddingHorizontal: 10, 
    paddingVertical: 6, 
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#fef3c7',
  },
  ratingText: { fontSize: 14, fontWeight: '700', color: '#b45309' },
  cardDivider: { height: 1, backgroundColor: COLORS.border, opacity: 0.5, marginBottom: 20 },
  cardBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  metaInfo: { gap: 8 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { fontSize: 13, color: COLORS.textMuted, fontWeight: '600' },
  priceContainer: { alignItems: 'flex-end' },
  priceLabel: { fontSize: 10, fontWeight: '700', color: COLORS.textMuted, letterSpacing: 1, marginBottom: 2 },
  priceText: { fontSize: 18, fontWeight: '700', color: COLORS.primary },
  whyChosen: { 
    marginTop: 20, 
    padding: 12, 
    backgroundColor: COLORS.primaryLight, 
    borderRadius: 14, 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 8,
    opacity: 0.9,
  },
  whyText: { fontSize: 12, color: COLORS.primary, fontWeight: '600', flex: 1, fontStyle: 'italic' }
});

export default ProvidersScreen;
