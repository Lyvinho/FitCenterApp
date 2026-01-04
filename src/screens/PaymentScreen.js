import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  StatusBar,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator
} from 'react-native';
import { MaterialCommunityIcons, Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient'; 
import { auth } from '../../firebaseConfig';
// 👇 BU SATIR ÇOK ÖNEMLİ: Backend'e buradan bağlanıyoruz
import { getFunctions, httpsCallable } from 'firebase/functions';
import colors from '../constants/colors';

export default function PaymentScreen({ route, navigation }) {
  const { plan } = route.params || { plan: { title: 'Bilinmeyen Paket', price: 0 } };

  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [loading, setLoading] = useState(false);

  // Kart Formatlama
  const handleCardNumberChange = (text) => {
    const formatted = text.replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 ');
    if (formatted.length <= 19) setCardNumber(formatted);
  };

  const handleExpiryChange = (text) => {
    const formatted = text.replace(/\D/g, '');
    if (formatted.length >= 2) {
      setExpiryDate(`${formatted.slice(0, 2)}/${formatted.slice(2, 4)}`);
    } else {
      setExpiryDate(formatted);
    }
  };
  
  // --- 🔥 GERÇEK ÖDEME İŞLEMİ (IYZICO) 🔥 ---
  const processPayment = async () => {
    if (!auth.currentUser) {
        Alert.alert("Hata", "Görünüşe göre oturumunuz kapalı. Lütfen tekrar giriş yapın.");
        return;
    }

    // 2. Token'ı zorla yenile (Bayatlamışsa tazelesin)
    try {
        await auth.currentUser.getIdToken(true);
    } catch (e) {
        console.log("Token yenileme hatası:", e);
    }
    if (cardNumber.length < 19 || !cardName || expiryDate.length < 5 || cvv.length < 3) {
      Alert.alert("Eksik Bilgi", "Lütfen kart bilgilerinizi eksiksiz giriniz.");
      return;
    }

    setLoading(true);

    try {
      const [expMonth, expYear] = expiryDate.split('/');

      // 🔥 BURADA SUNUCUYA BAĞLANIYORUZ
      const functions = getFunctions();
      const payWithIyzico = httpsCallable(functions, 'payWithIyzico');

      console.log("Iyzico'ya istek gönderiliyor...");

      // Kart bilgilerini backend'e fırlat
      const response = await payWithIyzico({
        cardHolderName: cardName,
        cardNumber: cardNumber,
        expireMonth: expMonth,
        expireYear: expYear,
        cvc: cvv,
        price: plan.price, 
        planName: plan.title 
      });

      const result = response.data;
      console.log("Backend Cevabı:", result);

      if (result.success) {
        setLoading(false);
        Alert.alert(
          "Ödeme Başarılı! 💸",
          "Iyzico işlemi onayladı. Üyeliğiniz tanımlandı.",
          [{ text: "Süper!", onPress: () => navigation.navigate('MemberDashboard') }]
        );
      } else {
        setLoading(false);
        Alert.alert("Ödeme Başarısız", result.errorMessage || "Kartınız reddedildi.");
      }

    } catch (error) {
      setLoading(false);
      console.error("Fonksiyon Hatası:", error);
      Alert.alert("Hata", error.message || "Sunucu ile iletişim kurulamadı.");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Güvenli Ödeme (Iyzico)</Text>
          <View style={{width: 40}} /> 
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          {/* Özet */}
          <View style={styles.summaryCard}>
             <Text style={styles.summaryTitle}>SİPARİŞ ÖZETİ</Text>
             <View style={styles.row}>
                <Text style={styles.itemText}>{plan.title}</Text>
                <Text style={styles.priceText}>₺{plan.price}</Text>
             </View>
             <View style={styles.divider} />
             <View style={styles.row}>
                <Text style={[styles.itemText, {fontWeight:'bold'}]}>Toplam Tutar</Text>
                <Text style={[styles.priceText, {color: '#4CAF50'}]}>₺{plan.price}</Text>
             </View>
          </View>

          {/* Kart Görseli */}
          <View style={styles.creditCardVisual}>
             <LinearGradient colors={['#232526', '#414345']} style={styles.cardGradient}>
                <View style={styles.cardTop}>
                   <MaterialCommunityIcons name="chip" size={40} color="#FFD700" />
                   <FontAwesome5 name="cc-visa" size={28} color="white" />
                </View>
                <Text style={styles.visualNumber}>{cardNumber || '•••• •••• •••• ••••'}</Text>
                <View style={styles.cardBottom}>
                   <View><Text style={styles.visualName}>{cardName.toUpperCase() || 'AD SOYAD'}</Text></View>
                   <View><Text style={styles.visualDate}>{expiryDate || 'MM/YY'}</Text></View>
                </View>
             </LinearGradient>
          </View>

          {/* Form */}
          <View style={styles.formContainer}>
            <Text style={styles.label}>Kart Üzerindeki İsim</Text>
            <View style={styles.inputBox}>
               <TextInput style={styles.input} placeholder="AD SOYAD" placeholderTextColor="#555" value={cardName} onChangeText={setCardName} autoCapitalize="characters" />
            </View>
            <Text style={styles.label}>Kart Numarası</Text>
            <View style={styles.inputBox}>
               <TextInput style={styles.input} placeholder="0000 0000 0000 0000" placeholderTextColor="#555" keyboardType="numeric" maxLength={19} value={cardNumber} onChangeText={handleCardNumberChange} />
            </View>
            <View style={styles.rowInputs}>
               <View style={{flex: 1, marginRight: 10}}>
                  <Text style={styles.label}>Son Kullanma</Text>
                  <View style={styles.inputBox}>
                     <TextInput style={styles.input} placeholder="MM/YY" placeholderTextColor="#555" keyboardType="numeric" maxLength={5} value={expiryDate} onChangeText={handleExpiryChange} />
                  </View>
               </View>
               <View style={{flex: 1, marginLeft: 10}}>
                  <Text style={styles.label}>CVV</Text>
                  <View style={styles.inputBox}>
                     <TextInput style={styles.input} placeholder="123" placeholderTextColor="#555" keyboardType="numeric" maxLength={3} secureTextEntry value={cvv} onChangeText={setCvv} />
                  </View>
               </View>
            </View>
          </View>
          <View style={{height: 100}} />
        </ScrollView>

        {/* Buton */}
        <View style={styles.footer}>
           <TouchableOpacity style={[styles.payButton, loading && {opacity: 0.7}]} onPress={processPayment} disabled={loading}>
              {loading ? <ActivityIndicator color="white" /> : <Text style={styles.payButtonText}>₺{plan.price} Öde</Text>}
           </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20 },
  headerTitle: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center', backgroundColor: '#1C1C1E', borderRadius: 12 },
  content: { padding: 20 },
  summaryCard: { backgroundColor: '#1C1C1E', padding: 20, borderRadius: 16, marginBottom: 20, borderWidth: 1, borderColor: '#333' },
  summaryTitle: { color: '#888', fontSize: 12, marginBottom: 15, fontWeight: 'bold' },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  divider: { height: 1, backgroundColor: '#333', marginVertical: 10 },
  itemText: { color: 'white', fontSize: 16 },
  priceText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  creditCardVisual: { height: 200, marginBottom: 30, borderRadius: 16, elevation: 5 },
  cardGradient: { flex: 1, borderRadius: 16, padding: 25, justifyContent: 'space-between' },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between' },
  visualNumber: { color: 'white', fontSize: 22, letterSpacing: 2 },
  cardBottom: { flexDirection: 'row', justifyContent: 'space-between' },
  visualName: { color: 'white', fontSize: 14, fontWeight: 'bold' },
  visualDate: { color: 'white', fontSize: 14, fontWeight: 'bold' },
  formContainer: {},
  label: { color: '#BBB', fontSize: 14, marginBottom: 8, marginLeft: 4 },
  inputBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1C1C1E', borderRadius: 12, paddingHorizontal: 15, height: 55, marginBottom: 20, borderWidth: 1, borderColor: '#333' },
  input: { flex: 1, color: 'white', fontSize: 16 },
  rowInputs: { flexDirection: 'row', justifyContent: 'space-between' },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#1C1C1E', padding: 20, paddingBottom: 30, borderTopWidth: 1, borderTopColor: '#333' },
  payButton: { backgroundColor: '#00D05E', height: 56, borderRadius: 16, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  payButtonText: { color: 'white', fontSize: 18, fontWeight: 'bold' }
});