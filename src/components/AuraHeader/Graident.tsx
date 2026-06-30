import React from 'react';
import { Animated, StyleSheet, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

type AngularLightBeamsProps = {
  glow: Animated.Value;
};

export default function AngularLightBeams({ glow }: AngularLightBeamsProps) {
  const { width, height } = useWindowDimensions();
  const halfWidth = Math.floor(width / 2);

  return (
    <View style={[styles.container, { width, height }]}>

      {/* Left image */}
      <View style={[styles.halfWrapper, { width: halfWidth, left: 0, height }]}>
        <Animated.Image
          source={require('./r1.png')}
          style={[
            StyleSheet.absoluteFillObject,
            { width: '100%', height: '100%', opacity: glow },
          ]}
          resizeMode="cover"
        />
      </View>

      {/* Right image */}
      <View style={[styles.halfWrapper, { width: width - halfWidth, left: halfWidth, height }]}>
        <Animated.Image
          source={require('./r2.png')}
          style={[
            StyleSheet.absoluteFillObject,
            { width: '100%', height: '100%', opacity: glow },
          ]}
          resizeMode="cover"
        />
      </View>

{/* Top fade */}
<LinearGradient
  colors={['#0D0D0D', 'transparent']}
  locations={[0, 1]}
  style={[styles.topFade, { width, height: height / 2 }]}
/>
<LinearGradient
  colors={['#0D0D0D', 'transparent']}
  locations={[0, 1]}
  style={[styles.topFade, { width, height: height / 2 }]}
/>
<LinearGradient
  colors={['#0D0D0D', 'transparent']}
  locations={[0, 1]}
  style={[styles.topFade, { width, height: height / 2 }]}
/>
<LinearGradient
  colors={['#0D0D0D', 'transparent']}
  locations={[0, 1]}
  style={[styles.topFade, { width, height: height / 2 }]}
/>
<LinearGradient
  colors={['#0D0D0D', 'transparent']}
  locations={[0, 1]}
  style={[styles.topFade, { width, height: height / 2 }]}
/>
{/* Bottom soft fade */}
<LinearGradient
  colors={['transparent', '#0D0D0D']}
  locations={[0, 1]}
  start={{ x: 0, y: 0 }}
  end={{ x: 0, y: 1 }}
  style={[styles.bottomFade, { width, height: height / 4 }]}
/>
{/* Bottom soft fade */}
<LinearGradient
  colors={['transparent', '#0D0D0D']}
  locations={[0, 1]}
  start={{ x: 0, y: 0 }}
  end={{ x: 0, y: 1 }}
  style={[styles.bottomFade, { width, height: height / 4 }]}
/>
{/* Bottom soft fade */}
<LinearGradient
  colors={['transparent', '#0D0D0D']}
  locations={[0, 1]}
  start={{ x: 0, y: 0 }}
  end={{ x: 0, y: 1 }}
  style={[styles.bottomFade, { width, height: height / 4 }]}
/>
{/* Bottom soft fade */}
<LinearGradient
  colors={['transparent', '#0D0D0D']}
  locations={[0, 1]}
  start={{ x: 0, y: 0 }}
  end={{ x: 0, y: 1 }}
  style={[styles.bottomFade, { width, height: height / 4 }]}
/>
{/* Bottom soft fade */}
<LinearGradient
  colors={['transparent', '#0D0D0D']}
  locations={[0, 1]}
  start={{ x: 0, y: 0 }}
  end={{ x: 0, y: 1 }}
  style={[styles.bottomFade, { width, height: height / 4 }]}
/>
{/* Bottom soft fade */}
<LinearGradient
  colors={['transparent', '#0D0D0D']}
  locations={[0, 1]}
  start={{ x: 0, y: 0 }}
  end={{ x: 0, y: 1 }}
  style={[styles.bottomFade, { width, height: height / 2 }]}
/>
<LinearGradient
  colors={['transparent', 'rgba(0, 0, 0, 0.6)']}
  locations={[0, 1]}
  start={{ x: 0, y: 0 }}
  end={{ x: 0, y: 1 }}
  style={[styles.bottomFade, { width, height: height / 2 }]}
/>
<LinearGradient
  colors={['transparent', '#0D0D0D']}
  locations={[0, 1]}
  start={{ x: 0, y: 0 }}
  end={{ x: 0, y: 1 }}
  style={[styles.bottomFade, { width, height: height / 2 }]}
/>
<LinearGradient
  colors={['transparent', '#0D0D0D']}
  locations={[0, 1]}
  start={{ x: 0, y: 0 }}
  end={{ x: 0, y: 1 }}
  style={[styles.bottomFade, { width, height: height / 2 }]}
/>
<LinearGradient
  colors={['transparent', '#0D0D0D']}
  locations={[0, 1]}
  start={{ x: 0, y: 0 }}
  end={{ x: 0, y: 1 }}
  style={[styles.bottomFade, { width, height: height / 2 }]}
/>
<LinearGradient
  colors={['transparent', '#0D0D0D']}
  locations={[0, 1]}
  start={{ x: 0, y: 0 }}
  end={{ x: 0, y: 1 }}
  style={[styles.bottomFade, { width, height: height / 2 }]}
/>
<LinearGradient
  colors={['transparent', '#0D0D0D']}
  locations={[0, 1]}
  start={{ x: 0, y: 0 }}
  end={{ x: 0, y: 1 }}
  style={[styles.bottomFade, { width, height: height / 2 }]}
/>

{/* Horizontal side fades */}
<LinearGradient
  colors={['#0D0D0D', 'transparent', 'transparent', '#0D0D0D']}
  locations={[0, 0.4, 0.6, 1]}
  start={{ x: 0, y: 0 }}
  end={{ x: 1, y: 0 }}
  style={[styles.horizontalFade, { width, height }]}
/>
<LinearGradient
  colors={['#0D0D0D', 'transparent', 'transparent', '#0D0D0D']}
  locations={[0, 0.4, 0.6, 1]}
  start={{ x: 0, y: 0 }}
  end={{ x: 1, y: 0 }}
  style={[styles.horizontalFade, { width, height }]}
/>
<LinearGradient
  colors={['#0D0D0D', 'transparent', 'transparent', '#0D0D0D']}
  locations={[0, 0.4, 0.6, 1]}
  start={{ x: 0, y: 0 }}
  end={{ x: 1, y: 0 }}
  style={[styles.horizontalFade, { width, height }]}
/>
    </View>
    
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    backgroundColor: 'black',
    overflow: 'hidden',
  },
  halfWrapper: {
    position: 'absolute',
    top: 0,
    opacity: 1,
    zIndex: 2,
  },
  topFade: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 5,
  },
  bottomFade: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    zIndex: 5,
  },
  horizontalFade: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 6,
  },
});
