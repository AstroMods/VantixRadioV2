/* =========================================================
   VANTIX RADIO — SCHEDULE PAGE
   Replace js/app.js with this file.

   Edit scheduleData and presentersData below.
   Keep ../js/live.js and ../js/site-player.js in your HTML.
========================================================= */

/* EDIT YOUR PROGRAMMING HERE */
const scheduleData = [
    {
        day: "Coming Soon",
        shows: [
            {
                time: "TBD",
                title: "EMO NIGHT /w Vantix",
                presenter: "Vantix Radio",
                description: "More details about this broadcast will be announced soon."
            }
        ]
    }
];

/* Add presenter profiles here. Example:
const presentersData = [
    {
        name: "Presenter Name",
        role: "Radio Presenter",
        bio: "A short introduction about this presenter.",
        image: "../assets/presenters/name.png"
    }
];
*/
const presentersData = [];

document.addEventListener("DOMContentLoaded", () => {
    const $ = (selector, root = document) => root.querySelector(selector);
    const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

    /* Footer year */
    const year = $("#year");
    if (year) year.textContent = new Date().getFullYear();

    /* Mobile navigation */
    const mobileMenu = $("#mobileMenu");
    const siteNav = $("#siteNav");

    const closeMenu = () => {
        if (!mobileMenu || !siteNav) return;
        siteNav.classList.remove("open");
        mobileMenu.setAttribute("aria-expanded", "false");
        mobileMenu.innerHTML = '<i class="fa-solid fa-bars" aria-hidden="true"></i>';
    };

    if (mobileMenu && siteNav) {
        mobileMenu.addEventListener("click", () => {
            const open = siteNav.classList.toggle("open");
            mobileMenu.setAttribute("aria-expanded", String(open));
            mobileMenu.innerHTML = open
                ? '<i class="fa-solid fa-xmark" aria-hidden="true"></i>'
                : '<i class="fa-solid fa-bars" aria-hidden="true"></i>';
        });

        $$("a", siteNav).forEach(link => link.addEventListener("click", closeMenu));

        document.addEventListener("click", event => {
            if (!siteNav.contains(event.target) && !mobileMenu.contains(event.target)) {
                closeMenu();
            }
        });

        document.addEventListener("keydown", event => {
            if (event.key === "Escape") closeMenu();
        });
    }

    /* Smooth in-page navigation */
    $$('a[href^="#"]').forEach(link => {
        link.addEventListener("click", event => {
            const target = $(link.getAttribute("href"));
            if (!target) return;
            event.preventDefault();
            target.scrollIntoView({ behavior: "smooth", block: "start" });
        });
    });

    /* Schedule rendering */
    const scheduleRoot = $("#schedule");
    if (scheduleRoot) {
        if (!Array.isArray(scheduleData) || scheduleData.length === 0) {
            scheduleRoot.innerHTML = emptyState(
                "fa-calendar-days",
                "Schedule coming soon",
                "We're putting the finishing touches on the Vantix Radio broadcast schedule. Check back soon."
            );
        } else {
            scheduleRoot.innerHTML = `
                <div class="schedule-grid">
                    ${scheduleData.map(day => `
                        <article class="schedule-day">
                            <h3>${escapeHTML(day.day || "Upcoming")}</h3>
                            ${(Array.isArray(day.shows) ? day.shows : []).map(show => `
                                <div class="show-item">
                                    <span class="show-time">${escapeHTML(show.time || "TBD")}</span>
                                    <h4>${escapeHTML(show.title || "Untitled show")}</h4>
                                    ${show.presenter ? `<p>With ${escapeHTML(show.presenter)}</p>` : ""}
                                    ${show.description ? `<p>${escapeHTML(show.description)}</p>` : ""}
                                </div>
                            `).join("") || '<p class="show-item">No broadcasts listed yet.</p>'}
                        </article>
                    `).join("")}
                </div>
            `;
        }
    }

    /* Presenter rendering */
    const presentersRoot = $("#presenters");
    if (presentersRoot) {
        if (!Array.isArray(presentersData) || presentersData.length === 0) {
            presentersRoot.innerHTML = emptyState(
                "fa-microphone-lines",
                "Meet the presenters soon",
                "Presenter profiles will appear here as they are announced."
            );
        } else {
            presentersRoot.innerHTML = `
                <div class="presenter-grid">
                    ${presentersData.map(person => {
                        const initials = getInitials(person.name || "Vantix");
                        const avatar = person.image
                            ? `<img src="${escapeAttribute(person.image)}" alt="${escapeAttribute(person.name || "Presenter")}" loading="lazy">`
                            : escapeHTML(initials);
                        return `
                            <article class="presenter-card">
                                <div class="presenter-avatar">${avatar}</div>
                                <h3>${escapeHTML(person.name || "Vantix Presenter")}</h3>
                                <div class="presenter-role">${escapeHTML(person.role || "Presenter")}</div>
                                ${person.bio ? `<p>${escapeHTML(person.bio)}</p>` : ""}
                            </article>
                        `;
                    }).join("")}
                </div>
            `;
        }
    }

    /* Tabs */
    const tabButtons = $$(".tab-btn");
    const sections = $$(".section");

    function activateTab(tabName, moveFocus = false) {
        tabButtons.forEach(button => {
            const selected = button.dataset.tab === tabName;
            button.classList.toggle("active", selected);
            button.setAttribute("aria-selected", String(selected));
            button.setAttribute("tabindex", selected ? "0" : "-1");
            if (selected && moveFocus) button.focus();
        });

        sections.forEach(section => {
            const selected = section.id === tabName;
            section.classList.toggle("active", selected);
            section.hidden = !selected;
        });
    }

    tabButtons.forEach((button, index) => {
        button.setAttribute("role", "tab");
        button.setAttribute("aria-controls", button.dataset.tab);
        button.addEventListener("click", () => activateTab(button.dataset.tab));

        button.addEventListener("keydown", event => {
            if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
            event.preventDefault();
            let next = index;
            if (event.key === "ArrowRight") next = (index + 1) % tabButtons.length;
            if (event.key === "ArrowLeft") next = (index - 1 + tabButtons.length) % tabButtons.length;
            if (event.key === "Home") next = 0;
            if (event.key === "End") next = tabButtons.length - 1;
            activateTab(tabButtons[next].dataset.tab, true);
        });
    });

    sections.forEach(section => {
        section.setAttribute("role", "tabpanel");
        section.setAttribute("aria-live", "polite");
    });

    if (tabButtons.length) {
        const initial = tabButtons.find(button => button.classList.contains("active")) || tabButtons[0];
        activateTab(initial.dataset.tab);
    }

    /* Lightweight animated background particles */
    initParticles();
});

