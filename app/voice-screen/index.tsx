// full updated ChatScreen.tsx

import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  TextInput,
  FlatList,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Image,
  TouchableOpacity,
  Animated,
  Alert,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { v4 as uuidv4 } from 'uuid';
import { saveThreadToHistory, getThreadHistory, ChatThread, Message } from '@/utils/History';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useApp } from '@/context/AppContext';
import * as FileSystem from 'expo-file-system';
import { Audio } from 'expo-av';
import { useAppFonts } from '@/hooks/useFonts';
import Markdown from 'react-native-markdown-display';
import { Dimensions } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as Speech from 'expo-speech';
import { Ionicons } from '@expo/vector-icons';


export default function ChatScreen() {
  const { width, height } = Dimensions.get('window');
  const [isMinimized, setIsMinimized] = useState(false);
  const { isDarkMode } = useApp();
  const { query, model, threadId } = useLocalSearchParams<{
    query?: string;
    model?: string;
    threadId?: string;
  }>();
  const folderName = 'ChatScreen';
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentThreadId, setCurrentThreadId] = useState<string | null>(threadId || null);
  const [isRecording, setIsRecording] = useState(false);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const [fontsLoaded] = useAppFonts();
const mediaRecorderRef = useRef<MediaRecorder | null>(null);
const [audioChunks, setAudioChunks] = useState<Blob[]>([]);

  const [preferredLanguage, setPreferredLanguage] = useState<string | null>(null);

  const saveCurrentThread = async (updatedMessages: Message[]) => {
    const id = currentThreadId || uuidv4();
    const title = updatedMessages.find((m) => m.sender === 'user')?.text?.slice(0, 30) || 'Untitled';
    const thread: ChatThread = {
      id,
      title,
      model: model || 'gemini',
      createdAt: Date.now(),
      messages: updatedMessages,
    };
    await saveThreadToHistory(folderName, thread);
    setCurrentThreadId(id);
  };

  useEffect(() => {
    (async () => {
      const history = await getThreadHistory(folderName);
      if (threadId) {
        const thread = history.find((t) => t.id === threadId);
        if (thread) {
          setMessages(thread.messages);
          setCurrentThreadId(thread.id);
        }
      } else if (history.length > 0) {
        const latest = [...history].sort((a, b) => b.createdAt - a.createdAt)[0];
        setMessages(latest.messages);
        setCurrentThreadId(latest.id);
      }
    })();
  }, [threadId]);

