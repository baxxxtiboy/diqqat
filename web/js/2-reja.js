// Kunlik reja: vazifalar ro'yxati, tahrirlash, toq/juft kun shablonlari, ketma-ket kunlar (olov).
// Tuzilma: diqqat.reja = { "2026-11-26": [ {id, vaqt:"08:00", oxiri:"13:00", nom, tur, bajarildi, budilnik?} ] }
//          diqqat.toldirildi = ["2026-11-26", ...]  — shablon avtomatik qo'yilgan kunlar

var REJA = {
  kun: new Date(),
  tahrirId: null, // tahrirlanayotgan vazifa (null = yangi qo'shish)
  turBelgi: { turish: "⏰", dars: "📚", uy: "✏️", ibodat: "🕌", sport: "⚽", dam: "😌", boshqa: "📌" },
};

var TURISH = { vaqt: "06:00", nom: "Turish: 10 otjimaniya, 10 o'tirib-turish, 1 daq planka", tur: "turish", budilnik: true };

// Toq kunlar: dushanba, chorshanba, juma
var TOQ_KUN = [
  TURISH,
  { vaqt: "08:00", oxiri: "13:00", nom: "Maktab", tur: "dars" },
  { vaqt: "13:00", oxiri: "14:00", nom: "Dam olish, sayr", tur: "dam" },
  { vaqt: "15:20", oxiri: "17:10", nom: "IT", tur: "dars" },
  { vaqt: "19:10", nom: "Uyga kelish", tur: "boshqa" },
  { vaqt: "19:10", oxiri: "19:40", nom: "Nomozlar", tur: "ibodat" },
  { vaqt: "19:40", oxiri: "20:20", nom: "Tushlik (40 daqiqa)", tur: "dam" },
  { vaqt: "20:30", oxiri: "21:40", nom: "Uy vazifalari", tur: "uy" },
];

// Juft kunlar: seshanba, payshanba, shanba
var JUFT_KUN = [
  TURISH,
  { vaqt: "08:00", oxiri: "13:00", nom: "Maktab", tur: "dars" },
  { vaqt: "13:00", oxiri: "15:20", nom: "Dam olish", tur: "dam" },
  { vaqt: "16:20", oxiri: "17:00", nom: "Kush va uy ishi", tur: "uy" },
];

// Hafta kuni -> "toq" / "juft" / null (yakshanba)
function kunTuri(sana) {
  var d = sana.getDay();
  if (d === 1 || d === 3 || d === 5) return "toq";
  if (d === 2 || d === 4 || d === 6) return "juft";
  return null;
}

// Foydalanuvchi o'zi saqlagan shablon bo'lsa — o'sha, aks holda koddagi standart.
// diqqat.shablonlar = { toq: [ {vaqt, oxiri?, nom, tur, budilnik?} ], juft: [...] }
function joriyShablon(tur) {
  var saqlangan = oqi("shablonlar", {});
  if (saqlangan[tur] && saqlangan[tur].length) return saqlangan[tur];
  return tur === "toq" ? TOQ_KUN : tur === "juft" ? JUFT_KUN : null;
}

function kunShabloni(sana) {
  return joriyShablon(kunTuri(sana));
}

// Tanlangan kun rejasini shu turdagi (toq/juft) kunlar uchun doimiy shablon qilish.
// Kelgusi shu turdagi kunlarda hali hech narsa belgilanmagan bo'lsa, ular ham yangilanadi.
function shablonQilibSaqla(sana) {
  var tur = kunTuri(sana);
  var royxat = saralash(kunVazifalari(sanaKalit(sana)));
  if (!tur || !royxat.length) return 0;
  var shablon = royxat.map(function (v) {
    var s = { vaqt: v.vaqt, nom: v.nom, tur: v.tur };
    if (v.oxiri) s.oxiri = v.oxiri;
    if (v.budilnik || v.tur === "turish") s.budilnik = true;
    return s;
  });
  var hammasi = oqi("shablonlar", {});
  hammasi[tur] = shablon;
  yoz("shablonlar", hammasi);

  var bugun = sanaKalit(new Date());
  var tanlangan = sanaKalit(sana);
  var reja = rejaHammasi();
  var yangilandi = 0;
  Object.keys(reja).forEach(function (kalit) {
    var q = kalit.split("-");
    var kun = new Date(Number(q[0]), Number(q[1]) - 1, Number(q[2]));
    var tegilmagan = reja[kalit].every(function (v) { return !v.bajarildi; });
    if (kalit > bugun && kalit !== tanlangan && kunTuri(kun) === tur && tegilmagan) {
      reja[kalit] = shablondanRoyxat(shablon);
      yangilandi++;
    }
  });
  yoz("reja", reja);
  return yangilandi;
}

function rejaHammasi() {
  return oqi("reja", {});
}

function kunVazifalari(kalit) {
  return rejaHammasi()[kalit] || [];
}

