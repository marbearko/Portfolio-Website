document.addEventListener('DOMContentLoaded', () => {
    const htmlElement = document.documentElement;
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const playSound = (name) => {
        if (typeof SFX !== 'undefined') SFX.play(name);
    };

    /* ---------- Theme Toggle ---------- */
    const themeToggle = document.querySelector('.theme-toggle');

    function setTheme(theme) {
        htmlElement.setAttribute('data-theme', theme);
        try {
            localStorage.setItem('theme', theme);
        } catch (e) { /* storage blocked: theme still applies for this page */ }

        themeToggle.innerHTML = icon(theme === 'dark' ? 'moon' : 'sun');
    }

    // Tracked here because the cross-fade applies the theme a moment later,
    // and rapid clicks need to see the latest choice
    let currentTheme = htmlElement.getAttribute('data-theme');

    themeToggle?.addEventListener('click', () => {
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        currentTheme = newTheme;
        playSound('toggle');

        // Cross-fade the whole page where supported, otherwise switch instantly
        if (document.startViewTransition && !reduceMotion.matches) {
            // (a quick double-click skips the first fade; that's expected, not an error)
            document.startViewTransition(() => setTheme(newTheme)).ready.catch(() => { });
        } else {
            setTheme(newTheme);
        }
    });

    /* ---------- Sound Toggle ---------- */
    const soundToggle = document.querySelector('.sound-toggle');

    soundToggle?.addEventListener('click', () => {
        const on = !SFX.enabled;
        SFX.setEnabled(on);
        soundToggle.setAttribute('aria-pressed', on);
        soundToggle.innerHTML = icon(on ? 'volume-on' : 'volume-off');
        playSound('unmute');
    });

    // Arrows anywhere on the site (home scroll arrow, case study arrows)
    document.addEventListener('click', (e) => {
        if (e.target.closest('.scroll-arrow-container, .arrow-link')) playSound('arrow');
    });

    // Links with data-sound="..." play that sound when clicked. If the link
    // leaves the page, navigation waits a moment so the sound isn't cut off.
    const NAVIGATION_SOUND_DELAY = 220; // ms

    document.addEventListener('click', (e) => {
        const link = e.target.closest('a[data-sound]');
        if (!link) return;
        playSound(link.dataset.sound);

        const opensHere = link.target !== '_blank' && e.button === 0
            && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
        if (opensHere && typeof SFX !== 'undefined' && SFX.enabled) {
            e.preventDefault();
            setTimeout(() => { window.location.href = link.href; }, NAVIGATION_SOUND_DELAY);
        }
    });

    /* ---------- Hamburger Menu ---------- */
    const hamburgerBtn = document.querySelector('.hamburger-menu');
    const navLinks = document.querySelector('.nav-links');

    function setMenuOpen(open) {
        navLinks.classList.toggle('active', open);
        hamburgerBtn.setAttribute('aria-expanded', open);
        hamburgerBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        hamburgerBtn.innerHTML = icon(open ? 'close' : 'menu');
    }

    if (hamburgerBtn && navLinks) {
        hamburgerBtn.addEventListener('click', () => {
            setMenuOpen(!navLinks.classList.contains('active'));
        });

        // Close when a link is clicked, when tapping outside, or on Escape
        navLinks.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => setMenuOpen(false));
        });
        // composedPath() is the route the click took when it happened, so it
        // still works if the tapped icon was swapped out (menu <-> X) since
        const navbar = hamburgerBtn.closest('.navbar');
        document.addEventListener('click', (e) => {
            if (navLinks.classList.contains('active') && !e.composedPath().includes(navbar)) setMenuOpen(false);
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navLinks.classList.contains('active')) {
                setMenuOpen(false);
                hamburgerBtn.focus();
            }
        });
        // Reset if the window grows past the mobile breakpoint while open
        matchMedia('(min-width: 769px)').addEventListener('change', (e) => {
            if (e.matches) setMenuOpen(false);
        });
    }

    /* ---------- Experience Timeline (built from content.js) ---------- */
    const timelineNav = document.getElementById('experience-timeline');
    const contentDisplay = document.getElementById('experience-panels');

    if (timelineNav && contentDisplay && typeof SITE_CONTENT !== 'undefined') {
        const experience = SITE_CONTENT.experience;

        timelineNav.innerHTML = experience.map((item, i) => `
            ${i > 0 ? '<span class="timeline-line" aria-hidden="true"></span>' : ''}
            <button class="timeline-item" type="button" role="tab" id="exp-tab-${i}"
                aria-controls="exp-panel-${i}" aria-selected="false" tabindex="-1">
                <span class="year-label">${item.label}</span>
                <span class="pixel-sprite folder-icon" aria-hidden="true"></span>
            </button>
        `).join('');

        // Every card is rendered up front and stacked in the same spot, so
        // switching is a smooth cross-fade with no layout jump.
        contentDisplay.innerHTML = experience.map((item, i) => `
            <div class="content-card" role="tabpanel" id="exp-panel-${i}" aria-labelledby="exp-tab-${i}" tabindex="0">
                <h3>${item.date}</h3>
                <h4>${item.role}</h4>
                <ul>
                    ${item.points.map(point => `<li>${point}</li>`).join('')}
                </ul>
                <div class="skills-tags">
                    ${item.skills.map(skill => `<span class="tag">${skill}</span>`).join('')}
                </div>
            </div>
        `).join('');

        const tabs = Array.from(timelineNav.querySelectorAll('.timeline-item'));
        const panels = Array.from(contentDisplay.querySelectorAll('.content-card'));
        let activeIndex = 0;

        // Size the box to the visible card (CSS transitions the change)
        function fitHeight() {
            const cs = getComputedStyle(contentDisplay);
            const frame = ['paddingTop', 'paddingBottom', 'borderTopWidth', 'borderBottomWidth']
                .reduce((sum, prop) => sum + parseFloat(cs[prop]), 0);
            contentDisplay.style.height = `${panels[activeIndex].offsetHeight + frame}px`;
        }
        // Re-fit when text reflows (window resize, web font load)
        const resizeObserver = new ResizeObserver(fitHeight);
        panels.forEach(panel => resizeObserver.observe(panel));

        function selectExperience(index, { focus = false, scroll = true, sound = true } = {}) {
            if (sound && index !== activeIndex) playSound('folder');
            activeIndex = index;
            fitHeight();
            tabs.forEach((tab, i) => {
                const selected = i === index;
                tab.classList.toggle('active', selected);
                tab.setAttribute('aria-selected', selected);
                tab.tabIndex = selected ? 0 : -1;
                panels[i].classList.toggle('active', selected);
                panels[i].setAttribute('aria-hidden', !selected);
                panels[i].inert = !selected;
            });
            if (focus) tabs[index].focus({ preventScroll: true });

            // Keep the active folder visible when the timeline scrolls sideways on mobile
            if (scroll && timelineNav.scrollWidth > timelineNav.clientWidth) {
                const tab = tabs[index];
                timelineNav.scrollTo({
                    left: tab.offsetLeft - (timelineNav.clientWidth - tab.offsetWidth) / 2,
                    behavior: reduceMotion.matches ? 'auto' : 'smooth'
                });
            }
        }

        tabs.forEach((tab, i) => {
            tab.addEventListener('click', () => selectExperience(i));
            tab.addEventListener('keydown', (e) => {
                const keys = {
                    ArrowDown: i + 1, ArrowRight: i + 1,
                    ArrowUp: i - 1, ArrowLeft: i - 1,
                    Home: 0, End: tabs.length - 1
                };
                if (!(e.key in keys)) return;
                e.preventDefault();
                const next = (keys[e.key] + tabs.length) % tabs.length;
                selectExperience(next, { focus: true });
            });
        });

        selectExperience(0, { scroll: false, sound: false });
    }

    /* ---------- Project Cards (built from content.js) ---------- */
    const projectsGrid = document.getElementById('projects-grid');

    if (projectsGrid && typeof SITE_CONTENT !== 'undefined') {
        projectsGrid.innerHTML = SITE_CONTENT.projects.map(project => {
            const { link } = project;
            const external = link.external ? 'target="_blank" rel="noopener"' : '';
            const externalIcon = link.external ? icon('external') : '';
            const position = project.imagePosition ? `style="object-position: ${project.imagePosition};"` : '';
            const { caption } = project;

            // Card (title, description and button slide over the image on
            // hover), with a small caption underneath it
            return `
                <div class="project-item">
                    <article class="project-card">
                        <img src="${project.image}" alt="${project.imageAlt || ''}" class="project-image"
                            loading="lazy" decoding="async" ${position}>
                        <div class="project-info">
                            <h3>${project.title}</h3>
                            <p>${project.description}</p>
                            <a href="${link.href}" class="case-study-btn" ${external}
                                data-sound="navigate">${link.label}${externalIcon}</a>
                        </div>
                    </article>
                    ${caption ? `
                        <p class="project-caption">
                            ${caption.text ? `<span class="project-caption-title">${caption.text}</span>` : ''}
                            ${caption.year ? `<span class="project-caption-year">${caption.year}</span>` : ''}
                        </p>` : ''}
                </div>`;
        }).join('');
    }

    /* ---------- Current Section in Navbar ----------
       On the home page, the nav link for the section you're looking at is
       highlighted. (Other pages set it with <site-nav current="...">.) */
    const sectionLinks = Array.from(document.querySelectorAll('.nav-link[data-section]'))
        .filter(link => document.getElementById(link.dataset.section));

    if (sectionLinks.length && document.querySelector('site-nav[home]')) {
        const setCurrent = (id) => {
            sectionLinks.forEach(link => {
                if (link.dataset.section === id) link.setAttribute('aria-current', 'true');
                else link.removeAttribute('aria-current');
            });
        };

        // A section counts as "current" when it crosses a line ~40% down the screen
        const sectionObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) setCurrent(entry.target.id);
            });
        }, { rootMargin: '-40% 0px -59% 0px' });

        sectionLinks.forEach(link => sectionObserver.observe(document.getElementById(link.dataset.section)));
    }

    /* ---------- Image Lightbox ----------
       Case study images open full screen when clicked/tapped. Close with the
       X, Esc, or a click anywhere. */
    const zoomableSelector = [
        '.mockup-container img',
        '.project-mockup-large img',
        '.split-container-image img',
        '.full-width-image-section img'
    ].join(',');
    const zoomableImages = document.querySelectorAll(zoomableSelector);

    if (zoomableImages.length && 'HTMLDialogElement' in window) {
        const lightbox = document.createElement('dialog');
        lightbox.className = 'lightbox';
        lightbox.setAttribute('aria-label', 'Enlarged image');
        lightbox.innerHTML = `
            <button class="lightbox-close" type="button" aria-label="Close">${icon('close')}</button>
            <div class="lightbox-stage">
                <img class="lightbox-image" alt="">
            </div>`;
        document.body.append(lightbox);

        const image = lightbox.querySelector('.lightbox-image');
        const closeButton = lightbox.querySelector('.lightbox-close');
        let opener = null;

        function openLightbox(source) {
            opener = source;
            image.src = source.currentSrc || source.src;
            image.alt = source.alt;
            lightbox.showModal();
        }

        lightbox.addEventListener('close', () => {
            opener?.focus({ preventScroll: true });
        });

        zoomableImages.forEach(img => {
            img.classList.add('zoomable');
            img.tabIndex = 0;
            img.setAttribute('role', 'button');
            img.setAttribute('aria-label', `Enlarge image: ${img.alt}`);
            img.addEventListener('click', () => openLightbox(img));
            img.addEventListener('keydown', (e) => {
                if (e.key !== 'Enter' && e.key !== ' ') return;
                e.preventDefault();
                openLightbox(img);
            });
        });

        // The X plays the same sound as the theme toggle
        closeButton.addEventListener('click', () => playSound('toggle'));

        // Any click (X, image, or the dark area around it) closes the lightbox
        lightbox.addEventListener('click', () => lightbox.close());
    }

    /* ---------- Scroll Reveal ----------
       Cards and section headings fade up as they scroll into view. Anything
       already on screen at load is left alone, and it's skipped entirely for
       people who prefer reduced motion. Works on every page automatically. */
    const revealSelector = [
        'main > section > h2',
        '.case-study-project-header',
        '.timeline-nav',
        '.experience-content-display',
        '.project-item',
        '.overview-card',
        '.takeaway-card',
        '.competitor-card',
        '.key-insight-card',
        '.case-study-challenge-box',
        '.learning-project-row',
        '.project-mockup-large',
        '.mockup-container',
        '.split-container',
        '.footer-content'
    ].join(',');

    if ('IntersectionObserver' in window && !reduceMotion.matches) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            });
        }, { rootMargin: '0px 0px -8% 0px' });

        document.querySelectorAll(revealSelector).forEach(el => {
            if (el.getBoundingClientRect().top < window.innerHeight) return;

            // Stagger siblings in the same grid/row so they cascade in
            const siblings = Array.from(el.parentElement.children).filter(c => c.matches(revealSelector));
            const index = Math.min(siblings.indexOf(el), 4);
            el.style.setProperty('--reveal-delay', `${index * 80}ms`);

            el.classList.add('reveal');
            observer.observe(el);
        });
    }
});
