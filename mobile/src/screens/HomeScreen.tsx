import React, { useState, useEffect, useRef } from 'react';
import { 
  StyleSheet, Text, View, TextInput, TouchableOpacity, 
  SafeAreaView, Modal, KeyboardAvoidingView, 
  ActivityIndicator, Platform, Pressable
} from 'react-native';
import { useLanguage } from '../context/LanguageContext';
import axios from 'axios';
import { API_URL } from '../config';
import { COLORS, SPACING, SHADOWS } from '../theme';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring, 
  withRepeat, 
  withTiming,
  interpolate,
  Extrapolate
} from 'react-native-reanimated';
import { audioPlayer } from '../utils/audioPlayer';

const Waveform = () => {
  return (
    <View style={styles.waveformContainer}>
      {[1, 2, 3, 4, 5].map((i) => (
        <WaveBar key={i} index={i} />
      ))}
    </View>
  );
};

const WaveBar = ({ index }: { index: number }) => {
  const height = useSharedValue(10);
  
  useEffect(() => {
    height.value = withRepeat(
      withTiming(15 + Math.random() * 25, { duration: 300 + Math.random() * 200 }),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    height: height.value,
  }));

  return <Animated.View style={[styles.waveBar, animatedStyle]} />;
};

const Ripple = ({ index, recordingState }: { index: number, recordingState: string }) => {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.5);

  useEffect(() => {
    if (recordingState === 'recording') {
      scale.value = withRepeat(
        withTiming(2, { duration: 1500, delay: index * 400 }),
        -1,
        false
      );
      opacity.value = withRepeat(
        withTiming(0, { duration: 1500, delay: index * 400 }),
        -1,
        false
      );
    } else {
      scale.value = 1;
      opacity.value = 0;
    }
  }, [recordingState]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return <Animated.View style={[styles.ripple, animatedStyle]} />;
};