const detectLanguage = (text: string): string | null => {
  const lower = text.toLowerCase();

  const languageMap: { [key: string]: string } = {
    english: 'English',
    hindi: 'Hindi',
    tamil: 'Tamil',
    telugu: 'Telugu',
    malayalam: 'Malayalam',
    kannada: 'Kannada',
    bengali: 'Bengali',
    marathi: 'Marathi',
    gujarati: 'Gujarati',
    punjabi: 'Punjabi',
    urdu: 'Urdu',
    french: 'French',
    spanish: 'Spanish',
    german: 'German',
    italian: 'Italian',
    portuguese: 'Portuguese',
    russian: 'Russian',
    ukrainian: 'Ukrainian',
    polish: 'Polish',
    turkish: 'Turkish',
    arabic: 'Arabic',
    chinese: 'Chinese',
    mandarin: 'Chinese',
    cantonese: 'Chinese (Cantonese)',
    japanese: 'Japanese',
    korean: 'Korean',
    vietnamese: 'Vietnamese',
    thai: 'Thai',
    indonesian: 'Indonesian',
    swahili: 'Swahili',
    hebrew: 'Hebrew',
    greek: 'Greek',
    dutch: 'Dutch',
    hungarian: 'Hungarian',
    romanian: 'Romanian',
    czech: 'Czech',
    slovak: 'Slovak',
    bulgarian: 'Bulgarian',
    serbian: 'Serbian',
    croatian: 'Croatian',
    bosnian: 'Bosnian',
    albanian: 'Albanian',
    georgian: 'Georgian',
    armenian: 'Armenian',
    persian: 'Persian',
    farsi: 'Persian',
    pashto: 'Pashto',
    sinhala: 'Sinhala',
    burmese: 'Burmese',
    filipino: 'Filipino',
    tagalog: 'Tagalog',
    malay: 'Malay',
    laotian: 'Lao',
    khmer: 'Khmer',
    nepali: 'Nepali',
    mongolian: 'Mongolian',
    kazakh: 'Kazakh',
    uzbek: 'Uzbek',
    turkmen: 'Turkmen',
    azerbaijani: 'Azerbaijani',
    belarusian: 'Belarusian',
    lithuanian: 'Lithuanian',
    latvian: 'Latvian',
    estonian: 'Estonian',
    finnish: 'Finnish',
    norwegian: 'Norwegian',
    swedish: 'Swedish',
    danish: 'Danish',
    icelandic: 'Icelandic',
    irish: 'Irish',
    welsh: 'Welsh',
    scottish: 'Scottish Gaelic',
    catalan: 'Catalan',
    basque: 'Basque',
    galician: 'Galician',
    haitian: 'Haitian Creole',
    creole: 'Haitian Creole',
    zulu: 'Zulu',
    xhosa: 'Xhosa',
    sesotho: 'Sesotho',
    somali: 'Somali',
    yoruba: 'Yoruba',
    igbo: 'Igbo',
    hausa: 'Hausa',
    maori: 'Maori',
    samoan: 'Samoan',
    tongan: 'Tongan',
    fijian: 'Fijian',
    malagasy: 'Malagasy',
    tahitian: 'Tahitian',
    quechua: 'Quechua',
    aymara: 'Aymara',
    nahuatl: 'Nahuatl',
    inuit: 'Inuktitut',
    cherokee: 'Cherokee',
    navajo: 'Navajo',
    hawaiian: 'Hawaiian',
  };

  for (const key in languageMap) {
    if (lower.includes(key)) return languageMap[key];
  }

  return null;
};

const languageCodeMap: { [key: string]: string } = {
  english: 'en-US',
  hindi: 'hi-IN',
  tamil: 'ta-IN',
  telugu: 'te-IN',
  malayalam: 'ml-IN',
  kannada: 'kn-IN',
  bengali: 'bn-IN',
  marathi: 'mr-IN',
  gujarati: 'gu-IN',
  punjabi: 'pa-IN',
  urdu: 'ur-IN',
  french: 'fr-FR',
  spanish: 'es-ES',
  german: 'de-DE',
  italian: 'it-IT',
  portuguese: 'pt-PT',
  russian: 'ru-RU',
  ukrainian: 'uk-UA',
  polish: 'pl-PL',
  turkish: 'tr-TR',
  arabic: 'ar-SA',
  chinese: 'zh-CN',
  mandarin: 'zh-CN',
  cantonese: 'yue-HK',
  japanese: 'ja-JP',
  korean: 'ko-KR',
  vietnamese: 'vi-VN',
  thai: 'th-TH',
  indonesian: 'id-ID',
  swahili: 'sw-KE',
  hebrew: 'he-IL',
  greek: 'el-GR',
  dutch: 'nl-NL',
  hungarian: 'hu-HU',
  romanian: 'ro-RO',
  czech: 'cs-CZ',
  slovak: 'sk-SK',
  bulgarian: 'bg-BG',
  serbian: 'sr-RS',
  croatian: 'hr-HR',
  bosnian: 'bs-BA',
  albanian: 'sq-AL',
  georgian: 'ka-GE',
  armenian: 'hy-AM',
  persian: 'fa-IR',
  farsi: 'fa-IR',
  pashto: 'ps-AF',
  sinhala: 'si-LK',
  burmese: 'my-MM',
  filipino: 'fil-PH',
  tagalog: 'tl-PH',
  malay: 'ms-MY',
  laotian: 'lo-LA',
  khmer: 'km-KH',
  nepali: 'ne-NP',
  mongolian: 'mn-MN',
  kazakh: 'kk-KZ',
  uzbek: 'uz-UZ',
  turkmen: 'tk-TM',
  azerbaijani: 'az-AZ',
  belarusian: 'be-BY',
  lithuanian: 'lt-LT',
  latvian: 'lv-LV',
  estonian: 'et-EE',
  finnish: 'fi-FI',
  norwegian: 'no-NO',
  swedish: 'sv-SE',
  danish: 'da-DK',
  icelandic: 'is-IS',
  irish: 'ga-IE',
  welsh: 'cy-GB',
  scottish: 'gd-GB',
  catalan: 'ca-ES',
  basque: 'eu-ES',
  galician: 'gl-ES',
  haitian: 'ht-HT',
  creole: 'ht-HT',
  zulu: 'zu-ZA',
  xhosa: 'xh-ZA',
  sesotho: 'st-ZA',
  somali: 'so-SO',
  yoruba: 'yo-NG',
  igbo: 'ig-NG',
  hausa: 'ha-NE',
  maori: 'mi-NZ',
  samoan: 'sm-WS',
  tongan: 'to-TO',
  fijian: 'fj-FJ',
  malagasy: 'mg-MG',
  tahitian: 'ty-PF',
  quechua: 'qu-PE',
  aymara: 'ay-BO',
  nahuatl: 'nah-MX',
  inuit: 'iu-CA',
  cherokee: 'chr-US',
  navajo: 'nv-US',
  hawaiian: 'haw-US',
};

