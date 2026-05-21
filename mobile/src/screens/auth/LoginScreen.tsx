import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../../store/authStore';
import { useLanguage } from '../../context/LanguageContext';
import { COLORS, SPACING, SHADOWS } from '../../theme';
import { Ionicons } from '@expo/vector-icons';

const LoginScreen = () => {
  const navigation = useNavigation<any>();
  const { t, lang } = useLanguage();
  const [phone, setPhone] = useState('');
  const [isOtpSent, setIsOtpSent] = useState(false);
  const { login } = useAuthStore();

  const handleLogin = async () => {
    const mockUser = {
      uid: 'user_mock_123',
      name: 'Muhammad Ali',
      phone: '+923001234567',
      role: 'customer' as const,
      created_at: new Date().toISOString()
    };
    await login('mock_token', mockUser);
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
      style={styles.container}
    >
      <View style={styles.header}>
        <Text style={[styles.welcomeText, lang === 'ur' && styles.urduText]}>
          {lang === 'ur' ? 'خوش آمدید!' : 'Khush Amdeed!'}
        </Text>
        <Text style={[styles.subtitle, lang === 'ur' && styles.urduSubtitle]}>
          {lang === 'ur' ? 'دوبارہ خدمت اے آئی پر آپ کا خیر مقدم ہے۔' : 'Dobara Khidmat Ai par aapka swagat hai.'}
        </Text>
      </View>

      <View style={styles.form}>
        <View style={styles.inputContainer}>
          <Text style={[styles.label, lang === 'ur' && styles.urduSubtitle]}>{lang === 'ur' ? 'فون نمبر' : 'Phone Number'}</Text>
          <View style={styles.inputRow}>
            <View style={styles.prefix}>
              <Text style={styles.prefixText}>🇵🇰 +92</Text>
            </View>
            <TextInput
              style={[styles.input, lang === 'ur' && styles.urduInput]}
              placeholder="300-1234567"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
              placeholderTextColor={COLORS.textMuted}
            />
          </View>
        </View>

        {isOtpSent && (
          <View style={styles.inputContainer}>
            <Text style={[styles.label, lang === 'ur' && styles.urduSubtitle]}>{lang === 'ur' ? 'او ٹی پی کوڈ' : 'OTP Code'}</Text>
            <TextInput
              style={[styles.input, lang === 'ur' && { borderRadius: 20, borderLeftWidth: 1 }]}
              placeholder="123456"
              keyboardType="number-pad"
              maxLength={6}
              placeholderTextColor={COLORS.textMuted}
            />
          </View>
        )}

        <TouchableOpacity 
          style={[styles.loginButton, (!phone || (isOtpSent && phone.length < 5)) && { opacity: 0.6 }]} 
          onPress={isOtpSent ? handleLogin : () => setIsOtpSent(true)}
          disabled={!phone}
        >
          <Text style={[styles.buttonText, lang === 'ur' && styles.urduText]}>
            {isOtpSent ? (lang === 'ur' ? 'لاگ ان کریں' : 'Login Karein') : (lang === 'ur' ? 'او ٹی پی بھیجیں' : 'OTP Bhejein')}
          </Text>
        </TouchableOpacity>

        <View style={styles.divider}>
          <View style={styles.line} />
          <Text style={[styles.dividerText, lang === 'ur' && styles.urduSubtitle]}>{lang === 'ur' ? 'یا پھر' : 'Ya phir'}</Text>
          <View style={styles.line} />
        </View>

        <TouchableOpacity style={styles.googleButton}>
          <Ionicons name="logo-google" size={20} color="#DB4437" style={{ marginRight: 10 }} />
          <Text style={[styles.googleText, lang === 'ur' && styles.urduSubtitle]}>
            {lang === 'ur' ? 'گوگل سے لاگ ان کریں' : 'Google se login karein'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.signupLink} 
          onPress={() => navigation.navigate('Welcome')}
        >
          <Text style={[styles.signupText, lang === 'ur' && styles.urduSubtitle]}>
            {lang === 'ur' ? 'نیا اکاؤنٹ؟ ' : 'Naya account? '}
            <Text style={styles.signupHighlight}>{lang === 'ur' ? 'سائن اپ کریں' : 'Sign up karein'}</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: SPACING.lg },
  header: { marginTop: 60, marginBottom: 40 },
  welcomeText: { fontSize: 32, fontWeight: '700', color: COLORS.text },
  urduText: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl' },
  subtitle: { fontSize: 16, color: COLORS.textMuted, marginTop: 8 },
  urduSubtitle: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl', fontSize: 14, lineHeight: 28 },
  form: { flex: 1 },
  inputContainer: { marginBottom: 24 },
  label: { fontSize: 14, fontWeight: '700', color: COLORS.text, marginBottom: 8 },
  inputRow: { flexDirection: 'row' },
  prefix: { 
    backgroundColor: COLORS.white, 
    paddingHorizontal: 16, 
    justifyContent: 'center', 
    borderTopLeftRadius: 20, 
    borderBottomLeftRadius: 20,
    borderWidth: 1.5,
    borderColor: COLORS.border
  },
  prefixText: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  input: { 
    flex: 1, 
    borderWidth: 1.5, 
    borderColor: COLORS.border, 
    borderLeftWidth: 0,
    padding: 15, 
    fontSize: 16,
    borderTopRightRadius: 20,
    borderBottomRightRadius: 20,
    backgroundColor: COLORS.white,
    color: COLORS.text,
    fontWeight: '500'
  },
  urduInput: { textAlign: 'right' },
  loginButton: { 
    backgroundColor: COLORS.primary, 
    paddingVertical: 18, 
    borderRadius: 24, 
    alignItems: 'center', 
    marginTop: 10,
    ...SHADOWS.md
  },
  buttonText: { color: COLORS.white, fontSize: 18, fontWeight: '700' },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 32 },
  line: { flex: 1, height: 1.5, backgroundColor: COLORS.border },
  dividerText: { marginHorizontal: 16, color: COLORS.textMuted, fontSize: 14, fontWeight: '700' },
  googleButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    paddingVertical: 16, 
    borderRadius: 24, 
    borderWidth: 1.5, 
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
    ...SHADOWS.sm
  },
  googleText: { fontSize: 16, color: COLORS.text, fontWeight: '700' },
  signupLink: { marginTop: 32, alignItems: 'center' },
  signupText: { fontSize: 15, color: COLORS.textMuted, fontWeight: '600' },
  signupHighlight: { color: COLORS.primary, fontWeight: '700' },
});

export default LoginScreen;
