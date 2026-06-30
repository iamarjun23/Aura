import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Image,
  Animated,
  Text,
  ScrollView,
  Platform
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useApp } from '@/context/AppContext';
import { Feather } from '@expo/vector-icons';
import { useAppFonts } from '@/hooks/useFonts';
const getStorageKey = (folderName: string) => `CHAT_THREAD_HISTORY_${folderName}`;

interface ThreadPreview {
  id: string;
  text: string;
  timestamp: number;
}
interface FolderThreads {
  folder: FolderName;
  threads: ThreadPreview[];
}
interface SidebarProps {
  sidebarExpanded: boolean;
  setSidebarExpanded: React.Dispatch<React.SetStateAction<boolean>>;
}
type FolderName = 'chat-screen';

export default function Sidebar({ sidebarExpanded, setSidebarExpanded }: SidebarProps) {
  const router = useRouter();
  const { isDarkMode } = useApp();
  const sidebarWidth = useRef(new Animated.Value(75)).current;
  const [folderThreads, setFolderThreads] = useState<FolderThreads[]>([]);
  const logoImage = isDarkMode
  ? sidebarExpanded
    ? require('../assets/images/expanded-logo-dark.png')
    : require('../assets/images/Aura-Logo-dark.png')
  : sidebarExpanded
  ? require('../assets/images/expanded-logo.png')
  : require('../assets/images/Aura-Logo.png');
  useEffect(() => {
    Animated.timing(sidebarWidth, {
      toValue: sidebarExpanded ? 250 : 75,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [sidebarExpanded]);

  useEffect(() => {
    async function loadPreviews() {
      const folders: FolderName[] = ['chat-screen'];
      const allFolderThreads: FolderThreads[] = [];

      for (const folder of folders) {
        try {
          const saved = await AsyncStorage.getItem(getStorageKey(folder));
          const threadsData = saved ? JSON.parse(saved) : [];

          // Map threads to ThreadPreview and sort newest first
          const threads: ThreadPreview[] = threadsData
            .map((t: any) => ({
              id: t.id,
              text: t.messages?.length
                ? t.messages[t.messages.length - 1].text
                : 'No messages yet',
              timestamp: new Date(
                t.updatedAt ??
                t.messages?.[t.messages.length - 1]?.timestamp ??
                Date.now()
              ).getTime(),
            }))
            .sort((a: { timestamp: number; }, b: { timestamp: number; }) => b.timestamp - a.timestamp)
            .slice(0, 3); // only top 3 per folder

          allFolderThreads.push({ folder, threads });
        } catch (e) {
          console.error(`Failed to load previews for ${folder}`, e);
        }
      }

      setFolderThreads(allFolderThreads);
    }

    if (sidebarExpanded) {
      loadPreviews();
    }
  }, [sidebarExpanded]);

  const handleThreadPress = (folder: FolderName, threadId: string) => {
    const path = `/${folder}` as
      | '/chat-screen'
    router.push({ pathname: path, params: { threadId } });
  };

  // Friendly folder display names
  const folderDisplayNames: Record<FolderName, string> = {
    'chat-screen': 'Chat',
  };
  const [fontsLoaded] = useAppFonts();
  if (!fontsLoaded) return null;

  return (
    <Animated.View
      style={[
        styles.sidebar,
        {
          width: sidebarWidth,
          backgroundColor: isDarkMode ? '#171717' : '#FFFFFF',
          elevation: 5,
        },
      ]}
    >
      <TouchableOpacity
        onPress={() => setSidebarExpanded((prev) => !prev)}
        style={[styles.sidebarBody, { backgroundColor: isDarkMode ? '#171717' : '#fff' }]}
        activeOpacity={1}
      >
        <View style={styles.sidebarContent}>
          {/* Top Section */}
          <View style={[styles.topSection, { flexDirection: sidebarExpanded ? 'row' : 'column' }]}>
            <TouchableOpacity onPress={() => router.push('/aura-home')}>
              <Image
                source={
                  isDarkMode
                    ? require('../assets/images/aura-home-dark.png')
                    : require('../assets/images/aura-home.png')
                }
                style={styles.icon}
                resizeMode="contain"
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.editButton,
                sidebarExpanded ? styles.editRightOfImage : styles.editBelowImage,
                { backgroundColor: isDarkMode ? '#171717' : '#fff' },
              ]}
            >
              <Feather
                name="edit"
                size={42}
                color={isDarkMode ? '#fff' : '#121212'}
                onPress={() => setSidebarExpanded((prev) => !prev)}
              />
            </TouchableOpacity>
          </View>

          {/* History Header */}
          {sidebarExpanded && (
            <Text style={[styles.historyHeader, { color: isDarkMode ? '#fff' : '#171717' }]}>
              History
            </Text>
          )}

          {/* Threads Preview Section */}
{sidebarExpanded && (
  <View style={styles.threadScroll}>
    {folderThreads.length === 0 && (
      <Text
        style={{
          color: isDarkMode ? '#777' : '#999',
          paddingHorizontal: 16,
          fontStyle: 'italic',
        }}
      >
        No threads available
      </Text>
    )}

    {folderThreads.map(({ folder, threads }) => (
      <View key={folder} style={styles.folderSection}>
        <Text
          style={[
            styles.folderHeader,
            { color: isDarkMode ? '#bbb' : '#222' },
          ]}
        >
          {folderDisplayNames[folder]}
        </Text>

        {threads.length === 0 && (
          <Text style={[styles.noThreadsText, { color: isDarkMode ? '#777' : '#999' }]}>
            No threads here
          </Text>
        )}

        {threads.map(({ id, text }) => (
          <TouchableOpacity
            key={id}
            onPress={() => handleThreadPress(folder, id)}
            style={[
              styles.threadCard,
              {
                backgroundColor: isDarkMode ? '#1e1e1e' : '#f9f9f9',
                ...(Platform.OS === 'web'
                  ? {
                      boxShadow: isDarkMode
                        ? '0px 2px 4px rgba(0, 0, 0, 0.15)'
                        : '0px 2px 4px rgba(170, 170, 170, 0.15)',
                    }
                  : {}),
                elevation: 3,
              },
            ]}
          >
            <Text style={[styles.threadPreview, { color: isDarkMode ? '#ccc' : '#444' }]}>
              {text.length > 50 ? text.slice(0, 47) + '...' : text}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    ))}
  </View>
)}

        </View>

        {/* Bottom Logo */}
        <View style={styles.bottomContainer}>
          <TouchableOpacity onPress={() => router.push('/Aura-add_on')} style={styles.menuItemBottom}>
<Image
  source={logoImage}
  resizeMode="contain"
  style={[
    styles.bottomLogo,
    Platform.select({
      web: {
        boxShadow: isDarkMode
          ? '0px 6px 6px rgb(255, 255, 255)' // corrected for opacity
          : '0px 6px 12px rgb(255, 247, 247)',
      },
    }) as any,
  ]}
/>

          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    height: '100%',
    zIndex: 2,
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    
  },
  sidebarBody: {
    flex: 1,
    paddingVertical: 20,
  },
  sidebarContent: {
    flex: 1,
  },
  topSection: {
    marginBottom: 70,
    marginLeft: 10,
    gap: 35,
    alignItems: 'center',
  },
  icon: {
    width: 55,
    height: 55,
    marginRight: 5,
  },
  editButton: {
    padding: 10,
    marginTop: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editRightOfImage: {
    marginLeft: 'auto',
    marginRight: 10,
  },
  editBelowImage: {
    marginTop: 10,
    alignSelf: 'center',
  },
  historyHeader: {
    fontSize: 16,
    fontFamily:'PlusJakartaSans',
    fontWeight: '600',
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  threadScroll: {
    paddingHorizontal: 12,
    marginTop: 10,
  },
  folderSection: {
    marginBottom: 25,
  },
  folderHeader: {
    fontSize: 16,
    fontWeight: '300',
    marginBottom: 8,
    paddingHorizontal: 8,
    fontFamily:'PlusJakartaSans',
  },
  noThreadsText: {
    fontStyle: 'italic',
    paddingHorizontal: 16,
    marginBottom: 10,
    fontFamily:'PlusJakartaSans',
  },
  threadCard: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
    fontFamily:'PlusJakartaSans',
  },
  threadPreview: {
    fontSize: 13,
    lineHeight: 18,
  },
  bottomContainer: {
    justifyContent: 'flex-end',
  },
  bottomLogo: {
    width: '100%',
    height: 70,
  },
  menuItemBottom: {
    alignItems: 'center',

  },
});
