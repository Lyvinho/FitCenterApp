import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Image, StatusBar
} from 'react-native';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { collection, query, where, onSnapshot, doc, getDoc } from 'firebase/firestore'; 
import { auth, db } from '../../firebaseConfig'; 
import colors from '../constants/colors';
import { useFocusEffect } from '@react-navigation/native';

export default function TrainerHome({ navigation }) {
  const [activeMemberCount, setActiveMemberCount] = useState(0);
  const [messageCount, setMessageCount] = useState(0);
  const [profileImage, setProfileImage] = useState(null);

  const [programWaitingCount, setProgramWaitingCount] = useState(0);
  const [dietWaitingCount, setDietWaitingCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      const fetchProfileImage = async () => {
        const user = auth.currentUser;
        if (user) {
          const userDoc = await getDoc(doc(db, "users", user.uid));
          if (userDoc.exists()) {
            const url = userDoc.data().profileImage;
            setProfileImage(url ? `${url}?t=${new Date().getTime()}` : null);
          }
        }
      };
      fetchProfileImage();
    }, [])
  );

  useEffect(() => {
    const qMembers = query(collection(db, "users"), where("role", "==", "member"));
    const unsubMembers = onSnapshot(qMembers, (snapshot) => {
      setActiveMemberCount(snapshot.size);
    });

    const qChats = query(collection(db, "chats"));
    const unsubChats = onSnapshot(qChats, (snapshot) => {
      setMessageCount(snapshot.size);
    });

    return () => {
      unsubMembers();
      unsubChats();
    };
  }, []);

  const stats = [
    { id: 1, label: 'Aktif Üye', value: activeMemberCount, icon: 'account-group', color: '#2E64E5' }, 
    { id: 2, label: 'Program Bekleyen', value: programWaitingCount, icon: 'dumbbell', color: '#9D00FF' }, 
    { id: 3, label: 'Diyet Bekleyen', value: dietWaitingCount, icon: 'food-apple', color: '#00D05E' }, 
  ];

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={styles.logoBg}>
             <MaterialCommunityIcons name="dumbbell" size={20} color="white" />
          </View>
          <View style={{ marginLeft: 10 }}>
            <Text style={styles.appName}>FitTrainer</Text>
            <Text style={styles.appSub}>Antrenör Paneli</Text>
          </View>
        </View>
        
        <TouchableOpacity onPress={() => navigation.navigate('TrainerProfile')}>
           <Image 
             source={{ uri: profileImage || 'https://randomuser.me/api/portraits/men/85.jpg' }} 
             style={styles.avatar} 
           />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.statsGrid}>
          {stats.map((item) => (
            <View key={item.id} style={styles.statCard}>
              <View style={styles.statHeader}>
                <View style={[styles.statIconBox, { backgroundColor: `${item.color}20` }]}> 
                  <MaterialCommunityIcons name={item.icon} size={20} color={item.color} />
                </View>
              </View>
              <Text style={styles.statValue}>{item.value}</Text>
              <Text style={styles.statLabel}>{item.label}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Yönetim</Text>
        
        <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('TrainerMembers')}>
          <View style={[styles.actionIconBox, { backgroundColor: 'rgba(46, 100, 229, 0.15)' }]}>
             <MaterialCommunityIcons name="account-group" size={24} color="#2E64E5" />
          </View>
          <View style={styles.actionInfo}>
            <Text style={styles.actionTitle}>Üyeleri Yönet</Text>
            <Text style={styles.actionSub}>Üye listesi ve detayları</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#666" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('TrainerWorkout', { member: { id: 'GENEL_PROGRAM', name: 'Genel Program' } })}>
          <View style={[styles.actionIconBox, { backgroundColor: 'rgba(157, 0, 255, 0.15)' }]}>
             <MaterialCommunityIcons name="dumbbell" size={24} color="#9D00FF" />
          </View>
          <View style={styles.actionInfo}>
            <Text style={styles.actionTitle}>Genel Spor Programı</Text>
            <Text style={styles.actionSub}>Standart program oluştur</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#666" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton} onPress={() => navigation.navigate('TrainerDiet')}>
          <View style={[styles.actionIconBox, { backgroundColor: 'rgba(0, 208, 94, 0.15)' }]}>
            <MaterialCommunityIcons name="food-apple" size={24} color="#00D05E" />
          </View>
          <View style={styles.actionInfo}>
            <Text style={styles.actionTitle}>Genel Diyet Listesi</Text>
            <Text style={styles.actionSub}>Standart diyet menüsü</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#666" />
        </TouchableOpacity>

        <TouchableOpacity 
  style={styles.actionButton} 
  onPress={() => navigation.navigate('AIScreen', { role: 'trainer' })} // Role parametresi gönderiyoruz
>
  <View style={[styles.actionIconBox, { backgroundColor: 'rgba(0, 194, 255, 0.15)' }]}>
     <MaterialCommunityIcons name="robot-mop" size={24} color="#00C2FF" />
  </View>
  <View style={styles.actionInfo}>
    <Text style={styles.actionTitle}>AI Asistanım</Text>
    <Text style={styles.actionSub}>Program hazırlama ve teknik destek</Text>
  </View>
  <Ionicons name="chevron-forward" size={20} color="#666" />
</TouchableOpacity>
        
        {/* Tab Bar'ın altında kalan içeriğin görünmesi için boşluk */}
        <View style={{ height: 80 }} />
      </ScrollView>

      {/* --- 🔥 SABİT BOTTOM TAB BAR --- */}
      <View style={styles.tabBar}>
        <TouchableOpacity style={styles.tabItem} onPress={() => {}}>
          <MaterialCommunityIcons name="home" size={28} color="#2E64E5" />
          <Text style={[styles.tabText, { color: '#2E64E5' }]}>Ana Sayfa</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tabItem} onPress={() => navigation.navigate('TrainerMembers')}>
          <MaterialCommunityIcons name="account-group" size={28} color="#666" />
          <Text style={styles.tabText}>Üyeler</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tabItem} onPress={() => navigation.navigate('TrainerMessages')}>
          <View>
            <MaterialCommunityIcons name="message-text" size={28} color="#666" />
            {messageCount > 0 && <View style={styles.tabBadge} />}
          </View>
          <Text style={styles.tabText}>Sohbet</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tabItem} onPress={() => navigation.navigate('TrainerProfile')}>
          <MaterialCommunityIcons name="account" size={28} color="#666" />
          <Text style={styles.tabText}>Profil</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 10, paddingBottom: 20, borderBottomWidth: 1, borderBottomColor: '#232836' },
  logoBg: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.secondary, justifyContent: 'center', alignItems: 'center' },
  appName: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  appSub: { color: colors.textSecondary, fontSize: 12 },
  avatar: { width: 40, height: 40, borderRadius: 20 },
  content: { padding: 20 },
  statsGrid: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', marginBottom: 24 },
  statCard: { width: '48%', backgroundColor: '#151925', borderRadius: 16, padding: 16, marginBottom: 16 },
  statHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
  statIconBox: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  statValue: { color: 'white', fontSize: 24, fontWeight: 'bold', marginBottom: 4 },
  statLabel: { color: colors.textSecondary, fontSize: 12 },
  sectionTitle: { color: 'white', fontSize: 16, fontWeight: 'bold', marginBottom: 16 },
  actionButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#151925', borderRadius: 16, padding: 16, marginBottom: 12 },
  actionIconBox: { width: 48, height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  actionInfo: { flex: 1 },
  actionTitle: { color: 'white', fontSize: 15, fontWeight: '600', marginBottom: 2 },
  actionSub: { color: colors.textSecondary, fontSize: 12 },
  msgBadge: { position: 'absolute', top: -4, right: -4, width: 18, height: 18, borderRadius: 9, backgroundColor: colors.error, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#151925' },
  msgBadgeText: { color: 'white', fontSize: 10, fontWeight: 'bold' },

  // 🔥 TAB BAR STİLLERİ
  tabBar: {
    position: 'absolute',
    bottom: 0,
    flexDirection: 'row',
    backgroundColor: '#151925',
    height: 75,
    borderTopWidth: 1,
    borderTopColor: '#232836',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: 15, // iPhone çentiği için pay
    width: '100%'
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center'
  },
  tabText: {
    fontSize: 10,
    color: '#666',
    marginTop: 4,
    fontWeight: '500'
  },
  tabBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.error,
    borderWidth: 1,
    borderColor: '#151925'
  }
});