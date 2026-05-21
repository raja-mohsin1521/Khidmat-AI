import React, { useState, useEffect, useRef } from 'react';
import { 
  StyleSheet, Text, View, TextInput, TouchableOpacity, 
  SafeAreaView, ScrollView, ActivityIndicator, Platform,
  KeyboardAvoidingView
} from 'react-native';
import { useLanguage } from '../context/LanguageContext';
import axios from 'axios';
import { API_URL } from '../config';
import { COLORS, SHADOWS } from '../theme';
import { Ionicons } from '@expo/vector-icons';
import { audioPlayer } from '../utils/audioPlayer';
import { rtdb } from '../config/firebase';
import { ref, onValue } from 'firebase/database';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring, 
  withTiming,
  FadeInRight,
  FadeInLeft,
  Layout
} from 'react-native-reanimated';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  audio_url?: string;
}

const CountingText = ({ value }: { value: number }) => {
  return <Text style={styles.priceValue}>{value.toLocaleString()} PKR</Text>;
};

const ConversationalBookingScreen = ({ route, navigation }: any) => {
  const { session_id, service_category, initial_question } = route.params;
  const { t, lang } = useLanguage();
  
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'assistant', content: initial_question }
  ]);
  const [input, setInput] = useState('');
  const [currentStep, setCurrentStep] = useState(1);
  const [totalSteps, setTotalSteps] = useState(5);
  const [liveQuote, setLiveQuote] = useState(1200);
  const [loading, setLoading] = useState(false);
  const [readyToConfirm, setReadyToConfirm] = useState(false);
  const [summary, setSummary] = useState<any>(null);
  
  const scrollViewRef = useRef<ScrollView>(null);
  const progress = useSharedValue(0.2);

  useEffect(() => {
    const quoteRef = ref(rtdb, `live_quotes/${session_id}`);
    const unsubscribe = onValue(quoteRef, (snapshot) => {
      const data = snapshot.val();
      if (data && data.estimate) {
        setLiveQuote(data.estimate);
      }
    });

    return () => unsubscribe();
  }, [session_id]);

  useEffect(() => {
    progress.value = withSpring(currentStep / totalSteps);
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [currentStep, messages]);

  const handleSend = async (text: string) => {
    if (!text.trim()) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/voice/conversation-reply`, {
        session_id,
        answer: text
      });

      const data = response.data.reply;
      
      if (data.ready_to_confirm) {
        setReadyToConfirm(true);
        setSummary(data);
        const assistantMsg: Message = { 
          id: (Date.now() + 1).toString(), 
          role: 'assistant', 
          content: lang === 'ur' ? data.summary_ur : data.summary_en 
        };
        setMessages(prev => [...prev, assistantMsg]);
      } else {
        const assistantMsg: Message = { 
          id: (Date.now() + 1).toString(), 
          role: 'assistant', 
          content: lang === 'ur' ? data.next_question.text_ur : data.next_question.text_en,
          audio_url: data.question_audio_url
        };
        setMessages(prev => [...prev, assistantMsg]);
        setCurrentStep(prev => prev + 1);
        
        if (data.question_audio_url) {
          audioPlayer.play(data.question_audio_url);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));

  const renderInput = () => {
    if (readyToConfirm) return null;
    
    return (
      <View style={styles.inputSection}>
        <View style={styles.inputContainer}>
          <TextInput 
            style={[styles.chatInput, lang === 'ur' && styles.urduInput]}
            placeholder={lang === 'ur' ? "جواب لکھیں..." : "Type your answer..."}
            value={input}
            onChangeText={setInput}
            onSubmitEditing={() => handleSend(input)}
          />
          <TouchableOpacity style={styles.sendButton} onPress={() => handleSend(input)}>
            <Ionicons name="send" size={24} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name={lang === 'ur' ? 'arrow-forward' : 'arrow-back'} size={24} color={COLORS.text} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={[styles.headerTitle, lang === 'ur' && styles.urduText]}>
            {lang === 'ur' ? 'بکنگ کا عمل' : t('booking.conversationalTitle')}
          </Text>
          <Text style={[styles.headerSubtitle, lang === 'ur' && styles.urduSubtitle]}>
            {service_category.replace('_', ' ').toUpperCase()}
          </Text>
        </View>
        <View style={styles.stepContainer}>
          <Text style={styles.stepText}>{lang === 'ur' ? 'قدم' : t('booking.step')} {currentStep}/{totalSteps}</Text>
        </View>
      </View>
      
      <View style={styles.progressBarBg}>
        <Animated.View style={[styles.progressBarFill, progressStyle]} />
      </View>

      <View style={styles.priceCard}>
        <View>
          <Text style={[styles.priceLabel, lang === 'ur' && styles.urduSubtitle]}>
            {lang === 'ur' ? 'لائیو ریٹ:' : t('booking.liveQuote')}
          </Text>
          <CountingText value={liveQuote} />
        </View>
        <View style={styles.priceBadge}>
          <View style={styles.pulseDot} />
          <Text style={styles.priceBadgeText}>LIVE</Text>
        </View>
      </View>

      {/* Antigravity Trace Viewer */}
      <View style={styles.traceContainer}>
        <View style={styles.traceHeader}>
          <Ionicons name="analytics-outline" size={16} color={COLORS.primary} />
          <Text style={styles.traceHeaderText}>ANTIGRAVITY TRACE</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.traceScroll}>
           {summary?.trace?.map((t: any, i: number) => (
             <View key={i} style={styles.traceChip}>
                <Text style={styles.traceAgent}>{t.agent}</Text>
                <Text style={styles.traceAction} numberOfLines={1}>{t.reasoning}</Text>
             </View>
           ))}
           {!summary && (
             <Text style={styles.tracePlaceholder}>Awaiting agentic reasoning...</Text>
           )}
        </ScrollView>
      </View>

      <ScrollView 
        ref={scrollViewRef}
        style={styles.chatArea}
        contentContainerStyle={styles.chatContent}
        showsVerticalScrollIndicator={false}
      >
        {messages.map((msg) => (
          <Animated.View 
            key={msg.id} 
            entering={msg.role === 'user' ? FadeInRight : FadeInLeft}
            layout={Layout.springify()}
            style={[
              styles.messageWrapper,
              msg.role === 'user' ? styles.userWrapper : styles.aiWrapper
            ]}
          >
            {msg.role === 'assistant' && (
              <View style={styles.aiAvatar}>
                <Ionicons name="sparkles-outline" size={20} color={COLORS.primary} />
              </View>
            )}
            <View style={[
              styles.messageBubble,
              msg.role === 'user' ? styles.userBubble : styles.aiBubble
            ]}>
              <Text style={[
                styles.messageText,
                msg.role === 'user' ? styles.userText : styles.aiText,
                lang === 'ur' && styles.urduTextBubble
              ]}>{msg.content}</Text>
              
              {msg.audio_url && (
                <TouchableOpacity onPress={() => audioPlayer.play(msg.audio_url!)} style={styles.speakerIcon}>
                  <Ionicons name="volume-medium-outline" size={18} color={COLORS.primary} />
                </TouchableOpacity>
              )}
            </View>
          </Animated.View>
        ))}
        {loading && (
          <View style={styles.typingIndicator}>
            <ActivityIndicator size="small" color={COLORS.primary} />
            <Text style={[styles.typingText, lang === 'ur' && styles.urduSubtitle]}>
              {lang === 'ur' ? 'ماہرین جواب دے رہے ہیں...' : t('home.agentsWorking')}
            </Text>
          </View>
        )}
      </ScrollView>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        {renderInput()}
        
        {readyToConfirm && (
          <Animated.View style={styles.confirmSection}>
            <TouchableOpacity 
              style={styles.bookButton} 
              onPress={() => {
                alert('Booking Confirmed! 🎉');
                navigation.navigate('Tracking', { booking_id: 'KHI-12345' });
              }}
            >
              <Text style={[styles.bookButtonText, lang === 'ur' && styles.urduText]}>
                {lang === 'ur' ? 'بکنگ مکمل کریں' : t('booking.bookNow')}
              </Text>
              <Ionicons name="checkmark-circle-outline" size={22} color={COLORS.white} />
            </TouchableOpacity>
          </Animated.View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.surface },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingHorizontal: 20,
    paddingVertical: 16, 
    backgroundColor: COLORS.white, 
    borderBottomWidth: 1.5, 
    borderBottomColor: COLORS.border 
  },
  backButton: { width: 44, height: 44, borderRadius: 14, backgroundColor: COLORS.surface, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  headerTitleContainer: { flex: 1 },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text, letterSpacing: -0.2 },
  urduText: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl', fontSize: 16 },
  headerSubtitle: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 0.5 },
  urduSubtitle: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl', fontSize: 13, lineHeight: 24 },
  stepContainer: { backgroundColor: COLORS.primaryLight, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  stepText: { fontSize: 12, fontWeight: '800', color: COLORS.primary },
  progressBarBg: { height: 6, backgroundColor: COLORS.border, width: '100%' },
  progressBarFill: { height: 6, backgroundColor: COLORS.primary },
  priceCard: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    backgroundColor: COLORS.white, 
    margin: 20, 
    padding: 24, 
    borderRadius: 28,
    ...SHADOWS.md,
    borderWidth: 1.5,
    borderColor: 'rgba(0,0,0,0.02)'
  },
  traceContainer: {
    marginHorizontal: 20,
    marginBottom: 10,
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  traceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  traceHeaderText: {
    fontSize: 10,
    fontWeight: '900',
    color: COLORS.primary,
    letterSpacing: 1,
  },
  traceScroll: {
    flexDirection: 'row',
  },
  traceChip: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    minWidth: 120,
  },
  traceAgent: {
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
  },
  traceAction: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.text,
  },
  tracePlaceholder: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontStyle: 'italic',
  },
  priceLabel: { fontSize: 12, fontWeight: '800', color: COLORS.textMuted, marginBottom: 4, letterSpacing: 0.5 },
  priceValue: { fontSize: 26, fontWeight: '900', color: COLORS.text, letterSpacing: -0.5 },
  priceBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: COLORS.successLight, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  pulseDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.success },
  priceBadgeText: { fontSize: 10, fontWeight: '900', color: COLORS.success, letterSpacing: 1 },
  chatArea: { flex: 1 },
  chatContent: { padding: 20, paddingBottom: 100 },
  messageWrapper: { flexDirection: 'row', marginBottom: 20, maxWidth: '85%' },
  aiWrapper: { alignSelf: 'flex-start' },
  userWrapper: { alignSelf: 'flex-end', flexDirection: 'row-reverse' },
  aiAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  messageBubble: { padding: 16, borderRadius: 28, ...SHADOWS.sm },
  aiBubble: { backgroundColor: COLORS.white, borderTopLeftRadius: 6 },
  userBubble: { backgroundColor: COLORS.primary, borderTopRightRadius: 6 },
  messageText: { fontSize: 16, lineHeight: 24, fontWeight: '600' },
  urduTextBubble: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl', fontSize: 15, lineHeight: 28 },
  aiText: { color: COLORS.text },
  userText: { color: COLORS.white },
  speakerIcon: { position: 'absolute', right: 8, bottom: -24, backgroundColor: COLORS.white, padding: 6, borderRadius: 12, ...SHADOWS.md },
  typingIndicator: { flexDirection: 'row', alignItems: 'center', gap: 10, marginLeft: 56, marginBottom: 24 },
  typingText: { fontSize: 13, color: COLORS.textMuted, fontWeight: '700' },
  inputSection: { padding: 16, backgroundColor: COLORS.white, borderTopWidth: 1.5, borderTopColor: COLORS.border, paddingBottom: Platform.OS === 'ios' ? 36 : 16 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  chatInput: { flex: 1, backgroundColor: COLORS.surface, borderRadius: 24, paddingHorizontal: 18, paddingVertical: 14, fontSize: 16, fontWeight: '600' },
  urduInput: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl', textAlign: 'right', paddingTop: 6 },
  sendButton: { width: 52, height: 52, borderRadius: 26, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', ...SHADOWS.md },
  confirmSection: { padding: 20, backgroundColor: COLORS.white, borderTopWidth: 1.5, borderTopColor: COLORS.border, paddingBottom: Platform.OS === 'ios' ? 44 : 24 },
  bookButton: { backgroundColor: COLORS.primary, paddingVertical: 20, borderRadius: 24, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 12, ...SHADOWS.lg },
  bookButtonText: { color: COLORS.white, fontSize: 18, fontWeight: '800', letterSpacing: 0.5 }
});

export default ConversationalBookingScreen;
