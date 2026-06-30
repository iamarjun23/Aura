import { useAppFonts } from '@/hooks/useFonts';
import { MaterialIcons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Markdown from 'react-native-markdown-display';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useApp } from '@/context/AppContext';
import { ChatThread, clearAllChatData, getThreadHistory, Message, saveThreadToHistory } from '@/utils/History';
import * as Clipboard from 'expo-clipboard';
import * as Speech from 'expo-speech';

export default function ServiceChatScreen() {
  const router = useRouter();
  const { width, height } = Dimensions.get('window');
  const [isMinimized, setIsMinimized] = useState(false);
  const [isTaskExecuting, setIsTaskExecuting] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const recordingInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const { isDarkMode } = useApp();
  const { query, model, threadId } = useLocalSearchParams<{
    query?: string;
    model?: string;
    threadId?: string;
  }>();
  const folderName = 'ServiceChatScreen';
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentThreadId, setCurrentThreadId] = useState<string | null>(threadId || null);
  const [isRecording, setIsRecording] = useState(false);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const [fontsLoaded]=useAppFonts()
  const [inputMode, setInputMode] = useState<'voice' | 'keyboard'>('keyboard');
const minimizeAndOpenFloatingChat = () => {
  const width = 350;
  const height = 500;
  const left = window.screenX + window.innerWidth - width - 20;
  const top = window.screenY + 100;

  // Open clean floating window (no scrollbars, resizable, etc.)
  const win = window.open(
    '/chat-floating',
    'AURA Chat',
    `width=${width},height=${height},left=${left},top=${top},toolbar=no,menubar=no,scrollbars=no,resizable=no,status=no`
  );

  // Optional: Minimize or hide current window if it's allowed
  if (window.outerWidth > 400) {
    window.resizeTo(300, 100);  // Simulate "minimize" by shrinking
    window.moveTo(0, screen.availHeight); // Move off screen bottom
  }
};

const handleSend = async () => {
  if (!inputText.trim() || isTaskExecuting || inputMode !== 'keyboard') return; // ⛔ Block in voice mode

  const userMessage: Message = {
    id: Date.now(),
    text: inputText,
    sender: 'user',
  };

  const updatedMessages = [...messages, userMessage];
  setMessages(updatedMessages);
  setInputText('');
  setLoading(true);
  await saveCurrentThread(updatedMessages); // ✅ You passed old state here before!

  try {
    await callWebServices(inputText, 'text'); // ✅ correct
    setLoading(false);
  } catch (error) {
    console.error('Error sending message:', error);
    setLoading(false);
  }
};




const saveCurrentThread = async (updatedMessages: Message[]) => {
  const title = updatedMessages.find((m) => m.sender === 'user')?.text?.slice(0, 30) || 'Untitled';
  const thread: ChatThread = {
    id: currentThreadId! ,
    title,
    model: model || 'gemini',
    createdAt: Date.now(),
    messages: updatedMessages,
  };
  await saveThreadToHistory(folderName, thread);
  setCurrentThreadId(thread.id); // fix here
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

  useEffect(() => {
    if (!query) return;
    const prompt = typeof query === 'string' ? query.trim() : '';
    if (!prompt) return;
    const lastUserMessage = [...messages].reverse().find((m) => m.sender === 'user');
    if (lastUserMessage?.text === prompt) return;
    handleNewUserMessage(prompt);

  }, [query]);

const handleNewUserMessage = async (prompt: string) => {
  const userMessage: Message = { id: Date.now(), text: prompt, sender: 'user' };
  const updatedMessages = [...messages, userMessage];
  setMessages(updatedMessages);
  setInputText('');
  setLoading(true);
  await saveCurrentThread(updatedMessages);

  try {
    await handleTaskExecution(prompt); // ✅ This should pass the mode explicitly if needed
  } catch (error) {
    console.error('Error in handleNewUserMessage:', error);
    setLoading(false);
    setIsTaskExecuting(false);
  }
};



 const startRecording = async () => {
    try {
      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(recording);
      return recording;
    } catch (error) {
      console.error('Failed to start recording:', error);
      return null;
    }

};
const handleTaskExecution = async (message: string) => {
  try {
    setIsTaskExecuting(true);
    const response = await callWebServices(message, inputMode === 'keyboard' ? 'text' : 'voice'); // 👈 pass mode here

    // Only start voice interaction if inputMode is 'voice'
    if (response?.status === 'voice_processing' && inputMode === 'voice') {
      setIsMinimized(true);
      startVoiceInteraction();
    }
  } catch (error) {
    console.error('Error executing task:', error);
    setIsTaskExecuting(false);
    setLoading(false);
  }
};


const startVoiceInteraction = () => {
  setIsListening(true);
  recordingInterval.current = setInterval(async () => {
    try {
      const audio = await startRecording();
      if (audio) {
        const text = await transcribeAudio(audio);
        if (text) {
          await callWebServices(text);
        }
      }
    } catch (error) {
      console.error('Error in voice interaction:', error);
    }
  }, 5000);
};

const stopVoiceInteraction = () => {
  setIsListening(false);
  if (recordingInterval.current) {
    clearInterval(recordingInterval.current);
    recordingInterval.current = null;
  }
};

useEffect(() => {
  return () => {
    stopVoiceInteraction();
  };
}, []);

const transcribeAudio = async (recording: Audio.Recording) => {
  try {
    await recording.stopAndUnloadAsync();
    const uri = recording.getURI();
    if (!uri) return null;

    // Convert audio to base64
    const audioData = await FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    // Send to backend for transcription
    const response = await fetch('http://192.168.0.8:3000/voice', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ audio_base64: audioData }),
    });

    const result = await response.json();
    return result.transcription;
  } catch (error) {
    console.error('Failed to transcribe audio:', error);
    return null;
  }
};


