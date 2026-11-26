// Blok bo'limi. Android ilovada DiqqatAndroid ko'prigi orqali haqiqiy bloklovchi bilan gaplashadi.
// DiqqatAndroid.holat() qaytaradi (JSON matn):
//   { xizmat: true, limitDaq: 60, ishlatilganMs: 1200000, blokTugashi: 1764150000000 }

function blokHolat() {
  try {
    return JSON.parse(DIQQAT.android.holat());
  } catch (e) {
    return { xizmat: false, limitDaq: 60, ishlatilganMs: 0, blokTugashi: 0 };
  }
}

function daqMatn(ms) {
  var daq = Math.floor(ms / 60000);
  return daq >= 60 ? Math.floor(daq / 60) + " soat " + (daq % 60) + " daq" : daq + " daq";
}

function soatMatn(ms) {
  var s = Math.max(0, Math.ceil(ms / 1000));
  var daq = Math.floor(s / 60);
  return String(daq).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
}

function blokChiz() {
  if (!DIQQAT.android) return;
  var h = blokHolat();
  var hozir = Date.now();
  var bloklangan = h.blokTugashi > hozir;

  $("xizmatKarta").className = "karta" + (h.xizmat ? "" : " ogohlantirish");
  $("xizmatKarta").innerHTML = h.xizmat
    ? "<strong>✅ Bloklovchi ishlayapti</strong><p class=\"xira\">Telefon kuzatilmoqda. O'chirib qo'ymang.</p>"
    : "<strong>⚠️ Bloklovchi o'chiq</strong>" +
      '<p class="xira">Ilovalarni yopishi uchun "Diqqat" maxsus imkoniyatini yoqing.</p>' +
      '<button class="tugma asosiy" id="xizmatYoq">Yoqish</button>' +
      '<p class="xira kichik-matn">"Cheklangan sozlama" chiqsa: pastdagi tugma → ⋮ → "Cheklangan sozlamalarga ruxsat", keyin yana "Yoqish".</p>' +
      '<button class="tugma" id="ilovaMalumot">Ilova haqida (ruxsat berish)</button>';

  var limitMs = h.limitDaq * 60000;
  var foiz = Math.min(100, (h.ishlatilganMs / limitMs) * 100);
  var chiziq = $("ishlatildiChiziq");
  chiziq.style.width = foiz + "%";
  chiziq.classList.toggle("xavf", foiz >= 80);
  $("ishlatildiMatn").textContent = daqMatn(h.ishlatilganMs) + " / " + daqMatn(limitMs) +
    (foiz >= 100 ? " — limit tugadi" : " — qoldi " + daqMatn(limitMs - h.ishlatilganMs));

  $("holatKarta").innerHTML = bloklangan
    ? "<strong>🔒 Blok yoqilgan</strong><p class=\"xira\">Telegramdan boshqasi " + soatMatn(h.blokTugashi - hozir) + " dan keyin ochiladi.</p>"
    : "<strong>🔓 Hozir blok yo'q</strong><p class=\"xira\">Limit tugasa avtomatik 3 soatga yopiladi.</p>";

  var tanla = $("limitTanla");
  if (document.activeElement !== tanla) tanla.value = String(h.limitDaq);
  tanla.disabled = bloklangan; // blok paytida limitni o'zgartirib aldab bo'lmaydi
  $("diqqatBoshla").disabled = bloklangan;
}

// Blok ekrani (ilova boshqa ilovani yopganda index.html#blok ochiladi)
function blokEkranChiz() {
  var h = blokHolat();
  var qoldi = h.blokTugashi - Date.now();
  $("blokQoldi").textContent = soatMatn(qoldi);
  if (qoldi <= 0) {
    $("blokQoldi").textContent = "Ochildi ✅";
  }
}

function blokEkranRoyxat() {
  var royxat = saralash(kunVazifalari(sanaKalit(new Date()))).filter(function (v) { return !v.bajarildi; });
  $("blokReja").innerHTML = royxat.length
    ? royxat.slice(0, 5).map(function (v) { return "<li><b>" + toza(v.vaqt) + "</b> — " + toza(v.nom) + "</li>"; }).join("")
    : "<li>Reja yo'q yoki hammasi bajarilgan. Kitob o'qib tur 📖</li>";
}

function blokBoshla() {
  if (!DIQQAT.android) {
    $("blokIlovada").hidden = true;
    $("blokSaytda").hidden = false;
    $("apkHavola").href = DIQQAT.apkManzil;
    return;
  }
  $("blokIlovada").hidden = false;
  $("blokSaytda").hidden = true;

  $("xizmatKarta").addEventListener("click", function (e) {
    if (e.target.id === "xizmatYoq") DIQQAT.android.maxsusSozlama();
    if (e.target.id === "ilovaMalumot") DIQQAT.android.ilovaMalumot();
  });

  $("limitTanla").addEventListener("change", function () {
    DIQQAT.android.limitQoy(Number(this.value));
    blokChiz();
  });

  $("diqqatBoshla").addEventListener("click", function () {
    if (!confirm("3 soat davomida Telegramdan boshqa ilovalar yopiladi. Boshlaymizmi?")) return;
    DIQQAT.android.blokBoshla(180);
    blokChiz();
  });

  $("telegramOch").addEventListener("click", function () { DIQQAT.android.telegramOch(); });
  $("rejagaOt").addEventListener("click", function () {
    location.hash = "";
    sahifaTanla();
  });

  blokChiz();
  setInterval(function () {
    if (!$("blokEkran").hidden) blokEkranChiz();
    else blokChiz();
  }, 1000);
}
