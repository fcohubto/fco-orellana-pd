const navbar = document.getElementById("navbar");
const sectionIds = ["about", "projects", "contact"];
const navLinks = document.querySelectorAll(".desktop-nav a[href^='#'], .mobile-menu a[href^='#']");
const themeToggle = document.getElementById("themeToggle");
const menuToggle = document.getElementById("menuToggle");
const mobileMenu = document.getElementById("mobileMenu");

/* NAVBAR SHADOW */
function updateNavbarShadow() {
    if (!navbar) return;
    if (window.scrollY > 10) {
        navbar.style.boxShadow = "0 4px 12px rgba(0,0,0,0.05)";
    } else {
        navbar.style.boxShadow = "none";
    }
}
window.addEventListener("scroll", updateNavbarShadow, { passive: true });

/* SMOOTH SCROLL GLOBAL */
navLinks.forEach((link) => {
    link.addEventListener("click", function(e) {
        const targetId = this.getAttribute("href");
        if (!targetId || !targetId.startsWith("#")) return;
        const target = document.querySelector(targetId);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        closeMobileMenu();
    });
});

/* ACTIVE SECTION IN MAIN NAV */
const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
if (sections.length && navLinks.length) {
    let navQueued = false;

    const updateActiveSection = () => {
        navQueued = false;
        const line = window.innerHeight * 0.4;
        const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
        const passed = sections.filter((section) => section.getBoundingClientRect().top <= line);
        const active = atEnd ? sections[sections.length - 1] : passed[passed.length - 1];

        navLinks.forEach((link) => {
            if (active && link.getAttribute("href") === `#${active.id}`) link.setAttribute("aria-current", "true");
            else link.removeAttribute("aria-current");
        });
    };

    const queueActiveSection = () => {
        if (navQueued) return;
        navQueued = true;
        requestAnimationFrame(updateActiveSection);
    };

    window.addEventListener("scroll", queueActiveSection, { passive: true });
    window.addEventListener("resize", queueActiveSection);
    updateActiveSection();
}

/* THEME TOGGLE */
function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    if (themeToggle) {
        themeToggle.setAttribute("aria-label", theme === "dark" ? "Activar modo claro" : "Activar modo oscuro");
    }
    localStorage.setItem("theme", theme);
}

const savedTheme = localStorage.getItem("theme") || "dark";
applyTheme(savedTheme);

if (themeToggle) {
    themeToggle.addEventListener("click", () => {
        const isDark = document.documentElement.getAttribute("data-theme") === "dark";
        applyTheme(isDark ? "light" : "dark");
    });
}

/* CAROUSEL LOGIC */
const track = document.querySelector('.carousel-track');
const dots = document.querySelectorAll('.dot');
const nextBtn = document.querySelector('.nav-btn.next');
const prevBtn = document.querySelector('.nav-btn.prev');

if (track) {
    track.addEventListener('scroll', () => {
        const slide = track.querySelector('.flow-slide');
        if (!slide) return;
        const slideWidth = slide.offsetWidth + 24;
        const currentIndex = Math.round(track.scrollLeft / slideWidth);

        dots.forEach((dot, index) => {
            index === currentIndex ? dot.classList.add('active') : dot.classList.remove('active');
        });

        const maxScroll = track.scrollWidth - track.clientWidth;
        if (prevBtn) {
            prevBtn.style.opacity = track.scrollLeft <= 10 ? "0.2" : "1";
            prevBtn.style.pointerEvents = track.scrollLeft <= 10 ? "none" : "auto";
        }
        if (nextBtn) {
            nextBtn.style.opacity = track.scrollLeft >= maxScroll - 10 ? "0.2" : "1";
            nextBtn.style.pointerEvents = track.scrollLeft >= maxScroll - 10 ? "none" : "auto";
        }
    }, { passive: true });

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            const slideWidth = track.querySelector('.flow-slide').offsetWidth + 24;
            track.scrollBy({ left: slideWidth, behavior: 'smooth' });
        });
    }
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            const slideWidth = track.querySelector('.flow-slide').offsetWidth + 24;
            track.scrollBy({ left: -slideWidth, behavior: 'smooth' });
        });
    }
}

/* MOBILE MENU */
function openMobileMenu() {
    if (!mobileMenu || !menuToggle) return;
    mobileMenu.classList.add("is-open");
    menuToggle.classList.add("is-open");
    menuToggle.setAttribute("aria-expanded", "true");
}

function closeMobileMenu() {
    if (!mobileMenu || !menuToggle) return;
    mobileMenu.classList.remove("is-open");
    menuToggle.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
}

if (menuToggle) {
    menuToggle.addEventListener("click", () => {
        const isOpen = mobileMenu.classList.contains("is-open");
        isOpen ? closeMobileMenu() : openMobileMenu();
    });
}

window.addEventListener("resize", () => {
    if (window.innerWidth > 900) closeMobileMenu();
});