const speakText = (text: string) => {
  const langKey = preferredLanguage?.toLowerCase() || 'english';
  const voiceLang = languageCodeMap[langKey] || 'en-US';

  Speech.speak(text, {
    language: voiceLang,
    rate: 1.0,
  });
};


const handleNewUserMessage = async (prompt: string) => {
  const trimmed = prompt.trim();
  const userMessage: Message = { id: Date.now(), text: trimmed, sender: 'user' };

  const requestedLang = detectLanguage(trimmed);

  if (/change.*language/i.test(trimmed) || requestedLang) {
    const newLang = requestedLang || 'English';
    setPreferredLanguage(newLang);
    const confirmMsg: Message = {
      id: Date.now() + 1,
      text: `Sure! I will now respond in ${newLang}.`,
      sender: 'bot',
    };
    const msgs = [...messages, userMessage, confirmMsg];
    setMessages(msgs);
    await saveCurrentThread(msgs);
    return;
  }

  if (!preferredLanguage) {
    setPreferredLanguage('English');
  }

  const updatedMessages = [...messages, userMessage];
  setMessages(updatedMessages);
  setInputText('');
  setLoading(true);
  await saveCurrentThread(updatedMessages);

  try {
    const response = await fetch('http://192.168.0.8:3000/voicechat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: trimmed, language: preferredLanguage || 'English' }),
    });
    const data = await response.json();
    const botMessage: Message = {
      id: Date.now() + 1,
      text: data.response || 'No response received.',
      sender: 'bot',
    };
    const newMessages = [...updatedMessages, botMessage];
    setMessages(newMessages);
    await saveCurrentThread(newMessages);
  } catch (error) {
    const botError: Message = {
      id: Date.now() + 1,
      text: 'Server error. Please try again.',
      sender: 'bot',
    };
    const newMessages = [...updatedMessages, botError];
    setMessages(newMessages);
    await saveCurrentThread(newMessages);
  } finally {
    setLoading(false);
  }
};

  const handleSend = () => {
    const trimmed = inputText.trim();
    if (trimmed) handleNewUserMessage(trimmed);
  };
