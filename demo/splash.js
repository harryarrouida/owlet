// Runs before the app loads: picks the saved theme and the owl's outfit, and starts (or hides) the intro.
(function () {
  var theme = localStorage.getItem("theme");
  if (theme) document.documentElement.dataset.theme = theme;
  if (localStorage.getItem("owl") === "aviator") document.documentElement.dataset.owl = "aviator";
  var splash = document.getElementById("splash");
  if (!splash) return;
  // The panel over a game is see-through; coming back from a game goes straight to the page.
  var where = location.hash;
  if (where === "#panel") document.documentElement.classList.add("panel-window");
  if (where === "#panel" || where === "#back" || localStorage.getItem("intro") === "0") {
    splash.remove();
    return;
  }
  var started = false;
  function start() {
    if (started) return;
    started = true;
    // The owl starts in the middle: shift it right by half the name's width (plus the gap).
    var lock = splash.querySelector(".intro-lock");
    var word = splash.querySelector(".intro-word");
    if (lock && word) {
      var gap = parseFloat(getComputedStyle(lock).columnGap) || 0;
      lock.style.setProperty("--shift", (word.offsetWidth + gap) / 2 + "px");
    }
    window.__introStart = performance.now();
    splash.classList.add("run");
    jingle();
  }
  // The intro's sound: synthesised, timed to the animation (owl pops in, blinks, the name lands).
  function jingle() {
    if (localStorage.getItem("introSound") === "0") return;
    var vol = Number(localStorage.getItem("soundVolume") || "0.5");
    if (!(vol > 0)) return;
    try {
      var a = new (window.AudioContext || window.webkitAudioContext)();
      if (a.state === "suspended") a.resume();
      var out = a.createGain();
      out.gain.value = vol * 0.9;
      out.connect(a.destination);
      var t0 = a.currentTime + 0.05;
      var note = function (at, freq, len, gain, type, attack, slideTo) {
        var o = a.createOscillator();
        var g = a.createGain();
        o.type = type || "sine";
        o.frequency.setValueAtTime(freq, t0 + at);
        if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + at + len);
        g.gain.setValueAtTime(0, t0 + at);
        g.gain.linearRampToValueAtTime(gain, t0 + at + (attack || 0.006));
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + len);
        o.connect(g).connect(out);
        o.start(t0 + at);
        o.stop(t0 + at + len + 0.05);
      };
      // The owl appears: a soft, warm swell.
      [261.6, 329.6, 392].forEach(function (f, i) { note(0.08 + i * 0.03, f, 1.9, 0.05, "sine", 0.35); });
      note(0.1, 523.3, 0.5, 0.05, "triangle", 0.02, 587.3);
      // It blinks.
      note(0.66, 1568, 0.09, 0.035, "sine");
      // Each letter of the name lands on a rising note.
      [784, 880, 1046.5, 1174.7, 1568].forEach(function (f, i) {
        note(1.0 + i * 0.075, f, 0.42, 0.06, "triangle");
        note(1.0 + i * 0.075, f * 2, 0.2, 0.012, "sine");
      });
      // A last shimmer as it settles.
      [2093, 2637, 3136].forEach(function (f, i) { note(1.48 + i * 0.05, f, 0.7, 0.014, "sine"); });
      note(1.42, 130.8, 1.1, 0.06, "sine", 0.04);
      setTimeout(function () { a.close(); }, 4000);
    } catch (e) {}
  }
  function run() {
    // Wait (briefly) for the wordmark font so the name is measured and drawn in it.
    if (document.fonts && document.fonts.load) {
      document.fonts.load('600 4rem "Fredoka"').then(start, start);
      setTimeout(start, 400);
    } else start();
  }
  // Started hidden in the tray: wait until the window is first shown.
  if (document.visibilityState === "visible") run();
  else
    document.addEventListener("visibilitychange", function onVis() {
      if (document.visibilityState !== "visible") return;
      document.removeEventListener("visibilitychange", onVis);
      run();
    });
})();
