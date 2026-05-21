import React, { useState, useRef } from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, TextInput, 
  ScrollView, Animated, SafeAreaView, KeyboardAvoidingView 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useLanguage } from '../context/LanguageContext';

import { COLORS, SPACING, SHADOWS } from '../theme';

const DISPUTE_TYPES = [
  { id: 'no_show', label: 'Provider No Show', icon: 'person-remove-outline' },
  { id: 'quality_complaint', label: 'Quality Issue', icon: 'thumbs-down-outline' },
  { id: 'price_disagreement', label: 'Wrong Price / Overcharged', icon: 'cash-outline' },
  { id: 'job_incomplete', label: 'Job Incomplete', icon: 'construct-outline' },
  { id: 'other', label: 'Other', icon: 'ellipsis-horizontal-circle-outline' }
];

import { Platform } from 'react-native';

export default function DisputeScreen({ route }: any) {
  const navigation = useNavigation<any>();
  const { t, lang } = useLanguage();
  const bookingId = route.params?.booking_id || 'BK-' + Math.floor(Math.random() * 10000);
  const initialType = route.params?.type || null;

  const [selectedType, setSelectedType] = useState<string | null>(initialType);
  const [description, setDescription] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const successScale = useRef(new Animated.Value(0)).current;

  const isExistingDispute = bookingId === 'BK-EXISTING';

  const handleSubmit = () => {
    setSubmitted(true);
    Animated.spring(successScale, { toValue: 1, friction: 6, useNativeDriver: false }).start();
  };

  if (isExistingDispute) {
    return (
      <View style={styles.edgeContainer}>
        <View style={styles.warningIconWrapper}>
          <Ionicons name="alert-circle" size={80} color={COLORS.warning} />
        </View>
        <Text style={[styles.edgeText, lang === 'ur' && styles.urduText]}>
          {t('disputeExists').replace('{status}', 'Under Review')}
        </Text>
        <TouchableOpacity style={styles.homeButton} onPress={() => navigation.navigate('Home')}>
          <Text style={[styles.homeButtonText, lang === 'ur' && styles.urduText]}>
            {lang === 'ur' ? 'ہوم پر جائیں' : 'Back to Home'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (submitted) {
    return (
      <View style={styles.successContainer}>
        <Animated.View style={[styles.successBox, { transform: [{ scale: successScale }] }]}>
          <View style={styles.successIconWrapper}>
            <Ionicons name="shield-checkmark" size={100} color={COLORS.primary} />
          </View>
          <Text style={[styles.successText, lang === 'ur' && styles.urduText]}>
            {lang === 'ur' ? 'ڈسپیوٹ درج ہو گیا' : 'Dispute Logged'}
          </Text>
          
          <View style={styles.resolutionCard}>
            <Text style={[styles.resolutionTitle, lang === 'ur' && styles.urduSubtitle]}>
              {lang === 'ur' ? 'خودکار حل' : 'Automated Resolution'}
            </Text>
            <Text style={[styles.resolutionDesc, lang === 'ur' && styles.urduSubtitle]}>
              {lang === 'ur' ? 'آپ کا کیس ریویو ہو رہا ہے۔ ہم جلد ہی رابطہ کریں گے۔' : 'Your case is under review. We will contact you shortly.'}
            </Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, lang === 'ur' && styles.urduSubtitle]}>
              {lang === 'ur' ? 'ڈسپیوٹ آئی ڈی:' : 'Dispute ID:'}
            </Text>
            <Text style={styles.infoValue}>DSP-{Math.floor(Math.random() * 90000) + 10000}</Text>
          </View>

          <TouchableOpacity style={styles.homeButton} onPress={() => navigation.navigate('Home')}>
            <Text style={[styles.homeButtonText, lang === 'ur' && styles.urduText]}>
              {lang === 'ur' ? 'ہوم پر جائیں' : 'Back to Home'}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeContainer}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Text style={[styles.headerTitle, lang === 'ur' && styles.urduText]}>
              {lang === 'ur' ? 'شکایت درج کریں' : 'File a Dispute'}
            </Text>
            <Text style={[styles.headerDesc, lang === 'ur' && styles.urduSubtitle]}>
              {lang === 'ur' ? 'ہمیں افسوس ہے کہ آپ کا تجربہ برا رہا۔ براہ کرم ہمیں بتائیں کہ کیا غلط ہوا۔' : "We're sorry you had a bad experience. Please let us know what went wrong."}
            </Text>
          </View>

          <View style={styles.typeGrid}>
            {DISPUTE_TYPES.map(type => (
              <TouchableOpacity 
                key={type.id} 
                style={[styles.typeCard, selectedType === type.id && styles.typeCardSelected]}
                onPress={() => setSelectedType(type.id)}
              >
                <View style={[styles.typeIconWrapper, selectedType === type.id && { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                  <Ionicons 
                    name={type.icon as any} 
                    size={28} 
                    color={selectedType === type.id ? COLORS.white : COLORS.primary} 
                  />
                </View>
                <Text style={[styles.typeLabel, selectedType === type.id && styles.typeLabelSelected]}>
                  {type.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, lang === 'ur' && styles.urduSubtitle]}>
              {lang === 'ur' ? 'مسئلے کی تفصیل' : 'Describe the issue'}
            </Text>
            <TextInput 
              style={[styles.textInput, lang === 'ur' && styles.urduInput]}
              placeholder={lang === 'ur' ? 'مسئلہ بیان کریں...' : 'Describe the problem...'}
              multiline
              numberOfLines={4}
              value={description}
              onChangeText={setDescription}
              placeholderTextColor={COLORS.textMuted}
            />
          </View>

          <TouchableOpacity 
            style={[styles.submitButton, (!selectedType || !description) && styles.submitDisabled]}
            disabled={!selectedType || !description}
            onPress={handleSubmit}
          >
            <Text style={[styles.submitButtonText, lang === 'ur' && styles.urduText]}>
              {lang === 'ur' ? 'شکایت جمع کریں' : 'Submit Dispute'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeContainer: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { padding: SPACING.lg },
  header: { marginBottom: 32 },
  headerTitle: { fontSize: 32, fontWeight: '800', color: COLORS.danger, marginBottom: 12 },
  headerDesc: { fontSize: 16, color: COLORS.textMuted, fontWeight: '500', lineHeight: 24 },
  urduText: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl' },
  urduSubtitle: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl', fontSize: 14, lineHeight: 28 },
  
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 32 },
  typeCard: { 
    width: '48%', 
    backgroundColor: COLORS.white, 
    borderRadius: 24, 
    padding: 20, 
    alignItems: 'center', 
    borderWidth: 2, 
    borderColor: COLORS.border 
  },
  typeCardSelected: { backgroundColor: COLORS.primary, borderColor: COLORS.primary, ...SHADOWS.md },
  typeIconWrapper: { width: 56, height: 56, borderRadius: 28, backgroundColor: COLORS.surface, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  typeLabel: { fontSize: 13, fontWeight: '700', color: COLORS.text, textAlign: 'center' },
  typeLabelSelected: { color: COLORS.white },

  inputContainer: { width: '100%', marginBottom: 40 },
  inputLabel: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: 16 },
  textInput: { 
    backgroundColor: COLORS.white, 
    borderRadius: 24, 
    padding: 20, 
    fontSize: 18, 
    minHeight: 140, 
    textAlignVertical: 'top', 
    borderWidth: 2, 
    borderColor: COLORS.border,
    color: COLORS.text,
    fontWeight: '500'
  },
  urduInput: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl', textAlign: 'right', fontSize: 16 },

  submitButton: { 
    backgroundColor: COLORS.danger, 
    paddingVertical: 20, 
    borderRadius: 24, 
    alignItems: 'center', 
    ...SHADOWS.md 
  },
  submitDisabled: { opacity: 0.5 },
  submitButtonText: { color: COLORS.white, fontSize: 18, fontWeight: '700' },

  successContainer: { flex: 1, backgroundColor: COLORS.background, justifyContent: 'center', alignItems: 'center', padding: 24 },
  successBox: { backgroundColor: COLORS.white, borderRadius: 36, padding: 32, width: '100%', alignItems: 'center', ...SHADOWS.lg },
  successIconWrapper: { backgroundColor: COLORS.primaryLight, borderRadius: 60, width: 120, height: 120, alignItems: 'center', justifyContent: 'center' },
  successText: { fontSize: 28, fontWeight: '800', color: COLORS.text, marginTop: 24, marginBottom: 24 },
  resolutionCard: { backgroundColor: COLORS.surface, borderRadius: 24, padding: 24, width: '100%', marginBottom: 24, borderWidth: 1.5, borderColor: COLORS.border },
  resolutionTitle: { fontSize: 15, color: COLORS.primary, fontWeight: '700', marginBottom: 8 },
  resolutionDesc: { fontSize: 16, color: COLORS.text, fontWeight: '500', lineHeight: 24 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', paddingVertical: 16, borderTopWidth: 1.5, borderTopColor: COLORS.border },
  infoLabel: { color: COLORS.textMuted, fontSize: 16, fontWeight: '600' },
  infoValue: { color: COLORS.text, fontSize: 16, fontWeight: '800' },
  homeButton: { backgroundColor: COLORS.text, paddingVertical: 20, borderRadius: 24, width: '100%', alignItems: 'center', marginTop: 32, ...SHADOWS.md },
  homeButtonText: { color: COLORS.white, fontSize: 18, fontWeight: '700' },
  
  edgeContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32, backgroundColor: COLORS.background },
  warningIconWrapper: { backgroundColor: COLORS.warningLight, borderRadius: 60, width: 120, height: 120, alignItems: 'center', justifyContent: 'center' },
  edgeText: { fontSize: 22, textAlign: 'center', color: COLORS.text, fontWeight: '800', marginVertical: 32, lineHeight: 32 }
});
