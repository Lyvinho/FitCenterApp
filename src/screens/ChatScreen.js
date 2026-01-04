import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  TouchableOpacity, 
  Image, 
  TextInput, 
  FlatList, 
  KeyboardAvoidingView, 
  Platform,
  StatusBar
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import colors from '../constants/colors';

export default function ChatScreen({ navigation }) {
  const [messageText, setMessageText] = useState('');

  // Tasarımdaki Konuşma Geçmişi
  const [messages, setMessages] = useState([
    {
      id: '1',
      text: "Hey! Ready for today's workout? I've prepared a great HIIT session for you 💪",
      time: '09:15',
      isMe: false, // Karşı taraf (Hoca)
      type: 'text'
    },
    {
      id: '2',
      text: "Absolutely! I'm pumped for it. What equipment will I need?",
      time: '09:16',
      isMe: true, // Biz (Kullanıcı)
      type: 'text'
    },
    {
      id: '3',
      text: "Just your body weight today! We'll do:\n\n• Burpees\n• Mountain climbers\n• Jump squats\n• Push-ups",
      time: '09:17',
      isMe: false,
      type: 'text'
    },
    {
      id: '4',
      text: "Perfect! How many rounds?",
      time: '09:18',
      isMe: true,
      type: 'text'
    },
    {
      id: '5',
      text: "Let's start with 4 rounds, 45 seconds work, 15 seconds rest. We can adjust based on how you feel!",
      time: '09:19',
      isMe: false,
      type: 'text'
    },
    {
      id: '6',
      text: "Sounds challenging but doable! When do we start?",
      time: '09:20',
      isMe: true,
      type: 'text'
    }
  ]);

  // Mesaj Gönderme Fonksiyonu
  const sendMessage = () => {
    if (messageText.trim().length > 0) {
      const newMessage = {
        id: Date.now().toString(),
        text: messageText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isMe: true,
        type: 'text'
      };
      setMessages([...messages, newMessage]);
      setMessageText('');
    }
  };

  // Tekil Mesaj Bileşeni
  const renderMessage = ({ item }) => {
    return (
      <View style={[
        styles.messageWrapper, 
        item.isMe ? styles.myMessageWrapper : styles.theirMessageWrapper
      ]}>
        
        {/* Eğer mesaj hocadan geliyorsa avatarını göster */}
        {!item.isMe && (
          <Image 
            source={{ uri: 'https://randomuser.me/api/portraits/men/32.jpg' }} 
            style={styles.avatarSmall} 
          />
        )}

        <View style={[
          styles.bubble, 
          item.isMe ? styles.myBubble : styles.theirBubble
        ]}>
          <Text style={styles.messageText}>{item.text}</Text>
          <Text style={[
            styles.timeText, 
            item.isMe ? { color: 'rgba(255,255,255,0.7)' } : { color: '#8E8E93' }
          ]}>
            {item.time}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* --- HEADER --- */}
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginRight: 10 }}>
            <Ionicons name="arrow-back" size={24} color="#BBB" />
          </TouchableOpacity>
          
          <View>
            <Image 
              source={{ uri: 'https://randomuser.me/api/portraits/men/32.jpg' }} 
              style={styles.avatarHeader} 
            />
            {/* Online Noktası */}
            <View style={styles.onlineBadge} />
          </View>

          <View style={{ marginLeft: 12 }}>
            <Text style={styles.headerName}>Fatih Hoca</Text>
            <Text style={styles.headerStatus}>Online</Text>
          </View>
        </View>

        <View style={styles.headerIcons}>
          <TouchableOpacity style={{ marginRight: 20 }}>
            <Ionicons name="call" size={22} color="#BBB" />
          </TouchableOpacity>
          <TouchableOpacity>
            <Ionicons name="videocam" size={22} color="#BBB" />
          </TouchableOpacity>
        </View>
      </View>

      {/* --- MESAJ LİSTESİ --- */}
      <FlatList
        data={messages}
        renderItem={renderMessage}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* --- INPUT ALANI --- */}
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 10 : 0}
      >
        <View style={styles.inputContainer}>
          <TouchableOpacity style={styles.plusButton}>
            <Ionicons name="add" size={24} color="#BBB" />
          </TouchableOpacity>

          <TextInput
            style={styles.input}
            placeholder="Mesajınızı yazın..."
            placeholderTextColor="#666"
            value={messageText}
            onChangeText={setMessageText}
            multiline
          />

          <TouchableOpacity style={styles.sendButton} onPress={sendMessage}>
            <Ionicons name="paper-plane" size={20} color="white" style={{ marginLeft: 2 }} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#232836',
    backgroundColor: colors.background,
  },
  avatarHeader: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  onlineBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.success,
    borderWidth: 2,
    borderColor: colors.background,
  },
  headerName: {
    color: colors.textPrimary,
    fontWeight: 'bold',
    fontSize: 16,
  },
  headerStatus: {
    color: colors.success,
    fontSize: 12,
  },
  headerIcons: {
    flexDirection: 'row',
  },
  // Mesaj Alanı
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  messageWrapper: {
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  myMessageWrapper: {
    justifyContent: 'flex-end',
  },
  theirMessageWrapper: {
    justifyContent: 'flex-start',
  },
  avatarSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
  },
  bubble: {
    maxWidth: '75%',
    padding: 12,
    borderRadius: 20,
  },
  myBubble: {
    backgroundColor: colors.secondary, // Mavi (#2E64E5)
    borderBottomRightRadius: 4, // Konuşma balonu efekti
  },
  theirBubble: {
    backgroundColor: '#2C2C2E', // Koyu gri
    borderBottomLeftRadius: 4,
  },
  messageText: {
    color: 'white',
    fontSize: 15,
    lineHeight: 22,
  },
  timeText: {
    fontSize: 10,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  // Input Alanı
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#232836',
    backgroundColor: colors.background,
  },
  plusButton: {
    padding: 8,
  },
  input: {
    flex: 1,
    backgroundColor: '#1C1C1E',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 10,
    color: 'white',
    marginHorizontal: 8,
    maxHeight: 100,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.secondary, // Mavi buton
    justifyContent: 'center',
    alignItems: 'center',
  },
});