const HomeScreen = ({ navigation }: any) => {
  const { t, lang, toggle } = useLanguage();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [recordingState, setRecordingState] = useState<'idle' | 'recording' | 'processing' | 'speaking'>('idle');
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  
  // Race-condition guards for voice recording
  const recordingRef = useRef<Audio.Recording | null>(null);
  const isPreparingRef = useRef<boolean>(false);

  const micScale = useSharedValue(1);
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    pulseScale.value = withRepeat(
      withTiming(1.05, { duration: 1500 }),
      -1,
      true
    );
  }, []);

  const startRecording = async () => {
    if (isPreparingRef.current || recordingRef.current) {
      console.log('Already preparing or recording');
      return;
    }
    isPreparingRef.current = true;
    try {
      const permission = await Audio.requestPermissionsAsync();
      if (permission.status !== 'granted') {
        isPreparingRef.current = false;
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      if (!isPreparingRef.current) {
        console.log('Recording start cancelled because touch was released early');
        return;
      }

      const { recording: newRecording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      
      recordingRef.current = newRecording;
      setRecording(newRecording);
      setRecordingState('recording');
      micScale.value = withSpring(1.25);
    } catch (err) {
      console.error('Failed to start recording', err);
      recordingRef.current = null;
      setRecording(null);
      setRecordingState('idle');
    } finally {
      isPreparingRef.current = false;
    }
  };

  const stopRecording = async () => {
    isPreparingRef.current = false;

    const activeRecording = recordingRef.current;
    if (!activeRecording) {
      console.log('No active recording to stop');
      return;
    }

    try {
      setRecordingState('processing');
      micScale.value = withSpring(1);
      
      recordingRef.current = null;
      setRecording(null);
      
      await activeRecording.stopAndUnloadAsync();
      const uri = activeRecording.getURI();

      const formData = new FormData();
      formData.append('audio', {
        uri,
        type: 'audio/m4a',
        name: 'recording.m4a',
      } as any);
      formData.append('user_lat', '33.6844');
      formData.append('user_lng', '73.0479');

      // Omit manual Content-Type header so Axios generates boundary automatically
      const response = await axios.post(`${API_URL}/voice/orchestrate`, formData);

      if (response.data.transcript) {
        let currentText = '';
        const fullText = response.data.transcript;
        for (let i = 0; i < fullText.length; i++) {
          currentText += fullText[i];
          setInput(currentText);
          await new Promise(r => setTimeout(r, 20));
        }
      }

      if (response.data.status === 'success' || response.data.status === 'clarification_needed') {
        setRecordingState('speaking');
        if (response.data.audio_url) {
          await audioPlayer.play(response.data.audio_url);
        }
        
        if (response.data.status === 'success') {
          navigation.navigate('Providers', { 
            query: response.data.transcript,
            providers: response.data.providers,
            serviceType: response.data.service_type
          });
        } else if (response.data.status === 'clarification_needed') {
            navigation.navigate('ConversationalBooking', {
                session_id: response.data.session_id || 'test-session',
                service_category: response.data.service_type || 'ac_technician',
                initial_question: response.data.question
            });
        }
      }
      
      setRecordingState('idle');
    } catch (err) {
      console.error('Failed to stop recording', err);
      setRecordingState('idle');
    }
  };

  const handleSearch = async () => {
    if (!input.trim()) return;
    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/orchestrate`, {
        user_input: input,
        user_lat: 33.6844,
        user_lng: 73.0479
      });
      setLoading(false);
      
      if (response.data.status === 'clarification_needed') {
        navigation.navigate('ConversationalBooking', {
            session_id: response.data.session_id || 'test-session',
            service_category: response.data.service_type || 'ac_technician',
            initial_question: response.data.question
        });
      } else if (response.data.status === 'success') {
        navigation.navigate('Providers', { 
          query: input,
          providers: response.data.providers,
          serviceType: response.data.service_type
        });
      }
    } catch (err) {
      setLoading(false);
      console.error(err);
    }
  };

  const micAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: micScale.value }],
    backgroundColor: recordingState === 'recording' ? COLORS.primary : COLORS.white,
    ...SHADOWS.md
  }));

  const pulseAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
    opacity: interpolate(pulseScale.value, [1, 1.05], [1, 0.7]),
  }));

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <View style={styles.content}>
          <View style={styles.topBar}>
             <View style={styles.logoRow}>
               <View style={styles.logoCircle}>
                  <Ionicons name="sparkles" size={24} color={COLORS.primary} />
               </View>
               <Text style={styles.logoText}>Khidmat Ai</Text>
             </View>
             <TouchableOpacity style={styles.langBadge} onPress={toggle}>
                <Ionicons name="language-outline" size={16} color={COLORS.primary} style={{ marginRight: 6 }} />
                <Text style={[styles.langText, lang === 'ur' && styles.urduText]}>
                  {lang === 'ur' ? 'اردو' : 'EN'}
                </Text>
             </TouchableOpacity>
          </View>

          <View style={styles.heroSection}>
            <Text style={[styles.title, lang === 'ur' && styles.urduTitle]}>
              {lang === 'ur' ? 'ہم آپ کی کیا مدد کر سکتے ہیں؟' : (t('home.heroTitle') || 'How can we help you today?')}
            </Text>
            <Text style={[styles.subtitle, lang === 'ur' && styles.urduSubtitle]}>
              {lang === 'ur' ? 'آپ کی ہر ضرورت کے لیے بہترین سروسز' : (t('home.heroSubtitle') || 'Top-rated services for your every need')}
            </Text>
          </View>

          <View style={styles.searchContainer}>
            <View style={styles.inputWrapper}>
              <Ionicons name="chatbubble-ellipses-outline" size={22} color={COLORS.primary} style={styles.inputIcon} />
              <TextInput 
                style={[styles.input, lang === 'ur' && styles.urduInput]}
                placeholder={lang === 'ur' ? 'اپنی ضرورت بتائیں...' : (t('home.searchPlaceholder') || 'What do you need help with?')}
                placeholderTextColor={COLORS.textMuted}
                value={input}
                onChangeText={setInput}
                multiline
                maxLength={200}
              />
            </View>
            
            <View style={styles.voiceSection}>
              <View style={styles.micContainer}>
                {[1, 2, 3].map(i => (
                  <Ripple key={i} index={i} recordingState={recordingState} />
                ))}
                
                <Pressable onPressIn={startRecording} onPressOut={stopRecording}>
                  <Animated.View style={[styles.micButton, micAnimatedStyle]}>
                    {recordingState === 'idle' && (
                      <Animated.View style={[styles.micIcon, pulseAnimatedStyle]}>
                        <Ionicons name="mic-outline" size={36} color={COLORS.primary} />
                      </Animated.View>
                    )}
                    {recordingState === 'recording' && <Waveform />}
                    {recordingState === 'processing' && <ActivityIndicator color={COLORS.primary} size="large" />}
                    {recordingState === 'speaking' && <Ionicons name="volume-high-outline" size={36} color={COLORS.primary} />}
                  </Animated.View>
                </Pressable>
              </View>
              
              <Text style={[styles.voiceLabel, lang === 'ur' && styles.urduSubtitle]}>
                {recordingState === 'idle' && (lang === 'ur' ? 'بولنے کے لیے بٹن دبائیں' : 'Press to Speak')}
                {recordingState === 'recording' && (lang === 'ur' ? 'سن رہا ہوں...' : 'Listening...')}
                {recordingState === 'processing' && (lang === 'ur' ? 'پراسیسنگ...' : 'Processing...')}
                {recordingState === 'speaking' && (lang === 'ur' ? 'بول رہا ہوں...' : 'Speaking...')}
              </Text>
            </View>

            <TouchableOpacity 
              style={[styles.button, !input.trim() && styles.buttonDisabled]}
              onPress={handleSearch}
              disabled={loading || !input.trim()}
            >
              {loading ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <View style={styles.buttonInner}>
                  <Text style={[styles.buttonText, lang === 'ur' && styles.urduText]}>
                    {lang === 'ur' ? 'آگے بڑھیں' : (t('common.continue') || 'CONTINUE')}
                  </Text>
                  <Ionicons name={lang === 'ur' ? 'arrow-back' : 'arrow-forward'} size={22} color={COLORS.white} />
                </View>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.quickTags}>
             {(lang === 'ur' ? ['اے سی', 'پلمبر', 'بجلی'] : ['AC', 'Plumber', 'Electrician']).map(tag => (
               <TouchableOpacity key={tag} style={styles.tag} onPress={() => setInput(tag)}>
                 <Text style={[styles.tagText, lang === 'ur' && styles.urduSubtitle]}>{tag}</Text>
               </TouchableOpacity>
             ))}
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingHorizontal: SPACING.lg, flex: 1, paddingTop: SPACING.md },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 40 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoCircle: { width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center' },
  logoText: { fontSize: 22, fontWeight: '900', color: COLORS.primary, letterSpacing: -0.5 },
  langBadge: { 
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white, 
    paddingHorizontal: 16, 
    paddingVertical: 10, 
    borderRadius: 16, 
    borderWidth: 1.5, 
    borderColor: COLORS.border,
    ...SHADOWS.sm
  },
  langText: { fontSize: 14, fontWeight: '800', color: COLORS.primary },
  urduText: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl' },
  heroSection: { marginBottom: 32 },
  title: { fontSize: 34, fontWeight: '800', color: COLORS.text, letterSpacing: -1, lineHeight: 42, marginBottom: 12 },
  urduTitle: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl', fontSize: 28, lineHeight: 52 },
  subtitle: { fontSize: 18, color: COLORS.textMuted, fontWeight: '600' },
  urduSubtitle: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl', fontSize: 15, lineHeight: 28 },
  searchContainer: { marginTop: 10 },
  inputWrapper: {
    backgroundColor: COLORS.white,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: COLORS.border,
    minHeight: 120,
    padding: 20,
    flexDirection: 'row',
    marginBottom: 24,
    ...SHADOWS.sm
  },
  inputIcon: { marginRight: 12, marginTop: 4 },
  input: {
    flex: 1,
    fontSize: 18,
    color: COLORS.text,
    textAlignVertical: 'top',
    fontWeight: '600',
  },
  urduInput: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl', textAlign: 'right', fontSize: 16 },
  voiceSection: { alignItems: 'center', marginBottom: 40 },
  micContainer: { width: 120, height: 120, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  micButton: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  micIcon: { alignItems: 'center', justifyContent: 'center' },
  ripple: {
    position: 'absolute',
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: COLORS.primary,
  },
  waveformContainer: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  waveBar: { width: 5, borderRadius: 2.5, backgroundColor: COLORS.primary },
  voiceLabel: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
  button: { 
    backgroundColor: COLORS.primary, 
    paddingVertical: 20, 
    paddingHorizontal: 24, 
    borderRadius: 24, 
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.lg,
  },
  buttonDisabled: { backgroundColor: COLORS.border, opacity: 0.6 },
  buttonInner: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  buttonText: { color: COLORS.white, fontSize: 18, fontWeight: '800', letterSpacing: 0.5 },
  quickTags: { flexDirection: 'row', gap: 12, marginTop: 32, flexWrap: 'wrap', justifyContent: 'center' },
  tag: { 
    paddingHorizontal: 20, 
    paddingVertical: 14, 
    borderRadius: 16, 
    backgroundColor: COLORS.white, 
    borderWidth: 1.5, 
    borderColor: COLORS.border,
    ...SHADOWS.sm 
  },
  tagText: { color: COLORS.text, fontWeight: '700', fontSize: 14 },
});

export default HomeScreen;
