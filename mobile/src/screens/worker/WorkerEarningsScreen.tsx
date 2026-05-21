import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, SHADOWS } from '../../theme';
import { useLanguage } from '../../context/LanguageContext';

const WEEK_DATA = [
  { day: 'Mon', height: 40 },
  { day: 'Tue', height: 80 },
  { day: 'Wed', height: 60 },
  { day: 'Thu', height: 100 },
  { day: 'Fri', height: 50 },
  { day: 'Sat', height: 110 },
  { day: 'Sun', height: 30 }
];

const PENDING_PAYMENTS = [
  { id: '1', service: 'AC Maintenance', status: 'Verifying completion', amount: 4500 },
  { id: '2', service: 'Deep House Cleaning', status: 'Under review', amount: 12500 }
];

const COMPLETED_JOBS = [
  { id: '1', service: 'Electrical Repair', customer: 'Sajid Mahmood', date: 'Today, 11:30 AM', amount: 3500 },
  { id: '2', service: 'Kitchen Plumbing', customer: 'Ayesha Khan', date: 'Today, 9:15 AM', amount: 2000 }
];

export default function WorkerEarningsScreen() {
  const navigation = useNavigation<any>();
  const { t, lang } = useLanguage();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name={lang === 'ur' ? 'arrow-forward' : 'arrow-back'} size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, lang === 'ur' && styles.urduText]}>
          {lang === 'ur' ? 'کمائی' : 'Earnings'}
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: SPACING.lg }} showsVerticalScrollIndicator={false}>
        {/* Weekly Total */}
        <View style={styles.summaryCard}>
          <Text style={[styles.summaryLabel, lang === 'ur' && styles.urduSubtitle]}>
            {lang === 'ur' ? 'اس ہفتے کی کل کمائی' : "This Week's Earnings"}
          </Text>
          <Text style={styles.summaryTotal}>Rs 17,000</Text>
          <View style={styles.chartContainer}>
            {WEEK_DATA.map((item, index) => (
              <View key={index} style={styles.barCol}>
                <View style={[styles.bar, { height: item.height }]} />
                <Text style={styles.barLabel}>{item.day}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Pending Payments */}
        <Text style={[styles.sectionTitle, lang === 'ur' && styles.urduText]}>
          {lang === 'ur' ? 'بقایا ادائیگیاں' : 'Pending Payments'}
        </Text>
        {PENDING_PAYMENTS.map(payment => (
          <View key={payment.id} style={styles.paymentCard}>
            <View style={styles.iconCircle}>
              <Ionicons name="time-outline" size={24} color={COLORS.warning} />
            </View>
            <View style={styles.paymentInfo}>
              <Text style={[styles.paymentService, lang === 'ur' && styles.urduSubtitle]}>{payment.service}</Text>
              <Text style={[styles.paymentStatus, lang === 'ur' && styles.urduSubtitle]}>{payment.status}</Text>
            </View>
            <Text style={styles.paymentAmount}>Rs {payment.amount}</Text>
          </View>
        ))}

        {/* Completed Jobs */}
        <Text style={[styles.sectionTitle, { marginTop: 24 }, lang === 'ur' && styles.urduText]}>
          {lang === 'ur' ? 'آج کے مکمل کام' : 'Completed Jobs (Today)'}
        </Text>
        {COMPLETED_JOBS.map(job => (
          <View key={job.id} style={styles.jobCard}>
            <View style={[styles.iconCircle, { backgroundColor: COLORS.successLight }]}>
              <Ionicons name="checkmark-circle-outline" size={24} color={COLORS.success} />
            </View>
            <View style={styles.paymentInfo}>
              <Text style={[styles.paymentService, lang === 'ur' && styles.urduSubtitle]}>{job.service}</Text>
              <Text style={[styles.paymentStatus, lang === 'ur' && styles.urduSubtitle]}>{job.customer} • {job.date}</Text>
            </View>
            <Text style={[styles.paymentAmount, { color: COLORS.success }]}>+Rs {job.amount}</Text>
          </View>
        ))}
      </ScrollView>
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
  urduSubtitle: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl', fontSize: 14 },
  
  summaryCard: { backgroundColor: COLORS.primary, borderRadius: 24, padding: 24, marginBottom: 32, ...SHADOWS.lg },
  summaryLabel: { color: 'rgba(255,255,255,0.9)', fontSize: 15, fontWeight: '600', marginBottom: 12, textAlign: 'center' },
  summaryTotal: { color: COLORS.white, fontSize: 48, fontWeight: '800', marginBottom: 40, textAlign: 'center' },
  
  chartContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 140, paddingHorizontal: 10 },
  barCol: { alignItems: 'center', width: 34 },
  bar: { width: 14, backgroundColor: COLORS.white, borderRadius: 7, opacity: 0.95, marginBottom: 10 },
  barLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 12, fontWeight: '700' },

  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: 16 },
  
  paymentCard: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: COLORS.white, 
    padding: 20, 
    borderRadius: 24, 
    marginBottom: 16, 
    ...SHADOWS.sm, 
    borderWidth: 1.5, 
    borderColor: COLORS.warningLight 
  },
  jobCard: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: COLORS.white, 
    padding: 20, 
    borderRadius: 24, 
    marginBottom: 16, 
    ...SHADOWS.sm 
  },
  
  iconCircle: { width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.warningLight, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  paymentInfo: { flex: 1 },
  paymentService: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: 4 },
  paymentStatus: { fontSize: 13, color: COLORS.textMuted, fontWeight: '600' },
  paymentAmount: { fontSize: 16, fontWeight: '800', color: COLORS.text },
});
