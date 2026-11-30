(() => {
  "use strict";

  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  const shareButton = document.getElementById("shareProfile");
  if (!shareButton) return;

  shareButton.addEventListener("click", async () => {
    const original = shareButton.innerHTML;
    try {
      if (navigator.share) {
        await navigator.share({
          title: "The Commons × Vantix Radio",
          text: "Find your place in The Commons. Join the community today.",
          url: window.location.href
        });
      } else if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(window.location.href);
        shareButton.textContent = "Link copied";
        window.setTimeout(() => { shareButton.innerHTML = original; }, 1800);
      } else {
        window.prompt("Copy this community profile link:", window.location.href);
      }
    } catch (error) {
      if (!error || error.name !== "AbortError") {
        shareButton.textContent = "Unable to share";
        window.setTimeout(() => { shareButton.innerHTML = original; }, 1800);
      }
    }
  });
})();