/* --- READING PROGRESS BAR --- */
(function () {
    const fill = document.getElementById('case-progress-fill');
    if (!fill) return;
    const update = () => {
        const total = document.documentElement.scrollHeight - window.innerHeight;
        if (total <= 0) return;
        fill.style.width = Math.min(100, (window.scrollY / total) * 100) + '%';
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
})();

/* --- CHAPTER STEPPER ACTIVE STATE --- */
(function () {
    const capSections = Array.from(document.querySelectorAll('[id^="cap"]'));
    const chapterSteps = document.querySelectorAll('.chapter-step[data-cap]');
    if (!capSections.length || !chapterSteps.length) return;

    function updateActiveChapter() {
        const threshold = window.scrollY + 120;
        let activeId = capSections[0].id;
        for (const s of capSections) {
            if (s.offsetTop <= threshold) activeId = s.id;
        }
        chapterSteps.forEach(step => {
            step.classList.toggle('is-active', step.dataset.cap === activeId);
        });
    }

    chapterSteps.forEach(step => {
        step.addEventListener('click', e => {
            e.preventDefault();
            const target = document.getElementById(step.dataset.cap);
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });

    window.addEventListener('scroll', updateActiveChapter, { passive: true });
    updateActiveChapter();
})();

// --- Sensor de salida del Stepper ---
const stepperNav = document.querySelector('.project-progress-nav');
const footer = document.querySelector('footer'); // Elemento que activa el ocultamiento

const hideObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            // Si el footer entra, aplicamos feedback visual de salida
            stepperNav.style.opacity = '0';
            stepperNav.style.pointerEvents = 'none';
            stepperNav.style.transform = 'translateY(-10px)'; // Efecto sutil de subida
        } else {
            stepperNav.style.opacity = '1';
            stepperNav.style.pointerEvents = 'all';
            stepperNav.style.transform = 'translateY(0)';
        }
    });
}, {
    rootMargin: "0px 0px 200px 0px",
    threshold: 0
});

if (footer && stepperNav) hideObserver.observe(footer);

/* --- LÓGICA DE EXPANSIÓN SIN PARPADEO --- */
const lightbox = document.getElementById('lightbox-overlay');
const lightboxImg = document.getElementById('lightbox-img');

document.addEventListener('click', (e) => {
    if (e.target.classList.contains('js-zoomable')) {
        lightboxImg.src = e.target.src;
        lightbox.classList.add('active');
        document.body.classList.add('no-scroll');
        return;
    }

    if (lightbox && lightbox.classList.contains('active')) {
        lightbox.classList.remove('active');
        document.body.classList.remove('no-scroll');
        setTimeout(() => { lightboxImg.src = ""; }, 300);
    }
});

/* --- LÓGICA MULTI-CARRUSEL (PARA TODOS LOS CASOS) --- */
const allCarousels = document.querySelectorAll('.study-carousel-container, .carousel-track');

allCarousels.forEach((track) => {
    const container = track.closest('.carousel-main-container') || track.parentElement;
    const dots = container.querySelectorAll('.dot');
    const prevBtn = container.querySelector('.prev-btn');
    const nextBtn = container.querySelector('.next-btn');

    const updateState = () => {
        const width = track.clientWidth;
        if (!width) return;
        const currentIndex = Math.floor((track.scrollLeft + 10) / width);
        dots.forEach((dot, i) => dot.classList.toggle('active', i === currentIndex));
        const atStart = track.scrollLeft <= 10;
        const atEnd = track.scrollLeft >= track.scrollWidth - track.clientWidth - 10;
        if (prevBtn) prevBtn.disabled = atStart;
        if (nextBtn) nextBtn.disabled = atEnd;
    };

    track.addEventListener('scroll', updateState, { passive: true });

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            track.scrollBy({ left: -track.clientWidth, behavior: 'smooth' });
        });
    }
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            track.scrollBy({ left: track.clientWidth, behavior: 'smooth' });
        });
    }

    updateState();
});
/* --- SCROLL REVEAL --- */
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.10, rootMargin: '0px 0px -30px 0px' });

document.querySelectorAll('[data-animate]').forEach(el => revealObserver.observe(el));

// Auto-anima elementos estructurales de casos de estudio
document.querySelectorAll(
    '.process-header, .stat-card, .metric-card, .highlight-list, ' +
    '.image-zoom-trigger, .data-box, .technical-table-wrapper, ' +
    '.impact-dashboard-grid, .carousel-main-container'
).forEach(el => {
    if (!el.closest('.project-progress-nav') && !el.dataset.animate) {
        el.dataset.animate = '';
        revealObserver.observe(el);
    }
});

/* --- CHAPTER GATE ANIMATION --- */
(function () {
    const caps = document.querySelectorAll('section[id^="cap"]');
    if (!caps.length) return;
    caps.forEach(el => el.classList.add('chapter-reveal'));
    const gate = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            gate.unobserve(entry.target);
        });
    }, { rootMargin: '0px 0px -60px 0px', threshold: 0 });
    caps.forEach(el => gate.observe(el));
})();

/* --- BEFORE/AFTER SLIDER LOGIC --- */
const sliderContainer = document.querySelector('.comparison-slider-container');
const sliderHandle = document.querySelector('.slider-handle');
const imgOverlay = document.querySelector('.img-overlay');

if (sliderContainer && sliderHandle) {
    const moveSlider = (e) => {
        const rect = sliderContainer.getBoundingClientRect();
        // Detectamos si es touch o mouse
        const x = e.type.includes('touch') ? e.touches[0].clientX : e.clientX;
        let position = x - rect.left;

        // Validamos límites para que no se salga del contenedor
        if (position < 0) position = 0;
        if (position > rect.width) position = rect.width;

        const percentage = (position / rect.width) * 100;

        sliderHandle.style.left = `${percentage}%`;
        imgOverlay.style.width = `${percentage}%`;
    };

    // Eventos de Mouse
    sliderContainer.addEventListener('mousemove', moveSlider);
    // Eventos de Touch para móvil
    sliderContainer.addEventListener('touchmove', moveSlider, { passive: true });
}
