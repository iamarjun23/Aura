import React, { useState, useEffect } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  ActivityIndicator,
  Image,
  TouchableOpacity,
} from 'react-native';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { Aura_Auth } from '@/utils/FIrebaseConfig';
import { useRouter } from 'expo-router';
import { useApp } from '@/context/AppContext';
import * as Font from 'expo-font';
import { useAuth } from '@/auth';

const loadFonts = async () => {
  await Font.loadAsync({
    'Font': require('../assets/fonts/Plus_Jakarta_Sans/static/PlusJakartaSans-Regular.ttf'),
    'Font-Bold': require('../assets/fonts/Plus_Jakarta_Sans/static/PlusJakartaSans-Bold.ttf'),
  });
};

export default function Login() {
  const [email, setEmail] = useState('');
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { isDarkMode } = useApp();
  const { signInWithGoogle, signInWithGithub } = useAuth();


  // Load fonts once on component mount
  useEffect(() => {
    loadFonts().then(() => setFontsLoaded(true));
  }, []);

  const handleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      await signInWithEmailAndPassword(Aura_Auth, email, password);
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

  return (
    <View style={[styles.container, { backgroundColor: isDarkMode ? '#111' : '#e0e0e0' }]}>
      <View style={styles.centeredContent}>
        <View style={styles.topSection}>
          <Text style={[styles.emoji, { color: isDarkMode ? '#fff' : '#000' }]}>😊</Text>
          <Text style={[styles.connectText, { color: isDarkMode ? '#fff' : '#000' }]}>
            Connect with us
          </Text>
        </View>

        <View style={styles.formContainer}>
          <Text style={[styles.subText, { color: isDarkMode ? '#ccc' : '#555' }]}>
            Enter your email
          </Text>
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
              },
            ]}
          />

          <Text style={[styles.subText, { color: isDarkMode ? '#ccc' : '#555' }]}>
            Enter your password
          </Text>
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
              },
            ]}
          />

          <TouchableOpacity
            style={[styles.loginButton, { backgroundColor: loading ? '#999' : '#777' }]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Text style={styles.buttonText}>Login</Text>
            )}
          </TouchableOpacity>

          {!!error && <Text style={styles.error}>{error}</Text>}

          <View style={styles.bottomSection}>
            <Text style={[styles.link, { color: isDarkMode ? '#aaa' : '#666', textAlign: 'center' }]}>
              Don't have an account?{' '}
              <Text
                style={{ textDecorationLine: 'underline', color: isDarkMode ? '#fff' : '#000' }}
                onPress={() => router.push('/signup')}
              >
                Sign up
              </Text>
            </Text>
            <Text style={[styles.continueText, { color: isDarkMode ? '#ccc' : '#555' }]}>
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
              <TouchableOpacity
                style={styles.socialButton}
                onPress={signInWithGithub}
              >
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
    marginTop: 40,
    alignSelf: 'flex-start',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  emoji: {
    fontSize: 50,
    marginRight: 10,
  },
  connectText: {
    fontSize: 56,
    fontWeight: 'bold',
    fontFamily: 'Font-Bold',  // Apply bold font
  },
  formContainer: {
    width: '100%',
    maxWidth: 500,
  },
  subText: {
    fontSize: 20,
    marginBottom: 10,
    textAlign: 'left',
    fontFamily: 'Font', // Apply regular font
  },
  input: {
    borderWidth: 1,
    padding: 15,
    marginBottom: 20,
    borderRadius: 15,
    width: '100%',
    height: 60,
    fontSize: 16,
    fontFamily: 'Font', // Apply regular font
  },
  loginButton: {
    borderRadius: 15,
    paddingVertical: 15,
    marginVertical: 20,
    width: '100%',
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'Font-Bold',  // Apply bold font for button text
  },
  error: {
    color: 'red',
    marginBottom: 10,
    textAlign: 'center',
    fontFamily: 'Font',  // Apply regular font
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
    fontFamily: 'Font',  // Apply regular font
  },
  continueText: {
    fontSize: 16,
    marginBottom: 15,
    fontFamily: 'Font',  // Apply regular font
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
