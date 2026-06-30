import React, { useRef, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Image,
  Dimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Feather} from '@expo/vector-icons';
import { useRouter } from "expo-router";
import { useAuth } from "@/auth";
import AuraHeader from "@/components/AuraHeader";
import { useAppFonts } from "@/hooks/useFonts";

const App = () => {
  
const teamMembers = [
  { id: 1, name: "Srivathsa B S", image: require('../assets/images/Profile-1.png') },
  { id: 2, name: "Ms. Naganandhini", image: require('../assets/images/MsNaganandhini.png') },
  { id: 3, name: "Arjun L", image: require('../assets/images/ArjunL.png') },
  { id: 4, name: "Aditya Katare", image: require('../assets/images/Aditya.png') },
  { id: 5, name: "Harshit Pandey", image: require('../assets/images/HarshitPandey.png') },
];


  const technologies = [
  { name: "Google", image: require('../assets/images/Google.png') },
  { name: "OpenAI", image: require('../assets/images/OpenAI.png') },
  { name: "Deepseek", image: require('../assets/images/deepseek.png') },
  { name: "Firebase", image: require('../assets/images/Firebase.png') },
  { name: "OpenCV", image: require('../assets/images/OpenCV.png') },
  { name: "Python", image: require('../assets/images/python.png') },
  { name: "JavaScript", image: require('../assets/images/js.png') },
  ];
const { width } = Dimensions.get("window");

const [fontsLoaded] = useAppFonts();
if (!fontsLoaded) return null;
  const router = useRouter();
  const { user } = useAuth();

  const handleJoinOrTry = () => {
    if (user) {
      router.push("/aura-home");
    } else {
      router.push("/login");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <ScrollView>

        {/* Navbar */}
        <View style={styles.navbar}>
          <Text style={styles.logo}>AURA</Text>
          <View style={styles.navLinks}>
            <Text style={styles.navItem}>Explore</Text>
            <Text style={styles.navItem}>Careers</Text>
            <Text style={styles.navItem}>Contact Us</Text>
            <TouchableOpacity style={[styles.tryNowButton,{boxShadow: '0 2px 15px rgb(226, 226, 226)'}]} onPress={handleJoinOrTry}>
              <Text style={styles.tryNowText}>Try Now</Text>
            </TouchableOpacity>
          </View>
        </View>

        <AuraHeader/>
        {/* Why Section */}
        <View style={styles.whySection}>
          <View style={styles.whyContent}>
            <View style={styles.whyTextWrapper}>
              <Text style={styles.sectionTitleLeft}>Why AURA AI?</Text>
              <Text style={styles.whyTextLeft}>
                Empower Your Digital Experience with Intelligence, Accessibility, and Control.
              </Text>
              <Text style={styles.whyTextLeft}>
                AURA AI is more than just an assistant — it's an ecosystem redefining human-tech interaction.
              </Text>
              <Text style={styles.whyTextLeft}>
                Whether you want productivity, accessibility, or simplicity — AURA AI delivers intelligently.
              </Text>
              <Text style={styles.whyTextLeft}>
                AURA AI gives you the power to do it all — touchlessly and intelligently.
              </Text>
            </View>
            <Image source={require('../assets/images/robot.png')} style={styles.heroRobotImage} resizeMode= 'contain' />
          </View>
        </View>

        {/* Team Section */}
        <View style={styles.teamSection}>
          <Text style={styles.sectionTitleCenter}>Meet TEAM XT</Text>
          <View style={styles.teamGrid}>
            {teamMembers.map((member) => (
            <View key={member.id} style={styles.teamMember}>
              <Image source={member.image} style={styles.avatar} />
              <Text style={styles.memberName}>{member.name}</Text>
            </View>
          ))}
          </View>
        </View>

        {/* Tech Stack */}
        <View style={styles.techSection}>
          <Text style={styles.sectionTitle}>Softwares used in AURA</Text>
          <View style={styles.techGrid}>
            {technologies.map((tech, index) => (
              <View
                key={index}
                style={[
                  styles.techImageWrapper,
                  index === 4 && { marginLeft: '1%' } // shift second row to center
                ]}
              >
                <Image source={tech.image} style={styles.techImage} resizeMode= 'contain' />
              </View>
            ))}
          </View>
        </View>
        {/* Footer */}
        <View style={styles.footerContainer}>
          <View style={styles.footerContent}>
            <View style={styles.footerLogoColumn}>
              <Image source={require('../assets/images/Footer.png')} style={styles.footerLogo} resizeMode= 'contain' />
            </View>
            <View style={styles.footerLinksRow}>
              <View style={styles.footerColumn}>
                <Text style={styles.footerHeading}>Product</Text>
                <Text style={styles.footerLink}>Features</Text>
                <Text style={styles.footerLink}>Pricing</Text>
                <Text style={styles.footerLink}>Book a demo</Text>
              </View>
              <View style={styles.footerColumn}>
                <Text style={styles.footerHeading}>Explore</Text>
                <Text style={styles.footerLink}>Events</Text>
                <Text style={styles.footerLink}>Blog</Text>
              </View>
              <View style={styles.footerColumn}>
                <Text style={styles.footerHeading}>Company</Text>
                <Text style={styles.footerLink}>About us</Text>
                <Text style={styles.footerLink}>Contact us</Text>
              </View>
            </View>
          </View>

          {/* Bottom Bar */}
          <View style={styles.footerBottom}>
            <Text style={styles.footerCopyright}>© 2025 Team XT . All right reserved.</Text>
            <View style={styles.footerLinksRow}>
              <Text style={styles.footerPolicy}>Privacy Policy</Text>
              <Text style={styles.footerPolicy}>Terms of Service</Text>
            </View>
            <View style={styles.footerIcons}>
              <Feather name="youtube" size={18} color="#ccc" />
              <Feather name="twitter" size={18} color="#ccc" />
              <Feather name="linkedin" size={18} color="#ccc" />
            </View>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D0D' },

  navbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#0D0D0D',
    borderBottomWidth: 1,
    
  },

  logo: {
    fontSize: 54,
    color: '#fff',
    letterSpacing: 4,
    fontFamily: 'PriosOne',
    marginLeft:50,
  },

  navLinks: { flexDirection: 'row', alignItems: 'center', gap: 50 },
  navItem: {
    color: '#F2F2F2',
    fontSize: 24,
    marginHorizontal: 50,
    fontFamily: 'PlusJakartaSansBold',
  },

  tryNowButton: {
    backgroundColor: '#BEBEBE',
    borderRadius: 30,
    paddingVertical: 10,
    paddingHorizontal: 30,
    borderColor:'#BEBEBE',
    
  },

  tryNowText: {
    color: '#000000',
    fontSize: 24,
    fontFamily: 'PlusJakartaSansBold',
    fontWeight:500,
    alignSelf:'center',
  },
  
 // WHY SECTION
  whySection: {
    paddingHorizontal: 30,
    paddingVertical: 60,
  },

  sectionTitleLeft: {
    color: 'white',
    fontSize: 42,
    marginBottom: 100,
    fontFamily: 'PlusJakartaSans',
  },

  whyContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',   
  },

  whyTextWrapper: {
    flex: 1,
    paddingRight: 40,
    maxWidth: '40%', // limit width like in the image
    marginLeft:200,
    marginBottom:150,
    marginTop:150,
  },

  whyTextLeft: {
    color: 'white',
    fontSize: 20,
    lineHeight: 32,
    textAlign: 'left',
    fontFamily: 'PlusJakartaSansMedium',
    marginBottom: 20, // spacing between paragraphs
  },

  heroRobotImage: {
    width: 700,
    height: 550,
    
    alignSelf: 'flex-start',
    marginTop:100,
  },

  // TEAM SECTION
  teamSection: { padding: 20 },

  sectionTitleCenter: {
    color: 'white',
    fontSize: 42,
    marginBottom: 50,
    textAlign: 'center',
    fontFamily: 'PlusJakartaSans',
  },

  teamGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
  },

  teamMember: {
    width: '30%',
    alignItems: 'center',
    marginVertical: 50,
    
  },

  avatar: {
    width: 200,
    height: 200,
    borderRadius: 100,
    marginBottom: 30,
  },

  memberName: {
    color: 'white',
    fontSize: 36,
    textAlign: 'center',
    fontFamily: 'PlusJakartaSans',

  },

  // TECH SECTION
  techSection: { padding: 20 },

  sectionTitle: {
    color: 'white',
    fontSize: 36,
    marginBottom: 50,
    marginTop: 100,
    alignSelf: 'center',
    fontFamily: 'PlusJakartaSansLight',
  },

  techGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    rowGap: 50,
    columnGap: 60,
    marginBottom: 50,
  },

  techImageWrapper: {
    width: '22%',
    alignItems: 'center',
  },

  techImage: {
    width: 180,
    height: 100,
   
  },

  // FOOTER
  footerContainer: {
    backgroundColor: '#0d0d0d',
    paddingTop: 40,
    paddingBottom: 20,
  },

  footerContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    marginBottom: 30,
    gap: 10,
    paddingHorizontal: 150,
    
  },

  footerLogoColumn: {
    width: 100,
    marginRight: 30,
  },

  footerLogo: {
    width: 90,
    height: 90,
  },

  footerLinksRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flex: 1,
    flexWrap: 'wrap',
   
  },

  footerColumn: {
    minWidth: 200,
    marginLeft: 100,
  },

  footerHeading: {
    color: '#888',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10,
    fontFamily:'PlusJakartaSans'
  },

  footerLink: {
    color: '#fff',
    fontSize: 14,
    marginBottom: 6,
    fontFamily:'PlusJakartaSans'
    
  },

  footerBottom: {
    borderTopWidth: 1,
    borderTopColor: '#1a1a1a',
    paddingTop: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    paddingHorizontal: 50,
    
  },

  footerCopyright: {
    color: '#888',
    fontSize: 12,
    fontFamily:'PlusJakartaSans',
    
  },

  footerPolicy: {
    color: '#ccc',
    fontSize: 12,
    marginHorizontal: 10,
    fontFamily:'PlusJakartaSans',
   justifyContent:'center'

  },

  footerIcons: {
    flexDirection: 'row',
    gap: 15,
  },

});

export default App;
