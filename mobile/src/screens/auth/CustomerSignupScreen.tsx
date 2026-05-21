import React, { useState, useRef } from 'react';
import { View, Text, ScrollView, Alert, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import Animated, { FadeInRight, FadeOutLeft } from 'react-native-reanimated';
import { useAuthStore } from '../../store/authStore';
import { COLORS, SPACING, SHADOWS } from '../../theme';
import { useLanguage } from '../../context/LanguageContext';

const CustomerSignupScreen = () => {
  const { t, lang } = useLanguage();
  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [name, setName] = useState('');
  const [sector, setSector] = useState('');
  const [language, setLanguage] = useState<'ur' | 'en'>('ur');

  const otpRefs = useRef<any[]>([]);
  const { login } = useAuthStore();

  const handleSendOTP = () => {
    if (phone.length < 10) {
      Alert.alert(lang === 'ur' ? 'غلط نمبر' : 'Invalid Number', lang === 'ur' ? 'براہ کرم صحیح فون نمبر لکھیں۔' : 'Please enter a valid phone number.');
      return;
    }
    setStep(2);
  };

  const handleOtpChange = (value: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      otpRefs.current[index + 1].focus();
    }

    if (newOtp.every(d => d !== '') && index === 5) {
      setStep(3);
    }
  };

  const handleRegister = async () => {
    const mockUser = {
      uid: 'cust_' + Math.random().toString(36).substr(2, 9),
      name,
      phone: '+92' + phone,
      role: 'customer' as const,
      sector,
      language_preference: language,
      created_at: new Date().toISOString()
    };
    
    await login('mock_token', mockUser);
  };

  return (
    <View style={styles.container}>
      <View style={styles.progressContainer}>
        <View style={styles.progressBarTrack}>
          <View style={[styles.progressBarFill, { width: `${(step / 3) * 100}%` }]} />
        </View>
        <View style={styles.stepLabels}>
          <Text style={[styles.stepLabel, step >= 1 && styles.activeStep, lang === 'ur' && styles.urduSubtitle]}>
            {lang === 'ur' ? '۱ فون' : '① Phone'}
          </Text>
          <Text style={[styles.stepLabel, step >= 2 && styles.activeStep, lang === 'ur' && styles.urduSubtitle]}>
            {lang === 'ur' ? '۲ او ٹی پی' : '② OTP'}
          </Text>
          <Text style={[styles.stepLabel, step >= 3 && styles.activeStep, lang === 'ur' && styles.urduSubtitle]}>
            {lang === 'ur' ? '۳ پروفائل' : '③ Profile'}
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {step === 1 && (
          <Animated.View entering={FadeInRight} exiting={FadeOutLeft} style={styles.stepContainer}>
            <Text style={[styles.title, lang === 'ur' && styles.urduText]}>
              {lang === 'ur' ? 'آپ کا فون نمبر؟' : 'Aapka Phone Number?'}
            </Text>
            <Text style={[styles.subtitle, lang === 'ur' && styles.urduSubtitle]}>
              {lang === 'ur' ? 'ہم آپ کو ایک او ٹی پی کوڈ بھیجیں گے۔' : 'Hum aapko aik OTP code bhejein ge.'}
            </Text>
            
            <View style={styles.inputRow}>
              <View style={styles.prefixContainer}>
                <Text style={styles.prefixText}>🇵🇰 +92</Text>
              </View>
              <TextInput
                style={[styles.phoneInput, lang === 'ur' && styles.urduInput]}
                placeholder="300-1234567"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
                maxLength={10}
                placeholderTextColor={COLORS.textMuted}
              />
            </View>

            <TouchableOpacity style={styles.primaryButton} onPress={handleSendOTP}>
              <Text style={[styles.buttonText, lang === 'ur' && styles.urduText]}>
                {lang === 'ur' ? 'او ٹی پی بھیجیں' : 'OTP bhejein'}
              </Text>
            </TouchableOpacity>
          </Animated.View>
        )}

        {step === 2 && (
          <Animated.View entering={FadeInRight} exiting={FadeOutLeft} style={styles.stepContainer}>
            <Text style={[styles.title, lang === 'ur' && styles.urduText]}>
              {lang === 'ur' ? 'او ٹی پی کوڈ لکھیں' : 'OTP Code Likhein'}
            </Text>
            <Text style={[styles.subtitle, lang === 'ur' && styles.urduSubtitle]}>
              {lang === 'ur' ? `جو کوڈ ہم نے +92 ${phone} پر بھیجا ہے۔` : `Jo code humne +92 ${phone} par bheja hai.`}
            </Text>

            <View style={styles.otpRow}>
              {otp.map((digit, index) => (
                <TextInput
                  key={index}
                  ref={el => otpRefs.current[index] = el}
                  style={styles.otpInput}
                  keyboardType="number-pad"
                  maxLength={1}
                  value={digit}
                  onChangeText={(v) => handleOtpChange(v, index)}
                />
              ))}
            </View>

            <TouchableOpacity style={styles.resendContainer}>
              <Text style={[styles.resendText, lang === 'ur' && styles.urduSubtitle]}>
                {lang === 'ur' ? '00:45 میں دوبارہ بھیجیں' : 'Resend in 00:45'}
              </Text>
            </TouchableOpacity>
          </Animated.View>
        )}

        {step === 3 && (
          <Animated.View entering={FadeInRight} style={styles.stepContainer}>
            <Text style={[styles.title, lang === 'ur' && styles.urduText]}>
              {lang === 'ur' ? 'پروفائل مکمل کریں' : 'Profile Mukammal Karein'}
            </Text>
            <Text style={[styles.subtitle, lang === 'ur' && styles.urduSubtitle]}>
              {lang === 'ur' ? 'اپنی بنیادی تفصیلات بتائیں۔' : 'Apni bunyadi tafseelat batayein.'}
            </Text>

            <View style={styles.field}>
              <Text style={[styles.label, lang === 'ur' && styles.urduSubtitle]}>{lang === 'ur' ? 'پورا نام' : 'Pura Naam'}</Text>
              <TextInput
                style={[styles.textInput, lang === 'ur' && styles.urduInput]}
                placeholder="Muhammad Ali"
                value={name}
                onChangeText={setName}
                placeholderTextColor={COLORS.textMuted}
              />
            </View>

            <View style={styles.field}>
              <Text style={[styles.label, lang === 'ur' && styles.urduSubtitle]}>{lang === 'ur' ? 'علاقہ (اسلام آباد سیکٹرز)' : 'Ilaqah (Islamabad Sectors)'}</Text>
              <TextInput
                style={[styles.textInput, lang === 'ur' && styles.urduInput]}
                placeholder="G-13, F-7, I-8 etc."
                value={sector}
                onChangeText={setSector}
                placeholderTextColor={COLORS.textMuted}
              />
            </View>

            <View style={styles.field}>
              <Text style={[styles.label, lang === 'ur' && styles.urduSubtitle]}>{lang === 'ur' ? 'زبان' : 'Language'}</Text>
              <View style={styles.languageToggle}>
                <TouchableOpacity 
                  style={[styles.langButton, language === 'ur' && styles.activeLang]} 
                  onPress={() => setLanguage('ur')}
                >
                  <Text style={[styles.langText, language === 'ur' && styles.activeLangText]}>اردو</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.langButton, language === 'en' && styles.activeLang]} 
                  onPress={() => setLanguage('en')}
                >
                  <Text style={[styles.langText, language === 'en' && styles.activeLangText]}>English</Text>
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity style={[styles.primaryButton, { backgroundColor: COLORS.success }]} onPress={handleRegister}>
              <Text style={[styles.buttonText, lang === 'ur' && styles.urduText]}>
                {lang === 'ur' ? 'پروفائل بنائیں ✓' : 'Profile banaein ✓'}
              </Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  progressContainer: { padding: SPACING.lg, paddingTop: 60, backgroundColor: COLORS.white, ...SHADOWS.sm },
  progressBarTrack: { height: 6, backgroundColor: COLORS.border, borderRadius: 3, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: COLORS.primary },
  stepLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  stepLabel: { fontSize: 13, color: COLORS.textMuted, fontWeight: '600' },
  activeStep: { color: COLORS.primary, fontWeight: '700' },
  scrollContent: { padding: SPACING.lg },
  stepContainer: { flex: 1 },
  title: { fontSize: 28, fontWeight: '700', color: COLORS.text, marginBottom: 12 },
  urduText: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl' },
  subtitle: { fontSize: 16, color: COLORS.textMuted, marginBottom: 32 },
  urduSubtitle: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl', fontSize: 14, lineHeight: 28 },
  inputRow: { flexDirection: 'row', marginBottom: 32 },
  prefixContainer: { 
    backgroundColor: COLORS.white, 
    paddingHorizontal: 16, 
    justifyContent: 'center', 
    borderTopLeftRadius: 20, 
    borderBottomLeftRadius: 20,
    borderWidth: 1.5,
    borderColor: COLORS.border
  },
  prefixText: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  phoneInput: { 
    flex: 1, 
    borderWidth: 1.5, 
    borderColor: COLORS.border, 
    borderLeftWidth: 0,
    padding: 16, 
    fontSize: 18,
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
    backgroundColor: COLORS.white,
    color: COLORS.text,
    fontWeight: '500'
  },
  urduInput: { textAlign: 'right' },
  primaryButton: { 
    backgroundColor: COLORS.primary, 
    paddingVertical: 18, 
    borderRadius: 24, 
    alignItems: 'center',
    ...SHADOWS.md
  },
  buttonText: { color: COLORS.white, fontSize: 18, fontWeight: '700' },
  otpRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 32 },
  otpInput: { 
    width: 48, 
    height: 60, 
    borderWidth: 2, 
    borderColor: COLORS.border, 
    borderRadius: 14, 
    textAlign: 'center', 
    fontSize: 24, 
    fontWeight: '700',
    backgroundColor: COLORS.white,
    color: COLORS.primary
  },
  resendContainer: { marginTop: 24, alignItems: 'center' },
  resendText: { color: COLORS.primary, fontSize: 15, fontWeight: '700' },
  field: { marginBottom: 24 },
  label: { fontSize: 14, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  textInput: { 
    borderWidth: 1.5, 
    borderColor: COLORS.border, 
    borderRadius: 20, 
    padding: 16, 
    fontSize: 16,
    backgroundColor: COLORS.white,
    color: COLORS.text,
    fontWeight: '500'
  },
  languageToggle: { flexDirection: 'row', backgroundColor: COLORS.surface, borderRadius: 28, padding: 4 },
  langButton: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 24 },
  activeLang: { backgroundColor: COLORS.white, ...SHADOWS.sm },
  langText: { fontSize: 16, color: COLORS.textMuted, fontWeight: '600' },
  activeLangText: { color: COLORS.primary, fontWeight: '700' },
});

export default CustomerSignupScreen;
