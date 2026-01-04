import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { auth, db } from '../../firebaseConfig'; 
import { collection, query, where, orderBy, onSnapshot, limit } from 'firebase/firestore';

export default function NotificationsScreen({ navigation }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    // 1. SİSTEM BİLDİRİMLERİNİ DİNLE (Program, Diyet, Başarı vb.)
    // Veritabanı yolu: users/{uid}/notifications
    const notifQuery = query(
      collection(db, "users", user.uid, "notifications"),
      orderBy("createdAt", "desc"),
      limit(20)
    );

    // 2. MESAJLARI DİNLE (Hocadan gelen son mesajlar)
    // Veritabanı yolu: chats/support_{uid}/messages
    // Not: chatId yapın farklıysa burayı ona göre güncellemelisin (Örn: messages/...)
    const chatDocId = `support_${user.uid}`; 
    const messageQuery = query(
      collection(db, "chats", chatDocId, "messages"),
      where("senderId", "!=", user.uid), // Sadece karşıdan gelenler
      orderBy("senderId"), // Firestore kuralı gereği where ile kullanılan alan ilk sıralanmalı
      orderBy("createdAt", "desc"),
      limit(5)
    );

    // --- SNAPSHOT DİNLEYİCİLERİ ---
    
    // A) Sistem Bildirimleri Dinleyicisi
    const unsubNotifs = onSnapshot(notifQuery, (snapshot) => {
      const systemNotifs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        source: 'system' // Ayırt etmek için
      }));
      mergeData(systemNotifs, null);
    }, (error) => console.log("Bildirim hatası:", error));

    // B) Mesaj Dinleyicisi
    const unsubMessages = onSnapshot(messageQuery, (snapshot) => {
      const msgNotifs = snapshot.docs.map(doc => ({
        id: doc.id,
        title: "Hocadan Yeni Mesaj",
        desc: doc.data().text, // Mesaj içeriği
        time: doc.data().createdAt,
        type: 'message',
        unread: !doc.data().read, // Okunmadıysa işaretle
        avatar: 'https://cdn-icons-png.flaticon.com/512/4792/4792929.png', // Hoca avatarı (sabit veya db'den)
        createdAt: doc.data().createdAt,
        source: 'chat'
      }));
      mergeData(null, msgNotifs);
    }, (error) => console.log("Mesaj hatası:", error));

    // Verileri Birleştirme Fonksiyonu (State update)
    let currentSystem = [];
    let currentMsgs = [];

    const mergeData = (sys, msg) => {
      if (sys) currentSystem = sys;
      if (msg) currentMsgs = msg;

      // Hepsini tek listede birleştir
      const allData = [...currentSystem, ...currentMsgs];
      
      // Tarihe göre yeniden sırala (En yeni en üstte)
      allData.sort((a, b) => {
        const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt);
        const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt);
        return dateB - dateA;
      });

      setNotifications(allData);
      setLoading(false);
    };

    return () => {
      unsubNotifs();
      unsubMessages();
    };
  }, []);

  // Zaman Formatlayıcı (Örn: 5dk önce)
  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diff = (now - date) / 1000; // saniye

    if (diff < 60) return "Şimdi";
    if (diff < 3600) return `${Math.floor(diff / 60)}dk önce`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}s önce`;
    return `${Math.floor(diff / 86400)}g önce`;
  };

  const getIcon = (item) => {
    if (item.type === 'message') {
        return <Image source={{ uri: item.avatar }} style={styles.avatar} />;
    }
    
    let iconName = 'bell';
    let color = '#5856D6';
    let bg = 'rgba(88, 86, 214, 0.2)';

    // Backend'den gelen 'type' alanına göre ikon seçimi
    if (item.type === 'workout') { iconName = 'dumbbell'; color = '#5856D6'; bg = 'rgba(88, 86, 214, 0.2)'; }
    else if (item.type === 'diet') { iconName = 'food-apple'; color = '#00D05E'; bg = 'rgba(0, 208, 94, 0.2)'; }
    else if (item.type === 'trophy') { iconName = 'trophy'; color = '#9D00FF'; bg = 'rgba(157, 0, 255, 0.2)'; }
    else if (item.type === 'fire') { iconName = 'fire'; color = '#FFAE00'; bg = 'rgba(255, 174, 0, 0.2)'; }

    return (
      <View style={[styles.iconBox, { backgroundColor: bg }]}>
        <MaterialCommunityIcons name={iconName} size={24} color={color} />
      </View>
    );
  };

  // Tıklama İşlemi
  const handlePress = (item) => {
      if(item.source === 'chat') {
          navigation.navigate('TrainerChat'); // Mesajsa sohbete git
      } else if (item.type === 'workout') {
          navigation.navigate('Egzersiz'); // Egzersize git
      } else if (item.type === 'diet') {
          navigation.navigate('DietPlan'); // Diyete git
      }
      // Buraya "Okundu olarak işaretle" fonksiyonu eklenebilir.
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Bildirimler</Text>
        <Ionicons name="checkmark-done-outline" size={24} color="white" />
      </View>

      {loading ? (
          <View style={{flex:1, justifyContent:'center', alignItems:'center'}}>
              <ActivityIndicator size="large" color="#00D05E" />
          </View>
      ) : (
          <FlatList 
            data={notifications}
            keyExtractor={item => item.id}
            contentContainerStyle={{padding: 20}}
            ListEmptyComponent={
                <View style={{alignItems:'center', marginTop: 50}}>
                    <MaterialCommunityIcons name="bell-sleep" size={64} color="#333" />
                    <Text style={{color:'#666', marginTop:10}}>Henüz bildirim yok.</Text>
                </View>
            }
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.card} onPress={() => handlePress(item)}>
                {/* Okunmadıysa Kırmızı nokta (unread field varsa) */}
                {item.unread && <View style={styles.dot} />}
                
                <View style={styles.row}>
                  {getIcon(item)}
                  <View style={styles.textContainer}>
                    <View style={styles.topRow}>
                      <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
                      <Text style={styles.time}>{formatTime(item.createdAt)}</Text>
                    </View>
                    <Text style={styles.desc} numberOfLines={2}>{item.desc}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            )}
          />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#090C16' },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#232836' },
  headerTitle: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  
  card: { backgroundColor: '#151925', marginBottom: 16, padding: 16, borderRadius: 16, position: 'relative' },
  row: { flexDirection: 'row', alignItems: 'center' },
  iconBox: { width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  avatar: { width: 50, height: 50, borderRadius: 25, marginRight: 16, borderWidth: 1, borderColor: '#333' },
  
  textContainer: { flex: 1 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  title: { color: 'white', fontWeight: 'bold', fontSize: 15, flex: 1, marginRight: 10 },
  time: { color: '#666', fontSize: 12 },
  desc: { color: '#888', fontSize: 13, lineHeight: 18 },

  dot: { position: 'absolute', top: 16, left: 54, width: 10, height: 10, borderRadius: 5, backgroundColor: '#FF3B30', zIndex: 10, borderWidth: 2, borderColor: '#151925' }
});