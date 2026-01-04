import React, { useState } from 'react';
import { 
  View, Text, TouchableOpacity, StyleSheet, StatusBar, 
  ImageBackground, Dimensions, ActivityIndicator, Alert 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth'; 
import { doc, setDoc } from 'firebase/firestore'; 
import { auth, db } from '../../firebaseConfig'; 

const { width, height } = Dimensions.get('window');

export default function WelcomeScreen({ navigation }) {
  const [loading, setLoading] = useState(false);

  // --- DEMO (TEST) GİRİŞİ ---
  const handleDemoLogin = async () => {
    setLoading(true);
    // Sabit Demo Bilgileri
    const demoEmail = "demo_user@fitcenter.app";
    const demoPass = "Demo123456!"; 

    try {
      // 1. Var olan hesaba giriş yapmayı dene
      const userCredential = await signInWithEmailAndPassword(auth, demoEmail, demoPass);
      
      // Başarılıysa yönlendir
      checkUserRoleAndNavigate(userCredential.user.uid);

    } catch (error) {
      // 2. Eğer hesap yoksa (ilk kez çalışıyorsa) oluştur ve giriş yap
      if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
        try {
          const newUserCred = await createUserWithEmailAndPassword(auth, demoEmail, demoPass);
          
          // Demo verisini kaydet
          await setDoc(doc(db, "users", newUserCred.user.uid), {
            name: "Misafir",
            surname: "Kullanıcı",
            email: demoEmail,
            role: "member",
            createdAt: new Date()
          });
          
          checkUserRoleAndNavigate(newUserCred.user.uid);
        } catch (createError) {
          setLoading(false);
          Alert.alert("Hata", "Demo hesabı oluşturulamadı.");
        }
      } else {
        // Diğer hatalar (İnternet yok vs.)
        setLoading(false);
        Alert.alert("Hata", "Giriş yapılamadı.");
      }
    }
  };

  const checkUserRoleAndNavigate = async (uid) => {
    try {
        // Demo her zaman MemberDashboard'a gider
        navigation.replace('MemberDashboard'); 
    } catch (error) {
        console.error(error);
    } finally {
        setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

      {/* --- ÜST KISIM: GÖRSEL VE LOGO --- */}
      <ImageBackground
        source={{ uri: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=1000&auto=format&fit=crop' }}
        style={styles.imageBackground}
      >
        {/* Karartma Gradyanı */}
        <LinearGradient
          colors={['transparent', '#090C16']}
          style={styles.gradient}
          start={{ x: 0.5, y: 0.4 }}
          end={{ x: 0.5, y: 1 }}
        />

        <View style={styles.logoContainer}>
            <View style={styles.iconCircle}>
                <MaterialCommunityIcons name="dumbbell" size={44} color="#FFF" />
            </View>
            <Text style={styles.title}>FitCenter</Text>
            <Text style={styles.subtitle}></Text>
        </View>
      </ImageBackground>

      {/* --- ALT KISIM: BUTONLAR --- */}
      <View style={styles.bottomSection}>
        
        <Text style={styles.welcomeText}> Hoş Geldiniz ! </Text>
        <Text style={styles.instructionText}></Text>

        {/* 1. ÜYE GİRİŞİ */}
        <TouchableOpacity 
            style={styles.cardButton}
            onPress={() => navigation.navigate('Login')} 
        >
            <LinearGradient
                colors={['#7F00FF', '#E100FF']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={styles.gradientBorder}
            >
                <View style={styles.cardContent}>
                    <View style={styles.textWrapper}>
                        <Text style={styles.btnTitle}>Üye Girişi</Text>
                    </View>
                    <Ionicons name="arrow-forward-circle" size={32} color="#FFF" />
                </View>
            </LinearGradient>
        </TouchableOpacity>

        {/* 2. ANTRENÖR GİRİŞİ */}
        <TouchableOpacity 
            style={styles.cardButton}
            onPress={() => navigation.navigate('TrainerLogin')} 
        >
            <LinearGradient
                colors={['#00C6FF', '#0072FF']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={styles.gradientBorder}
            >
                <View style={styles.cardContent}>
                    <View style={styles.textWrapper}>
                        <Text style={styles.btnTitle}>Antrenör Girişi</Text>
                    </View>
                    <Ionicons name="arrow-forward-circle" size={32} color="#FFF" />
                </View>
            </LinearGradient>
        </TouchableOpacity>

        {/* 3. TEST (DEMO) GİRİŞİ */}
        <TouchableOpacity 
            style={styles.demoButton}
            onPress={handleDemoLogin}
            disabled={loading}
        >
            {loading ? (
                <ActivityIndicator color="rgba(255,255,255,0.7)" />
            ) : (
                <>
                    <Text style={styles.demoText}>Uygulamayı Dene </Text>
                    <Ionicons name="flash" size={16} color="rgba(255,255,255,0.5)" style={{marginLeft: 8}}/>
                </>
            )}
        </TouchableOpacity>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#090C16' },
  
  // Üst Görsel Alanı
  imageBackground: {
    width: width,
    height: height * 0.6, 
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  gradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '100%',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  iconCircle: {
    width: 80, height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 15,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
    backdropFilter: 'blur(10px)', 
  },
  title: {
    fontSize: 42,
    fontWeight: '800',
    color: '#FFF',
    letterSpacing: 1,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: {width: 0, height: 2},
    textShadowRadius: 10
  },
  subtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 16,
    marginTop: 5,
    fontWeight: '500',
    letterSpacing: 0.5
  },

  // Alt Buton Alanı
  bottomSection: {
    flex: 1,
    backgroundColor: '#090C16',
    marginTop: -30, 
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 24,
    paddingTop: 10,
    justifyContent: 'flex-start',
  },
  welcomeText: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 10,
  },
  instructionText: {
    color: '#888',
    fontSize: 14,
    marginBottom: 25,
    marginTop: 5
  },

  // Kart Butonlar
  cardButton: {
    marginBottom: 16,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 6,
  },
  gradientBorder: {
    borderRadius: 16,
    padding: 1, 
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#151925', 
    borderRadius: 15,
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  textWrapper: {
    flex: 1,
  },
  btnTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  
  // Demo Butonu (Minimal)
  demoButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    padding: 15,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    borderStyle: 'dashed'
  },
  demoText: {
    color: 'rgba(255,255,255,0.6)',
    fontWeight: '600',
    fontSize: 14
  }
});