// =========================================================
// script.js — весь JavaScript сайта
// (появление блоков, карточки, шапка, «наверх», технологии, Новый год)
// =========================================================
// Плавное появление
const io = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
        setTimeout(() => e.target.classList.remove("reveal", "in"), 2000);
      }
    }),
  { threshold: 0.15 },
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

// Переворот карточек
document.querySelectorAll(".s-card").forEach((card) => {
  card.querySelectorAll(".s-flip").forEach((b) =>
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      card.classList.toggle("flipped");
    }),
  );
});

// Шапка, кнопка «наверх», полоса прокрутки
const hdr = document.getElementById("site-header"),
  topBtn = document.getElementById("to-top"),
  bar = document.getElementById("progress");
addEventListener(
  "scroll",
  () => {
    const y = scrollY;
    hdr.classList.toggle("scrolled", y > 40);
    topBtn.classList.toggle("show", y > 600);
    bar.style.width =
      (y / (document.documentElement.scrollHeight - innerHeight)) * 100 + "%";
  },
  { passive: true },
);
// ===== Технологии: бустер-пак и коллекционные карточки =====

const tcCards = [...document.querySelectorAll(".s-tc")];
const pack = document.getElementById("pack");
const packWrap = pack.parentElement;
const packZone = document.getElementById("pack-zone");
const tcCount = document.getElementById("tc-count");
const btnAll = document.getElementById("tc-all");
const btnReset = document.getElementById("tc-reset");
const fineMouse = matchMedia("(hover: hover)").matches;

function sparks(x, y) {
  ["✦", "★", "✧", "✦", "★", "✧", "✦", "★", "✧", "✦", "★", "✧"].forEach(
    (m, i) => {
      const s = document.createElement("span");
      s.className = "s-spark";
      s.textContent = m;
      s.style.left = x + "px";
      s.style.top = y + "px";
      s.style.color = ["#d90025", "#050505", "#ffb800"][i % 3];
      const a = Math.random() * Math.PI * 2,
        d = 70 + Math.random() * 80;
      s.style.setProperty("--dx", Math.cos(a) * d + "px");
      s.style.setProperty("--dy", Math.sin(a) * d + "px");
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 900);
    },
  );
}
function updateCount() {
  tcCount.textContent = tcCards.filter((c) =>
    c.classList.contains("is-open"),
  ).length;
}
function openCard(card) {
  if (card.classList.contains("is-open")) return;
  card.classList.add("is-open");
  updateCount();
  if (card.classList.contains("r-legend")) {
    setTimeout(() => {
      const r = card.getBoundingClientRect();
      sparks(r.left + r.width / 2, r.top + r.height / 2);
    }, 450);
  }
}
function openAll(delay = 260) {
  tcCards.forEach((c, i) => setTimeout(() => openCard(c), i * delay));
  setTimeout(
    () => {
      packZone.classList.add("is-done");
      btnAll.hidden = true;
      btnReset.hidden = false;
    },
    tcCards.length * delay + 300,
  );
}

// нажатие на пак
pack.addEventListener("click", () => {
  pack.classList.add("is-shaking");
  setTimeout(() => {
    const r = pack.getBoundingClientRect();
    sparks(r.left + r.width / 2, r.top + r.height / 2);
    packWrap.classList.add("is-gone");
    setTimeout(() => {
      packWrap.style.display = "none";
      openAll();
    }, 450);
  }, 600);
});
// «показать все» сразу
btnAll.addEventListener("click", () => {
  packWrap.style.display = "none";
  openAll(80);
});
// собрать заново
btnReset.addEventListener("click", () => {
  tcCards.forEach((c) => c.classList.remove("is-open"));
  updateCount();
  packZone.classList.remove("is-done");
  pack.classList.remove("is-shaking");
  packWrap.classList.remove("is-gone");
  packWrap.style.display = "";
  btnAll.hidden = false;
  btnReset.hidden = true;
});

