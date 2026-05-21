import React, { useState, useRef } from 'react';
import { 
  View, Text, StyleSheet, TouchableOpacity, TextInput, 
  Animated, ScrollView, SafeAreaView, KeyboardAvoidingView 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useLanguage } from '../context/LanguageContext';

import { COLORS, SPACING, SHADOWS } from '../theme';

import { Platform } from 'react-native';

export default function FeedbackScreen({ route }: any) {
  const navigation = useNavigation<any>();
  const { t, lang } = useLanguage();
  const provider = route.params?.provider || { name: 'Muhammad Ali', rating: '4.8' };
  
  const [rating, setRating] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [comment, setComment] = useState('');
  
  const scaleAnims = useRef([...Array(5)].map(() => new Animated.Value(1))).current;
  const successScale = useRef(new Animated.Value(0)).current;

  const handleStarPress = (index: number) => {
    const newRating = index + 1;
    setRating(newRating);
    Animated.sequence([
      Animated.timing(scaleAnims[index], { toValue: 1.3, duration: 100, useNativeDriver: true }),
      Animated.spring(scaleAnims[index], { toValue: 1, friction: 3, useNativeDriver: true })
    ]).start();

    if (newRating <= 2) {
      setTimeout(() => {
        navigation.navigate('Dispute', { 
          booking_id: 'BK-' + Math.floor(Math.random() * 10000),
          type: 'quality_complaint',
          provider_name: provider.name
        });
      }, 1000);
    }
  };

  const handleSubmit = () => {
    setSubmitted(true);
    Animated.spring(successScale, { toValue: 1, friction: 5, useNativeDriver: true }).start();
  };

  if (submitted) {
    return (
      <View style={styles.successContainer}>
        <Animated.View style={[styles.successBox, { transform: [{ scale: successScale }] }]}>
          <View style={styles.successIconWrapper}>
            <Ionicons name="checkmark-circle" size={100} color={COLORS.success} />
          </View>
          <Text style={[styles.successText, lang === 'ur' && styles.urduText]}>
            {lang === 'ur' ? 'شکریہ!' : 'Thank You!'}
          </Text>
          <Text style={[styles.successSubtext, lang === 'ur' && styles.urduSubtitle]}>
            {lang === 'ur' ? 'آپ کی ریٹنگ اپ ڈیٹ ہو گئی ہے ✓' : 'Your rating has been updated ✓'}
          </Text>
          
          <View style={styles.scoreBumpCard}>
            <Text style={[styles.scoreBumpText, lang === 'ur' && styles.urduSubtitle]}>
              {lang === 'ur' ? `${provider.name} کا اسکور:` : `${provider.name}'s score:`}
            </Text>
            <View style={styles.scoreBumpRow}>
              <Text style={styles.oldScore}>{provider.rating}</Text>
              <Ionicons name="arrow-forward" size={24} color={COLORS.textMuted} style={{ marginHorizontal: 15 }} />
              <Text style={styles.newScore}>4.9</Text>
              <Ionicons name="trending-up" size={28} color={COLORS.success} style={{ marginLeft: 8 }} />
            </View>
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
              {lang === 'ur' ? 'رائے دیں' : 'Give Feedback'}
            </Text>
            <Text style={[styles.subTitle, lang === 'ur' && styles.urduSubtitle]}>
              {lang === 'ur' ? `${provider.name} کے ساتھ آپ کا تجربہ کیسا رہا؟` : `How was your experience with ${provider.name}?`}
            </Text>
          </View>
          
          <View style={styles.starContainer}>
            {[0, 1, 2, 3, 4].map(i => (
              <TouchableOpacity key={i} onPress={() => handleStarPress(i)} style={styles.starTouch}>
                <Animated.View style={{ transform: [{ scale: scaleAnims[i] }] }}>
                  <Ionicons 
                    name={i < rating ? 'star' : 'star-outline'} 
                    size={56} 
                    color={i < rating ? COLORS.warning : COLORS.border} 
                  />
                </Animated.View>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.inputContainer}>
            <Text style={[styles.inputLabel, lang === 'ur' && styles.urduSubtitle]}>
              {lang === 'ur' ? 'تبصرہ لکھیں' : 'Review (Urdu or English)'}
            </Text>
            <TextInput 
              style={[styles.textInput, lang === 'ur' && styles.urduInput]}
              placeholder={lang === 'ur' ? 'اپنا تجربہ شیئر کریں...' : 'Share your experience...'}
              value={comment}
              onChangeText={setComment}
              multiline
              numberOfLines={5}
              placeholderTextColor={COLORS.textMuted}
            />
          </View>

          <TouchableOpacity 
            style={[styles.submitButton, rating === 0 && { opacity: 0.5 }]} 
            disabled={rating === 0}
            onPress={handleSubmit}
          >
            <Text style={[styles.submitButtonText, lang === 'ur' && styles.urduText]}>
              {lang === 'ur' ? 'رائے جمع کریں' : 'Submit Feedback'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeContainer: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { padding: SPACING.lg, alignItems: 'center' },
  header: { alignItems: 'center', marginBottom: 40 },
  headerTitle: { fontSize: 32, fontWeight: '800', color: COLORS.primary, marginBottom: 12 },
  subTitle: { fontSize: 18, color: COLORS.textMuted, textAlign: 'center', fontWeight: '500', paddingHorizontal: 20 },
  urduText: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl' },
  urduSubtitle: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl', fontSize: 16, lineHeight: 28 },
  starContainer: { flexDirection: 'row', marginBottom: 48 },
  starTouch: { padding: 6 },
  inputContainer: { width: '100%', marginBottom: 48 },
  inputLabel: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: 16 },
  textInput: { 
    backgroundColor: COLORS.white, 
    borderRadius: 24, 
    padding: 20, 
    fontSize: 18, 
    minHeight: 160, 
    textAlignVertical: 'top', 
    borderWidth: 2, 
    borderColor: COLORS.border,
    color: COLORS.text,
    fontWeight: '500'
  },
  urduInput: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl', textAlign: 'right', fontSize: 16 },
  submitButton: { 
    width: '100%', 
    backgroundColor: COLORS.primary, 
    paddingVertical: 20, 
    borderRadius: 24, 
    alignItems: 'center', 
    ...SHADOWS.md 
  },
  submitButtonText: { color: COLORS.white, fontSize: 18, fontWeight: '700' },
  successContainer: { flex: 1, backgroundColor: COLORS.background, justifyContent: 'center', alignItems: 'center', padding: 24 },
  successBox: { backgroundColor: COLORS.white, borderRadius: 36, padding: 32, width: '100%', alignItems: 'center', ...SHADOWS.lg },
  successIconWrapper: { backgroundColor: COLORS.successLight, borderRadius: 60, width: 120, height: 120, alignItems: 'center', justifyContent: 'center' },
  successText: { fontSize: 32, fontWeight: '800', color: COLORS.text, marginTop: 24 },
  successSubtext: { fontSize: 18, color: COLORS.textMuted, marginTop: 12, textAlign: 'center', fontWeight: '500' },
  scoreBumpCard: { backgroundColor: COLORS.primaryLight, borderRadius: 24, padding: 24, marginTop: 40, width: '100%', alignItems: 'center' },
  scoreBumpText: { fontSize: 16, color: COLORS.primary, fontWeight: '700', marginBottom: 12 },
  scoreBumpRow: { flexDirection: 'row', alignItems: 'center' },
  oldScore: { fontSize: 28, fontWeight: '700', color: COLORS.textMuted, textDecorationLine: 'line-through' },
  newScore: { fontSize: 42, fontWeight: '800', color: COLORS.success },
  homeButton: { backgroundColor: COLORS.text, paddingVertical: 20, borderRadius: 24, width: '100%', alignItems: 'center', marginTop: 40, ...SHADOWS.md },
  homeButtonText: { color: COLORS.white, fontSize: 18, fontWeight: '700' }
});
