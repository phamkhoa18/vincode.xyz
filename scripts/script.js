// Newpath Web Clone - JavaScript

document.addEventListener('DOMContentLoaded', () => {
    initCarousel();
    initProjectsCarousel();
    initScrollReveal();
    initSmoothScroll();
    initMobileMenu();
    initHeaderScroll();
});

// Carousel Functionality
function initCarousel() {
    const track = document.querySelector('.carousel-track');
    const prevBtn = document.querySelector('.carousel-btn.prev');
    const nextBtn = document.querySelector('.carousel-btn.next');
    
    if (!track || !prevBtn || !nextBtn) return;
    
    const slideWidth = 374; // slide width + gap
    let currentPosition = 0;
    
    function updateCarousel() {
        track.scrollTo({
            left: currentPosition,
            behavior: 'smooth'
        });
    }
    
    function getMaxScroll() {
        return track.scrollWidth - track.clientWidth;
    }
    
    prevBtn.addEventListener('click', () => {
        currentPosition = Math.max(0, currentPosition - slideWidth);
        updateCarousel();
    });
    
    nextBtn.addEventListener('click', () => {
        currentPosition = Math.min(getMaxScroll(), currentPosition + slideWidth);
        updateCarousel();
    });
    
    // Update button states on scroll
    track.addEventListener('scroll', () => {
        currentPosition = track.scrollLeft;
        prevBtn.style.opacity = currentPosition <= 0 ? '0.5' : '1';
        nextBtn.style.opacity = currentPosition >= getMaxScroll() ? '0.5' : '1';
    });
    
    // Auto-play carousel (optional)
    let autoplayInterval;
    
    function startAutoplay() {
        autoplayInterval = setInterval(() => {
            if (currentPosition >= getMaxScroll()) {
                currentPosition = 0;
            } else {
                currentPosition += slideWidth;
            }
            updateCarousel();
        }, 5000);
    }
    
    function stopAutoplay() {
        clearInterval(autoplayInterval);
    }
    
    // Pause autoplay on hover
    track.addEventListener('mouseenter', stopAutoplay);
    track.addEventListener('mouseleave', startAutoplay);
    
    // Start autoplay
    startAutoplay();
}

// Projects Carousel with Drag and Auto-scroll
function initProjectsCarousel() {
    const track = document.querySelector('.projects-scroll-track');
    if (!track) return;
    
    // Drag scroll functionality
    let isDown = false;
    let startX;
    let scrollLeft;
    
    track.addEventListener('mousedown', (e) => {
        isDown = true;
        track.classList.add('dragging');
        startX = e.pageX - track.offsetLeft;
        scrollLeft = track.scrollLeft;
        stopAutoScroll();
    });
    
    track.addEventListener('mouseleave', () => {
        isDown = false;
        track.classList.remove('dragging');
        startAutoScroll();
    });
    
    track.addEventListener('mouseup', () => {
        isDown = false;
        track.classList.remove('dragging');
        startAutoScroll();
    });
    
    track.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        e.preventDefault();
        const x = e.pageX - track.offsetLeft;
        const walk = (x - startX) * 2;
        track.scrollLeft = scrollLeft - walk;
    });
    
    // Touch events for mobile
    track.addEventListener('touchstart', (e) => {
        startX = e.touches[0].pageX - track.offsetLeft;
        scrollLeft = track.scrollLeft;
        stopAutoScroll();
    }, { passive: true });
    
    track.addEventListener('touchmove', (e) => {
        const x = e.touches[0].pageX - track.offsetLeft;
        const walk = (x - startX) * 2;
        track.scrollLeft = scrollLeft - walk;
    }, { passive: true });
    
    track.addEventListener('touchend', () => {
        startAutoScroll();
    });
    
    // Auto-scroll functionality
    let autoScrollInterval;
    const scrollSpeed = 0.5; // pixels per frame
    let scrollDirection = 1;
    
    function autoScroll() {
        const maxScroll = track.scrollWidth - track.clientWidth;
        
        // Disable smooth scrolling for auto-scroll
        track.style.scrollBehavior = 'auto';
        track.scrollLeft += scrollSpeed * scrollDirection;
        
        // Reverse direction at ends
        if (track.scrollLeft >= maxScroll - 1) {
            scrollDirection = -1;
        } else if (track.scrollLeft <= 1) {
            scrollDirection = 1;
        }
    }
    
    function startAutoScroll() {
        if (!autoScrollInterval) {
            autoScrollInterval = setInterval(autoScroll, 16); // ~60fps
        }
    }
    
    function stopAutoScroll() {
        if (autoScrollInterval) {
            clearInterval(autoScrollInterval);
            autoScrollInterval = null;
            // Re-enable smooth scrolling for user interactions
            track.style.scrollBehavior = 'smooth';
        }
    }
    
    // Start auto-scroll
    startAutoScroll();
    
    // Pause on hover
    track.addEventListener('mouseenter', stopAutoScroll);
    track.addEventListener('mouseleave', () => {
        if (!isDown) startAutoScroll();
    });
}

