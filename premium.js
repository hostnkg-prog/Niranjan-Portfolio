(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bar = document.querySelector(".progress");
  addEventListener("scroll", () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  }, { passive: true });

  document.querySelectorAll(".work-card").forEach((card) => card.addEventListener("pointermove", (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - r.left}px`);
    card.style.setProperty("--my", `${e.clientY - r.top}px`);
  }));

  const num = document.querySelector(".proof-result strong");
  if (num && !still && "IntersectionObserver" in window) {
    new IntersectionObserver(([e], o) => {
      if (!e.isIntersecting) return;
      o.disconnect();
      const start = performance.now();
      const tick = (t) => {
        const p = Math.max(0, Math.min((t - start) / 1200, 1));
        num.firstChild.textContent = `~${Math.round(40 * (1 - (1 - p) ** 3))}`;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }).observe(num);
  }

  const section = document.querySelector(".casting");
  const screen = section.querySelector(".screen");
  const list = section.querySelector(".clips");
  const empty = screen.innerHTML;

  const show = (clip, button) => {
    list.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
    section.classList.toggle("live", !clip.src && !still);
    if (!clip.src) { screen.innerHTML = empty; return; }
    const yt = clip.src.match(/(?:youtu\.be\/|v=|shorts\/|live\/|embed\/)([\w-]{11})/);
    const el = document.createElement(yt ? "iframe" : "video");
    if (yt) { el.src = `https://www.youtube-nocookie.com/embed/${yt[1]}`; el.allow = "fullscreen; encrypted-media; picture-in-picture"; el.title = clip.title; }
    else { el.src = clip.src; el.controls = true; el.playsInline = true; el.preload = "metadata"; }
    screen.replaceChildren(el);
  };

  (window.CASTING_CLIPS || []).forEach((clip, i) => {
    const button = document.createElement("button");
    button.type = "button";
    const title = document.createElement("strong"), note = document.createElement("span");
    title.textContent = clip.title; note.textContent = clip.note;
    button.append(title, note);
    button.addEventListener("click", () => show(clip, button));
    list.append(button);
    if (i === 0) show(clip, button);
  });
})();
