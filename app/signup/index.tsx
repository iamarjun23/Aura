import React, { useState, useEffect } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  ActivityIndicator,
  Image,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { Aura_Auth } from '@/utils/FIrebaseConfig';
import { useRouter } from 'expo-router';
import { useApp } from '@/context/AppContext';
import * as Font from 'expo-font';
import { useAuth } from '@/auth';

// Get screen dimensions
const { width, height } = Dimensions.get('window');

// Load fonts
const loadFonts = async () => {
  await Font.loadAsync({
    'Font': require('../assets/fonts/Plus_Jakarta_Sans/static/PlusJakartaSans-Regular.ttf'),
    'Font-Bold': require('../assets/fonts/Plus_Jakarta_Sans/static/PlusJakartaSans-Bold.ttf'),
  });
};

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { isDarkMode } = useApp();
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const { signInWithGoogle } = useAuth();

  // Load fonts when the component mounts
  useEffect(() => {
    loadFonts().then(() => setFontsLoaded(true));
  }, []);

  const handleSignup = async () => {
    setLoading(true);
    setError('');
    try {
      const userCredential = await createUserWithEmailAndPassword(Aura_Auth, email, password);
      await updateProfile(userCredential.user, {
        displayName: name,
      });
      setLoading(false);
      router.replace('/Aura_Home');
    } catch (e: any) {
      setLoading(false);
      setError(e.message);
    }
  };

  if (!fontsLoaded) {
    return <ActivityIndicator size="large" color="#0000ff" />;
  }

  // Conditional styling based on screen size
  const adjustFontSize = width < 350 ? 14 : 16;
  const adjustInputHeight = width < 350 ? 50 : 60;
  const adjustPadding = width < 350 ? 12 : 15;
  const adjustMargin = width < 350 ? 10 : 20;
  const adjustButtonHeight = width < 350 ? 50 : 60;

  return (
    <View style={[styles.container, { backgroundColor: isDarkMode ? '#111' : '#e0e0e0' }]}>
      <View style={styles.centeredContent}>
        <View style={styles.topSection}>
          <Text style={[styles.emoji, { color: isDarkMode ? '#fff' : '#000' }]}>🌟</Text>
          <Text style={[styles.connectText, { color: isDarkMode ? '#fff' : '#000' }]}>
            Create your Aura
          </Text>
        </View>

        <View style={styles.formContainer}>
          <Text style={[styles.subText, { color: isDarkMode ? '#ccc' : '#555', fontSize: adjustFontSize }]}>Enter your name</Text>
          <TextInput
            placeholder="Full Name"
            placeholderTextColor={isDarkMode ? '#aaa' : '#666'}
            value={name}
            onChangeText={setName}
            style={[
              styles.input,
              {
                backgroundColor: isDarkMode ? '#333' : '#fff',
                color: isDarkMode ? '#fff' : '#000',
                borderColor: isDarkMode ? '#555' : '#ddd',
                height: adjustInputHeight,
                padding: adjustPadding,
                fontSize: adjustFontSize,
              },
            ]}
          />

          <Text style={[styles.subText, { color: isDarkMode ? '#ccc' : '#555', fontSize: adjustFontSize }]}>Enter your email</Text>
          <TextInput
            placeholder="Email"
            placeholderTextColor={isDarkMode ? '#aaa' : '#666'}
            value={email}
            onChangeText={setEmail}
            style={[
              styles.input,
              {
                backgroundColor: isDarkMode ? '#333' : '#fff',
                color: isDarkMode ? '#fff' : '#000',
                borderColor: isDarkMode ? '#555' : '#ddd',
                height: adjustInputHeight,
                padding: adjustPadding,
                fontSize: adjustFontSize,
              },
            ]}
          />

          <Text style={[styles.subText, { color: isDarkMode ? '#ccc' : '#555', fontSize: adjustFontSize }]}>Create your password</Text>
          <TextInput
            placeholder="Password"
            placeholderTextColor={isDarkMode ? '#aaa' : '#666'}
            value={password}
            secureTextEntry
            onChangeText={setPassword}
            style={[
              styles.input,
              {
                backgroundColor: isDarkMode ? '#333' : '#fff',
                color: isDarkMode ? '#fff' : '#000',
                borderColor: isDarkMode ? '#555' : '#ddd',
                height: adjustInputHeight,
                padding: adjustPadding,
                fontSize: adjustFontSize,
              },
            ]}
          />

          <TouchableOpacity
            style={[styles.signupButton, { backgroundColor: loading ? '#999' : '#777', height: adjustButtonHeight }]}
            onPress={handleSignup}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Text style={[styles.buttonText, { fontSize: adjustFontSize }]}>Sign Up</Text>
            )}
          </TouchableOpacity>

          {!!error && <Text style={styles.error}>{error}</Text>}

          <View style={styles.bottomSection}>
            <Text
              style={[styles.link, { color: isDarkMode ? '#aaa' : '#666', textAlign: 'center', fontSize: adjustFontSize }]}
            >
              Already have an account?{' '}
              <Text
                style={{ textDecorationLine: 'underline', color: isDarkMode ? '#fff' : '#000' }}
                onPress={() => router.push('/login')}
              >
                Login
              </Text>
            </Text>
            <Text style={[styles.continueText, { color: isDarkMode ? '#ccc' : '#555', fontSize: adjustFontSize }]}>
              Continue with
            </Text>

            <View style={styles.socialButtons}>
              <TouchableOpacity style={styles.socialButton} onPress={signInWithGoogle}>
                <Image
                  source={require('../assets/icons/google.png')}
                  style={{ width: 30, height: 30 }}
                  resizeMode="contain"
                />
              </TouchableOpacity>
              <TouchableOpacity style={styles.socialButton}>
                <Image
                  source={require('../assets/icons/github.png')}
                  style={{
                    width: 30,
                    height: 30,
                    tintColor: isDarkMode ? '#fff' : '#000',
                  }}
                  resizeMode="contain"
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>

      <Image
        source={require('../assets/images/lg-Sp.png')}
        style={styles.bottomImage}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centeredContent: {
    flex: 1,
    width: '100%',
    maxWidth: 700,
    paddingHorizontal: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 40,
    marginTop: 90,
    alignSelf: 'flex-start',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  emoji: {
    fontSize: 50,
    marginRight: 10,
  },
  connectText: {
    fontSize: 54,
    fontWeight: 'bold',
    fontFamily: 'Font-Bold',
  },
  formContainer: {
    width: '100%',
    maxWidth: 500,
  },
  subText: {
    marginBottom: 10,
    textAlign: 'left',
    fontFamily: 'Font',
  },
  input: {
    borderWidth: 1,
    marginBottom: 20,
    borderRadius: 15,
    width: '100%',
    fontFamily: 'Font',
  },
  signupButton: {
    borderRadius: 15,
    paddingVertical: 15,
    marginVertical: 20,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontFamily: 'Font-Bold',
  },
  error: {
    color: 'red',
    marginBottom: 10,
    textAlign: 'center',
    fontFamily: 'Font',
  },
  bottomSection: {
    width: '100%',
    alignItems: 'center',
    marginTop: 20,
  },
  link: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
    fontFamily: 'Font',
  },
  continueText: {
    fontSize: 16,
    marginBottom: 15,
    fontFamily: 'Font',
  },
  socialButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    width: '100%',
    gap: 30,
  },
  socialButton: {
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 25,
  },
  bottomImage: {
    position: 'absolute',
    bottom: 0,
    right: -400,
    width: '70%',
    height: '40%',
    pointerEvents: 'none',
  },
});

