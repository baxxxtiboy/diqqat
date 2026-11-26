// Zaxira: hamma ma'lumotni bitta matn kodga aylantirish va qayta tiklash.
// Sayt va ilova xotirasi alohida — rejalarni saytdan ilovaga shu orqali o'tkaziladi.
// Kod: "DIQQAT1:" + base64( JSON {v:1, reja, baholar, shablonlar, toldirildi} )

var ZAXIRA_BOSH = "DIQQAT1:";

function zaxiraKod() {
  var malumot = {
    v: 1,
    reja: oqi("reja", {}),
    baholar: oqi("baholar", []),
    shablonlar: oqi("shablonlar", {}),
    toldirildi: oqi("toldirildi", []),
  };
  // UTF-8 (o', g', emoji) to'g'ri saqlanishi uchun
  var baytlar = new TextEncoder().encode(JSON.stringify(malumot));
  var ikkilik = "";
  baytlar.forEach(function (b) { ikkilik += String.fromCharCode(b); });
  return ZAXIRA_BOSH + btoa(ikkilik);
}

function zaxiraOch(kod) {
  kod = kod.trim().replace(/\s+/g, "");
  if (kod.indexOf(ZAXIRA_BOSH) !== 0) throw new Error("Bu Diqqat kodi emas");
  var ikkilik = atob(kod.slice(ZAXIRA_BOSH.length));
  var baytlar = new Uint8Array(ikkilik.length);
  for (var i = 0; i < ikkilik.length; i++) baytlar[i] = ikkilik.charCodeAt(i);
  var m = JSON.parse(new TextDecoder().decode(baytlar));
  if (!m || m.v !== 1) throw new Error("Kod versiyasi noma'lum");
  return m;
}

// Birlashtirish: koddagi kunlar shu yerdagisini almashtiradi, qolgan kunlar o'z holicha qoladi.
// Baholar id bo'yicha qo'shiladi (ikki marta tushmaydi).
function zaxiraTikla(m) {
  var reja = oqi("reja", {});
  var kunlar = Object.keys(m.reja || {});
  kunlar.forEach(function (k) { reja[k] = m.reja[k]; });
  yoz("reja", reja);

  var baholar = oqi("baholar", []);
  var bor = {};
  baholar.forEach(function (b) { bor[b.id] = true; });
  var yangiBaho = (m.baholar || []).filter(function (b) { return !bor[b.id]; });
  yoz("baholar", baholar.concat(yangiBaho));

  var shablonlar = oqi("shablonlar", {});
  Object.keys(m.shablonlar || {}).forEach(function (t) { shablonlar[t] = m.shablonlar[t]; });
  yoz("shablonlar", shablonlar);

  var toldirildi = oqi("toldirildi", []);
  (m.toldirildi || []).concat(kunlar).forEach(function (k) {
    if (toldirildi.indexOf(k) === -1) toldirildi.push(k);
  });
  yoz("toldirildi", toldirildi.slice(-120));

  return { kunlar: kunlar.length, baholar: yangiBaho.length, shablonlar: Object.keys(m.shablonlar || {}).length };
}

function nusxala(matn, maydon) {
  maydon.value = matn;
  maydon.select();
  try {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(matn).then(function () { return true; }, function () {
        return document.execCommand("copy");
      });
    }
    return Promise.resolve(document.execCommand("copy"));
  } catch (e) {
    return Promise.resolve(false);
  }
}

function zaxiraBoshla() {
  $("zNusxa").addEventListener("click", function () {
    var kod = zaxiraKod();
    nusxala(kod, $("zMatn")).then(function (ok) {
      $("zHolat").textContent = ok
        ? "✅ Kod nusxalandi (" + Math.round(kod.length / 1024 * 10) / 10 + " KB). Endi Telegram'ga yuboring."
        : "Kod pastda — belgilab, qo'lda nusxalang.";
    });
  });

  $("zTiklash").addEventListener("click", function () {
    var m;
    try {
      m = zaxiraOch($("zMatn").value);
    } catch (e) {
      $("zHolat").textContent = "❌ Kod noto'g'ri: " + e.message;
      return;
    }
    if (!confirm("Koddagi rejalar shu yerga yoziladi (bir xil kunlar almashtiriladi). Davom etaymi?")) return;
    var natija = zaxiraTikla(m);
    $("zHolat").textContent = "✅ Tiklandi: " + natija.kunlar + " kun rejasi, " + natija.baholar + " ta yangi baho, " +
      natija.shablonlar + " ta shablon.";
    $("zMatn").value = "";
    rejaChiz();
    baholarChiz();
  });
}
