// Baholar daftari: har bir fan bo'yicha baholar va o'rtacha.
// Tuzilma: diqqat.baholar = [ {id, fan:"Matematika", baho:5, sana:"2026-11-26"} ]

var BAHO = { tanlangan: 5 };

function baholarChiz() {
  var baholar = oqi("baholar", []);
  var fanlar = {};
  baholar.forEach(function (b) {
    (fanlar[b.fan] = fanlar[b.fan] || []).push(b);
  });

  var nomlar = Object.keys(fanlar).sort();
  $("fanlar").innerHTML = nomlar.map(function (f) {
    return '<option value="' + toza(f) + '">';
  }).join("");

  var jami = baholar.reduce(function (s, b) { return s + b.baho; }, 0);
  $("umumiyOrtacha").textContent = baholar.length ? (jami / baholar.length).toFixed(2) : "—";

  if (!nomlar.length) {
    $("fanlarRoyxat").innerHTML = '<li class="bosh">Olgan baholaringni yoz — qaysi fanga ko\'proq vaqt kerakligini ko\'rasan.</li>';
    return;
  }

  // Eng past o'rtachali fan tepada — avval o'shanga e'tibor
  nomlar.sort(function (a, b) { return ortacha(fanlar[a]) - ortacha(fanlar[b]); });

  $("fanlarRoyxat").innerHTML = nomlar.map(function (f) {
    var o = ortacha(fanlar[f]);
    var ogoh = o < 4 ? " ⚠️" : "";
    return '<li class="fan"><div class="fan-bosh"><span>' + toza(f) + ogoh + "</span><span>" + o.toFixed(2) + "</span></div>" +
      '<div class="fan-baholar">' + fanlar[f].map(function (b) {
        return '<button class="b' + b.baho + '" data-id="' + b.id + '" title="' + b.sana + '">' + b.baho + "</button>";
      }).join("") + "</div></li>";
  }).join("");
}

function ortacha(royxat) {
  return royxat.reduce(function (s, b) { return s + b.baho; }, 0) / royxat.length;
}

function baholarBoshla() {
  $("bahoTugmalar").addEventListener("click", function (e) {
    var t = e.target.closest("button[data-b]");
    if (!t) return;
    BAHO.tanlangan = Number(t.dataset.b);
    this.querySelectorAll("button").forEach(function (b) { b.classList.toggle("tanlangan", b === t); });
  });

  $("bahoForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var fan = $("bFan").value.trim();
    if (!fan) return;
    // Bir xil fan nomini bir xil yozish uchun: birinchi harf katta
    fan = fan.charAt(0).toUpperCase() + fan.slice(1);
    var baholar = oqi("baholar", []);
    baholar.push({ id: yangiId(), fan: fan, baho: BAHO.tanlangan, sana: sanaKalit(new Date()) });
    yoz("baholar", baholar);
    $("bFan").value = "";
    baholarChiz();
  });

  $("fanlarRoyxat").addEventListener("click", function (e) {
    var t = e.target.closest("button[data-id]");
    if (!t) return;
    if (!confirm("Bu bahoni o'chiraymi?")) return;
    yoz("baholar", oqi("baholar", []).filter(function (b) { return b.id !== t.dataset.id; }));
    baholarChiz();
  });

  baholarChiz();
}
