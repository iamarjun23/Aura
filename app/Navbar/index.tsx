import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Modal,
  Pressable,
  TextInput,
} from 'react-native';
import { usePathname, router } from 'expo-router';
import SwitchToggle from 'react-native-switch-toggle';
import { Entypo, FontAwesome5, Feather } from '@expo/vector-icons';
import { useApp } from '@/context/AppContext';
import { BlurView } from 'expo-blur';
import { signOut } from 'firebase/auth';
import { Aura_Auth } from '@/utils/FIrebaseConfig';
import { useAppFonts } from '@/hooks/useFonts';
import { useAuth } from '@/auth';
import { useDownload } from '@/context/DownloadContext';
import { clearAllChatData } from '@/utils/History';

interface NavbarProps {
  sidebarExpanded: boolean;
}
export default function Navbar({ sidebarExpanded }: NavbarProps) {
  const { isDarkMode, setIsDarkMode } = useApp();
  const [profileVisible, setProfileVisible] = useState(false);
  const toggleSwitch = () => setIsDarkMode((prev) => !prev);
  const pathname = usePathname();
  const isAddOnPage = pathname.startsWith('/Aura-add_on');
  const navbarTitle = isAddOnPage ? "Aura's Add Ons'" : '';
  const { user } = useAuth();
  const [fontloaded]=useAppFonts()
  const [downloadDropdownVisible, setDownloadDropdownVisible] = useState(false);
  const { downloads, bulkDownload } = useDownload();

const handleDownloadAll = () => {
  bulkDownload(); 
};


const getStatusColor = (status: string) => {
  switch (status) {
    case 'Completed': return 'green';
    case 'Downloading': return 'blue';
    case 'Error': return 'red';
    default: return 'gray';
  }
};

  const handleLogout = async () => {
    try {
      await signOut(Aura_Auth);
      router.replace('/login');
    } catch (error) {
      console.error('Logout Error: ', error);
    }
  };
const handleClearChats = async () => {
  try {
    await clearAllChatData();
    alert('All chat history has been cleared!');
  } catch (error) {
    console.error('Error clearing chat history:', error);
    alert('Failed to clear chat history.');
  }
};

  return (
    
    <View style={{ flex: 1 }}>
      {/* Navbar */}
     

      <View
        style={[
          styles.navbar,
          {
            backgroundColor: isDarkMode ? '#212121' : '#fff',
            height: isAddOnPage ? 130 : 60,
          },
        ]}
      >
        <View style={styles.navbarTitleContainer}>
          {isAddOnPage && (
            <Image
              source={require('../Aura-add_on/assets/Images/Navbar.png')}
              style={[
                styles.NavIcon,
                { tintColor: isDarkMode ? '#fff' : '#212121' },
              ]}
              resizeMode="contain"
              width={50}
            />
          )}
          <Text
            style={[
              styles.title,
              {
                color: isDarkMode ? '#fff' : '#212121',
                fontFamily: isAddOnPage
                  ? 'PlusJakartaSansBold'
                  : 'PlusJakartaSansRegular',
              },
            ]}
          >
          {navbarTitle}
          </Text>
        </View>

        <View style={styles.iconsContainer}>
          {isAddOnPage && (
            <TouchableOpacity
  onPress={() => setDownloadDropdownVisible(!downloadDropdownVisible)}
  style={styles.downloadicon}
>
  <Feather
    name="download"
    size={35}
    color={isDarkMode ? '#fff' : '#000'}
  />

  {downloads.filter(d => d.status !== 'completed').length > 0 && (
    <View style={styles.badge}>
      <Text style={styles.badgeText}>
        {downloads.filter(d => d.status !== 'completed').length}
      </Text>
    </View>
  )}
</TouchableOpacity>

          )}
        <TouchableOpacity onPress={() => setProfileVisible(true)}>
  {user?.photoURL ? (
    <Image
      source={{ uri: user.photoURL|| 'https://i.pravatar.cc/100' }}
      style={[styles.icon_, { borderRadius: 18 }]}
    />
  ) : (
    <View style={[styles.icon_, styles.iconFallback]}>
      <FontAwesome5 
        name="user-alt" 
        size={16} 
        color={isDarkMode ? '#fff' : '#000'} 
      />
    </View>
  )}
</TouchableOpacity>

        </View>
      </View>

{/* Profile Modal */}
<Modal visible={profileVisible} animationType="fade" transparent>
  <Pressable
    style={StyleSheet.absoluteFill}
    onPress={() => setProfileVisible(false)}
  >
    <BlurView
      intensity={100}
      tint={isDarkMode ? 'dark' : 'light'}
      style={StyleSheet.absoluteFill}
    >
      <View style={styles.modalContainer}>
        <Pressable
          onPress={() => {}}
          style={[
            styles.profileBox,
            {
              backgroundColor: isDarkMode ? '#1c1c1e' : '#f9f9f9',
              borderColor: isDarkMode ? '#333' : '#ddd',
              borderWidth: 1,
            },
          ]}
        >

          {/* Header */}
          <View style={styles.header}>
            {user?.photoURL ? (
              <Image source={{ uri: user.photoURL }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarFallback]}>
                <Text style={styles.avatarInitial}>
                  {(user?.displayName || 'G')[0].toUpperCase()}
                </Text>
              </View>
            )}

          
            <View>
              <Text style={[styles.name, { color: isDarkMode ? '#fff' : '#111' }]}>
                {user?.displayName || 'Guest'}
              </Text>
              <Text style={{ color: isDarkMode ? '#aaa' : '#555', fontSize: 12 }}>
                {user?.email || 'guest@example.com'}
              </Text>
            </View>
          </View>

          {/* Dark Mode Toggle */}
          <View style={styles.rowBetween}>
            <Text style={[styles.sectionTitle, { color: isDarkMode ? '#fff' : '#111' }]}>
              Dark Mode
            </Text>
            <SwitchToggle
              switchOn={isDarkMode}
              onPress={toggleSwitch}
              circleColorOff="#121212"
              circleColorOn="#fff"
              backgroundColorOn="#444"
              backgroundColorOff="#888"
              containerStyle={styles.switchContainer}
              circleStyle={styles.switchCircle}
            />
          </View>

          {/* API Key (blended into card) */}
          <Text style={[styles.apiLabel, { color: isDarkMode ? '#ccc' : '#444' }]}>API Key</Text>
          <TextInput
            placeholder="Paste your API key"
            placeholderTextColor={isDarkMode ? '#666' : '#999'}
            style={[
              styles.apiInput,
              {
                backgroundColor: isDarkMode ? '#2c2c2e' : '#fff',
                color: isDarkMode ? '#fff' : '#000',
                borderColor: isDarkMode ? '#444' : '#ccc',
              },
            ]}
          />

          {/* Logout Button - new design */}
          <TouchableOpacity
            style={[styles.logoutBtn,{backgroundColor: isDarkMode ? '#444' : '#fff',}]}
            onPress={handleLogout}
            activeOpacity={0.8}
          >
            <Entypo name="log-out" size={20}  style={{ marginRight: 8,color: isDarkMode ? '#fff' : '#121212', }} />
            <Text style={[styles.logoutText,{color: isDarkMode ? '#fff' : '#121212',}]}>Logout</Text>
          </TouchableOpacity>
          <TouchableOpacity
  style={[
    styles.logoutBtn,
    { backgroundColor: isDarkMode ? '#444' : '#fff', marginTop: 10 },
  ]}
  onPress={handleClearChats}
  activeOpacity={0.8}
>
  <Feather name="trash-2" size={18} style={{ marginRight: 8, color: isDarkMode ? '#fff' : '#121212' }} />
  <Text style={[styles.logoutText, { color: isDarkMode ? '#fff' : '#121212' }]}>
    Clear All Chats
  </Text>
</TouchableOpacity>

        </Pressable>
      </View>
    </BlurView>
  </Pressable>
</Modal>
{downloadDropdownVisible && (
  <View style={[styles.downloadDropdown,{backgroundColor:isDarkMode? '#212121': 'FFF'}]}>
    <TouchableOpacity style={[styles.downloadAll,{backgroundColor:isDarkMode? '#303030': 'FFF'}]} onPress={handleDownloadAll}>
      <Text style={{ fontFamily: 'PlusJakartaSansBold',color:isDarkMode?'white':'black'}}><Feather name='download' size={18} style={{marginRight:10}}/> Download All Files</Text>
    </TouchableOpacity>

    {downloads.map((file) => (
      <View key={file.id} style={[styles.downloadRow]}>
        <Text numberOfLines={1} style={{ maxWidth: 120,color:isDarkMode ?'#fff':'#000' }}>{file.name}</Text>
        <Text style={{ fontSize: 12, color: getStatusColor(file.status) }}>
          {file.status}
        </Text>
      </View>
    ))}
  </View>
)}

    </View>
  );
}

