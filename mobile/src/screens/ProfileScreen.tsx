import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, Easing, withSpring } from 'react-native-reanimated';
import { useState, useEffect } from 'react';
import { COLORS, SPACING, SHADOWS } from '../theme';
import { useLanguage } from '../context/LanguageContext';

const TIER_COLORS = {
  bronze: '#CD7F32',
  silver: '#708090',
  gold: '#D4AF37',
};

const MOCK_BOOKINGS = [
  { id: '1', service: 'AC Repair', date: 'Oct 12, 2026', amount: 1500, points: 15 },
  { id: '2', service: 'Deep Cleaning', date: 'Oct 05, 2026', amount: 3500, points: 35 },
  { id: '3', service: 'Plumbing', date: 'Sep 28, 2026', amount: 800, points: 8 },
];

export default function ProfileScreen() {
  const { t, lang } = useLanguage();
  const [tier, setTier] = useState<'bronze' | 'silver' | 'gold'>('silver');
  const [showUpgrade, setShowUpgrade] = useState(false);
  
  const progressWidth = useSharedValue(0);
  const badgeScale = useSharedValue(0);

  useEffect(() => {
    progressWidth.value = withTiming(75, { duration: 1500, easing: Easing.out(Easing.exp) });

    const timer = setTimeout(() => {
      setShowUpgrade(true);
      badgeScale.value = withSpring(1, { damping: 10, stiffness: 100 });
      setTier('gold');
      progressWidth.value = withTiming(100, { duration: 1000 });
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  const animatedProgressStyle = useAnimatedStyle(() => {
    return {
      width: `${progressWidth.value}%`,
    };
  });

  const animatedBadgeStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: badgeScale.value }],
    };
  });

  const renderBooking = ({ item }: any) => (
    <View style={styles.bookingCard}>
      <View style={styles.bookingIcon}>
        <Ionicons name="construct-outline" size={20} color={COLORS.primary} />
      </View>
      <View style={styles.bookingInfo}>
        <Text style={[styles.bookingService, lang === 'ur' && styles.urduText]}>{item.service}</Text>
        <Text style={styles.bookingDate}>{item.date}</Text>
      </View>
      <View style={styles.bookingRight}>
        <Text style={styles.bookingAmount}>Rs {item.amount}</Text>
        <Text style={styles.bookingPoints}>{item.points} pts</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, lang === 'ur' && styles.urduText]}>
          {lang === 'ur' ? 'میری پروفائل' : 'My Profile'}
        </Text>
        <TouchableOpacity style={styles.settingsBtn}>
          <Ionicons name="settings-outline" size={24} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      <View style={[styles.loyaltyCard, { backgroundColor: TIER_COLORS[tier] }]}>
        <View style={styles.loyaltyHeader}>
          <Text style={styles.tierName}>
            {tier === 'bronze' ? '🥉' : tier === 'silver' ? '🥈' : '🌟'} {tier.charAt(0).toUpperCase() + tier.slice(1)} Member
          </Text>
          <Text style={styles.loyaltyPoints}>750 / 2000 pts</Text>
        </View>

        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, animatedProgressStyle]} />
        </View>

        <Text style={styles.nextTierText}>Next: {tier === 'silver' ? 'Gold' : 'Platinum'} (1,250 more points)</Text>
        
        <View style={styles.benefitsRow}>
          <Text style={[styles.benefitsText, lang === 'ur' && styles.urduSubtitle]}>
            {lang === 'ur' ? '💰 ہر بکنگ پر 5٪ رعایت' : '💰 5% discount on every booking'}
          </Text>
        </View>
      </View>

      <Text style={[styles.sectionTitle, lang === 'ur' && styles.urduText]}>
        {lang === 'ur' ? 'حالیہ بکنگز' : 'Recent Bookings'}
      </Text>
      <FlatList
        data={MOCK_BOOKINGS}
        keyExtractor={item => item.id}
        renderItem={renderBooking}
        contentContainerStyle={{ paddingHorizontal: SPACING.lg, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      />

      {showUpgrade && (
        <View style={styles.celebrationOverlay}>
          <View style={styles.confettiContainer}>
            <Text style={styles.confetti}>🎉</Text>
            <Text style={[styles.confetti, { right: 40, top: 100 }]}>✨</Text>
            <Text style={[styles.confetti, { left: 40, top: 150 }]}>🎊</Text>
          </View>
          
          <Animated.View style={[styles.upgradeBadge, animatedBadgeStyle]}>
            <View style={styles.upgradeIconWrapper}>
              <Text style={styles.upgradeIcon}>🌟</Text>
            </View>
            <Text style={[styles.upgradeTitle, lang === 'ur' && styles.urduText]}>
              {lang === 'ur' ? 'مبارک!' : 'Mubarak!'}
            </Text>
            <Text style={[styles.upgradeSubtitle, lang === 'ur' && styles.urduSubtitle]}>
              {lang === 'ur' ? 'گولڈ ممبر بن گئے! 🎉' : 'Gold Member ban gaye! 🎉'}
            </Text>
            
            <TouchableOpacity style={styles.exploreBtn} onPress={() => setShowUpgrade(false)}>
              <Text style={[styles.exploreBtnText, lang === 'ur' && styles.urduText]}>
                {lang === 'ur' ? 'فائدے دیکھیں' : 'Explore Benefits'}
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: SPACING.lg, 
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.white,
    ...SHADOWS.sm,
    zIndex: 10
  },
  headerTitle: { fontSize: 24, fontWeight: '700', color: COLORS.text },
  settingsBtn: { width: 44, height: 44, borderRadius: 12, backgroundColor: COLORS.surface, alignItems: 'center', justifyContent: 'center' },
  urduText: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl' },
  urduSubtitle: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl', fontSize: 14, lineHeight: 24 },
  
  loyaltyCard: {
    margin: SPACING.lg,
    borderRadius: 24,
    padding: 24,
    ...SHADOWS.lg,
    marginBottom: 32,
  },
  loyaltyHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  tierName: { fontSize: 22, fontWeight: '800', color: COLORS.white },
  loyaltyPoints: { fontSize: 16, fontWeight: '700', color: COLORS.white },
  
  progressTrack: { height: 10, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 5, overflow: 'hidden', marginBottom: 12 },
  progressFill: { height: '100%', backgroundColor: COLORS.white, borderRadius: 5 },
  
  nextTierText: { color: 'rgba(255,255,255,0.9)', fontSize: 14, fontWeight: '600', marginBottom: 20 },
  benefitsRow: { backgroundColor: 'rgba(0,0,0,0.15)', padding: 14, borderRadius: 16 },
  benefitsText: { color: COLORS.white, fontWeight: '700', fontSize: 14 },

  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginHorizontal: SPACING.lg, marginBottom: 16 },
  
  bookingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 24,
    marginBottom: 12,
    ...SHADOWS.sm,
  },
  bookingIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  bookingInfo: { flex: 1 },
  bookingService: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  bookingDate: { fontSize: 13, color: COLORS.textMuted, marginTop: 4, fontWeight: '500' },
  bookingRight: { alignItems: 'flex-end' },
  bookingAmount: { fontSize: 16, fontWeight: '800', color: COLORS.text },
  bookingPoints: { fontSize: 13, color: COLORS.success, fontWeight: '700', marginTop: 4 },

  celebrationOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  confettiContainer: { ...StyleSheet.absoluteFillObject, alignItems: 'center' },
  confetti: { position: 'absolute', fontSize: 40, top: 50 },
  upgradeBadge: {
    backgroundColor: COLORS.white,
    padding: 32,
    borderRadius: 40,
    alignItems: 'center',
    width: '85%',
    ...SHADOWS.lg,
  },
  upgradeIconWrapper: { width: 120, height: 120, borderRadius: 60, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
  upgradeIcon: { fontSize: 60 },
  upgradeTitle: { fontSize: 32, fontWeight: '800', color: COLORS.text, marginBottom: 12 },
  upgradeSubtitle: { fontSize: 18, color: COLORS.textMuted, textAlign: 'center', marginBottom: 32, fontWeight: '500' },
  exploreBtn: { backgroundColor: COLORS.primary, paddingVertical: 18, paddingHorizontal: 40, borderRadius: 24, ...SHADOWS.md },
  exploreBtnText: { color: COLORS.white, fontSize: 18, fontWeight: '700' },
});
