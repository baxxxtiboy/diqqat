# Diqqat — kunlik reja va telefon bloklovchi

Telefonda kam, darsda ko'p vaqt o'tkazish uchun.

- **Reja** — kunlik vazifalar (boshlanish–tugash vaqti), o'zgartirish, bajarilgan foiz, 🔥 ketma-ket kunlar.
  Toq kunlar (Du/Chor/Ju) va juft kunlar (Se/Pay/Sh) rejasi har kuni avtomatik qo'yiladi (`js/2-reja.js`: TOQ_KUN, JUFT_KUN).
- **Turish (budilnik)** — standart 06:00, Du–Sh. 10 otjimaniya, 10 o'tirib-turish va 1 daqiqa planka qilinmaguncha o'chmaydi.
- **📌 Shablon** — o'zgartirilgan kun rejasini "Shu reja har toq/juft kunda qo'yilsin" bilan doimiy qilish.
- **💾 Zaxira** — hamma ma'lumot bitta kodga (`DIQQAT1:...`); saytdan ilovaga shu bilan ko'chiriladi (`js/7-zaxira.js`).
- **Baholar** — har fan bo'yicha baholar va o'rtacha (eng zaif fan tepada).
- **Blok** (faqat Android) — Telegramdan boshqa ilovalarda belgilangan vaqtdan (standart 1 soat)
  ko'p o'tirilsa, ular **3 soatga yopiladi**. "Hozir 3 soat dars qilaman" tugmasi blokni darhol yoqadi.
  Doim ochiq: Telegram, qo'ng'iroqlar, sozlamalar, bosh ekran.

## Tuzilishi

```
web/                 interfeys (sayt ham, ilova ham shuni ko'rsatadi)
  js/1-saqlash.js    localStorage, sana yordamchilari
  js/2-reja.js       kunlik reja
  js/3-baholar.js    baholar
  js/4-blok.js       blok bo'limi (Android ko'prigi bilan)
  js/5-asosiy.js     ishga tushirish
  js/6-budilnik.js   budilnik sozlamasi va mashqlar ekrani
app/src/main/java/uz/diqqat/
  Kuzatuvchi.kt      qaysi ilova ochiqligini kuzatadi, kerak bo'lsa yopadi
  Sozlama.kt         limit, hisob, blok vaqti
  Kopriq.kt          JS <-> Android ko'prigi
  AsosiyActivity.kt  asosiy oyna (WebView)
  BlokActivity.kt    blok ekrani
  Budilnik.kt        budilnik vaqti, ovoz, titrash
  BudilnikActivity.kt  qulf ustida chiqadigan mashqlar ekrani
  Yuklanish.kt       telefon qayta yoqilganda budilnikni tiklaydi
```

## Qanday yig'iladi

`main` ga push qilinsa GitHub Actions APK yig'adi va **Releases** ga qo'yadi:
https://github.com/baxxxtiboy/diqqat/releases/latest/download/diqqat.apk

Sayt (Render, `render.yaml`) `web/` papkasini ko'rsatadi va APK havolasini beradi.

## O'rnatish

1. APK ni yuklab oching, "Noma'lum manbalar"ga ruxsat bering.
2. Ilova → **Blok** → **Yoqish** → "Diqqat bloklovchi"ni yoqing.
3. Android 13+ "Cheklangan sozlama" desa: Sozlamalar → Ilovalar → Diqqat → ⋮ →
   "Cheklangan sozlamalarga ruxsat berish", keyin 2-qadamni qaytaring.

Ma'lumotlar faqat telefonda saqlanadi, hech qayerga yuborilmaydi.