tcCards.forEach((card) => {
  // клик по закрытой карточке открывает её
  card.addEventListener("click", () => openCard(card));
  // наклон и голографический блеск за курсором
  if (fineMouse) {
    card.addEventListener("pointermove", (e) => {
      if (!card.classList.contains("is-open")) return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width,
        y = (e.clientY - r.top) / r.height;
      card.style.setProperty("--mx", x * 100 + "%");
      card.style.setProperty("--my", y * 100 + "%");
      card.style.transform = `perspective(900px) rotateY(${(x - 0.5) * 22}deg) rotateX(${(0.5 - y) * 22}deg) scale(1.05)`;
    });
    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  }
});
// ===== НОВОГОДНЕЕ НАСТРОЕНИЕ: снег, гирлянды, шапка, таймер, сугроб =====
(() => {
  const html = document.documentElement;
  const NS = "http://www.w3.org/2000/svg";
  const COLORS = ["#d90025", "#f4f1ea", "#ffb800"];
  const MODES = ["steady", "blink", "wave"],
    MODE_NAMES = ["ровный свет", "мигание", "бегущая волна"];
  const store = {
    get: (k) => {
      try {
        return localStorage.getItem(k);
      } catch (e) {
        return null;
      }
    },
    set: (k, v) => {
      try {
        localStorage.setItem(k, v);
      } catch (e) {}
    },
  };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let on = store.get("ny") ? store.get("ny") === "on" : !reduce; // весь праздник
  let lit = store.get("nyg") ? store.get("nyg") === "on" : true; // гирлянда
  let mode = 0;

  const el = (tag, cls, parent) => {
    const e = document.createElement(tag);
    e.className = cls;
    (parent || document.body).appendChild(e);
    return e;
  };
  const svg = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };

  /* ---------- элементы ---------- */
  const snow = el("canvas", "ny-snow ny-layer");
  const gTop = el("div", "ny-garland ny-top ny-layer");
  const gL = el("div", "ny-garland ny-side ny-side-l ny-layer");
  const gR = el("div", "ny-garland ny-side ny-side-r ny-layer");
  const garlands = [gTop, gL, gR];
  const sw = el("button", "ny-switch ny-layer");
  sw.title = "Включить / выключить гирлянду";
  sw.setAttribute("aria-label", "Гирлянда");
  const toast = el("div", "ny-toast ny-layer");
  const master = el("button", "ny-master");
  master.textContent = "❄";
  master.setAttribute("aria-label", "Новогоднее настроение: вкл/выкл");

  /* ---------- гирлянды ---------- */
  function bulb(parent, x, y, rot, i) {
    const g = svg(
      "g",
      {
        class: "bulb",
        transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`,
      },
      parent,
    );
    g.style.setProperty("--c", COLORS[i % 3]);
    g.style.setProperty("--i", i);
    g.style.setProperty("--par", i % 2);
    svg(
      "rect",
      { class: "bulb-cap", x: -5, y: -2, width: 10, height: 10, rx: 2 },
      g,
    );
    svg(
      "path",
      { class: "bulb-glass", d: "M-6 8C-16 18-12 36 0 38C12 36 16 18 6 8Z" },
      g,
    );
    svg("ellipse", { class: "bulb-shine", cx: -4, cy: 20, rx: 2.5, ry: 5 }, g);
    g.addEventListener("click", cycleMode);
  }
  function buildTop() {
    gTop.innerHTML = "";
    const W = innerWidth,
      small = W < 700,
      x0 = small ? 56 : 84,
      sag = small ? 26 : 44;
    const n = Math.max(1, Math.round((W - x0) / 280)),
      w = (W - x0) / n,
      k = Math.max(3, Math.round(w / (small ? 60 : 78)));
    const s = svg("svg", { width: W, height: sag + 70 }, gTop);
    let d = `M0 4H${x0}`,
      idx = 0;
    const bulbs = [];
    for (let a = 0; a < n; a++) {
      const px0 = x0 + a * w,
        cx = px0 + w / 2,
        cy = 4 + 2 * sag,
        px2 = px0 + w;
      d += `Q${cx} ${cy} ${px2} 4`;
      for (let j = 0; j < k; j++) {
        const t = (j + 0.5) / k,
          u = 1 - t;
        const x = u * u * px0 + 2 * u * t * cx + t * t * px2,
          y = u * u * 4 + 2 * u * t * cy + t * t * 4;
        const dx = 2 * u * (cx - px0) + 2 * t * (px2 - cx),
          dy = 2 * u * (cy - 4) + 2 * t * (4 - cy);
        bulbs.push([x, y, Math.atan2(dy, dx) * 57.3 * 0.4]);
      }
    }
    svg("path", { class: "ny-wire", d }, s);
    bulbs.forEach((b, i) => bulb(s, b[0], b[1], b[2], i));
  }
  function buildSide(host) {
    host.innerHTML = "";
    const H = Math.max(200, innerHeight - 104),
      s = svg("svg", { width: 56, height: H }, host);
    const X = (y) => 28 + 12 * Math.sin(y / 55);
    let d = `M${X(0)} 0`;
    for (let y = 6; y <= H; y += 6) d += `L${X(y).toFixed(1)} ${y}`;
    svg("path", { class: "ny-wire", d }, s);
    for (let y = 40, i = 0; y < H - 30; y += 78, i++) bulb(s, X(y), y, 0, i);
  }
  function build() {
    buildTop();
    buildSide(gL);
    buildSide(gR);
    showGarland();
  }
  function showGarland() {
    garlands.forEach((g) => {
      g.classList.toggle("on", on && lit);
      MODES.forEach((m, i) => g.classList.toggle("mode-" + m, i === mode));
    });
    sw.setAttribute("aria-pressed", String(lit));
  }
  let toastTimer;
  function say(text) {
    toast.textContent = text;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 1500);
  }
  function cycleMode() {
    if (!lit) {
      lit = true;
      store.set("nyg", "on");
      showGarland();
      return;
    }
    mode = (mode + 1) % MODES.length;
    showGarland();
    say("режим: " + MODE_NAMES[mode]);
  }
  sw.addEventListener("click", () => {
    lit = !lit;
    store.set("nyg", lit ? "on" : "off");
    showGarland();
    say(lit ? "гирлянда включена" : "гирлянда выключена");
  });

  /* ---------- снег: ❄ кружатся и отталкиваются от курсора ---------- */
  const ctx = snow.getContext("2d");
  let W = 0,
    H = 0,
    flakes = [],
    mx = -999,
    my = -999,
    raf = 0;
  const flake = (fresh) => ({
    x: Math.random() * W,
    y: fresh ? Math.random() * H : -30,
    s: 12 + Math.random() * 18,
    vy: 0.5 + Math.random() * 1.1,
    ph: Math.random() * 6.28,
    sp: 0.01 + Math.random() * 0.02,
    rot: Math.random() * 6.28,
    vr: (Math.random() - 0.5) * 0.03,
    vx: 0,
  });
  function sizeSnow() {
    W = snow.width = innerWidth;
    H = snow.height = innerHeight;
    flakes = Array.from({ length: innerWidth < 700 ? 32 : 70 }, () =>
      flake(true),
    );
  }
  function snowFrame() {
    ctx.clearRect(0, 0, W, H);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    for (const f of flakes) {
      f.ph += f.sp;
      f.y += f.vy * (f.s / 20 + 0.4);
      f.x += Math.sin(f.ph) * 0.7 + f.vx;
      f.rot += f.vr;
      f.vx *= 0.94;
      const dx = f.x - mx,
        dy = f.y - my,
        d = Math.hypot(dx, dy) || 1;
      if (d < 130) {
        const p = (130 - d) / 130;
        f.vx += (dx / d) * p * 1.4;
        f.y += (dy / d) * p * 1.2;
      } // «ветер» от курсора
      if (f.y > H + 30 || f.x < -40 || f.x > W + 40)
        Object.assign(f, flake(false));
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      ctx.font = f.s + 'px "Segoe UI Symbol","Arial Unicode MS",sans-serif';
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "#050505";
      ctx.strokeText("❄\uFE0E", 0, 0);
      ctx.fillStyle = "#fff";
      ctx.fillText("❄\uFE0E", 0, 0);
      ctx.restore();
    }
    raf = requestAnimationFrame(snowFrame);
  }
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse") {
      mx = e.clientX;
      my = e.clientY;
    }
  });
  document.addEventListener("pointerleave", () => {
    mx = my = -999;
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else if (on && !raf) raf = requestAnimationFrame(snowFrame);
  });

  /* ---------- шапка Санты: можно перетаскивать ---------- */
  const hero = document.querySelector(".hero");
  if (hero) {
    const hat = el("div", "ny-hat ny-layer", hero);
    hat.title = "Перетащи меня";
    hat.innerHTML = `<svg viewBox="0 0 160 130" aria-hidden="true"><path d="M24 104C28 44 70 14 120 34C134 58 140 84 142 104Z" fill="#d90025" stroke="#050505" stroke-width="5" stroke-linejoin="round"/><rect x="10" y="96" width="140" height="28" rx="14" fill="#fff" stroke="#050505" stroke-width="5"/><circle cx="124" cy="30" r="17" fill="#fff" stroke="#050505" stroke-width="5"/></svg>`;
    const tip = el("span", "ny-hat-tip", hat);
    tip.textContent = "тащи меня ✦";
    let sx,
      sy,
      bl,
      bt,
      drag = false;
    hat.addEventListener("pointerdown", (e) => {
      drag = true;
      hat.setPointerCapture(e.pointerId);
      hat.classList.add("is-drag");
      tip.remove();
      sx = e.clientX;
      sy = e.clientY;
      bl = hat.offsetLeft;
      bt = hat.offsetTop;
    });
    hat.addEventListener("pointermove", (e) => {
      if (!drag) return;
      hat.style.left =
        Math.max(
          0,
          Math.min(hero.clientWidth - hat.offsetWidth, bl + e.clientX - sx),
        ) + "px";
      hat.style.top =
        Math.max(
          0,
          Math.min(hero.clientHeight - hat.offsetHeight, bt + e.clientY - sy),
        ) + "px";
    });
    const end = () => {
      drag = false;
      hat.classList.remove("is-drag");
    };
    hat.addEventListener("pointerup", end);
    hat.addEventListener("pointercancel", end);
  }

  /* ---------- таймер до Нового года в бегущей строке ---------- */
  function countdown() {
    const spans = document.querySelectorAll(".s-marquee-track span");
    const now = new Date();
    const days = Math.ceil(
      (new Date(now.getFullYear() + 1, 0, 1) - now) / 864e5,
    );
    const word =
      days % 10 === 1 && days % 100 !== 11
        ? "ДЕНЬ"
        : [2, 3, 4].includes(days % 10) && ![12, 13, 14].includes(days % 100)
          ? "ДНЯ"
          : "ДНЕЙ";
    const text =
      now.getMonth() === 0 && now.getDate() <= 14
        ? "С НОВЫМ ГОДОМ ❄ "
        : `ДО НОВОГО ГОДА ${days} ${word} ❄ `;
    spans.forEach((s) => {
      if (s.dataset.orig === undefined) s.dataset.orig = s.textContent;
      s.textContent = on ? s.dataset.orig + "★ " + text : s.dataset.orig;
    });
  }

  /* ---------- сугроб в конце страницы: растёт и «разгребается» курсором ---------- */
  const contact =
    document.querySelector(".ft") || document.getElementById("contact");
  let drift,
    dctx,
    cw = 0,
    hs = [],
    parts = [],
    draftRaf = 0,
    seen = false;
  const DH = 170,
    STEP = 6,
    MAXH = 80;
  if (contact) {
    drift = el("canvas", "ny-drift ny-layer", contact);
    dctx = drift.getContext("2d");
    const initDrift = () => {
      cw = drift.width = contact.clientWidth;
      drift.height = DH;
      hs = Array.from(
        { length: Math.ceil(cw / STEP) + 1 },
        (_, i) => 18 + 8 * Math.sin(i / 9),
      );
    };
    initDrift();
    addEventListener("resize", initDrift);
    contact.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || !on) return;
      const r = drift.getBoundingClientRect(),
        x = e.clientX - r.left,
        y = e.clientY - r.top,
        c = Math.round(x / STEP);
      if (!hs[c] || y < DH - hs[c] - 30) return;
      for (let j = Math.max(0, c - 10); j < Math.min(hs.length, c + 10); j++)
        hs[j] = Math.max(0, hs[j] - 5 * (1 - Math.abs(j - c) / 10));
      for (let q = 0; q < 2; q++)
        parts.push({
          x,
          y: DH - hs[c],
          vx: (Math.random() - 0.5) * 4,
          vy: -2 - Math.random() * 3,
          life: 40,
        });
    });
    const driftFrame = () => {
      if (!on || !seen) {
        draftRaf = 0;
        return;
      }
      dctx.clearRect(0, 0, cw, DH);
      for (let i = 0; i < hs.length; i++)
        hs[i] = Math.min(MAXH, hs[i] + 0.012 + Math.random() * 0.01);
      for (let i = 1; i < hs.length - 1; i++)
        hs[i] += ((hs[i - 1] + hs[i + 1]) / 2 - hs[i]) * 0.05;
      dctx.beginPath();
      dctx.moveTo(0, DH);
      hs.forEach((h, i) => dctx.lineTo(i * STEP, DH - h));
      dctx.lineTo(cw, DH);
      dctx.closePath();
      dctx.fillStyle = "#fff";
      dctx.fill();
      dctx.beginPath();
      hs.forEach((h, i) =>
        i ? dctx.lineTo(i * STEP, DH - h) : dctx.moveTo(0, DH - h),
      );
      dctx.lineWidth = 3;
      dctx.strokeStyle = "#050505";
      dctx.stroke();
      parts = parts.filter((p) => p.life-- > 0);
      parts.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.18;
        dctx.beginPath();
        dctx.arc(p.x, p.y, 3, 0, 6.3);
        dctx.fillStyle = "#fff";
        dctx.fill();
        dctx.lineWidth = 1.5;
        dctx.stroke();
      });
      draftRaf = requestAnimationFrame(driftFrame);
    };
    new IntersectionObserver((es) => {
      seen = es[0].isIntersecting;
      if (seen && on && !draftRaf) draftRaf = requestAnimationFrame(driftFrame);
    }).observe(contact);
    window.__nyDrift = () => {
      if (seen && on && !draftRaf) draftRaf = requestAnimationFrame(driftFrame);
    };
  }

  /* ---------- общий выключатель ---------- */
  function apply() {
    html.classList.toggle("ny-off", !on);
    master.classList.toggle("is-off", !on);
    master.setAttribute("aria-pressed", String(on));
    store.set("ny", on ? "on" : "off");
    if (on) {
      sizeSnow();
      if (!raf) raf = requestAnimationFrame(snowFrame);
      if (window.__nyDrift) window.__nyDrift();
      setTimeout(showGarland, 400); // лампочки загораются по очереди
    } else {
      cancelAnimationFrame(raf);
      raf = 0;
      ctx.clearRect(0, 0, W, H);
    }
    showGarland();
    countdown();
  }
  master.addEventListener("click", () => {
    on = !on;
    apply();
  });
  let rt;
  addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      if (on) sizeSnow();
      build();
    }, 200);
  });

  build();
  apply();
})();
// ===== Таймлайн «Мой путь»: извилистая нитка, продетая через бусины =====
(() => {
  const tl = document.querySelector(".s-timeline");
  if (!tl) return;
  const NS = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(NS, "svg");
  const path = document.createElementNS(NS, "path");
  svg.setAttribute("class", "s-thread");
  svg.setAttribute("aria-hidden", "true");
  path.setAttribute("class", "s-thread-line");
  svg.appendChild(path);
  tl.prepend(svg);

  function build() {
    const W = tl.clientWidth,
      H = tl.scrollHeight;
    const small = innerWidth <= 768;
    const A1 = small ? 12 : 26,
      A2 = small ? 9 : 18; // «извилистость»
    const pts = [...tl.querySelectorAll(".s-tl-item")].map((item) => {
      const n = item.querySelector(".s-tl-node");
      return {
        x: item.offsetLeft + n.offsetLeft + n.offsetWidth / 2,
        y: item.offsetTop + n.offsetTop + n.offsetHeight / 2,
      };
    });
    if (!pts.length) return;
    const xc = pts[0].x;
    const all = [{ x: xc, y: 0 }, ...pts, { x: xc, y: H }];
    svg.setAttribute("width", W);
    svg.setAttribute("height", H);
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    let d = `M${xc} 0`;
    for (let i = 0; i < all.length - 1; i++) {
      const a = all[i],
        b = all[i + 1],
        len = b.y - a.y,
        s = i % 2 ? -1 : 1;
      for (let y = 4; y <= len; y += 4) {
        const t = y / len,
          env = Math.sin(Math.PI * t) ** 2; // у бусин нитка идёт вертикально
        const x =
          a.x +
          (b.x - a.x) * t +
          env * (A1 * Math.sin(2 * Math.PI * t) + A2 * s);
        d += `L${x.toFixed(1)} ${(a.y + y).toFixed(1)}`;
      }
    }
    path.setAttribute("d", d);
  }
  build();
  new ResizeObserver(build).observe(tl);
  addEventListener("load", build);
  if (document.fonts) document.fonts.ready.then(build);
})();
// ===== НАВИГАЦИЯ: веер образцов (компьютер) + бургер-меню (телефон, планшет) =====
// Замени прежний JS веера этим — в конец script.js. HTML менять не нужно.
(() => {
  const items = [
    {
      n: "01",
      name: "Hello",
      sub: "обо мне",
      ids: ["about"],
      c: "#f4f1ea",
      t: "#050505",
      pms: "PMS 7527 C",
    },
    {
      n: "02",
      name: "Story",
      sub: "путь и процесс",
      ids: ["path", "process"],
      c: "#ffb800",
      t: "#050505",
      pms: "PMS 130 C",
    },
    {
      n: "03",
      name: "Work",
      sub: "достижения",
      ids: ["achievements"],
      c: "#050505",
      t: "#f4f1ea",
      pms: "Black 6 C",
      bd: "#f4f1ea",
    },
    {
      n: "04",
      name: "Words",
      sub: "отзывы",
      ids: ["reviews"],
      c: "#ff9aa9",
      t: "#050505",
      pms: "PMS 182 C",
    },
    {
      n: "05",
      name: "Stack",
      sub: "технологии",
      ids: ["tech"],
      c: "#ffffff",
      t: "#050505",
      pms: "Cool Gray 1 C",
    },
    {
      n: "06",
      name: "Contact",
      sub: "написать мне",
      ids: ["contact"],
      c: "#d90025",
      t: "#f4f1ea",
      pms: "PMS 485 C",
      sh: "#f4f1ea",
    },
  ];
  const previews = [
    () =>
      `<div class="pv-row"><div class="pv-img"><img src="ekat_now.jpg" alt=""></div><div class="pv-txt"><h4>Привет, я Екатерина</h4><p>Веб-дизайнер и UI/UX. Рисую сайты, на которые невозможно не посмотреть.</p></div></div>`,
    () =>
      `<div class="pv-line"><i></i><u></u><i></i><u></u><i></i></div><h4>2021 → 2024</h4><p>От первых макетов до 50+ проектов. И как проходит работа с первого созвона до запуска.</p>`,
    () =>
      `<div class="pv-row"><div class="pv-img wide"><img src="fash.jpg" alt=""></div><div class="pv-txt"><h4>Fashion Store Redesign</h4><p>Лучший проект: конверсия в покупку +34%, отказы сократились вдвое.</p></div></div>`,
    () =>
      `<div class="pv-stars">★★★★★</div><p>«Мы получили не картинку, а инструмент, который приносит деньги».</p><p style="margin-top:.6rem;font-weight:700">Анна Смирнова</p>`,
    () =>
      `<div class="pv-big">🎨</div><h4>Figma · legendary</h4><p>7 технологий в коллекционных карточках. Открой пак и собери коллекцию.</p>`,
    () =>
      `<h4>Let’s work together</h4><p>Есть проект? Напиши мне, отвечу в течение дня.</p><p style="margin-top:.6rem;font-weight:700">hello@example.com</p>`,
  ];
  const mk = (tag, cls, parent) => {
    const e = document.createElement(tag);
    e.className = cls;
    if (parent) parent.appendChild(e);
    return e;
  };
  const style = (it, i) =>
    `--i:${i};--c:${it.c};--t:${it.t};--bd:${it.bd || "#050505"};--sh:${it.sh || "#d90025"}`;

  /* ---------- общий переход: шторка + прокрутка ---------- */
  const curtain = mk("div", "fan-curtain");
  curtain.setAttribute("aria-hidden", "true");
  let busy = false,
    afterGo = () => {};
  function go(i, fromEl) {
    if (busy) return;
    busy = true;
    const it = items[i],
      r = fromEl.getBoundingClientRect();
    fromEl.classList.add("is-picked");
    curtain.style.setProperty("--x", r.left + r.width / 2 + "px");
    curtain.style.setProperty("--y", r.top + r.height / 2 + "px");
    curtain.style.background = it.c;
    curtain.style.setProperty("--t", it.t);
    curtain.innerHTML = `<b>${it.n} / ${it.name}</b>`;
    requestAnimationFrame(() => curtain.classList.add("on"));
    setTimeout(() => {
      const target = document.getElementById(it.ids[0]);
      afterGo(); // закрыть веер / бургер под шторкой
      if (target)
        scrollTo({
          top: target.getBoundingClientRect().top + scrollY,
          behavior: "instant",
        });
      fromEl.classList.remove("is-picked");
      curtain.classList.add("out");
      setTimeout(() => {
        curtain.style.transition = "none";
        curtain.classList.remove("on", "out");
        void curtain.offsetWidth;
        curtain.style.transition = "";
        busy = false;
      }, 450);
    }, 650);
  }

  /* ---------- веер ---------- */
  const fan = mk("nav", "fan");
  fan.setAttribute("aria-label", "Навигация по сайту");
  const cards = items.map((it, i) => {
    const a = mk("a", "fan-card", fan);
    a.href = "#" + it.ids[0];
    a.tabIndex = -1;
    a.style.cssText = style(it, i);
    a.innerHTML = `<b>${it.n} / ${it.name}</b><span>${it.sub}</span>`;
    return a;
  });
  const label = mk("span", "fan-menu-text", fan);
  label.textContent = "MENU";
  const rivet = mk("button", "fan-rivet", fan);
  rivet.type = "button";
  rivet.textContent = "✦";
  rivet.setAttribute("aria-label", "Открыть меню");
  rivet.setAttribute("aria-expanded", "false");
  const pv = mk("div", "fan-preview", fan);
  pv.setAttribute("aria-hidden", "true");

  let focus = 0,
    cur = -1,
    closeTimer;
  const isOpen = () => fan.classList.contains("is-open");

  // «листание»: у выбранной карточки угол 0, следующие веером вниз, пролистанные откидываются вверх
  function layout() {
    const open = isOpen();
    cards.forEach((c, i) => {
      const d = i - focus;
      c.style.setProperty(
        "--a",
        (open ? (d >= 0 ? -d * 14 : -d * 9) : -i * 2) + "deg",
      );
      c.style.zIndex = open && d < 0 ? i : 10 + i;
      c.classList.toggle("is-focus", open && d === 0);
    });
  }
  function showPreview(i) {
    const it = items[i];
    pv.style.setProperty("--c", it.c);
    pv.style.setProperty("--t", it.t);
    pv.innerHTML = `<span class="pv-tag">${it.pms} · ${it.n} / ${it.name}</span>${previews[i]()}<div class="pv-hint">колесо мыши или ↑↓ — листать</div>`;
    pv.querySelectorAll("img").forEach((img) =>
      img.addEventListener("error", () => img.closest(".pv-img").remove()),
    );
    fan.classList.add("has-pv");
  }
  function setOpen(v) {
    fan.classList.toggle("is-open", v);
    rivet.setAttribute("aria-expanded", String(v));
    rivet.setAttribute("aria-label", v ? "Закрыть меню" : "Открыть меню");
    cards.forEach((c) => {
      c.tabIndex = v ? 0 : -1;
    });
    if (v) {
      focus = cur >= 0 ? cur : 0;
      showPreview(focus);
    } else fan.classList.remove("has-pv");
    layout();
  }
  function turn(step) {
    const n = Math.max(0, Math.min(cards.length - 1, focus + step));
    if (n === focus) return;
    focus = n;
    layout();
    showPreview(focus);
  }
  rivet.addEventListener("click", () => setOpen(!isOpen()));
  if (matchMedia("(hover: hover)").matches) {
    fan.addEventListener("mouseenter", () => {
      clearTimeout(closeTimer);
      setOpen(true);
    });
    fan.addEventListener("mouseleave", () => {
      closeTimer = setTimeout(() => setOpen(false), 300);
    });
  }
  cards.forEach((c, i) => {
    c.addEventListener("mouseenter", () => showPreview(i)); // наведение показывает превью, веер не «прыгает»
    c.addEventListener("focus", () => showPreview(i));
    c.addEventListener("click", (e) => {
      e.preventDefault();
      go(i, c);
    });
  });
  // листание колесом мыши
  let acc = 0,
    lock = false;
  fan.addEventListener(
    "wheel",
    (e) => {
      if (!isOpen()) return;
      e.preventDefault();
      acc += e.deltaY;
      if (Math.abs(acc) > 40 && !lock) {
        turn(Math.sign(acc));
        acc = 0;
        lock = true;
        setTimeout(() => (lock = false), 170);
      }
    },
    { passive: false },
  );
  fan.addEventListener("keydown", (e) => {
    if (!isOpen()) return;
    if (e.key === "Escape") {
      setOpen(false);
      rivet.focus();
    } else if (["ArrowDown", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      turn(1);
      cards[focus].focus();
    } else if (["ArrowUp", "ArrowLeft"].includes(e.key)) {
      e.preventDefault();
      turn(-1);
      cards[focus].focus();
    }
  });

  /* ---------- бургер-меню ---------- */
  const btn = mk("button", "bm-btn");
  btn.type = "button";
  btn.setAttribute("aria-label", "Открыть меню");
  btn.setAttribute("aria-expanded", "false");
  btn.innerHTML = "<span></span><span></span><span></span>";
  const bm = mk("div", "bm");
  bm.setAttribute("aria-label", "Меню");
  bm.setAttribute("aria-hidden", "true");
  const list = mk("ul", "bm-list", bm);
  const bmCards = items.map((it, i) => {
    const li = mk("li", "", list),
      a = mk("a", "bm-card", li);
    a.href = "#" + it.ids[0];
    a.tabIndex = -1;
    a.style.cssText = style(it, i) + `;--r:${i % 2 ? 1.2 : -1.6}deg`;
    a.innerHTML = `<span class="bm-n">${it.n}</span><span class="bm-name"><b>${it.name}</b><i>${it.sub}</i></span><span class="bm-go">➜</span>`;
    a.addEventListener("click", (e) => {
      e.preventDefault();
      go(i, a);
    });
    return a;
  });
  const foot = mk("div", "bm-foot", bm);
  foot.innerHTML =
    '<span><span class="dot"></span>available for freelance</span><a href="mailto:hello@example.com">hello@example.com</a>';
  document.body.append(btn, bm, curtain);
  document.body.appendChild(fan);

  function setBM(v) {
    const r = btn.getBoundingClientRect();
    bm.style.setProperty("--bx", r.left + r.width / 2 + "px");
    bm.style.setProperty("--by", r.top + r.height / 2 + "px");
    bm.classList.toggle("open", v);
    btn.classList.toggle("open", v);
    document.documentElement.classList.toggle("bm-lock", v);
    btn.setAttribute("aria-expanded", String(v));
    btn.setAttribute("aria-label", v ? "Закрыть меню" : "Открыть меню");
    bm.setAttribute("aria-hidden", String(!v));
    bmCards.forEach((a) => {
      a.tabIndex = v ? 0 : -1;
    });
  }
  btn.addEventListener("click", () => setBM(!bm.classList.contains("open")));
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && bm.classList.contains("open")) {
      setBM(false);
      btn.focus();
    }
  });
  addEventListener("resize", () => {
    if (
      innerWidth > 1024 &&
      matchMedia("(hover: hover)").matches &&
      bm.classList.contains("open")
    )
      setBM(false);
  });
  afterGo = () => {
    setOpen(false);
    if (bm.classList.contains("open")) setBM(false);
  };

  /* ---------- подсветка текущего раздела ---------- */
  let tick = false;
  function markCurrent() {
    tick = false;
    cur = -1;
    items.forEach((it, i) =>
      it.ids.forEach((id) => {
        const s = document.getElementById(id);
        if (s && s.getBoundingClientRect().top <= innerHeight * 0.45) cur = i;
      }),
    );
    cards.forEach((c, i) => c.classList.toggle("is-current", i === cur));
    bmCards.forEach((c, i) => c.classList.toggle("is-current", i === cur));
  }
  addEventListener(
    "scroll",
    () => {
      if (!tick) {
        tick = true;
        requestAnimationFrame(markCurrent);
      }
    },
    { passive: true },
  );
  markCurrent();
  layout();
})();

// ===== НАВИГАЦИЯ: веер образцов (компьютер) + бургер-меню (телефон, планшет) =====
// Полная замена прежнего кода веера и бургера. Можно подключить отдельным файлом
// (<script src="nav.js" defer></script> после script.js) или вставить в конец script.js на место старого.
(() => {
  // удаляем остатки прежнего меню, если они остались в старом коде
  document
    .querySelectorAll(
      ".fan, .fan-curtain, .bm, .bm-btn, .nv-fan, .nv-curtain, .nv-bm, .nv-burger",
    )
    .forEach((e) => e.remove());
  const BURGER = matchMedia("(max-width: 900px), (hover: none)");
  const items = [
    {
      n: "01",
      name: "Hello",
      sub: "обо мне",
      ids: ["about"],
      c: "#f4f1ea",
      t: "#050505",
      pms: "PMS 7527 C",
    },
    {
      n: "02",
      name: "Story",
      sub: "путь и процесс",
      ids: ["path", "process"],
      c: "#ffb800",
      t: "#050505",
      pms: "PMS 130 C",
    },
    {
      n: "03",
      name: "Work",
      sub: "достижения",
      ids: ["achievements"],
      c: "#050505",
      t: "#f4f1ea",
      pms: "Black 6 C",
      bd: "#f4f1ea",
    },
    {
      n: "04",
      name: "Words",
      sub: "отзывы",
      ids: ["reviews"],
      c: "#ff9aa9",
      t: "#050505",
      pms: "PMS 182 C",
    },
    {
      n: "05",
      name: "Stack",
      sub: "технологии",
      ids: ["tech"],
      c: "#ffffff",
      t: "#050505",
      pms: "Cool Gray 1 C",
    },
    {
      n: "06",
      name: "Labs",
      sub: "лабораторные",
      ids: ["labs"],
      c: "#c9c3b3",
      t: "#050505",
      pms: "Warm Gray 2 C",
    },
    {
      n: "07",
      name: "Contact",
      sub: "написать мне",
      ids: ["contact"],
      c: "#d90025",
      t: "#f4f1ea",
      pms: "PMS 485 C",
      sh: "#f4f1ea",
    },
  ];
  const previews = [
    () =>
      `<div class="pv-row"><div class="pv-img"><img src="ekat_now.jpg" alt=""></div><div class="pv-txt"><h4>Привет, я Екатерина</h4><p>Веб-дизайнер и UI/UX. Рисую сайты, на которые невозможно не посмотреть.</p></div></div>`,
    () =>
      `<div class="pv-line"><i></i><u></u><i></i><u></u><i></i></div><h4>2021 → 2024</h4><p>От первых макетов до 50+ проектов. И как проходит работа с первого созвона до запуска.</p>`,
    () =>
      `<div class="pv-row"><div class="pv-img wide"><img src="fash.jpg" alt=""></div><div class="pv-txt"><h4>Fashion Store Redesign</h4><p>Лучший проект: конверсия в покупку +34%, отказы сократились вдвое.</p></div></div>`,
    () =>
      `<div class="pv-stars">★★★★★</div><p>«Мы получили не картинку, а инструмент, который приносит деньги».</p><p style="margin-top:.6rem;font-weight:700">Анна Смирнова</p>`,
    () =>
      `<div class="pv-big">🎨</div><h4>Figma · legendary</h4><p>7 технологий в коллекционных карточках. Открой пак и собери коллекцию.</p>`,
    () =>
      `<div class="pv-big">🧪</div><h4>6 лабораторных работ</h4><p>Карусель из шести лабораторных: листается по кругу, название работы — ссылка на сайт.</p>`,
    () =>
      `<h4>Let’s work together</h4><p>Есть проект? Напиши мне, отвечу в течение дня.</p><p style="margin-top:.6rem;font-weight:700">hello@example.com</p>`,
  ];
  const mk = (tag, cls, parent) => {
    const e = document.createElement(tag);
    e.className = cls;
    if (parent) parent.appendChild(e);
    return e;
  };
  const style = (it, i) =>
    `--i:${i};--c:${it.c};--t:${it.t};--bd:${it.bd || "#050505"};--sh:${it.sh || "#d90025"}`;

  /* ---------- общий переход: шторка + прокрутка ---------- */
  const curtain = mk("div", "nv-curtain");
  curtain.setAttribute("aria-hidden", "true");
  let busy = false,
    afterGo = () => {};
  function go(i, fromEl) {
    if (busy) return;
    busy = true;
    const it = items[i],
      r = fromEl.getBoundingClientRect();
    fromEl.classList.add("is-picked");
    curtain.style.setProperty("--x", r.left + r.width / 2 + "px");
    curtain.style.setProperty("--y", r.top + r.height / 2 + "px");
    curtain.style.background = it.c;
    curtain.style.setProperty("--t", it.t);
    curtain.innerHTML = `<b>${it.n} / ${it.name}</b>`;
    requestAnimationFrame(() => curtain.classList.add("on"));
    setTimeout(() => {
      if (it.href) {
        location.href = it.href;
        return;
      } // «Labs» открывает отдельную страницу
      const target = document.getElementById(it.ids[0]);
      afterGo(); // закрыть веер / бургер под шторкой
      if (target)
        scrollTo({
          top: target.getBoundingClientRect().top + scrollY,
          behavior: "instant",
        });
      fromEl.classList.remove("is-picked");
      curtain.classList.add("out");
      setTimeout(() => {
        curtain.style.transition = "none";
        curtain.classList.remove("on", "out");
        void curtain.offsetWidth;
        curtain.style.transition = "";
        busy = false;
      }, 450);
    }, 650);
  }

  /* ---------- веер ---------- */
  const fan = mk("nav", "nv-fan");
  fan.setAttribute("aria-label", "Навигация по сайту");
  const cards = items.map((it, i) => {
    const a = mk("a", "nv-card", fan);
    a.href = it.href || "#" + it.ids[0];
    a.tabIndex = -1;
    a.style.cssText = style(it, i);
    a.innerHTML = `<b>${it.n} / ${it.name}</b><span>${it.sub}</span>`;
    return a;
  });
  const label = mk("span", "nv-menu-text", fan);
  label.textContent = "MENU";
  const rivet = mk("button", "nv-rivet", fan);
  rivet.type = "button";
  rivet.textContent = "✦";
  rivet.setAttribute("aria-label", "Открыть меню");
  rivet.setAttribute("aria-expanded", "false");
  const pv = mk("div", "nv-preview", fan);
  pv.setAttribute("aria-hidden", "true");

  let focus = 0,
    cur = -1,
    closeTimer;
  const isOpen = () => fan.classList.contains("is-open");

  // «листание»: у выбранной карточки угол 0, следующие веером вниз, пролистанные откидываются вверх
  function layout() {
    const open = isOpen();
    cards.forEach((c, i) => {
      const d = i - focus;
      c.style.setProperty(
        "--a",
        (open ? (d >= 0 ? -d * 14 : -d * 9) : -i * 2) + "deg",
      );
      c.style.zIndex = open && d < 0 ? i : 10 + i;
      c.classList.toggle("is-focus", open && d === 0);
    });
  }
  function showPreview(i) {
    const it = items[i];
    pv.style.setProperty("--c", it.c);
    pv.style.setProperty("--t", it.t);
    pv.innerHTML = `<span class="pv-tag">${it.pms} · ${it.n} / ${it.name}</span>${previews[i]()}<div class="pv-hint">колесо мыши или ↑↓ — листать</div>`;
    pv.querySelectorAll("img").forEach((img) =>
      img.addEventListener("error", () => img.closest(".pv-img").remove()),
    );
    fan.classList.add("has-pv");
  }
  function setOpen(v) {
    fan.classList.toggle("is-open", v);
    rivet.setAttribute("aria-expanded", String(v));
    rivet.setAttribute("aria-label", v ? "Закрыть меню" : "Открыть меню");
    cards.forEach((c) => {
      c.tabIndex = v ? 0 : -1;
    });
    if (v) {
      focus = 0;
      showPreview(focus);
    } else fan.classList.remove("has-pv");
    layout();
    updateArrows();
  }
  function turn(step) {
    const n = Math.max(0, Math.min(cards.length - 1, focus + step));
    if (n === focus) return;
    focus = n;
    layout();
    showPreview(focus);
    updateArrows();
  }
  function updateArrows() {
    if (typeof up !== "undefined") {
      up.disabled = focus === 0;
      down.disabled = focus === cards.length - 1;
    }
  }
  // стрелки листания (видны при раскрытом веере)
  const arrows = mk("div", "nv-arrows", fan);
  const up = mk("button", "", arrows),
    down = mk("button", "", arrows);
  up.type = down.type = "button";
  up.textContent = "↑";
  down.textContent = "↓";
  up.setAttribute("aria-label", "Предыдущий раздел");
  down.setAttribute("aria-label", "Следующий раздел");
  up.addEventListener("click", () => turn(-1));
  down.addEventListener("click", () => turn(1));
  rivet.addEventListener("click", () => setOpen(!isOpen()));
  {
    fan.addEventListener("mouseenter", () => {
      if (BURGER.matches) return;
      clearTimeout(closeTimer);
      setOpen(true);
    });
    fan.addEventListener("mouseleave", () => {
      closeTimer = setTimeout(() => setOpen(false), 300);
    });
  }
  cards.forEach((c, i) => {
    c.addEventListener("mouseenter", () => showPreview(i)); // наведение показывает превью, веер не «прыгает»
    c.addEventListener("focus", () => showPreview(i));
    c.addEventListener("click", (e) => {
      e.preventDefault();
      go(i, c);
    });
  });
  // листание перетаскиванием вниз/вверх
  let dragY = null;
  fan.addEventListener("pointerdown", (e) => {
    if (isOpen() && e.target !== rivet && !arrows.contains(e.target))
      dragY = e.clientY;
  });
  fan.addEventListener("pointermove", (e) => {
    if (dragY === null) return;
    const dy = e.clientY - dragY;
    if (Math.abs(dy) > 38) {
      turn(Math.sign(dy));
      dragY = e.clientY;
    }
  });
  addEventListener("pointerup", () => {
    dragY = null;
  });
  // листание колесом мыши
  let acc = 0,
    lock = false;
  fan.addEventListener(
    "wheel",
    (e) => {
      if (!isOpen()) return;
      e.preventDefault();
      acc += e.deltaY;
      if (Math.abs(acc) > 40 && !lock) {
        turn(Math.sign(acc));
        acc = 0;
        lock = true;
        setTimeout(() => (lock = false), 170);
      }
    },
    { passive: false },
  );
  fan.addEventListener("keydown", (e) => {
    if (!isOpen()) return;
    if (e.key === "Escape") {
      setOpen(false);
      rivet.focus();
    } else if (["ArrowDown", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      turn(1);
      cards[focus].focus();
    } else if (["ArrowUp", "ArrowLeft"].includes(e.key)) {
      e.preventDefault();
      turn(-1);
      cards[focus].focus();
    }
  });

  /* ---------- бургер-меню ---------- */
  const btn = mk("button", "nv-burger");
  btn.type = "button";
  btn.setAttribute("aria-label", "Открыть меню");
  btn.setAttribute("aria-expanded", "false");
  btn.innerHTML = "<span></span><span></span><span></span>";
  const bm = mk("div", "nv-bm");
  bm.setAttribute("aria-label", "Меню");
  bm.setAttribute("aria-hidden", "true");
  const list = mk("ul", "nv-bm-list", bm);
  const bmCards = items.map((it, i) => {
    const li = mk("li", "", list),
      a = mk("a", "nv-bm-card", li);
    a.href = it.href || "#" + it.ids[0];
    a.tabIndex = -1;
    a.style.cssText = style(it, i) + `;--r:${i % 2 ? 1.2 : -1.6}deg`;
    a.innerHTML = `<span class="nv-bm-n">${it.n}</span><span class="nv-bm-name"><b>${it.name}</b><i>${it.sub}</i></span><span class="nv-bm-go">➜</span>`;
    a.addEventListener("click", (e) => {
      e.preventDefault();
      go(i, a);
    });
    return a;
  });
  const foot = mk("div", "nv-bm-foot", bm);
  foot.innerHTML =
    '<span><span class="dot"></span>available for freelance</span><a href="mailto:hello@example.com">hello@example.com</a>';
  document.body.append(btn, bm, curtain);
  document.body.appendChild(fan);

  function setBM(v) {
    const r = btn.getBoundingClientRect();
    bm.style.setProperty("--bx", r.left + r.width / 2 + "px");
    bm.style.setProperty("--by", r.top + r.height / 2 + "px");
    bm.classList.toggle("open", v);
    btn.classList.toggle("open", v);
    document.documentElement.classList.toggle("nv-lock", v);
    btn.setAttribute("aria-expanded", String(v));
    btn.setAttribute("aria-label", v ? "Закрыть меню" : "Открыть меню");
    bm.setAttribute("aria-hidden", String(!v));
    bmCards.forEach((a) => {
      a.tabIndex = v ? 0 : -1;
    });
  }
  btn.addEventListener("click", () => setBM(!bm.classList.contains("open")));
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && bm.classList.contains("open")) {
      setBM(false);
      btn.focus();
    }
  });
  addEventListener("resize", () => {
    if (!BURGER.matches && bm.classList.contains("open")) setBM(false);
  });
  afterGo = () => {
    setOpen(false);
    if (bm.classList.contains("open")) setBM(false);
  };

  /* ---------- подсветка текущего раздела ---------- */
  let tick = false;
  function markCurrent() {
    tick = false;
    cur = -1;
    items.forEach((it, i) =>
      it.ids.forEach((id) => {
        const s = document.getElementById(id);
        if (s && s.getBoundingClientRect().top <= innerHeight * 0.45) cur = i;
      }),
    );
    cards.forEach((c, i) => c.classList.toggle("is-current", i === cur));
    bmCards.forEach((c, i) => c.classList.toggle("is-current", i === cur));
  }
  addEventListener(
    "scroll",
    () => {
      if (!tick) {
        tick = true;
        requestAnimationFrame(markCurrent);
      }
    },
    { passive: true },
  );
  markCurrent();
  layout();
})();
// ===== Форма → Forminit, живое письмо и анимация «письмо Деду Морозу» =====
// Подключи файлом после script.js: <script src="feedback.js" defer></script>
(() => {
  const FORM_ID = "8l4pvclvm0q"; // ID твоей формы из кабинета Forminit
  const SDK_URL = "https://forminit.com/sdk/v1/forminit.js";

  const box = document.getElementById("feedback");
  const form = document.getElementById("feedback-form");
  if (!box || !form) return;
  const $ = (id) => document.getElementById(id);
  const status = form.querySelector(".fb-status");
  const send = form.querySelector(".fb-send");
  const done = box.querySelector(".fb-done");
  const area = form.elements["fi-text-message"];
  const nameInp = form.elements["fi-sender-fullName"],
    mailInp = form.elements["fi-sender-email"];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const say = (text, isError) => {
    status.textContent = text;
    status.classList.toggle("is-error", !!isError);
  };
  const loading = (v) => {
    send.classList.toggle("is-loading", v);
    send.disabled = v;
  };

  /* ---------- живое письмо ---------- */
  const letter = box.querySelector(".fb-letter");
  $("lt-date").textContent = new Date().toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  function put(node, value, placeholder) {
    const v = value.trim();
    node.textContent = v || placeholder;
    node.classList.toggle("is-ph", !v);
    letter.classList.remove("is-bump");
    void letter.offsetWidth;
    letter.classList.add("is-bump");
  }
  const updName = () => put($("lt-name"), nameInp.value, "твоё имя");
  const updMail = () => put($("lt-email"), mailInp.value, "твоя почта");
  const updText = () => {
    $("fb-count").textContent = area.value.length + " / " + area.maxLength;
    put($("lt-text"), area.value, "Здесь появится текст твоего письма…");
  };
  const updTopic = () => {
    $("lt-topic").textContent = form.querySelector(
      'input[name="fi-radio-topic"]:checked',
    ).value;
  };
  nameInp.addEventListener("input", updName);
  mailInp.addEventListener("input", updMail);
  area.addEventListener("input", updText);
  form
    .querySelectorAll('input[name="fi-radio-topic"]')
    .forEach((r) => r.addEventListener("change", updTopic));
  const refresh = () => {
    updName();
    updMail();
    updText();
    updTopic();
  };
  refresh();

  /* ---------- SDK Forminit ---------- */
  let sdk;
  const loadSdk = () =>
    sdk ||
    (sdk = new Promise((resolve, reject) => {
      if (window.Forminit) return resolve();
      const s = document.createElement("script");
      s.src = SDK_URL;
      s.onload = resolve;
      s.onerror = () => {
        sdk = null;
        reject(new Error("sdk"));
      };
      document.head.appendChild(s);
    }));
  loadSdk().catch(() => {});

  /* ---------- анимация: письмо складывается в конверт и улетает звездой ---------- */
  const fly = document.createElement("div");
  fly.className = "fb-fly";
  fly.setAttribute("aria-hidden", "true");
  fly.innerHTML = `
        <div class="fb-env"><svg class="env-svg" viewBox="0 0 320 230">
            <rect x="6" y="22" width="308" height="202" fill="#b8001f" stroke="#050505" stroke-width="5" stroke-linejoin="round"/>
            <g class="e-flap"><polygon points="6,22 314,22 160,150" fill="#e8e1d2" stroke="#050505" stroke-width="5" stroke-linejoin="round"/></g>
            <g class="e-paper"><rect x="28" y="34" width="264" height="170" fill="#fffdf5" stroke="#050505" stroke-width="5"/>
                <text class="e-from" x="46" y="68" font-family="Caveat, cursive" font-size="26" fill="#1a2b8f"></text>
                <path d="M46 92H274M46 116H274M46 140H220" stroke="#d90025" stroke-width="3" stroke-linecap="round"/></g>
            <polygon points="6,224 6,22 160,150 314,22 314,224" fill="#f4f1ea" stroke="#050505" stroke-width="5" stroke-linejoin="round"/>
            <g class="e-seal"><circle cx="160" cy="150" r="27" fill="#d90025" stroke="#050505" stroke-width="5"/>
                <text x="160" y="161" text-anchor="middle" font-size="30" fill="#f4f1ea">✦</text></g>
        </svg></div>
        <p class="fb-fly-cap"></p><div class="fb-star" aria-hidden="true">★</div>`;
  document.body.appendChild(fly);
  const env = fly.querySelector(".fb-env"),
    cap = fly.querySelector(".fb-fly-cap");

  function sparks(x, y) {
    ["✦", "★", "✧", "❄", "✦", "★", "✧", "❄", "✦", "★"].forEach((m, i) => {
      const s = document.createElement("span");
      s.className = "fb-spark";
      s.textContent = m;
      s.style.left = x + "px";
      s.style.top = y + "px";
      s.style.color = ["#ffb800", "#d90025", "#f4f1ea"][i % 3];
      const a = Math.random() * Math.PI * 2,
        d = 80 + Math.random() * 110;
      s.style.setProperty("--dx", Math.cos(a) * d + "px");
      s.style.setProperty("--dy", Math.sin(a) * d + "px");
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 950);
    });
  }
  function celebrate() {
    // гирлянда вспыхивает бегущей волной
    const gs = [...document.querySelectorAll(".ny-garland")],
      saved = gs.map((g) => g.className);
    gs.forEach((g) => {
      g.classList.remove("mode-steady", "mode-blink");
      g.classList.add("on", "mode-wave", "ny-celebrate");
    });
    setTimeout(
      () =>
        gs.forEach((g, i) => {
          g.className = saved[i];
        }),
      3400,
    );
  }
  async function playSent(name) {
    fly.querySelector(".e-from").textContent = "От: " + (name.trim() || "друг");
    fly.classList.add("on");
    await sleep(450);
    env.classList.add("paper");
    cap.textContent = "Складываю письмо…";
    await sleep(750);
    env.classList.add("slide");
    await sleep(900);
    const flap = fly.querySelector(".e-flap");
    fly.querySelector(".e-seal").before(flap);
    void flap.getBoundingClientRect(); // клапан переезжает НАД листком и закрывается
    env.classList.add("close");
    await sleep(650);
    env.classList.add("seal");
    cap.textContent = "Ставлю печать ✦";
    await sleep(750);
    env.classList.add("fly");
    cap.textContent = "Лечу как можно быстрее…";
    await sleep(950);
    fly.classList.add("star");
    cap.textContent = "Письмо ушло! ✦";
    sparks(innerWidth / 2, innerHeight * 0.2);
    celebrate();
    await sleep(2000);
    fly.classList.remove("on");
    await sleep(450);
    env.className = "fb-env";
    fly.classList.remove("star");
    cap.textContent = "";
    fly.querySelector(".e-paper").before(flap); // клапан снова позади листка для следующего раза
  }

  /* ---------- отправка ---------- */
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    form.classList.add("was-validated");
    if (form.elements._gotcha.value) return; // бот заполнил скрытое поле
    if (!form.checkValidity()) {
      form.reportValidity();
      say("Проверь, пожалуйста, подсвеченные поля.", true);
      return;
    }

    loading(true);
    say("Отправляю…");
    try {
      await loadSdk();
      const formData = new FormData(form);
      formData.delete("_gotcha");
      const { error } = await new window.Forminit().submit(FORM_ID, formData);
      if (error) throw error;
      say("");
      const who = nameInp.value;
      if (!reduce) await playSent(who);
      box.classList.add("is-sent");
      done.hidden = false;
      form.reset();
      form.classList.remove("was-validated");
      refresh();
    } catch (err) {
      box.classList.remove("is-shake");
      void box.offsetWidth;
      box.classList.add("is-shake");
      say(
        err && err.message && err.message !== "sdk"
          ? err.message
          : navigator.onLine === false
            ? "Нет соединения с интернетом. Попробуй ещё раз."
            : "Не удалось отправить сообщение. Попробуй позже.",
        true,
      );
    }
    loading(false);
  });
  $("fb-again").addEventListener("click", () => {
    box.classList.remove("is-sent");
    done.hidden = true;
    say("");
  });
})();
// ===== РАЗДЕЛ «МИНИ-ЛАБОРАТОРИЯ»: всё на jQuery =====
// Подключай ПОСЛЕ библиотеки jQuery:
// <script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
// <script src="jquery-lab.js" defer></script>
$(function () {
  if (!$("#lab").length) return;
  const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;

  /* ---------- 1. Генератор палитр ---------- */
  function hsl2hex(h, s, l) {
    s /= 100;
    l /= 100;
    const k = (n) => (n + h / 30) % 12,
      a = s * Math.min(l, 1 - l);
    const f = (n) =>
      l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    const x = (v) =>
      Math.round(255 * v)
        .toString(16)
        .padStart(2, "0");
    return ("#" + x(f(0)) + x(f(8)) + x(f(4))).toUpperCase();
  }
  function palette() {
    const base = rnd(0, 359);
    $(".jq-sw").each(function (i) {
      const l = rnd(36, 72),
        hex = hsl2hex((base + i * rnd(25, 60)) % 360, rnd(55, 90), l);
      $(this)
        .data("hex", hex)
        .css("background", hex)
        .find(".jq-hex")
        .text(hex)
        .css("color", l > 58 ? "#050505" : "#f4f1ea");
      $(this)
        .stop(true, true)
        .fadeTo(0, 0.15)
        .delay(i * 80)
        .fadeTo(260, 1); // волна появления
    });
  }
  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText)
      return navigator.clipboard.writeText(text).catch(() => fallback(text));
    fallback(text);
  }
  function fallback(text) {
    const $t = $("<textarea>")
      .val(text)
      .css({ position: "fixed", opacity: 0 })
      .appendTo("body");
    $t[0].select();
    document.execCommand("copy");
    $t.remove();
  }
  $(".jq-swatches").on("click", ".jq-sw", function () {
    const hex = $(this).data("hex");
    copy(hex);
    $("#jq-copied")
      .stop(true, true)
      .text("Скопировано " + hex + " ✓")
      .fadeIn(150)
      .delay(1300)
      .fadeOut(300);
  });
  $("#jq-gen").on("click", palette);
  let overPalette = false;
  $("#jq-palette")
    .on("mouseenter", () => {
      overPalette = true;
    })
    .on("mouseleave", () => {
      overPalette = false;
    });
  $(document).on("keydown", (e) => {
    if (
      e.code === "Space" &&
      overPalette &&
      !$(e.target).is("input, textarea, select")
    ) {
      e.preventDefault();
      palette();
    }
  });
  palette();

  /* ---------- 2. Настроение карточки ---------- */
  $(".jq-moods").on("click", ".jq-chip", function () {
    const mood = $(this).data("mood");
    $(".jq-chip").removeClass("is-active");
    $(this).addClass("is-active");
    $(".jq-demo")
      .stop(true, true)
      .fadeTo(120, 0.15, function () {
        $(this)
          .removeClass("mood-bold mood-pastel mood-neon")
          .addClass("mood-" + mood)
          .fadeTo(260, 1);
      });
  });

  /* ---------- 3. Счётчики, которые «накручиваются» при показе ---------- */
  let counted = false;
  function runCounters() {
    const el = $("#jq-counters")[0];
    if (counted || !el) return;
    const r = el.getBoundingClientRect();
    if (r.top > innerHeight * 0.85 || r.bottom < 0) return;
    counted = true;
    $(".jq-count b").each(function () {
      const $b = $(this),
        target = +$b.data("target");
      $({ n: 0 }).animate(
        { n: target },
        {
          duration: 1800,
          easing: "swing",
          step: (now) => $b.text(Math.floor(now)),
          complete: () => $b.text(target + ($b.data("plus") ? "+" : "")),
        },
      );
    });
  }
  $(window).on("scroll resize", runCounters);
  runCounters();

  /* ---------- 4. Конструктор брифа ---------- */
  const $steps = $("#jq-brief .jq-step"),
    last = $steps.length - 1;
  let cur = 0;
  $steps.hide().eq(0).show();
  const chosen = (key) =>
    $steps
      .filter('[data-key="' + key + '"]')
      .find(".jq-tag.is-on")
      .map((_, e) => $(e).data("val"))
      .get();
  function updateNext() {
    $("#jq-next").prop(
      "disabled",
      !(cur < last && $steps.eq(cur).find(".jq-tag.is-on").length),
    );
    $("#jq-back").prop("disabled", cur === 0);
  }
  function summary() {
    const type = chosen("type")[0] || "проект",
      vibe = chosen("vibe").join(", ") || "на твой вкус",
      when = chosen("when")[0] || "сроки обсудим";
    return `Привет! Хочу заказать ${type}. Вайб: ${vibe}. Сроки: ${when}.`;
  }
  function go(n) {
    $steps.eq(cur).stop(true, true).slideUp(220);
    cur = n;
    $steps.eq(cur).stop(true, true).delay(220).slideDown(320);
    $(".jq-bar")
      .stop(true)
      .animate({ width: Math.round((cur / last) * 100) + "%" }, 450);
    $("#jq-stepnum").text(
      cur < last ? "Шаг " + (cur + 1) + " из " + last : "Готово",
    );
    if (cur === last)
      $("#jq-result").hide().text(summary()).delay(500).fadeIn(400);
    $(".jq-nav").toggle(cur < last);
    updateNext();
  }
  $("#jq-brief").on("click", ".jq-tag", function () {
    // делегирование событий
    const $t = $(this),
      $s = $t.closest(".jq-step"),
      max = +$s.data("multi") || 1;
    if (max > 1) {
      if (!$t.hasClass("is-on") && $s.find(".is-on").length >= max) {
        $s.stop(true, true).addClass("jq-shake");
        setTimeout(() => $s.removeClass("jq-shake"), 400);
        return;
      }
      $t.toggleClass("is-on");
    } else {
      $s.find(".jq-tag").removeClass("is-on");
      $t.addClass("is-on");
    }
    updateNext();
  });
  $("#jq-next").on("click", () => go(cur + 1));
  $("#jq-back").on("click", () => go(cur - 1));
  $("#jq-reset").on("click", () => {
    $("#jq-brief .jq-tag").removeClass("is-on");
    $steps.stop(true, true).hide();
    cur = 0;
    $steps.eq(0).slideDown(300);
    $(".jq-bar").stop(true).animate({ width: 0 }, 400);
    $("#jq-stepnum").text("Шаг 1 из " + last);
    $(".jq-nav").show();
    updateNext();
  });
  // «Отправить»: текст попадает в форму обратной связи и в живое письмо
  $("#jq-send").on("click", () => {
    const $msg = $('textarea[name="fi-text-message"]');
    if ($msg.length) {
      $msg.val(summary()).trigger("input");
      const topic =
        {
          лендинг: "Сайт",
          сайт: "Сайт",
          приложение: "Приложение",
          брендинг: "Брендинг",
        }[chosen("type")[0]] || "Другое";
      $('input[name="fi-radio-topic"][value="' + topic + '"]')
        .prop("checked", true)
        .trigger("change");
    }
    const $target = $("#feedback").length ? $("#feedback") : $("#contact");
    $("html").css("scroll-behavior", "auto");
    $("html, body")
      .stop(true)
      .animate({ scrollTop: $target.offset().top - 90 }, 800, () =>
        $("html").css("scroll-behavior", ""),
      );
  });
  updateNext();
});

// ===== Карусель лабораторных: без библиотек, листается по кругу =====
// Вставь в конец script.js (или подключи: <script src="labs-carousel.js" defer></script>)
(() => {
  const root = document.getElementById("labs-carousel");
  if (!root) return;
  const slides = [...root.querySelectorAll(".lc-slide")],
    n = slides.length;
  const dots = [...document.querySelectorAll(".lc-dot")];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let cur = 0,
    timer = null,
    visible = false,
    hovered = false;

  function layout() {
    slides.forEach((s, i) => {
      let d = (((i - cur) % n) + n) % n; // расстояние по кругу
      if (d > n / 2) d -= n; // ... -2, -1, 0, 1, 2, 3
      s.dataset.pos =
        d === 0
          ? "0"
          : d === 1
            ? "1"
            : d === -1
              ? "-1"
              : d > 0
                ? "far-r"
                : "far-l";
      s.setAttribute("aria-hidden", String(d !== 0));
      s.querySelector(".lc-link").tabIndex = d === 0 ? 0 : -1;
    });
    dots.forEach((b, i) => {
      b.classList.toggle("is-active", i === cur);
      if (i === cur) b.setAttribute("aria-current", "true");
      else b.removeAttribute("aria-current");
    });
  }
  const go = (i) => {
    cur = ((i % n) + n) % n;
    layout();
    restart();
  }; // по кругу: после последней снова первая
  const next = () => go(cur + 1),
    prev = () => go(cur - 1);

  // автолистание: только когда карусель на экране и на неё не наведены
  function restart() {
    clearInterval(timer);
    if (reduce || !visible || hovered || document.hidden) return;
    timer = setInterval(next, 5000);
  }
  new IntersectionObserver(
    (es) => {
      visible = es[0].isIntersecting;
      restart();
    },
    { threshold: 0.4 },
  ).observe(root);
  root.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") {
      hovered = true;
      restart();
    }
  });
  root.addEventListener("pointerleave", () => {
    hovered = false;
    restart();
  });
  root.addEventListener("focusin", () => {
    hovered = true;
    restart();
  });
  root.addEventListener("focusout", () => {
    hovered = false;
    restart();
  });
  document.addEventListener("visibilitychange", restart);

  // управление
  root.querySelector(".lc-prev").addEventListener("click", prev);
  root.querySelector(".lc-next").addEventListener("click", next);
  dots.forEach((b, i) => b.addEventListener("click", () => go(i)));
  root.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    }
  });

  // клик по соседней карточке выдвигает её вперёд (ссылку открывает только центральная)
  let dragged = false;
  slides.forEach((s, i) =>
    s.addEventListener("click", (e) => {
      if (dragged) {
        e.preventDefault();
        dragged = false;
        return;
      }
      if (s.dataset.pos !== "0") {
        e.preventDefault();
        go(i);
      }
    }),
  );

  // свайп пальцем или мышью
  let sx = null;
  root.addEventListener("pointerdown", (e) => {
    sx = e.clientX;
    dragged = false;
  });
  root.addEventListener("pointerup", (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx;
    sx = null;
    if (Math.abs(dx) > 50) {
      dragged = true;
      dx < 0 ? next() : prev();
      setTimeout(() => {
        dragged = false;
      }, 50);
    }
  });
  root.addEventListener("pointercancel", () => {
    sx = null;
  });

  layout();
})();
