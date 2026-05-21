import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, Text, View, TouchableOpacity, SafeAreaView, 
  ScrollView, Alert, Platform
} from 'react-native';
import { useLanguage } from '../context/LanguageContext';
import { BookingConflictState } from './EdgeCaseScreens';
import { COLORS, SPACING, SHADOWS } from '../theme';
import { Ionicons } from '@expo/vector-icons';

const SLOTS = ['09:00 AM', '11:30 AM', '02:00 PM', '04:30 PM', '07:00 PM'];

import { ActivityIndicator } from 'react-native';

const BookingScreen = ({ navigation, route }: any) => {
  const { t, lang } = useLanguage();
  const provider = route.params?.provider || { name: 'Ahmed Services', price: 'Rs. 1500' };
  const [selectedSlot, setSelectedSlot] = useState('11:30 AM');
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes
  const [showConflict, setShowConflict] = useState(false);
  const [isBooking, setIsBooking] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleConfirm = () => {
    if (selectedSlot === '09:00 AM') {
      setShowConflict(true);
    } else {
      setIsBooking(true);
      // Simulate booking delay and then navigate to tracking
      setTimeout(() => {
        setIsBooking(false);
        navigation.navigate('Tracking', { provider, slot: selectedSlot });
      }, 1500);
    }
  };

  if (showConflict) {
    return (
      <BookingConflictState 
        nextSlot="12:15 PM" 
        onAccept={() => { setShowConflict(false); setSelectedSlot('12:15 PM'); }} 
      />
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="close-outline" size={26} color={COLORS.text} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={[styles.headerTitle, lang === 'ur' && styles.urduText]}>
            {lang === 'ur' ? 'بکنگ کی تصدیق' : t('confirmBooking') || 'Review Booking'}
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.timerCard}>
          <Ionicons name="time-outline" size={18} color={COLORS.danger} />
          <Text style={[styles.timerText, lang === 'ur' && styles.urduSubtitle]}>
            {lang === 'ur' ? 'یہ کوٹ ختم ہونے میں وقت: ' : 'This quote expires in '}
            <Text style={{ fontWeight: '800', color: COLORS.danger }}>{formatTime(timeLeft)}</Text>
          </Text>
        </View>

        <View style={styles.ticket}>
          <View style={styles.ticketTop}>
            <View style={styles.providerRow}>
              <View style={styles.providerIcon}>
                <Ionicons name="person-outline" size={20} color={COLORS.primary} />
              </View>
              <View>
                <Text style={[styles.providerLabel, lang === 'ur' && styles.urduLabel]}>
                  {lang === 'ur' ? 'پیشہ ور ماہر' : 'PROVIDER'}
                </Text>
                <Text style={[styles.providerName, lang === 'ur' && styles.urduText]}>{provider.name}</Text>
              </View>
            </View>
            <View style={styles.serviceBadge}>
              <Text style={styles.serviceText}>{(provider.service_type || 'Service').replace('_', ' ')}</Text>
            </View>
          </View>

          <View style={styles.ticketDivider}>
             <View style={styles.notchLeft} />
             <View style={styles.dashLine} />
             <View style={styles.notchRight} />
          </View>

          <View style={styles.ticketBottom}>
            <View style={styles.priceRow}>
               <Text style={[styles.totalLabel, lang === 'ur' && styles.urduLabel]}>
                 {lang === 'ur' ? 'کل رقم' : 'TOTAL AMOUNT'}
               </Text>
               <Text style={styles.priceValue}>{provider.price || `Rs. ${provider.hourly_rate_pkr}`}</Text>
            </View>
            <View style={styles.guarantee}>
               <Ionicons name="shield-checkmark" size={16} color={COLORS.success} />
               <Text style={[styles.guaranteeText, lang === 'ur' && styles.urduSubtitle]}>
                 {lang === 'ur' ? 'قیمت کی ضمانت Khidmat Ai سے ہے' : 'Price Protected by Khidmat Ai'}
               </Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, lang === 'ur' && styles.urduText]}>
            {lang === 'ur' ? 'وقت کا انتخاب کریں' : t('selectSlot') || 'Select Time Slot'}
          </Text>
          <View style={styles.slotsContainer}>
            {SLOTS.map((slot) => (
              <TouchableOpacity 
                key={slot}
                style={[styles.slot, selectedSlot === slot && styles.selectedSlot]}
                onPress={() => setSelectedSlot(slot)}
                activeOpacity={0.7}
              >
                <Text style={[styles.slotText, selectedSlot === slot && styles.selectedSlotText]}>{slot}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TouchableOpacity 
          style={[styles.confirmButton, isBooking && { opacity: 0.7 }]}
          onPress={handleConfirm}
          disabled={isBooking}
        >
          {isBooking ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <>
              <Text style={[styles.confirmButtonText, lang === 'ur' && styles.urduText]}>
                {lang === 'ur' ? 'بکنگ مکمل کریں' : t('confirmBooking') || 'CONFIRM BOOKING'}
              </Text>
              <Ionicons name="arrow-forward-circle" size={24} color={COLORS.white} />
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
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
    borderBottomWidth: 1.5,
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
  headerContent: { flex: 1 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: COLORS.text, letterSpacing: -0.5 },
  urduText: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl', textAlign: 'right' },
  urduSubtitle: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl', fontSize: 13, lineHeight: 24 },
  urduLabel: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl', fontSize: 11, letterSpacing: 0 },
  scrollContent: { padding: SPACING.lg },
  timerCard: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    gap: 10, 
    backgroundColor: COLORS.dangerLight, 
    padding: 14, 
    borderRadius: 20, 
    marginBottom: 32,
    borderWidth: 1.5,
    borderColor: 'rgba(239, 68, 68, 0.1)'
  },
  timerText: { fontSize: 14, color: COLORS.danger, fontWeight: '700' },
  ticket: { 
    backgroundColor: COLORS.white, 
    borderRadius: 36, 
    ...SHADOWS.lg,
    overflow: 'hidden',
    marginBottom: 32,
    borderWidth: 1.5,
    borderColor: 'rgba(0,0,0,0.02)'
  },
  ticketTop: { padding: 32, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  providerRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  providerIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center' },
  providerLabel: { fontSize: 10, fontWeight: '800', color: COLORS.textMuted, letterSpacing: 1.5, marginBottom: 4 },
  providerName: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  serviceBadge: { backgroundColor: COLORS.surface, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12 },
  serviceText: { fontSize: 11, fontWeight: '800', color: COLORS.primary, textTransform: 'uppercase', letterSpacing: 0.5 },
  ticketDivider: { height: 32, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  notchLeft: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.surface, marginLeft: -16 },
  notchRight: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.surface, marginRight: -16 },
  dashLine: { flex: 1, height: 2, borderStyle: 'dashed', borderWidth: 1, borderColor: COLORS.border, marginHorizontal: 12 },
  ticketBottom: { padding: 32, backgroundColor: COLORS.white },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 20 },
  totalLabel: { fontSize: 12, fontWeight: '800', color: COLORS.textMuted, letterSpacing: 1.5 },
  priceValue: { fontSize: 36, fontWeight: '800', color: COLORS.text, letterSpacing: -1 },
  guarantee: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: COLORS.successLight, padding: 10, borderRadius: 12 },
  guaranteeText: { fontSize: 12, color: COLORS.success, fontWeight: '800' },
  section: { marginBottom: 32 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text, marginBottom: 20, textTransform: 'uppercase', letterSpacing: 1.5 },
  slotsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  slot: { 
    paddingVertical: 16, 
    paddingHorizontal: 24, 
    borderRadius: 20, 
    backgroundColor: COLORS.white, 
    borderWidth: 2, 
    borderColor: COLORS.border 
  },
  selectedSlot: { backgroundColor: COLORS.primary, borderColor: COLORS.primary, ...SHADOWS.md },
  slotText: { color: COLORS.text, fontWeight: '700', fontSize: 14 },
  selectedSlotText: { color: COLORS.white },
  confirmButton: { 
    backgroundColor: COLORS.primary, 
    paddingVertical: 20, 
    borderRadius: 24, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    gap: 12,
    ...SHADOWS.lg,
    marginBottom: 48
  },
  confirmButtonText: { color: COLORS.white, fontSize: 18, fontWeight: '800', letterSpacing: 0.5 }
});


export default BookingScreen;