const styles = StyleSheet.create({
  navbar: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 10,
    zIndex: 1000,
    position: 'absolute',
    top: 0,
  },
  navbarTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 45,
  },
  NavIcon: {
    marginRight: 15,
    height: 75,
    width: 75,
    marginLeft:20,
  },
  downloadicon:{
    height:50,
    width:50,
    marginTop:30,
  },
  iconsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon_: {
    width: 35,
    height: 36,
    marginHorizontal: 10,
    marginTop:20,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  profileBox: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 18,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 16,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  name: {
    fontSize: 18,
    fontWeight: '700',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '500',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 16,
  },
  switchContainer: {
    width: 50,
    height: 25,
    borderRadius: 25,
    padding: 4,
  },
  switchCircle: {
    width: 18,
    height: 18,
    borderRadius: 18,
  },
  apiBox: {
    marginTop: 8,
    padding: 14,
    borderRadius: 10,
  },
apiLabel: {
    fontSize: 14,
    marginBottom: 6,
    fontWeight: '600',
  },
  apiInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 16,
  },
  logoutBtn: {
    marginTop: 20,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '600',
  },
  avatarFallback: {
  backgroundColor: '#e0e0e0',
  justifyContent: 'center',
  alignItems: 'center',
},
avatarInitial: {
  fontSize: 24,
  fontWeight: '600',
  color: '#444',
},

iconFallback: {
  backgroundColor: '#ccc',
  justifyContent: 'center',
  alignItems: 'center',
  borderRadius: 18,
},
iconInitial: {
  fontSize: 14,
  fontWeight: '600',
  color: '#fff',
},
badge: {
  position: 'absolute',
  bottom: 0,
  right: 0,
  backgroundColor: 'black',
  borderRadius: 10,
  paddingHorizontal: 5,
  paddingVertical: 1,
  zIndex: 100,
},
badgeText: {
  color: '#FFF',
  fontSize: 10,
},

downloadDropdown: {
  position: 'absolute',
  top: 120,
  right: 70,
  width: 220,
  padding: 10,
  borderRadius: 8,
  shadowColor: '#000',
  elevation: 6,
  zIndex: 1,
},
downloadAll: {
  marginBottom: 10,
  padding: 8,
  borderRadius: 6,
  alignItems: 'center',
},
downloadRow: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  paddingVertical: 4,
},
  });

