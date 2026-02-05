/**
 * Component Loader - Loads shared header and footer components
 * This script must be loaded in the <head> with defer, or at the end of <body>
 */

(function() {
    'use strict';

    // Determine base path based on current page location
    function getBasePath() {
        const path = window.location.pathname;
        // If we're in a subdirectory, adjust the base path
        const depth = (path.match(/\//g) || []).length - 1;
        let basePath = '';
        for (let i = 0; i < depth; i++) {
            basePath += '../';
        }
        return basePath || './';
    }

    // Load HTML component into target element
    async function loadComponent(url, targetSelector, position = 'replace') {
        try {
            const response = await fetch(url, {
                headers: {
                    'Accept': 'text/plain'
                }
            });
            if (!response.ok) {
                throw new Error(`Failed to load ${url}: ${response.status}`);
            }
            let html = await response.text();
            
            // Remove any injected live-server scripts (development only)
            html = html.replace(/<!-- Code injected by live-server -->[\s\S]*?<\/script>/g, '');
            
            const target = document.querySelector(targetSelector);
            
            if (target) {
                if (position === 'replace') {
                    target.outerHTML = html;
                } else if (position === 'prepend') {
                    target.insertAdjacentHTML('afterbegin', html);
                } else if (position === 'append') {
                    target.insertAdjacentHTML('beforeend', html);
                }
            }
            return true;
        } catch (error) {
            console.error(`Error loading component from ${url}:`, error);
            return false;
        }
    }

    // Initialize components when DOM is ready
    async function initComponents() {
        const basePath = getBasePath();
        
        // Load header and footer in parallel
        const [headerLoaded, footerLoaded] = await Promise.all([
            loadComponent(basePath + 'common/header.html', '#header-placeholder'),
            loadComponent(basePath + 'common/footer.html', '#footer-placeholder')
        ]);

        // After components are loaded, initialize their functionality
        if (headerLoaded || footerLoaded) {
            // Dispatch custom event to notify other scripts that components are ready
            document.dispatchEvent(new CustomEvent('componentsLoaded', {
                detail: { headerLoaded, footerLoaded }
            }));
            
            // Initialize header scroll effect
            initHeaderScroll();
            
            // Initialize mobile menu
            initMobileMenu();
            
            // Update active navigation link
            updateActiveNavLink();
        }
    }

    // Header scroll effect
    function initHeaderScroll() {
        const header = document.querySelector('.header');
        if (!header) return;

        let lastScrollTop = 0;
        let isScrolled = false;

        function handleScroll() {
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            
            // Add/remove scrolled class based on scroll position
            if (scrollTop > 50) {
                if (!isScrolled) {
                    header.classList.add('scrolled');
                    isScrolled = true;
                }
            } else {
                if (isScrolled) {
                    header.classList.remove('scrolled');
                    isScrolled = false;
                }
            }

            // Hide/show header based on scroll direction
            if (scrollTop > lastScrollTop && scrollTop > 200) {
                header.classList.add('hidden');
            } else {
                header.classList.remove('hidden');
            }

            lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
        }

        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll(); // Initial check
    }

    // Mobile menu functionality
    function initMobileMenu() {
        const toggle = document.querySelector('.mobile-menu-toggle');
        const mobileMenu = document.querySelector('.mobile-menu');
        const closeBtn = document.querySelector('.mobile-menu-close');
        const overlay = document.querySelector('.mobile-menu-overlay');
        const navLinks = document.querySelectorAll('.mobile-menu-nav a');

        if (!toggle || !mobileMenu) {
            console.log('Mobile menu elements not found');
            return;
        }

        function openMenu() {
            mobileMenu.classList.add('active');
            if (overlay) overlay.classList.add('active');
            document.body.style.overflow = 'hidden';
            toggle.classList.add('active');
        }

        function closeMenu() {
            mobileMenu.classList.remove('active');
            if (overlay) overlay.classList.remove('active');
            document.body.style.overflow = '';
            toggle.classList.remove('active');
        }

        toggle.addEventListener('click', function(e) {
            e.stopPropagation();
            if (mobileMenu.classList.contains('active')) {
                closeMenu();
            } else {
                openMenu();
            }
        });

        if (closeBtn) {
            closeBtn.addEventListener('click', closeMenu);
        }

        if (overlay) {
            overlay.addEventListener('click', closeMenu);
        }

        // Close menu when clicking nav links
        navLinks.forEach(link => {
            link.addEventListener('click', closeMenu);
        });

        // Close on escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && mobileMenu.classList.contains('active')) {
                closeMenu();
            }
        });
    }

    // Update active navigation link based on current page
    function updateActiveNavLink() {
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        const navLinks = document.querySelectorAll('.nav-list a, .mobile-nav-link');
        
        navLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (href === currentPage || 
                (currentPage === '' && href === 'index.html') ||
                (currentPage === 'index.html' && href === 'index.html')) {
                link.classList.add('active');
            }
        });
    }

    // Start loading components when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initComponents);
    } else {
        initComponents();
    }
})();
