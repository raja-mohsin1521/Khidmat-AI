import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInUp, SlideInDown, useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { COLORS, SPACING, SHADOWS } from '../../theme';
import { useLanguage } from '../../context/LanguageContext';

const { width } = Dimensions.get('window');

const WelcomeScreen = () => {
  const navigation = useNavigation<any>();
  const { t, lang } = useLanguage();
  const [selectedRole, setSelectedRole] = useState<'customer' | 'worker' | null>(null);

  const customerScale = useSharedValue(1);
  const workerScale = useSharedValue(1);

  const onSelectRole = (role: 'customer' | 'worker') => {
    setSelectedRole(role);
    if (role === 'customer') {
      customerScale.value = withSpring(1.05);
      workerScale.value = withSpring(1);
    } else {
      workerScale.value = withSpring(1.05);
      customerScale.value = withSpring(1);
    }
  };

  const customerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: customerScale.value }],
    opacity: selectedRole === 'worker' ? 0.6 : 1,
    borderColor: selectedRole === 'customer' ? COLORS.primary : 'rgba(0,0,0,0.05)',
    borderWidth: selectedRole === 'customer' ? 2 : 1,
    backgroundColor: selectedRole === 'customer' ? COLORS.primaryLight : COLORS.white,
    ...SHADOWS.md,
    shadowColor: selectedRole === 'customer' ? COLORS.primary : '#000'
  }));

  const workerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: workerScale.value }],
    opacity: selectedRole === 'customer' ? 0.6 : 1,
    borderColor: selectedRole === 'worker' ? COLORS.success : 'rgba(0,0,0,0.05)',
    borderWidth: selectedRole === 'worker' ? 2 : 1,
    backgroundColor: selectedRole === 'worker' ? COLORS.successLight : COLORS.white,
    ...SHADOWS.md,
    shadowColor: selectedRole === 'worker' ? COLORS.success : '#000'
  }));

  const handleContinue = () => {
    if (selectedRole === 'customer') {
      navigation.navigate('CustomerSignup');
    } else if (selectedRole === 'worker') {
      navigation.navigate('WorkerSignup');
    }
  };

  return (
    <LinearGradient colors={['#F8FAFC', '#F1F5F9', '#FFFFFF']} style={styles.container}>
      <View style={styles.logoContainer}>
        <Animated.View entering={FadeInUp.delay(300)} style={styles.logoWrapper}>
          <View style={styles.logoRow}>
            <Text style={styles.urduLogo}>خدمت</Text>
            <Text style={styles.latinLogo}>AI</Text>
          </View>
          <Text style={[styles.taglineUr, lang === 'ur' && styles.urduSubtitle]}>
            {lang === 'ur' ? 'پاکستان کے بہترین ماہرین' : 'Pakistan ke behtareen service workers'}
          </Text>
          <Text style={[styles.taglineEn, lang === 'ur' && styles.urduSubtitle]}>
            {lang === 'ur' ? 'اب ایک کلک کی دوری پر' : 'Ek tap par hazir'}
          </Text>
        </Animated.View>
      </View>

      <View style={styles.roleContainer}>
        <Animated.View style={[styles.roleCard, customerStyle]}>
          <TouchableOpacity onPress={() => onSelectRole('customer')} style={styles.roleContent} activeOpacity={0.8}>
            <View style={[styles.iconBadge, { backgroundColor: COLORS.white, shadowColor: COLORS.primary, ...SHADOWS.sm }]}>
              <Ionicons name="person" size={36} color={COLORS.primary} />
            </View>
            <Text style={[styles.roleTitle, lang === 'ur' && styles.urduText]}>
              {lang === 'ur' ? 'صارف' : 'Customer'}
            </Text>
            <Text style={[styles.roleDesc, lang === 'ur' && styles.urduSubtitle]}>
              {lang === 'ur' ? 'مجھے سروس چاہیے' : 'Mujhe service chahiye'}
            </Text>
          </TouchableOpacity>
        </Animated.View>

        <Animated.View style={[styles.roleCard, workerStyle]}>
          <TouchableOpacity onPress={() => onSelectRole('worker')} style={styles.roleContent} activeOpacity={0.8}>
            <View style={[styles.iconBadge, { backgroundColor: COLORS.white, shadowColor: COLORS.success, ...SHADOWS.sm }]}>
              <Ionicons name="construct" size={36} color={COLORS.success} />
            </View>
            <Text style={[styles.roleTitle, lang === 'ur' && styles.urduText]}>
              {lang === 'ur' ? 'ماہر' : 'Worker'}
            </Text>
            <Text style={[styles.roleDesc, lang === 'ur' && styles.urduSubtitle]}>
              {lang === 'ur' ? 'میں سروس دیتا ہوں' : 'Main service deta hoon'}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>

      <View style={styles.bottomSection}>
        <View style={styles.buttonPlaceholder}>
          {selectedRole && (
            <Animated.View entering={SlideInDown} style={styles.buttonContainer}>
              <TouchableOpacity onPress={handleContinue} style={styles.continueButton}>
                <Text style={[styles.buttonText, lang === 'ur' && styles.urduText]}>
                  {lang === 'ur' ? 'آگے بڑھیں' : 'Aage Barho'}
                </Text>
                <Ionicons name={lang === 'ur' ? 'arrow-back' : 'arrow-forward'} size={24} color={COLORS.white} />
              </TouchableOpacity>
            </Animated.View>
          )}
        </View>

        <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.loginLink}>
          <Text style={[styles.loginText, lang === 'ur' && styles.urduSubtitle]}>
            {lang === 'ur' ? 'پہلے سے اکاؤنٹ ہے؟ لاگ ان کریں' : 'Pehle se account hai? Login karein'}
          </Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: 'space-between' },
  logoContainer: { marginTop: 80, alignItems: 'center' },
  logoWrapper: { alignItems: 'center' },
  logoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  urduLogo: { fontSize: 64, fontWeight: '700', color: COLORS.text, fontFamily: 'NotoNastaliqUrdu', marginRight: 16 },
  latinLogo: { fontSize: 56, fontWeight: '900', color: COLORS.primary, letterSpacing: -2 },
  taglineUr: { fontSize: 20, color: COLORS.text, textAlign: 'center', marginTop: 16, fontWeight: '700' },
  taglineEn: { fontSize: 16, color: COLORS.textMuted, textAlign: 'center', marginTop: 6, fontWeight: '600' },
  urduSubtitle: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl', lineHeight: 32 },
  roleContainer: { flexDirection: 'row', justifyContent: 'space-between', gap: 20 },
  roleCard: {
    flex: 1,
    borderRadius: 28,
  },
  roleContent: { alignItems: 'center', paddingVertical: 28, paddingHorizontal: 16 },
  iconBadge: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  roleTitle: { fontSize: 22, fontWeight: '800', color: COLORS.text, marginBottom: 8 },
  urduText: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl', fontSize: 20 },
  roleDesc: { fontSize: 14, color: COLORS.textMuted, textAlign: 'center', fontWeight: '600' },
  bottomSection: { marginBottom: 30 },
  buttonPlaceholder: { minHeight: 70, marginBottom: 20 },
  buttonContainer: { width: '100%' },
  continueButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 20,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 12,
    ...SHADOWS.lg,
  },
  buttonText: { color: COLORS.white, fontSize: 18, fontWeight: '800', letterSpacing: 0.5 },
  loginLink: { alignItems: 'center', padding: 16 },
  loginText: { color: COLORS.textMuted, fontSize: 15, fontWeight: '700', textDecorationLine: 'underline' },
});

export default WelcomeScreen;
