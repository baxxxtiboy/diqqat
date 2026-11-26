// Budilnik: sozlamalar ("Turish" bo'limi) va jiringlaganda chiqadigan mashqlar ekrani (#budilnik).
// Android ko'prigi:
//   DiqqatAndroid.budilnik() -> {"yoqilgan":true,"vaqt":"06:00","kunlar":[1,2,3,4,5,6],"keyingi":1764122400000,"aniqRuxsat":true}
//   DiqqatAndroid.budilnikQoy(yoqilgan, "06:00", "1,2,3,4,5,6")   kunlar: 0=yakshanba ... 6=shanba
//   DiqqatAndroid.budilnikSinov(), budilnikOvoz(bool), budilnikTugat(), aniqRuxsatSozlama()

var MASHQ = { otj: 0, otir: 0, planka: false, plankaTugashi: 0, oxirgiBosish: 0, oxirgiHarakat: Date.now(), jim: false };
var KERAK = 10;
var PLANKA_SON = 60;

function budilnikHolat() {
  try {
    return JSON.parse(DIQQAT.android.budilnik());
  } catch (e) {
    return { yoqilgan: false, vaqt: "06:00", kunlar: [1, 2, 3, 4, 5, 6], keyingi: 0, aniqRuxsat: true };
  }
}

function keyingiMatn(ms) {
  if (!ms) return "Budilnik o'chiq";
  var d = new Date(ms);
  var bugun = sanaKalit(new Date());
  var ertaga = new Date(); ertaga.setDate(ertaga.getDate() + 1);
  var kun = sanaKalit(d) === bugun ? "bugun" : sanaKalit(d) === sanaKalit(ertaga) ? "ertaga" : chiroyliSana(d);
  return "Keyingi budilnik: " + kun + " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
}

function budilnikChiz() {
  if (!DIQQAT.android) return;
  var h = budilnikHolat();
  $("bYoq").checked = h.yoqilgan;
  $("bVaqt").value = h.vaqt;
  $("bKunlar").querySelectorAll("button").forEach(function (b) {
    b.classList.toggle("tanlangan", h.kunlar.indexOf(Number(b.dataset.k)) !== -1);
  });
  $("budilnikHolat").className = "karta" + (h.aniqRuxsat ? "" : " ogohlantirish");
  $("budilnikHolat").innerHTML = "<strong>⏰ " + keyingiMatn(h.yoqilgan ? h.keyingi : 0) + "</strong>" +
    (h.aniqRuxsat ? "" :
      '<p class="xira">Budilnik aniq vaqtda chalishi uchun ruxsat kerak.</p><button class="tugma asosiy" id="aniqRuxsat">Ruxsat berish</button>');
}

// ---------- Mashqlar ekrani ----------

function mashqChiz() {
  $("mOtjSon").textContent = MASHQ.otj + " / " + KERAK;
  $("mOtirSon").textContent = MASHQ.otir + " / " + KERAK;
  $("mOtj").classList.toggle("tayyor", MASHQ.otj >= KERAK);
  $("mOtir").classList.toggle("qulf", MASHQ.otj < KERAK);
  $("mOtir").classList.toggle("tayyor", MASHQ.otir >= KERAK);
  $("mPlanka").classList.toggle("qulf", MASHQ.otir < KERAK);
  $("mPlanka").classList.toggle("tayyor", MASHQ.planka);

  var plankaQoldi = MASHQ.plankaTugashi ? Math.max(0, Math.ceil((MASHQ.plankaTugashi - Date.now()) / 1000)) : PLANKA_SON;
  $("mPlankaSon").textContent = MASHQ.planka ? "Bajarildi ✓" : plankaQoldi + " soniya";
  $("plankaBoshla").disabled = MASHQ.otir < KERAK || MASHQ.planka || !!MASHQ.plankaTugashi;
  $("budilnikTamom").hidden = !MASHQ.planka;

  var d = new Date();
  $("bSoat").textContent = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
}

function ovoz(yoq) {
  if (MASHQ.jim === !yoq) return;
  MASHQ.jim = !yoq;
  if (DIQQAT.android) DIQQAT.android.budilnikOvoz(yoq);
}