const startRecording = async () => {
  try {
    if (Platform.OS === 'web') {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      const chunks: Blob[] = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(chunks, { type: 'audio/webm' });
        const reader = new FileReader();

        reader.onloadend = async () => {
          const base64Audio = reader.result?.toString().split(',')[1];
          if (base64Audio) await sendAudioToBackend(base64Audio);
        };

        reader.readAsDataURL(audioBlob);
        setAudioChunks([]);
      };

      mediaRecorder.start();
    } else {
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission denied for mic');
        return;
      }

      const newRecording = new Audio.Recording();
await newRecording.prepareToRecordAsync({
  android: {
    extension: '.m4a',
    outputFormat: 2,
    audioEncoder: 3,
    sampleRate: 44100,
    numberOfChannels: 2,
    bitRate: 128000,
  },
  ios: {
    extension: '.caf',
    audioQuality: 0,
    sampleRate: 44100,
    numberOfChannels: 2,
    bitRate: 128000,
    linearPCMBitDepth: 16,
    linearPCMIsBigEndian: false,
    linearPCMIsFloat: false,
  },
  web: {
    mimeType: 'audio/webm',
    bitsPerSecond: 128000,
  },
});

      await newRecording.startAsync();
      setRecording(newRecording);
    }

    setIsRecording(true);
  } catch (err) {
    console.error('Start recording error:', err);
  }
};


const stopRecording = async () => {
  try {
    if (Platform.OS === 'web') {
      const mediaRecorder = mediaRecorderRef.current;
      if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
      }
    } else {
      if (!recording) return;

      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setRecording(null);

      if (!uri) return;

      const base64Audio = await FileSystem.readAsStringAsync(uri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      await sendAudioToBackend(base64Audio);
    }

    setIsRecording(false);
  } catch (err) {
    console.error('Stop recording error:', err);
  }
};
const sendAudioToBackend = async (base64Audio: string) => {
  try {
    const res = await fetch('http://192.168.0.8:3000/multivoice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ audio_base64: base64Audio }),
    });

    const data = await res.json();

    if (data.transcription && data.transcription !== 'No speech detected') {
      handleNewUserMessage(data.transcription);
    } else {
      Alert.alert('No Speech Detected', 'Try again.');
    }
  } catch (err) {
    console.error('Transcription error:', err);
    Alert.alert('Error', 'Failed to transcribe. Try again.');
  }
};


  const backgroundColor = isDarkMode ? '#212121' : '#FFFF';
  const userBubbleBg = isDarkMode ? '#303030' : '#e0e0e0';
  const botBubbleBg = isDarkMode ? '#212121' : '#fff';
  const textColor = isDarkMode ? '#fff' : '#000';
  const placeholderColor = isDarkMode ? '#FFF' : '#666';
  const micIconColor = isDarkMode ? '#FFF' : '#555';


  return (
    <>
       <KeyboardAvoidingView style={[styles.container, { backgroundColor }]} keyboardVerticalOffset={80}>
        <FlatList
          data={messages}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) =>
            item.sender === 'user' ? (
              <View style={[styles.messageBubble, styles.userBubble, { backgroundColor: userBubbleBg }]}>
                <Text style={[styles.messageText, { color: textColor }]}>{item.text}</Text>
              </View>
            ) : (
<View style={styles.botBubble}>
  <Image
    source={
      isDarkMode
        ? require('../assets/images/chatapplogo.png')
        : require('../assets/images/aura-home.png')
    }
    style={styles.avatar}
  />
  <View style={[styles.messageBubble, { backgroundColor: botBubbleBg }]}>
<Markdown
  style={{
    body: { color: textColor, fontSize: 15 },
    strong: { fontWeight: 'bold' },
    bullet_list_icon: { color: textColor },

    code_inline: {
      backgroundColor: isDarkMode ? '#333' : '#f4f4f4',
      color: isDarkMode ? '#fff' : '#000',
      fontFamily: 'monospace',
      fontSize: 14,
      paddingHorizontal: 6,
      paddingVertical: 3,
      borderRadius: 4,
    },
    fence: {
      backgroundColor: isDarkMode ? '#2e2e2e' : '#f0f0f0',
      color: isDarkMode ? '#fff' : '#000',
      fontFamily: 'monospace',
      fontSize: 14,
      padding: 12,
      borderRadius: 6,
      marginTop: 8,
    },
    code_block: {
      backgroundColor: isDarkMode ? '#2e2e2e' : '#f0f0f0',
      color: isDarkMode ? '#fff' : '#000',
      fontFamily: 'monospace',
      fontSize: 14,
      padding: 12,
      borderRadius: 6,
      marginTop: 8,
    },
  }}
>
  {item.text}
</Markdown>


    {/* Action Row */}
    <View style={styles.actionRow}>
      {/* Copy */}
      <TouchableOpacity onPress={() => {
        Clipboard.setStringAsync(item.text);
        Alert.alert("Copied to clipboard");
      }}>
        <Icon name="content-copy" size={18} color={textColor} style={styles.iconSpacing} />
      </TouchableOpacity>

      {/* Like */}
      <TouchableOpacity onPress={() => Alert.alert("Glad you liked it!")}>
        <Icon name="thumb-up" size={18} color={textColor} style={styles.iconSpacing} />
      </TouchableOpacity>

      {/* Dislike */}
      <TouchableOpacity onPress={() => Alert.alert("We'll try to improve!")}>
        <Icon name="thumb-down" size={18} color={textColor} style={styles.iconSpacing} />
      </TouchableOpacity>

      {/* Play (TTS) */}
      <TouchableOpacity onPress={() => speakText(item.text)}>
        <Icon name="volume-up" size={18} color={textColor} style={styles.iconSpacing} />
      </TouchableOpacity>

      {/* Change Mode */}
      <TouchableOpacity onPress={() => Alert.alert("Mode Change", "Coming soon!")}>
        <Icon name="tune" size={18} color={textColor} />
      </TouchableOpacity>
    </View>
  </View>
</View>

            )
          }
          inverted
          contentContainerStyle={{ flexDirection: 'column-reverse' }}
        />

        {loading && <ActivityIndicator size="small" color="#007aff" style={{ marginVertical: 8 }} />}

        <View style={[styles.inputContainer, { backgroundColor: userBubbleBg }]}>
          <TextInput
            style={[styles.input, Platform.OS === 'web' && { outlineStyle: 'none' } as any, { color: textColor }]}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Ask Anything?"
            placeholderTextColor={placeholderColor}
            onSubmitEditing={handleSend}
            returnKeyType="send"
            editable={!isRecording}
          />
          <TouchableOpacity onPress={isRecording ? stopRecording : startRecording}>
