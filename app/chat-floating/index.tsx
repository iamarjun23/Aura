import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  Platform,
  Easing,
  Text,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import * as Speech from 'expo-speech';
import * as FileSystem from 'expo-file-system';
import { Audio } from 'expo-av';
import { useApp } from '@/context/AppContext';
import { useAppFonts } from '@/hooks/useFonts';

export default function FloatingChat() {
  const { isDarkMode } = useApp();
  const [fontsLoaded] = useAppFonts();
  const [commandRecording, setCommandRecording] = useState<Audio.Recording | null>(null);
  const [confirmRecording, setConfirmRecording] = useState<Audio.Recording | null>(null);
  const [transcribedText, setTranscribedText] = useState('');
  const [status, setStatus] = useState<'initializing' | 'listening' | 'standby'>('initializing');

  const isRecording = !!commandRecording || !!confirmRecording;
  const labelText =
    status === 'initializing'
      ? '✨ AURA is initializing...'
      : confirmRecording
      ? '❓ Awaiting your response...'
      : commandRecording
      ? '🎧 I\'m listening...'
      : '💤 Aura on standby';

  const numberOfBars = 9;
  const animValues = Array(numberOfBars)
    .fill(0)
    .map(() => useRef(new Animated.Value(1)).current);

  useEffect(() => {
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

    Speech.speak("Hello! I am AURA, your personal assistant. How can I help you today?", {
      rate: 1.0,
      onDone: () => {
        setTimeout(() => {
          Speech.speak("I'm listening...", {
            rate: 1.0,
            onDone: () => {
              setStatus('listening');
              recordForDuration(5000, 'command');
            },
          });
        }, 1000);
      },
    });

    return () => {
      animValues.forEach((anim) => anim.stopAnimation(() => anim.setValue(1)));
    };
  }, []);

  const recordingOptions = {
    android: {
      extension: '.m4a',
      outputFormat: 1,
      audioEncoder: 1,
      sampleRate: 44100,
      numberOfChannels: 2,
      bitRate: 128000,
    },
    ios: {
      extension: '.caf',
      audioQuality: 1,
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
  };

  const getBase64FromUri = async (uri: string) => {
    if (Platform.OS === 'web') {
      const blob = await fetch(uri).then((res) => res.blob());
      return await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const dataUrl = reader.result as string;
          resolve(dataUrl.split(',')[1]);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } else {
      return await FileSystem.readAsStringAsync(uri, {
        encoding: FileSystem.EncodingType.Base64,
      });
    }
  };

  const recordForDuration = async (duration = 5000, mode: 'command' | 'confirm' = 'command') => {
    try {
      setStatus('listening');

      if (mode === 'command' && commandRecording) {
        const status = await commandRecording.getStatusAsync();
        if (status?.isRecording) await commandRecording.stopAndUnloadAsync();
        setCommandRecording(null);
      }

      if (mode === 'confirm' && confirmRecording) {
        const status = await confirmRecording.getStatusAsync();
        if (status?.isRecording) await confirmRecording.stopAndUnloadAsync();
        setConfirmRecording(null);
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const permission = await Audio.requestPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Permission denied", "Can't record without mic access.");
        return;
      }

      const { recording: newRecording } = await Audio.Recording.createAsync(recordingOptions);

      if (mode === 'command') {
        setCommandRecording(newRecording);
      } else {
        setConfirmRecording(newRecording);
      }

      setTimeout(() => {
        mode === 'command' ? stopCommandRecording() : stopConfirmRecording();
      }, duration);
    } catch (err) {
      console.error('⛔ Failed timed recording:', err);
    }
  };

  const stopCommandRecording = async () => {
    if (!commandRecording) return;
    try {
      const status = await commandRecording.getStatusAsync();
      if (status?.isRecording) await commandRecording.stopAndUnloadAsync();

      const uri = commandRecording.getURI();
      if (!uri) return;

      const base64 = await getBase64FromUri(uri);

      const res = await fetch('http://192.168.0.8:3000/voice/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ audio_base64: base64 }),
      });

      const data = await res.json();
      const text = data.transcription?.trim();
      setTranscribedText(text || '');

      if (!text) {
        setStatus('standby');
        return Alert.alert('No voice input detected.');
      }

      const confirmRes = await fetch('http://192.168.0.8:3000/voice_command', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, confirm: false }),
      });

      const confirmJson = await confirmRes.json();
      const prompt = confirmJson.response || 'Intent detected. Should I proceed?';

      Speech.speak(`You said: ${text}`, {
        rate: 1.0,
        onDone: () => {
          recordForDuration(3000, 'confirm');
        },
      });
    } catch (err) {
      console.error('❌ Error in stopCommandRecording:', err);
    } finally {
      setCommandRecording(null);
    }
  };

  const stopConfirmRecording = async () => {
    if (!confirmRecording) return;

    try {
      const status = await confirmRecording.getStatusAsync();
      if (status?.isRecording) await confirmRecording.stopAndUnloadAsync();

      const uri = confirmRecording.getURI();
      if (!uri) return;

      const base64 = await getBase64FromUri(uri);

      const res = await fetch('http://192.168.0.8:3000/voice/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ audio_base64: base64 }),
      });

      const data = await res.json();
      const text = data.transcription?.trim().toLowerCase();

      if (text?.includes('yes')) {
        const execRes = await fetch('http://192.168.0.8:3000/voice_command', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: transcribedText, confirm: true }),
        });

        const execJson = await execRes.json();
        const response = execJson.response || 'Action completed.';
        Speech.speak(response, { rate: 1.0 });
      } else {
        Speech.speak('Okay, cancelled the action.', { rate: 1.0 });
      }
    } catch (err) {
      console.error('❌ Error in stopConfirmRecording:', err);
    } finally {
      setConfirmRecording(null);
      setStatus('standby');
    }
  };

  if (!fontsLoaded) return null;

  const labelStyle = isDarkMode ? styles.labelDark : styles.labelLight;

  return (
    <View style={[styles.Container, { backgroundColor: isDarkMode ? '#212121' : '#FFF' }]}>
      {(status === 'listening' || status === 'initializing') && isRecording && (
        <View
          style={[
            styles.waveCircleContainer,
            {
              backgroundColor: isDarkMode ? '#303030' : '#FFF',
              ...Platform.select({
                web: { boxShadow: '0px 3px 4px rgba(0, 0, 0, 0.3)' },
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

      <Text style={labelStyle}>{labelText}</Text>

      {status === 'initializing' && <ActivityIndicator size="large" color="#1E88E5" style={{ marginTop: 20 }} />}

      {status !== 'initializing' && (
        <TouchableOpacity
          onPress={() => {
            if (commandRecording) {
              stopCommandRecording();
            } else if (confirmRecording) {
              stopConfirmRecording();
            } else {
              recordForDuration(5000, 'command');
            }
          }}
          style={[
            styles.micButton,
            {
              backgroundColor: isRecording ? '#E53935' : '#1E88E5',
            },
          ]}
        >
          <Text style={styles.micText}>{isRecording ? '⏹ Stop' : '🎙️ Speak'}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  Container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waveCircleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: 150,
    height: 150,
    borderRadius: 120,
    marginTop: 10,
    paddingHorizontal: 15,
  },
  waveBar: {
    width: 2,
    height: 40,
    borderRadius: 4,
    marginHorizontal: 3,
  },
  labelDark: {
    fontSize: 32,
    color: '#fff',
    textAlign: 'center',
    fontFamily: 'PlusJakartaSansBold',
    marginTop: 50,
  },
  labelLight: {
    fontSize: 32,
    color: '#000',
    textAlign: 'center',
    fontFamily: 'PlusJakartaSansBold',
    marginTop: 10,
  },
  micButton: {
    marginTop: 30,
    borderRadius: 60,
    paddingVertical: 16,
    paddingHorizontal: 32,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#1E88E5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  micText: {
    fontSize: 18,
    color: '#fff',
    fontFamily: 'PlusJakartaSansBold',
  },
});