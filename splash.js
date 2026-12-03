// Start screen: quick close-up zoom of the logo (no walk video).
// The logo (icon-512.png, pre-cached) starts small, zooms slightly bigger,
// then the overlay fades and the app opens naturally. Total ~2 seconds.
// Tap anywhere to skip. No video download, no long timer.
(function () {
  if (document.getElementById("splash-anim")) return;
  const still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  const st = document.createElement("style");
  st.textContent = `
#splash-anim{position:fixed;inset:0;z-index:99998;background:#eaf1ff;display:flex;align-items:center;justify-content:center;transition:opacity .4s ease}
#splash-anim.out{opacity:0}
.sa-logo{width:min(80vw,340px);aspect-ratio:1;border-radius:22%;overflow:hidden;box-shadow:0 14px 34px rgba(28,46,79,.22)}
.sa-logo img{display:block;width:100%;height:100%;object-fit:cover;animation:sa-zoom 1.6s ease-out both}
@keyframes sa-zoom{from{transform:scale(.85)}to{transform:scale(1)}}
@media (prefers-reduced-motion:reduce){.sa-logo img{animation:none}}`;
  document.head.appendChild(st);

  const box = document.createElement("div");
  box.id = "splash-anim";
  box.setAttribute("aria-label", "BrightSteps Learning");
  box.innerHTML = '<div class="sa-logo"><img src="icon-512.png" alt="BrightSteps logo"></div>';
  document.body.appendChild(box);

  let done = false;
  const end = () => {
    if (done) return; done = true;
    box.classList.add("out");
    setTimeout(() => { box.remove(); st.remove(); }, 400);
  };
  box.addEventListener("click", end);
  // Zoom runs 1.6s, then fade out (0.4s) — total ~2s, then the app opens.
  setTimeout(end, still ? 900 : 1600);
})();
