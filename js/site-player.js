(() => {
  "use strict";
  const script = document.currentScript;
  const root = new URL("../", script.src);
  const frame = document.getElementById("siteRouteFrame");
  const config = window.RADIO_CONFIG || {};
  const audio = document.getElementById("radioAudio");
  const supportedRoutes = new Set([
    "/", "/about/", "/schedule/", "/contact/", "/partnerships/",
    "/partnerships/ghostdakid/", "/hosting/", "/discord/"
  ]);

  function normalizedRoute(pathname) {
    if (!pathname.startsWith(root.pathname)) return null;
    let path = `/${pathname.slice(root.pathname.length)}`;
    if (path === "/index.html" || path === "//") path = "/";
    path = path.replace(/index\.html$/, "");
    if (!path.startsWith("/")) path = `/${path}`;
    if (path !== "/" && !path.endsWith("/")) path += "/";
    return supportedRoutes.has(path) ? path : null;
  }

  function currentRoute() {
    const hashRoute = location.hash.match(/^#(\/.*)$/);
    return hashRoute ? hashRoute[1] : "/";
  }

  // Direct links still land in the same persistent site shell. The hash route
  // lets GitHub Pages host this without a server rewrite or a build step.
  if (!frame && !audio && window.top === window.self) {
    const route = normalizedRoute(location.pathname);
    if (route && route !== "/") location.replace(`${root.href}#${route}`);
    return;
  }
  // Route pages are displayed in the main page's frame; never create a second
  // player in that document. The parent page owns the persistent audio node.
  if (window.top !== window.self || !frame || !audio) return;

  const style = document.createElement("link");
  style.rel = "stylesheet";
  style.href = new URL("../css/shared-player.css", script.src).href;
  document.head.append(style);

  const dock = document.createElement("aside");
  dock.className = "shared-player";
  dock.setAttribute("aria-label", "Radio player");
  dock.innerHTML = `<img class="shared-player-art" alt="" src="${new URL(config.logo || "assets/logo.png", root).href}">
    <div class="shared-player-copy"><span class="shared-player-kicker"><i></i> LIVE RADIO</span><strong class="shared-player-title"></strong><span class="shared-player-artist"></span></div>
    <label class="shared-player-volume"><span aria-hidden="true">◖</span><input type="range" min="0" max="1" step="0.01" value="1" aria-label="Player volume"></label>
    <button class="shared-player-button" type="button" aria-label="Play radio" aria-pressed="false"><span class="shared-player-play">▶</span><span class="shared-player-pause">Ⅱ</span></button>`;
  document.body.append(dock);
  const playButton = dock.querySelector(".shared-player-button");
  const slider = dock.querySelector("input");
  const titleNode = dock.querySelector(".shared-player-title");
  const artistNode = dock.querySelector(".shared-player-artist");
  const artworkNode = dock.querySelector(".shared-player-art");
  const rootTitle = document.getElementById("trackTitle");
  const rootArtist = document.getElementById("trackArtist");
  const rootArt = document.getElementById("coverArt");
  const rootPlayButton = document.getElementById("playButton");
  const rootVolume = document.getElementById("volumeSlider");
  let lastArtwork = artworkNode.src;

  function syncPlayer() {
    const playing = !audio.paused && !audio.ended;
    titleNode.textContent = rootTitle?.textContent || config.stationName || "Vantix Radio";
    artistNode.textContent = rootArtist?.textContent || "Live broadcast";
    playButton.setAttribute("aria-pressed", String(playing));
    playButton.setAttribute("aria-label", `${playing ? "Pause" : "Play"} ${config.stationName || "radio"}`);
    document.body.classList.toggle("is-playing", playing);
    if (rootArt?.src && rootArt.src !== lastArtwork) {
      lastArtwork = rootArt.src;
      artworkNode.classList.add("artwork-changing");
      artworkNode.onerror = () => { artworkNode.onerror = null; artworkNode.src = new URL(config.logo || "assets/logo.png", root).href; };
      artworkNode.onload = () => artworkNode.classList.remove("artwork-changing");
      artworkNode.src = lastArtwork;
    }
    const value = Number(rootVolume?.value ?? audio.volume);
    slider.value = String(Number.isFinite(value) ? value : 1);
    slider.style.setProperty("--volume-level", `${Math.round(Number(slider.value) * 100)}%`);
  }

  function toggleAudio() {
    if (audio.paused || audio.ended) {
      if (rootPlayButton) rootPlayButton.click();
      else audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }

  playButton.addEventListener("click", toggleAudio);
  slider.addEventListener("input", () => {
    slider.style.setProperty("--volume-level", `${Math.round(Number(slider.value) * 100)}%`);
    if (rootVolume) {
      rootVolume.value = slider.value;
      rootVolume.dispatchEvent(new Event("input", { bubbles: true }));
    } else audio.volume = Number(slider.value);
  });
  ["playing", "pause", "ended", "volumechange", "waiting", "error"].forEach((name) => audio.addEventListener(name, syncPlayer));
  if (rootTitle && "MutationObserver" in window) new MutationObserver(syncPlayer).observe(rootTitle, { childList: true, characterData: true, subtree: true });
  if (rootArtist && "MutationObserver" in window) new MutationObserver(syncPlayer).observe(rootArtist, { childList: true, characterData: true, subtree: true });
  if (rootArt) rootArt.addEventListener("load", syncPlayer);

  function routeTo(route, push = true) {
    if (!supportedRoutes.has(route)) return;
    if (route === "/") {
      document.body.classList.remove("site-route-active");
      frame.hidden = true;
      frame.removeAttribute("src");
      if (push && location.hash) history.pushState({ route }, "", root.href);
      updateCurrentLinks(route);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    document.body.classList.add("site-route-active");
    frame.hidden = false;
    const target = new URL(route.replace(/^\//, ""), root);
    if (push) history.pushState({ route }, "", `${root.href}#${route}`);
    if (frame.src !== target.href) frame.src = target.href;
    updateCurrentLinks(route);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateCurrentLinks(route) {
    document.querySelectorAll(".topbar nav a").forEach((link) => {
      const path = normalizedRoute(new URL(link.href, location.href).pathname);
      if (path === route) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  function routeClick(event, anchor) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || anchor.target === "_blank") return;
    const targetUrl = new URL(anchor.href, location.href);
    if (targetUrl.origin !== location.origin) return;
    const route = normalizedRoute(targetUrl.pathname);
    if (!route) return;
    event.preventDefault();
    routeTo(route);
  }

  document.addEventListener("click", (event) => {
    const anchor = event.target.closest("a[href]");
    if (anchor) routeClick(event, anchor);
  }, true);

  function resizeFrame() {
    try {
      const doc = frame.contentDocument;
      if (!doc) return;
      doc.querySelectorAll("body > header").forEach((header) => header.remove());
      doc.querySelectorAll("body > .shared-player").forEach((player) => player.remove());
      doc.querySelectorAll('script[src$="site-player.js"]').forEach((playerScript) => playerScript.remove());
      const height = Math.max(window.innerHeight - 82, doc.documentElement.scrollHeight, doc.body.scrollHeight);
      frame.style.height = `${height}px`;
      if (doc.body && "MutationObserver" in window) {
        if (frame._observer) frame._observer.disconnect();
        frame._observer = new MutationObserver(() => requestAnimationFrame(resizeFrame));
        frame._observer.observe(doc.body, { subtree: true, childList: true, attributes: true });
      }
      frame.contentWindow.addEventListener("resize", resizeFrame, { once: true });
      doc.addEventListener("click", (event) => {
        const anchor = event.target.closest("a[href]");
        if (anchor) routeClick(event, anchor);
      }, true);
      doc.documentElement.style.overflowX = "hidden";
    } catch (_) { /* Frame content is same-origin for all local site routes. */ }
  }
  frame.addEventListener("load", resizeFrame);
  window.addEventListener("resize", resizeFrame);
  window.addEventListener("popstate", () => routeTo(currentRoute(), false));
  window.addEventListener("hashchange", () => routeTo(currentRoute(), false));
  playButton.addEventListener("click", () => {});
  syncPlayer();
  setInterval(syncPlayer, 1500);
  routeTo(currentRoute(), false);
})();
