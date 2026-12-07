const VIEWS = ["home", "news", "club", "contact"];
const COLOR = "#fbbf24";
const FONT = "italic bold {S}px Georgia, 'Times New Roman', serif";
const W = Math.floor(Math.min(window.innerWidth - 4, 480));
const SW = window.innerWidth;
const SH = window.innerHeight;
/* عرض كارت اللاعب: غيّر 280 لو عايزه أكبر أو أصغر */
const CARD_W = Math.floor(Math.min(280, window.innerWidth * 0.78));
let current = "";

function sizeCanvas(cv, w, h) {
  const dpr = window.devicePixelRatio || 1;
  cv.width = w * dpr;
  cv.height = h * dpr;
  cv.style.width = w + "px";
  cv.style.height = h + "px";
  const c = cv.getContext("2d");
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  return c;
}

/* ===== نقط من كلمة ===== */
function textPoints(text, start, w, h, base, step) {
  step = step || 3;
  const off = document.createElement("canvas");
  off.width = w;
  off.height = h;
  const o = off.getContext("2d");
  o.direction = "ltr";
  o.textAlign = "center";
  o.textBaseline = "alphabetic";
  let size = start;
  do {
    o.font = FONT.replace("{S}", size);
    size -= 1;
  } while (o.measureText(text).width > w - 6 && size > 10);
  o.fillStyle = "#fff";
  o.fillText(text, w / 2, base);
  const d = o.getImageData(0, 0, w, h).data;
  const pts = [];
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      if (d[(y * w + x) * 4 + 3] > 128) pts.push({ x: x, y: y });
    }
  }
  for (let i = pts.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = pts[i]; pts[i] = pts[j]; pts[j] = t;
  }
  return pts;
}

