import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ScrollView,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { useApp } from '@/context/AppContext';
import Icon from 'react-native-vector-icons/Feather';
import { useAppFonts } from '@/hooks/useFonts';
import { router } from 'expo-router';
import { getThreadHistory, saveThreadToHistory, ChatThread } from '@/utils/History';
import { useDownload } from '@/context/DownloadContext';

const folderName = 'services-chat-screen';

const screenWidth = Dimensions.get('window').width;
const screenHeight = Dimensions.get('window').height;

export default function Index() {
  const { isDarkMode, sidebarExpanded } = useApp();
  const textColor = isDarkMode ? '#eee' : '#000';
  const subTextColor = isDarkMode ? '#F3F3F3' : '#555';
  const borderColor = isDarkMode ? '#F3F3F3' : '#000';
  const bgColor = isDarkMode ? '#212121' : '#fff';
  const boxBg = isDarkMode ? '#333' : '#e0e0e0';
  const [fontLoaded]=useAppFonts();
  const [setIsInstalled] = useState(false);
  const [ setIsInstalling] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const rightSpacing = 250;
  const contentWidth = screenWidth - (sidebarExpanded ? 250 + rightSpacing : 65);
  const imageWidth = sidebarExpanded ? contentWidth - 40 : screenWidth * 0.6;
  const imageHeight = sidebarExpanded ? screenHeight * 0.6 : screenHeight * 0.5;
  const [chatHistory, setChatHistory] = useState<ChatThread[]>([]);
  const { downloads, updateStatus } = useDownload();
const myId = 'web'; // Match this ID with what's defined in defaultDownloads

const myStatus = downloads.find(d => d.id === myId)?.status ?? 'pending';
const isInstalled = myStatus === 'completed';
const isInstalling = myStatus === 'downloading';

const handleInstall = () => {
  if (!isInstalled && !isInstalling) {
    updateStatus(myId, 'downloading');
    setTimeout(() => updateStatus(myId, 'completed'), 2000);
  }
};
    useEffect(() => {
  const loadHistory = async () => {
    const history = await getThreadHistory(folderName);
    if (history && history.length > 0) {
      setChatHistory(history);
    }
  };

  loadHistory();
}, []);


  const handleStart = async () => {
    if (isInstalled && !isStarting) {
      setIsStarting(true);
            setTimeout(() => {
        router.push('/services-chat-screen')
      }, 1000);
    }
  };

  const buttonBgColor = sidebarExpanded
    ? isDarkMode ? '#323030' : '#FFFF'
    : isDarkMode ? '#323030' : '#FFFFF';

  const iconBgColor = sidebarExpanded
    ? isDarkMode ? '#323030' : '#F3F3F3'
    : isDarkMode ? '#323030' : '#F3F3F3';

  return (
    <ScrollView
      contentContainerStyle={[
        styles.scrollContainer,
        { backgroundColor: bgColor, minHeight: screenHeight },
      ]}
      keyboardShouldPersistTaps="handled"
    >
      <Text
        style={[
          styles.heading,
          { color: textColor },
          sidebarExpanded && { marginLeft: 50 },
        ]}
      >
        Aura's Web Services
      </Text>

      <View style={{ width: '100%', marginTop: 20 }}>
        {sidebarExpanded ? (
          <View style={{ alignItems: 'flex-start', width: '100%' }}>
            <View
              style={{
                width: imageWidth,
                height: imageHeight,
                backgroundColor: boxBg,
                borderColor: borderColor,
                borderRadius: 30,
                padding: 1,
                justifyContent: 'center',
                alignItems: 'center',
                marginBottom: 50,
                overflow: 'hidden',
                marginLeft: 30,
              }}
            >
              <View style={{ width: '100%', height: '100%', position: 'relative' }}>
                <Image
                  source={require('../../assets/Images/Air_Keyboard.png')}
                  style={{
                    width: '100%',
                    height: '100%',
                    ...(isDarkMode && { tintColor: 'white' }),
                  }}
                  resizeMode="cover"
                />
                <BlurView
                  intensity={60}
                  tint={isDarkMode ? 'dark' : 'light'}
                  style={StyleSheet.absoluteFill}
                />
              </View>
            </View>

            <Text style={[styles.subHeading, { color: textColor }]}>System Requirements</Text>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginTop: 20,
                width: '100%',
                paddingHorizontal: 20,
              }}
            >
              <View style={{ flex: 1 }}>
                <Text style={[styles.requirements, { color: subTextColor }]}>
                  CPU: Modern 6-core or 8-core
                </Text>
                <Text style={[styles.requirements, { color: subTextColor }]}>
                  RAM: 4–8 GB
                </Text>
                <Text style={[styles.requirements, { color: subTextColor }]}>
                  Disk: SSD 5–10 GB free
                </Text>
                <Text style={[styles.requirements, { color: subTextColor }]}>
                  OS: macOS/Windows (Windows Preferred)
                </Text>
              </View>

              <View style={{ flex: 1, marginLeft: 20 }}>
                <Text style={[styles.requirements, { color: subTextColor }]}>
                  GPU: GTX 950 or better
                </Text>
                <Text style={[styles.requirements, { color: subTextColor }]}>RAM: 2+ GB</Text>
              </View>

              <View>
                <TouchableOpacity
                  style={[
                    styles.installButton,
                    { backgroundColor: buttonBgColor, borderColor },
                  ]}
                  onPress={isInstalled ? handleStart : handleInstall}
                  disabled={isInstalling || isStarting}
                >
                  <View style={[styles.iconCircle, { backgroundColor: iconBgColor }]}>
                    <Icon
                      name={
                        isInstalled
                          ? isStarting
                            ? 'loader'
                            : 'play'
                          : isInstalling
                          ? 'loader'
                          : 'arrow-down'
                      }
                      size={25}
                      color={textColor}
                    />
                  </View>
                  <Text style={[styles.installText, { color: textColor }]}>
                    {isInstalled
                      ? isStarting
                        ? 'Starting'
                        : 'Start'
                      : isInstalling
                      ? 'Installing'
                      : 'Install'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ) : (
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              marginLeft: 20,
            }}
          >
            <View
              style={{
                width: imageWidth,
                height: imageHeight,
                backgroundColor: boxBg,
                borderColor: borderColor,
                borderRadius: 30,
                padding: 1,
                justifyContent: 'center',
                alignItems: 'center',
                overflow: 'hidden',
              }}
            >
              <View style={{ width: '100%', height: '100%', position: 'relative' }}>
                <Image
                  source={require('../../assets/Images/Air_Keyboard.png')}
                  style={{
                    width: '100%',
                    height: '100%',
                    ...(isDarkMode && { tintColor: 'rgba(255, 255, 255, 1)' }),
                  }}
                  resizeMode="cover"
                />
                <BlurView
                  intensity={50}
                  tint={isDarkMode ? 'dark' : 'light'}
                  style={StyleSheet.absoluteFill}
                />
              </View>
            </View>

            <View style={{ flex: 1, marginLeft: 20 }}>
              <Text style={[styles.subHeading, { color: textColor }]}>System Requirements</Text>
              <Text style={[styles.requirements, { color: subTextColor, marginTop: 10 }]}>
                {'\n'} CPU: Modern 6-core or 8-core
                {'\n'} RAM: 4 – 8 GB
                {'\n'} Disk: SSD with at least 5–10 GB free
                {'\n'} OS: macOS/Windows (Windows Preferred)
                {'\n'}
                {'\n'} GPU: NVIDIA GPU with ≥8 GB VRAM
                {'\n'} RAM: 2+ GB
              </Text>

              <TouchableOpacity
                style={[
                  styles.startButton,
                  {
                    backgroundColor: buttonBgColor,
                    borderColor,
                    marginTop: 50,
                  },
                ]}
                onPress={isInstalled ? handleStart : handleInstall}
                disabled={isInstalling || isStarting}
              >
                <View style={styles.startContent}>
                  <View style={[styles.iconCircle, { backgroundColor: iconBgColor }]}>
                    <Icon
                      name={
                        isInstalled
                          ? isStarting
                            ? 'loader'
                            : 'play'
                          : isInstalling
                          ? 'loader'
                          : 'arrow-down'
                      }
                      size={25}
                      color={textColor}
                    />
                  </View>
                  <Text style={[styles.startText, { color: textColor }]}>
                    {isInstalled
                      ? isStarting
                        ? 'Starting'
                        : 'Start'
                      : isInstalling
                      ? 'Installing'
                      : 'Install'}
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    paddingVertical: 50,
    paddingHorizontal: 20,
    flexGrow: 1,
  },
  heading: {
    fontSize: 32,
    fontFamily: 'PlusJakartaSansBold',
    marginBottom: 40,
    marginLeft: 70,
    marginTop: 50,
  },
  requirements: {
    fontSize: 22,
    lineHeight: 40,
    fontFamily: 'PlusJakartaSans',
    marginBottom: 4,
    marginLeft: 50,
  },
  startButton: {
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 15,
    borderWidth: 1,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 50,
    width: 200,
    height: 70,
    borderColor:'#FFF'
  },
  startContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  startText: {
    fontSize: 26,
    marginLeft: 28,
  },
  subHeading: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 1,
    marginLeft: 50,
    fontFamily: 'PlusJakartaSansBold',
  },
  installButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 15,
    marginRight: 0,
    width: 200,
    height: 70,
    borderWidth: 1,
  },
  installText: {
    fontSize: 26,
    alignSelf: 'center',
    marginLeft: 20,
  },
  iconCircle: {
    padding: 6,
    borderRadius: 30,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    elevation:2,
  },
});

