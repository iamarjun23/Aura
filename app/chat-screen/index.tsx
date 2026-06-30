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
import { Picker } from '@react-native-picker/picker';
import * as Clipboard from 'expo-clipboard';
import * as Speech from 'expo-speech';

export default function ChatScreen() {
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
  const [fontsLoaded]=useAppFonts()
  
  // Animation for mic button
  const animateMic = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.2,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]),
      { iterations: 3 }
    ).start();
  };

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
const speakText = (text: string) => {
  Speech.speak(text, {
    rate: 1.0,
  });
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
      const response = await fetch('http://192.168.0.8:3000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, model: model || 'gemini' }),
      });
      const data = await response.json();
      const botMessage: Message = {
        id: Date.now() + 1,
        text: data.answer || 'No response received.',
        sender: 'bot',
      };
      const newMessages = [...updatedMessages, botMessage];
      setMessages(newMessages);
      await saveCurrentThread(newMessages);
    } catch (error) {
      console.error('Backend error:', error);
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
      setIsRecording(true);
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

    const transcriptionResponse = await fetch('http://192.168.0.8:3000/voice/transcribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ audio_base64: base64Audio }),
    });

    const transcriptionJson = await transcriptionResponse.json();
    const transcription = transcriptionJson.transcription || '';
    setInputText(transcription);

    if (!transcription || transcription === 'No speech detected') return;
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

  const backgroundColor = isDarkMode ? '#212121' : '#FFFF';
  const userBubbleBg = isDarkMode ? '#303030' : '#e0e0e0';
  const botBubbleBg = isDarkMode ? '#212121' : '#fff';
  const textColor = isDarkMode ? '#fff' : '#000';
  const placeholderColor = isDarkMode ? '#FFF' : '#666';
  const micIconColor = isDarkMode ? '#FFF' : '#555';

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor }]}
      keyboardVerticalOffset={80}
    >
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id.toString()}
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
      padding: 4,
      borderRadius: 4,
      fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
    },
    code_block: {
      backgroundColor: isDarkMode ? '#333' : '#f4f4f4',
      color: isDarkMode ? '#fff' : '#000',
      padding: 12,
      borderRadius: 8,
      fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
    },
    fence: {
      backgroundColor: isDarkMode ? '#333' : '#f4f4f4',
      color: isDarkMode ? '#fff' : '#000',
      padding: 12,
      borderRadius: 8,
      fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
    },
  }}
>
  {item.text}
</Markdown>

    {/* Action Row */}
    <View style={styles.actionRow}>
      {/* Copy */}
      <TouchableOpacity
        onPress={() => {
          Clipboard.setStringAsync(item.text);
          Alert.alert('Copied to clipboard');
        }}
      >
        <Icon name="content-copy" size={18} color={textColor} style={styles.iconSpacing} />
      </TouchableOpacity>

      {/* Like */}
      <TouchableOpacity onPress={() => Alert.alert('Glad you liked it!')}>
        <Icon name="thumb-up" size={18} color={textColor} style={styles.iconSpacing} />
      </TouchableOpacity>

      {/* Dislike */}
      <TouchableOpacity onPress={() => Alert.alert("We'll try to improve!")}>
        <Icon name="thumb-down" size={18} color={textColor} style={styles.iconSpacing} />
      </TouchableOpacity>

      {/* Speak */}
      <TouchableOpacity onPress={() => speakText(item.text)}>
        <Icon name="volume-up" size={18} color={textColor} style={styles.iconSpacing} />
      </TouchableOpacity>

      {/* Model Dropdown */}
   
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
},
modelPickerContainer: {
  flexDirection: 'row',
  alignItems: 'center',
  marginLeft: 4,
},
modelLabel: {
  fontSize: 14,
  marginRight: 6,
},
dropdown: {
  borderWidth: 1,
  borderColor: '#ccc',
  borderRadius: 6,
  overflow: 'hidden',
},
iconSpacing: {
  marginRight: 12,  // space to the right
  padding: 4,       // optional touch padding
},
  actionRow: {
  flexDirection: 'row',
  marginTop: 10,
  alignItems: 'center',
  gap: 12,
},
});