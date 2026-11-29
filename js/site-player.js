(() => {
  "use strict";
  const config = window.RADIO_CONFIG || {};
  if (config.accentColor) document.documentElement.style.setProperty("--accent", config.accentColor);
  const script = document.currentScript;
  const root = new URL("../", script.src);
  const popupUrl = new URL("radio-player.html", root);
  const channel = "vantix-radio-continuous-player";
  let bus;
  let popup = null;
  let popupAvailable = false;
  let isPlaying = false;
  let volume = 1;
  let title = config.stationName || "Vantix Radio";
  let artist = "Tap play to start the broadcast";
  let lastArt = "";
  let lastMetadata = "";
  try { bus = new BroadcastChannel(channel); } catch (_) { bus = null; }

  const style = document.createElement("link");
  style.rel = "stylesheet";
  style.href = new URL("../css/shared-player.css", script.src).href;
  document.head.append(style);

  const dock = document.createElement("aside");
  dock.className = "shared-player";
  dock.setAttribute("aria-label", "Continuous radio player");
  dock.innerHTML = `<img class="shared-player-art" alt="" src="${new URL(config.logo || "assets/logo.png", root).href}">
    <div class="shared-player-copy"><span class="shared-player-kicker"><i></i> LIVE RADIO</span><strong class="shared-player-title"></strong><span class="shared-player-artist"></span></div>
    <label class="shared-player-volume"><span aria-hidden="true">◖</span><input type="range" min="0" max="1" step="0.01" value="1" aria-label="Player volume"></label>
    <button class="shared-player-button" type="button" aria-label="Play radio" aria-pressed="false"><span class="shared-player-play">▶</span><span class="shared-player-pause">Ⅱ</span></button>
    <button class="shared-player-open" type="button" aria-label="Open player in a separate tab" title="Open player">↗</button>`;
  document.body.append(dock);
  document.body.classList.add("has-shared-player");
  const playButton = dock.querySelector(".shared-player-button");
  const openButton = dock.querySelector(".shared-player-open");
  const slider = dock.querySelector("input");
  const titleNode = dock.querySelector(".shared-player-title");
  const artistNode = dock.querySelector(".shared-player-artist");
  const art = dock.querySelector(".shared-player-art");

  function updateUI(state = {}) {
    popupAvailable = Number(state.seenAt) > 0 && Date.now() - Number(state.seenAt) < 10000;
    if (typeof state.playing === "boolean") isPlaying = state.playing;
    if (state.title) title = state.title;
    if (state.artist) artist = state.artist;
    if (typeof state.volume === "number") volume = state.volume;
    titleNode.textContent = title;
    const playbackIssue = state.status && /unavailable|failed|interrupted|decode|rejected|tap the play button/i.test(state.status);
    artistNode.textContent = playbackIssue ? state.status : isPlaying ? (artist || "On air · live now") : (artist || "Tap play to start the broadcast");
    document.body.classList.toggle("is-playing", isPlaying);
    const mainLabel = document.getElementById("playLabel");
    if (mainLabel) mainLabel.textContent = isPlaying ? "You're listening" : "Listen live";
    const mainStatus = document.getElementById("playerStatus");
    if (mainStatus && state.status) mainStatus.textContent = state.status;
    playButton.setAttribute("aria-pressed", String(isPlaying));
    playButton.setAttribute("aria-label", `${isPlaying ? "Pause" : "Play"} ${config.stationName || "radio"}`);
    slider.value = String(volume);
    slider.style.setProperty("--volume-level", `${Math.round(volume * 100)}%`);
    if (state.art && state.art !== lastArt) {
      lastArt = state.art;
      art.classList.add("artwork-changing");
      art.onerror = () => { art.onerror = null; art.src = new URL(config.logo || "assets/logo.png", root).href; };
      art.onload = () => art.classList.remove("artwork-changing");
      art.src = state.art;
    }
    if ("mediaSession" in navigator) {
      navigator.mediaSession.playbackState = isPlaying ? "playing" : "paused";
      if ("MediaMetadata" in window && lastMetadata !== `${title}|${artist}|${state.art || ""}`) {
        lastMetadata = `${title}|${artist}|${state.art || ""}`;
        try { navigator.mediaSession.metadata = new MediaMetadata({ title, artist, album: config.stationName || "Vantix Radio", artwork: [{ src: state.art || art.src, sizes: "512x512" }] }); } catch (_) { /* Media metadata is optional. */ }
      }
    }
  }
  function send(message) {
    if (bus) bus.postMessage(message);
    else try { localStorage.setItem(`${channel}:message`, JSON.stringify({ ...message, nonce: Date.now() })); } catch (_) { /* Cross-tab sync may be unavailable. */ }
  }
  function launch() {
    popupUrl.searchParams.set("autoplay", "1");
    popup = window.open(popupUrl.href, "vantixRadioPlayer", matchMedia("(pointer: coarse)").matches ? "" : "popup,width=430,height=760,resizable=yes,scrollbars=yes");
    if (!popup) {
      artistNode.textContent = "Your browser blocked the player tab. Allow pop-ups, then tap play again.";
      return false;
    }
    setTimeout(() => { try { popup.focus(); } catch (_) {} }, 250);
    return true;
  }
  function toggle() {
    if (popupAvailable) {
      send({ type: isPlaying ? "pause" : "play" });
      return;
    }
    if (!popup || popup.closed) {
      launch();
      return;
    }
    send({ type: isPlaying ? "pause" : "play" });
    try { popup.focus(); } catch (_) {}
  }
  playButton.addEventListener("click", toggle);
  openButton.addEventListener("click", () => {
    if (popupAvailable) send({ type: "focus" });
    else if (!popup || popup.closed) launch();
    else try { popup.focus(); } catch (_) {}
  });
  slider.addEventListener("input", () => {
    volume = Number(slider.value);
    slider.style.setProperty("--volume-level", `${Math.round(volume * 100)}%`);
    send({ type: "volume", volume });
  });
  if ("mediaSession" in navigator) {
    try {
      navigator.mediaSession.setActionHandler("play", () => { if (popupAvailable) send({ type: "play" }); else launch(); });
      navigator.mediaSession.setActionHandler("pause", () => send({ type: "pause" }));
      navigator.mediaSession.setActionHandler("stop", () => send({ type: "pause" }));
    } catch (_) { /* Lock screen controls vary by browser. */ }
  }
  if (bus) bus.addEventListener("message", (event) => {
    const data = event.data || {};
    if (data.type === "state") updateUI(data);
  });
  window.addEventListener("storage", (event) => {
    if (event.key !== `${channel}:state` || !event.newValue) return;
    try { updateUI(JSON.parse(event.newValue)); } catch (_) { /* Ignore malformed cross-tab data. */ }
  });

  // The home page keeps its rich player UI, but all playback is delegated to
  // the one persistent audio tab so normal page navigation does not stop it.
  document.addEventListener("click", (event) => {
    const button = event.target.closest("#playButton, #miniPlayButton");
    if (!button) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    toggle();
  }, true);
  const localVolume = document.getElementById("volumeSlider");
  if (localVolume) {
    localVolume.addEventListener("input", (event) => {
      event.stopImmediatePropagation();
      volume = Number(localVolume.value);
      localVolume.style.setProperty("--volume-level", `${Math.round(volume * 100)}%`);
      send({ type: "volume", volume });
      const label = document.getElementById("volumeValue");
      if (label) label.textContent = `${Math.round(volume * 100)}%`;
    }, true);
  }
  updateUI();
  try {
    const savedState = JSON.parse(localStorage.getItem(`${channel}:state`));
    if (savedState) updateUI(savedState);
  } catch (_) { /* Start with the local default state. */ }
})();
