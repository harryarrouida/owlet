// Owlet showcase: latest-release download link, hero slideshow, live demo, scroll reveals.
(() => {
  // Releases live in the public repo; the code repo is the fallback while it is still public.
  const REPOS = ["harryarrouida/owlet", "harryarrouida/games-launcher"];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js");

  // Point every download button straight at the newest installer.
  const latest = (i = 0) => i >= REPOS.length ? Promise.reject(new Error("no release"))
    : fetch(`https://api.github.com/repos/${REPOS[i]}/releases/latest`, { headers: { Accept: "application/vnd.github+json" } })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((rel) => ((rel.assets || []).some((a) => /\.(exe|msi)$/i.test(a.name)) ? rel : Promise.reject(new Error("no installer"))))
      .catch(() => latest(i + 1));
  latest()
    .then((rel) => {
      const exe = (rel.assets || []).find((a) => /-setup\.exe$/i.test(a.name)) || (rel.assets || []).find((a) => /\.(exe|msi)$/i.test(a.name));
      if (!exe) return;
      const mb = (exe.size / 1048576).toFixed(1);
      const when = new Date(rel.published_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
      document.querySelectorAll(".js-download").forEach((a) => {
        a.href = exe.browser_download_url;
      });
      document.querySelectorAll(".js-release").forEach((p) => {
        p.textContent = `Version ${rel.tag_name.replace(/^v/, "")} · ${mb} MB installer · released ${when}`;
      });
    })
    .catch(() => {});

  // Hero: slowly cross-fade between a few home screens.
  const slides = document.querySelector(".slides");
  if (slides && !calm) {
    const imgs = [...slides.querySelectorAll("img")];
    let i = 0;
    imgs.forEach((img) => (img.loading = "eager"));
    imgs[0].classList.add("on");
    slides.classList.add("ready");
    setInterval(() => {
      if (document.hidden) return;
      imgs[i].classList.remove("on");
      i = (i + 1) % imgs.length;
      imgs[i].classList.add("on");
    }, 5200);
  }

  // Live demo: loads only when asked, so the page stays light.
  const frame = document.getElementById("demo-frame");
  const start = document.getElementById("demo-start");
  const full = document.getElementById("demo-full");
  start?.addEventListener("click", () => {
    const iframe = document.createElement("iframe");
    iframe.src = "demo/";
    iframe.title = "Owlet live demo";
    iframe.allow = "fullscreen; gamepad";
    iframe.allowFullscreen = true;
    frame.appendChild(iframe);
    start.remove();
    frame.querySelector(".demo-poster")?.remove();
    full.hidden = false;
    iframe.addEventListener("load", () => iframe.focus());
  });
  full?.addEventListener("click", () => {
    const iframe = frame.querySelector("iframe");
    (iframe || frame).requestFullscreen?.();
  });

  // Fade sections in as they arrive.
  const targets = document.querySelectorAll(".feature, .strip, .section-head, .theme-row, .grid, .demo-frame, .download");
  if (calm || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    }
  }, { rootMargin: "0px 0px -10% 0px" });
  targets.forEach((t) => {
    t.classList.add("reveal");
    io.observe(t);
  });
})();
