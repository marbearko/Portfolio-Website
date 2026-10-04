/* =========================================================================
   SITE CONTENT
   -------------------------------------------------------------------------
   The Experience timeline and Projects grid on the home page are built from
   the lists below. To add something new, copy an existing entry, paste it
   where you want it to appear (lists render top-to-bottom / left-to-right),
   and edit the text. No HTML changes needed.
   ========================================================================= */

const SITE_CONTENT = {

    /* ---------- Experience ----------
       label   -> short text above the folder in the timeline (e.g. a year)
       date    -> small line at the top of the card
       role    -> large heading on the card
       points  -> bullet points
       skills  -> purple tags at the bottom
    */
    experience: [
        {
            label: '2025',
            date: 'May 2025 - August 2025',
            role: 'Undergraduate Intern - Argonne National Laboratory',
            points: [
                'Developed software features and designed user interfaces for Argonne’s AFLEET Tool.',
                'Improved frontend performance and UX to enhance usability and accessibility.'
            ],
            skills: ['HTML', 'CSS', 'JavaScript', 'GitHub', 'Figma']
        },
        {
            label: '2024',
            date: 'May 2024 - August 2024',
            role: 'Undergraduate Intern - Argonne National Laboratory',
            points: [
                'Analyzed water reuse practices across three states to support sustainability and policy research of biofuel crop irrigation.',
                'Collected and processed data by working with environmental and facility managers.',
                'Built a climate data database and created documentation to ensure long-term usability and data accessibility.'
            ],
            skills: ['Excel', 'MySQL', 'Docker', 'PhpMyAdmin', 'DataGrip']
        },
        {
            label: '2022',
            date: 'June 2022 - August 2022',
            role: 'Intern/Analyst - NuWay Electronics, Inc.',
            points: [
                'Assisted in migrating from a legacy ERP system to Dynamics 365 Business Central.',
                'Conducted inventory management and reorganized storage areas to improve efficiency.',
                'Collaborated with management and the warehouse team to address inventory challenges and implement solutions.'
            ],
            skills: ['Excel', 'Dynamics 365 Business Central']
        }
    ],

    /* ---------- Projects ----------
       title, description -> text shown on the card
       caption            -> small text under the card, shown as "text · year".
                             Both parts are optional; leave out `caption`
                             entirely for no caption.
       image, imageAlt    -> cover image and a short description of it for
                             screen readers (say what's in the picture)
       imagePosition      -> optional crop focus: 'center' (default), 'top', 'bottom'...
       link.label         -> button text
       link.href          -> case study page (e.g. 'newproject.html') or external URL
       link.external      -> true opens in a new tab with an external-link icon

       Case study pages (links that aren't external) also get a
       "Next project" link at the bottom, cycling through them in this order.
    */
    projects: [
        {
            title: 'This Website!',
            description: 'Designed in Figma and developed through experimentation with Google Antigravity.',
            caption: { text: 'My Portfolio', year: '2026' },
            image: 'assets/web/portfolio-cover.webp',
            imageAlt: 'This portfolio’s home page: a “Hello World!” greeting beside a pixel art globe',
            link: { label: 'GitHub', href: 'https://github.com/marbearko/Portfolio-Website', external: true }
        },
        {
            title: 'CaloriMe',
            description: 'A calorie-tracking mobile app designed for a UI/UX course project.',
            caption: { text: 'CaloriMe - UX Class Project', year: '2025' },
            image: 'assets/web/calorime-cover.webp',
            imageAlt: 'CaloriMe app screens on an orange background',
            link: { label: 'case study', href: 'calorime.html' }
        },
        {
            title: 'Google UX Design',
            description: 'Three introductory UI/UX projects exploring user research, wireframing, and prototyping.',
            caption: { text: 'Google UX Design Certificate', year: '2023' },
            image: 'assets/web/google-ux-cover.webp',
            imageAlt: 'Google UX Design Professional Certificate from Coursera',
            imagePosition: 'top',
            link: { label: 'case study', href: 'googleux.html' }
        }
    ]
};