const stopRecording = async () => {
if (!recording) return;

    await recording.stopAndUnloadAsync();
    setIsRecording(false);

    const uri = recording.getURI();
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

    const transcriptionResponse = await fetch('http://192.168.0.8:3000/voice/transcibe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ audio_base64: base64Audio }),
    });

    const transcriptionJson = await transcriptionResponse.json();
    const transcription = transcriptionJson.transcription || '';
    setInputText(transcription);

    if (!transcription || transcription === 'No speech detected') return;


    // const nextScreen = chatScreens[chatScreenIndex];
    // const threadId = generateThreadId();

    // router.push({
    //   pathname: nextScreen,
    //   params: { query: transcription, model, threadId },
    // });

    // setChatScreenIndex((prev) => (prev + 1) % chatScreens.length);
    // setText('');
    setRecording(null);
};
  const handleMicPress = async () => {
    if (loading) return;
    
    if (isRecording) {
      await stopRecording();
    } else {
      await startRecording();
    }
  };
const callWebServices = async (message: string, source: 'text' | 'voice' = 'text') => {
  try {
     const response = await fetch('http://192.168.0.8:3000/webservices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, source, thread_id: currentThreadId }),
    });

    const result = await response.json();
    console.log('Backend response:', result);

    if (!response.ok) throw new Error(result.error || 'Something went wrong');

    if (result.response) {
      const botMessage: Message = {
        id: Date.now() + Math.random(),
        text: result.response?.trim() || '🤖 No response received.',
        sender: 'bot',
      };

      setMessages(prev => {
        const updated = [...prev, botMessage];
        saveCurrentThread(updated);
        return updated;
      });
    }

    if (result.thread_id) {
      setCurrentThreadId(result.thread_id);
    }

    return result;
  } catch (error) {
    console.error('❌ Error calling /webservices:', error);
    return null;
  }
};
  const speakText = (text: string) => {
  Speech.speak(text, {
    rate: 1.0,
  });
};


  const backgroundColor = isDarkMode ? '#212121' : '#FFFF';
  const userBubbleBg = isDarkMode ? '#303030' : '#e0e0e0';
  const botBubbleBg = isDarkMode ? '#212121' : '#fff';
  const textColor = isDarkMode ? '#fff' : '#000';
  const placeholderColor = isDarkMode ? '#FFF' : '#666';
  const micIconColor = isDarkMode ? '#FFF' : '#555';
  return (
    <>
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor }]}
      keyboardVerticalOffset={80}
    >
      <FlatList
        data={messages}
        keyExtractor={(item, index) => (item?.id ? item.id.toString() : index.toString())}
        renderItem={({ item }) =>
          item.sender === 'user' ? (
            <View style={[styles.messageBubble, styles.userBubble, { backgroundColor: userBubbleBg }]}>
              <Text style={[styles.messageText, { color: textColor, fontFamily: 'PlusJakartaSans' }]}>{item.text}</Text>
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

      {loading && (
        <ActivityIndicator size="small" color="#007aff" style={{ marginVertical: 8 }} />
      )}

      <View style={[styles.inputContainer, { backgroundColor: userBubbleBg }]}>
        <TextInput
          style={[styles.input, Platform.OS === 'web' && { outlineStyle: 'none' } as any, { color: textColor, }, ]}
          value={inputText}
          onChangeText={setInputText}
          placeholder="Ask Anything ?"
          placeholderTextColor={placeholderColor}
          onSubmitEditing={handleSend}
          returnKeyType="send"
          editable={!isRecording}
          
        />  
<TouchableOpacity
  onPress={() => {
    if (inputMode === 'keyboard') {
      minimizeAndOpenFloatingChat(); // open floating window
      setInputMode('voice');
    } else {
      setInputMode('keyboard');
    }
  }}
  style={styles.togglebutton}
>
  <MaterialIcons
    name={inputMode === 'voice' ? 'multitrack-audio' : 'keyboard'}
    size={24}
    color={inputMode === 'voice' ? micIconColor : 'white'}
  />
</TouchableOpacity>



        <TouchableOpacity 
          onPress={handleMicPress}
          disabled={loading}
          style={styles.micButton}
        >
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <Icon
              name={isRecording ? "mic-off" : "mic"}
              size={24}
              color={isRecording ? 'red' : micIconColor}
            />
          </Animated.View>
        </TouchableOpacity>

        <TouchableOpacity onPress={handleSend} style={styles.sendButton}>
          <Icon
            name="send"
            size={24}
            color={isDarkMode ? '#fff' : '#000'}
          />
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
    fontFamily:'PlusJakartaSans'
  },
  userBubble: {
    alignSelf: 'flex-end',
     fontFamily:'PlusJakartaSans',
    marginRight: 200,
  },
  botBubble: {
    alignSelf: 'flex-start',
    backgroundColor: 'transparent',
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginLeft:130,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
    fontFamily:'PlusJakartaSans',
    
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
    marginLeft:200,
    fontFamily:'PlusJakartaSans',
  },
  input: {
    flex: 1,
    height: 50,
    fontSize: 16,
    paddingHorizontal: 12,   
  },
  togglebutton:{
    padding: 10,
    marginRight: 5,
  },
  micButton: {
    padding: 10,
    marginRight: 5,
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
  botSeparator: {
  height: 1,
  backgroundColor: '#888', // Or a light grey line
  marginTop: 18,
  marginLeft: 0, // to align after avatar (50 width + 8 margin)
  marginRight: 0,
  opacity: 1,
},  actionRow: {
  flexDirection: 'row',
  marginTop: 10,
  alignItems: 'center',
  gap: 12,
},
iconSpacing: {
  marginRight: 12,
},
});

