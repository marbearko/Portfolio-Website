document.addEventListener('DOMContentLoaded', () => {
    // Theme Toggle Logic
    /*const themeToggle = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;
    const themeIcon = themeToggle.querySelector('i'); */
    const themeToggleMobile = document.getElementById('theme-toggle-mobile');
    const themeToggleDesktop = document.getElementById('theme-toggle-desktop');
    const htmlElement = document.documentElement;

    // Check for saved user preference, if any, on load of the website
    const savedTheme = localStorage.getItem('theme') || 'dark';
    htmlElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    // Click listeners to both theme toggle buttons
    themeToggleMobile.addEventListener('click', toggleTheme);
    themeToggleDesktop.addEventListener('click', toggleTheme);

    function toggleTheme() {
        const currentTheme = htmlElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

        htmlElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcon(newTheme);
    }

    function updateThemeIcon(theme) {
        // Update icons in both buttons
        const allThemeIcons = document.querySelectorAll('.theme-toggle i');
        allThemeIcons.forEach(icon => {
            if (theme === 'dark') {
                icon.classList.remove('fa-sun');
                icon.classList.add('fa-moon');
            } else {
                icon.classList.remove('fa-moon');
                icon.classList.add('fa-sun');
            }
        });
    }

    // Hamburger Menu Logic
    const hamburgerBtn = document.querySelector('.hamburger-menu');
    const navLinks = document.querySelector('.nav-links');

    hamburgerBtn.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        const icon = hamburgerBtn.querySelector('i');
        if (navLinks.classList.contains('active')) {
            icon.classList.remove('fa-bars');
            icon.classList.add('fa-xmark');
        } else {
            icon.classList.remove('fa-xmark');
            icon.classList.add('fa-bars');
        }
    });

    // Close menu when a link is clicked
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            const icon = hamburgerBtn.querySelector('i');
            icon.classList.remove('fa-xmark');
            icon.classList.add('fa-bars');
        });
    });

    // Experience Section Logic
    const timelineItems = document.querySelectorAll('.timeline-item');
    const contentDisplay = document.querySelector('.experience-content-display');

    // Data for experience content (to be easily editable)
    const experienceData = {
        '2025': {
            date: 'May 2025 - August 2025',
            company: 'Undergraduate Intern - Argonne National Laboratory',
            description: [
                'Developed software features and designed user interfaces for Argonne’s AFLEET Tool.',
                'Improved frontend performance and UX to enhance usability and accessibility.'
            ],
            skills: ['HTML', 'CSS', 'JavaScript', 'GitHub', 'Figma']
        },
        '2024': {
            date: 'May 2024 - August 2024',
            company: 'Undergraduate Intern - Argonne National Laboratory',
            description: [
                'Analyzed water reuse practices across three states to support sustainability and policy research of biofuel crop irrigation.',
                'Collected and processed data by working with environmental and facility managers.',
                'Built a climate data database and created documentation to ensure long-term usability and data accessibility.',
            ],
            skills: ['Excel', 'MySQL', 'Docker', 'PhpMyAdmin', 'DataGrip']
        },
        '2022': {
            date: 'June 2022 - August 2022',
            company: 'Intern/Analyst - NuWay Electronics, Inc.',
            description: [
                'Assisted in migrating from a legacy ERP system to Dynamics 365 Business Central.',
                'Conducted inventory management and reorganized storage areas to improve efficiency.',
                'Collaborated with management and the warehouse team to address inventory challenges and implement solutions.',
            ],
            skills: ['Excel', 'Dynamics 365 Business Central']
        }
    };

    // Initialize content
    updateExperienceContent('2025');

    timelineItems.forEach(item => {
        item.addEventListener('click', () => {
            // Remove active class from all items
            timelineItems.forEach(i => i.classList.remove('active'));
            // Add active class to clicked item
            item.classList.add('active');

            // Update content
            const year = item.getAttribute('data-year');
            updateExperienceContent(year);
        });
    });

    function updateExperienceContent(year) {
        const data = experienceData[year];
        if (!data) return;

        // Animate out
        contentDisplay.style.opacity = '0';

        setTimeout(() => {
            contentDisplay.innerHTML = `
                <div class="content-card">
                    <h3>${data.date}</h3>
                    <h4>${data.company}</h4>
                    <ul>
                        ${data.description.map(point => `<li>${point}</li>`).join('')}
                    </ul>
                    <div class="skills-tags">
                        ${data.skills.map(skill => `<span class="tag">${skill}</span>`).join('')}
                    </div>
                </div>
            `;
            // Animate in
            contentDisplay.style.opacity = '1';
        }, 300);
    }

    // Carousel Logic
    const initializeCarousel = (carouselId) => {
        const carousel = document.querySelector(carouselId);
        if (!carousel) return;

        const track = carousel.querySelector('.carousel-track');
        const slides = Array.from(track.children);
        const nextButton = carousel.querySelector('.next-btn');
        const prevButton = carousel.querySelector('.prev-btn');
        const dotsNav = carousel.querySelector('.carousel-dots-nav');
        const dots = Array.from(dotsNav.children);
        const captionText = carousel.querySelector('.carousel-caption-text');

        // Arrange slides side by side
        // But since we use display: flex on track, and min-width: 100% on slides, 
        // they are already sized correctly. We just need to transform the track.

        const updateSlidePosition = (targetIndex) => {
            const amountToMove = -100 * targetIndex;
            track.style.transform = `translateX(${amountToMove}%)`;
        }

        const updateDots = (currentDot, targetDot) => {
            currentDot.classList.remove('current-slide');
            targetDot.classList.add('current-slide');
        }

        const updateCaption = (targetSlide) => {
            captionText.textContent = targetSlide.getAttribute('data-caption');
        }

        const moveToSlide = (currentSlide, targetSlide, targetDot, targetIndex) => {
            updateSlidePosition(targetIndex);

            // Update current class tracking
            currentSlide.classList.remove('current-slide');
            targetSlide.classList.add('current-slide');

            updateDots(dots.find(d => d.classList.contains('current-slide')), targetDot);
            updateCaption(targetSlide);
        }

        // Button Listeners
        nextButton.addEventListener('click', () => {
            const currentSlide = track.querySelector('.current-slide');
            let nextSlide = currentSlide.nextElementSibling;
            let targetDot = dots.find(d => d.classList.contains('current-slide')).nextElementSibling;

            // Loop back to start if at end
            let targetIndex;
            if (!nextSlide) {
                targetIndex = 0;
                nextSlide = slides[0];
                targetDot = dots[0];
            } else {
                targetIndex = slides.indexOf(nextSlide);
            }

            moveToSlide(currentSlide, nextSlide, targetDot, targetIndex);
        });

        prevButton.addEventListener('click', () => {
            const currentSlide = track.querySelector('.current-slide');
            let prevSlide = currentSlide.previousElementSibling;
            let targetDot = dots.find(d => d.classList.contains('current-slide')).previousElementSibling;

            // Loop to end if at start
            let targetIndex;
            if (!prevSlide) {
                targetIndex = slides.length - 1;
                prevSlide = slides[slides.length - 1];
                targetDot = dots[dots.length - 1];
            } else {
                targetIndex = slides.indexOf(prevSlide);
            }

            moveToSlide(currentSlide, prevSlide, targetDot, targetIndex);
        });

        // Dot Listeners
        dots.forEach((dot, index) => {
            dot.addEventListener('click', (e) => {
                const currentSlide = track.querySelector('.current-slide');
                const targetSlide = slides[index];
                const targetDot = dot;

                if (currentSlide !== targetSlide) {
                    moveToSlide(currentSlide, targetSlide, targetDot, index);
                }
            });
        });
    };

    // Initialize all carousels
    ['#carousel-project-1', '#carousel-project-2', '#carousel-project-3'].forEach(id => {
        initializeCarousel(id);
    });
});
