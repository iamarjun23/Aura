import React, { useState, useEffect, useRef } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View, StyleSheet, Animated } from 'react-native';
import Navbar from '../Navbar';
import Sidebar from '../Sidebar';
import { Slot } from 'expo-router';

export default function LayoutWrapper() {
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const sidebarWidth = useRef(new Animated.Value(75)).current;

  useEffect(() => {
    Animated.timing(sidebarWidth, {
      toValue: sidebarExpanded ? 250 : 75,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [sidebarExpanded]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Animated.View style={{ width: sidebarWidth }}>
          <Sidebar
            sidebarExpanded={sidebarExpanded}
            setSidebarExpanded={setSidebarExpanded}
          />
        </Animated.View>

        <Animated.View style={[styles.mainWrapper]}>
          <View style={styles.navbarContainer}>
            <Navbar sidebarExpanded={sidebarExpanded}/>
          </View>
          <View style={styles.contentArea}>
            <Slot />
          </View>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#121212',
  },
  container: {
    flex: 1,
    flexDirection: 'row',
  },
  mainWrapper: {
    flex: 1,
  },
  navbarContainer: {
    height: 60,
    justifyContent: 'center',
    backgroundColor: '#212121',
  },
  contentArea: {
    flex: 1,
    backgroundColor: '#f9f9f9',
  },
});
