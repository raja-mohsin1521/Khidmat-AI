import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform, SafeAreaView } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, SHADOWS } from '../theme';
import { db as firestore } from '../config/firebase';
import { collection, query, where, orderBy, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';

const formatTime = (timestamp: any) => {
  if (!timestamp) return '';
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

import { useLanguage } from '../context/LanguageContext';

const MessageBubble = ({ message, isOwn }: any) => {
  const { lang } = useLanguage();
  const isUrdu = /[\u0600-\u06FF]/.test(message.content);
  
  return (
    <View style={[styles.bubble, isOwn ? styles.bubbleOwn : styles.bubbleOther]}>
      <Text style={[
        styles.messageText, 
        isOwn ? { color: COLORS.white } : { color: COLORS.text },
        isUrdu && styles.urduText
      ]}>
        {message.content}
      </Text>
      {message.translated_content ? (
        <View style={[styles.translationBadge, isOwn ? styles.translationBadgeOwn : styles.translationBadgeOther]}>
          <Ionicons name="language-outline" size={16} color={isOwn ? 'rgba(255,255,255,0.9)' : COLORS.primary} />
          <Text style={[
            styles.translationText, 
            isOwn ? { color: 'rgba(255,255,255,0.95)' } : { color: COLORS.textMuted },
            !isUrdu && styles.urduSubtitle
          ]}>
            {message.translated_content}
          </Text>
        </View>
      ) : null}
      <View style={styles.bubbleFooter}>
        <Text style={[styles.timestamp, isOwn ? { color: 'rgba(255,255,255,0.8)' } : { color: COLORS.textMuted }]}>
          {formatTime(message.timestamp || Date.now())}
        </Text>
        {isOwn && (
          <Ionicons 
            name={message.read ? "checkmark-done" : "checkmark"} 
            size={16} 
            color={message.read ? COLORS.successLight : 'rgba(255,255,255,0.8)'} 
          />
        )}
      </View>
    </View>
  );
};

export default function ChatScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { booking_id = 'TEST_ID', workerName = 'Muhammad Ali', serviceType = 'AC Repair' } = route.params || {};
  const { t, lang } = useLanguage();
  
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState('');
  const flatListRef = useRef<FlatList>(null);
  
  const currentUid = 'cust123';
  
  useEffect(() => {
    try {
      const q = query(
        collection(firestore, `chat_rooms/${booking_id}/messages`),
        orderBy('timestamp', 'asc')
      );
      
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setMessages(msgs);
      });
      return () => unsubscribe();
    } catch (e) {
      setMessages([
        { id: '1', content: 'بھائی کب تک پہنچیں گے؟', sender_uid: 'cust123', timestamp: Date.now() - 60000, translated_content: 'Brother, when will you arrive?' },
        { id: '2', content: 'I will be there in 15 minutes', sender_uid: 'work123', timestamp: Date.now() - 30000, translated_content: '۱۵ منٹ میں پہنچ جاؤں گا' }
      ]);
    }
  }, [booking_id]);

  const sendMessage = async () => {
    if (!inputText.trim()) return;

    const newMsg = {
      id: Math.random().toString(),
      content: inputText.trim(),
      sender_uid: currentUid,
      sender_role: 'customer',
      timestamp: Date.now(),
      read: false
    };

    setMessages(prev => [...prev, newMsg]);
    setInputText('');
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);

    try {
      await addDoc(collection(firestore, `chat_rooms/${booking_id}/messages`), {
        ...newMsg,
        timestamp: serverTimestamp()
      });
    } catch (e) {
      console.log('Failed to send real message (using mocked mode)', e);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name={lang === 'ur' ? 'arrow-forward' : 'arrow-back'} size={24} color={COLORS.text} />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={[styles.headerName, lang === 'ur' && styles.urduText]}>{workerName}</Text>
          <View style={[styles.statusRow, lang === 'ur' && { flexDirection: 'row-reverse' }]}>
            <View style={styles.onlineDot} />
            <Text style={[styles.headerService, lang === 'ur' && styles.urduSubtitle]}>
              {serviceType} {lang === 'ur' ? 'ماہر' : 'Provider'} • {lang === 'ur' ? 'آن لائن' : 'Online'}
            </Text>
          </View>
        </View>
        <TouchableOpacity style={styles.callButton}>
          <Ionicons name="call-outline" size={24} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView 
        style={styles.keyboardView} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <MessageBubble message={item} isOwn={item.sender_uid === currentUid} />
          )}
          contentContainerStyle={styles.messageList}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
          showsVerticalScrollIndicator={false}
        />

        <View style={styles.inputContainer}>
          <TouchableOpacity style={styles.voiceButton}>
            <Ionicons name="mic-outline" size={24} color={COLORS.primary} />
          </TouchableOpacity>
          <View style={styles.inputWrapper}>
            <TextInput
              style={[styles.input, lang === 'ur' && styles.urduInput]}
              placeholder={lang === 'ur' ? "پیغام لکھیں..." : "Type message..."}
              value={inputText}
              onChangeText={setInputText}
              multiline
              placeholderTextColor={COLORS.textMuted}
            />
          </View>
          <TouchableOpacity 
            style={[styles.sendButton, !inputText.trim() && { opacity: 0.5, backgroundColor: COLORS.border }]} 
            onPress={sendMessage}
            disabled={!inputText.trim()}
          >
            <Ionicons name="send" size={22} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.surface },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingHorizontal: 20, 
    paddingVertical: 16, 
    backgroundColor: COLORS.white,
    borderBottomWidth: 1.5,
    borderColor: COLORS.border,
    zIndex: 10,
    ...SHADOWS.sm
  },
  backButton: { width: 44, height: 44, borderRadius: 14, backgroundColor: COLORS.surface, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  headerInfo: { flex: 1 },
  headerName: { fontSize: 18, fontWeight: '800', color: COLORS.text, letterSpacing: -0.2 },
  urduText: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl', fontSize: 16 },
  urduSubtitle: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl', fontSize: 13, lineHeight: 24 },
  statusRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  onlineDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.success, marginRight: 6, borderWidth: 2, borderColor: COLORS.white },
  headerService: { fontSize: 13, color: COLORS.textMuted, fontWeight: '700' },
  callButton: { width: 44, height: 44, borderRadius: 14, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center' },
  
  keyboardView: { flex: 1 },
  messageList: { padding: 20, paddingBottom: 24 },
  
  bubble: {
    maxWidth: '82%',
    padding: 16,
    borderRadius: 28,
    marginBottom: 16,
    ...SHADOWS.sm
  },
  bubbleOwn: {
    backgroundColor: COLORS.primary,
    alignSelf: 'flex-end',
    borderBottomRightRadius: 6,
  },
  bubbleOther: {
    backgroundColor: COLORS.white,
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 6,
    borderWidth: 1.5,
    borderColor: 'rgba(0,0,0,0.02)',
  },
  messageText: { fontSize: 16, lineHeight: 24, fontWeight: '600' },
  translationBadge: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 12,
    borderRadius: 20,
    marginTop: 12,
    gap: 10,
  },
  translationBadgeOwn: { backgroundColor: 'rgba(255,255,255,0.15)' },
  translationBadgeOther: { backgroundColor: COLORS.surface },
  translationText: { fontSize: 14, fontStyle: 'italic', flex: 1, lineHeight: 22, fontWeight: '600' },
  bubbleFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', marginTop: 6, gap: 6 },
  timestamp: { fontSize: 11, fontWeight: '700' },
  
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: COLORS.white,
    borderTopWidth: 1.5,
    borderTopColor: COLORS.border,
    paddingBottom: Platform.OS === 'ios' ? 36 : 16,
    ...SHADOWS.lg
  },
  voiceButton: { width: 48, height: 48, borderRadius: 24, backgroundColor: COLORS.surface, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  inputWrapper: { flex: 1, backgroundColor: COLORS.surface, borderRadius: 24, paddingHorizontal: 16, paddingVertical: 4, minHeight: 48, justifyContent: 'center' },
  input: {
    fontSize: 16,
    color: COLORS.text,
    fontWeight: '600',
    maxHeight: 100,
  },
  urduInput: { fontFamily: 'NotoNastaliqUrdu', writingDirection: 'rtl', textAlign: 'right', fontSize: 14, paddingTop: 6 },
  sendButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
    ...SHADOWS.md,
  }
});
