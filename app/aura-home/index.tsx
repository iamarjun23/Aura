import React, { useState, useEffect, useRef } from 'react';
import {
  Text,
  View,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Animated,
  Easing,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Font from 'expo-font';
import { useApp } from '@/context/AppContext';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import { useRouter } from 'expo-router';
import * as Speech from 'expo-speech';

const chatScreens = ['/chat-screen'] as const;

export default function AuraHome() {
  const [text, setText] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [chatScreenIndex, setChatScreenIndex] = useState(0);
  const [model, setModel] = useState<'gemini' | 'deepseek'>('gemini');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const [audioChunks, setAudioChunks] = useState<Blob[]>([]);
  const { isDarkMode } = useApp();
  const router = useRouter();

  const numberOfBars = 9;
  const animValues = Array(numberOfBars).fill(0).map(() => useRef(new Animated.Value(1)).current);

  useEffect(() => {
    Font.loadAsync({
      'PlusJakartaSans-Regular': require('../assets/fonts/Plus_Jakarta_Sans/static/PlusJakartaSans-Regular.ttf'),
      'PlusJakartaSans-Bold': require('../assets/fonts/Plus_Jakarta_Sans/static/PlusJakartaSans-Bold.ttf'),
    }).then(() => setFontsLoaded(true));
  }, []);

  useEffect(() => {
    if (isRecording) {
      const animations = animValues.map((anim, index) =>
        Animated.loop(
          Animated.sequence([
            Animated.timing(anim, {
              toValue: 2,
              duration: 400,
              delay: index * 150,
              useNativeDriver: true,
              easing: Easing.linear,
            }),
            Animated.timing(anim, {
              toValue: 1,
              duration: 400,
              useNativeDriver: true,
              easing: Easing.linear,
            }),
          ])
        )
      );
      animations.forEach((anim) => anim.start());
    } else {
      animValues.forEach((anim) => anim.stopAnimation(() => anim.setValue(1)));
    }
  }, [isRecording]);

  const generateThreadId = () => `thread_${Date.now()}`;
  const toggleModel = () => setModel((prev) => (prev === 'gemini' ? 'deepseek' : 'gemini'));

  const handleVoiceInput = async () => {
    const { status } = await Audio.requestPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Microphone access is required for voice input.');
      return;
    }

    const newRecording = new Audio.Recording();
    await newRecording.prepareToRecordAsync({
      android: {
        extension: '.m4a',
        outputFormat: 2,
        audioEncoder: 3,
        sampleRate: 16000,
        numberOfChannels: 1,
        bitRate: 128000,
      },
      ios: {
        extension: '.caf',
        audioQuality: 0,
        sampleRate: 16000,
        numberOfChannels: 1,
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
    setIsRecording(true);
  };

const stopRecording = async () => {
  if (!recording) return;

  await recording.stopAndUnloadAsync();
  const uri = recording.getURI();
  setIsRecording(false);
  setRecording(null);

  if (!uri) {
    Alert.alert('Error', 'No audio recorded. Please try again.');
    return;
  }

  let base64Audio: string;

  if (Platform.OS === 'web') {
    const response = await fetch(uri);
    const blob = await response.blob();
    const reader = new FileReader();
    const readBlobAsBase64 = (): Promise<string> =>
      new Promise((resolve, reject) => {
        reader.onloadend = () => resolve(reader.result?.toString().split(',')[1] || '');
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    base64Audio = await readBlobAsBase64();
  } else {
    base64Audio = await FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.Base64,
    });
  }

  try {
    const response = await fetch('http://192.168.0.8:3000/voice/transcribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ audio_base64: base64Audio }),
    });

    const data = await response.json();
    console.log('Transcription response:', data); // ✅ Debug log

    if (data.transcription && data.transcription !== 'No speech detected') {
      setText(data.transcription);
    } else {
      Alert.alert('No Speech Detected', 'Please try speaking more clearly.');
    }
  } catch (error) {
    console.error('Error in transcription:', error);
    Alert.alert('Transcription Error', 'Something went wrong. Try again.');
  }
};

const handleSearch = async () => {
  if (!text.trim()) return;

  const threadId = generateThreadId();
  const nextScreen = chatScreens[chatScreenIndex];
  const userText = text;

  setText(''); // Clear input immediately for UX

  try {
    const chatPromise = fetch('http://192.168.0.8:3000/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: userText, model }),
    });

    const intentPromise = fetch('http://192.168.0.8:3000/intent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: userText }),
    });

    const chatRes = await chatPromise;
    const chatJson = await chatRes.json();

    // ✅ Navigate immediately
    router.push({
      pathname: nextScreen,
      params: {
        query: userText,
        model,
        threadId,
        response: chatJson.response,
      },
    });

    setChatScreenIndex((prev) => (prev + 1) % chatScreens.length);

    // 🔊 Run TTS in background (no need to block UI)
    intentPromise
      .then(res => res.json())
      .then(intentJson => {
        if (intentJson?.response) {
          Speech.speak(intentJson.response, {
            language: 'en',
            pitch: 1.0,
            rate: 1.0,
          });
        }
      })
      .catch(err => console.warn('TTS failed', err));

  } catch (error) {
    console.error('Error in handleSearch:', error);
    Alert.alert('Error', 'Something went wrong while processing your request.');
  }
};


  if (!fontsLoaded) return null;

  const containerStyle = isDarkMode ? styles.screenDark : styles.screenLight;
  const labelStyle = isDarkMode ? styles.labelDark : styles.labelLight;
  const inputStyle = isDarkMode ? styles.inputDark : styles.inputLight;
  const iconColor = isDarkMode ? '#fff' : '#333';

  return (
    <View style={containerStyle}>
      <View style={styles.labelContainer}>
        <Text style={labelStyle}>
          {isRecording ? "I'm listening..." : 'What can I help you with?'}
        </Text>
      </View>

      {isRecording && (
        <View
          style={[
            styles.waveCircleContainer,
            {
              backgroundColor: isDarkMode ? '#444' : '#eee',
              ...Platform.select({
                web: {
                  boxShadow: '0px 3px 4px rgba(0, 0, 0, 0.3)',
                },
              }),
            },
          ]}
        >
          {animValues.map((anim, idx) => (
            <Animated.View
              key={idx}
              style={[
                styles.waveBar,
                {
                  transform: [{ scaleY: anim }],
                  backgroundColor: isDarkMode ? '#fff' : '#000',
                },
              ]}
            />
          ))}
        </View>
      )}

      <View
        style={[
          styles.searchContainer,
          {
            backgroundColor: isDarkMode ? '#303030' : '#fff',
              borderWidth:0.1,
              borderColor:'#fff',
          },
        ]}
      >
        <TextInput
          style={[
            inputStyle,
             Platform.OS === 'web' && { outlineStyle: 'none' } as any,
            {
              borderBottomWidth: isFocused ? 0 : 0,
              borderBottomColor: isDarkMode ? 'rgb(248, 255, 255)' : 'rgb(255, 255, 255)',
            },
          ]}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder="Ask anything... ?"
          placeholderTextColor={isDarkMode ? '#fff' : '#000'}
          value={text}
          onChangeText={setText}
            onSubmitEditing={handleSearch} // 👈 handle Enter/Return key
  returnKeyType="send"            // 👈 sets keyboard button on iOS/Android
        />
        <TouchableOpacity style={styles.iconButton} onPress={toggleModel}>
          <Ionicons name={model === 'gemini' ? 'sparkles' : 'planet'} size={24} color={iconColor} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconButton} onPress={handleSearch}>
          <Ionicons name="send" size={24} color={iconColor} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconButton} onPress={isRecording ? stopRecording : handleVoiceInput}>
          <Ionicons name={isRecording ? 'mic-off' : 'mic'} size={24} color={iconColor} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screenDark: {
    flex: 1,
    backgroundColor: '#212121',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  screenLight: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  labelContainer: {
    marginBottom: 90,
  },
  labelDark: {
    fontSize: 54,
    color: '#fff',
    textAlign: 'center',
    fontFamily: 'PlusJakartaSans-Bold',
  },
  labelLight: {
    fontSize: 54,
    color: '#000',
    textAlign: 'center',
    fontFamily: 'PlusJakartaSans-Bold',
  },
  inputDark: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 10,
    paddingHorizontal: 5,
    fontFamily: 'PlusJakartaSans-Regular',
    backgroundColor: '#303030',
    color: '#fff',
    
  },
  inputLight: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 10,
    paddingHorizontal: 5,
    fontFamily: 'PlusJakartaSans-Regular',
    backgroundColor: '#fff',
    color: '#333',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 15,
    paddingHorizontal: 12,
    width: '100%',
    maxWidth: 1000,
    height: 60,
  },
  iconButton: {
    paddingHorizontal: 10,
  },
  waveCircleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: 200,
    height: 200,
    borderRadius: 120,
    marginBottom: 100,
    marginTop: 10,
    paddingHorizontal: 15,
  },
  waveBar: {
    width: 2,
    height: 40,
    borderRadius: 4,
    marginHorizontal: 3,
  },
});
