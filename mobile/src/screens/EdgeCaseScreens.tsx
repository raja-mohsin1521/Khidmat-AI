import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { useLanguage } from '../context/LanguageContext';
import { COLORS, SPACING, SHADOWS } from '../theme';
import { Ionicons } from '@expo/vector-icons';

export const NoProvidersState: React.FC<{ onRetry: () => void }> = ({ onRetry }) => {
  const { t, lang } = useLanguage();
  return (
    <View style={styles.container}>
      <View style={styles.iconCircle}>
        <Ionicons name="search-outline" size={64} color={COLORS.textMuted} />
      </View>
      <Text style={[styles.title, lang === 'ur' && styles.urduText]}>
        {lang === 'ur' ? 'ایکسپرٹس نہیں ملے' : 'No Providers Found'}
      </Text>
      <Text style={[styles.subtitle, lang === 'ur' && styles.urduSubtitle]}>
        {lang === 'ur' ? 'ہم تھوڑی دیر میں نئے ایکسپرٹس کو نوٹیفائی کر رہے ہیں...' : 'We are notifying new experts in your area...'}
      </Text>
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="small" color={COLORS.primary} />
        <Text style={[styles.loaderText, lang === 'ur' && styles.urduSubtitle]}>
          {lang === 'ur' ? 'تلاش جاری ہے...' : 'Searching...'}
        </Text>
      </View>
    </View>
  );
};

export const APIErrorState: React.FC<{ onRetry: () => void }> = ({ onRetry }) => {
  const { t, lang } = useLanguage();
  return (
    <View style={styles.container}>
      <View style={[styles.iconCircle, { backgroundColor: COLORS.dangerLight }]}>
        <Ionicons name="cloud-offline-outline" size={64} color={COLORS.danger} />
      </View>
      <Text style={[styles.title, lang === 'ur' && styles.urduText]}>
        {lang === 'ur' ? 'رابطہ ختم ہو گیا' : 'Connection Lost'}
      </Text>
      <Text style={[styles.subtitle, lang === 'ur' && styles.urduSubtitle]}>
        {lang === 'ur' ? 'انٹرنیٹ یا سرور کا مسئلہ چیک کریں اور دوبارہ کوشش کریں۔' : 'Check your internet or server status and try again.'}
      </Text>
      <TouchableOpacity style={[styles.button, { backgroundColor: COLORS.danger }]} onPress={onRetry}>
        <Text style={[styles.buttonText, lang === 'ur' && styles.urduText]}>
          {lang === 'ur' ? 'دوبارہ کوشش کریں' : 'Try Again'}
        </Text>
        <Ionicons name="refresh-outline" size={20} color={COLORS.white} />
      </TouchableOpacity>
    </View>
  );
};

export const BookingConflictState: React.FC<{ nextSlot: string, onAccept: () => void }> = ({ nextSlot, onAccept }) => {
  const { t, lang } = useLanguage();
  return (
    <View style={styles.container}>
      <View style={[styles.iconCircle, { backgroundColor: COLORS.warningLight }]}>
        <Ionicons name="calendar-outline" size={64} color={COLORS.warning} />
      </View>
      <Text style={[styles.title, lang === 'ur' && styles.urduText]}>
        {lang === 'ur' ? 'ٹائم دستیاب نہیں ہے' : 'Slot Already Taken'}
      </Text>
      <Text style={[styles.subtitle, lang === 'ur' && styles.urduSubtitle]}>
        {lang === 'ur' ? 'یہ ٹائم اب دستیاب نہیں ہے۔ ہم نے آپ کے لیے اگلا فری سلاٹ ڈھونڈا ہے:' : 'This time is no longer available. We found the next free slot for you:'}
      </Text>
      
      <View style={styles.slotCard}>
        <View style={styles.slotIconWrapper}>
          <Ionicons name="time-outline" size={24} color={COLORS.primary} />
        </View>
        <Text style={styles.slotText}>{nextSlot}</Text>
      </View>

      <TouchableOpacity style={styles.button} onPress={onAccept}>
        <Text style={[styles.buttonText, lang === 'ur' && styles.urduText]}>
          {lang === 'ur' ? 'بک کریں' : 'Book This Slot'}
        </Text>
        <Ionicons name="checkmark-circle-outline" size={20} color={COLORS.white} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    backgroundColor: COLORS.background
  },
  iconCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
    ...SHADOWS.md
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 16,
    letterSpacing: -0.5
  },
  urduText: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl' },
  subtitle: {
    fontSize: 16,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 26,
    fontWeight: '500'
  },
  urduSubtitle: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl', fontSize: 14, lineHeight: 30 },
  loaderContainer: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 48, backgroundColor: COLORS.white, paddingVertical: 12, paddingHorizontal: 24, borderRadius: 20, ...SHADOWS.sm },
  loaderText: { fontSize: 14, color: COLORS.primary, fontWeight: '700' },
  button: {
    marginTop: 48,
    backgroundColor: COLORS.primary,
    paddingVertical: 18,
    paddingHorizontal: 40,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    width: '100%',
    ...SHADOWS.lg
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '700'
  },
  slotCard: {
    marginTop: 32,
    backgroundColor: COLORS.white,
    paddingVertical: 20,
    paddingHorizontal: 32,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderWidth: 2,
    borderColor: COLORS.primary,
    ...SHADOWS.sm
  },
  slotIconWrapper: { backgroundColor: COLORS.primaryLight, padding: 8, borderRadius: 12 },
  slotText: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.primary
  }
});
