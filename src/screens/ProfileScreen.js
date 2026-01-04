import React, { useContext, useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  Image, 
  TouchableOpacity, 
  ScrollView,
  StatusBar,
  Alert,
  ActivityIndicator
} from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient'; 
import { signOut } from 'firebase/auth'; 
import { auth } from '../../firebaseConfig'; 
import colors from '../constants/colors';
import { UserContext } from '../context/UserContext'; // Context Bağlantısı

export default function ProfileScreen({ navigation }) {
  // 🔥 Veriyi Context'ten alıyoruz
  const { userData, loading } = useContext(UserContext);

  // Hesaplanan Canlı Veriler için State'ler
  const [remainingDays, setRemainingDays] = useState(0);
  const [currentPrice, setCurrentPrice] = useState('0.00');
  const [packageName, setPackageName] = useState('Paket Yok');
  const [lastPaymentDate, setLastPaymentDate] = useState('-');
  const [renewalDate, setRenewalDate] = useState('-');

  // 🔥 GERÇEK VERİ HESAPLAMA (Context verisi gelince çalışır)
  useEffect(() => {
    if (userData) {
      calculateMembership(userData);
    }
  }, [userData]);

  const calculateMembership = (data) => {
    // 1. Paket Tipi ve Fiyatı Belirle
    const type = data.membershipType || "Ücretsiz Üyelik";
    setPackageName(type);

    let price = "0.00";
    // Senin fiyatlandırma mantığın:
    if (type.includes("3 Ay")) price = "5.250";
    else if (type.includes("VIP")) price = "3.500";
    else if (type.includes("Evde")) price = "750";
    else if (type.includes("Standart")) price = "2.000";
    else if (type.includes("Yıllık")) price = "15.000";
    
    setCurrentPrice(price);

    // 2. Tarih ve Kalan Gün Hesapla
    if (data.membershipEnd) {
      // Firebase Timestamp -> JS Date
      const endDate = data.membershipEnd.toDate ? data.membershipEnd.toDate() : new Date(data.membershipEnd);
      const startDate = data.membershipStart ? (data.membershipStart.toDate ? data.membershipStart.toDate() : new Date(data.membershipStart)) : new Date();
      const today = new Date();

      // Kalan Gün Farkı
      const diffTime = endDate - today;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      setRemainingDays(diffDays > 0 ? diffDays : 0);

      // Tarih Formatları (Örn: 15 Kas 2024)
      const options = { year: 'numeric', month: 'short', day: 'numeric' };
      setLastPaymentDate(startDate.toLocaleDateString('tr-TR', options));
      setRenewalDate(endDate.toLocaleDateString('tr-TR', options));
    }
  };

  // Ayarlar Menüsü Listesi
  const settingsOptions = [
    { 
      id: '1', 
      title: 'Hesap Ayarları', 
      subtitle: 'Profil ve güvenlik', 
      icon: 'account-cog', 
      color: '#00C2FF',
      screen: 'AccountSettings'
    },
    { 
      id: '2', 
      title: 'Bildirimler', 
      subtitle: 'Bildirim tercihleri', 
      icon: 'bell', 
      color: '#FFCC00', 
      badge: true,
      screen: 'Notifications'
    },
    { 
      id: '3', 
      title: 'Yardım ve Destek', 
      subtitle: 'SSS ve iletişim', 
      icon: 'help-circle', 
      color: '#00D05E',
      screen: 'HelpSupport'
    },
    { 
      id: '4', 
      title: 'Gizlilik', 
      subtitle: 'Gizlilik politikası', 
      icon: 'shield-check', 
      color: '#9D00FF',
      screen: 'Privacy'
    },
    { 
      id: '5', 
      title: 'Dil', 
      subtitle: 'Türkçe', 
      icon: 'translate', 
      color: '#8E8E93',
      screen: null 
    },
  ];

  // --- ÇIKIŞ YAPMA FONKSİYONU ---
  const handleLogout = () => {
    Alert.alert("Çıkış Yap", "Hesabından çıkış yapmak istiyor musun?", [
      { text: "Vazgeç", style: "cancel" },
      { 
        text: "Çıkış Yap", 
        style: "destructive", 
        onPress: async () => {
          try {
            await signOut(auth);
            // Navigasyon geçmişini sıfırla ve Login'e at
            navigation.reset({
                index: 0,
                routes: [{ name: 'Login' }], 
            });
          } catch (error) {
            Alert.alert("Hata", "Çıkış yapılırken bir sorun oluştu.");
          }
        } 
      }
    ]);
  };

  // Yükleniyor durumu
  if (loading) {
    return (
      <View style={[styles.container, {justifyContent:'center', alignItems:'center'}]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* --- HEADER --- */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{padding: 5}}>
             <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profil ve Ayarlar</Text>
        <TouchableOpacity style={styles.iconButton}>
           <MaterialCommunityIcons name="dots-vertical" size={24} color="#555" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        
        {/* --- KULLANICI BİLGİSİ (DİNAMİK) --- */}
        <View style={styles.profileHeader}>
          <View>
            <Image 
              source={{ uri: userData?.profileImage || 'https://randomuser.me/api/portraits/men/32.jpg' }} 
              style={styles.avatar} 
            />
            <View style={styles.verifiedBadge}>
               <Ionicons name="checkmark" size={12} color="white" />
            </View>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{userData?.name || 'Kullanıcı'}</Text>
            <Text style={styles.userEmail}>{userData?.email || auth.currentUser?.email}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#666" />
        </View>

        {/* --- ÜYELİK KARTI (ARTIK GERÇEK VERİ) --- */}
        <LinearGradient
          colors={[colors.purple || '#5856D6', colors.secondary || '#2E64E5']} 
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.membershipCard}
        >
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Üyelik Bilgileri</Text>
            <View style={styles.premiumTag}>
              {/* Dinamik Paket İsmi */}
              <Text style={styles.premiumText}>{packageName}</Text>
            </View>
          </View>

          <View style={styles.cardStats}>
            <View style={styles.statItem}>
               <View style={styles.statIconBg}>
                  <MaterialCommunityIcons name="calendar-clock" size={20} color="white" />
               </View>
               <View>
                 <Text style={styles.statLabel}>Kalan Süre</Text>
                 {/* Dinamik Kalan Gün */}
                 <Text style={styles.statValue}>{remainingDays} Gün</Text>
               </View>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
               <Text style={styles.statLabel}>Başlangıç</Text>
               {/* Dinamik Başlangıç Tarihi */}
               <Text style={styles.statValueSmall}>{lastPaymentDate}</Text>
            </View>
          </View>

          <View style={styles.cardDivider} />

          <View style={styles.cardStats}>
            <View style={styles.statItem}>
               <View style={styles.statIconBg}>
                  <MaterialCommunityIcons name="credit-card" size={20} color="white" />
               </View>
               <View>
                 <Text style={styles.statLabel}>Paket Ücreti</Text>
                 {/* Dinamik Fiyat */}
                 <Text style={styles.statValue}>₺{currentPrice}</Text>
               </View>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
               <Text style={styles.statLabel}>Bitiş Tarihi</Text>
               {/* Dinamik Bitiş Tarihi */}
               <Text style={styles.statValueSmall}>{renewalDate}</Text>
            </View>
          </View>

          {/* Yönet Butonu - Membership Sayfasına Gider */}
          <TouchableOpacity style={styles.manageButton}
          onPress={() => navigation.navigate('Membership')}>            
            <Text style={styles.manageButtonText}>Üyeliği Yönet</Text>
          </TouchableOpacity>

        </LinearGradient>

        {/* --- AYARLAR MENÜSÜ --- */}
        <Text style={styles.sectionTitle}>Ayarlar</Text>
        
        {settingsOptions.map((item) => (
          <TouchableOpacity 
            key={item.id} 
            style={styles.settingItem}
            onPress={() => {
              if (item.screen) {
                navigation.navigate(item.screen);
              }
            }}
          >
            <View style={styles.settingLeft}>
               <View style={[styles.settingIconBox, { backgroundColor: '#1C1C1E' }]}> 
                  <MaterialCommunityIcons name={item.icon} size={22} color={item.color} />
               </View>
               <View>
                 <Text style={styles.settingTitle}>{item.title}</Text>
                 <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
               </View>
            </View>
            
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
               {item.badge && <View style={styles.redDot} />}
               <Ionicons name="chevron-forward" size={20} color="#555" />
            </View>
          </TouchableOpacity>
        ))}

        {/* --- ÇIKIŞ YAP BUTONU --- */}
        <TouchableOpacity 
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Text style={styles.logoutText}>Çıkış Yap</Text>
        </TouchableOpacity>
        
        <View style={{ height: 40 }} />

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingTop: 10 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: colors.textPrimary || 'white' },
  iconButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surface || '#1C1C1E', justifyContent: 'center', alignItems: 'center' },
  content: { paddingHorizontal: 20 },
  
  profileHeader: { backgroundColor: colors.surface || '#1C1C1E', borderRadius: 20, padding: 16, flexDirection: 'row', alignItems: 'center', marginBottom: 24, borderWidth: 1, borderColor: '#2C2C2E' },
  avatar: { width: 60, height: 60, borderRadius: 30, marginRight: 16 },
  verifiedBadge: { position: 'absolute', bottom: 0, right: 16, backgroundColor: colors.success || '#00D05E', width: 20, height: 20, borderRadius: 10, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: colors.surface || '#1C1C1E' },
  userInfo: { flex: 1 },
  userName: { color: colors.textPrimary || 'white', fontSize: 18, fontWeight: 'bold' },
  userEmail: { color: colors.textSecondary || '#888', fontSize: 14 },
  
  membershipCard: { borderRadius: 24, padding: 20, marginBottom: 24 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  cardTitle: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  premiumTag: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  premiumText: { color: 'white', fontSize: 12, fontWeight: '600' },
  cardStats: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  statItem: { flexDirection: 'row', alignItems: 'center' },
  statIconBg: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  statLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginBottom: 2 },
  statValue: { color: 'white', fontSize: 20, fontWeight: 'bold' },
  statValueSmall: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  cardDivider: { height: 1, backgroundColor: 'rgba(255,255,255,0.2)', marginVertical: 12 },
  manageButton: { backgroundColor: 'white', borderRadius: 12, paddingVertical: 12, alignItems: 'center', marginTop: 8 },
  manageButtonText: { color: colors.purple || '#5856D6', fontWeight: 'bold', fontSize: 14 },
  
  sectionTitle: { color: colors.textSecondary || '#888', fontSize: 14, fontWeight: '600', marginBottom: 12, marginLeft: 4 },
  settingItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.surface || '#1C1C1E', padding: 16, borderRadius: 16, marginBottom: 12 },
  settingLeft: { flexDirection: 'row', alignItems: 'center' },
  settingIconBox: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  settingTitle: { color: colors.textPrimary || 'white', fontSize: 16, fontWeight: '500' },
  settingSubtitle: { color: colors.textSecondary || '#888', fontSize: 12 },
  redDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.error || 'red', marginRight: 8 },
  
  logoutButton: { marginTop: 12, borderWidth: 1, borderColor: '#331111', backgroundColor: 'rgba(255, 68, 68, 0.05)', borderRadius: 16, padding: 18, alignItems: 'center' },
  logoutText: { color: colors.error || 'red', fontWeight: 'bold', fontSize: 16 },
});