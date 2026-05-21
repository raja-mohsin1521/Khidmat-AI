import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform, Linking } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, SHADOWS } from '../../theme';
import { useLanguage } from '../../context/LanguageContext';

export default function WorkerJobDetailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { t, lang } = useLanguage();
  const { booking_id = 'BKG-123' } = route.params || {};

  const [statusIndex, setStatusIndex] = useState(0);
  
  const statusSequence = [
    { 
      label_en: 'Mark as Arrived', 
      label_ur: 'پہنچنے کی اطلاع دیں', 
      next: 'Arrived' 
    },
    { 
      label_en: 'Start Service', 
      label_ur: 'کام شروع کریں', 
      next: 'In Progress' 
    },
    { 
      label_en: 'Complete Service', 
      label_ur: 'کام مکمل کریں', 
      next: 'Completed' 
    },
  ];

  const handleAction = () => {
    if (statusIndex < statusSequence.length) {
      setStatusIndex(prev => prev + 1);
    }
    if (statusIndex === statusSequence.length - 1) {
      navigation.goBack();
    }
  };

  const openMaps = () => {
    const scheme = Platform.select({ ios: 'maps:0,0?q=', android: 'geo:0,0?q=' });
    const latLng = '33.6844,73.0479';
    const label = 'Customer Location';
    const url = Platform.select({
      ios: `${scheme}${label}@${latLng}`,
      android: `${scheme}${latLng}(${label})`
    });
    if (url) Linking.openURL(url);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name={lang === 'ur' ? 'arrow-forward' : 'arrow-back'} size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, lang === 'ur' && styles.urduText]}>
          {lang === 'ur' ? 'کام کی تفصیلات' : 'Job Details'}
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: SPACING.lg }} showsVerticalScrollIndicator={false}>
        
        {/* Customer Card */}
        <View style={styles.card}>
          <Text style={[styles.sectionLabel, lang === 'ur' && styles.urduSubtitle]}>
            {lang === 'ur' ? 'گاہک کی معلومات' : 'Customer Info'}
          </Text>
          <View style={styles.infoRow}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarText}>A</Text>
            </View>
            <View style={styles.infoTextContainer}>
              <Text style={[styles.infoName, lang === 'ur' && styles.urduSubtitle]}>Ahmad Khan</Text>
              <Text style={styles.infoSub}>+92 3XX XXXXXXX</Text>
            </View>
          </View>
          <View style={styles.addressRow}>
            <Ionicons name="location-outline" size={20} color={COLORS.danger} />
            <Text style={[styles.addressText, lang === 'ur' && styles.urduSubtitle]}>House 45, Street 12, Sector F-8/4, Islamabad</Text>
          </View>
          
          <View style={styles.actionButtonsRow}>
            <TouchableOpacity style={styles.actionBtn} onPress={openMaps}>
              <Ionicons name="navigate-circle-outline" size={24} color={COLORS.primary} />
              <Text style={[styles.actionBtnText, lang === 'ur' && styles.urduSubtitle]}>
                {lang === 'ur' ? 'راستہ دیکھیں' : 'Navigate'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('Chat', { booking_id, workerName: 'Ahmad Khan' })}>
              <Ionicons name="chatbubbles-outline" size={24} color={COLORS.primary} />
              <Text style={[styles.actionBtnText, lang === 'ur' && styles.urduSubtitle]}>
                {lang === 'ur' ? 'چیٹ کریں' : 'Chat'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Service Details */}
        <View style={styles.card}>
          <Text style={[styles.sectionLabel, lang === 'ur' && styles.urduSubtitle]}>
            {lang === 'ur' ? 'سروس کی تفصیلات' : 'Service Details'}
          </Text>
          <Text style={[styles.serviceTitle, lang === 'ur' && styles.urduSubtitle]}>AC Repair (Split 1.5 Ton)</Text>
          
          <View style={styles.qaContainer}>
            <View style={styles.qaItem}>
              <Text style={[styles.qText, lang === 'ur' && styles.urduSubtitle]}>{lang === 'ur' ? 'مسئلہ' : 'Issue Description'}</Text>
              <Text style={[styles.aText, lang === 'ur' && styles.urduSubtitle]}>
                {lang === 'ur' ? 'کولنگ نہیں ہو رہی ہے، پنکھا چل رہا ہے۔' : 'Cooling nahi ho rahi hai, fan chal raha hai.'}
              </Text>
            </View>
            <View style={[styles.qaItem, { borderLeftColor: COLORS.danger }]}>
              <Text style={[styles.qText, lang === 'ur' && styles.urduSubtitle]}>{lang === 'ur' ? 'فوری ضرورت' : 'Urgency'}</Text>
              <Text style={[styles.aText, { color: COLORS.danger }, lang === 'ur' && styles.urduSubtitle]}>
                {lang === 'ur' ? 'بہت ضروری (آج ہی چاہیے)' : 'High (Needs it today)'}
              </Text>
            </View>
            <View style={[styles.qaItem, { borderLeftColor: COLORS.success }]}>
              <Text style={[styles.qText, lang === 'ur' && styles.urduSubtitle]}>{lang === 'ur' ? 'ایکسس' : 'Access to Unit'}</Text>
              <Text style={[styles.aText, lang === 'ur' && styles.urduSubtitle]}>
                {lang === 'ur' ? 'گراؤنڈ فلور آؤٹر یونٹ' : 'Ground floor outer unit'}
              </Text>
            </View>
          </View>
        </View>

        {/* Pricing */}
        <View style={styles.card}>
          <Text style={[styles.sectionLabel, lang === 'ur' && styles.urduSubtitle]}>
            {lang === 'ur' ? 'ادائیگی کا خلاصہ' : 'Payment Summary'}
          </Text>
          <View style={styles.priceRow}>
            <Text style={[styles.priceLabel, lang === 'ur' && styles.urduSubtitle]}>{lang === 'ur' ? 'بنیادی رقم' : 'Base Quote'}</Text>
            <Text style={styles.priceValue}>Rs 1,500</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={[styles.priceLabel, lang === 'ur' && styles.urduSubtitle]}>{lang === 'ur' ? 'پلیٹ فارم فیس' : 'Platform Fee (10%)'}</Text>
            <Text style={[styles.priceValue, { color: COLORS.danger }]}>- Rs 150</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={[styles.totalLabel, lang === 'ur' && styles.urduSubtitle]}>{lang === 'ur' ? 'آپ کی کمائی' : 'Your Earnings'}</Text>
            <Text style={styles.totalValue}>Rs 1,350</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomFooter}>
        {statusIndex < statusSequence.length ? (
          <TouchableOpacity style={styles.mainActionBtn} onPress={handleAction}>
            <Text style={[styles.mainActionText, lang === 'ur' && styles.urduSubtitle]}>
              {lang === 'ur' ? statusSequence[statusIndex].label_ur : statusSequence[statusIndex].label_en}
            </Text>
          </TouchableOpacity>
        ) : (
          <View style={[styles.mainActionBtn, { backgroundColor: COLORS.success }]}>
            <Text style={[styles.mainActionText, lang === 'ur' && styles.urduSubtitle]}>
              {lang === 'ur' ? 'کام مکمل ہو گیا ✓' : 'Job Completed ✓'}
            </Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingHorizontal: SPACING.lg, 
    paddingVertical: SPACING.md, 
    backgroundColor: COLORS.white, 
    ...SHADOWS.sm 
  },
  backButton: { 
    width: 44, 
    height: 44, 
    borderRadius: 12, 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginRight: 12,
    backgroundColor: COLORS.surface
  },
  headerTitle: { fontSize: 20, fontWeight: '700', color: COLORS.text },
  urduText: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl' },
  urduSubtitle: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl', fontSize: 14, lineHeight: 24 },

  card: { backgroundColor: COLORS.white, borderRadius: 24, padding: 20, marginBottom: 16, ...SHADOWS.sm },
  sectionLabel: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16 },
  
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  avatarCircle: { width: 56, height: 56, borderRadius: 28, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  avatarText: { fontSize: 24, fontWeight: '800', color: COLORS.primary },
  infoTextContainer: { flex: 1 },
  infoName: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: 4 },
  infoSub: { fontSize: 14, color: COLORS.textMuted, fontWeight: '600' },
  
  addressRow: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: COLORS.surface, padding: 16, borderRadius: 16, marginBottom: 20 },
  addressText: { flex: 1, fontSize: 14, color: COLORS.text, lineHeight: 22, marginLeft: 10, fontWeight: '500' },

  actionButtonsRow: { flexDirection: 'row', gap: 12 },
  actionBtn: { 
    flex: 1, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    backgroundColor: COLORS.white, 
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    paddingVertical: 14, 
    borderRadius: 16, 
    gap: 8,
    ...SHADOWS.sm
  },
  actionBtnText: { color: COLORS.primary, fontWeight: '700', fontSize: 14 },

  serviceTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: 20 },
  qaContainer: { gap: 16 },
  qaItem: { borderLeftWidth: 4, borderLeftColor: COLORS.primary, paddingLeft: 16, paddingVertical: 4 },
  qText: { fontSize: 13, color: COLORS.textMuted, fontWeight: '700', marginBottom: 4 },
  aText: { fontSize: 15, color: COLORS.text, fontWeight: '600' },

  priceRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
  priceLabel: { fontSize: 15, color: COLORS.textMuted, fontWeight: '600' },
  priceValue: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  totalRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    borderTopWidth: 1.5, 
    borderTopColor: COLORS.border, 
    paddingTop: 16, 
    marginTop: 8 
  },
  totalLabel: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  totalValue: { fontSize: 20, fontWeight: '800', color: COLORS.primary },

  bottomFooter: { 
    paddingHorizontal: SPACING.lg, 
    paddingVertical: SPACING.lg, 
    backgroundColor: COLORS.white, 
    borderTopWidth: 1, 
    borderTopColor: COLORS.border, 
    paddingBottom: Platform.OS === 'ios' ? 40 : 24 
  },
  mainActionBtn: { 
    backgroundColor: COLORS.primary, 
    paddingVertical: 18, 
    borderRadius: 20, 
    alignItems: 'center',
    ...SHADOWS.md
  },
  mainActionText: { color: COLORS.white, fontSize: 18, fontWeight: '700' }
});

