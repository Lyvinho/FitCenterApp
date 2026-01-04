import React, { useState, useEffect, useRef } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, FlatList, 
  TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, 
  Image, StatusBar, ActivityIndicator 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { 
  collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, 
  doc, updateDoc, setDoc, getDoc 
} from 'firebase/firestore';
import { auth, db } from '../../firebaseConfig'; 

export default function TrainerChatScreen({ navigation, route }) {
  const currentUser = auth.currentUser;
  
  // Parametreleri al
  const passedChatId = route.params?.chatId;
  const passedUserName = route.params?.userName; 

  // Eğer Hoca bir üyeye tıkladıysa chatID o üyenin ID'sidir.
  // Eğer Üye girdiyse chatID kendi ID'sidir.
  const activeChatId = passedChatId || currentUser?.uid; 
  
  const [headerTitle, setHeaderTitle] = useState(passedUserName || 'Sohbet');
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const flatListRef = useRef();

  // 1. İSİM BULMA (Aynı kaldı)
  useEffect(() => {
    const fetchRealName = async () => {
      if (passedUserName) { setHeaderTitle(passedUserName); return; }

      if (activeChatId === currentUser.uid) {
        setHeaderTitle('Eğitmen'); // Üye hocayla konuşuyor
      } else {
        try {
          const userDocRef = doc(db, 'users', activeChatId);
          const userDoc = await getDoc(userDocRef);
          if (userDoc.exists()) {
            const userData = userDoc.data();
            const realName = userData.name || 'İsimsiz Üye';
            setHeaderTitle(realName);
          } else {
            setHeaderTitle('Bilinmeyen Kullanıcı');
          }
        } catch (error) {
          console.error("İsim hatası:", error);
          setHeaderTitle('Üye');
        }
      }
    };
    fetchRealName();
  }, [activeChatId, passedUserName]);

  // 2. SOHBET ODASI KONTROL (Aynı kaldı)
  useEffect(() => {
    if (!activeChatId || !currentUser) return;
    const setupChat = async () => {
      if (passedChatId) { setLoading(false); return; }
      const chatRef = doc(db, 'chats', activeChatId);
      const chatDoc = await getDoc(chatRef);
      if (!chatDoc.exists()) {
        let myName = "Yeni Üye";
        const myUserDoc = await getDoc(doc(db, 'users', currentUser.uid));
        if(myUserDoc.exists()) myName = myUserDoc.data().name || "Üye";

        await setDoc(chatRef, {
          participants: [currentUser.uid],
          lastMessage: 'Sohbet başlatıldı.',
          lastMessageTime: serverTimestamp(),
          memberInfo: {
            name: myName, 
            email: currentUser.email,
            avatar: 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png'
          }
        });
      }
      setLoading(false);
    };
    setupChat();
  }, [activeChatId]);

  // 3. MESAJLARI DİNLE (BURAYA LOG EKLEDİM)
  useEffect(() => {
    if (!activeChatId) return;
    
    // DEBUG: Konsola mevcut kullanıcının ID'sini yaz
    console.log("🟢 BENİM ID (Login olan):", auth.currentUser?.uid);

    const q = query(collection(db, 'chats', activeChatId, 'messages'), orderBy('createdAt', 'asc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => {
        const data = doc.data();
        
        // Mesajı kim atmış?
        const senderId = data.senderId;
        const myId = auth.currentUser?.uid;
        
        // Kontrol mekanizması
        const isMyMessage = senderId === myId;

        // DEBUG: Her mesaj için kontrol
        // console.log(`Mesaj: ${data.text} | Gönderen: ${senderId} | Ben: ${myId} | Sonuç: ${isMyMessage ? 'SAĞ' : 'SOL'}`);

        return { _id: doc.id, ...data, isMe: isMyMessage };
      });
      setMessages(msgs);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [activeChatId]);

  // 4. MESAJ GÖNDER
  const sendMessage = async () => {
    if (text.trim().length === 0) return;
    const msgToSend = text;
    setText('');

    try {
      await addDoc(collection(db, 'chats', activeChatId, 'messages'), {
        text: msgToSend,
        senderId: auth.currentUser?.uid,  // BURASI KRİTİK: Giriş yapan kişinin ID'si
        createdAt: serverTimestamp(),
        time: new Date().toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})
      });

      await updateDoc(doc(db, 'chats', activeChatId), {
        lastMessage: msgToSend,
        lastMessageTime: serverTimestamp()
      });
    } catch (error) {
      console.error("Mesaj hatası:", error);
    }
  };

  const renderItem = ({ item }) => (
    <View style={[styles.row, item.isMe ? styles.rowMe : styles.rowOther]}>
      {/* Karşı tarafsa (sol) avatar göster */}
      {!item.isMe && (
        <Image source={{ uri: 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png' }} style={styles.avatarSmall} />
      )}
      
      <View style={[styles.bubble, item.isMe ? styles.bubbleMe : styles.bubbleOther]}>
        <Text style={styles.msgText}>{item.text}</Text>
        <Text style={styles.timeText}>{item.time}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#090C16" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <View style={{marginLeft: 15}}>
          <Text style={styles.headerName}>{headerTitle}</Text> 
          <Text style={styles.status}>Online</Text>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#2E64E5" style={{ marginTop: 20 }} />
      ) : (
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderItem}
          keyExtractor={item => item._id}
          contentContainerStyle={{ padding: 15 }}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({animated: true})}
        />
      )}

      <KeyboardAvoidingView behavior={Platform.OS==="ios"?"padding":"height"} keyboardVerticalOffset={10}>
        <View style={styles.inputContainer}>
          <TextInput 
            style={styles.input} 
            value={text} 
            onChangeText={setText} 
            placeholder="Mesaj yaz..." 
            placeholderTextColor="#888"
          />
          <TouchableOpacity onPress={sendMessage} style={styles.sendBtn}>
            <Ionicons name="send" size={20} color="white" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#090C16' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 15, borderBottomWidth: 1, borderColor: '#232836', backgroundColor:'#090C16' },
  headerName: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  status: { color: '#10B981', fontSize: 12 },
  
  row: { marginBottom: 15, flexDirection: 'row', alignItems: 'flex-end', width: '100%' },
  
  // SAĞA YASLA (BEN)
  rowMe: { justifyContent: 'flex-end' },
  // SOLA YASLA (KARŞI TARAF)
  rowOther: { justifyContent: 'flex-start' },

  avatarSmall: { width: 30, height: 30, borderRadius: 15, marginRight: 8, backgroundColor:'#333' },
  
  bubble: { padding: 12, borderRadius: 18, maxWidth: '75%' },
  
  // BENİM MESAJ RENGİM (MAVİ)
  bubbleMe: { backgroundColor: '#2E64E5', borderBottomRightRadius: 4 },
  // ONUN MESAJ RENGİ (GRİ)
  bubbleOther: { backgroundColor: '#2C2C2E', borderBottomLeftRadius: 4 },

  msgText: { color: 'white', fontSize: 15 },
  timeText: { color: 'rgba(255,255,255,0.6)', fontSize: 10, alignSelf: 'flex-end', marginTop: 4 },
  
  inputContainer: { flexDirection: 'row', padding: 10, backgroundColor: '#151725', alignItems: 'center' },
  input: { flex: 1, backgroundColor: '#090C16', color: 'white', borderRadius: 20, paddingHorizontal: 15, height: 45 },
  sendBtn: { width: 45, height: 45, backgroundColor: '#2E64E5', borderRadius: 22.5, justifyContent: 'center', alignItems: 'center', marginLeft: 10 }
});