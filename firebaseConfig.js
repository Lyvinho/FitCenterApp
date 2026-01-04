import { initializeApp } from "firebase/app";
// 👇 Auth için gerekli kütüphaneler (GÜNCELLENDİ)
import { initializeAuth, getAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native'; // 👈 Web/Mobil ayrımı için

// Senin Proje Anahtarların
const firebaseConfig = {
  apiKey: "AIzaSyAnC3T5aiWSPloR3ulBJ-Vh3LVct5yLf1Y",
  authDomain: "gymcenter-ba3d6.firebaseapp.com",
  projectId: "gymcenter-ba3d6",
  storageBucket: "gymcenter-ba3d6.firebasestorage.app",
  messagingSenderId: "621284009242",
  appId: "1:621284009242:web:20216c758c627382d3b8a3",
  measurementId: "G-33TV28QQM9"
};

// Uygulamayı Başlat
const app = initializeApp(firebaseConfig);

// 🔥 PLATFORM KONTROLÜ (HAYAT KURTARAN KISIM) 🔥
let auth;

if (Platform.OS === 'web') {
  // Eğer tarayıcıda çalışıyorsa standart Auth kullan
  auth = getAuth(app);
} else {
  // Eğer telefonda (Android/iOS) çalışıyorsa Kalıcı Oturum kullan
  // Bu sayede "Giriş yapmalısınız" hatası ALMAYACAKSIN.
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(ReactNativeAsyncStorage)
  });
}

const db = getFirestore(app);
// Storage'ı export etmeyi unutmuşsun, ekledim lazım olur.
const storage = getStorage(app); 

// Servisleri Dışarı Aktar
export { auth, db, storage };