<Ionicons name="mic" size={24} color={isRecording ? '#1e88e5' : micIconColor} />
</TouchableOpacity>

          <TouchableOpacity onPress={handleSend} style={styles.sendButton}>
            <Icon name="send" size={24} color={isDarkMode ? '#fff' : '#000'} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 12,
    paddingBottom: 10,
  },
  messageBubble: {
    marginVertical: 6,
    padding: 15,
    borderRadius: 15,
    maxWidth: '80%',
  },
  userBubble: {
    alignSelf: 'flex-end',
    marginRight: 200,
  },
  botBubble: {
    alignSelf: 'flex-start',
    backgroundColor: 'transparent',
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginLeft: 130,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 15,
    paddingHorizontal: 16,
    marginTop: 10,
    marginBottom: 50,
    marginHorizontal: 10,
    marginRight: 200,
    marginLeft: 200,
  },
  input: {
    flex: 1,
    height: 50,
    fontSize: 16,
    paddingHorizontal: 12,
  },
  sendButton: {
    padding: 10,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 20,
    marginRight: 8,
    marginTop: 20,
  },
  miniContainer: {
    backgroundColor: '#222',
    borderRadius: 40,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'column',
    width: 80,
    height: 80,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 8,
  },
  miniAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  miniText: {
    color: '#fff',
    fontSize: 12,
    marginTop: 4,
  },
  minimizeButton: {
    position: 'absolute',
    top: 20,
    right: 20,
    zIndex: 99,
    backgroundColor: '#eee',
    borderRadius: 20,
    padding: 6,
  },
  actionRow: {
  flexDirection: 'row',
  marginTop: 10,
  alignItems: 'center',
  gap: 12,
},
iconSpacing: {
  marginRight: 12,
},

});
