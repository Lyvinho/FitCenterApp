import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  TouchableOpacity, 
  ScrollView,
  StatusBar
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../constants/colors';

export default function PrivacyScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* --- HEADER --- */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Gizlilik Politikası</Text>
      </View>

      {/* --- İÇERİK --- */}
      <ScrollView contentContainerStyle={styles.content}>
        
        <Text style={styles.paragraph}>
          FitCenter olarak gizliliğinize büyük önem veriyoruz. Bu gizlilik politikası, uygulamamızı kullandığınızda kişisel verilerinizin nasıl toplandığını, kullanıldığını ve korunduğunu açıklar.
        </Text>

        <Text style={styles.paragraph}>
          Verilerinizi sadece size daha iyi bir hizmet sunmak, antrenman ve beslenme programlarınızı kişiselleştirmek ve uygulama deneyiminizi geliştirmek amacıyla kullanıyoruz. Kişisel bilgilerinizi izniniz olmadan asla üçüncü taraflarla paylaşmıyoruz.
        </Text>

        <Text style={styles.paragraph}>
          Verileriniz güvenli sunucularda saklanmakta ve endüstri standardı güvenlik önlemleriyle korunmaktadır. Uygulama içindeki ayarlar menüsünden veri tercihlerinizi istediğiniz zaman kontrol edebilir ve güncelleyebilirsiniz.
        </Text>

        <Text style={styles.paragraph}>
          Bu politika zaman zaman güncellenebilir; önemli değişiklikler olması durumunda sizi bilgilendireceğiz. Gizlilik politikamızla ilgili herhangi bir sorunuz veya endişeniz olursa, lütfen destek ekibimizle iletişime geçmekten çekinmeyin.
        </Text>
        
        <Text style={styles.paragraph}>
          Güveniniz bizim için değerlidir. Sağlıklı ve güvenli günler dileriz.
        </Text>

        <View style={{ height: 40 }} />

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    paddingTop: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#232836',
  },
  backBtn: {
    padding: 5,
    marginRight: 10,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  content: {
    padding: 20,
  },
  paragraph: {
    color: '#CCC',
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 16,
  },
});