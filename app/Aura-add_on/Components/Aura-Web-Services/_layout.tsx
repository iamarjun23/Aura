import { Stack } from 'expo-router';
import React, { useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { Slot } from 'expo-router';
import Sidebar from '../../../Sidebar';
import Navbar from '../../../Navbar';
import { useApp } from '@/context/AppContext';

export const hideNavigationBar = true;

export default function Layout() {
  const { sidebarExpanded, setSidebarExpanded } = useApp();

  // Animated values for sidebar width and content margin
  const sidebarWidth = useRef(new Animated.Value(sidebarExpanded ? 250 : 65)).current;
  const contentMargin = useRef(new Animated.Value(sidebarExpanded ? 250 : 65)).current;

  const toggleSidebar = () => {
    // Animate sidebar width
    Animated.timing(sidebarWidth, {
      toValue: sidebarExpanded ? 65 : 250,
      duration: 300,
      useNativeDriver: false,
    }).start();

    // Animate content margin
    Animated.timing(contentMargin, {
      toValue: sidebarExpanded ? 65 : 250,
      duration: 300,
      useNativeDriver: false,
    }).start();

    setSidebarExpanded(!sidebarExpanded);
  };

  return (
    <View style={styles.container}>
      {/* Sidebar */}
      <Animated.View style={[styles.sidebar, { width: sidebarWidth }]}>
        <Sidebar
          sidebarExpanded={sidebarExpanded}
          setSidebarExpanded={toggleSidebar} // toggle via callback
        />
      </Animated.View>

      {/* Main content area */}
      <Animated.View
        style={[
          styles.contentWrapper,
          {
            marginLeft: contentMargin,
          },
        ]}
      >
        <View style={styles.navbarWrapper}>
          <Navbar sidebarExpanded={sidebarExpanded} />
        </View>

        <View style={styles.pageContent}>
          {/* Remove screenProps - children use useApp() */}
          <Slot />
        </View>
      </Animated.View>

      <Stack.Screen options={{ headerShown: false }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    backgroundColor: '#333',
    borderRightWidth: 1,
    borderRightColor: '#ddd',
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    zIndex: 1,
  },
  contentWrapper: {
    flex: 1,
    backgroundColor: '#fff',
    flexDirection: 'column',
  },
  navbarWrapper: {
    height: 80, // or your Navbar height
    zIndex: 2,
  },
  pageContent: {
    flex: 1,
    zIndex: 1,
  },
});
