const English = (() => {
  const $ = s => document.querySelector(s);
  const view = () => $("#view");
  const shuffle = a => [...a].sort(() => Math.random() - 0.5);
  let lesson = null, L = [], steps = [], i = 0, earned = 0, possible = 0, best = 0;

  // Final lesson design (v1, soft 3D): one colour per letter — A pink, B blue, C green.
  // Other letters keep the colour from lessons.js.
  const DCOL = { A: ["#FF5D7E", "#D63D5F"], B: ["#2B8BD8", "#1C6AAB"], C: ["#22A34B", "#1F8F3F"] };
  const lcol = x => DCOL[x.U] || [x.color, "rgba(20,40,80,.28)"];
  const lc = (x, up) => `<span style="color:${lcol(x)[0]}">${up ? x.U : x.l}</span>`;

  // Gold star (same shape as the app's star icon) for the Level complete screen.
  const STAR_D = "M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9L12 2.6z";
  const starSvg = (size, fill) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR_D}" fill="${fill}"/></svg>`;

  // The final design restyles the app shell (navy gradient header, progress bar
  // with a gold ball) only while a lesson is on screen. shellOff() runs on
  // every way out of a lesson, and restores the back button exactly as it was.
  let origBack = null;
  function shellOn() {
    document.body.classList.add("lesson-v1");
    const b = $("#back");
    if (b) {
      if (!origBack) origBack = b.onclick;
      b.onclick = () => { shellOff(); App.go("sounds"); };
    }
  }
  function shellOff() {
    document.body.classList.remove("lesson-v1");
    const b = $("#back");
    if (b && origBack) { b.onclick = origBack; origBack = null; }
  }

  // Alphabet levels: only the letter name and the letter sound. No picture words here.
  // (Picture words stay in lessons.js for the Word Building section later.)
  function build() {
    const s = [];
    L.forEach(x => s.push({ t: "learn", x }));
    shuffle(L).forEach(x => s.push({ t: "qName", x }));
    shuffle(L).forEach(x => s.push({ t: "qSound", x }));
    s.push({ t: "match" });
    L.forEach(x => s.push({ t: "repeat", x }));
    s.push({ t: "done" });
    return s;
  }

  function start(l) {
    lesson = l || lesson || LESSONS[0];
    L = lesson.letters;
    steps = build(); i = 0; earned = 0; possible = 0;
    best = App.getBest(lesson.id);
    shellOn();
    render();
  }
  // Stars only go up when the child beats their best score for this lesson.
  function win() {
    earned++;
    if (earned > best) { best = earned; App.setBest(lesson.id, best); App.addStar(); }
  }
  function next() { i++; render(); }
  function fb(msg, good) { const f = $("#fb"); if (f) { f.textContent = msg; f.className = "lfb " + (good ? "good" : "oops"); } }

  function render() {
    const st = steps[i];
    App.setProgress(i / (steps.length - 1));
    App.setTitle(lesson.title);
    ({ learn, qName, qSound, match, repeat, done })[st.t](st);
  }

  function nextBtn(label) { return `<button class="lbtn lbtn-green" id="next">${label || "Next"}</button>`; }
  function tile(x) {
    const c = lcol(x);
    return `<div class="ltile" id="ltile" style="--lc:${c[0]};--lce:${c[1]}"><span>${x.U}</span><span>${x.l}</span></div>`;
  }
  function bounceTile() {
    const t = $("#ltile");
    if (!t) return;
    t.classList.remove("bounce"); void t.offsetWidth; t.classList.add("bounce");
  }
  function pressBtn(b) {
    if (!b) return;
    b.classList.add("playing");
    setTimeout(() => b.classList.remove("playing"), 900);
  }

  function learn({ x }) {
    view().innerHTML = `
    <div class="lesson-v1"><div class="lcard">
      <p class="lq">This is the letter ${x.U}</p>
      ${tile(x)}
      <button class="lbtn lbtn-blue" id="n"><span class="abc">abc</span>Hear the name<small>${x.U} is called “${x.nameSay}”</small></button>
      <button class="lbtn lbtn-pink" id="s">Hear the sound<small>${x.U} says “${x.soundSay}”</small></button>
      ${nextBtn()}
    </div></div>`;
    $("#n").onclick = e => { bounceTile(); pressBtn(e.currentTarget); Snd.name(x); };
    $("#s").onclick = e => { bounceTile(); pressBtn(e.currentTarget); Snd.sound(x); };
    $("#next").onclick = next;
  }

  // first (optional): what plays automatically when the question appears.
  // again: what the "Listen again" button plays.
  function quiz(title, again, opts, pic, first) {
    possible++;
    view().innerHTML = `
    <div class="lesson-v1"><div class="lcard">
      <p class="lq">${title}</p>
      ${pic ? `<div class="emoji">${pic}</div>` : ""}
      <button class="lbtn lbtn-pink" id="again">Listen again</button>
      <div class="lopts">${opts.map((o, k) => `<button class="lopt" data-k="${k}">${o.label}</button>`).join("")}</div>
      <p id="fb" class="lfb" aria-live="polite">Tap Listen, then pick a letter</p>
    </div></div>`;
    $("#again").onclick = again;
    setTimeout(first || again, 300);
    let tried = false, done = false;
    view().querySelectorAll(".lopt").forEach(b => b.onclick = () => {
      if (done) return;
      if (opts[b.dataset.k].ok) {
        done = true;
        if (!tried) { win(); }
        b.classList.add("good");
        fb(tried ? "You got it! That is " + opts[b.dataset.k].label.replace(/<[^>]+>/g, "") + "." : "Great job! That is " + opts[b.dataset.k].label.replace(/<[^>]+>/g, "") + ".", true);
        setTimeout(next, 1200);
      } else {
        tried = true; b.classList.add("oops"); b.disabled = true;
        fb("Almost - listen again and try once more");
        setTimeout(again, 500);
      }
    });
  }

  // Two wrong choices. If this level has fewer than 3 letters (Y, Z), borrow from other levels.
  function others(x) {
    const own = shuffle(L.filter(y => y !== x));
    const extra = shuffle(ALL_LETTERS.filter(y => !L.includes(y)));
    return own.concat(extra).slice(0, 2);
  }

  function qName({ x }) {
    const up = Math.random() < 0.5;
    const opts = shuffle([x, ...others(x)]).map(y => ({ label: lc(y, up), ok: y === x }));
    quiz("Listen. Which letter is this name?", () => Snd.name(x), opts);
  }

  function qSound({ x }) {
    const up = Math.random() < 0.5;
    const opts = shuffle([x, ...others(x)]).map(y => ({ label: lc(y, up), ok: y === x }));
    quiz("Listen. Which letter makes this sound?", () => Snd.quiz(x), opts);
  }

  function match() {
    possible++;
    const ups = shuffle(L), lows = shuffle(L);
    view().innerHTML = `
    <div class="lesson-v1"><div class="lcard">
      <p class="lq">Match capital and small letters</p>
      <div class="cols">
        <div>${ups.map(x => `<button class="lopt m" data-side="u" data-id="${x.U}">${lc(x, true)}</button>`).join("")}</div>
        <div>${lows.map(x => `<button class="lopt m" data-side="l" data-id="${x.U}">${lc(x, false)}</button>`).join("")}</div>
      </div>
      <p id="fb" class="lfb" aria-live="polite">Tap a capital, then its small letter</p>
    </div></div>`;
    let sel = null, found = 0, slips = 0;
    view().querySelectorAll(".m").forEach(b => b.onclick = () => {
      if (b.classList.contains("good")) return;
      if (!sel) { sel = b; b.classList.add("sel"); return; }
      if (sel === b) { b.classList.remove("sel"); sel = null; return; }
      if (sel.dataset.side === b.dataset.side) { sel.classList.remove("sel"); sel = b; b.classList.add("sel"); return; }
      if (sel.dataset.id === b.dataset.id) {
        sel.classList.remove("sel"); sel.classList.add("good"); b.classList.add("good"); sel = null; found++;
        if (found === L.length) {
          if (slips === 0) { win(); }
          fb("All matched - well done!", true); setTimeout(next, 1200);
        } else {
          fb("Yes! " + found + " of " + L.length + " pairs matched", true);
        }
      } else {
        slips++; sel.classList.remove("sel"); sel = null;
        fb("Those two don't match - try another");
      }
    });
  }

  function repeat({ x }) {
    view().innerHTML = `
    <div class="lesson-v1"><div class="lcard">
      <p class="lq">Say it out loud</p>
      ${tile(x)}
      <p class="lsay">Name: <b>“${x.nameSay}”</b></p>
      <button class="lbtn lbtn-blue" id="n"><span class="abc">abc</span>Hear the name</button>
      <p class="lsay">Sound: <b>${x.U} says “${x.soundSay}”</b></p>
      <button class="lbtn lbtn-pink" id="s">Hear the sound</button>
      ${nextBtn("I said both ✓")}
    </div></div>`;
    $("#n").onclick = e => { bounceTile(); pressBtn(e.currentTarget); Snd.name(x); };
    $("#s").onclick = e => { bounceTile(); pressBtn(e.currentTarget); Snd.sound(x); };
    $("#next").onclick = e => {
      bounceTile();
      const b = e.currentTarget;
      b.textContent = "Well done!";
      try { Snd.speak("Well done!"); } catch (err) {}
      setTimeout(next, 700);
    };
  }

  function done() {
    App.finishLesson(lesson.id);
    const n = LESSONS.indexOf(lesson);
    const nxt = LESSONS[n + 1];
    const starsRow = Array.from({ length: possible }, (_, k) => starSvg(26, k < earned ? "#FFC93C" : "#D9E4F2")).join("");
    view().innerHTML = `
    <div class="lesson-v1"><div class="lcard">
      <svg class="bigstar" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="goldg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe98a"/><stop offset=".55" stop-color="#ffc93c"/><stop offset="1" stop-color="#e8a90c"/></linearGradient></defs><path d="${STAR_D}" fill="url(#goldg)"/></svg>
      <p class="lq">${nxt ? "Level " + (n + 1) + " complete!" : "You finished every letter!"}</p>
      <div class="lstar-row">${starsRow}</div>
      <p class="lsay">You got <b>${earned}</b> out of <b>${possible}</b> stars on this try. Every try helps you learn.</p>
      <button class="lbtn lbtn-blue" id="again">Practice again</button>
      ${nxt
        ? `<button class="lbtn lbtn-green" id="nextlevel">Next level<small>${nxt.title}</small></button>`
        : `<button class="lbtn lbtn-green" id="nextlevel">Back to levels</button>`}
    </div></div>`;
    $("#again").onclick = () => start(lesson);
    $("#nextlevel").onclick = () => {
      if (nxt) { App.open(nxt); }
      else { shellOff(); App.go("path"); }
    };
  }

  return { start };
})();
