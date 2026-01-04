import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  TouchableOpacity, 
  StatusBar,
  Alert,
  Vibration,
  Linking // Linkleri açmak için gerekli
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

// Renklerin (Eğer colors.js dosyan varsa oradan çekebilirsin)
const colors = {
  background: '#090C16',
  success: '#10B981', // Yeşil
  textSecondary: '#9CA3AF',
  white: '#FFFFFF'
};

export default function QRScannerScreen({ navigation }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(true);
  const [torchEnabled, setTorchEnabled] = useState(false);

  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, [permission]);

  // --- AKILLI BARKOD YÖNETİCİSİ ---
  const handleBarCodeScanned = ({ type, data }) => {
    if (scanned) return;

    setScanned(true);
    setIsCameraActive(false);
    Vibration.vibrate();

    // 1. SENARYO: EĞER BİR LİNK İSE (Youtube vs.) -> VİDEOYU AÇ
    if (data.startsWith('http') || data.startsWith('www')) {
      Alert.alert(
        "Video Bulundu",
        "Egzersiz videosunu izlemek ister misiniz?",
        [
          { text: "İptal", onPress: () => { setScanned(false); setIsCameraActive(true); }, style: "cancel" },
          { text: "İzle", onPress: () => {
              Linking.openURL(data); // Tarayıcıda veya Youtube'da açar
              // Geri dönünce kamera tekrar aktif olsun diye kısa bir gecikme
              setTimeout(() => { setScanned(false); setIsCameraActive(true); }, 1000);
            } 
          }
        ]
      );
      return;
    }

    // 2. SENARYO: EĞER SADECE SAYI İSE (Market Barkodu) -> BESİN ANALİZİ (FitBot)
    // EAN barkodları genellikle sadece rakamlardan oluşur.
    const isNumeric = /^\d+$/.test(data);
    
    if (isNumeric) {
      navigation.navigate('AI', { 
        initialQuestion: `Barkod numarası: ${data}. Bu gıda ürününü internetten bulup kalori değerlerini söyler misin? Diyete uygun mu yorumla.` 
      });
      // Not: AI ekranından geri dönünce kamera yeniden başlasın diye state'i burada resetlemiyoruz,
      // navigation.addListener('focus') ile yapılabilir ama şimdilik manuel butona bırakalım.
      return;
    }

    // 3. SENARYO: EĞER BİR METİN İSE (Örn: "Chest Press") -> ALET KULLANIMI (FitBot)
    // QR kodun içine makinenin adını yazmış olabilirsin.
    navigation.navigate('AI', { 
      initialQuestion: `Spor salonunda şu aleti gördüm: "${data}". Bu alet hangi kasları çalıştırır ve nasıl kullanılır? Püf noktalarını anlat.` 
    });

  };

  const toggleFlash = () => {
    setTorchEnabled(prev => !prev);
  };

  if (!permission) return <View style={{ flex: 1, backgroundColor: colors.background }} />;
  if (!permission.granted) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: 'white', marginBottom: 20 }}>Kamera izni gerekiyor.</Text>
        <TouchableOpacity style={styles.scanButton} onPress={requestPermission}>
          <Text style={styles.scanButtonText}>İzin Ver</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Akıllı Tarayıcı</Text>
        <TouchableOpacity>
          <MaterialCommunityIcons name="dots-vertical" size={24} color="white" />
        </TouchableOpacity>
      </View>

      {/* KAMERA */}
      <View style={styles.cameraContainer}>
        {isCameraActive ? (
          <CameraView
            style={styles.camera}
            facing="back"
            enableTorch={torchEnabled}
            onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
            barcodeScannerSettings={{
              barcodeTypes: ["qr", "ean13", "ean8"], // Hem QR hem Market barkodlarını okur
            }}
          >
            <View style={styles.overlayLayer}>
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />
              
              <TouchableOpacity 
                style={[styles.flashButton, torchEnabled && styles.flashButtonActive]} 
                onPress={toggleFlash}
              >
                 <Ionicons 
                    name={torchEnabled ? "flash" : "flash-off"} 
                    size={24} 
                    color={torchEnabled ? "#FFD700" : "white"} 
                 />
              </TouchableOpacity>
            </View>
          </CameraView>
        ) : (
          <View style={styles.cameraPlaceholder}>
            <MaterialCommunityIcons name="check-circle" size={60} color={colors.success} />
            <Text style={{ color: 'white', marginTop: 16, fontSize: 16, fontWeight: 'bold' }}>Tarama Başarılı</Text>
            <Text style={{ color: '#888', marginTop: 8 }}>Yönlendiriliyorsunuz...</Text>
          </View>
        )}
      </View>

      {/* ALT BİLGİ */}
      <View style={styles.bottomSection}>
        <Text style={styles.guideTitle}>Ne Tarayabilirim?</Text>
        <View style={styles.infoRow}>
          <MaterialCommunityIcons name="dumbbell" size={20} color={colors.success} style={{marginRight:8}} />
          <Text style={styles.guideText}>Spor Aletleri (Kullanım Rehberi)</Text>
        </View>
        <View style={styles.infoRow}>
          <MaterialCommunityIcons name="barcode-scan" size={20} color="#00C2FF" style={{marginRight:8}} />
          <Text style={styles.guideText}>Market Ürünleri (Kalori Analizi)</Text>
        </View>

        {!isCameraActive && (
             <TouchableOpacity 
             style={styles.scanButton}
             onPress={() => {
                 setScanned(false);
                 setIsCameraActive(true);
             }}
           >
             <MaterialCommunityIcons name="qrcode-scan" size={24} color="white" style={{ marginRight: 8 }} />
             <Text style={styles.scanButtonText}>Tekrar Tara</Text>
           </TouchableOpacity>
        )}
      </View>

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
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    zIndex: 10,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  cameraContainer: {
    flex: 1,
    marginHorizontal: 20,
    marginTop: 10,
    marginBottom: 20,
    borderRadius: 24,
    overflow: 'hidden', 
    borderWidth: 1,
    borderColor: '#333',
    backgroundColor: 'black',
  },
  camera: {
    flex: 1,
  },
  cameraPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#111',
  },
  overlayLayer: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 20,
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderColor: colors.success, 
    borderWidth: 4,
    zIndex: 1
  },
  topLeft: { top: 30, left: 30, borderRightWidth: 0, borderBottomWidth: 0, borderTopLeftRadius: 12 },
  topRight: { top: 30, right: 30, borderLeftWidth: 0, borderBottomWidth: 0, borderTopRightRadius: 12 },
  bottomLeft: { bottom: 30, left: 30, borderRightWidth: 0, borderTopWidth: 0, borderBottomLeftRadius: 12 },
  bottomRight: { bottom: 30, right: 30, borderLeftWidth: 0, borderTopWidth: 0, borderBottomRightRadius: 12 },
  flashButton: {
    position: 'absolute',
    top: 20,
    right: 20,
    padding: 10,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 20,
    zIndex: 2,
  },
  flashButtonActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  bottomSection: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    alignItems: 'center',
    justifyContent: 'flex-end',
    minHeight: 150,
  },
  guideTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    width: '100%',
    justifyContent: 'center'
  },
  guideText: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  scanButton: {
    backgroundColor: colors.success,
    width: '100%',
    height: 56,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20
  },
  scanButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});