function kunniSaqla(kalit, royxat) {
  var hammasi = rejaHammasi();
  if (royxat.length) hammasi[kalit] = royxat;
  else delete hammasi[kalit];
  yoz("reja", hammasi);
}

function saralash(royxat) {
  return royxat.slice().sort(function (a, b) {
    return a.vaqt.localeCompare(b.vaqt);
  });
}

function shablondanRoyxat(shablon) {
  return shablon.map(function (s) {
    var v = { id: yangiId(), vaqt: s.vaqt, nom: s.nom, tur: s.tur, bajarildi: false };
    if (s.oxiri) v.oxiri = s.oxiri;
    if (s.budilnik) v.budilnik = true;
    return v;
  });
}

// Bugun yoki kelajakdagi bo'sh kunga bir marta shablon qo'yiladi.
// Keyin hammasini o'chirsangiz, qayta qo'yilmaydi.
function avtoToldir(sana) {
  var kalit = sanaKalit(sana);
  if (kalit < sanaKalit(new Date())) return;
  var toldirildi = oqi("toldirildi", []);
  if (toldirildi.indexOf(kalit) !== -1) return;
  toldirildi.push(kalit);
  yoz("toldirildi", toldirildi.slice(-90));
  var shablon = kunShabloni(sana);
  if (shablon && !kunVazifalari(kalit).length) kunniSaqla(kalit, shablondanRoyxat(shablon));
}

// Ketma-ket nechta kun rejaning hammasi bajarilgan (bugun hali tugamagan bo'lsa, kechadan sanaladi)
function olovHisobla() {
  var hammasi = rejaHammasi();
  var kun = new Date();
  var son = 0;
  var bugun = hammasi[sanaKalit(kun)] || [];
  if (bugun.length && bugun.every(function (v) { return v.bajarildi; })) son = 1;
  for (var i = 0; i < 365; i++) {
    kun.setDate(kun.getDate() - 1);
    var r = hammasi[sanaKalit(kun)] || [];
    if (r.length && r.every(function (v) { return v.bajarildi; })) son++;
    else break;
  }
  return son;
}

function vaqtMatn(v) {
  return toza(v.vaqt) + (v.oxiri ? '<small>' + toza(v.oxiri) + "</small>" : "");
}

function rejaChiz() {
  avtoToldir(REJA.kun);
  var kalit = sanaKalit(REJA.kun);
  var royxat = saralash(kunVazifalari(kalit));
  var bugunKalit = sanaKalit(new Date());
  var tur = kunTuri(REJA.kun);

  $("tanlanganKun").textContent = (kalit === bugunKalit ? "Bugun, " : "") + chiroyliSana(REJA.kun) +
    (tur ? " · " + tur + " kun" : "");
  $("shablonQil").hidden = !tur || !royxat.length;
  $("shablonQil").textContent = "📌 Shu reja har " + tur + " kunda qo'yilsin";

  var ul = $("vazifalar");
  if (!royxat.length) {
    ul.innerHTML = '<li class="bosh">Hali reja yo\'q. Pastdan qo\'shing yoki shablonni bosing.</li>';
  } else {
    ul.innerHTML = royxat.map(function (v) {
      return '<li class="vazifa' + (v.bajarildi ? " tayyor" : "") + (v.id === REJA.tahrirId ? " tahrirda" : "") + '" data-id="' + v.id + '">' +
        '<button class="belgi" data-amal="belgila" aria-label="Bajarildi">' + (v.bajarildi ? "✓" : "") + "</button>" +
        '<span class="vaqt">' + vaqtMatn(v) + "</span>" +
        '<span class="nom" data-amal="tahrir">' + (REJA.turBelgi[v.tur] || "") + " " + toza(v.nom) + "</span>" +
        '<button class="ochir" data-amal="tahrir" aria-label="O\'zgartirish">✎</button>' +
        '<button class="ochir" data-amal="ochir" aria-label="O\'chirish">✕</button>' +
        "</li>";
    }).join("");
  }

  var tayyor = royxat.filter(function (v) { return v.bajarildi; }).length;
  var foiz = royxat.length ? Math.round((tayyor / royxat.length) * 100) : 0;
  $("halqa").style.setProperty("--f", foiz);
  $("foiz").textContent = foiz + "%";
  $("bajarildiMatn").textContent = tayyor + " / " + royxat.length + " bajarildi";
  $("maslahat").textContent =
    !royxat.length ? "Bugungi rejangni yoz." :
    foiz === 100 ? "Zo'r! Bugun hammasini bajarding 🎉" :
    foiz >= 50 ? "Yarmidan o'tding, davom et!" :
    "Birinchi vazifadan boshla. Telefon kutib turadi.";

  $("olov").textContent = "🔥 " + olovHisobla();
}

