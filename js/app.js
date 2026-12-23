(() => {
  "use strict";
  const C = window.CONFIG, Q = window.QUESTIONS, W = window.WORDS;
  const TOTAL = W.reduce((a, b) => a + b, 0);
  const KEY = "anya-kuldetes-v1";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- állapot ---------- */
  const fresh = () => ({ screen: "start", task: 0, awarded: {}, answers: {}, waiting: {}, hints: {}, asked: {}, retry: {}, timers: {}, choir: [], opened: true });
  const JM = new URLSearchParams(location.search).has("jm"); // játékmester a saját készülékén
  let S = fresh();
  if (!JM) try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && typeof saved === "object") S = Object.assign(fresh(), saved);
  } catch (e) { /* sérült vagy nem elérhető tárhely: új játék */ }
  const save = () => {
    if (JM) return; // a játékmester csak tükrözi a játékos állapotát
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* privát mód */ }
    publishState();
  };

  /* ---------- segédek ---------- */
  // egy feladat részei: a könyveknél három, máshol egy
  const parts = (i) => Q[i].books ? Q[i].books.map((b, k) => ({ id: i + "-" + k, rewards: b.rewards })) : [{ id: String(i), rewards: Q[i].rewards }];
  const isDone = (i) => parts(i).every((p) => S.awarded[p.id]);
  const letters = () => {
    const m = {};
    Q.forEach((_, i) => parts(i).forEach((p) => { if (S.awarded[p.id]) p.rewards.forEach(([l, n]) => (m[n] = l)); }));
    return m;
  };
  const count = () => Object.keys(letters()).length;
  const allDone = () => Q.every((_, i) => isDone(i));

  function board(newOnes = []) {
    const m = letters();
    let n = 0;
    return '<div class="board">' + W.map((len) => '<div class="word" style="--n:' + len + '">' +
      Array.from({ length: len }, () => {
        n++;
        return '<span class="slot' + (newOnes.includes(n) ? " new" : "") + '"><b>' + (m[n] || "") + "</b><i>" + n + "</i></span>";
      }).join("") + "</div>").join("") + "</div>";
  }

  /* ---------- illusztrációk ---------- */
  const sprig = '<svg class="sprig" viewBox="0 0 320 60" aria-hidden="true"><g stroke="#2f6350" stroke-width="2" fill="none" stroke-linecap="round">' +
    '<path d="M10 30 Q90 18 150 30"/><path d="M310 30 Q230 18 170 30"/>' +
    Array.from({ length: 11 }, (_, k) => { const x = 22 + k * 11; return `<path d="M${x} 26l-9-12M${x} 27l-8 13M${320 - x} 26l9-12M${320 - x} 27l8 13"/>`; }).join("") +
    '</g><circle cx="146" cy="34" r="7" fill="#822E35"/><circle cx="174" cy="34" r="7" fill="#822E35"/><path d="M160 10l4 12h12l-10 7 4 12-10-8-10 8 4-12-10-7h12z" fill="#C5A46D"/></svg>';

  const gift = (cls) => `<div class="gift ${cls}" aria-hidden="true"><div class="lid"><span class="bow"></span></div><div class="box"></div><div class="glow"></div></div>`;

  const slice = '<svg viewBox="0 0 100 80" aria-hidden="true"><ellipse cx="50" cy="42" rx="44" ry="32" fill="#b5712f"/><ellipse cx="50" cy="42" rx="37" ry="26" fill="#f0d29a"/><path d="M50 42c0-6 10-6 10 1 0 10-20 12-21-1-1-15 27-19 32-3 4 17-24 28-40 14" fill="none" stroke="#4a2a1a" stroke-width="6" stroke-linecap="round"/></svg>';

  const phonebook = '<svg class="phonebook" viewBox="0 0 220 290" role="img" aria-label="Telefonkönyv romantikus regény borítóján">' +
    '<rect x="14" y="10" width="196" height="272" rx="6" fill="#d9cfb8"/><rect x="8" y="4" width="196" height="272" rx="6" fill="#822E35"/>' +
    '<rect x="20" y="16" width="172" height="248" fill="none" stroke="#C5A46D" stroke-width="2"/>' +
    '<text x="106" y="44" class="pb-s">A SZENVEDÉLY HÍVÓSZÁMA</text><text x="106" y="86" class="pb-t">Telefon-</text><text x="106" y="118" class="pb-t">könyv</text>' +
    '<path d="M106 196c-52-32-44-66-20-66 11 0 18 7 20 15 2-8 9-15 20-15 24 0 32 34-20 66z" fill="#C5A46D"/>' +
    '<path d="M91 147c-4 3-4 9 1 17s12 14 19 16c5 1 9-3 9-6l-9-6-5 4c-5-2-10-8-12-13l4-4-4-9z" fill="#822E35"/>' +
    '<text x="106" y="222" class="pb-s">Több ezer szereplő.</text><text x="106" y="240" class="pb-s">Egyetlen nem válaszol.</text></svg>';

  const fruitBoxes = '<div class="crates">' + ["ALMA", "NARANCS", "VEGYES"].map((l) =>
    `<div class="crate"><svg viewBox="0 0 100 80" aria-hidden="true"><path d="M10 28h80v46H10z" fill="#a9793f"/><path d="M6 16h88v14H6z" fill="#c08f52"/><path d="M10 45h80M10 60h80" stroke="#7d5526" stroke-width="2"/><text x="50" y="57" text-anchor="middle" font-size="30" fill="#F7F2E8">?</text></svg><span>${l}</span></div>`).join("") + "</div>";

  /* ---------- képernyők ---------- */
  let timerTick = null, pendingNew = [];
  const app = $("#app");

  function render(keepScroll) {
    clearInterval(timerTick);
    $("#count").textContent = count() + "/" + TOTAL;
    $("#bar").dataset.screen = S.screen;
    document.body.dataset.screen = S.screen;
    ({ start, task, success, final, reveal }[S.screen] || start)();
    const el = app.firstElementChild;
    if (S.screen !== "start") el.insertAdjacentHTML("beforeend", '<button type="button" class="restart" data-act="restart">Kezdjük elölről</button>');
    if (keepScroll) el.classList.add("still"); else scrollTo(0, 0);
  }

  function start() {
    app.innerHTML = `<section class="screen intro">${sprig}
      <h1>Anya karácsonyi küldetése</h1>
      <p class="sub">10 próbatétel · 17 betű · 1 meglepetés</p>
      <div class="card letter">
        <p>${esc(C.salutation)}</p>
        <p>Idén a Jézuska úgy döntött, hogy nem adja olyan könnyen a karácsonyi ajándékodat.</p>
        <p>Ahhoz, hogy megtudd, mit kapsz, szükséged lesz az irodalmi műveltségedre, az énekhangodra, a logikádra, a kreativitásodra és a humorérzékedre.</p>
        <p>Tíz próbatétel vár rád. Minden sikeresen teljesített feladatért betűket kapsz, amelyekből összeállíthatod a karácsonyi ajándékod nevét.</p>
        <p>Csalni, internetezni és telefonos segítséget kérni tilos.</p>
        <p>A zsűri döntése végleges, de bejglivel befolyásolható.</p>
        <p>Sok sikert!</p>
        <p class="sign">A Jézuska és a családi vizsgabizottság</p>
      </div>
      <button class="btn" data-act="begin">Kezdődjön a játék!</button>
    </section>`;
  }

  const inputKey = (i, k) => i + ":" + k;
  function inputHtml(i, k, def) {
    const v = esc(S.answers[inputKey(i, k)] || "");
    const id = "in" + i + "_" + k;
    return `<label for="${id}">${esc(def.label)}</label>` + (def.long
      ? `<textarea id="${id}" rows="4" data-key="${inputKey(i, k)}">${v}</textarea>`
      : `<input id="${id}" type="text" autocomplete="off" autocorrect="off" spellcheck="false" data-key="${inputKey(i, k)}" value="${v}">`);
  }

  function extraHtml(i) {
    const q = Q[i];
    switch (q.extra) {
      case "curtain": return '<div class="stage" aria-hidden="true"><div class="spot"></div><div class="curtain l"></div><div class="curtain r"></div><div class="valance"></div><span>♪ ♫ ♪</span></div>';
      case "bejgli": return `<div class="slices">${slice}${slice}${slice}</div>`;
      case "phonebook": return phonebook;
      case "family": return '<div class="notes" aria-hidden="true">♪ ★ ♫ ★ ♪</div>';
      case "fruit": return fruitBoxes + timerHtml(i);
      case "timer": return timerHtml(i);
      case "choir": return `<div class="choir">
          <ol class="order">${[0, 1, 2, 3].map((k) => `<li>${S.choir[k] ? `<button type="button" data-act="unpick" data-v="${esc(S.choir[k])}">${esc(S.choir[k])} ✕</button>` : "<span></span>"}</li>`).join("")}</ol>
          <p class="scale"><span>legmélyebb</span><span>legmagasabb</span></p>
          <div class="pool">${q.voices.map((v) => `<button type="button" class="chip" data-act="pick" data-v="${esc(v)}" ${S.choir.includes(v) ? "disabled" : ""}>${esc(v)}</button>`).join("")}</div></div>`;
      case "books": return q.books.map((b, k) => {
        const id = i + "-" + k;
        return `<div class="book${S.awarded[id] ? " ok" : ""}"><h3>${b.name}</h3><p class="emoji">${b.emoji}</p>
          ${inputHtml(i, k, { label: "A regény címe" })}
          ${S.hints[id] && !S.awarded[id] ? `<p class="hint">Segítség: ${esc(b.hint)}</p>` : ""}
          ${S.awarded[id] ? '<p class="okmark">✓ Megfejtve, a betű a helyén van.</p>' : ""}</div>`;
      }).join("");
      default: return "";
    }
  }

  function helpHtml(i) {
    const q = Q[i];
    const open = q.books ? q.books.some((_, k) => !S.hints[i + "-" + k] && !S.awarded[i + "-" + k]) : q.hint && !S.hints[i];
    if (!open) return "";
    return S.asked[i] ? '<p class="notice" role="status">Szóltunk a játékmesternek, hogy segítséget kérsz.</p>'
      : '<button class="btn ghost" data-act="ask">Segítséget kérek</button>';
  }

  function task() {
    const i = S.task, q = Q[i];
    if (isDone(i)) { S.screen = "success"; return success(); }
    const n = q.rewards.length;
    app.innerHTML = `<section class="screen">
      <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${Q.length}" aria-valuenow="${i}"><span style="width:${(i / Q.length) * 100}%"></span></div>
      <p class="meta">${i + 1}. próbatétel a ${Q.length}-ből · ${esc(q.category)}</p>
      <article class="card">
        <h2>${esc(q.title)}</h2>
        <p class="worth">Megszerezhető betűk száma: ${n}</p>
        ${q.quote && i === 6 ? "" : q.text.map((t) => `<p>${esc(t)}</p>`).join("")}
        ${q.quote ? (i === 6 ? `<p>${esc(q.text[0])}</p>` : "") + `<blockquote>${q.quote.map(esc).join("<br>")}</blockquote>` + (i === 6 ? `<p>${esc(q.text[1])}</p>` : "") : ""}
        ${extraHtml(i)}
        ${q.books ? "" : (q.inputs || []).map((d, k) => inputHtml(i, k, d)).join("")}
        ${S.hints[i] && q.hint ? `<p class="hint">Segítség: ${esc(q.hint)}</p>` : ""}
      </article>
      ${helpHtml(i)}
      ${S.retry[i] ? '<p class="notice" role="status">A zsűri szerint még nem az igazi. Próbáld újra!</p>' : ""}
      ${S.waiting[i]
        ? `<div class="wait" role="status"><p>Leadva! Most a játékmester dönt.</p>${C.remote ? "" : '<button class="btn ghost" data-act="gm">Játékmester, rajtad a sor</button>'}</div>`
        : '<button class="btn" data-act="answer">Válaszoltam / Teljesítettem</button>'}
    </section>`;
    if (q.seconds) runTimer(i);
  }

  function success() {
    const i = S.task;
    const got = Q[i].rewards;
    const last = i === Q.length - 1;
    app.innerHTML = `<section class="screen center">
      <p class="meta">${i + 1}. próbatétel teljesítve</p>
      <h2>Sikerült!</h2>
      ${gift("open")}
      <ul class="rewards">${got.map(([l, n]) => `<li><b>${l}</b><span>${n}. hely</span></li>`).join("")}</ul>
      ${board(pendingNew)}
      <p class="total">${count()}/${TOTAL} megszerzett betű</p>
      ${last || allDone()
        ? '<button class="btn" data-act="toFinal">Irány a megfejtés</button>'
        : '<button class="btn" data-act="next">Következő próbatétel</button>'}
    </section>`;
    pendingNew = [];
  }

  function final() {
    if (!allDone()) { S.screen = "task"; return task(); }
    app.innerHTML = `<section class="screen center">${sprig}
      <h2>Mind a ${TOTAL} betű megvan</h2>
      <p>Olvasd össze a három szót, és ha megvan, nyomd meg a gombot.</p>
      ${board()}
      <p class="total">${count()}/${TOTAL} megszerzett betű</p>
      <button class="btn" data-act="reveal">Megfejtettem az ajándékomat!</button>
    </section>`;
  }

  function reveal() {
    if (!allDone()) { S.screen = "task"; return task(); }
    // a megfejtés szövege a betűkből áll össze
    const m = letters();
    let n = 0;
    const words = W.map((len) => Array.from({ length: len }, () => m[++n]).join(""));
    const info = [C.concertDate, C.concertVenue].filter(Boolean);
    app.innerHTML = `<section class="screen center show">
      <div class="lights" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      ${gift("big open")}
      <div class="prize">
        <p class="hooray">${esc(C.congrats)}</p>
        <h1><span>${words[0]}</span> <span>${words[1]}</span></h1>
        <p class="live">LIVE IN CONCERT</p>
        <p class="go">Koncertre mész!</p>
        ${info.length ? `<p class="where">${info.map(esc).join("<br>")}</p>` : ""}
        ${C.artistPhoto ? `<img class="photo" src="${esc(C.artistPhoto)}" alt="" onerror="this.remove()">` : ""}
        <div class="card letter">${C.message.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
        ${C.musicUrl ? `<a class="btn" href="${esc(C.musicUrl)}" target="_blank" rel="noopener noreferrer">Induljon a zene!</a>` : ""}
      </div>
    </section>`;
    setTimeout(confetti, calm.matches ? 0 : 1100);
  }

  /* ---------- időzítő ---------- */
  function timerState(i) {
    return S.timers[i] || (S.timers[i] = { left: Q[i].seconds * 1000, end: 0 });
  }
  const msLeft = (t) => Math.max(0, t.end ? t.end - Date.now() : t.left);
  function timerHtml(i) {
    return `<div class="timer" id="timer"><div class="ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle class="arc" cx="60" cy="60" r="52" pathLength="100"/></svg><output></output></div>
      <p class="tmsg" role="status"></p>
      <div class="row"><button type="button" class="btn small" data-act="tToggle"></button><button type="button" class="btn small ghost" data-act="tReset">Újraindítás</button></div></div>`;
  }
  function runTimer(i) {
    const draw = () => {
      const box = $("#timer");
      if (!box) return clearInterval(timerTick);
      const t = timerState(i), ms = msLeft(t), s = Math.ceil(ms / 1000);
      $("output", box).textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
      $(".arc", box).style.strokeDashoffset = 100 - (ms / (Q[i].seconds * 1000)) * 100;
      $('[data-act="tToggle"]', box).textContent = t.end && ms ? "Szünet" : ms < Q[i].seconds * 1000 && ms ? "Folytatás" : "Indítás";
      $(".tmsg", box).textContent = ms ? "" : "Lejárt az idő! Nem esel ki, fejezd be nyugodtan.";
      if (!ms && t.end) { t.end = 0; t.left = 0; save(); }
    };
    draw();
    timerTick = setInterval(draw, 200);
  }

  /* ---------- ablakok: betűk és játékmester ---------- */
  const modal = $("#modal");
  let gmOpen = false, pin = "";
  function openModal(html) {
    modal.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
    modal.hidden = false;
    document.body.classList.add("locked");
  }
  function closeModal() {
    modal.hidden = true; modal.innerHTML = ""; gmOpen = false; pin = "";
    document.body.classList.remove("locked");
  }

  function showBoard() {
    openModal(`<h2>Eddigi betűim</h2>${board()}<p class="total">${count()}/${TOTAL} megszerzett betű</p><button class="btn" data-act="close">Vissza</button>`);
  }

  function showPin() {
    pin = "";
    openModal(`<h2>Játékmester</h2><p>Add meg a négyjegyű kódot.</p>
      <p class="dots" aria-live="polite">○○○○</p>
      <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, "⌫", 0, "✕"].map((k) => `<button type="button" data-act="key" data-v="${k}">${k}</button>`).join("")}</div>`);
  }
  function pressKey(k) {
    if (k === "✕") return JM ? undefined : closeModal();
    pin = k === "⌫" ? pin.slice(0, -1) : (pin + k).slice(0, 4);
    $(".dots", modal).textContent = "●".repeat(pin.length) + "○".repeat(4 - pin.length);
    if (pin.length === 4) {
      if (pin === String(C.pin)) { gmOpen = true; if (JM) { closeModal(); gmOpen = true; } showGM(); }
      else { pin = ""; $(".dots", modal).textContent = "Nem jó kód"; }
    }
  }

  const rw = (r) => r.map(([l, n]) => `${l} (${n}. hely)`).join(", ");
  const answersOf = (i) => {
    const q = Q[i];
    const rows = (q.books ? q.books.map((b) => b.name) : (q.inputs || []).map((d) => d.label))
      .map((label, k) => [label, S.answers[inputKey(i, k)]]);
    if (q.voices) rows.unshift(["Sorrend", S.choir.join(" → ")]);
    return rows.filter((r) => r[1]);
  };
  const lines = (q) => q.solutionLines ? `<p class="lines">${q.solutionLines.map(esc).join("<br>")}</p>` : "";

  function keyTable() {
    return `<table><thead><tr><th>Feladat</th><th>Megoldás / teljesítési feltétel</th><th>Betű (hely)</th></tr></thead><tbody>${Q.map((q, i) =>
      `<tr><td>${i + 1}. ${esc(q.title)}</td><td>${esc(q.solution)}${lines(q)}</td><td>${rw(q.rewards)}</td></tr>`).join("")}</tbody></table>`;
  }
  function letterList() {
    return Q.flatMap((q, i) => q.rewards.map(([l, n]) => ({ l, n, t: i + 1 }))).sort((a, b) => a.n - b.n);
  }

  function showGM() {
    const playing = S.screen === "task";
    const i = S.task, q = Q[i];
    let current = "<p>Most nincs elbírálandó feladat.</p>";
    if (S.screen === "start") current = "<p>A játék még nem indult el.</p>";
    if (playing) {
      const ans = answersOf(i);
      current = `<h3>${i + 1}. ${esc(q.title)}</h3>
        ${S.asked[i] ? '<p class="notice" role="status"><b>Segítséget kér!</b> A lenti gombbal jelenítheted meg.</p>' : ""}
        <dl><dt>Helyes megoldás</dt><dd>${esc(q.solution)}${lines(q)}</dd>
        <dt>Teljesítési feltétel</dt><dd>${esc(q.condition)}</dd>
        <dt>Jutalombetűk</dt><dd>${rw(q.rewards)}</dd>
        <dt>Beírt válaszok</dt><dd>${ans.length ? ans.map(([a, b]) => `<em>${esc(a)}:</em> ${esc(b)}`).join("<br>") : "Nincs beírva semmi (szóban is jó)."}</dd></dl>`;
      if (q.books) {
        current += q.books.map((b, k) => {
          const id = i + "-" + k;
          return `<div class="gmbook"><p><b>${b.name}:</b> ${esc(b.solution)} · ${rw(b.rewards)}</p>${S.awarded[id] ? '<p class="okmark">✓ Jóváhagyva</p>' :
            `<div class="row"><button class="btn small" data-act="award" data-v="${id}">Helyes, betű jóváhagyása</button><button class="btn small ghost" data-act="hint" data-v="${id}">${S.hints[id] ? "Segítség elrejtése" : "Segítség megjelenítése"}</button></div>`}</div>`;
        }).join("") + '<button class="btn ghost" data-act="retry">Próbálkozzon újra</button>';
      } else {
        current += `<button class="btn" data-act="award" data-v="${i}">Sikeres teljesítés, betűk jóváhagyása</button>
          <button class="btn ghost" data-act="retry">Próbálkozzon újra</button>
          ${q.hint ? `<button class="btn ghost" data-act="hint" data-v="${i}">${S.hints[i] ? "Segítség elrejtése" : "Segítség megjelenítése"}</button><p class="small-note">Segítség: ${esc(q.hint)}</p>` : ""}`;
      }
    }
    const scroll = JM ? scrollY : $(".sheet", modal)?.scrollTop || 0;
    const opened = $$("details", JM ? app : modal).map((d) => d.open);
    const head = JM ? `<p class="link ${live() ? "on" : ""}" role="status">${live() ? "● Kapcsolódva, gép: " + code(player) : "○ Keresem a játékos gépet…"}</p>${others().length > 1 ? `<div class="notice">Több játékos gép van nyitva. Válaszd azt, amelyiknek a kódja a képernyőjén látszik, a többit zárd be.<div class="row">${others().map((id) => `<button class="btn small ${id === player ? "" : "ghost"}" data-act="choose" data-v="${esc(id)}">${esc(code(id))}</button>`).join("")}</div></div>` : ""}` : '<button class="btn ghost" data-act="close">Vissza a játékhoz</button>';
    if (JM && !live()) current = "<p>Nyisd meg a játékot a másik gépen, és hagyd nyitva ezt az oldalt is.</p>";
    const html = `<h2>Játékmesteri nézet</h2>
      ${head}
      ${current}
      <h3>Állás: ${count()}/${TOTAL} betű</h3>
      <ul class="status">${Q.map((x, k) => `<li class="${isDone(k) ? "ok" : ""}">${isDone(k) ? "✓" : "○"} ${k + 1}. ${esc(x.title)}${x.books && !isDone(k) ? ` (${x.books.filter((_, b) => S.awarded[k + "-" + b]).length}/3)` : ""}</li>`).join("")}</ul>
      <details><summary>Teljes megoldókulcs</summary>${keyTable()}
        <table><thead><tr><th>Hely</th><th>Betű</th><th>Feladat</th></tr></thead><tbody>${letterList().map((x) => `<tr><td>${x.n}</td><td>${x.l}</td><td>${x.t}</td></tr>`).join("")}</tbody></table></details>
      <details><summary>Nyomtatás (A4)</summary>
        <button class="btn small" data-act="print" data-v="tasks">A tíz feladat (megoldás nélkül)</button>
        <button class="btn small" data-act="print" data-v="sheet">Üres megfejtőlap</button>
        <button class="btn small" data-act="print" data-v="cards">17 betűkártya</button>
        <button class="btn small" data-act="print" data-v="key">Játékmesteri megoldókulcs</button></details>
      <button class="btn danger" data-act="reset">Játék újraindítása</button>`;
    if (JM) app.innerHTML = `<section class="screen still">${html}</section>`;
    else openModal(html);
    $$("details", JM ? app : modal).forEach((d, k) => (d.open = !!opened[k]));
    if (JM) scrollTo(0, scroll); else $(".sheet", modal).scrollTop = scroll;
  }

  function award(id) {
    if (S.screen !== "task" || S.awarded[id]) return;
    const i = S.task;
    const p = parts(i).find((x) => x.id === id);
    if (!p) return;
    S.awarded[id] = true;
    pendingNew.push(...p.rewards.map((r) => r[1]));
    delete S.retry[i];
    if (isDone(i)) {
      delete S.waiting[i];
      S.screen = "success";
      save(); closeModal(); render();
      return;
    }
    // könyvek: vissza a játékoshoz, hogy lássa a megszerzett betűt
    delete S.waiting[i];
    save(); closeModal(); render(true);
    openModal(`<h2>Új betű!</h2>${board(pendingNew)}<p class="total">${count()}/${TOTAL} megszerzett betű</p><button class="btn" data-act="close">Tovább a könyvekhez</button>`);
    pendingNew = [];
  }

  /* ---------- nyomtatás ---------- */
  function print(kind) {
    const out = $("#print");
    if (kind === "tasks") out.innerHTML = "<h1>Anya karácsonyi küldetése</h1>" + Q.map((q, i) => `<article class="p-task">
        <h2>${i + 1}. ${esc(q.title)}</h2><p><em>${esc(q.category)} · ${q.rewards.length} betű</em></p>
        ${q.text.map((t) => `<p>${esc(t.replace(" Koppints rájuk egymás után.", ""))}</p>`).join("")}
        ${q.quote ? `<blockquote>${q.quote.map(esc).join("<br>")}</blockquote>` : ""}
        ${q.books ? q.books.map((b) => `<p>${b.name}: ${b.emoji}</p><p class="line"></p>`).join("") : ""}
        ${q.voices ? `<p>${q.voices.join(" · ")}</p>` : ""}
        ${q.extra === "fruit" ? "<p>A dobozok feliratai: ALMA · NARANCS · VEGYES</p>" : ""}
        ${(q.inputs || []).map((d) => `<p>${esc(d.label)}:</p><p class="line"></p>${d.long ? '<p class="line"></p><p class="line"></p>' : ""}`).join("")}
      </article>`).join("");
    if (kind === "sheet") {
      let n = 0;
      out.innerHTML = "<h1>Megfejtőlap</h1><p>Írd a megszerzett betűket a számozott helyekre.</p>" +
        W.map((len) => '<div class="p-word">' + Array.from({ length: len }, () => `<span><i>${++n}</i></span>`).join("") + "</div>").join("");
    }
    if (kind === "cards") out.innerHTML = '<div class="p-cards">' + letterList().map((x) =>
      `<div><small>${x.t}. feladat</small><b>${x.l}</b><small>${x.n}. hely</small></div>`).join("") + "</div>";
    if (kind === "key") out.innerHTML = `<h1>Játékmesteri megoldókulcs</h1>${keyTable()}<h2>Segítségek</h2><ul>${Q.map((q, i) =>
      (q.hint ? `<li>${i + 1}. ${esc(q.hint)}</li>` : "") + (q.books ? q.books.map((b) => `<li>${i + 1}. ${b.name}: ${esc(b.hint)}</li>`).join("") : "")).join("")}</ul>`;
    document.fonts.ready.then(() => window.print());
  }
  addEventListener("afterprint", () => ($("#print").innerHTML = ""));

  /* ---------- hóesés és konfetti ---------- */
  function fit(c) {
    const d = Math.min(devicePixelRatio || 1, 2);
    c.width = innerWidth * d; c.height = innerHeight * d;
    const x = c.getContext("2d");
    x.setTransform(d, 0, 0, d, 0, 0);
    return x;
  }
  function snow() {
    const c = $("#snow");
    let x = fit(c);
    addEventListener("resize", () => (x = fit(c)));
    const flakes = Array.from({ length: 45 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.2, v: 0.00025 + Math.random() * 0.0005 }));
    (function frame(t) {
      x.clearRect(0, 0, innerWidth, innerHeight);
      if (!calm.matches) {
        x.fillStyle = document.body.dataset.screen === "reveal" ? "rgba(255,255,255,.6)" : "rgba(197,164,109,.45)";
        flakes.forEach((f) => {
          f.y = (f.y + f.v) % 1;
          x.beginPath(); x.arc((f.x + Math.sin((t || 0) / 2600 + f.r * 5) * 0.012) * innerWidth, f.y * innerHeight, f.r, 0, 7); x.fill();
        });
      }
      requestAnimationFrame(frame);
    })();
  }
  function confetti() {
    if (calm.matches || S.screen !== "reveal") return;
    const c = $("#confetti"), x = fit(c);
    const cols = ["#C5A46D", "#e4c98f", "#F7F2E8", "#a8854c"];
    const bits = Array.from({ length: 160 }, () => ({ x: innerWidth / 2, y: innerHeight * 0.35, vx: (Math.random() - 0.5) * 11, vy: -Math.random() * 11 - 2, a: Math.random() * 7, c: cols[(Math.random() * cols.length) | 0] }));
    const t0 = performance.now();
    (function frame(t) {
      x.clearRect(0, 0, innerWidth, innerHeight);
      if (t - t0 > 5500 || S.screen !== "reveal") return;
      bits.forEach((b) => {
        b.vy += 0.18; b.vx *= 0.99; b.vy = Math.min(b.vy, 3.2); b.x += b.vx; b.y += b.vy; b.a += 0.12;
        x.save(); x.translate(b.x, b.y); x.rotate(b.a); x.fillStyle = b.c; x.fillRect(-4, -2, 8, 4 * Math.abs(Math.sin(b.a)) + 1); x.restore();
      });
      requestAnimationFrame(frame);
    })(t0);
  }

  /* ---------- események ---------- */
  const acts = {
    begin() { S.screen = "task"; save(); render(); },
    answer() { S.waiting[S.task] = true; delete S.retry[S.task]; save(); render(true); },
    next() { if (!isDone(S.task)) return; S.task = Math.min(S.task + 1, Q.length - 1); S.screen = "task"; save(); render(); },
    toFinal() { if (!allDone()) return; S.screen = "final"; save(); render(); },
    reveal() { if (!allDone()) return; S.screen = "reveal"; save(); render(); },
    pick(v) { if (!S.choir.includes(v)) S.choir.push(v); save(); render(true); },
    unpick(v) { S.choir = S.choir.filter((x) => x !== v); save(); render(true); },
    tToggle() {
      const t = timerState(S.task);
      if (t.end) { t.left = msLeft(t); t.end = 0; }
      else { if (!t.left) t.left = Q[S.task].seconds * 1000; t.end = Date.now() + t.left; }
      save(); runTimerAgain();
    },
    tReset() { S.timers[S.task] = { left: Q[S.task].seconds * 1000, end: 0 }; save(); runTimerAgain(); },
    gm: showPin,
    choose(id) { if (!alive(id)) return; player = id; S = Object.assign(fresh(), JSON.parse(players[id].snap)); showGM(); },
    ask() { S.asked[S.task] = true; save(); render(true); },
    restart() { if (confirm("Biztosan elölről kezditek? Az eddig megszerzett betűk törlődnek.")) doReset(); },
    close: closeModal,
    key: pressKey,
    award(id) { if (!gmOpen) return; if (JM) return command("award", id); award(id); },
    retry() { if (!gmOpen) return; if (JM) return command("retry"); doRetry(); closeModal(); },
    hint(id) {
      if (!gmOpen) return;
      const on = !S.hints[id];
      if (JM) return command("hint", id, on);
      doHint(id, on);
      if (on) closeModal(); else showGM();
    },
    print(v) { if (gmOpen) print(v); },
    reset() {
      if (!gmOpen || !confirm("Biztosan újraindítod a játékot? Minden eddigi haladás törlődik.")) return;
      if (JM) return command("reset");
      closeModal(); doReset();
    }
  };
  function doRetry() {
    const i = S.task;
    if (S.screen !== "task") return;
    S.retry[i] = true; delete S.waiting[i]; save(); render(true);
  }
  function doHint(id, on) {
    S.hints[id] = on;
    if (on) delete S.asked[String(id).split("-")[0]];
    save(); render(true);
  }
  function doReset() {
    try { localStorage.removeItem(KEY); } catch (e) { /* nincs mit törölni */ }
    S = fresh(); pendingNew = []; render(); save();
  }
  function runTimerAgain() { clearInterval(timerTick); runTimer(S.task); }

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (b && !b.disabled) acts[b.dataset.act]?.(b.dataset.v);
  });
  document.addEventListener("input", (e) => {
    const k = e.target.dataset?.key;
    if (k) { S.answers[k] = e.target.value; save(); }
  });
  document.addEventListener("keydown", (e) => {
    if (modal.hidden) return;
    if (e.key === "Escape" && !JM) closeModal();
    else if ($(".pad", modal) && (/^\d$/.test(e.key) || e.key === "Backspace")) pressKey(e.key === "Backspace" ? "⌫" : e.key);
  });
  $("#boardBtn").addEventListener("click", showBoard);
  $("#gmBtn").addEventListener("click", () => {
    if (!C.remote || confirm("Ez a képernyő a megoldásokat is mutatja. Ha van külön játékmesteri telefon, azt használd. Mégis megnyitod itt?")) showPin();
  });

  /* ---------- kapcsolat a két készülék között (nyilvános MQTT-közvetítők) ---------- */
  const rand = () => Math.random().toString(36).slice(2, 10);
  let me = rand();
  if (!JM) try { me = localStorage.getItem(KEY + "-id") || me; localStorage.setItem(KEY + "-id", me); } catch (e) { /* privát mód */ }
  const links = [], seen = new Set();
  const players = {}; // a játékmester által látott játékos gépek
  let player = "", lastGm = 0, lastList = "", sendTimer = 0;
  const alive = (id) => !!players[id] && Date.now() - players[id].at < 13000;
  const live = () => alive(player);
  const code = (id) => id.slice(-4).toUpperCase();
  const others = () => Object.keys(players).filter(alive).sort();

  function send(channel, msg) {
    const data = JSON.stringify(msg);
    links.forEach((c) => c.connected && c.publish(C.room + "/" + channel, data));
  }
  function publishState() {
    if (JM || !C.remote) return;
    clearTimeout(sendTimer);
    sendTimer = setTimeout(() => send("state", { from: me, S }), 250);
  }
  function command(type, id, on) { send("cmd", { n: rand(), to: player, type, id, on }); }

  function receive(channel, m) {
    if (JM && channel === "state") {
      const snap = JSON.stringify(m.S), was = alive(m.from), changed = !players[m.from] || players[m.from].snap !== snap;
      players[m.from] = { snap, at: Date.now() };
      if (!live()) player = m.from;
      const list = others().join();
      if (m.from === player) S = Object.assign(fresh(), m.S);
      const redraw = list !== lastList || (m.from === player && (changed || !was));
      lastList = list;
      if (redraw && gmOpen) showGM();
    }
    if (!JM && channel === "cmd") {
      lastGm = Date.now(); dot();
      if (m.type === "hello") return publishState();
      if (m.to !== me || seen.has(m.n)) return;
      seen.add(m.n);
      if (m.type === "award") award(m.id);
      if (m.type === "retry") doRetry();
      if (m.type === "hint") doHint(m.id, !!m.on);
      if (m.type === "reset") { closeModal(); doReset(); }
    }
  }
  // a játékos gépen látszik a saját kódja és hogy van-e játékmester
  function dot() {
    const on = Date.now() - lastGm < 13000, net = links.some((c) => c.connected);
    $("#gmBtn").classList.toggle("on", on);
    $("#linkState").textContent = "Gép: " + code(me) + " · " + (!net ? "nincs hálózati kapcsolat" : on ? "játékmester kapcsolódva" : "játékmesterre vár");
  }

  function connect() {
    if (!C.remote || !window.mqtt) return;
    (C.brokers || []).forEach((url) => {
      const c = window.mqtt.connect(url, { clientId: "akk-" + rand(), reconnectPeriod: 2000, connectTimeout: 8000 });
      links.push(c);
      c.on("connect", () => {
        c.subscribe(C.room + "/" + (JM ? "state" : "cmd"));
        if (JM) command("hello"); else publishState();
      });
      c.on("message", (topic, data) => {
        try { receive(topic.split("/").pop(), JSON.parse(data.toString())); } catch (e) { console.warn(e); }
      });
      c.on("error", () => { /* újrapróbálja */ });
    });
    let was = false;
    if (!JM) dot();
    setInterval(() => {
      if (!JM) return dot();
      command("hello");
      const now = live() + others().join();
      if (was !== now) { was = now; lastList = others().join(); if (gmOpen) showGM(); }
    }, 4000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) { if (JM) command("hello"); else publishState(); } });
  }

  snow();
  if (JM) {
    document.body.classList.add("jm");
    showPin();
  } else render();
  connect();
})();
