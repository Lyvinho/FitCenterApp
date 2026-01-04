import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, FlatList, 
  TouchableOpacity, Image, ActivityIndicator, StatusBar 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { collection, query, onSnapshot, orderBy } from 'firebase/firestore'; // where'i kaldırdık
import { auth, db } from '../../firebaseConfig';
export default function TrainerMessagesScreen({ navigation }) {
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // SORGUSU: Filtresiz, direkt tüm sohbetleri tarihe göre getir.
    // Böylece sistemdeki tüm üyelerin mesajlarını görürsün.
    const q = query(
      collection(db, 'chats'),
      orderBy('lastMessageTime', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setChats(list);
      setLoading(false);
    }, (error) => {
      console.error("Hata:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const renderItem = ({ item }) => {
    // Üyenin bilgilerini veritabanından alıyoruz
    const displayName = item.memberInfo?.name || "İsimsiz Üye";
    const displayAvatar = item.memberInfo?.avatar || 'https://via.placeholder.com/150';

    return (
      <TouchableOpacity 
        style={styles.chatRow} 
        onPress={() => navigation.navigate('TrainerChat', { 
          chatId: item.id, // Buradaki ID artık direkt Üyenin ID'si
          userName: displayName,
          avatar: displayAvatar
        })}
      >
        <Image source={{ uri: displayAvatar }} style={styles.avatar} />
        <View style={styles.content}>
          <View style={styles.topRow}>
            <Text style={styles.name}>{displayName}</Text>
            {item.lastMessageTime && (
              <Text style={styles.time}>
                {item.lastMessageTime.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </Text>
            )}
          </View>
          <View style={styles.bottomRow}>
             <Text numberOfLines={1} style={styles.msg}>{item.lastMessage}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#090C16" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Gelen Mesajlar</Text>
        <View style={{width: 24}} /> 
      </View>

      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color="#2E64E5" /></View>
      ) : (
        <FlatList 
          data={chats}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={{ padding: 20 }}
          ListEmptyComponent={<Text style={{color:'#666', textAlign:'center', marginTop:20}}>Mesaj kutusu boş.</Text>}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#090C16' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderColor: '#232836' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: 'white' },
  chatRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  avatar: { width: 56, height: 56, borderRadius: 28, marginRight: 16, backgroundColor: '#333' },
  content: { flex: 1, borderBottomWidth: 1, borderColor: '#232836', paddingBottom: 20 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  name: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  time: { color: '#666', fontSize: 12 },
  bottomRow: { flexDirection: 'row', justifyContent: 'space-between' },
  msg: { color: '#888', fontSize: 14, flex: 1 },
});