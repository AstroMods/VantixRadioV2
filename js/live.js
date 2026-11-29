// Listener count for legacy pages, using the public AzuraCast now-playing feed.
document.addEventListener("DOMContentLoaded", () => {
  const counter = document.getElementById("listenerCount");
  if (!counter) return;

  const config = window.RADIO_CONFIG || {};
  if (!config.azuraCastBaseUrl || !config.stationId) return;
  const baseUrl = String(config.azuraCastBaseUrl).replace(/\/$/, "");
  const apiUrl = `${baseUrl}/api/nowplaying_static/${encodeURIComponent(config.stationId)}.json`;

  async function updateListeners() {
    try {
      const response = await fetch(apiUrl, { cache: "no-store", headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error("Station metadata is unavailable");
      const data = await response.json();
      const count = Number(data.listeners?.current ?? data.listeners?.unique);
      counter.textContent = data.is_online === false || !Number.isFinite(count) ? "—" : count.toLocaleString();
      counter.classList.toggle("online", data.is_online !== false && Number.isFinite(count));
      counter.classList.toggle("offline", data.is_online === false || !Number.isFinite(count));
    } catch (_) {
      counter.textContent = "—";
      counter.classList.remove("online");
      counter.classList.add("offline");
    }
  }

  updateListeners();
  const refreshMs = Number(config.metadataRefreshMs);
  window.setInterval(updateListeners, Number.isFinite(refreshMs) ? Math.max(10000, refreshMs) : 15000);
});
