/* =========================================================================
   SHARED COMPONENTS
   -------------------------------------------------------------------------
   Load these in <head> (without defer) on every page, in this order:
       <script src="content.js"></script>
       <script src="sounds.js"></script>
       <script src="icons.js"></script>
       <script src="components.js"></script>
   Then use the components in <body>:
       <site-nav></site-nav>          add `home` on index.html, or
                                      current="projects" to highlight a link
       <site-footer></site-footer>
       <next-project></next-project>  "Next project" link for case studies
       <star-rating value="3"></star-rating>
   Editing the nav links or footer here updates every page at once.
   ========================================================================= */

(function () {
    const root = document.documentElement;

    // Apply the saved theme before the page paints (prevents a light/dark flash)
    let theme = 'dark';
    try {
        theme = localStorage.getItem('theme') || 'dark';
    } catch (e) { /* storage blocked: keep default */ }
    root.setAttribute('data-theme', theme);
    root.classList.add('js');

    // Expose the device pixel ratio to CSS so pixel art can snap to whole
    // device pixels (keeps sprites crisp on 125%/150% displays and when zoomed)
    const syncPixelRatio = () => {
        const dpr = window.devicePixelRatio || 1;
        root.style.setProperty('--dpr', dpr);
        matchMedia(`(resolution: ${dpr}dppx)`).addEventListener('change', syncPixelRatio, { once: true });
    };
    syncPixelRatio();
})();

// `section` is the id of the home page section each link points to
const NAV_LINKS = [
    { label: 'Home', hash: 'top', section: 'home' },
    { label: 'Experience', hash: 'experience', section: 'experience' },
    { label: 'Projects', hash: 'projects', section: 'projects' }
];

// size: 'small' shows the link as a compact text link next to the copyright
const CONTACT_LINKS = [
    { label: 'Say Hello', href: 'mailto:marion@krowczyk.com', icon: 'email', ariaLabel: 'Email' },
    { label: 'Connect on LinkedIn', href: 'https://www.linkedin.com/in/marionkrowczyk/', icon: 'linkedin', ariaLabel: 'LinkedIn', external: true },
    { label: 'GitHub', href: 'https://github.com/marbearko', icon: 'github', ariaLabel: 'GitHub', external: true, size: 'small' }
];

class SiteNav extends HTMLElement {
    connectedCallback() {
        const onHome = this.hasAttribute('home');
        const base = this.getAttribute('base') || '';
        const current = this.getAttribute('current');
        const hrefFor = ({ hash }) => {
            if (onHome) return `#${hash}`;
            return hash === 'top' ? `${base}index.html` : `${base}index.html#${hash}`;
        };
        const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
        const soundOn = typeof SFX !== 'undefined' && SFX.enabled;

        this.innerHTML = `
            <nav class="navbar" aria-label="Main">
                <div class="nav-content">
                    <button class="hamburger-menu" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="nav-links">
                        ${icon('menu')}
                    </button>
                    <div class="nav-links" id="nav-links">
                        ${NAV_LINKS.map(link => `
                            <a href="${hrefFor(link)}" class="nav-link" data-section="${link.section}"
                                ${link.section === current ? 'aria-current="true"' : ''}>${link.label}</a>`).join('')}
                    </div>
                    <div class="nav-actions">
                        <button class="sound-toggle" type="button" aria-label="Sound effects" aria-pressed="${soundOn}"
                            ${typeof SFX === 'undefined' ? 'hidden' : ''}>
                            ${icon(soundOn ? 'volume-on' : 'volume-off')}
                        </button>
                        <button class="theme-toggle" type="button" aria-label="Toggle dark mode">
                            ${icon(isDark ? 'moon' : 'sun')}
                        </button>
                    </div>
                </div>
            </nav>`;
    }
}

class SiteFooter extends HTMLElement {
    connectedCallback() {
        const year = new Date().getFullYear();
        const linkAttrs = link => `href="${link.href}" aria-label="${link.ariaLabel}"
            ${link.external ? 'target="_blank" rel="noopener"' : ''}`;
        const bigLinks = CONTACT_LINKS.filter(link => link.size !== 'small');
        const smallLinks = CONTACT_LINKS.filter(link => link.size === 'small');

        this.innerHTML = `
            <footer class="footer">
                <div class="footer-content">
                    <div class="footer-left">
                        <h3 class="footer-cta">Interested in working together?</h3>
                        <p class="footer-description">
                            I’m currently open to new opportunities. Questions or just want to say hi? I’d love to
                            connect with you!
                        </p>
                        <div class="footer-meta">
                            <p class="copyright">©${year} All rights reserved. Made with lots of <span class="heart" role="img" aria-label="love">♥</span> and <span class="coffee">${icon('coffee', { label: 'coffee' })}</span>.</p>
                            ${smallLinks.map(link => `
                                <a ${linkAttrs(link)} class="footer-small-link">
                                    ${icon(link.icon)}
                                    <span>${link.label}</span>
                                </a>`).join('')}
                        </div>
                    </div>
                    <div class="footer-right">
                        ${bigLinks.map(link => `
                            <a ${linkAttrs(link)} class="social-button">
                                ${icon(link.icon)}
                                <span>${link.label}</span>
                            </a>`).join('')}
                    </div>
                </div>
            </footer>`;
    }
}

// Links to the next case study, in the order of the projects list in
// content.js (projects with external links are skipped). Loops around.
class NextProject extends HTMLElement {
    connectedCallback() {
        if (typeof SITE_CONTENT === 'undefined') return;

        const pageName = path => decodeURIComponent(path).split('/').pop().replace(/\.html$/, '');
        const caseStudies = SITE_CONTENT.projects.filter(project => !project.link.external);
        const index = caseStudies.findIndex(project => pageName(project.link.href) === pageName(location.pathname));
        const next = caseStudies[(index + 1) % caseStudies.length];
        if (!next || caseStudies[index] === next) return;

        this.innerHTML = `
            <nav class="next-project" aria-label="Next project">
                <a href="${next.link.href}" class="next-project-link" data-sound="navigate">
                    <img src="${next.image}" alt="" class="next-project-image" loading="lazy" decoding="async"
                        ${next.imagePosition ? `style="object-position: ${next.imagePosition};"` : ''}>
                    <span class="next-project-text">
                        <span class="next-project-label">Next project</span>
                        <span class="next-project-title">${next.title}</span>
                    </span>
                    <span class="pixel-sprite arrow-sprite next-project-arrow" aria-hidden="true"></span>
                </a>
            </nav>`;
    }
}

// Five stars with `value` filled in; screen readers hear "3 out of 5 stars"
class StarRating extends HTMLElement {
    connectedCallback() {
        const value = Number(this.getAttribute('value')) || 0;
        const stars = Array.from({ length: 5 }, (_, i) => icon(i < value ? 'star' : 'star-empty')).join('');
        this.innerHTML = `<span class="star-rating" role="img" aria-label="${value} out of 5 stars">${stars}</span>`;
    }
}

customElements.define('site-nav', SiteNav);
customElements.define('site-footer', SiteFooter);
customElements.define('next-project', NextProject);
customElements.define('star-rating', StarRating);
