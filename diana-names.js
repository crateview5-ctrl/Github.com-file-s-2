// Ms. Diana's letter-name clips ("A. This is the letter A.") from audio/diana/names.
// The files still have their default ElevenLabs names, so each letter is mapped to its file here
// (A-F = the six clips of 17 Nov, G-Z = the twenty clips of 25 Nov, in time order).
// Only the NAME clip uses Diana for now. Sounds, quiz and words keep playing Adrian until
// Diana's clips for those are uploaded. If a letter has no file, the old behaviour stays.
(function () {
  const A17 = n => "ElevenLabs_2026-11-17T" + n + "__s50_sim75_v4.mp3";
  const A25 = n => "ElevenLabs_2026-11-25T" + n + "_mw_princess_The Graceful Royal Heir_gen_s50_sim75_v4.mp3";
  const DIANA_NAMES = {
    A: "diana_A_name.mp3", B: "diana_B_name.mp3", C: "diana_C_name.mp3", D: "diana_D_name.mp3", E: "diana_E_name.mp3", F: "diana_F_name.mp3",
    G: "diana_G_name.mp3", H: "diana_H_name.mp3", I: "diana_I_name.mp3", J: "diana_J_name.mp3", K: "diana_K_name.mp3", L: "diana_L_name.mp3",
    M: "diana_M_name.mp3", N: "diana_N_name.mp3", O: "diana_O_name.mp3", P: "diana_P_name.mp3", Q: "diana_Q_name.mp3", R: "diana_R_name.mp3",
    S: "diana_S_name.mp3", T: "diana_T_name.mp3", U: "diana_U_name.mp3", V: "diana_V_name.mp3", W: "diana_W_name.mp3", X: "diana_X_name.mp3",
    Y: "diana_Y_name.mp3", Z: "diana_Z_name.mp3"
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
