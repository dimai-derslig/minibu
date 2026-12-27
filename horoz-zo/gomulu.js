/* Horoz ZO etkinlik sayfası Kidabu içinde çerçevede açılınca: yalnız seçilen etkinliğin penceresi görünür, durum üst sayfaya bildirilir.
   Yalnız web/horoz-zo/ kopyasına eklenir (tek_html.py); bağımsız sayfada yoktur. */
(function () {
  if (window.parent === window) return;
  var Z = window.ZoSayfa, K = Z.K, P = document.getElementById("pencere"), sonPuan = K.puan;
  var SORU = {erken: "Horoz ZO televizyon izlemek yerine hep erken uyansa ne olurdu?", bolum: "Bu kitabı sen yazsan hangi bölümü değiştirmek isterdin?", kapak: "Kitabın kapağını sen çizsen nasıl olurdu?"};
  function ac(id) { if (document.querySelector('.kart[data-id="' + id + '"]')) Z.baslat(id); }
  function yolla(m) { window.parent.postMessage(m, "*"); }
  P.addEventListener("close", function () {
    var a = K.acik || {}, l = Object.keys(SORU).filter(function (x) { return (a[x] || "").trim(); }).map(function (x) { return {s: SORU[x], yazi: a[x].trim()}; });
    if ((K.sonyazi || "").trim()) l.push({s: Z.V.soru.filter(function (q) { return q.t === "yazi"; })[0].s, yazi: K.sonyazi.trim()});
    var m = {zo: "kapandi", yapildi: Object.keys(K.yapildi), acik: l, cv: K.puan !== sonPuan ? Array.from(K.cv, function (x) { return x || null; }) : null}; sonPuan = K.puan; yolla(m);
  });
  window.addEventListener("message", function (e) { if (e.source === window.parent && e.data && e.data.zoAc) ac(e.data.zoAc); });
  var h = /^#ac=([\w-]+)$/.exec(location.hash); if (h) ac(h[1]);
  yolla({zo: "hazir"});
})();
