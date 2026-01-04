import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  TouchableOpacity, 
  TextInput, 
  FlatList, 
  KeyboardAvoidingView, 
  Platform,
  StatusBar,
  ActivityIndicator,
  Keyboard,
  Alert
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

const colors = { background: '#090C16' }; 

// --- API KEY'İNİ BURAYA YAPIŞTIR ---
const API_KEY = 'AIzaSyCnt4iS2XUeZTG4DVRDIQaxJQmiKOoc72U'; 

export default function AIScreen({ navigation }) {
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeModel, setActiveModel] = useState(null); 
  const flatListRef = useRef();
  const aiColor = '#00C2FF'; 

  const [messages, setMessages] = useState([
    {
      id: '1',
      type: 'bot',
      // Artık direkt konuya giriyor
      text: "Selam! Ben FitBot. Antrenman, beslenme veya motivasyon... Neyle ilgili konuşmak istersin? 💪",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  // Arka planda sessizce modeli bulur
  useEffect(() => {
    findWorkingModel();
  }, []);

  const findWorkingModel = async () => {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY.trim()}`
      );
      const data = await response.json();

      if (data.error) {
        console.error("API Hatası:", data.error);
        return;
      }

      const chatModels = data.models?.filter(m => 
        m.supportedGenerationMethods.includes("generateContent")
      );

      // En iyi modeli seç (Flash > Pro > Diğerleri)
      let selectedModel = chatModels?.find(m => m.name.includes("flash"))?.name 
                       || chatModels?.find(m => m.name.includes("pro"))?.name 
                       || chatModels?.[0]?.name;

      if (selectedModel) {
        setActiveModel(selectedModel);
        console.log("Sessizce seçilen model:", selectedModel); 
        // BURADAKİ MESAJ EKLEME KODUNU SİLDİM. ARTIK KULLANICIYA SÖYLEMİYOR.
      } 

    } catch (error) {
      console.error("Model Bulma Hatası:", error);
    }
  };

  useEffect(() => {
    if(flatListRef.current) {
      setTimeout(() => flatListRef.current.scrollToEnd(), 100);
    }
  }, [messages]);

  const sendMessage = async () => {
    if (text.trim().length === 0) return;
    
    // Model henüz yüklenmediyse kullanıcıyı nazikçe beklet
    if (!activeModel) {
      Alert.alert("Bir saniye...", "Sistemi hazırlıyorum, lütfen tekrar bas.");
      // Eğer model bulunamadıysa tekrar denesin diye fonksiyonu tetikle
      findWorkingModel(); 
      return;
    }

    const userMsg = {
      id: Date.now().toString(),
      type: 'user',
      text: text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setText('');
    setIsLoading(true);
    Keyboard.dismiss();

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/${activeModel}:generateContent?key=${API_KEY.trim()}`;
      
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              // Botun kişiliğini buradan değiştirebilirsin
              text: `Sen 'FitBot' adında enerjik bir spor hocasısın. Samimi ve Türkçe konuş. Soru: ${text}`
            }]
          }]
        })
      });

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error.message);
      }

      const botReply = data.candidates?.[0]?.content?.parts?.[0]?.text || "Bunu tam anlayamadım, tekrar eder misin?";

      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        text: botReply,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);

    } catch (error) {
      console.error("FitBot Hatası:", error);
      Alert.alert("Hata", "Mesaj gönderilemedi.");
    } finally {
      setIsLoading(false);
    }
  };

  const renderItem = ({ item }) => {
    const isUser = item.type === 'user';
    return (
      <View style={[styles.messageRow, isUser ? styles.messageRowUser : styles.messageRowBot]}>
        {!isUser && (
          <View style={[styles.botIconContainer, { backgroundColor: aiColor }]}>
            <MaterialCommunityIcons name="dumbbell" size={20} color="white" />
          </View>
        )}
        <View style={[
          styles.bubble, 
          isUser ? { backgroundColor: aiColor, borderBottomRightRadius: 4 } 
                 : { backgroundColor: '#1C1C1E', borderBottomLeftRadius: 4 }
        ]}>
          <Text style={styles.messageText}>{item.text}</Text>
          <Text style={styles.timeText}>{item.time}</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginRight: 12 }}>
            <Ionicons name="arrow-back" size={24} color="#BBB" />
          </TouchableOpacity>
          <View style={[styles.headerIconCircle, { backgroundColor: aiColor }]}>
            <MaterialCommunityIcons name="robot" size={24} color="white" />
          </View>
          <View style={{ marginLeft: 12 }}>
            <Text style={styles.headerTitle}>FitBot AI</Text>
            <Text style={styles.headerStatus}>{isLoading ? 'Yazıyor...' : 'Online'}</Text>
          </View>
        </View>
      </View>
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderItem}
        keyExtractor={item => item.id || Math.random().toString()}
        contentContainerStyle={styles.listContent}
        style={{ flex: 1 }}
      />
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={10}>
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="FitBot'a sor..."
            placeholderTextColor="#666"
            value={text}
            onChangeText={setText}
            editable={!isLoading}
          />
          <TouchableOpacity 
            style={[styles.sendButton, { backgroundColor: text.trim() ? aiColor : '#333' }]} 
            onPress={sendMessage}
            disabled={isLoading || !text.trim()}
          >
            {isLoading ? <ActivityIndicator color="white" size="small" /> : <Ionicons name="paper-plane" size={20} color="white" />}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#232836' },
  headerIconCircle: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  headerStatus: { color: '#AAA', fontSize: 12 },
  listContent: { padding: 20, paddingBottom: 40 },
  messageRow: { marginBottom: 20, flexDirection: 'row', alignItems: 'flex-end' },
  messageRowUser: { justifyContent: 'flex-end' },
  messageRowBot: { justifyContent: 'flex-start' },
  botIconContainer: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginRight: 8, marginBottom: 4 },
  bubble: { maxWidth: '80%', padding: 16, borderRadius: 20 },
  messageText: { color: 'white', fontSize: 15, lineHeight: 22 },
  timeText: { color: 'rgba(255,255,255,0.5)', fontSize: 10, marginTop: 6, alignSelf: 'flex-end' },
  inputContainer: { flexDirection: 'row', alignItems: 'center', padding: 12, backgroundColor: '#090C16', borderTopWidth: 1, borderTopColor: '#232836' },
  input: { flex: 1, height: 50, backgroundColor: '#1C1C1E', borderRadius: 25, paddingHorizontal: 20, color: 'white', marginHorizontal: 10 },
  sendButton: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
});