// Scroll Reveal Animation
function initScrollReveal() {
    const revealElements = document.querySelectorAll('.section-title, .about-right, .service-card, .insight-card, .partner-logo');
    
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });
    
    revealElements.forEach((el, index) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = `opacity 0.6s ease ${index * 0.1}s, transform 0.6s ease ${index * 0.1}s`;
        revealObserver.observe(el);
    });
}

// Mobile Menu Toggle - Professional Version
function initMobileMenu() {
    const menuToggle = document.querySelector('.mobile-menu-toggle');
    const mobileMenu = document.querySelector('.mobile-menu');
    const mobileMenuOverlay = document.querySelector('.mobile-menu-overlay');
    const mobileMenuClose = document.querySelector('.mobile-menu-close');
    
    if (!menuToggle) return;
    
    let isOpen = false;
    
    // Toggle menu function
    function toggleMenu(open) {
        isOpen = open;
        menuToggle.classList.toggle('active', isOpen);
        
        if (mobileMenu) {
            mobileMenu.classList.toggle('active', isOpen);
        }
        
        if (mobileMenuOverlay) {
            mobileMenuOverlay.classList.toggle('active', isOpen);
        }
        
        // Toggle body scroll lock
        document.body.classList.toggle('menu-open', isOpen);
    }
    
    // Open menu on toggle click
    menuToggle.addEventListener('click', () => {
        toggleMenu(!isOpen);
    });
    
    // Close menu on close button click
    if (mobileMenuClose) {
        mobileMenuClose.addEventListener('click', () => {
            toggleMenu(false);
        });
    }
    
    // Close menu on overlay click
    if (mobileMenuOverlay) {
        mobileMenuOverlay.addEventListener('click', () => {
            toggleMenu(false);
        });
    }
    
    // Close menu on link click
    if (mobileMenu) {
        const menuLinks = mobileMenu.querySelectorAll('a');
        menuLinks.forEach(link => {
            link.addEventListener('click', () => {
                // Small delay for animation feel
                setTimeout(() => {
                    toggleMenu(false);
                }, 150);
            });
        });
    }
    
    // Close menu on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && isOpen) {
            toggleMenu(false);
        }
    });
    
    // Handle window resize - close menu if resizing to desktop
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768 && isOpen) {
            toggleMenu(false);
        }
    });
}

// Smooth Scroll for anchor links
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            
            e.preventDefault();
            const target = document.querySelector(href);
            
            if (target) {
                const headerOffset = 80;
                const elementPosition = target.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                
                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Header scroll effect
function initHeaderScroll() {
    const header = document.querySelector('.header');
    let lastScroll = 0;
    
    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        
        // Add scrolled class for background change
        if (currentScroll > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        
        // Add shadow on scroll
        if (currentScroll > 10) {
            header.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.08)';
        } else {
            header.style.boxShadow = 'none';
        }
        
        // Hide/show header on scroll direction
        if (currentScroll > lastScroll && currentScroll > 300) {
            header.style.transform = 'translateY(-100%)';
        } else {
            header.style.transform = 'translateY(0)';
        }
        
        lastScroll = currentScroll;
    });
    
    // Add transition for smooth hide/show
    header.style.transition = 'transform 0.3s ease, box-shadow 0.3s ease, background 0.3s ease';
}

// Service cards hover effect
document.querySelectorAll('.service-card').forEach(card => {
    card.addEventListener('mouseenter', function() {
        this.querySelector('.service-expand').style.transform = 'rotate(45deg)';
    });
    
    card.addEventListener('mouseleave', function() {
        this.querySelector('.service-expand').style.transform = 'rotate(0deg)';
    });
});

// Add expand transition to service icons
document.head.insertAdjacentHTML('beforeend', `
    <style>
        .service-expand {
            transition: transform 0.3s ease;
            display: inline-block;
        }
    </style>
`);

// Parallax effect on hero
window.addEventListener('scroll', () => {
    const hero = document.querySelector('.hero-bg img');
    if (hero) {
        const scrolled = window.pageYOffset;
        hero.style.transform = `translateY(${scrolled * 0.3}px)`;
    }
});

// Counter animation for stats (if needed)
function animateCounter(element, target, duration = 2000) {
    let start = 0;
    const increment = target / (duration / 16);
    
    function updateCounter() {
        start += increment;
        if (start < target) {
            element.textContent = Math.floor(start);
            requestAnimationFrame(updateCounter);
        } else {
            element.textContent = target;
        }
    }
    
    updateCounter();
}

// Initialize AOS-like reveal on page load
window.addEventListener('load', () => {
    document.body.classList.add('loaded');
});

// Add loaded styles
document.head.insertAdjacentHTML('beforeend', `
    <style>
        body:not(.loaded) .hero-content {
            opacity: 0;
            transform: translateY(50px);
        }
        body.loaded .hero-content {
            opacity: 1;
            transform: translateY(0);
            transition: opacity 1s ease, transform 1s ease;
        }
    </style>
`);

