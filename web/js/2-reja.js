// Kunlik reja: vazifalar ro'yxati, bajarilgan foiz, ketma-ket kunlar (olov).
// Tuzilma: diqqat.reja = { "2026-11-26": [ {id, vaqt:"16:00", nom, tur, bajarildi} ] }

var REJA = {
  kun: new Date(),
  turBelgi: { dars: "📚", uy: "✏️", sport: "⚽", dam: "😌", boshqa: "📌" },
  shablon: [
    { vaqt: "08:00", nom: "Maktab darslari", tur: "dars" },
    { vaqt: "14:00", nom: "Tushlik va dam", tur: "dam" },
    { vaqt: "15:00", nom: "Uy vazifalari", tur: "uy" },
    { vaqt: "17:00", nom: "Sport yoki sayr", tur: "sport" },
    { vaqt: "18:00", nom: "Ertangi darslarni takrorlash", tur: "dars" },
    { vaqt: "21:00", nom: "Telefonsiz kitob o'qish", tur: "boshqa" },
    { vaqt: "22:00", nom: "Uxlash", tur: "dam" },
  ],
};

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

// Ketma-ket nechta kun rejaning hammasi bajarilgan (bugun hali tugamagan bo'lsa, kechadan sanaladi)
function olovHisobla() {
  var hammasi = rejaHammasi();
  var kun = new Date();
  var son = 0;
  var bugun = hammasi[sanaKalit(kun)] || [];
  var bugunTayyor = bugun.length && bugun.every(function (v) { return v.bajarildi; });
  if (bugunTayyor) son = 1;
  for (var i = 0; i < 365; i++) {
    kun.setDate(kun.getDate() - 1);
    var r = hammasi[sanaKalit(kun)] || [];
    if (r.length && r.every(function (v) { return v.bajarildi; })) son++;
    else break;
  }
  return son;
}

function rejaChiz() {
  var kalit = sanaKalit(REJA.kun);
  var royxat = saralash(kunVazifalari(kalit));
  var bugunKalit = sanaKalit(new Date());

  $("tanlanganKun").textContent = kalit === bugunKalit ? "Bugun" : chiroyliSana(REJA.kun);

  var ul = $("vazifalar");
  if (!royxat.length) {
    ul.innerHTML = '<li class="bosh">Hali reja yo\'q. Pastdan qo\'shing yoki shablonni bosing.</li>';
  } else {
    ul.innerHTML = royxat.map(function (v) {
      return '<li class="vazifa' + (v.bajarildi ? " tayyor" : "") + '" data-id="' + v.id + '">' +
        '<button class="belgi" data-amal="belgila" aria-label="Bajarildi">' + (v.bajarildi ? "✓" : "") + "</button>" +
        '<span class="vaqt">' + toza(v.vaqt) + "</span>" +
        '<span class="nom">' + (REJA.turBelgi[v.tur] || "") + " " + toza(v.nom) + "</span>" +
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

function rejaBoshla() {
  $("vazifaForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var kalit = sanaKalit(REJA.kun);
    var royxat = kunVazifalari(kalit);
    royxat.push({
      id: yangiId(),
      vaqt: $("vVaqt").value,
      nom: $("vNom").value.trim(),
      tur: $("vTur").value,
      bajarildi: false,
    });
    kunniSaqla(kalit, royxat);
    $("vNom").value = "";
    rejaChiz();
  });

  $("vazifalar").addEventListener("click", function (e) {
    var tugma = e.target.closest("button[data-amal]");
    if (!tugma) return;
    var id = tugma.closest("li").dataset.id;
    var kalit = sanaKalit(REJA.kun);
    var royxat = kunVazifalari(kalit);
    if (tugma.dataset.amal === "ochir") {
      royxat = royxat.filter(function (v) { return v.id !== id; });
    } else {
      royxat.forEach(function (v) { if (v.id === id) v.bajarildi = !v.bajarildi; });
    }
    kunniSaqla(kalit, royxat);
    rejaChiz();
  });

  $("shablon").addEventListener("click", function () {
    var kalit = sanaKalit(REJA.kun);
    var royxat = kunVazifalari(kalit);
    REJA.shablon.forEach(function (s) {
      var bor = royxat.some(function (v) { return v.vaqt === s.vaqt && v.nom === s.nom; });
      if (!bor) royxat.push({ id: yangiId(), vaqt: s.vaqt, nom: s.nom, tur: s.tur, bajarildi: false });
    });
    kunniSaqla(kalit, royxat);
    rejaChiz();
  });

  $("oldingiKun").addEventListener("click", function () {
    REJA.kun.setDate(REJA.kun.getDate() - 1);
    rejaChiz();
  });
  $("keyingiKun").addEventListener("click", function () {
    REJA.kun.setDate(REJA.kun.getDate() + 1);
    rejaChiz();
  });

  // Keyingi to'liq soatni taklif qilamiz
  var keyingi = new Date();
  keyingi.setHours(keyingi.getHours() + 1, 0, 0, 0);
  $("vVaqt").value = String(keyingi.getHours()).padStart(2, "0") + ":00";

  rejaChiz();
}
