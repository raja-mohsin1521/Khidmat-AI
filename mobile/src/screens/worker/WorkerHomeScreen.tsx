import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Switch, Animated } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, SHADOWS } from '../../theme';
import { useLanguage } from '../../context/LanguageContext';
import { useAuthStore } from '../../store/authStore';

const PENDING_JOBS = [
  { id: '1', service: 'Plumbing - Kitchen', quote: 1500, customer: 'Ahmad Khan', sector: 'F-8/4', time: 'Today, 2:00 PM' },
  { id: '2', service: 'AC Repair', quote: 3500, customer: 'Sajid Mehmood', sector: 'G-11/1', time: 'Today, 4:30 PM' }
];

export default function WorkerHomeScreen() {
  const navigation = useNavigation<any>();
  const { t, lang } = useLanguage();
  const { logout } = useAuthStore();
  const [isAvailable, setIsAvailable] = useState(true);
  const [earnings, setEarnings] = useState(0);
  const [pendingJobs, setPendingJobs] = useState(PENDING_JOBS);
  
  const earningsAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(earningsAnim, {
      toValue: 4500,
      duration: 1500,
      useNativeDriver: false,
    }).start();

    earningsAnim.addListener(({ value }) => {
      setEarnings(Math.floor(value));
    });
    return () => earningsAnim.removeAllListeners();
  }, []);

  const handleSwipeAction = (id: string, action: 'accept' | 'decline') => {
    setPendingJobs(prev => prev.filter(job => job.id !== id));
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, lang === 'ur' && styles.urduSubtitle]}>
            {lang === 'ur' ? 'خوش آمدید،' : 'Welcome back,'}
          </Text>
          <Text style={[styles.workerName, lang === 'ur' && styles.urduText]}>
            {lang === 'ur' ? 'محمد علی' : 'Muhammad Ali'}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={styles.toggleContainer}>
            <Text style={[styles.toggleText, { color: isAvailable ? COLORS.success : COLORS.textMuted }, lang === 'ur' && styles.urduSubtitle]}>
              {isAvailable ? (lang === 'ur' ? 'آن لائن' : 'Online') : (lang === 'ur' ? 'آف لائن' : 'Offline')}
            </Text>
            <Switch
              value={isAvailable}
              onValueChange={setIsAvailable}
              trackColor={{ false: COLORS.border, true: COLORS.success }}
              thumbColor={COLORS.white}
            />
          </View>
          <TouchableOpacity 
            onPress={logout}
            style={{ 
              padding: 8, 
              borderRadius: 12, 
              backgroundColor: COLORS.surface,
              borderWidth: 1,
              borderColor: COLORS.border,
            }}
          >
            <Ionicons name="log-out-outline" size={22} color={COLORS.danger} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: SPACING.lg }}>
        <TouchableOpacity style={styles.earningsCard} onPress={() => navigation.navigate('WorkerEarnings')}>
          <View style={styles.earningsHeader}>
            <Text style={[styles.earningsTitle, lang === 'ur' && styles.urduSubtitle]}>
              {lang === 'ur' ? 'آج کی کمائی' : "Today's Earnings"}
            </Text>
            <View style={styles.statsBadge}>
              <Ionicons name="trending-up" size={12} color={COLORS.success} />
              <Text style={styles.statsText}>+12%</Text>
            </View>
          </View>
          <Text style={styles.earningsAmount}>Rs {earnings.toLocaleString()}</Text>
          <View style={styles.earningsFooter}>
            <Text style={[styles.earningsSubtitle, lang === 'ur' && styles.urduSubtitle]}>
              {lang === 'ur' ? '3 کام مکمل ہو گئے' : '3 jobs completed'}
            </Text>
            <Ionicons name="chevron-forward" size={20} color={COLORS.white} />
          </View>
        </TouchableOpacity>

        <Text style={[styles.sectionTitle, lang === 'ur' && styles.urduText]}>
          {lang === 'ur' ? 'نئی درخواستیں' : 'Pending Requests'}
        </Text>
        {pendingJobs.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="notifications-off-outline" size={48} color={COLORS.textMuted} />
            <Text style={[styles.emptyText, lang === 'ur' && styles.urduSubtitle]}>
              {lang === 'ur' ? 'فی الحال کوئی درخواست نہیں ہے۔' : 'No pending requests right now.'}
            </Text>
          </View>
        ) : (
          pendingJobs.map(job => (
            <View key={job.id} style={styles.jobCard}>
              <View style={styles.jobHeader}>
                <Text style={[styles.jobService, lang === 'ur' && styles.urduSubtitle]}>{job.service}</Text>
                <Text style={styles.jobQuote}>Rs {job.quote}</Text>
              </View>
              <View style={styles.jobBody}>
                <View style={styles.jobInfoRow}>
                  <Ionicons name="person-outline" size={16} color={COLORS.primary} />
                  <Text style={[styles.jobInfoText, lang === 'ur' && styles.urduSubtitle]}>{job.customer}</Text>
                </View>
                <View style={styles.jobInfoRow}>
                  <Ionicons name="location-outline" size={16} color={COLORS.danger} />
                  <Text style={[styles.jobInfoText, lang === 'ur' && styles.urduSubtitle]}>{job.sector}</Text>
                </View>
                <View style={styles.jobInfoRow}>
                  <Ionicons name="time-outline" size={16} color={COLORS.warning} />
                  <Text style={[styles.jobInfoText, lang === 'ur' && styles.urduSubtitle]}>{job.time}</Text>
                </View>
              </View>

              <View style={styles.actionRow}>
                <TouchableOpacity style={[styles.actionBtn, styles.declineBtn]} onPress={() => handleSwipeAction(job.id, 'decline')}>
                  <Text style={[styles.declineText, lang === 'ur' && styles.urduSubtitle]}>
                    {lang === 'ur' ? 'رد کریں' : 'Decline'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actionBtn, styles.acceptBtn]} onPress={() => handleSwipeAction(job.id, 'accept')}>
                  <Text style={[styles.acceptText, lang === 'ur' && styles.urduSubtitle]}>
                    {lang === 'ur' ? 'قبول کریں' : 'Accept'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}

        <Text style={[styles.sectionTitle, { marginTop: 24 }, lang === 'ur' && styles.urduText]}>
          {lang === 'ur' ? 'آج کا شیڈول' : "Today's Schedule"}
        </Text>
        <View style={styles.scheduleContainer}>
          <View style={styles.scheduleBlock}>
            <View style={styles.timeCol}>
              <Text style={styles.timeText}>09:00 AM</Text>
              <View style={styles.timeDot} />
              <View style={styles.timeLine} />
            </View>
            <View style={[styles.eventBlock, { backgroundColor: COLORS.successLight, borderLeftColor: COLORS.success, borderLeftWidth: 4 }]}>
              <Text style={[styles.eventTitle, { color: COLORS.success }]}>Plumbing - G-11</Text>
              <Text style={styles.eventStatus}>Completed ✓</Text>
            </View>
          </View>

          <View style={styles.scheduleBlock}>
            <View style={styles.timeCol}>
              <Text style={styles.timeText}>11:30 AM</Text>
              <View style={[styles.timeDot, { backgroundColor: COLORS.primary }]} />
            </View>
            <View style={[styles.eventBlock, { backgroundColor: COLORS.primaryLight, borderLeftColor: COLORS.primary, borderLeftWidth: 4 }]}>
              <Text style={[styles.eventTitle, { color: COLORS.primary }]}>AC Repair - F-8</Text>
              <Text style={[styles.eventStatus, { color: COLORS.primary }]}>Upcoming ⏳</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingHorizontal: SPACING.lg, 
    paddingVertical: SPACING.md, 
    backgroundColor: COLORS.white, 
    ...SHADOWS.sm 
  },
  greeting: { fontSize: 14, color: COLORS.textMuted, fontWeight: '600' },
  workerName: { fontSize: 22, fontWeight: '700', color: COLORS.text },
  urduText: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl' },
  urduSubtitle: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl', fontSize: 14 },
  toggleContainer: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  toggleText: { fontSize: 14, fontWeight: '700' },
  
  earningsCard: { backgroundColor: COLORS.primary, borderRadius: 24, padding: 24, marginBottom: 24, ...SHADOWS.lg },
  earningsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  earningsTitle: { color: 'rgba(255,255,255,0.9)', fontSize: 15, fontWeight: '600' },
  statsBadge: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 4 },
  statsText: { color: COLORS.white, fontSize: 12, fontWeight: '700' },
  earningsAmount: { color: COLORS.white, fontSize: 40, fontWeight: '800', marginBottom: 20 },
  earningsFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.15)', paddingTop: 16 },
  earningsSubtitle: { color: COLORS.white, fontSize: 14, fontWeight: '600' },

  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text, marginBottom: 16 },
  emptyContainer: { alignItems: 'center', paddingVertical: 40, backgroundColor: COLORS.white, borderRadius: 24, ...SHADOWS.sm },
  emptyText: { color: COLORS.textMuted, fontSize: 14, marginTop: 12, fontWeight: '600' },

  jobCard: { backgroundColor: COLORS.white, borderRadius: 24, padding: 20, marginBottom: 16, ...SHADOWS.md },
  jobHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  jobService: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  jobQuote: { fontSize: 20, fontWeight: '800', color: COLORS.primary },
  jobBody: { gap: 10 },
  jobInfoRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  jobInfoText: { fontSize: 14, color: COLORS.text, fontWeight: '600' },
  actionRow: { flexDirection: 'row', gap: 12, marginTop: 24 },
  actionBtn: { flex: 1, paddingVertical: 14, borderRadius: 16, alignItems: 'center' },
  declineBtn: { backgroundColor: COLORS.surface },
  declineText: { color: COLORS.danger, fontWeight: '700' },
  acceptBtn: { backgroundColor: COLORS.primary, ...SHADOWS.sm },
  acceptText: { color: COLORS.white, fontWeight: '700' },

  scheduleContainer: { backgroundColor: COLORS.white, borderRadius: 24, padding: 20, ...SHADOWS.sm },
  scheduleBlock: { flexDirection: 'row', marginBottom: 12 },
  timeCol: { width: 75, alignItems: 'center', paddingRight: 12 },
  timeText: { fontSize: 11, color: COLORS.textMuted, fontWeight: '700', marginBottom: 6 },
  timeDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.success, zIndex: 2 },
  timeLine: { width: 2, flex: 1, backgroundColor: COLORS.border, position: 'absolute', top: 30 },
  eventBlock: { flex: 1, padding: 16, borderRadius: 20 },
  eventTitle: { fontSize: 15, fontWeight: '700', marginBottom: 4 },
  eventStatus: { fontSize: 12, fontWeight: '700', opacity: 0.8 }
});

