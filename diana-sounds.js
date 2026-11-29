// Diana + Adrian combined letter sounds (Alphabet Sounds lesson).
// When Ms. Diana is the teacher: Diana says "K says..." (audio/diana/intro), and right after
// her, Adrian says just the sound, cut by start/end seconds from his EXISTING recording.
// Adrian as teacher, the names, the quiz and every other lesson stay exactly as they are.
(function () {
  if (typeof Snd === "undefined") return;
  const enc = typeof safeSrc === "function" ? safeSrc : encodeURI;
  const V = "_mw_princess_The Graceful Royal Heir_gen_s50_sim75_v4.mp3";
  const NV = "__s50_sim75_v4.mp3";
  const f = (t, nv) => "audio/diana/intro/ElevenLabs_2026-11-29T" + t + (nv ? NV : V);
  // Diana's 26 intro clips, matched to letters by upload time (A first ... Z last).
  const INTRO = {
    A: f("20_08_08"), B: f("20_08_53"), C: f("20_09_18"), D: f("20_09_38"), E: f("20_10_05"), F: f("20_10_29", 1),
    G: f("20_10_54"), H: f("20_11_19"), I: f("20_14_56"), J: f("20_15_54"), K: f("20_16_16", 1), L: f("20_17_47"),
    M: f("20_18_08"), N: f("20_18_30"), O: f("20_18_56"), P: f("20_19_42"), Q: f("20_22_26"), R: f("20_23_23"),
    S: f("20_23_50"), T: f("20_24_09"), U: f("20_25_07"), V: f("20_29_48"), W: f("20_30_39"), X: f("20_31_46"),
    Y: f("20_32_06"), Z: f("20_32_51")
  };
  // Adrian's pure sound: [which existing folder, start second, end second]
  const ADRIAN = {
    A: ["quiz", 2.12, 2.54], B: ["sounds", 1.71, 2.25], C: ["sounds", 2.21, 2.62], D: ["sounds", 2.46, 2.96],
    E: ["sounds", 2.29, 2.74], F: ["sounds", 2.74, 3.2], G: ["sounds", 2.5, 3.0], H: ["sounds", 2.83, 3.33],
    I: ["sounds", 3.1, 3.74], J: ["sounds", 2.67, 3.14], K: ["sounds", 2.8, 3.14], L: ["sounds", 3.22, 3.83],
    M: ["sounds", 2.22, 2.81], N: ["sounds", 2.91, 3.47], O: ["sounds", 3.33, 3.94], P: ["sounds", 2.35, 2.74],
    Q: ["sounds", 2.03, 2.52], R: ["sounds", 2.47, 3.19], S: ["sounds", 2.79, 3.51], T: ["sounds", 2.64, 3.03],
    U: ["sounds", 2.86, 3.36], V: ["sounds", 2.51, 3.27], W: ["sounds", 2.61, 3.07], X: ["sounds", 2.91, 3.43],
    Y: ["sounds", 2.52, 3.04], Z: ["sounds", 2.9, 3.6]
  };
  const GAP_MS = 100;
  let ctx = null;
  const buffers = {};
  const getCtx = () => {
    try {
      if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (C) ctx = new C(); }
      if (ctx && ctx.state === "suspended") ctx.resume().catch(() => {});
    } catch (e) { ctx = null; }
    return ctx;
  };
  const adrianUrl = L => enc("audio/adrian/" + ADRIAN[L][0] + "/adrian_" + L + "_" + (ADRIAN[L][0] === "sounds" ? "sound" : "quiz") + ".mp3");
  const load = url => {
    if (!buffers[url]) {
      const c = getCtx();
      buffers[url] = fetch(url).then(r => { if (!r.ok) throw new Error("load"); return r.arrayBuffer(); })
        .then(b => new Promise((ok, no) => c.decodeAudioData(b, ok, no)));
      buffers[url].catch(() => { delete buffers[url]; });
    }
    return buffers[url];
  };
  const playPart = (L, my, fallbackText) => {
    const [, s, e] = ADRIAN[L];
    load(adrianUrl(L)).then(buf => {
      if (my !== Snd.tok) return;
      const c = ctx, dur = e - s, t0 = c.currentTime + 0.02;
      const src = c.createBufferSource(), g = c.createGain();
      src.buffer = buf;
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(1, t0 + 0.006);
      g.gain.setValueAtTime(1, t0 + dur - 0.03);
      g.gain.linearRampToValueAtTime(0, t0 + dur);
      src.connect(g); g.connect(c.destination);
      Snd.cur = { pause() { try { src.stop(); } catch (x) {} } };
      src.start(t0, s, dur);
    }).catch(() => { if (my === Snd.tok) Snd.speak(fallbackText, 0.7); });
  };
  const adrianSound = Snd.sound;
  Snd.sound = function (x) {
    try {
      const L = String(x && x.U).toUpperCase();
      const isDiana = typeof Teacher !== "undefined" && Teacher.current() === "diana";
      if (isDiana && INTRO[L] && ADRIAN[L] && getCtx()) {
        load(adrianUrl(L)).catch(() => {});
        Snd.play(INTRO[L], L + " says", () => {
          const my = Snd.tok;
          setTimeout(() => { if (my === Snd.tok) playPart(L, my, x.soundSay); }, GAP_MS);
        });
        return;
      }
    } catch (e) {}
    adrianSound.call(Snd, x);
  };
})();
