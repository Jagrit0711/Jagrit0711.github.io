/* Jagrit Sachdev - portfolio interactions */
(function () {
  "use strict";

  /* ── Live IST clock ── */
  var clock = document.getElementById("clock");
  function tickClock() {
    if (!clock) return;
    clock.textContent = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true, timeZone: "Asia/Kolkata"
    }).format(new Date());
  }
  tickClock(); setInterval(tickClock, 1000);

  document.getElementById("year").textContent = new Date().getFullYear();

  /* ── Editor line numbers (decorative, like the reference) ── */
  var gutter = document.getElementById("gutter");
  function fillGutter() {
    if (!gutter) return;
    if (!gutter.firstElementChild) gutter.innerHTML = "<span>1</span>";
    var rowH = gutter.firstElementChild.offsetHeight || 21;
    var need = Math.ceil((document.documentElement.scrollHeight + window.innerHeight) / rowH) + 60;
    if (gutter.childElementCount > 10) {
      var top0 = gutter.children[0].offsetTop;
      var stride = (gutter.lastElementChild.offsetTop - top0) / (gutter.childElementCount - 1);
      if (stride > 4) need = Math.ceil((document.documentElement.scrollHeight + window.innerHeight - top0) / stride) + 60;
    }
    need = Math.max(need, 1600);
    if (gutter.childElementCount < need) {
      var html = "";
      for (var i = gutter.childElementCount + 1; i <= need; i++) html += "<span>" + i + "</span>";
      gutter.insertAdjacentHTML("beforeend", html);
    }
    var eofLn = document.getElementById("eofLn");
    if (eofLn) {
      var realLines = gutter.childElementCount;
      if (stride > 4) realLines = Math.max(1, Math.ceil((document.documentElement.scrollHeight - top0) / stride));
      eofLn.textContent = realLines;
    }
  }
  fillGutter();
  window.addEventListener("load", fillGutter);
  setTimeout(fillGutter, 2500);
  var gutterResizeT;
  window.addEventListener("resize", function () { clearTimeout(gutterResizeT); gutterResizeT = setTimeout(fillGutter, 200); });
  window.addEventListener("scroll", fillGutter, { passive: true });

  /* ── CV button: use the real PDF if he drops one at assets/cv.pdf ── */
  if (/^https?:$/.test(location.protocol)) {
    ["cvBtn", "cvBtn2"].forEach(function (id) {
      var btn = document.getElementById(id);
      if (!btn) return;
      fetch("assets/cv.pdf", { method: "HEAD" }).then(function (r) {
        if (r.ok) { btn.href = "assets/cv.pdf"; btn.setAttribute("download", "Jagrit-Sachdev-CV.pdf"); }
      }).catch(function () {});
    });
  }

  /* ── Reveal on scroll ── */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
    }, { threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ── Scrollspy for Index rail + top tabs ── */
  var indexLinks = document.querySelectorAll(".index a");
  var sections = Array.prototype.map.call(indexLinks, function (a) {
    return document.querySelector(a.getAttribute("href"));
  }).filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          indexLinks.forEach(function (a) {
            a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id);
          });
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ── Top tabs: highlight whichever section is currently in view ── */
  var topTabs = document.querySelectorAll(".topbar__tabs a");
  var tabTargets = Array.prototype.map.call(topTabs, function (a) {
    return document.querySelector(a.getAttribute("href"));
  }).filter(Boolean);
  var tabTicking = false;
  function syncTopTab() {
    var current = tabTargets.length ? tabTargets[0].id : null;
    tabTargets.forEach(function (el) {
      if (el.getBoundingClientRect().top <= 140) current = el.id;
    });
    topTabs.forEach(function (a) {
      var on = a.getAttribute("href") === "#" + current;
      a.classList.toggle("is-active", on);
      if (on) a.scrollIntoView({ block: "nearest", inline: "center" });
    });
    tabTicking = false;
  }
  window.addEventListener("scroll", function () {
    if (!tabTicking) { tabTicking = true; requestAnimationFrame(syncTopTab); }
  }, { passive: true });
  syncTopTab();

  /* ── Project filters ── */
  var filters = document.querySelectorAll(".filter");
  var cards = document.querySelectorAll(".card[data-cat]");
  filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filters.forEach(function (b) { b.classList.remove("is-active"); });
      btn.classList.add("is-active");
      var f = btn.getAttribute("data-filter");
      cards.forEach(function (card) {
        var cats = (card.getAttribute("data-cat") || "").split(/\s+/);
        card.classList.toggle("is-hidden", f !== "all" && cats.indexOf(f) === -1);
      });
    });
  });

  /* ── 3D tilt on project cards (fine pointers only) ── */
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;
  cards.forEach(function (card, i) {
    card.setAttribute("data-idx", ("0" + (i + 1)).slice(-2));
    if (reduceMotion || !finePointer) return;
    card.addEventListener("mousemove", function (e) {
      var r = card.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width;
      var py = (e.clientY - r.top) / r.height;
      card.style.setProperty("--mx", (px * 100) + "%");
      card.style.setProperty("--my", (py * 100) + "%");
      card.style.transform = "rotateX(" + ((0.5 - py) * 10).toFixed(2) + "deg) rotateY(" + ((px - 0.5) * 12).toFixed(2) + "deg)";
    });
    card.addEventListener("mouseleave", function () { card.style.transform = ""; });
  });

  /* ── Generative card covers: seeded art per project, zero images to maintain ── */
  function hashSeed(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  document.querySelectorAll(".card").forEach(function (card) {
    var cv = card.querySelector(".card__canvas");
    if (!cv) return;
    var seedStr = card.getAttribute("data-repo") || card.querySelector("h3").textContent;
    var rnd = mulberry32(hashSeed(seedStr));
    var W = 560, H = 192;
    cv.width = W; cv.height = H;
    var ctx = cv.getContext("2d");
    var style = getComputedStyle(card);
    var c1 = style.getPropertyValue("--c1").trim() || "#FF3D7F";
    var c2 = style.getPropertyValue("--c2").trim() || "#7c3aed";
    var kind = Math.floor(rnd() * 3);
    ctx.lineCap = "round";
    if (kind === 0) {
      var bars = 28, bw = W / bars;
      for (var i = 0; i < bars; i++) {
        var bh = 14 + rnd() * (H - 44);
        ctx.fillStyle = rnd() > 0.72 ? c1 : "rgba(255,255,255," + (0.16 + rnd() * 0.5).toFixed(2) + ")";
        ctx.fillRect(i * bw + 2, H - bh - 12, bw - 4, bh);
      }
    } else if (kind === 1) {
      var pts = [];
      for (var j = 0; j < 26; j++) pts.push([rnd() * W, rnd() * H]);
      ctx.strokeStyle = "rgba(255,255,255,.18)"; ctx.lineWidth = 1;
      for (var k = 0; k < pts.length - 1; k++) {
        if (rnd() > 0.45) { ctx.beginPath(); ctx.moveTo(pts[k][0], pts[k][1]); ctx.lineTo(pts[k + 1][0], pts[k + 1][1]); ctx.stroke(); }
      }
      pts.forEach(function (p) {
        ctx.fillStyle = rnd() > 0.8 ? c1 : "rgba(255,255,255,.75)";
        ctx.beginPath(); ctx.arc(p[0], p[1], rnd() > 0.85 ? 4 : 2, 0, 6.2832); ctx.fill();
      });
      var rp = pts[Math.floor(rnd() * pts.length)];
      ctx.strokeStyle = c2; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(rp[0], rp[1], 13 + rnd() * 10, 0, 6.2832); ctx.stroke();
    } else {
      for (var w = 0; w < 5; w++) {
        ctx.strokeStyle = w === 2 ? c1 : "rgba(255,255,255," + (0.14 + w * 0.05).toFixed(2) + ")";
        ctx.lineWidth = w === 2 ? 3 : 1.6;
        var baseY = 34 + w * 32, amp = 8 + rnd() * 22, ph = rnd() * 6.28, fr = 0.008 + rnd() * 0.012;
        ctx.beginPath();
        for (var x = 0; x <= W; x += 7) {
          var y = baseY + Math.sin(x * fr + ph) * amp + Math.sin(x * fr * 2.7 + ph * 2) * amp * 0.35;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }
  });

  /* ── Live repo stats on cards (GitHub API, no key needed) ── */
  document.querySelectorAll("[data-ghstats]").forEach(function (el) {
    var card = el.closest(".card");
    var repo = card && card.getAttribute("data-repo");
    if (!repo) { el.remove(); return; }
    fetch("https://api.github.com/repos/Jagrit0711/" + repo, { headers: { Accept: "application/vnd.github+json" } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) {
        var days = Math.max(0, Math.round((Date.now() - new Date(d.pushed_at).getTime()) / 86400000));
        var when = days === 0 ? "today" : days + "d ago";
        var bits = ["★ " + d.stargazers_count];
        if (d.forks_count) bits.push("⑂ " + d.forks_count);
        if (d.language) bits.push(d.language);
        bits.push(when);
        el.textContent = bits.join(" · ");
      })
      .catch(function () { el.textContent = "github.com/Jagrit0711/" + repo; });
  });

  /* ── Live GitHub profile stats: followers, repos, total stars ── */
  fetch("https://api.github.com/users/Jagrit0711", { headers: { Accept: "application/vnd.github+json" } })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) {
      var f = document.getElementById("ghFollowers"); if (f) f.textContent = d.followers;
      var rp = document.getElementById("ghRepos"); if (rp) rp.textContent = d.public_repos;
    }).catch(function () {});
  fetch("https://api.github.com/users/Jagrit0711/repos?per_page=100&type=owner", { headers: { Accept: "application/vnd.github+json" } })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (repos) {
      var total = repos.reduce(function (s, repo) { return s + (repo.stargazers_count || 0); }, 0);
      var el = document.getElementById("ghStars"); if (el) el.textContent = total;
    }).catch(function () {});

  /* ── Photo lightbox (only when the photo file actually exists) ── */
  var lightbox = document.getElementById("lightbox");
  var lbImg = document.getElementById("lightboxImg");
  var lbCap = document.getElementById("lightboxCap");
  function closeLb() { lightbox.hidden = true; lbImg.src = ""; }
  document.querySelectorAll(".gallery .photo-slot").forEach(function (fig) {
    var img = fig.querySelector("img");
    if (!img) return;
    img.addEventListener("error", function () { fig.classList.add("is-missing"); });
    fig.addEventListener("click", function () {
      if (fig.classList.contains("is-missing")) return;
      lbImg.src = fig.getAttribute("data-full");
      lbImg.alt = img.alt;
      var cap = fig.querySelector("figcaption");
      lbCap.textContent = cap ? cap.textContent : "";
      lightbox.hidden = false;
      document.getElementById("lightboxClose").focus();
    });
  });
  document.getElementById("lightboxClose").addEventListener("click", closeLb);
  lightbox.addEventListener("click", function (e) { if (e.target === lightbox) closeLb(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !lightbox.hidden) closeLb(); });

  /* ── GitHub contributions: inline SVG for the dark pink theme, tooltips on squares ── */
  var ghChart = document.getElementById("ghChart");
  var ghTip = document.getElementById("ghTip");
  if (ghChart) {
    function inlineSvg(svgText) {
      if (svgText.indexOf("<svg") === -1) throw new Error("no svg");
      ghChart.innerHTML = svgText;
      var svg = ghChart.querySelector("svg");
      svg.setAttribute("role", "img");
      svg.setAttribute("aria-label", "Jagrit Sachdev's GitHub contribution graph for the last 12 months");
      var floatTip = document.createElement("div");
      floatTip.className = "gh-tip-float";
      floatTip.hidden = true;
      document.body.appendChild(floatTip);
      ghChart.querySelectorAll("rect[data-date]").forEach(function (rect) {
        rect.addEventListener("mousemove", function (e) {
          var level = rect.getAttribute("data-score") || "0";
          var date = rect.getAttribute("data-date") || "";
          floatTip.textContent = date + " · activity level " + level + "/4";
          floatTip.hidden = false;
          floatTip.style.left = (e.clientX + 12) + "px";
          floatTip.style.top = (e.clientY + 14) + "px";
        });
        rect.addEventListener("mouseleave", function () { floatTip.hidden = true; });
      });
      if (ghTip) ghTip.textContent = "hover a square for the date. data: ghchart.rshah.org, updated live.";
    }
    function fetchSvg(url) {
      return fetch(url).then(function (r) {
        if (!r.ok) throw new Error("fetch " + r.status);
        return r.text();
      });
    }
    fetchSvg("https://ghchart.rshah.org/FF3D7F/Jagrit0711")
      .then(inlineSvg)
      .catch(function () {
        return fetchSvg("https://api.allorigins.win/raw?url=" + encodeURIComponent("https://ghchart.rshah.org/FF3D7F/Jagrit0711"))
          .then(inlineSvg)
          .catch(function () {
            if (ghTip) ghTip.textContent = "last 12 months of commits, pull requests and issues. full grid: github.com/Jagrit0711";
          });
      });
  }

  /* ══════════ TERMINAL ══════════ */
  var out = document.getElementById("termOut");
  var form = document.getElementById("termForm");
  var input = document.getElementById("termInput");
  var hint = document.getElementById("termHint");
  var termBox = document.getElementById("terminalBox");
  var uptimeEl = document.getElementById("termUptime");
  var cmdsEl = document.getElementById("termCmds");
  var startedAt = Date.now();
  var cmdCount = 0;
  var history = [], histIdx = -1;

  var ASCII =
    "     _       _ _   \n" +
    "    (_) __ _(_) |_ \n" +
    "    | |/ _`_| | __|\n" +
    "    | | (_| | | |_ \n" +
    "    | |\\__,_|_|\\__|\n" +
    "    |_|           ";

  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function print(html) {
    var div = document.createElement("div");
    div.innerHTML = html;
    out.appendChild(div);
    out.scrollTop = out.scrollHeight;
  }
  function printCmd(cmd) { print('<span class="tk-dim">$</span> <span class="tk-cmd">' + esc(cmd) + "</span>"); }

  var COMMANDS = {
    "/help": function () {
      print('<span class="tk-accent">Available commands:</span>\n' +
        '<span class="tk-accent">/about</span>    - who is jagrit\n' +
        '<span class="tk-accent">/projects</span> - featured work\n' +
        '<span class="tk-accent">/skills</span>   - tools of the trade\n' +
        '<span class="tk-accent">/photos</span>   - jump to the fun photos\n' +
        '<span class="tk-accent">/contact</span>  - send a message\n' +
        '<span class="tk-accent">/links</span>    - quick social links\n' +
        '<span class="tk-accent">/whoami</span>   - identity check\n' +
        '<span class="tk-accent">/theme</span>    - toggle color theme\n' +
        '<span class="tk-accent">/history</span>  - command history\n' +
        '<span class="tk-accent">/clear</span>    - clear terminal (Ctrl+L)\n' +
        '<span class="tk-accent">/welcome</span>  - replay welcome message\n' +
        '<span class="tk-accent">/secret</span>   - ???');
    },
    "/about": function () {
      print("Founder & CEO of <b>Zuup</b> (teen-led tech non-profit, 11K+ users) and <b>Zylon Labs</b> (since 2021).\n" +
        "Ran FAR AWAY, India's international youth hackathon. Builds tools that keep Zuup running.\n" +
        "Evaluator, Smart India Hackathon 2026. Intel Student Ambassador. Macropad enjoyer.\n" +
        '<span class="tk-dim">Try <a href="#about">about.sh ↑</a> or /projects</span>');
    },
    "/projects": function () {
      print('<span class="tk-accent">featured work:</span>\n' +
        '• <b>Zuup Auth Gateway</b> - OAuth on Cloudflare Workers. keeps API keys out of your browser.\n' +
        '• <b>Validate</b> - CSV → PDF certs with QR verification\n' +
        '• <b>ZuupOS</b> - AI-native OS. the AI *is* the kernel personality\n' +
        '• <b>Zuuppad</b> - 9×9 macropad, QMK, OLED, rotary encoder\n' +
        '• <b>AI Skill Gap Identifier</b> - published IJRASET 2025. <a href="https://doi.org/10.22214/ijraset.2025.73265" target="_blank" rel="noopener">read the paper ↗</a>\n' +
        '• <b>Padhle Monitor</b> - an AI mom that yells when you open YouTube\n' +
        '<span class="tk-dim"><a href="#work">see all of it ↑</a> · <a href="https://github.com/Jagrit0711?tab=repositories" target="_blank" rel="noopener">59 repos on GitHub ↗</a></span>');
    },
    "/skills": function () {
      print('<span class="tk-accent">languages</span>    Python · TypeScript · JavaScript · C/C++\n' +
        '<span class="tk-accent">web & edge</span>  React · Next.js · Node · Hono · Supabase · Cloudflare Workers\n' +
        '<span class="tk-accent">ai</span>           TensorFlow · OpenCV · agentic systems\n' +
        '<span class="tk-accent">hardware</span>     Raspberry Pi · NodeMCU · QMK · CircuitPython · PCB design\n' +
        '<span class="tk-dim">plus: running workshops, mentoring 100+ interns, and judging hackathons.</span>');
    },
    "/photos": function () {
      print('Taking you to the off-duty gallery - fire trucks, road rollers, a phone hat.\n<span class="tk-dim">(No coding photos. Promise.)</span>');
      document.getElementById("photos").scrollIntoView({ behavior: "smooth" });
    },
    "/contact": function () {
      print('Easiest: <a href="mailto:jagrit@zuup.dev">jagrit@zuup.dev</a> - or use <a href="#contact">the form ↓</a>.\n<span class="tk-dim">Based in Delhi, India (UTC+5:30). Replies faster than CI builds.</span>');
    },
    "/links": function () {
      print('<a href="https://github.com/Jagrit0711" target="_blank" rel="noopener">GitHub ↗</a>  @Jagrit0711\n' +
        '<a href="https://www.linkedin.com/in/jagritsachdev/" target="_blank" rel="noopener">LinkedIn ↗</a>  /in/jagritsachdev\n' +
        '<a href="https://www.instagram.com/byjagrit/" target="_blank" rel="noopener">Instagram ↗</a>  @byjagrit\n' +
        '<a href="https://www.zuup.dev" target="_blank" rel="noopener">Zuup ↗</a>  zuup.dev\n' +
        '<a href="mailto:jagrit@zuup.dev">Email ↗</a>  jagrit@zuup.dev');
    },
    "/socials": function () { COMMANDS["/links"](); },
    "/whoami": function () { print('visitor. (you are currently: browsing jagrit.info like a legend)'); },
    "/theme": function () {
      termBox.classList.toggle("theme-alt");
      print(termBox.classList.contains("theme-alt") ? '<span class="tk-accent">theme: violet hour.</span>' : '<span class="tk-accent">theme: hot pink on point.</span>');
    },
    "/history": function () {
      print(history.length ? history.map(function (h, i) { return "  " + (i + 1) + "  " + esc(h); }).join("\n") : '<span class="tk-dim">no commands yet - this very one will be first.</span>');
    },
    "/clear": function () { out.innerHTML = ""; },
    "/welcome": function () { welcome(); },
    "/secret": function () {
      print("You found it. Congrats, you're now legally obligated to hire Jagrit for something cool.\n" +
        '<span class="tk-dim">…okay, not legally. But still. <a href="#contact">jagrit@zuup.dev</a></span>');
    },
    "/sudo": function () { print('<span class="tk-accent">nice try.</span> this incident will be reported to Jagrit.'); },
    "/exit": function () { print('<span class="tk-dim">there is no leaving. the portfolio is forever. (try /clear)</span>'); },
    "/hello": function () { print("hello yourself. try /projects - I hear the macropad one is great."); },
    "/hi": function () { COMMANDS["/hello"](); }
  };
  var CMD_NAMES = Object.keys(COMMANDS);

  function welcome() {
    print('<span class="tk-ascii">' + esc(ASCII) + "</span>");
    print('<span class="tk-accent">Founder, builder & hardware gremlin</span>');
    print('<span class="tk-dim">Good ' + greeting() + ".</span>");
    print("Type <span class=\"tk-accent\">'/help'</span> to get started.");
    print('<span class="tk-dim">Tab to autocomplete · ↑↓ to browse history</span>');
  }
  function greeting() {
    var h = new Date().toLocaleString("en-US", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" });
    var n = parseInt(h, 10);
    if (isNaN(n)) return "day";
    return n < 12 ? "morning" : n < 17 ? "afternoon" : "evening";
  }

  function run(raw) {
    var cmd = raw.trim();
    if (!cmd) return;
    printCmd(cmd);
    history.push(cmd); histIdx = history.length;
    cmdCount++; cmdsEl.textContent = cmdCount;
    var key = cmd.toLowerCase().split(/\s+/)[0];
    if (key.charAt(0) !== "/") key = "/" + key;
    if (COMMANDS[key]) COMMANDS[key]();
    else print('<span class="tk-accent">command not found:</span> ' + esc(cmd) + '\n<span class="tk-dim">try /help - or just type "help"</span>');
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    run(input.value);
    input.value = "";
    hint.textContent = "try /about";
  });

  input.addEventListener("keydown", function (e) {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (histIdx > 0) { histIdx--; input.value = history[histIdx] || ""; }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (histIdx < history.length) { histIdx++; input.value = history[histIdx] || ""; }
    } else if (e.key === "Tab") {
      e.preventDefault();
      var v = input.value.trim().toLowerCase();
      if (!v) return;
      if (v.charAt(0) !== "/") v = "/" + v;
      var match = CMD_NAMES.filter(function (c) { return c.indexOf(v) === 0; });
      if (match.length === 1) input.value = match[0];
      else if (match.length > 1) { printCmd(input.value); print('<span class="tk-dim">' + match.join("  ") + "</span>"); }
    } else if (e.key === "l" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault(); out.innerHTML = "";
    }
  });

  /* clicking anywhere in the terminal focuses the prompt */
  termBox.addEventListener("click", function (e) {
    if (window.getSelection && String(window.getSelection())) return;
    input.focus();
  });

  /* uptime */
  setInterval(function () {
    var s = Math.floor((Date.now() - startedAt) / 1000);
    uptimeEl.textContent = s < 60 ? s + "s" : Math.floor(s / 60) + "m " + (s % 60) + "s";
  }, 1000);

  welcome();

  /* deep-link: jagrit.info/#terminal + /about auto-runs a command */
  var hashCmd = location.hash.replace("#", "").toLowerCase();
  if (["about", "projects", "skills", "links", "contact"].indexOf(hashCmd) > -1) {
    setTimeout(function () { run("/" + hashCmd); }, 350);
  }

  /* ── Contact form → mailto ── */
  var contactForm = document.getElementById("contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = new FormData(contactForm);
      var subject = (d.get("subject") || "Hello from jagrit.info").toString();
      var body = (d.get("message") || "").toString() +
        "\n\n- " + (d.get("name") || "").toString() + " " + (d.get("lastname") || "").toString() +
        " (" + (d.get("email") || "").toString() + ")";
      window.location.href = "mailto:jagrit@zuup.dev?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    });
  }

  /* ── EOF bar: slides in near the bottom so visitors know the page ends here ── */
  var eofBar = document.getElementById("eofBar");
  var eofClose = document.getElementById("eofClose");
  var eofDismissed = false;
  var eofTicking = false;
  function syncEofBar() {
    if (!eofBar) return;
    var remaining = document.documentElement.scrollHeight - window.scrollY - window.innerHeight;
    if (remaining > 600) eofDismissed = false;
    var show = remaining < 320 && !eofDismissed;
    eofBar.classList.toggle("is-visible", show);
    eofBar.setAttribute("aria-hidden", show ? "false" : "true");
    eofTicking = false;
  }
  window.addEventListener("scroll", function () {
    if (!eofTicking) { eofTicking = true; requestAnimationFrame(syncEofBar); }
  }, { passive: true });
  if (eofClose) eofClose.addEventListener("click", function () { eofDismissed = true; syncEofBar(); });
  if (eofBar) {
    var eofTouchY = null;
    eofBar.addEventListener("touchstart", function (e) { eofTouchY = e.touches[0].clientY; }, { passive: true });
    eofBar.addEventListener("touchend", function (e) {
      if (eofTouchY === null) return;
      if (e.changedTouches[0].clientY - eofTouchY > 40) { eofDismissed = true; syncEofBar(); }
      eofTouchY = null;
    }, { passive: true });
  }
  syncEofBar();
})();
