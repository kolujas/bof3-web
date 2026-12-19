(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const state = {
    quotes: [],
    quoteIdx: 0,
    lang: "es",
    typingTimer: null,
    fullText: "",
  };

  const $ = (id) => document.getElementById(id);

  // ---------- Color Caja (Window Color 1–4, igual que Config de BoF III) ----------
  function setWindowColor(color) {
    document.body.dataset.wcolor = color;
    document.querySelectorAll("[data-wc]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.wc === color);
    });
    try {
      localStorage.setItem("bof3_wcolor", color);
    } catch (_) {}
  }

  document.querySelectorAll("[data-wc]").forEach((btn) => {
    btn.addEventListener("click", () => setWindowColor(btn.dataset.wc));
  });

  try {
    const saved = localStorage.getItem("bof3_wcolor");
    if (saved && ["green", "blue", "crimson", "slate"].includes(saved)) {
      setWindowColor(saved);
    }
  } catch (_) {}

  // ---------- Navbar scroll + menú mobile ----------
  const navbar = $("navbar");
  window.addEventListener("scroll", () => {
    navbar.classList.toggle("scrolled", window.scrollY > 40);
  }, { passive: true });

  const navToggle = $("navToggle");
  const topbarNav = document.querySelector(".topbar-nav");
  navToggle.addEventListener("click", () => topbarNav.classList.toggle("open"));
  topbarNav.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => topbarNav.classList.remove("open"));
  });

  // ---------- Menú de Pantalla de Título (manito con hover) ----------
  const titleOpts = Array.from(document.querySelectorAll("#titleMenu .menu-opt"));
  titleOpts.forEach((opt) => {
    opt.addEventListener("mouseenter", () => {
      titleOpts.forEach((o) => o.classList.remove("active"));
      opt.classList.add("active");
    });
  });

  // ---------- Partículas doradas / Chrysm sobre el mural del título ----------
  const canvas = $("muralCanvas");
  if (canvas && !reducedMotion) {
    const ctx = canvas.getContext("2d");
    let w = 0;
    let h = 0;
    let motes = [];

    function resize() {
      const r = canvas.parentElement.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = w;
      canvas.height = h;
      motes = Array.from({ length: 34 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.2 + Math.random() * 2.4,
        vy: 0.18 + Math.random() * 0.45,
        vx: (Math.random() - 0.5) * 0.25,
        wob: Math.random() * Math.PI * 2,
        gold: Math.random() > 0.35,
        a: 0.22 + Math.random() * 0.52,
      }));
    }

    function tick() {
      ctx.clearRect(0, 0, w, h);
      for (const m of motes) {
        m.wob += 0.02;
        m.y -= m.vy;
        m.x += m.vx + Math.sin(m.wob) * 0.22;
        if (m.y < -15) {
          m.y = h + 10;
          m.x = Math.random() * w;
        }
        const col = m.gold ? "rgba(255, 224, 118, " : "rgba(130, 235, 170, ";
        const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 3.2);
        g.addColorStop(0, `${col}${m.a.toFixed(2)})`);
        g.addColorStop(1, `${col}0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }

    resize();
    window.addEventListener("resize", resize);
    tick();
  }

  // ---------- Reveal escalonado ----------
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

  // ---------- Typewriter de la caja de diálogo ----------
  function finishTyping() {
    if (state.typingTimer) {
      clearInterval(state.typingTimer);
      state.typingTimer = null;
    }
    $("scQuote").textContent = state.fullText;
    $("scCaret").classList.add("ready");
  }

  function typeText(text) {
    if (state.typingTimer) {
      clearInterval(state.typingTimer);
      state.typingTimer = null;
    }
    state.fullText = text;
    if (reducedMotion) {
      finishTyping();
      return;
    }
    $("scCaret").classList.remove("ready");
    $("scQuote").textContent = "";
    let i = 0;
    state.typingTimer = setInterval(() => {
      i += 1;
      $("scQuote").textContent = text.slice(0, i);
      if (i >= text.length) finishTyping();
    }, 22);
  }

  function renderQuote() {
    if (!state.quotes.length) return;
    const q = state.quotes[state.quoteIdx];
    $("scPlace").textContent = q.place;
    $("scSpeaker").textContent = q.speaker;
    $("scBtnEs").classList.toggle("active", state.lang === "es");
    $("scBtnEn").classList.toggle("active", state.lang === "en");
    typeText(state.lang === "es" ? q.es : q.en);

    const dots = $("scDots");
    dots.innerHTML = "";
    state.quotes.forEach((_, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `sc-dot ${idx === state.quoteIdx ? "active" : ""}`;
      btn.setAttribute("aria-label", `Frase ${idx + 1}`);
      btn.addEventListener("click", () => {
        state.quoteIdx = idx;
        renderQuote();
      });
      dots.appendChild(btn);
    });
  }

  $("scWindow").addEventListener("click", () => {
    if (state.typingTimer) finishTyping();
  });
  $("scBtnEs").addEventListener("click", () => {
    state.lang = "es";
    renderQuote();
  });
  $("scBtnEn").addEventListener("click", () => {
    state.lang = "en";
    renderQuote();
  });
  $("scNext").addEventListener("click", () => {
    if (!state.quotes.length) return;
    state.quoteIdx = (state.quoteIdx + 1) % state.quotes.length;
    renderQuote();
  });

  async function loadShowcase() {
    const res = await fetch("./data/showcase.json");
    const data = await res.json();
    state.quotes = data.quotes || [];
    renderQuote();

    const stats = data.stats || {};
    const rounded = Math.floor((stats.translatedLines || 4500) / 100) * 100;
    const storyPct = stats.storyPercent || 45;
    const sysPct = stats.systemPercent || 97;

    $("heroLinesVal").textContent = `~${storyPct}% · +${rounded.toLocaleString("es-AR")} lín.`;
    $("progressTotalLines").textContent = `${(stats.translatedLines || 4500).toLocaleString("es-AR")} líneas traducidas`;
    $("storyPctVal").textContent = `~${storyPct}%`;
    if (stats.storyEstimate) $("storyEstVal").textContent = `(${stats.storyEstimate})`;
    $("storyBar").style.width = `${storyPct}%`;
    $("systemPctVal").textContent = `~${sysPct}%`;
    $("systemBar").style.width = `${sysPct}%`;

    $("zonesSummary").textContent =
      `${stats.translatedZones} regiones · ${(stats.systemLines || 0).toLocaleString("es-AR")} líneas de menús e ítems`;

    $("zonesGrid").innerHTML = (data.zones || [])
      .map(
        (z) => `
      <div class="bof-row zone-cell">
        <h4>${z.name}</h4>
        <p>${z.desc}</p>
        <span class="zone-ok">✓ ${z.translated} diálogos</span>
      </div>`
      )
      .join("");
  }

  loadShowcase().catch(() => {
    $("scPlace").textContent = "Traducción";
    $("scQuote").textContent = "No se pudieron cargar los diálogos.";
  });
})();
