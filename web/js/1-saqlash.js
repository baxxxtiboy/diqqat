// Saqlash va umumiy yordamchilar.
// Ma'lumotlar telefonning o'zida (localStorage) saqlanadi, hech qayerga yuborilmaydi.

var DIQQAT = {
  // Android ilovada window.DiqqatAndroid bo'ladi, brauzerda bo'lmaydi
  android: window.DiqqatAndroid || null,
  // GitHub'dagi eng oxirgi APK
  apkManzil: "https://github.com/baxxxtiboy/diqqat/releases/latest/download/diqqat.apk",
};

function oqi(kalit, standart) {
  try {
    var qiymat = localStorage.getItem("diqqat." + kalit);
    return qiymat ? JSON.parse(qiymat) : standart;
  } catch (e) {
    return standart;
  }
}

function yoz(kalit, qiymat) {
  localStorage.setItem("diqqat." + kalit, JSON.stringify(qiymat));
}

// Sana -> "2026-11-26" (telefonning mahalliy vaqti bo'yicha)
function sanaKalit(sana) {
  var y = sana.getFullYear();
  var m = String(sana.getMonth() + 1).padStart(2, "0");
  var k = String(sana.getDate()).padStart(2, "0");
  return y + "-" + m + "-" + k;
}

var OYLAR = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
var HAFTA = ["yakshanba", "dushanba", "seshanba", "chorshanba", "payshanba", "juma", "shanba"];

function chiroyliSana(sana) {
  return sana.getDate() + "-" + OYLAR[sana.getMonth()] + ", " + HAFTA[sana.getDay()];
}

function yangiId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// Matnni HTML ga xavfsiz qo'yish
function toza(matn) {
  var d = document.createElement("div");
  d.textContent = matn;
  return d.innerHTML;
}

function $(id) {
  return document.getElementById(id);
}