/* Safe HTML helpers */
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[character]);
}

function escapeAttribute(value) {
    return escapeHTML(value);
}

function getInitials(name) {
    return String(name).trim().split(/\s+/).slice(0, 2).map(part => part[0] || "").join("").toUpperCase();
}

function emptyState(icon, heading, message) {
    return `
        <div class="empty-state">
            <i class="fa-solid ${icon}" aria-hidden="true"></i>
            <h3>${escapeHTML(heading)}</h3>
            <p>${escapeHTML(message)}</p>
        </div>
    `;
}

/* Particle animation is paused when the tab is hidden and reduced for mobile. */
function initParticles() {
    const canvas = document.getElementById("particles");
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const mobile = window.matchMedia("(max-width: 600px)").matches;
    const particleCount = mobile ? 18 : 42;
    let particles = [];
    let frame = null;
    let width = 0;
    let height = 0;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * pixelRatio);
        canvas.height = Math.floor(height * pixelRatio);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

        particles = Array.from({ length: particleCount }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: Math.random() * 1.35 + .45,
            dx: (Math.random() - .5) * .22,
            dy: (Math.random() - .5) * .22
        }));
    }

    function draw() {
        context.clearRect(0, 0, width, height);
        for (const particle of particles) {
            particle.x += particle.dx;
            particle.y += particle.dy;

            if (particle.x < 0 || particle.x > width) particle.dx *= -1;
            if (particle.y < 0 || particle.y > height) particle.dy *= -1;

            context.beginPath();
            context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            context.fillStyle = "rgba(14, 165, 233, 0.48)";
            context.fill();
        }

        if (!document.hidden) frame = requestAnimationFrame(draw);
    }

    function start() {
        if (frame === null && !document.hidden) draw();
    }

    function stop() {
        if (frame !== null) cancelAnimationFrame(frame);
        frame = null;
    }

    resize();
    start();
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", () => {
        if (document.hidden) stop();
        else start();
    });
}
