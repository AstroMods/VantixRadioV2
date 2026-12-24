document.getElementById("year").textContent = new Date().getFullYear();

// Add verified Riverview destinations here as they become available.
const links = [
  { label: "Join", title: "Riverview Discord", icon: "◉", url: "https://discord.gg/rvrpp", hint: "Join the community" },
  { label: "Explore", title: "Roleplay Community", icon: "✦", url: "https://discord.gg/rvrpp", hint: "Meet the community" },
  { label: "Connect", title: "Community Updates", icon: "⌁", url: "https://discord.gg/rvrpp", hint: "News and announcements" },
  { label: "Get Started", title: "Join Riverview", icon: "↗", url: "https://discord.gg/rvrpp", hint: "Start your story" }
];

const grid = document.getElementById("link-grid");
links.forEach((link) => {
  const card = document.createElement("a");
  card.className = "link-card";
  card.href = link.url;
  card.target = "_blank";
  card.rel = "noopener noreferrer";
  card.setAttribute("aria-label", `${link.title} — opens in a new tab`);

  const icon = document.createElement("span");
  icon.className = "link-icon";
  icon.textContent = link.icon;

  const meta = document.createElement("span");
  meta.className = "link-meta";
  const label = document.createElement("small");
  label.textContent = link.label;
  const title = document.createElement("strong");
  title.textContent = link.title;
  meta.append(label, title);

  const arrow = document.createElement("span");
  arrow.className = "link-arrow";
  arrow.textContent = "↗";

  card.append(icon, meta, arrow);
  grid.appendChild(card);
});

const shareButton = document.getElementById("share-button");
const shareStatus = document.getElementById("share-status");
shareButton.addEventListener("click", async () => {
  const shareData = {
    title: "Riverview Roleplay",
    text: "Join Riverview Roleplay and start your story.",
    url: window.location.href
  };
  try {
    if (navigator.share) {
      await navigator.share(shareData);
    } else if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(window.location.href);
      shareStatus.textContent = "Profile link copied to clipboard.";
    } else {
      shareStatus.textContent = "Copy this page's URL from your browser to share it.";
    }
  } catch (error) {
    if (error.name !== "AbortError") shareStatus.textContent = "Unable to share right now.";
  }
});
