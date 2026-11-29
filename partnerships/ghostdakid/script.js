(() => {
  const config = window.RADIO_CONFIG?.ghostdakid;
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
  if (!config) return;

  const profileName = config.name || "GhostDaKid";
  const heading = document.getElementById("creatorName");
  if (heading) heading.textContent = profileName;
  document.title = `${profileName} × Vantix Radio`;

  const configScript = [...document.scripts].find((script) => script.src && new URL(script.src).pathname.endsWith("/config.js"));
  const image = document.getElementById("creatorImage");
  if (image && config.profileImage && configScript) image.src = new URL(config.profileImage, configScript.src).href;

  const linktreeButton = document.getElementById("linktreeButton");
  if (linktreeButton && config.linktree) linktreeButton.href = config.linktree;

  const iconByLabel = { "YouTube Music": "♫", Instagram: "◎", TikTok: "♪", YouTube: "▷" };
  const linksContainer = document.getElementById("creatorLinks");
  if (linksContainer && Array.isArray(config.links)) {
    const validLinks = config.links.filter((item) => {
      try { return item.label && ["http:", "https:"].includes(new URL(item.url).protocol); }
      catch (_) { return false; }
    });
    linksContainer.replaceChildren(...validLinks.map((item) => {
      const anchor = document.createElement("a");
      anchor.className = "creator-link";
      anchor.href = item.url;
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      const icon = document.createElement("span");
      icon.className = "platform-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = iconByLabel[item.label] || "↗";
      const copy = document.createElement("span");
      copy.className = "platform-copy";
      const category = document.createElement("small");
      category.textContent = item.category || "VISIT";
      const label = document.createElement("strong");
      label.textContent = item.label;
      copy.append(category, label);
      const arrow = document.createElement("span");
      arrow.className = "link-arrow";
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = "↗";
      anchor.append(icon, copy, arrow);
      return anchor;
    }));
  }

  const shareButton = document.getElementById("shareProfile");
  if (shareButton) shareButton.addEventListener("click", async () => {
    const original = shareButton.innerHTML;
    try {
      if (navigator.share) {
        await navigator.share({ title: document.title, text: `Follow ${profileName}`, url: location.href });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(location.href);
        shareButton.textContent = "Link copied";
        window.setTimeout(() => { shareButton.innerHTML = original; }, 1600);
      }
    } catch (error) {
      if (!error || error.name !== "AbortError") shareButton.textContent = "Sharing unavailable";
      window.setTimeout(() => { shareButton.innerHTML = original; }, 1600);
    }
  });
})();
