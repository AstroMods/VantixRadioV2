/* ==========================================================
   VANTIX RADIO — SCHEDULE / PRESENTERS
   Edit the two data arrays below to update page content.
========================================================== */

/* Add or remove days and shows here. */
const scheduleData = [
    {
        day: "Monday",
        label: "Weekly",
        shows: [
            {
                time: "TBD",
                title: "Vantix Radio",
                presenter: "The Vantix Team",
                description: "Your soundtrack throughout the day."
            }
        ]
    },
    {
        day: "Wednesday",
        label: "Coming up",
        shows: [
            {
                time: "TBD",
                title: "EMO NIGHT /w Vantix",
                presenter: "Vantix Radio",
                description: "The songs you know, the memories you keep."
            }
        ]
    },
    {
        day: "Friday",
        label: "Coming up",
        shows: [
            {
                time: "TBD",
                title: "More music, more Vantix",
                presenter: "Vantix Radio",
                description: "Stay tuned for upcoming broadcast announcements."
            }
        ]
    }
];

/* Add presenter profiles here. Use image paths relative to this page.
   Example:
   {
       name: "Vinnie",
       role: "CEO",
       bio: "A little introduction goes here.",
       image: "../assets/presenters/vinnie.png"
   }
*/
const presentersData = [
    {
        name: "Vinnie",
        role: "CEO",
        bio: "Helping lead the Vantix Radio community."
    },
    {
        name: "Laffy",
        role: "COO",
        bio: "Keeping things moving behind the scenes."
    },
    {
        name: "Frost",
        role: "Presenter",
        bio: "Bringing the Vantix sound to the airwaves."
    }
];

document.addEventListener("DOMContentLoaded", () => {
    const byId = id => document.getElementById(id);
    const year = byId("currentYear");
    if (year) year.textContent = new Date().getFullYear();

    setupNavigation();
    setupTabs();
    renderSchedule(byId("scheduleGrid"));
    renderPresenters(byId("presenterGrid"));
});

function setupNavigation() {
    const toggle = document.getElementById("menuToggle");
    const nav = document.getElementById("siteNav");
    if (!toggle || !nav) return;

    const close = () => {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open navigation");
        toggle.innerHTML = '<i class="fa-solid fa-bars" aria-hidden="true"></i>';
    };

    toggle.addEventListener("click", () => {
        const isOpen = nav.classList.toggle("open");
        toggle.setAttribute("aria-expanded", String(isOpen));
        toggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
        toggle.innerHTML = isOpen
            ? '<i class="fa-solid fa-xmark" aria-hidden="true"></i>'
            : '<i class="fa-solid fa-bars" aria-hidden="true"></i>';
    });

    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", close));
    document.addEventListener("click", event => {
        if (!nav.contains(event.target) && !toggle.contains(event.target)) close();
    });
    document.addEventListener("keydown", event => {
        if (event.key === "Escape") close();
    });
    window.addEventListener("resize", () => {
        if (window.innerWidth > 720) close();
    }, { passive: true });
}

function setupTabs() {
    const tabs = [...document.querySelectorAll(".tab-button")];
    const panels = [...document.querySelectorAll(".tab-panel")];
    if (!tabs.length || !panels.length) return;

    function activate(tab, focus = false) {
        const targetId = tab.dataset.tab;
        tabs.forEach(item => {
            const selected = item === tab;
            item.classList.toggle("active", selected);
            item.setAttribute("aria-selected", String(selected));
            item.tabIndex = selected ? 0 : -1;
            if (selected && focus) item.focus();
        });
        panels.forEach(panel => {
            const selected = panel.id === targetId;
            panel.hidden = !selected;
            panel.classList.toggle("active", selected);
        });
    }

    tabs.forEach((tab, index) => {
        tab.addEventListener("click", () => activate(tab));
        tab.addEventListener("keydown", event => {
            let next = index;
            if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
            else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
            else if (event.key === "Home") next = 0;
            else if (event.key === "End") next = tabs.length - 1;
            else return;
            event.preventDefault();
            activate(tabs[next], true);
        });
    });
}

function renderSchedule(root) {
    if (!root) return;
    if (!Array.isArray(scheduleData) || scheduleData.length === 0) {
        root.innerHTML = emptyState("fa-calendar-days", "Schedule coming soon", "Broadcast details will be posted here as they're announced.");
        return;
    }

    root.innerHTML = scheduleData.map(day => {
        const shows = Array.isArray(day.shows) ? day.shows : [];
        return `
            <article class="schedule-card">
                <div class="schedule-day">
                    <h4>${escapeHTML(day.day || "Upcoming")}</h4>
                    <span class="day-label">${escapeHTML(day.label || "Vantix Radio")}</span>
                </div>
                <div class="show-list">
                    ${shows.length ? shows.map(show => `
                        <div class="show-item">
                            <span class="show-time">${escapeHTML(show.time || "Time TBA")}</span>
                            <span class="show-title">${escapeHTML(show.title || "Vantix Radio")}</span>
                            ${show.presenter ? `<span class="show-presenter">With ${escapeHTML(show.presenter)}</span>` : ""}
                            ${show.description ? `<span class="show-description">${escapeHTML(show.description)}</span>` : ""}
                        </div>
                    `).join("") : '<div class="show-item"><span class="show-description">No shows announced yet.</span></div>'}
                </div>
            </article>
        `;
    }).join("");
}

function renderPresenters(root) {
    if (!root) return;
    if (!Array.isArray(presentersData) || presentersData.length === 0) {
        root.innerHTML = emptyState("fa-microphone-lines", "Presenter profiles coming soon", "Meet the voices behind Vantix Radio here.");
        return;
    }

    root.innerHTML = presentersData.map(person => {
        const name = person.name || "Vantix Presenter";
        const avatar = person.image
            ? `<img src="${escapeAttribute(person.image)}" alt="${escapeAttribute(name)}" loading="lazy">`
            : escapeHTML(getInitials(name));
        return `
            <article class="presenter-card">
                <div class="presenter-avatar">${avatar}</div>
                <h4>${escapeHTML(name)}</h4>
                <span class="presenter-role">${escapeHTML(person.role || "Presenter")}</span>
                ${person.bio ? `<p class="presenter-bio">${escapeHTML(person.bio)}</p>` : ""}
            </article>
        `;
    }).join("");
}

function emptyState(icon, title, description) {
    return `
        <div class="empty-state">
            <i class="fa-solid ${icon}" aria-hidden="true"></i>
            <h4>${escapeHTML(title)}</h4>
            <p>${escapeHTML(description)}</p>
        </div>
    `;
}

function getInitials(name) {
    return String(name).trim().split(/\s+/).slice(0, 2)
        .map(part => part.charAt(0)).join("").toUpperCase();
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
}

function escapeAttribute(value) {
    return escapeHTML(value);
}
