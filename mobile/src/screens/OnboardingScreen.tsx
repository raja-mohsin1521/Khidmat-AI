import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, Dimensions, Animated, TouchableOpacity, Platform, SafeAreaView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLanguage } from '../context/LanguageContext';
import { COLORS, SPACING, SHADOWS } from '../theme';
import { Ionicons } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    title: 'Expert Help, Fast',
    subtitle: 'Find Pakistan’s top-rated professionals for your home and office needs.',
    icon: 'sparkles-outline'
  },
  {
    id: '2',
    title: 'AI Smart Search',
    subtitle: 'Our AI understands Urdu, Roman Urdu, and English to find exactly what you need.',
    icon: 'chatbubbles-outline'
  },
  {
    id: '3',
    title: 'Premium Quality',
    subtitle: 'Transparent pricing and verified experts with guaranteed service quality.',
    icon: 'shield-checkmark-outline'
  }
];

export const OnboardingScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { t, lang } = useLanguage();
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const slidesRef = useRef<FlatList>(null);

  const viewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems && viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  }).current;

  const viewConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  const completeOnboarding = async () => {
    await AsyncStorage.setItem('onboarding_completed', 'true');
    navigation.replace('Home');
  };

  const Slide = ({ item }: { item: any }) => (
    <View style={styles.slide}>
      <View style={styles.iconWrapper}>
        <View style={styles.iconContainer}>
          <Ionicons name={item.icon as any} size={width * 0.22} color={COLORS.primary} />
        </View>
        <View style={styles.iconDecoration} />
      </View>
      <View style={{ paddingHorizontal: 40, alignItems: 'center' }}>
        <Text style={[styles.title, lang === 'ur' && styles.urduText]}>
          {lang === 'ur' ? (item.id === '1' ? 'فوری ماہر مدد' : item.id === '2' ? 'سمارٹ تلاش' : 'اعلیٰ کوالٹی') : item.title}
        </Text>
        <Text style={[styles.subtitle, lang === 'ur' && styles.urduSubtitle]}>
          {lang === 'ur' ? (item.id === '1' ? 'گھر اور دفتر کے کاموں کے لیے پاکستان کے بہترین پروفیشنلز تلاش کریں۔' : item.id === '2' ? 'ہماری اے آئی اردو اور انگریزی سمجھتی ہے تاکہ آپ کی ضرورت پوری ہو۔' : 'شفاف قیمتیں اور تصدیق شدہ ماہرین کے ساتھ بہترین سروس کی ضمانت۔') : item.subtitle}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={SLIDES}
        renderItem={({ item }) => <Slide item={item} />}
        horizontal
        showsHorizontalScrollIndicator={false}
        pagingEnabled
        bounces={false}
        keyExtractor={(item) => item.id}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
          useNativeDriver: false,
        })}
        onViewableItemsChanged={viewableItemsChanged}
        viewabilityConfig={viewConfig}
        ref={slidesRef}
      />

      <View style={styles.footer}>
        <View style={styles.pagination}>
          {SLIDES.map((_, i) => {
            const inputRange = [(i - 1) * width, i * width, (i + 1) * width];
            const dotWidth = scrollX.interpolate({
              inputRange,
              outputRange: [10, 30, 10],
              extrapolate: 'clamp',
            });
            const opacity = scrollX.interpolate({
              inputRange,
              outputRange: [0.3, 1, 0.3],
              extrapolate: 'clamp',
            });
            const backgroundColor = scrollX.interpolate({
              inputRange,
              outputRange: [COLORS.border, COLORS.primary, COLORS.border],
              extrapolate: 'clamp',
            });
            return <Animated.View style={[styles.dot, { width: dotWidth, opacity, backgroundColor }]} key={i.toString()} />;
          })}
        </View>

        <View style={styles.buttonContainer}>
          {currentIndex < SLIDES.length - 1 ? (
            <View style={styles.navRow}>
              <TouchableOpacity style={styles.skip} onPress={completeOnboarding}>
                <Text style={[styles.skipText, lang === 'ur' && styles.urduSubtitle]}>
                  {lang === 'ur' ? 'چھوڑیں' : 'Skip'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.nextButton}
                onPress={() => slidesRef.current?.scrollToIndex({ index: currentIndex + 1 })}
              >
                <Text style={[styles.nextText, lang === 'ur' && styles.urduSubtitle]}>
                  {lang === 'ur' ? 'آگے' : 'Next'}
                </Text>
                <Ionicons name={lang === 'ur' ? 'arrow-back' : 'arrow-forward'} size={20} color={COLORS.white} />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity style={styles.getStarted} onPress={completeOnboarding}>
              <Text style={[styles.getStartedText, lang === 'ur' && styles.urduText]}>
                {lang === 'ur' ? 'شروع کریں' : 'Get Started'}
              </Text>
              <Ionicons name="rocket-outline" size={22} color={COLORS.white} style={{ marginLeft: 8 }} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  slide: { width, height: height * 0.65, justifyContent: 'center', alignItems: 'center' },
  iconWrapper: { marginBottom: 48, alignItems: 'center', justifyContent: 'center' },
  iconContainer: { 
    width: width * 0.48, 
    height: width * 0.48, 
    borderRadius: width * 0.24, 
    backgroundColor: COLORS.white, 
    alignItems: 'center', 
    justifyContent: 'center',
    zIndex: 2,
    ...SHADOWS.lg
  },
  iconDecoration: {
    position: 'absolute',
    width: width * 0.52,
    height: width * 0.52,
    borderRadius: width * 0.26,
    backgroundColor: COLORS.primaryLight,
    opacity: 0.5,
    zIndex: 1,
  },
  title: { fontSize: 32, fontWeight: '800', color: COLORS.text, textAlign: 'center', marginBottom: 16, letterSpacing: -0.5 },
  urduText: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl' },
  subtitle: { fontSize: 18, color: COLORS.textMuted, textAlign: 'center', lineHeight: 30, fontWeight: '500', paddingHorizontal: 10 },
  urduSubtitle: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl', fontSize: 16, lineHeight: 32 },
  
  footer: { height: height * 0.35, paddingHorizontal: 32, justifyContent: 'center' },
  pagination: { flexDirection: 'row', justifyContent: 'center', height: 10, marginBottom: 60 },
  dot: { height: 10, borderRadius: 5, marginHorizontal: 5 },
  
  buttonContainer: { width: '100%' },
  navRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nextButton: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: COLORS.primary, 
    paddingVertical: 16, 
    paddingHorizontal: 28, 
    borderRadius: 20, 
    gap: 10,
    ...SHADOWS.md
  },
  nextText: { fontSize: 18, fontWeight: '700', color: COLORS.white },
  skip: { padding: 12, minWidth: 44, minHeight: 44, justifyContent: 'center' },
  skipText: { fontSize: 16, color: COLORS.textMuted, fontWeight: '700' },
  
  getStarted: { 
    backgroundColor: COLORS.primary, 
    flexDirection: 'row',
    paddingVertical: 20, 
    paddingHorizontal: 50, 
    borderRadius: 24, 
    alignItems: 'center', 
    justifyContent: 'center',
    ...SHADOWS.lg 
  },
  getStartedText: { color: COLORS.white, fontSize: 20, fontWeight: '800', letterSpacing: 0.5 }
});
