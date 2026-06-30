import {
  View,
  Text,
  Animated,
  Easing,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Dimensions,
} from 'react-native';
import React, { useRef, useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { useAuth } from '@/auth';
import AngularLightBeams from './Graident';
import { useAppFonts } from '@/hooks/useFonts';

export default function AuraHeader() {
  const router = useRouter();
  const { user } = useAuth();

  const letters = ['A', 'U', 'R', 'A'];
  const animatedLetters = useRef(letters.map(() => new Animated.Value(0))).current;
  const beamIntensity = useRef(new Animated.Value(0)).current;
  const bgBrightness = useRef(new Animated.Value(0)).current;
  const buttonAnim = useRef(new Animated.Value(0)).current;
  const [showButton, setShowButton] = useState(false);
  const [fontsLoaded]=[useAppFonts]
  if (!fontsLoaded) return null;
  useEffect(() => {
    const letterAnimations = letters.map((_, index) =>
      Animated.timing(animatedLetters[index], {
        toValue: 1,
        duration: 600,
        delay: index * 800,
        easing: Easing.out(Easing.ease),
        useNativeDriver: false,
      })
    );

    const beamAnimation = Animated.timing(beamIntensity, {
      toValue: 1,
      duration: 6000,
      easing: Easing.linear,
      useNativeDriver: false,
    });

    const bgAnimation = Animated.timing(bgBrightness, {
      toValue: 1,
      duration: 300,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    });

    const buttonAnimation = Animated.timing(buttonAnim, {
      toValue: 1,
      duration: 800,
      easing: Easing.out(Easing.ease),
      useNativeDriver: false,
    });

    Animated.parallel([
      Animated.stagger(800, letterAnimations),
      Animated.parallel([beamAnimation, bgAnimation]),
    ]).start(() => {
      setShowButton(true);
      buttonAnimation.start();
    });
  }, []);

  const handleJoinOrTry = () => {
    if (user) {
      router.push('/aura-home');
    } else {
      router.push('/login');
    }
  };

  const containerBg = bgBrightness.interpolate({
    inputRange: [0, 1],
    outputRange: ['#0D0D0D', '#111'],
  });

  // Shadow styles split out for platform
  const shadowStyle = Platform.select({
    web: {
      boxShadow: '0 0 15px rgba(0, 0, 0, 0.2)',
    },
  });

  return (
    <Animated.View style={[styles.container, { backgroundColor: containerBg }]}>
      {/* Angular Light Beams in background */}
      <View style={styles.absoluteBeamWrapper}>
        <AngularLightBeams glow={beamIntensity} />
      </View>

      {/* Foreground Content */}
      <View style={styles.content}>
        <View style={styles.letterContainer}>
          {letters.map((letter, index) => (
            <Animated.Text
              key={index}
              style={[
                styles.letter,
                {
                  ...Platform.select({
                    web: {
                      textShadow: '0px 0px 20px rgba(255,255,255,1)',
                    },
                  }),
                  opacity: animatedLetters[index],
                  transform: [
                    {
                      translateY: animatedLetters[index].interpolate({
                        inputRange: [0, 1],
                        outputRange: [30, 0],
                      }),
                    },
                  ],
                },
              ]}
            >
              {letter}
            </Animated.Text>
          ))}
        </View>

        <Text style={styles.subtitle}>Introducing AURA AI by Team XT</Text>

        {/* Button */}
        {showButton && (
          <Animated.View
            style={{
              opacity: buttonAnim,
              transform: [
                {
                  translateY: buttonAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [20, 0],
                  }),
                },
              ],
            }}
          >
            <TouchableOpacity
              style={[
                styles.button,
                shadowStyle,
                Platform.OS === 'web' ? { cursor: 'pointer' } : {},
                {boxShadow: '0 2px 20px rgb(255, 255, 255)'}
              ]}

              onPress={handleJoinOrTry}
              activeOpacity={0.8}
            >
              <Text style={styles.buttonText}>JOIN US</Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 200,
    position: 'relative',
    backgroundColor: '0D0D0D',
  },
  absoluteBeamWrapper: {
    ...StyleSheet.absoluteFillObject,
    zIndex: -1, // behind overlay and content
  },
  content: {
    position: 'relative',
    zIndex: 1, // above overlay
    alignItems: 'center',
    width: '100%',
    
  },
  letterContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    marginLeft:40,
  },
  letter: {
    color: '#FFFFFF',
    fontSize: 140,
    fontFamily:'PriosOne',
    letterSpacing: 140 * 0.5,
  },
  subtitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontFamily: 'PlusJakartaSansExtraLight',
    opacity: 0.6,
    marginTop: 10,
    marginBottom: 30,
  },
  button: {
    backgroundColor: '#BEBEBE',
    paddingHorizontal: 80,
    paddingVertical: 15,
    borderRadius: 25,
    marginTop: 190,
    minWidth: 190,
  },
  buttonText: {
    color: '#000000',
    fontSize: 36,
    textAlign: 'center',
    fontFamily: 'PlusJakartaSansBold',
  },
});
