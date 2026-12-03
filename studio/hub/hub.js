/* Gaming hub on /studio/. Data comes from window.STUDIO_GAMES (studio/hub/games.js). */
(function () {
  "use strict";
  const hub = document.getElementById("hub");
  const games = window.STUDIO_GAMES || [];
  if (!hub || games.length === 0) return;

  const INTERVAL = 6000;
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  const still = () => Boolean(reduced && reduced.matches);
  const stage = hub.querySelector(".hub-stage");
  const copy = hub.querySelector(".hub-copy");
  const list = hub.querySelector(".hub-cards");
  const count = hub.querySelector(".hub-count");
  const bar = hub.querySelector(".hub-progress i");
  const player = document.getElementById("hub-player");
  const frame = player.querySelector("iframe");
  const playerTitle = player.querySelector("strong");
  const playerTab = player.querySelector("a");
  const playerClose = player.querySelector("button");

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const both = (t) => `<span lang="vi">${esc(t.vi)}</span><span lang="en">${esc(t.en)}</span>`;
  // Single quotes: the value also goes inside style="..." attributes.
  const art = (g, kind) => (g[kind] || g.bg ? `url('${g[kind] || g.bg}')` : "none");
  const pad = (n) => String(n).padStart(2, "0");

  let order = games.map((_, i) => i);
  let busy = false;
  // Deep link: #game-<id> opens that game in the hub. A bare #<id> also works when no section on the
  // page already uses that id (#serene-isle, #the-one and #the-ticket point to sections further down).
  const hash = decodeURIComponent(location.hash.slice(1));
  const start = games.findIndex(
    (g) => hash === "game-" + g.id || (hash === g.id && !document.getElementById(g.id)),
  );
  if (hash.startsWith("game-") && start >= 0) hub.scrollIntoView();
  if (start > 0) order = order.slice(start).concat(order.slice(0, start));

  // Cards: one per game, positioned by slot. The current game's card is hidden.
  const cards = games.map(function (g, i) {
    const li = document.createElement("li");
    li.className = "hub-card";
    li.style.setProperty("--tint", g.tint || "#2a2822");
    li.innerHTML =
      `<button type="button"><span class="hub-card-art${g.pixel ? " is-pixel" : ""}" style="background-image:${art(g, "card")}"></span>` +
      `<span class="hub-card-text"><small>${both(g.kind)}</small><strong>${esc(g.title)}</strong></span></button>`;
    li.querySelector("button").addEventListener("click", function () {
      open(i);
    });
    list.append(li);
    return li;
  });

  function setBackdrop(g) {
    const layer = document.createElement("div");
    layer.className = "hub-bg" + (g.pixel ? " is-pixel" : "");
    layer.style.backgroundImage = art(g, "bg");
    layer.style.setProperty("--tint", g.tint || "#15140f");
    stage.replaceChildren(layer);
    hub.setAttribute("aria-label", g.title);
  }
  function renderCopy(g, animate) {
    // A locked game opens on its own code screen, so the button only says a code is needed.
    const lockIcon =
      '<svg class="hub-lock" viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="7" width="10" height="7" rx="1.5"/>' +
      '<path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" fill="none"/></svg>';
    const action = !g.play
      ? `<span class="hub-status">${both(g.status || { vi: "Sắp ra mắt", en: "Coming soon" })}</span>`
      : g.locked
        ? `<span class="hub-status">${lockIcon}${both({ vi: "Đang khoá", en: "Locked" })}</span>` +
          `<button type="button" class="hub-play">${both({ vi: "Nhập mã để chơi", en: "Enter code to play" })}</button>`
        : `<button type="button" class="hub-play">${both({ vi: "Chơi ngay", en: "Play now" })}</button>`;
    copy.classList.remove("is-out");
    copy.innerHTML =
      `<p class="hub-kind">${both(g.kind)}</p>` +
      `<h2 class="hub-title">${esc(g.title)}</h2>` +
      `<p class="hub-blurb">${both(g.blurb)}</p>` +
      `<div class="hub-actions">${action}</div>`;
    Array.from(copy.children).forEach(function (el, i) {
      if (!animate) return;
      el.style.setProperty("--i", i);
      el.classList.add("is-in");
    });
    const play = copy.querySelector(".hub-play");
    if (play) play.addEventListener("click", () => launch(g));
  }
  function layout() {
    order.forEach(function (gameIndex, position) {
      const li = cards[gameIndex];
      li.style.setProperty("--slot", position - 1);
      li.hidden = position === 0;
      li.querySelector("button").tabIndex = position === 0 ? -1 : 0;
    });
    count.innerHTML = `${pad(order[0] + 1)}<span> / ${pad(games.length)}</span>`;
  }
  function preload(i) {
    const g = games[order[i % order.length]];
    if (g && g.bg) new Image().src = g.bg;
  }

  // Timer with pause/resume, so the progress bar and the change stay in step.
  let timer = 0,
    started = 0,
    left = INTERVAL,
    paused = new Set();
  function restartBar() {
    bar.classList.remove("is-running");
    void bar.offsetWidth;
    if (!still()) bar.classList.add("is-running");
  }
  function schedule(reset) {
    clearTimeout(timer);
    if (reset) {
      left = INTERVAL;
      restartBar();
    }
    if (still() || paused.size) return;
    started = performance.now();
    timer = setTimeout(() => open(order[1]), left);
  }
  function pause(reason) {
    if (paused.has(reason)) return;
    if (!paused.size && !still()) {
      clearTimeout(timer);
      left = Math.max(400, left - (performance.now() - started));
    }
    paused.add(reason);
    hub.classList.add("is-paused");
  }
  function resume(reason) {
    if (!paused.delete(reason) || paused.size) return;
    hub.classList.remove("is-paused");
    schedule(false);
  }

  // Bring game i to the front: its card opens into the backdrop.
  function open(i) {
    if (busy || i === order[0]) return;
    const g = games[i];
    const k = order.indexOf(i);
    const card = cards[i].querySelector("button");
    const done = function () {
      order = order.slice(k).concat(order.slice(0, k));
      setBackdrop(g);
      renderCopy(g, !still());
      layout();
      preload(1);
      busy = false;
      schedule(true);
    };
    clearTimeout(timer);
    busy = true;
    const rect = card.getBoundingClientRect();
    if (still() || !rect.width || !card.animate) {
      done();
      return;
    }
    copy.classList.add("is-out");
    const flip = document.createElement("div");
    flip.className = "hub-flip" + (g.pixel ? " is-pixel" : "");
    flip.style.cssText = `left:0;top:0;width:${innerWidth}px;height:${innerHeight}px;background-image:${art(g, "bg")};--tint:${g.tint || "#2a2822"}`;
    if (g.pixel) flip.style.imageRendering = "pixelated";
    document.body.append(flip);
    // FLIP: the full-screen layer starts squeezed onto the card and grows to fill the hub.
    const hubRect = hub.getBoundingClientRect();
    const sx = rect.width / innerWidth,
      sy = rect.height / innerHeight;
    flip.style.transformOrigin = "0 0";
    const animation = flip.animate(
      [
        { transform: `translate(${rect.left}px, ${rect.top}px) scale(${sx}, ${sy})`, borderRadius: `${14 / sx}px / ${14 / sy}px` },
        {
          transform: `translate(${hubRect.left}px, ${Math.max(hubRect.top, 0)}px) scale(${hubRect.width / innerWidth}, ${Math.min(hubRect.height, innerHeight) / innerHeight})`,
          borderRadius: "0px",
        },
      ],
      { duration: 750, easing: "cubic-bezier(.65,0,.35,1)", fill: "forwards" },
    );
    cards[i].style.visibility = "hidden";
    animation.onfinish = function () {
      done();
      cards[i].style.visibility = "";
      requestAnimationFrame(() => flip.remove());
    };
  }
  function step(direction) {
    if (busy) return;
    if (direction > 0) {
      open(order[1]);
      return;
    }
    // Back: the current game returns to the head of the row, the previous one fades in.
    order = [order[order.length - 1]].concat(order.slice(0, -1));
    const g = games[order[0]];
    setBackdrop(g);
    if (!still()) stage.firstChild.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: "ease-out" });
    renderCopy(g, !still());
    layout();
    schedule(true);
  }

  // Play in a full-screen layer; Esc or Đóng returns to the hub.
  function launch(g) {
    playerTitle.textContent = g.title;
    playerTab.href = g.play;
    frame.title = g.title;
    frame.src = g.play;
    pause("player");
    if (player.showModal) player.showModal();
    else player.setAttribute("open", "");
    playerClose.focus();
  }
  // Cleanup runs from our own close paths; the dialog "close" event is only a backup.
  function closePlayer() {
    if (player.open) player.close();
    if (frame.getAttribute("src") === "about:blank") return;
    frame.src = "about:blank";
    resume("player");
    const play = copy.querySelector(".hub-play");
    if (play) play.focus();
  }
  playerClose.addEventListener("click", closePlayer);
  player.addEventListener("cancel", function (e) {
    e.preventDefault();
    closePlayer();
  });
  player.addEventListener("close", closePlayer);

  hub.querySelector("[data-hub-prev]").addEventListener("click", () => step(-1));
  hub.querySelector("[data-hub-next]").addEventListener("click", () => step(1));
  hub.addEventListener("keydown", function (e) {
    if (e.target.closest("input,textarea")) return;
    if (e.key === "ArrowRight") step(1);
    else if (e.key === "ArrowLeft") step(-1);
  });
  hub.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && pause("hover"));
  hub.addEventListener("pointerleave", () => resume("hover"));
  // Keyboard focus pauses (time to read and choose); a mouse click leaves the timer running.
  hub.addEventListener("focusin", function (e) {
    let keyboard = true;
    try {
      keyboard = e.target.matches(":focus-visible");
    } catch (_) {}
    if (keyboard) pause("focus");
  });
  hub.addEventListener("focusout", (e) => !hub.contains(e.relatedTarget) && resume("focus"));
  document.addEventListener("visibilitychange", () => (document.hidden ? pause("hidden") : resume("hidden")));
  if ("IntersectionObserver" in window)
    new IntersectionObserver((entries) => (entries[0].isIntersecting ? resume("offscreen") : pause("offscreen")), {
      threshold: 0.35,
    }).observe(hub);
  if (reduced && reduced.addEventListener) reduced.addEventListener("change", () => schedule(true));

  hub.style.setProperty("--hub-interval", INTERVAL + "ms");
  setBackdrop(games[order[0]]);
  renderCopy(games[order[0]], false);
  layout();
  preload(1);
  setTimeout(() => hub.classList.add("is-live"), 60);
  schedule(true);
})();
