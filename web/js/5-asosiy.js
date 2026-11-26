// Ilovani ishga tushirish: tablar, blok ekrani, offline ishlash.

function tabOch(nom) {
  document.querySelectorAll(".tablar button").forEach(function (b) {
    b.classList.toggle("faol", b.dataset.tab === nom);
  });
  document.querySelectorAll(".tab").forEach(function (t) {
    t.hidden = t.id !== "tab-" + nom;
  });
  if (nom === "blok") blokChiz();
  if (nom === "reja") rejaChiz();
}

// #blok bo'lsa blok ekrani, aks holda oddiy ilova
function sahifaTanla() {
  var blokda = location.hash === "#blok" && DIQQAT.android;
  $("blokEkran").hidden = !blokda;
  $("ilova").hidden = !!blokda;
  if (blokda) {
    blokEkranRoyxat();
    blokEkranChiz();
  } else {
    rejaChiz();
  }
}

document.addEventListener("DOMContentLoaded", function () {
  $("bugunMatn").textContent = chiroyliSana(new Date());

  document.querySelector(".tablar").addEventListener("click", function (e) {
    var t = e.target.closest("button[data-tab]");
    if (t) tabOch(t.dataset.tab);
  });

  rejaBoshla();
  baholarBoshla();
  blokBoshla();
  sahifaTanla();
  window.addEventListener("hashchange", sahifaTanla);

  // Ilova qaytib ochilganda (masalan ertasi kuni) sanani yangilash
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) return;
    $("bugunMatn").textContent = chiroyliSana(new Date());
    sahifaTanla();
  });

  // Saytda internet bo'lmasa ham ochilishi uchun (ilova ichida kerak emas)
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register("sw.js");
  }
});