function mashqTik() {
  if ($("budilnikEkran").hidden) return;
  if (MASHQ.plankaTugashi && Date.now() >= MASHQ.plankaTugashi) {
    MASHQ.planka = true;
    MASHQ.plankaTugashi = 0;
    $("mIzoh").textContent = "Barakalla! 💪 Endi kunni boshla.";
  }
  if (MASHQ.plankaTugashi) MASHQ.oxirgiHarakat = Date.now();
  // 90 soniya hech narsa qilinmasa — qayta jiringlaydi (yana uxlab qolmaslik uchun)
  if (!MASHQ.planka && Date.now() - MASHQ.oxirgiHarakat > 90000) ovoz(true);
  mashqChiz();
}

function budilnikEkranBoshla() {
  MASHQ = { otj: 0, otir: 0, planka: false, plankaTugashi: 0, oxirgiBosish: 0, oxirgiHarakat: Date.now(), jim: false };
  $("mIzoh").textContent = "Har bir takrorda \"+1\" ni bos.";
  mashqChiz();
}

function budilnikBoshla() {
  if (!DIQQAT.android) {
    $("budilnikIlovada").hidden = true;
    $("budilnikSaytda").hidden = false;
    return;
  }
  $("budilnikIlovada").hidden = false;
  $("budilnikSaytda").hidden = true;

  $("bKunlar").addEventListener("click", function (e) {
    var t = e.target.closest("button[data-k]");
    if (t) t.classList.toggle("tanlangan");
  });

  $("bSaqla").addEventListener("click", function () {
    var kunlar = Array.prototype.map.call($("bKunlar").querySelectorAll("button.tanlangan"), function (b) { return b.dataset.k; });
    DIQQAT.android.budilnikQoy($("bYoq").checked, $("bVaqt").value || "06:00", kunlar.join(","));
    budilnikChiz();
    alert(keyingiMatn(budilnikHolat().keyingi));
  });

  $("bSinov").addEventListener("click", function () {
    DIQQAT.android.budilnikSinov();
    alert("10 soniyadan keyin budilnik chaladi. Telefonni qulflab ko'rsang ham bo'ladi.");
  });

  $("budilnikHolat").addEventListener("click", function (e) {
    if (e.target.id === "aniqRuxsat") DIQQAT.android.aniqRuxsatSozlama();
  });

  // Mashqlar: takrorlar orasida kamida 1 soniya (shunchaki tez bosib o'tib ketmaslik uchun)
  $("budilnikEkran").addEventListener("click", function (e) {
    var t = e.target.closest("button[data-mashq]");
    if (!t || t.closest(".qulf")) return;
    var nom = t.dataset.mashq;
    if (MASHQ[nom] >= KERAK) return;
    var hozir = Date.now();
    if (hozir - MASHQ.oxirgiBosish < 1000) {
      $("mIzoh").textContent = "Sekinroq! Har bir takrorni to'liq bajar.";
      return;
    }
    MASHQ.oxirgiBosish = hozir;
    MASHQ.oxirgiHarakat = hozir;
    ovoz(false);
    MASHQ[nom]++;
    $("mIzoh").textContent = MASHQ.otir >= KERAK ? "Endi planka: tayyor bo'lgach \"Boshlash\" ni bos." :
      MASHQ.otj >= KERAK ? "Otjimaniya tamom! Endi o'tirib-turish." : "Zo'r, davom et!";
    mashqChiz();
  });

  $("plankaBoshla").addEventListener("click", function () {
    ovoz(false);
    MASHQ.plankaTugashi = Date.now() + PLANKA_SON * 1000;
    $("mIzoh").textContent = "Planka! Ekran o'chmasin, ilovadan chiqma.";
    mashqChiz();
  });

  // Planka paytida ilovadan chiqilsa — planka qaytadan
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && MASHQ.plankaTugashi) {
      MASHQ.plankaTugashi = 0;
      $("mIzoh").textContent = "Ilovadan chiqding — planka qaytadan.";
    }
  });

  $("budilnikTamom").addEventListener("click", function () {
    turishniBelgila();
    DIQQAT.android.budilnikTugat();
  });

  budilnikChiz();
  setInterval(mashqTik, 500);
}
