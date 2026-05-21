import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, FlatList, StyleSheet } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { useAuthStore } from '../../store/authStore';
import { COLORS, SPACING, SHADOWS } from '../../theme';
import { useLanguage } from '../../context/LanguageContext';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const CATEGORIES = [
  { id: 'ac_technician', name_en: 'AC Tech', name_ur: 'اے سی ٹیکنیشن', icon: '❄️', color: '#0ea5e9' },
  { id: 'plumber', name_en: 'Plumber', name_ur: 'پلمبر', icon: '🚰', color: '#3b82f6' },
  { id: 'electrician', name_en: 'Electrician', name_ur: 'بجلی والا', icon: '⚡', color: '#eab308' },
  { id: 'painter', name_en: 'Painter', name_ur: 'رنگ ساز', icon: '🎨', color: '#ec4899' },
  { id: 'carpenter', name_en: 'Carpenter', name_ur: 'بڑھئی', icon: '🪚', color: '#f97316' },
  { id: 'cleaner', name_en: 'Cleaner', name_ur: 'صفائی والا', icon: '🧹', color: '#10b981' },
];

const WorkerSignupScreen = () => {
  const { t, lang, toggle } = useLanguage();
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  
  const { login, token, logout } = useAuthStore();
  
  const [step, setStep] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(!!token);

  const handleNext = () => setStep(step + 1);
  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    } else {
      navigation.goBack();
    }
  };

  const handleSubmit = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 2000);
  };

  const handleFinish = async () => {
    const mockWorker = {
      uid: 'work_' + Math.random().toString(36).substr(2, 9),
      name: 'Ahmed Ali',
      phone: '+923001234567',
      role: 'worker' as const,
      is_verified: true, // Mark true so they bypass PendingApproval and enter the Dashboard!
      created_at: new Date().toISOString()
    };
    await login('mock_token', mockWorker);
  };

  if (isSubmitted) {
    return (
      <View style={styles.container}>
        {/* Custom Premium Header inside Pending Approval state */}
        <View style={[styles.header, { paddingTop: Math.max(insets.top, 16) }]}>
          <View style={styles.headerLeft}>
            <TouchableOpacity onPress={logout} style={[styles.headerBtn, styles.logoutBtn]}>
              <Ionicons name="log-out-outline" size={22} color={COLORS.danger} />
            </TouchableOpacity>
          </View>
          
          <Text style={[styles.headerTitle, lang === 'ur' && styles.urduHeaderTitle]}>
            {lang === 'ur' ? 'درخواست کا جائزہ' : 'Application Review'}
          </Text>

          <View style={styles.headerRight}>
            <TouchableOpacity onPress={toggle} style={styles.langToggleBtn}>
              <Text style={styles.langToggleText}>
                {lang === 'ur' ? 'EN' : 'اردو'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.pendingContainer}>
          <View style={styles.statusCircle}>
            <Ionicons name="time-outline" size={60} color={COLORS.warning} />
          </View>
          <Text style={[styles.pendingTitle, lang === 'ur' && styles.urduText]}>
            {lang === 'ur' ? 'درخواست منظور ہونے والی ہے' : 'Darkhwast Mansoor Hone Wali Hai'}
          </Text>
          <Text style={[styles.pendingSubtitle, lang === 'ur' && styles.urduSubtitle]}>
            {lang === 'ur' ? 'آپ کا اکاؤنٹ ایڈمن ویریفیکیشن کے لیے بھیج دیا گیا ہے۔' : 'Aapka account admin verification ke liye bhej diya gaya hai.'}
          </Text>
          
          <View style={styles.timeline}>
            <View style={styles.timelineItem}>
              <View style={[styles.dot, styles.dotActive]} />
              <Text style={styles.timelineText}>Submitted ✓</Text>
            </View>
            <View style={styles.timelineLine} />
            <View style={styles.timelineItem}>
              <View style={[styles.dot, styles.dotCurrent]} />
              <Text style={styles.timelineText}>Under Review 🔄</Text>
            </View>
            <View style={styles.timelineLine} />
            <View style={styles.timelineItem}>
              <View style={styles.dot} />
              <Text style={styles.timelineText}>Background Check</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.primaryButton} onPress={handleFinish}>
            <Text style={[styles.buttonText, lang === 'ur' && styles.urduText]}>
              {lang === 'ur' ? 'ٹھیک ہے' : 'Theek hai'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Custom Premium Header inside Signup Steps */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 16) }]}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={handleBack} style={styles.headerBtn}>
            <Ionicons name={lang === 'ur' ? 'arrow-forward' : 'arrow-back'} size={24} color={COLORS.text} />
          </TouchableOpacity>
        </View>
        
        <Text style={[styles.headerTitle, lang === 'ur' && styles.urduHeaderTitle]}>
          {lang === 'ur' ? 'ماہر رجسٹریشن' : 'Worker Registration'}
        </Text>

        <View style={styles.headerRight}>
          <TouchableOpacity onPress={toggle} style={styles.langToggleBtn}>
            <Text style={styles.langToggleText}>
              {lang === 'ur' ? 'EN' : 'اردو'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.progressContainer}>
        <View style={styles.progressBarTrack}>
          <View style={[styles.progressBarFill, { width: `${(step / 4) * 100}%` }]} />
        </View>
        <View style={styles.stepLabels}>
          <Text style={[styles.stepLabel, step >= 1 && styles.activeStep, lang === 'ur' && styles.urduSubtitle]}>
            {lang === 'ur' ? '۱ فون' : '① Phone'}
          </Text>
          <Text style={[styles.stepLabel, step >= 2 && styles.activeStep, lang === 'ur' && styles.urduSubtitle]}>
            {lang === 'ur' ? '۲ کیٹیگری' : '② Category'}
          </Text>
          <Text style={[styles.stepLabel, step >= 3 && styles.activeStep, lang === 'ur' && styles.urduSubtitle]}>
            {lang === 'ur' ? '۳ تفصیلات' : '③ Details'}
          </Text>
          <Text style={[styles.stepLabel, step >= 4 && styles.activeStep, lang === 'ur' && styles.urduSubtitle]}>
            {lang === 'ur' ? '۴ شناختی' : '④ Identity'}
          </Text>
        </View>
      </View>

      {step === 1 && (
        <Animated.View entering={FadeInRight} style={styles.stepContent}>
          <Text style={[styles.title, lang === 'ur' && styles.urduText]}>
            {lang === 'ur' ? 'ورکر خوش آمدید!' : 'Welcome Worker!'}
          </Text>
          <Text style={[styles.subtitle, lang === 'ur' && styles.urduSubtitle]}>
            {lang === 'ur' ? 'پہلے فون نمبر ویریفائی کریں۔' : 'Pehle phone number verify karein.'}
          </Text>
          <TextInput 
            style={[styles.input, lang === 'ur' && styles.urduInput]} 
            placeholder="0300-1234567" 
            keyboardType="phone-pad" 
            placeholderTextColor={COLORS.textMuted}
          />
          <TouchableOpacity style={styles.primaryButton} onPress={handleNext}>
            <Text style={[styles.buttonText, lang === 'ur' && styles.urduText]}>
              {lang === 'ur' ? 'او ٹی پی بھیجیں' : 'OTP bhejein'}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      )}

      {step === 2 && (
        <Animated.View entering={FadeInRight} style={styles.stepContent}>
          <Text style={[styles.title, lang === 'ur' && styles.urduText]}>
            {lang === 'ur' ? 'آپ کیا کام کرتے ہیں؟' : 'Aap Kya Kaam Karte Hain?'}
          </Text>
          <Text style={[styles.subtitle, lang === 'ur' && styles.urduSubtitle]}>
            {lang === 'ur' ? 'اپنی مخصوص کیٹیگری منتخب کریں۔' : 'Apni makhsoos category muntakhib karein.'}
          </Text>
          <FlatList
            data={CATEGORIES}
            numColumns={3}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => setSelectedCategory(item.id)}
                style={[
                  styles.categoryCard,
                  selectedCategory === item.id && { backgroundColor: item.color, borderColor: item.color }
                ]}
              >
                <Text style={styles.categoryIcon}>{item.icon}</Text>
                <Text style={[styles.categoryName, selectedCategory === item.id && { color: COLORS.white, fontWeight: '700' }]}>
                  {lang === 'ur' ? item.name_ur : item.name_en}
                </Text>
                {selectedCategory === item.id && <View style={styles.checkBadge}><Ionicons name="checkmark" size={12} color={item.color} /></View>}
              </TouchableOpacity>
            )}
            contentContainerStyle={styles.categoryGrid}
          />
          <TouchableOpacity 
            style={[styles.primaryButton, !selectedCategory && { opacity: 0.6 }]} 
            onPress={handleNext}
            disabled={!selectedCategory}
          >
            <Text style={[styles.buttonText, lang === 'ur' && styles.urduText]}>
              {lang === 'ur' ? 'آگے بڑھو' : 'Aage Barho'}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      )}

      {step === 3 && (
        <Animated.View entering={FadeInRight} style={styles.stepContent}>
          <Text style={[styles.title, lang === 'ur' && styles.urduText]}>
            {lang === 'ur' ? 'کام کی تفصیلات' : 'Kaam Ki Tafseelat'}
          </Text>
          <Text style={[styles.subtitle, lang === 'ur' && styles.urduSubtitle]}>
            {lang === 'ur' ? 'گاہکوں کو اپنے تجربے کے بارے میں بتائیں۔' : 'Gahakon ko apne tajurbay ke bare mein batayein.'}
          </Text>
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.field}>
              <Text style={[styles.label, lang === 'ur' && styles.urduSubtitle]}>{lang === 'ur' ? 'تجربہ (سال)' : 'Tajurba (Years)'}</Text>
              <TextInput style={[styles.input, lang === 'ur' && styles.urduInput]} placeholder="5" keyboardType="number-pad" placeholderTextColor={COLORS.textMuted} />
            </View>
            <View style={styles.field}>
              <Text style={[styles.label, lang === 'ur' && styles.urduSubtitle]}>{lang === 'ur' ? 'فی گھنٹہ ریٹ (PKR)' : 'Hourly Rate (PKR)'}</Text>
              <Text style={styles.rateDisplay}>1,200 PKR/hour</Text>
            </View>
            <View style={styles.field}>
              <Text style={[styles.label, lang === 'ur' && styles.urduSubtitle]}>{lang === 'ur' ? 'علاقہ (سیکٹر)' : 'Ilaqah (Sector)'}</Text>
              <TextInput style={[styles.input, lang === 'ur' && styles.urduInput]} placeholder="G-11" placeholderTextColor={COLORS.textMuted} />
            </View>
            <TouchableOpacity style={styles.primaryButton} onPress={handleNext}>
              <Text style={[styles.buttonText, lang === 'ur' && styles.urduText]}>
                {lang === 'ur' ? 'آگے بڑھو' : 'Aage Barho'}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </Animated.View>
      )}

      {step === 4 && (
        <Animated.View entering={FadeInRight} style={styles.stepContent}>
          <Text style={[styles.title, lang === 'ur' && styles.urduText]}>
            {lang === 'ur' ? 'شناخت کی تصدیق' : 'Shanakht Ki Tasdeeq'}
          </Text>
          <Text style={[styles.subtitle, lang === 'ur' && styles.urduSubtitle]}>
            {lang === 'ur' ? 'شناختی کارڈ اور پروفائل فوٹو لازمی ہے۔' : 'CNIC aur profile photo lazmi hai.'}
          </Text>
          <View style={styles.field}>
            <Text style={[styles.label, lang === 'ur' && styles.urduSubtitle]}>{lang === 'ur' ? 'شناختی کارڈ (آخری ۴ ہندسے)' : 'CNIC (Last 4 digits)'}</Text>
            <TextInput style={[styles.input, lang === 'ur' && styles.urduInput]} placeholder="1234" maxLength={4} keyboardType="number-pad" placeholderTextColor={COLORS.textMuted} />
          </View>
          <View style={styles.photoContainer}>
            <TouchableOpacity style={styles.photoButton}>
              <Ionicons name="camera" size={40} color={COLORS.textMuted} />
              <Text style={[styles.photoText, lang === 'ur' && styles.urduSubtitle]}>
                {lang === 'ur' ? 'پروفائل فوٹو اپ لوڈ کریں' : 'Profile Photo Upload'}
              </Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity 
            style={[styles.primaryButton, { backgroundColor: COLORS.success }]} 
            onPress={handleSubmit}
            disabled={isSubmitting}
          >
            <Text style={[styles.buttonText, lang === 'ur' && styles.urduText]}>
              {isSubmitting ? (lang === 'ur' ? 'بھیج رہے ہیں...' : 'Bhej rahe hain...') : (lang === 'ur' ? 'اکاؤنٹ سبمٹ کریں' : 'Account submit karein')}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    ...SHADOWS.sm,
  },
  headerLeft: {
    width: 44,
    alignItems: 'flex-start',
  },
  headerRight: {
    width: 44,
    alignItems: 'flex-end',
  },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  logoutBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    borderColor: 'rgba(239, 68, 68, 0.2)',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  urduHeaderTitle: {
    fontFamily: 'NotoNastaliqUrdu',
    fontSize: 16,
    lineHeight: 28,
  },
  langToggleBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  langToggleText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primary,
  },
  progressContainer: { padding: SPACING.lg, backgroundColor: COLORS.white, ...SHADOWS.sm },
  progressBarTrack: { height: 6, backgroundColor: COLORS.border, borderRadius: 3, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: COLORS.success },
  stepLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  stepLabel: { fontSize: 10, color: COLORS.textMuted, fontWeight: '600' },
  activeStep: { color: COLORS.success, fontWeight: '700' },
  stepContent: { flex: 1, padding: SPACING.lg },
  title: { fontSize: 28, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  urduText: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl' },
  subtitle: { fontSize: 16, color: COLORS.textMuted, marginBottom: 32 },
  urduSubtitle: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl', fontSize: 14, lineHeight: 28 },
  input: { 
    borderWidth: 1.5, 
    borderColor: COLORS.border, 
    borderRadius: 20, 
    padding: 16, 
    fontSize: 16, 
    marginBottom: 24, 
    backgroundColor: COLORS.white,
    color: COLORS.text,
    fontWeight: '500'
  },
  urduInput: { textAlign: 'right' },
  primaryButton: { 
    backgroundColor: COLORS.success, 
    paddingVertical: 18, 
    borderRadius: 24, 
    alignItems: 'center', 
    marginTop: 10,
    width: '100%', // Prevent layout collapse in centered flex layouts
    ...SHADOWS.md
  },
  buttonText: { color: COLORS.white, fontSize: 18, fontWeight: '700' },
  categoryGrid: { paddingBottom: 24 },
  categoryCard: {
    flex: 1,
    margin: 6,
    height: 110,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.border,
    ...SHADOWS.sm,
  },
  categoryIcon: { fontSize: 32, marginBottom: 8 },
  categoryName: { fontSize: 11, textAlign: 'center', fontWeight: '600', color: COLORS.text, paddingHorizontal: 4 },
  checkBadge: { position: 'absolute', top: 8, right: 8, backgroundColor: COLORS.white, width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  field: { marginBottom: 24 },
  label: { fontSize: 14, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  rateDisplay: { fontSize: 22, fontWeight: '700', color: COLORS.primary, textAlign: 'center', marginVertical: 12 },
  photoContainer: { alignItems: 'center', marginVertical: 32 },
  photoButton: { 
    width: 140, 
    height: 140, 
    borderRadius: 70, 
    backgroundColor: COLORS.white, 
    alignItems: 'center', 
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.border,
    borderStyle: 'dashed'
  },
  photoText: { fontSize: 12, color: COLORS.textMuted, textAlign: 'center', marginTop: 10 },
  pendingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xl },
  statusCircle: { width: 120, height: 120, borderRadius: 60, backgroundColor: COLORS.warningLight, alignItems: 'center', justifyContent: 'center', marginBottom: 32 },
  pendingTitle: { fontSize: 24, fontWeight: '700', textAlign: 'center', color: COLORS.text, marginBottom: 12 },
  pendingSubtitle: { fontSize: 16, color: COLORS.textMuted, textAlign: 'center', marginBottom: 48 },
  timeline: { width: '100%', paddingHorizontal: 20, marginBottom: 48 },
  timelineItem: { flexDirection: 'row', alignItems: 'center' },
  dot: { width: 14, height: 14, borderRadius: 7, backgroundColor: COLORS.border, marginRight: 16 },
  dotActive: { backgroundColor: COLORS.success },
  dotCurrent: { backgroundColor: COLORS.warning },
  timelineLine: { width: 3, height: 24, backgroundColor: COLORS.border, marginLeft: 5, marginVertical: 2 },
  timelineText: { fontSize: 15, color: COLORS.text, fontWeight: '600' },
});

export default WorkerSignupScreen;