// Formani yangi qo'shish yoki tahrirlash holatiga o'tkazish
function formaHolati(v) {
  REJA.tahrirId = v ? v.id : null;
  $("vSarlavha").textContent = v ? "✎ Vazifani o'zgartirish" : "Yangi vazifa";
  $("vSaqla").textContent = v ? "Saqlash" : "Qo'shish";
  $("vBekor").hidden = !v;
  $("vNom").value = v ? v.nom : "";
  $("vOxiri").value = v && v.oxiri ? v.oxiri : "";
  $("vTur").value = v ? v.tur : "dars";
  if (v) {
    $("vVaqt").value = v.vaqt;
    $("vazifaForm").scrollIntoView({ behavior: "smooth", block: "center" });
    $("vNom").focus();
  }
}

function rejaBoshla() {
  $("vazifaForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var kalit = sanaKalit(REJA.kun);
    var royxat = kunVazifalari(kalit);
    var maydon = {
      vaqt: $("vVaqt").value,
      oxiri: $("vOxiri").value || undefined,
      nom: $("vNom").value.trim(),
      tur: $("vTur").value,
    };
    if (REJA.tahrirId) {
      royxat.forEach(function (v) {
        if (v.id !== REJA.tahrirId) return;
        v.vaqt = maydon.vaqt;
        v.nom = maydon.nom;
        v.tur = maydon.tur;
        if (maydon.oxiri) v.oxiri = maydon.oxiri;
        else delete v.oxiri;
      });
    } else {
      var yangi = { id: yangiId(), vaqt: maydon.vaqt, nom: maydon.nom, tur: maydon.tur, bajarildi: false };
      if (maydon.oxiri) yangi.oxiri = maydon.oxiri;
      royxat.push(yangi);
    }
    kunniSaqla(kalit, royxat);
    formaHolati(null);
    rejaChiz();
  });

  $("vBekor").addEventListener("click", function () {
    formaHolati(null);
    rejaChiz();
  });

  $("vazifalar").addEventListener("click", function (e) {
    var t = e.target.closest("[data-amal]");
    if (!t) return;
    var id = t.closest("li").dataset.id;
    var kalit = sanaKalit(REJA.kun);
    var royxat = kunVazifalari(kalit);
    var amal = t.dataset.amal;
    if (amal === "tahrir") {
      formaHolati(royxat.filter(function (v) { return v.id === id; })[0]);
      rejaChiz();
      return;
    }
    if (amal === "ochir") {
      if (!confirm("Bu vazifani o'chiraymi?")) return;
      royxat = royxat.filter(function (v) { return v.id !== id; });
      if (REJA.tahrirId === id) formaHolati(null);
    } else {
      royxat.forEach(function (v) { if (v.id === id) v.bajarildi = !v.bajarildi; });
    }
    kunniSaqla(kalit, royxat);
    rejaChiz();
  });

  // Shablon tugmalari: tanlangan kun rejasini almashtiradi
  function shablonQoy(shablon, nomi) {
    var kalit = sanaKalit(REJA.kun);
    if (kunVazifalari(kalit).length && !confirm("Bu kundagi reja " + nomi + " rejasiga almashtirilsinmi?")) return;
    kunniSaqla(kalit, shablondanRoyxat(shablon));
    formaHolati(null);
    rejaChiz();
  }
  $("shablonToq").addEventListener("click", function () { shablonQoy(joriyShablon("toq"), "toq kun"); });
  $("shablonJuft").addEventListener("click", function () { shablonQoy(joriyShablon("juft"), "juft kun"); });

  $("shablonQil").addEventListener("click", function () {
    var tur = kunTuri(REJA.kun);
    if (!confirm("Shu kungi reja endi har " + tur + " kunda avtomatik qo'yiladi. Saqlaymi?")) return;
    var son = shablonQilibSaqla(REJA.kun);
    alert("Saqlandi ✅ " + tur.charAt(0).toUpperCase() + tur.slice(1) + " kunlar uchun yangi reja." +
      (son ? "\nKelgusi " + son + " ta kunning rejasi ham yangilandi." : ""));
    rejaChiz();
  });

  $("oldingiKun").addEventListener("click", function () {
    REJA.kun.setDate(REJA.kun.getDate() - 1);
    formaHolati(null);
    rejaChiz();
  });
  $("keyingiKun").addEventListener("click", function () {
    REJA.kun.setDate(REJA.kun.getDate() + 1);
    formaHolati(null);
    rejaChiz();
  });

  // Keyingi to'liq soatni taklif qilamiz
  var keyingi = new Date();
  keyingi.setHours(keyingi.getHours() + 1, 0, 0, 0);
  $("vVaqt").value = String(keyingi.getHours()).padStart(2, "0") + ":00";

  rejaChiz();
}

// Budilnik mashqlari tugaganda bugungi "Turish" vazifasini belgilaydi
function turishniBelgila() {
  var kalit = sanaKalit(new Date());
  var royxat = kunVazifalari(kalit);
  royxat.forEach(function (v) { if (v.budilnik || v.tur === "turish") v.bajarildi = true; });
  kunniSaqla(kalit, royxat);
}
