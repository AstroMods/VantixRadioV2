
(() => {
  "use strict";

  const config = window.RADIO_CONFIG || {};
  const audio = document.getElementById("radioAudio");
  const playButton = document.getElementById("playButton");
  const miniPlayButton = document.getElementById("miniPlayButton");
  if (!audio || !playButton || !miniPlayButton) return;

  const $ = (id) => document.getElementById(id);
  const cleanText = (value, fallback) => typeof value === "string" && value.trim() ? value.trim() : fallback;
  const stationName = cleanText(config.stationName, "Radio");
  const logo = cleanText(config.logo, "assets/logo.png");
  let reconnectDelay = 3000;
  let reconnectTimer;
  let installPrompt;
  let wantsPlayback = false;
  let lastTrack = "";
  let currentTrackKey = "";
  let currentTrackArtwork = "";
  let lastHistorySignature = "";

  function setArtwork(image, candidate) {
    const fallback = new URL(logo, location.href).href;
    let source = candidate || fallback;
    if (image.dataset.failedArtwork === source) source = fallback;
    if (image.src === source) return;
    if (source !== fallback) image.classList.add("artwork-changing");
    image.onerror = () => {
      image.onerror = null;
      image.classList.remove("artwork-changing");
      image.dataset.failedArtwork = source;
      if (image.src !== fallback) image.src = fallback;
    };
    image.onload = () => image.classList.remove("artwork-changing");
    image.src = source;
  }

  function renderHistory(history, nowPlayingKey, nowPlayingArtwork) {
    const list = $("historyList");
    if (!list) return;
    const entries = Array.isArray(history) ? history.slice(0, 5) : [];
    const signature = JSON.stringify({
      nowPlayingKey,
      nowPlayingArtwork,
      entries: entries.map((entry) => ({
        artist: entry.song?.artist || "",
        title: entry.song?.title || "",
        art: entry.song?.art || "",
        played_at: entry.played_at || 0
      }))
    });
    if (signature === lastHistorySignature) return;
    lastHistorySignature = signature;
    list.replaceChildren();
    if (entries.length === 0) {
      const empty = document.createElement("li");
      empty.className = "history-empty";
      empty.textContent = "Recent tracks will appear here when the station is playing.";
      list.append(empty);
      return;
    }

    entries.forEach((entry, index) => {
      const song = entry.song || {};
      const entryKey = `${cleanText(song.artist, stationName).toLowerCase()}|${cleanText(song.title, "Live radio").toLowerCase()}`;
      const row = document.createElement("li");
      row.className = "history-row";
      const number = document.createElement("span");
      number.className = "history-index";
      number.textContent = String(index + 1).padStart(2, "0");
      const art = document.createElement("img");
      art.className = "history-art";
      art.src = entryKey === nowPlayingKey && nowPlayingArtwork
        ? nowPlayingArtwork
        : song.art
        ? new URL(song.art, config.azuraCastBaseUrl || location.href).href
        : new URL(logo, location.href).href;
      art.alt = "";
      art.onerror = () => { art.onerror = null; art.src = new URL(logo, location.href).href; };
      const track = document.createElement("span");
      track.className = "history-track";
      const title = document.createElement("strong");
      title.textContent = cleanText(song.title, "Live radio");
      const artist = document.createElement("span");
      artist.textContent = cleanText(song.artist, stationName);
      track.append(title, artist);
      const time = document.createElement("time");
      time.className = "history-time";
      const playedAt = Number(entry.played_at);
      if (Number.isFinite(playedAt) && playedAt > 0) {
        const timestamp = new Date(playedAt * 1000);
        time.dateTime = timestamp.toISOString();
        const minutesAgo = Math.max(0, Math.floor((Date.now() - timestamp.getTime()) / 60000));
        time.textContent = minutesAgo < 1 ? "Just now" : `${minutesAgo} min ago`;
      } else {
        time.textContent = "Recently";
      }
      row.append(number, art, track, time);
      list.append(row);
    });
  }

  document.title = cleanText(config.pageTitle, `${stationName} — Live`);
  const description = cleanText(config.description, `Listen live to ${stationName}.`);
  const descriptionMeta = document.querySelector('meta[name="description"]');
  if (descriptionMeta) descriptionMeta.content = description;
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.content = document.title;
  const ogDescription = document.querySelector('meta[property="og:description"]');
  if (ogDescription) ogDescription.content = description;
  const ogImage = document.querySelector('meta[property="og:image"]');
  if (ogImage) ogImage.content = new URL(logo, location.href).href;
  document.querySelectorAll('[data-config="stationName"]').forEach((el) => { el.textContent = stationName; });
  document.querySelectorAll('[data-config="stationSubtitle"]').forEach((el) => { el.textContent = cleanText(config.stationSubtitle, "Live radio, wherever you are."); });
  document.querySelectorAll('[data-link="discordInvite"]').forEach((el) => { el.href = cleanText(config.discordInvite, "https://discord.com"); });
  document.documentElement.style.setProperty("--accent", cleanText(config.accentColor, "#258cff"));
  document.documentElement.style.setProperty("--accent-2", cleanText(config.accentSecondary, "#ff6a36"));
  document.querySelectorAll(".brand img, .cover-art, .art-frame img, .mini-art").forEach((img) => { img.src = logo; });
  $("year").textContent = new Date().getFullYear();

  audio.preload = "none";
  audio.playsInline = true;
  audio.src = cleanText(config.streamUrl, "");
  audio.setAttribute("webkit-playsinline", "true");
  try {
    const storedVolume = localStorage.getItem("vantix-radio-volume");
    const savedVolume = storedVolume === null ? 1 : Number(storedVolume);
    if (Number.isFinite(savedVolume) && savedVolume >= 0 && savedVolume <= 1) audio.volume = savedVolume;
    $("volumeSlider").value = String(audio.volume);
  } catch (_) { /* Storage may be unavailable in private browsing. */ }

  function updateVolume() {
    audio.volume = Number($("volumeSlider").value);
    $("volumeSlider").style.setProperty("--volume-level", `${Math.round(audio.volume * 100)}%`);
    $("volumeValue").textContent = `${Math.round(audio.volume * 100)}%`;
    try { localStorage.setItem("vantix-radio-volume", String(audio.volume)); } catch (_) { /* Storage may be unavailable. */ }
  }
  $("volumeSlider").addEventListener("input", updateVolume);
  updateVolume();

  function setStatus(message) {
    $("playerStatus").textContent = message;
    $("miniStatus").textContent = message;
  }

  function setPlaying(playing) {
    document.body.classList.toggle("is-playing", playing);
    playButton.setAttribute("aria-pressed", String(playing));
    playButton.setAttribute("aria-label", `${playing ? "Pause" : "Play"} ${stationName}`);
    miniPlayButton.setAttribute("aria-label", `${playing ? "Pause" : "Play"} ${stationName}`);
    $("playLabel").textContent = playing ? "You're listening" : "Listen live";
    if ("mediaSession" in navigator) navigator.mediaSession.playbackState = playing ? "playing" : "paused";
  }

  function play() {
    if (!audio.src) {
      setStatus("Add a stream URL in config.js");
      return;
    }
    wantsPlayback = true;
    clearTimeout(reconnectTimer);
    setStatus("Connecting to the live stream…");
    audio.load();
    audio.play().then(() => { reconnectDelay = 3000; }).catch((error) => {
      if (error && error.name === "NotAllowedError") {
        setStatus("Tap play to start listening");
        wantsPlayback = false;
      } else {
        setStatus("Stream unavailable. Reconnecting...");
        scheduleReconnect();
      }
      setPlaying(false);
    });
  }

  function pause() {
    wantsPlayback = false;
    clearTimeout(reconnectTimer);
    audio.pause();
    setPlaying(false);
    setStatus("Paused");
  }

  function togglePlayback() {
    if (audio.paused) play();
    else pause();
  }
  playButton.addEventListener("click", togglePlayback);
  miniPlayButton.addEventListener("click", togglePlayback);

  audio.addEventListener("playing", () => {
    reconnectDelay = 3000;
    setPlaying(true);
    setStatus("Live · streaming now");
    if ($("broadcastState")) $("broadcastState").textContent = "ON AIR · LIVE NOW";
  });
  audio.addEventListener("waiting", () => { if (!audio.paused) setStatus("Buffering the live stream…"); });
  audio.addEventListener("stalled", scheduleReconnect);
  audio.addEventListener("error", () => {
    const messages = { 1: "Stream loading was cancelled. Tap play to retry.", 2: "Network interrupted. Reconnecting…", 3: "This browser could not decode the stream.", 4: "The stream URL or format was rejected by this browser." };
    const code = audio.error && audio.error.code;
    if (wantsPlayback) setStatus(messages[code] || "Stream connection failed. Reconnecting…");
    scheduleReconnect();
  });
  audio.addEventListener("pause", () => { if (!audio.ended) setPlaying(false); });

  function scheduleReconnect() {
    if (!wantsPlayback) return;
    clearTimeout(reconnectTimer);
    setStatus("Connection interrupted. Reconnecting…");
    reconnectTimer = setTimeout(() => {
      if (!wantsPlayback) return;
      audio.src = cleanText(config.streamUrl, "");
      audio.load();
      audio.play().catch(() => { if (wantsPlayback) scheduleReconnect(); });
      reconnectDelay = Math.min(reconnectDelay * 2, 30000);
    }, reconnectDelay);
  }

  const shareButton = $("shareButton");
  shareButton.addEventListener("click", async () => {
    const shareData = { title: stationName, text: `Listen live to ${stationName}`, url: location.href };
    try {
      if (navigator.share) await navigator.share(shareData);
      else if (navigator.clipboard) {
        await navigator.clipboard.writeText(location.href);
        setStatus("Radio link copied");
      } else {
        window.prompt("Copy this radio link", location.href);
      }
    } catch (error) {
      if (!error || error.name !== "AbortError") setStatus("Use your browser menu to share this station");
    }
  });

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPrompt = event;
    $("installButton").hidden = false;
  });
  $("installButton").addEventListener("click", async () => {
    if (!installPrompt) {
      setStatus("Use Share → Add to Home Screen on iPhone");
      return;
    }
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
    $("installButton").hidden = true;
  });

  // ARTWORK FIX: Use the Vantix Worker instead of fetching AzuraCast directly.
  const metaUrl = "https://radio-api.vyrixhosting.tech/api/nowplaying_static/vantix_radio.json";

  async function refreshNowPlaying() {
    if (!metaUrl) return;
    try {
      const response = await fetch(metaUrl, { cache: "no-store", headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error(`Radio API returned ${response.status}`);
      const data = await response.json();
      const song = data.now_playing?.song || {};
      const artist = cleanText(song.artist, stationName);
      const title = cleanText(song.title, "Live radio");
      const trackKey = `${artist.toLowerCase()}|${title.toLowerCase()}`;
      const fullTitle = title === "Live radio" || artist === stationName ? title : `${artist} — ${title}`;

      $("trackTitle").textContent = title;
      $("trackArtist").textContent = artist === stationName ? "Broadcasting live" : artist;
      $("heroTitle").textContent = fullTitle;
      $("miniTitle").textContent = fullTitle;
      $("trackKicker").textContent = data.live?.is_live ? "LIVE DJ" : "NOW PLAYING";

      const listeners = Number(data.listeners?.current ?? data.listeners?.unique ?? 0);
      $("listenerCount").textContent = Number.isFinite(listeners) ? listeners.toLocaleString() : "—";

      const sourceArtwork = song.art || data.station?.art;
      const artworkUrl = sourceArtwork
        ? new URL(sourceArtwork, config.azuraCastBaseUrl || location.href).href
        : new URL(logo, location.href).href;

      // ARTWORK FIX: Refresh the cover if the Worker changes artwork for the same track.
      const isNewTrack = trackKey !== currentTrackKey;
      if (isNewTrack || artworkUrl !== currentTrackArtwork) {
        currentTrackArtwork = artworkUrl;
      }
      currentTrackKey = trackKey;

      renderHistory(data.song_history, trackKey, currentTrackArtwork);

      [$("coverArt"), $("heroArtwork"), $("miniPlayer").querySelector("img")].forEach((image) => {
        if (image) setArtwork(image, currentTrackArtwork);
      });

      if (fullTitle !== lastTrack && "mediaSession" in navigator && "MediaMetadata" in window) {
        lastTrack = fullTitle;
        navigator.mediaSession.metadata = new MediaMetadata({
          title,
          artist,
          album: stationName,
          artwork: [{ src: currentTrackArtwork, sizes: "512x512" }]
        });
      }

      $("broadcastState").textContent = data.is_online === false ? "STREAM OFFLINE" : "ON AIR · LIVE NOW";
      $("streamQuality").textContent = data.station?.mounts?.[0]?.bitrate
        ? `${data.station.mounts[0].bitrate} KBPS`
        : "LIVE";
    } catch (_) {
      if ($("listenerCount").textContent === "—") $("listenerCount").textContent = "—";
    }
  }

  const refreshMs = Number(config.metadataRefreshMs);
  const metadataInterval = Number.isFinite(refreshMs) ? Math.max(10000, refreshMs) : 15000;
  let metadataTimer;

  function scheduleMetadataRefresh() {
    clearTimeout(metadataTimer);
    if (document.hidden) return;
    metadataTimer = window.setTimeout(async () => {
      await refreshNowPlaying();
      scheduleMetadataRefresh();
    }, metadataInterval);
  }

  refreshNowPlaying();
  scheduleMetadataRefresh();

  document.addEventListener("visibilitychange", () => {
    clearTimeout(metadataTimer);
    if (!document.hidden) {
      refreshNowPlaying();
      scheduleMetadataRefresh();
    }
  });

  if ("mediaSession" in navigator) {
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: stationName,
        artist: "Live radio",
        album: stationName,
        artwork: [{ src: new URL(logo, location.href).href, sizes: "512x512" }]
      });
      navigator.mediaSession.setActionHandler("play", play);
      navigator.mediaSession.setActionHandler("pause", pause);
      navigator.mediaSession.setActionHandler("stop", pause);
    } catch (_) { /* Some browsers expose Media Session with fewer supported actions. */ }
  }

  if ("serviceWorker" in navigator && location.protocol === "https:") {
    window.addEventListener("load", () => navigator.serviceWorker.register("service-worker.js", { scope: "./" }).catch(() => {}));
  }
})();
