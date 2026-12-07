/* VANTIX RADIO CONTACT PAGE */
document.addEventListener("DOMContentLoaded", () => {
  const year = document.getElementById("currentYear");
  if (year) year.textContent = new Date().getFullYear();

  setupMobileNavigation();
  setupEmailCopy();
});

function setupMobileNavigation() {
  const toggle = document.getElementById("menuToggle");
  const nav = document.getElementById("siteNav");
  if (!toggle || !nav) return;

  const closeMenu = () => {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open navigation");
    toggle.innerHTML = '<i class="fa-solid fa-bars" aria-hidden="true"></i>';
  };

  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    toggle.innerHTML = open
      ? '<i class="fa-solid fa-xmark" aria-hidden="true"></i>'
      : '<i class="fa-solid fa-bars" aria-hidden="true"></i>';
  });

  nav.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
  document.addEventListener("click", event => {
    if (!nav.contains(event.target) && !toggle.contains(event.target)) closeMenu();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenu();
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 720) closeMenu();
  }, { passive: true });
}

function setupEmailCopy() {
  const button = document.getElementById("copyEmail");
  if (!button) return;

  button.addEventListener("click", async () => {
    const email = button.dataset.email || "contact@vantixradio.online";
    const label = button.querySelector("span");

    try {
      await navigator.clipboard.writeText(email);
      if (label) label.textContent = "Email copied!";
      showToast("Email address copied to clipboard.");
    } catch {
      window.location.href = `mailto:${email}`;
      if (label) label.textContent = "Open your email app";
      showToast("Opening your email application.");
    }

    window.setTimeout(() => {
      if (label) label.textContent = "Copy email address";
    }, 2400);
  });
}

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove("show"), 2600);
}
