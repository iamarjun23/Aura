import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Animated,
  ScrollView,
  Dimensions,
  LayoutChangeEvent,
  Platform,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { useRouter } from 'expo-router';
import Navbar from '../Navbar/index';
import Sidebar from '../Sidebar';
import { useApp } from '@/context/AppContext';
import { useAppFonts } from '@/hooks/useFonts';

type Route =
  | "/Aura-add_on/Components/Aura-Keyboard"
  | "/Aura-add_on/Components/Aura-AI"
  | "/Aura-add_on/Components/Aura-Voice-Assistant"
  | "/Aura-add_on/Components/Aura-Web-Services"
  | "/Aura-add_on/Components/Aura-Air-Assistant";

export default function FourBoxes() {
  const router = useRouter();
  const { isDarkMode } = useApp();
  const [containerWidth, setContainerWidth] = useState(0);
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const numPerRow = sidebarExpanded ? 2 : 3;
  const sidebarWidth = useRef(new Animated.Value(75)).current;
  const contentMarginLeft = sidebarWidth;
  const [fontsLoaded]=[useAppFonts]
  if (!fontsLoaded) return null;
  const toggleSidebar = () => {
    Animated.timing(sidebarWidth, {
      toValue: sidebarExpanded ? 75 : 250,
      duration: 300,
      useNativeDriver: false,
    }).start();
    setSidebarExpanded(!sidebarExpanded);
  };

  const boxes = [
    {
      label: 'Aura Air Keyboard',
      route: '/Aura-add_on/Components/Aura-Keyboard',
      image: require('../Aura-add_on/assets/Images/keyboard.png'),
    },
    {
      label: 'Aura AI',
      route: '/Aura-add_on/Components/Aura-AI',
      image: require('../Aura-add_on/assets/Images/Aura-AI.png'),
    },
    {
      label: "Aura's Voice Assistant",
      route: '/Aura-add_on/Components/Aura-Voice-Assistant',
      image: require('../Aura-add_on/assets/Images/Voice-Assistant.png'),
    },
    {
      label: "Aura's Web Services",
      route: '/Aura-add_on/Components/Aura-Web-Services',
      image: require('../Aura-add_on/assets/Images/Web-Services.png'),
    },
    {
      label: "Aura's Air Assistant",
      route: '/Aura-add_on/Components/Aura-Air-Assistant',
      image: require('../Aura-add_on/assets/Images/Air-Assistant.png'),
    },
  ];

  const onLayout = (event: LayoutChangeEvent) => {
    const { width } = event.nativeEvent.layout;
    setContainerWidth(width);
  };

  const calculateBoxWidth = (containerWidth: number, sidebarWidth: number) => {
    const spaceBetween = sidebarExpanded ? 20 : 10;
    const availableWidth = containerWidth - sidebarWidth - 100;
    const numOfBoxes = sidebarExpanded ? 2 : 3;
    return (availableWidth - spaceBetween * (numOfBoxes - 1)) / numOfBoxes;
  };

  const currentSidebarWidth = sidebarExpanded ? 250 : 65;
  const boxWidth = containerWidth ? calculateBoxWidth(containerWidth, currentSidebarWidth) : 0;

  return (
    <View style={[styles.container, { backgroundColor: isDarkMode ? '#212121' : '#fff' }]}>
      <Animated.View style={[styles.sidebar, { width: sidebarWidth }]}>
        <Sidebar sidebarExpanded={sidebarExpanded} setSidebarExpanded={toggleSidebar} />
      </Animated.View>

      <Animated.View style={[styles.contentWrapper, { marginLeft: contentMarginLeft }]}>
        <View style={styles.navbar}>
          <Navbar sidebarExpanded={sidebarExpanded} />
        </View>

        <ScrollView contentContainerStyle={styles.contentContainer} onLayout={onLayout}>
          <View style={styles.powerUpContainer}>
            <Text style={[styles.powerUpText, { color: isDarkMode ? '#F3F3F3' : '#2B2B2B' }]}>
              Power Up Aura
            </Text>
          </View>

          <View
            style={[
              styles.boxContainer,
              {
                justifyContent: sidebarExpanded ? 'flex-start' : 'center',
              },
            ]}
          >
            {boxes.map((box, index) => (
              <TouchableOpacity
                key={index}
                activeOpacity={0.9}
                onPressIn={() => setHoveredIndex(index)}
                onPressOut={() => setHoveredIndex(null)}
                onPress={() => router.push(box.route as Route)}
                style={[
                  styles.boxWrapper,
                  {
                    width: boxWidth,
                    margin: sidebarExpanded ? 55 : 25,
                    backgroundColor: isDarkMode ? '#1b1b1b' : '#ffffff',
                    borderColor: isDarkMode ? 'rgb(255, 255, 255)' : 'rgba(0,0,0,0.1)',
                    elevation: hoveredIndex === index ? 8 : 2,
                    transform: hoveredIndex === index ? [{ scale: 1.03 }] : [],
                    marginTop: index >= numPerRow ? 60 : 0,
                    ...Platform.select({
  web: {
    boxShadow: hoveredIndex === index
      ? '0px 1px 10px rgb(0, 0, 0)'
      : '0px 1px 11px rgb(255, 255, 255)',
  },
}),
                  },
                ]}
              >
                <View style={styles.boxInner}>
                  <View style={styles.imageContainer}>
                    <Image
                      source={box.image}
                      style={[styles.boxImage, { tintColor: isDarkMode ? '#fff' : '#000' }]}
                      resizeMode="cover"
                    />
                  </View>
                  {hoveredIndex !== index && (
                    <BlurView
                      intensity={20}
                      tint={isDarkMode ? 'dark' : 'light'}
                      style={styles.blurContainer}
                      pointerEvents="none"
                    />
                  )}
                  <Text style={[styles.boxLabel, { color: isDarkMode ? '#fff' : '#000' }]}>
                    {box.label}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#212121',
  },
  sidebar: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    borderRightWidth: 1,
    borderRightColor: '#ddd',
    zIndex: 10,
    backgroundColor: '#212121',
  },
  contentWrapper: {
    flex: 1,
  },
  navbar: {
    backgroundColor: '#212121',
    justifyContent: 'center',
    zIndex: 5,
    height: 60,
  },
  contentContainer: {},
  powerUpContainer: {
    paddingVertical: 10,
    paddingTop: 80,
  },
  powerUpText: {
    fontSize: 36,
    fontWeight: 'bold',
    paddingLeft: 80,
    fontFamily: 'PlusJakartaSansBold',
  },
  boxContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    marginTop: 30,
    borderColor:'#FFF'
  },
  boxWrapper: {
    height: 150,
    borderRadius: 30,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    
  },
  boxInner: {
    flex: 1,
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageContainer: {
    width: '100%',
    height: '100%',
    position: 'absolute',
    top: 0,
    left: 0,
  },
  boxImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 0,
  },
  boxLabel: {
    fontSize: 24,
    fontFamily: 'PlusJakartaSansBold',
    textAlign: 'center',
    zIndex: 2,
  },
  blurContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    zIndex: 1,
    borderRadius: 30,
  },
});
