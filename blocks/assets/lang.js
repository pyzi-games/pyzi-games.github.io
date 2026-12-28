// Dil seçimi: önce kayıtlı seçim, yoksa tarayıcının dili.
(function () {
  var root = document.documentElement;
  function set(lang) {
    root.dataset.lang = lang; root.lang = lang;
    document.title = root.dataset["title" + (lang === "tr" ? "Tr" : "En")];
  }
  var saved = null;
  try { saved = localStorage.getItem("lang"); } catch (e) {}
  set(saved === "tr" || saved === "en" ? saved : /^tr/i.test(navigator.language) ? "tr" : "en");
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-set]"); if (!b) return;
    set(b.dataset.set);
    try { localStorage.setItem("lang", b.dataset.set); } catch (e) {}
  });
})();
