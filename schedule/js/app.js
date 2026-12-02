
/* =====================================================
   VANTIX RADIO
   SCHEDULE & PRESENTER CONFIGURATION

   EDIT YOUR DATA IN THE SECTIONS BELOW
===================================================== */


/* =========================
   📅 SCHEDULE
========================= */

const scheduleData = [
    {
        time: "TBD",
        title: "EMO NIGHT /w Vantix",
        description: "Your favorite emo anthems, alternative hits, and nostalgic classics.",
        category: "SPECIAL BROADCAST"
    }
];


/* =========================
   🎙️ PRESENTERS
========================= */

const presentersData = [
    {
        name: "Vinnie",
        role: "Chief Executive Officer",
        image: "https://cdn.discordapp.com/avatars/1078071377401221252/defc69405a475bf27da54e589f9c09f6.png"
    },
    {
        name: "Ψ 𝙉𝟭𝙩𝙧𝙤𝙭𝙮™ ﾂ",
        role: "Director of Networking",
        image: "https://cdn.discordapp.com/avatars/1367987704008282223/6f654418262eb8735de741d9e6bca333.webp"
    }
];


/* =====================================================
   RENDER HELPERS
===================================================== */

function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}


/* =====================================================
   📅 SCHEDULE RENDERING
===================================================== */

function loadSchedule() {

    const container = document.getElementById("schedule");

    if (!container) return;

    container.replaceChildren();

    if (!scheduleData.length) {

        const empty = createElement(
            "div",
            "empty-state",
            "No scheduled broadcasts are currently available. Check back soon!"
        );

        container.appendChild(empty);
        return;
    }

    const grid = createElement("div", "schedule-grid");

    scheduleData.forEach(show => {

        const card = createElement("article", "card schedule-card");

        const icon = createElement("div", "schedule-icon");
        icon.innerHTML = '<i class="fa-solid fa-radio"></i>';

        const category = createElement(
            "div",
            "schedule-category",
            show.category || "UPCOMING BROADCAST"
        );

        const title = createElement(
            "h3",
            "schedule-title",
            show.title
        );

        const description = createElement(
            "p",
            "schedule-description",
            show.description || "Tune in to Vantix Radio for this broadcast."
        );

        const time = createElement(
            "div",
            "time",
            show.time
        );

        card.append(icon, category, title, description, time);

        grid.appendChild(card);

    });

    container.appendChild(grid);
}


/* =====================================================
   🎙️ PRESENTER RENDERING
===================================================== */

function loadPresenters() {

    const container = document.getElementById("presenters");

    if (!container) return;

    container.replaceChildren();

    if (!presentersData.length) {

        const empty = createElement(
            "div",
            "empty-state",
            "Our presenter lineup is being updated. Check back soon!"
        );

        container.appendChild(empty);
        return;
    }

    const grid = createElement("div", "grid presenter-grid");

    presentersData.forEach(presenter => {

        const card = createElement("article", "presenter");

        const avatarWrapper = createElement("div", "avatar-wrapper");

        const avatar = document.createElement("img");

        avatar.className = "avatar";
        avatar.src = presenter.image;
        avatar.alt = `${presenter.name} - Vantix Radio`;
        avatar.loading = "lazy";
        avatar.decoding = "async";

        avatar.referrerPolicy = "no-referrer";

        avatar.onerror = () => {
            avatar.onerror = null;
            avatar.src = "../assets/logo.png";
        };

        const badge = createElement("span", "presenter-badge");
        badge.innerHTML = '<i class="fa-solid fa-microphone"></i> VANTIX RADIO';

        const name = createElement(
            "h3",
            "name",
            presenter.name
        );

        const role = createElement(
            "p",
            "role",
            presenter.role
        );

        avatarWrapper.append(avatar, badge);

        card.append(
            avatarWrapper,
            name,
            role
        );

        grid.appendChild(card);

    });

    container.appendChild(grid);
}


/* =====================================================
   TABS SYSTEM
===================================================== */

function initializeTabs() {

    const buttons = document.querySelectorAll(".tab-btn");
    const sections = document.querySelectorAll(".section");

    if (!buttons.length || !sections.length) return;

    buttons.forEach(button => {

        button.addEventListener("click", () => {

            const targetId = button.dataset.tab;
            const targetSection = document.getElementById(targetId);

            if (!targetSection) return;

            buttons.forEach(btn => {
                btn.classList.remove("active");
                btn.setAttribute("aria-selected", "false");
            });

            sections.forEach(section => {
                section.classList.remove("active");
            });

            button.classList.add("active");
            button.setAttribute("aria-selected", "true");

            targetSection.classList.add("active");

        });

    });

}


/* =====================================================
   INITIALIZATION
===================================================== */

function initializeVantixSchedule() {

    loadSchedule();
    loadPresenters();
    initializeTabs();

    console.log("[Vantix Radio] Schedule and presenters loaded.");

}

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeVantixSchedule,
        { once: true }
    );

} else {

    initializeVantixSchedule();

}
