
/* ==========================================
   VANTIX RADIO
   CONTACT PAGE INTERACTIONS
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    const body = document.body;

    /* ======================================
       COPYRIGHT YEAR
    ====================================== */

    const year = document.getElementById("year");

    if (year) {
        year.textContent = new Date().getFullYear();
    }


    /* ======================================
       PAGE LOADING
    ====================================== */

    requestAnimationFrame(() => {
        body.classList.add("loaded");
    });


    /* ======================================
       MOBILE NAVIGATION
    ====================================== */

    const menuToggle = document.getElementById("menuToggle");
    const siteNav = document.getElementById("siteNav");

    if (menuToggle && siteNav) {

        function closeMenu() {
            siteNav.classList.remove("open");

            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Open navigation");

            menuToggle.innerHTML =
                '<i class="fa-solid fa-bars"></i>';
        }

        menuToggle.addEventListener("click", () => {

            const isOpen = siteNav.classList.toggle("open");

            menuToggle.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

            menuToggle.setAttribute(
                "aria-label",
                isOpen ? "Close navigation" : "Open navigation"
            );

            menuToggle.innerHTML = isOpen
                ? '<i class="fa-solid fa-xmark"></i>'
                : '<i class="fa-solid fa-bars"></i>';

        });

        siteNav.querySelectorAll("a").forEach(link => {

            link.addEventListener("click", closeMenu);

        });

        document.addEventListener("keydown", event => {

            if (event.key === "Escape") {
                closeMenu();
            }

        });

        document.addEventListener("click", event => {

            if (
                siteNav.classList.contains("open") &&
                !siteNav.contains(event.target) &&
                !menuToggle.contains(event.target)
            ) {
                closeMenu();
            }

        });

        window.addEventListener("resize", () => {

            if (window.innerWidth > 900) {
                closeMenu();
            }

        });

    }


    /* ======================================
       SMOOTH SCROLLING
    ====================================== */

    document.querySelectorAll('a[href^="#"]').forEach(link => {

        link.addEventListener("click", event => {

            const target = document.querySelector(
                link.getAttribute("href")
            );

            if (!target) return;

            event.preventDefault();

            target.scrollIntoView({
                behavior: window.matchMedia(
                    "(prefers-reduced-motion: reduce)"
                ).matches ? "auto" : "smooth",
                block: "start"
            });

        });

    });


    /* ======================================
       SCROLL REVEAL
    ====================================== */

    const revealElements = document.querySelectorAll(
        ".contact-card, .email-banner, .closing-section, .section-heading"
    );

    revealElements.forEach(element => {
        element.classList.add("reveal");
    });

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if ("IntersectionObserver" in window && !reducedMotion) {

        const observer = new IntersectionObserver(entries => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("visible");

                    observer.unobserve(entry.target);

                }

            });

        }, {
            threshold: 0.12,
            rootMargin: "0px 0px -35px 0px"
        });

        revealElements.forEach(element => {
            observer.observe(element);
        });

    } else {

        revealElements.forEach(element => {
            element.classList.add("visible");
        });

    }


    /* ======================================
       CONTACT CARD LIGHTING
    ====================================== */

    const cards = document.querySelectorAll(".contact-card");

    cards.forEach(card => {

        card.addEventListener("pointermove", event => {

            if (event.pointerType === "touch") return;

            const rect = card.getBoundingClientRect();

            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;

            card.style.setProperty("--pointer-x", `${x}px`);
            card.style.setProperty("--pointer-y", `${y}px`);

        });

    });


    /* ======================================
       BUTTON RIPPLE
    ====================================== */

    const buttons = document.querySelectorAll(
        ".button, .card-link, .email-banner-button, .header-listen"
    );

    buttons.forEach(button => {

        button.addEventListener("click", event => {

            if (reducedMotion) return;

            const rect = button.getBoundingClientRect();

            const size = Math.max(rect.width, rect.height);

            const ripple = document.createElement("span");

            ripple.className = "button-ripple";

            ripple.style.width = `${size}px`;
            ripple.style.height = `${size}px`;

            ripple.style.left =
                `${event.clientX - rect.left - size / 2}px`;

            ripple.style.top =
                `${event.clientY - rect.top - size / 2}px`;

            button.appendChild(ripple);

            ripple.addEventListener("animationend", () => {
                ripple.remove();
            }, { once: true });

        });

    });


    /* ======================================
       RESPONSIVE MENU STATE
    ====================================== */

    window.addEventListener("pageshow", () => {
        body.classList.add("loaded");
    });


    /* ======================================
       CONSOLE BRANDING
    ====================================== */

    console.info(
        "%c VANTIX RADIO ",
        "background:#0284c7;color:#ffffff;padding:8px 14px;font-weight:bold;border-radius:5px;"
    );

    console.info(
        "Contact page initialized successfully."
    );

});