/* ===== كلمة بتتجمع (وممكن تتحول لكلمة تانية) ===== */
/* opt (اختياري): w و h حجم الكانفس، base مكان الخط، step كثافة النقط، r حجم النقطة */
function makeTitle(id, words, switchAt, opt) {
  opt = opt || {};
  const TW = opt.w || W;
  const TH = opt.h || 90;
  const base = opt.base || 70;
  const step = opt.step || 3;
  const rr = opt.r || 0.9;
  const cv = document.getElementById(id);
  const ctx = sizeCanvas(cv, TW, TH);
  const sets = words.map(function (w) { return textPoints(w.t, w.s, TW, TH, base, step); });
  let N = 0;
  sets.forEach(function (s) { if (s.length > N) N = s.length; });
  const ps = [];
  for (let i = 0; i < N; i++) {
    ps.push({
      x: 0, y: 0, delay: 0, speed: 0, r: 1,
      tg: sets.map(function (s) { return s[i % s.length]; })
    });
  }
  let f = 0, tk = 0;

  function reset() {
    f = 0;
    ps.forEach(function (p) {
      p.x = Math.random() * TW;
      p.y = Math.random() * TH;
      p.delay = Math.random() * 20;
      p.speed = 0.09 + Math.random() * 0.07;
      p.r = rr + Math.random() * 0.3;
    });
  }

  function frame(my) {
    if (my !== tk) return;
    ctx.clearRect(0, 0, TW, TH);
    ctx.fillStyle = COLOR;
    if (sets.length > 1 && f === switchAt) {
      ps.forEach(function (p) {
        p.x += (Math.random() - 0.5) * 40;
        p.y += (Math.random() - 0.5) * 40;
        p.delay = f + Math.random() * 15;
      });
    }
    const idx = (sets.length > 1 && f >= switchAt) ? 1 : 0;
    ps.forEach(function (p) {
      if (f > p.delay) {
        const t = p.tg[idx];
        p.x += (t.x - p.x) * p.speed;
        p.y += (t.y - p.y) * p.speed;
        if (Math.abs(t.x - p.x) < 0.3) p.x = t.x;
        if (Math.abs(t.y - p.y) < 0.3) p.y = t.y;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
    f++;
    requestAnimationFrame(function () { frame(my); });
  }

  return {
    start: function () { tk++; const my = tk; reset(); setTimeout(function () { frame(my); }, 250); },
    stop: function () { tk++; }
  };
}

const homeTitle = makeTitle("title", [{ t: "FCB", s: 70 }, { t: "FC Barcelona", s: 64 }], 140);
const newsTitle = makeTitle("newsTitle", [{ t: "NEWS", s: 70 }], 0);
const contactTitle = makeTitle("contactTitle", [{ t: "CONTACT", s: 70 }], 0);
const clubTitle = makeTitle("clubTitle", [{ t: "PLAYERS", s: 70 }], 0);

/* ===== الأخبار =====
   d = التاريخ، t = العنوان، x = الملخص، u = لينك المصدر، s = اسم المصدر
   الخبر الأحدث يتحط فوق (أول سطر). لو مفيش لينك سيب u فاضية "" */
const NEWS_UPDATED = "آخر تحديث: 7 ديسمبر 2026";
const NEWS = [
  {
    d: "7 ديسمبر 2026",
    t: "برشلونة يستضيف مانشستر سيتي الثلاثاء في دوري الأبطال",
    x: "المباراة يوم 8 ديسمبر في كامب نو. برشلونة معاه 12 نقطة وسيتي 10. وهيغيب عن الفريق يامال ودي يونج وتلاتة تانيين، وبيدري وكانسيلو مشكوك في مشاركتهم.",
    u: "https://www.sportsmole.co.uk/football/barcelona/champions-league/predicted-lineups/raphinha-cancelo-pedri-decisions-predicted-barcelona-xi-vs-man-city_610627.html",
    s: "Sports Mole"
  },
  {
    d: "7 ديسمبر 2026",
    t: "فليك يخوض مباراته رقم 50 في دوري الأبطال كمدرب",
    x: "المدرب عنده 36 فوز من 49 مباراة، وممكن يحقق رقم قياسي لأكتر عدد انتصارات في أول 50 مباراة. وبرشلونة فاز على سيتي 5 مرات من 6 لقاءات، منها كل لقاءاته في كامب نو.",
    u: "https://www.sportsmole.co.uk/football/barcelona/champions-league/preview/barcelona-vs-man-city-prediction-team-news-lineups_610623.html",
    s: "Sports Mole"
  },
  {
    d: "5 ديسمبر 2026",
    t: "برشلونة 4-1 سلتا فيجو: الصدارة بلا توقف",
    x: "فوز كبير في كامب نو بأهداف جافي وجوردون وثنائية رافينيا، والفريق بقى متقدم على ريال مدريد بـ 9 نقاط. وده من غير يامال.",
    u: "https://www.fcbarcelona.com/en/football/first-team/news/4619417/fc-barcelona-4-1-celta-vigo-relentless-leaders/featured",
    s: "FC Barcelona"
  },
  {
    d: "5 ديسمبر 2026",
    t: "رافينيا يسجل هدفه رقم 100 مع برشلونة",
    x: "اللاعب البرازيلي وصل للمئة هدف مع النادي بعد ثنائيته قدام سلتا، وبقى عنده 25 هدف في الموسم ده.",
    u: "https://sports.yahoo.com/soccer/articles/barcelona-4-1-celta-vigo-220253045.html",
    s: "Yahoo Sports"
  },
  {
    d: "5 ديسمبر 2026",
    t: "جافي ينهي صيام التهديف بعد أشهر طويلة",
    x: "اللاعب سجل هدف الافتتاح قبل نهاية الشوط الأول، وكان أول هدف ليه من أبريل 2025.",
    u: "https://sports.yahoo.com/soccer/articles/barcelona-4-1-celta-vigo-220253045.html",
    s: "Yahoo Sports"
  },
  {
    d: "3 ديسمبر 2026",
    t: "يامال خارج لحد بعد الكريسماس بسبب إصابة في الفخذ الخلفي",
    x: "النادي أكد إصابة بسيطة في العضلة الخلفية للفخذ اليمنى، وهيغيب عن مانشستر سيتي ومباريات ديسمبر، ويرجع للتدريب بعد إجازة الأعياد.",
    u: "https://sports.yahoo.com/soccer/articles/lamine-yamal-injury-barcelona-lose-230406154.html",
    s: "Yahoo Sports"
  },
  {
    d: "2 ديسمبر 2026",
    t: "فرينكي دي يونج خارج عن مواجهة سيتي بسبب إصابة في السمانة",
    x: "الإصابة حصلت في مباراة ديبورتيفو، وهو ضمن الغايبين عن مباراة الثلاثاء، وفيه احتمال يغيب لحد نهاية السنة.",
    u: "https://sports.yahoo.com/soccer/articles/fc-barcelona-news-2-december-100000270.html",
    s: "Yahoo Sports"
  }
];

const newslist = document.getElementById("newslist");
NEWS.forEach(function (n) {
  const c = document.createElement("div");
  c.className = "nw";
  const d = document.createElement("small");
  d.textContent = n.d;
  const h = document.createElement("h3");
  h.textContent = n.t;
  const p = document.createElement("p");
  p.textContent = n.x;
  c.appendChild(d);
  c.appendChild(h);
  c.appendChild(p);
  if (n.u) {
    const a = document.createElement("a");
    a.href = n.u;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = "المصدر: " + (n.s || "الرابط") + " ←";
    c.appendChild(a);
  }
  newslist.appendChild(c);
});
document.getElementById("nnote").textContent = NEWS_UPDATED;

/* ===== اللاعيبة (المهاجمين الأول) ===== */
/* n = الاسم، p = المركز، no = رقم القميص
   img = صورة اللاعب، video = فيديو اللاعب (الاتنين جنب index.html)
   الترتيب هنا هو الترتيب في الصفحة */
const LINEUP = [
  { n: "Raphinha", p: "ST", no: 11, img: "raphinha.jpg", video: "raphinha.mp4" },
  { n: "Yamal", p: "RW", no: 10, img: "yamal.jpg", video: "yamal.mp4" },
  { n: "Olmo", p: "AM", no: 20, img: "olmo.jpg", video: "olmo.mp4" },
  { n: "Gordon", p: "LW", no: 9, img: "gordon.jpg", video: "gordon.mp4" },
  { n: "De Jong", p: "CM", no: 21, img: "dejong.jpg", video: "dejong.mp4" },
  { n: "Pedri", p: "CM", no: 8, img: "pedri.jpg", video: "pedri.mp4" },
  { n: "E. García", p: "RB", no: 24, img: "egarcia.jpg", video: "egarcia.mp4" },
  { n: "Cubarsí", p: "CB", no: 5, img: "cubarsi.jpg", video: "cubarsi.mp4" },
  { n: "G. Martín", p: "CB", no: 35, img: "martin.jpg", video: "martin.mp4" },
  { n: "Cancelo", p: "LB", no: 2, img: "cancelo.jpg", video: "cancelo.mp4" },
  { n: "J. García", p: "GK", no: 13, img: "garcia.jpg", video: "garcia.mp4" }
];

const plist = document.getElementById("plist");
const modal = document.getElementById("modal");
const mname = document.getElementById("mname");
const mvid = document.getElementById("mvid");
const mempty = document.getElementById("mempty");
const clubVideo = document.getElementById("clubVideo");
const nameLabels = [];

/* الخط الملتوي + السهم: السهم بيتحسب من اتجاه الخط عند نهايته فيكمل نفس الالتواء */
function sepSVG(flip) {
  let P = [[40, 0], [76, 48], [4, 108], [40, 156]];
  if (flip) P = P.map(function (p) { return [80 - p[0], p[1]]; });
  let dx = P[3][0] - P[2][0];
  let dy = P[3][1] - P[2][1];
  const L = Math.sqrt(dx * dx + dy * dy);
  dx /= L; dy /= L;
  function wing(a) {
    const c = Math.cos(a), s = Math.sin(a);
    const rx = dx * c - dy * s;
    const ry = dx * s + dy * c;
    return (P[3][0] - rx * 13).toFixed(1) + "," + (P[3][1] - ry * 13).toFixed(1);
  }
  const d = "M" + P[0].join(" ") + " C " + P[1].join(" ") + ", " + P[2].join(" ") + ", " + P[3].join(" ");
  const tip = P[3][0].toFixed(1) + "," + P[3][1].toFixed(1);
  return '<svg viewBox="0 0 80 164">' +
    '<path d="' + d + '" fill="none" stroke="#fbbf24" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="0.1 9"/>' +
    '<polyline points="' + wing(0.55) + " " + tip + " " + wing(-0.55) + '" fill="none" stroke="#fbbf24" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>';
}

LINEUP.forEach(function (pl, i) {
  const b = document.createElement("button");
  b.className = "pl";
  b.style.width = CARD_W + "px";
  b.innerHTML = '<span class="ph"><em>' + pl.no + '</em>' + (pl.img ? '<img src="' + pl.img + '" alt="" onerror="this.remove()">' : '') + '</span><canvas id="nm' + i + '" class="t" aria-label="' + pl.n + '"></canvas>';
  b.addEventListener("click", function () { openPlayer(i); });
  plist.appendChild(b);
  nameLabels.push(makeTitle("nm" + i, [{ t: pl.n, s: 42 }], 0, { w: CARD_W, h: 56, base: 41, step: 3, r: 1 }));

  if (i < LINEUP.length - 1) {
    const s = document.createElement("div");
    s.className = "sep";
    s.innerHTML = sepSVG(i % 2 === 1);
    plist.appendChild(s);
  }
});

/* ===== فتح وقفل فيديو اللاعب ===== */
function openPlayer(i) {
  const pl = LINEUP[i];
  clubVideo.pause();
  mname.textContent = pl.n;
  modal.classList.add("open");
  if (!pl.video) {
    mvid.style.display = "none";
    mempty.style.display = "block";
    return;
  }
  mvid.style.display = "block";
  mempty.style.display = "none";
  mvid.src = pl.video;
  mvid.play().catch(function () {});
}

function closePlayer(resume) {
  if (!modal.classList.contains("open")) return;
  modal.classList.remove("open");
  mvid.pause();
  mvid.removeAttribute("src");
  mvid.load();
  if (resume && current === "club") clubVideo.play().catch(function () {});
}

document.getElementById("mclose").addEventListener("click", function () { closePlayer(true); });
modal.addEventListener("click", function (e) { if (e.target === modal) closePlayer(true); });

/* ===== صورة الرئيسية: تتجمع ثم تتطاير ===== */
const bgcanvas = document.getElementById("bgcanvas");
const bgimg = document.getElementById("bgimg");
const bctx = sizeCanvas(bgcanvas, SW, SH);
let imgDots = null;
let imgTk = 0;

function startImg() {
  imgTk++;
  const my = imgTk;
  bgimg.style.opacity = 0;
  bgcanvas.style.display = "block";
  if (!imgDots) return;

  const HOLD = 110;
  const FLY = 110;
  const STEP2 = imgDots.step;
  const dots = imgDots.list;
  let frame = 0;
  let burst = false;

  dots.forEach(function (d) {
    d.x = Math.random() * SW;
    d.y = Math.random() * SH;
    d.delay = Math.random() * 60;
    d.speed = 0.05 + Math.random() * 0.04;
    d.vx = 0; d.vy = 0; d.life = 60;
  });

  function loop() {
    if (my !== imgTk) return;
    bctx.clearRect(0, 0, SW, SH);

    if (frame === HOLD && !burst) {
      burst = true;
      bgimg.style.opacity = 1;
      dots.forEach(function (d) {
        const ang = Math.atan2(d.y - SH / 2, d.x - SW / 2) + (Math.random() - 0.5) * 1.2;
        const sp = 2 + Math.random() * 7;
        d.vx = Math.cos(ang) * sp;
        d.vy = Math.sin(ang) * sp;
        d.life = 45 + Math.random() * 55;
      });
    }

    dots.forEach(function (d) {
      if (!burst) {
        if (frame > d.delay) {
          d.x += (d.tx - d.x) * d.speed;
          d.y += (d.ty - d.y) * d.speed;
        }
        bctx.fillStyle = d.c;
        bctx.fillRect(d.x, d.y, STEP2, STEP2);
      } else {
        const a = 1 - (frame - HOLD) / d.life;
        if (a <= 0) return;
        d.x += d.vx;
        d.y += d.vy;
        d.vx *= 1.03;
        d.vy *= 1.03;
        bctx.globalAlpha = a;
        bctx.fillStyle = d.c;
        bctx.fillRect(d.x, d.y, STEP2, STEP2);
      }
    });
    bctx.globalAlpha = 1;

    frame++;
    if (frame < HOLD + FLY) {
      requestAnimationFrame(loop);
    } else {
      bgcanvas.style.display = "none";
    }
  }
  loop();
}

function showImageDirectly() {
  bgimg.style.opacity = 1;
  bgcanvas.style.display = "none";
}

const img = new Image();
img.onerror = function () {};
img.onload = function () {
  try {
    const tmp = document.createElement("canvas");
    tmp.width = SW;
    tmp.height = SH;
    const t = tmp.getContext("2d");
    const sc = Math.max(SW / img.width, SH / img.height);
    const dw = img.width * sc;
    const dh = img.height * sc;
    t.drawImage(img, (SW - dw) / 2, (SH - dh) / 2, dw, dh);
    const px = t.getImageData(0, 0, SW, SH).data;
    const STEP2 = Math.max(4, Math.round(Math.sqrt(SW * SH / 14000)));
    const list = [];
    for (let y = 0; y < SH; y += STEP2) {
      for (let x = 0; x < SW; x += STEP2) {
        const i = (y * SW + x) * 4;
        list.push({ x: 0, y: 0, tx: x, ty: y, c: "rgb(" + px[i] + "," + px[i + 1] + "," + px[i + 2] + ")", delay: 0, speed: 0, vx: 0, vy: 0, life: 60 });
      }
    }
    imgDots = { list: list, step: STEP2 };
    if (current === "home") startImg();
  } catch (e) {
    showImageDirectly();
  }
};
img.src = "barca.jpg";

/* ===== الأغنية ===== */
const song = document.getElementById("song");
const mbtn = document.getElementById("mbtn");
song.volume = 0.6;
song.muted = true;

function setState() { mbtn.className = song.muted ? "off" : "on"; }

function kick() {
  if (current === "home" && song.paused) song.play().catch(function () {});
}
document.addEventListener("touchstart", kick, { once: true });
document.addEventListener("click", kick, { once: true });

mbtn.addEventListener("click", function (e) {
  e.stopPropagation();
  song.muted = !song.muted;
  if (song.paused) song.play().catch(function () {});
  setState();
});

/* ===== التنقل بين الصفحات ===== */
function show(name) {
  if (VIEWS.indexOf(name) < 0) name = "home";
  if (name === current) return;
  closePlayer(false);
  current = name;

  VIEWS.forEach(function (v) {
    document.getElementById(v).classList.toggle("active", v === name);
  });

  homeTitle.stop();
  newsTitle.stop();
  contactTitle.stop();
  clubTitle.stop();
  nameLabels.forEach(function (l) { l.stop(); });
  imgTk++;

  mbtn.style.display = name === "home" ? "flex" : "none";

  if (name === "home") {
    homeTitle.start();
    startImg();
    song.play().catch(function () {});
  } else {
    song.pause();
  }
  if (name === "news") newsTitle.start();
  if (name === "contact") contactTitle.start();
  if (name === "club") {
    clubTitle.start();
    nameLabels.forEach(function (l) { l.start(); });
    clubVideo.play().catch(function () {});
  } else {
    clubVideo.pause();
  }

  document.getElementById(name).scrollTop = 0;
}

window.addEventListener("hashchange", function () {
  show(location.hash.replace("#", ""));
});
show(location.hash.replace("#", "") || "home");
