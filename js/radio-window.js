(() => {
  "use strict";
  const config = window.RADIO_CONFIG || {};
  const audio = document.getElementById("sharedAudio");
  const $ = (id) => document.getElementById(id);
  const channelName = "vantix-radio-continuous-player";
  let bus;
  let retryTimer;
  let retryDelay = 3000;
  let wantsPlayback = false;
  let track = { title: config.stationName || "Vantix Radio", artist: "Live broadcast", art: "" };
  const streamUrl = config.streamUrl || "https://broadcast.vyrixhosting.tech/listen/vantix_radio/radio.mp3";
  const logoUrl = new URL(config.logo || "assets/logo.png", location.href).href;
  try { bus = new BroadcastChannel(channelName); } catch (_) { bus = null; }
  document.querySelector("[data-station]").textContent = config.stationName || "Vantix Radio";
  document.documentElement.style.setProperty("--accent", config.accentColor || "#258cff");
  audio.preload = "none";
  audio.playsInline = true;
  audio.setAttribute("webkit-playsinline", "true");
  audio.src = streamUrl;
  try {
    const saved = Number(localStorage.getItem("vantix-radio-volume"));
    if (Number.isFinite(saved) && saved >= 0 && saved <= 1) audio.volume = saved;
  } catch (_) { /* Use the browser default. */ }
  $("playerVolume").value = String(audio.volume);
  $("playerVolume").style.setProperty("--volume-level", `${Math.round(audio.volume * 100)}%`);

  function publish() {
    const state = { type: "state", playing: !audio.paused, volume: audio.volume, title: track.title, artist: track.artist, art: track.art || logoUrl, status: $("playerStatus").textContent, seenAt: Date.now() };
    if (bus) bus.postMessage(state);
    try { localStorage.setItem(`${channelName}:state`, JSON.stringify(state)); } catch (_) { /* BroadcastChannel remains available. */ }
    $("playerToggle").setAttribute("aria-pressed", String(!audio.paused));
    $("playerToggle").setAttribute("aria-label", `${audio.paused ? "Play" : "Pause"} ${config.stationName || "radio"}`);
  }
  function artwork(url) {
    const img = $("playerArtwork");
    img.classList.add("artwork-changing");
    img.onerror = () => { img.onerror = null; img.src = logoUrl; };
    img.onload = () => img.classList.remove("artwork-changing");
    img.src = url || logoUrl;
  }
  function setStatus(message) { $("playerStatus").textContent = message; }
  function play() {
    wantsPlayback = true;
    clearTimeout(retryTimer);
    audio.src = streamUrl;
    setStatus("Connecting to the live stream…");
    audio.load();
    audio.play().then(() => { retryDelay = 3000; }).catch((error) => {
      if (error && error.name === "NotAllowedError") setStatus("Tap the play button to start audio on this device.");
      else { setStatus("Unable to connect. Checking the stream again…"); scheduleRetry(); }
      publish();
    });
  }
  function pause() {
    wantsPlayback = false;
    clearTimeout(retryTimer);
    audio.pause();
    setStatus("Paused");
  }
  function scheduleRetry() {
    if (!wantsPlayback) return;
    clearTimeout(retryTimer);
    retryTimer = setTimeout(() => {
      if (!wantsPlayback) return;
      audio.src = streamUrl;
      audio.load();
      audio.play().catch(() => scheduleRetry());
      retryDelay = Math.min(retryDelay * 2, 30000);
    }, retryDelay);
  }
  $("playerToggle").addEventListener("click", () => audio.paused ? play() : pause());
  $("playerVolume").addEventListener("input", (event) => {
    audio.volume = Number(event.target.value);
    event.target.style.setProperty("--volume-level", `${Math.round(audio.volume * 100)}%`);
    try { localStorage.setItem("vantix-radio-volume", String(audio.volume)); } catch (_) { /* Optional persistence. */ }
    publish();
  });
  function handleMessage(data = {}) {
    if (data.type === "play") play();
    if (data.type === "pause") pause();
    if (data.type === "volume" && Number.isFinite(Number(data.volume))) {
      audio.volume = Math.max(0, Math.min(1, Number(data.volume)));
      $("playerVolume").value = String(audio.volume);
      $("playerVolume").style.setProperty("--volume-level", `${Math.round(audio.volume * 100)}%`);
      try { localStorage.setItem("vantix-radio-volume", String(audio.volume)); } catch (_) { /* Optional persistence. */ }
      publish();
    }
    if (data.type === "focus") window.focus();
  }
  if (bus) bus.addEventListener("message", ({ data = {} }) => handleMessage(data));
  window.addEventListener("storage", (event) => {
    if (event.key !== `${channelName}:message` || !event.newValue) return;
    try { handleMessage(JSON.parse(event.newValue)); } catch (_) { /* Ignore malformed cross-tab messages. */ }
  });
  audio.addEventListener("playing", () => { retryDelay = 3000; setStatus("Live · streaming now"); publish(); });
  audio.addEventListener("waiting", () => setStatus("Buffering the live stream…"));
  audio.addEventListener("stalled", scheduleRetry);
  audio.addEventListener("error", () => {
    const messages = { 1: "Loading was cancelled. Tap play to retry.", 2: "Network interrupted. Reconnecting…", 3: "This browser could not decode the stream.", 4: "The stream URL or format was rejected by this browser." };
    const code = audio.error && audio.error.code;
    setStatus(messages[code] || "Connection failed. Reconnecting…");
    scheduleRetry();
  });
  audio.addEventListener("pause", () => publish());

  async function refresh() {
    if (!config.azuraCastBaseUrl || !config.stationId) return;
    const url = `${String(config.azuraCastBaseUrl).replace(/\/$/, "")}/api/nowplaying_static/${encodeURIComponent(config.stationId)}.json`;
    try {
      const response = await fetch(url, { cache: "no-store" });
      if (!response.ok) throw new Error("Metadata unavailable");
      const data = await response.json();
      const song = data.now_playing?.song || {};
      track = {
        title: typeof song.title === "string" && song.title ? song.title : (config.stationName || "Vantix Radio"),
        artist: typeof song.artist === "string" && song.artist ? song.artist : "Live broadcast",
        art: song.art || data.station?.art ? new URL(song.art || data.station.art, config.azuraCastBaseUrl).href : ""
      };
      $("playerTitle").textContent = track.title;
      $("playerArtist").textContent = track.artist;
      const count = Number(data.listeners?.current ?? 0);
      $("listenerSummary").textContent = Number.isFinite(count) && count > 0 ? `${count.toLocaleString()} listening now` : "Always on air";
      artwork(track.art);
      if ("mediaSession" in navigator && "MediaMetadata" in window) {
        navigator.mediaSession.metadata = new MediaMetadata({ title: track.title, artist: track.artist, album: config.stationName || "Vantix Radio", artwork: [{ src: track.art || logoUrl, sizes: "512x512" }] });
      }
      publish();
    } catch (_) { /* Streaming stays available when metadata is unreachable. */ }
  }
  refresh();
  setInterval(refresh, Math.max(10000, Number(config.metadataRefreshMs) || 15000));
  if ("mediaSession" in navigator) {
    try {
      navigator.mediaSession.setActionHandler("play", play);
      navigator.mediaSession.setActionHandler("pause", pause);
      navigator.mediaSession.setActionHandler("stop", pause);
    } catch (_) { /* Browser may expose a partial Media Session API. */ }
  }
  publish();
  setInterval(publish, 3000);
  if (new URLSearchParams(location.search).get("autoplay") === "1") play();
})();
