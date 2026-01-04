const functions = require("firebase-functions");
const admin = require("firebase-admin");
const Iyzipay = require("iyzipay");

admin.initializeApp();

// Iyzico Ayarları (SANDBOX KODLARI)
const iyzipay = new Iyzipay({
  apiKey: "", // Iyzico panelinden al
  secretKey: "", // Iyzico panelinden al
  uri: "https://sandbox-api.iyzipay.com"
});

// ÖDEME FONKSİYONU
exports.payWithIyzico = functions.https.onCall(async (data, context) => {
  // Kullanıcı giriş yapmış mı kontrol et
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Giriş yapmalısınız.');
  }

  const userId = context.auth.uid;
  const { cardHolderName, cardNumber, expireMonth, expireYear, cvc, price, planName } = data;

  // Iyzico İstek Objesi
  const request = {
    locale: Iyzipay.LOCALE.TR,
    conversationId: userId,
    price: price.toString(),
    paidPrice: price.toString(),
    currency: Iyzipay.CURRENCY.TRY,
    installment: '1',
    basketId: 'B67832',
    paymentChannel: Iyzipay.PAYMENT_CHANNEL.MOBILE,
    paymentGroup: Iyzipay.PAYMENT_GROUP.PRODUCT,
    paymentCard: {
      cardHolderName: cardHolderName,
      cardNumber: cardNumber.replace(/\s/g, ''), // Boşlukları temizle
      expireMonth: expireMonth,
      expireYear: "20" + expireYear, // 24 -> 2024
      cvc: cvc,
      registerCard: '0'
    },
    buyer: {
      id: userId,
      name: 'John', // Gerçek projede veritabanından çekilmeli
      surname: 'Doe',
      gsmNumber: '+905350000000',
      email: 'email@email.com',
      identityNumber: '74300864791',
      lastLoginDate: '2015-10-05 12:43:35',
      registrationDate: '2013-04-21 15:12:09',
      registrationAddress: 'Nidakule Göztepe, Merdivenköy Mah. Bora Sok. No:1',
      ip: '85.34.78.112',
      city: 'Istanbul',
      country: 'Turkey',
      zipCode: '34732'
    },
    shippingAddress: {
      contactName: 'Jane Doe',
      city: 'Istanbul',
      country: 'Turkey',
      address: 'Nidakule Göztepe, Merdivenköy Mah. Bora Sok. No:1',
      zipCode: '34742'
    },
    billingAddress: {
      contactName: 'Jane Doe',
      city: 'Istanbul',
      country: 'Turkey',
      address: 'Nidakule Göztepe, Merdivenköy Mah. Bora Sok. No:1',
      zipCode: '34742'
    },
    basketItems: [
      {
        id: 'BI101',
        name: planName,
        category1: 'Membership',
        itemType: Iyzipay.BASKET_ITEM_TYPE.VIRTUAL,
        price: price.toString()
      }
    ]
  };

  // Promise yapısı ile Iyzico'yu çağırıyoruz
  return new Promise((resolve, reject) => {
    iyzipay.payment.create(request, async (err, result) => {
      if (err) {
        reject(new functions.https.HttpsError('internal', err.message));
      } else {
        if (result.status === 'success') {
          
          // 🔥 ÖDEME BAŞARILI! VERİTABANINI GÜNCELLE 🔥
          
          // 1 ay sonrasını hesapla (Pakete göre değişir, şimdilik 30 gün ekliyoruz)
          const now = new Date();
          const endDate = new Date();
          endDate.setDate(now.getDate() + 30);

          await admin.firestore().collection('users').doc(userId).update({
            membershipType: planName, // "VIP Üyelik" vs.
            membershipStart: admin.firestore.Timestamp.fromDate(now),
            membershipEnd: admin.firestore.Timestamp.fromDate(endDate),
            status: 'active'
          });

          resolve({ success: true, message: 'Ödeme Başarılı!' });
        } else {
          // Ödeme başarısız (Yetersiz bakiye vs.)
          resolve({ success: false, errorMessage: result.errorMessage });
        }
      }
    });
  });
});