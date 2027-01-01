// Ana sayfadaki oynanabilir tahta: oyunun 2D Blok modunun küçük bir örneği.
// Kural aynı: ok, baktığı yönde kenara kadar önü boşsa gider; değilse bir can gider.
(function () {
  var host = document.querySelector("[data-board]");
  if (!host) return;

  var N = 5;
  var LIVES = 3;
  var STEP = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
  var ARROW = '<svg viewBox="-0.5 -0.5 1 1" aria-hidden="true"><path d="M-.08 .28H.08V-.02H.25L0-.3-.25-.02H-.08Z"/></svg>';
  var TEXT = {
    en: { start: "Tap an arrow with a clear path.", blocked: "Blocked. Something is in the way.", won: "Board cleared.", lost: "Out of lives. Here is a new board.", left: " left",
          dir: { u: "up", d: "down", l: "left", r: "right" }, tile: "Arrow pointing " },
    tr: { start: "Önü açık bir oka dokun.", blocked: "Önü kapalı. Yolunda başka bir ok var.", won: "Tahta temizlendi.", lost: "Canın bitti. İşte yeni bir tahta.", left: " ok kaldı",
          dir: { u: "yukarı", d: "aşağı", l: "sola", r: "sağa" }, tile: "Ok yönü: " }
  };

  var boardEl = host.querySelector(".board");
  var statusEl = host.querySelector("[data-status]");
  var heartsEl = host.querySelector(".hearts");
  var countEl = host.querySelector("[data-count]");
  var grid, lives, remaining, statusKey;

  boardEl.style.setProperty("--n", N);
  host.querySelector("[data-new]").addEventListener("click", function () { deal("start"); });
  document.addEventListener("pyzi:lang", paintText);
  deal("start");

  function lang() { return TEXT[document.documentElement.getAttribute("data-lang")] || TEXT.en; }

  function at(g, x, y) { return g[y * N + x]; }

  function isFree(g, x, y) {
    var s = STEP[at(g, x, y)];
    for (x += s[0], y += s[1]; x >= 0 && y >= 0 && x < N && y < N; x += s[0], y += s[1]) {
      if (at(g, x, y)) return false;
    }
    return true;
  }

  // Bir oku kaldırmak başka bir okun yolunu asla kapatmaz; bu yüzden gidebilen her oku
  // sırayla kaldırmak, tahtanın çözülebilir olup olmadığını kesin olarak söyler.
  function solvable(source) {
    var g = source.slice(), moved = true;
    while (moved) {
      moved = false;
      for (var i = 0; i < g.length; i++) {
        if (g[i] && isFree(g, i % N, (i / N) | 0)) { g[i] = null; moved = true; }
      }
    }
    return g.every(function (c) { return !c; });
  }

  function generate() {
    for (;;) {
      var g = [], dirs = "udlr", blocked = 0;
      for (var i = 0; i < N * N; i++) g.push(Math.random() < 0.72 ? dirs[(Math.random() * 4) | 0] : null);
      for (var j = 0; j < g.length; j++) if (g[j] && !isFree(g, j % N, (j / N) | 0)) blocked++;
      // Yeterince ok başta kapalı olmalı ki sıra gerçekten önem taşısın.
      if (blocked >= 8 && solvable(g)) return g;
    }
  }

  function deal(key) {
    grid = generate();
    lives = LIVES;
    remaining = grid.filter(Boolean).length;
    boardEl.textContent = "";
    grid.forEach(function (d, i) {
      if (!d) return;
      var b = document.createElement("button");
      b.className = "tile";
      b.type = "button";
      b.dataset.d = d;
      b.dataset.i = i;
      b.style.setProperty("--x", i % N);
      b.style.setProperty("--y", (i / N) | 0);
      b.innerHTML = "<i>" + ARROW + "</i>";
      b.addEventListener("click", tap);
      boardEl.appendChild(b);
    });
    statusKey = key;
    paintText();
    paintHearts();
  }

  function tap(event) {
    var b = event.currentTarget, i = +b.dataset.i, x = i % N, y = (i / N) | 0;
    if (!grid[i]) return;
    if (!isFree(grid, x, y)) {
      b.classList.remove("is-blocked");
      void b.offsetWidth;
      b.classList.add("is-blocked");
      lives--;
      paintHearts();
      if (lives <= 0) { setTimeout(function () { deal("lost"); }, 520); return; }
      statusKey = "blocked";
      paintText();
      return;
    }
    var s = STEP[grid[i]];
    grid[i] = null;
    remaining--;
    b.style.transform = "translate(" + s[0] * (N + 1) * 100 + "%," + s[1] * (N + 1) * 100 + "%)";
    b.classList.add("is-gone");
    b.tabIndex = -1;
    statusKey = remaining ? "start" : "won";
    paintText();
  }

  function paintHearts() {
    var hearts = heartsEl.querySelectorAll("svg");
    for (var i = 0; i < hearts.length; i++) hearts[i].classList.toggle("is-lost", i >= lives);
    heartsEl.setAttribute("aria-label", lives + " / " + LIVES);
  }

  function paintText() {
    var t = lang();
    statusEl.textContent = t[statusKey];
    countEl.textContent = remaining ? remaining + t.left : "";
    var tiles = boardEl.querySelectorAll(".tile");
    for (var i = 0; i < tiles.length; i++) tiles[i].setAttribute("aria-label", t.tile + t.dir[tiles[i].dataset.d]);
  }
})();
