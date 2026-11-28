// Ms. Diana's letter-name clips ("A. This is the letter A.") from audio/diana/names.
// The files still have their default ElevenLabs names, so each letter is mapped to its file here
// (A-F = the six clips of 17 Nov, G-Z = the twenty clips of 25 Nov, in time order).
// Only the NAME clip uses Diana for now. Sounds, quiz and words keep playing Adrian until
// Diana's clips for those are uploaded. If a letter has no file, the old behaviour stays.
(function () {
  const A17 = n => "ElevenLabs_2026-11-17T" + n + "__s50_sim75_v4.mp3";
  const A25 = n => "ElevenLabs_2026-11-25T" + n + "_mw_princess_The Graceful Royal Heir_gen_s50_sim75_v4.mp3";
  const DIANA_NAMES = {
    A: A17("14_25_12"), B: A17("14_41_12"), C: A17("14_42_15"), D: A17("14_43_18"), E: A17("14_43_57"), F: A17("14_44_48"),
    G: A25("19_25_55"), H: A25("19_26_37"), I: A25("19_27_14"), J: A25("19_27_59"), K: A25("19_28_36"), L: A25("19_29_17"),
    M: A25("19_29_51"), N: A25("19_30_24"), O: A25("19_31_03"), P: A25("19_31_54"), Q: A25("19_32_43"), R: A25("19_33_22"),
    S: A25("19_34_15"), T: A25("19_41_20"), U: A25("19_42_00"), V: A25("19_42_38"), W: A25("19_43_27"), X: A25("19_44_00"),
    Y: A25("19_44_40"), Z: A25("19_46_14")
  };
  if (typeof Snd === "undefined") return;
  const adrianName = Snd.name;
  Snd.name = function (x) {
    try {
      const isDiana = typeof Teacher !== "undefined" && Teacher.current() === "diana";
      const f = x && DIANA_NAMES[String(x.U).toUpperCase()];
      if (isDiana && f) { Snd.play("audio/diana/names/" + f, x.nameSay); return; }
    } catch (e) {}
    adrianName.call(Snd, x);
  };
})();
