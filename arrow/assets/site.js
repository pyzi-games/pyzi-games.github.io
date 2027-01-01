// Dil seçimi: ?lang=tr > kayıtlı seçim > tarayıcı dili. Varsayılan İngilizce.
(function () {
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem("pyzi.lang"); } catch (e) {}
  var fromUrl = new URLSearchParams(location.search).get("lang");
  var lang = fromUrl || saved || ((navigator.language || "").toLowerCase().indexOf("tr") === 0 ? "tr" : "en");
  set(lang === "tr" ? "tr" : "en", false);

  function set(next, remember) {
    root.setAttribute("data-lang", next);
    root.setAttribute("lang", next);
    var title = root.getAttribute("data-title-" + next);
    if (title) document.title = title;
    if (remember) { try { localStorage.setItem("pyzi.lang", next); } catch (e) {} }
    document.dispatchEvent(new CustomEvent("pyzi:lang", { detail: next }));
  }

  document.addEventListener("click", function (event) {
    var button = event.target.closest("[data-set]");
    if (button) set(button.getAttribute("data-set"), true);
  });
})();
