// Smooth reveal animations
document.addEventListener('DOMContentLoaded', () => {
    // SCROLL EFFECT FOR FLOATING NAV
    const nav = document.querySelector('nav');
    if (nav) {
        const toggleNavScroll = () => {
            if (window.scrollY > 20) {
                nav.classList.add('scrolled');
            } else {
                nav.classList.remove('scrolled');
            }
        };
        window.addEventListener('scroll', toggleNavScroll);
        toggleNavScroll();
    }

    // REVEAL ANIMATIONS
    const reveals = document.querySelectorAll('.reveal');
    
    const revealOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };
    
    const revealOnScroll = new IntersectionObserver(function(entries, observer) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) {
                return;
            } else {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, revealOptions);
    
    reveals.forEach(reveal => {
        revealOnScroll.observe(reveal);
    });

    // CUSTOM CURSOR
    const cursor = document.createElement('div');
    cursor.classList.add('custom-cursor');
    document.body.appendChild(cursor);

    document.addEventListener('mousemove', e => {
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
    });

    const addCursorHover = () => cursor.classList.add('cursor-hover');
    const removeCursorHover = () => cursor.classList.remove('cursor-hover');

    window.bindCursorTargets = () => {
        const interactiveElements = document.querySelectorAll('a, button, .bento-card, .showcase-item, .faq-item, .flow-card, .pricing-card, .nico-trigger-btn, .nico-quick-reply-pill, #nicoSend, .nico-action-btn, .nico-header-close, .nico-tooltip-close');
        
        interactiveElements.forEach(el => {
            el.removeEventListener('mouseenter', addCursorHover);
            el.removeEventListener('mouseleave', removeCursorHover);
            el.addEventListener('mouseenter', addCursorHover);
            el.addEventListener('mouseleave', removeCursorHover);
        });
    };

    window.bindCursorTargets();

    // FLAT LINEAR CAROUSEL
    const cards = document.querySelectorAll('.carousel-card');
    const track = document.querySelector('.carousel-track');
    
    if (cards.length > 0 && track) {
        const cardWidth = 260; // from CSS
        const gap = 20; // space between cards
        const itemWidth = cardWidth + gap;

        // Set the initial positions of the cards in a straight horizontal line
        cards.forEach((card, i) => {
            card.style.transform = `translateX(${i * itemWidth}px)`;
        });

        let currentPos = 0;
        let targetPos = 0;

        let startX = 0;
        let isDragging = false;
        let dragVelocity = 0;
        let lastDragTime = 0;
        const maxScroll = (cards.length - 1) * itemWidth;
        const ease = 0.08;

        track.addEventListener('mousedown', (e) => {
            isDragging = true;
            startX = e.clientX;
            dragVelocity = 0;
            lastDragTime = Date.now();
            track.style.cursor = 'grabbing';
            document.body.style.userSelect = 'none';
        });

        window.addEventListener('mouseup', () => {
            if (!isDragging) return;
            isDragging = false;
            track.style.cursor = 'grab';
            document.body.style.userSelect = '';
            
            // Add momentum
            targetPos = targetPos + (dragVelocity * 150);
            
            // Snap bounds
            if (targetPos < 0) targetPos = 0;
            if (targetPos > maxScroll) targetPos = maxScroll;
        });

        window.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            
            const diffX = e.clientX - startX;
            targetPos -= diffX;
            
            // Rubber banding outside bounds
            if (targetPos < 0) targetPos += diffX * 0.5;
            if (targetPos > maxScroll) targetPos += diffX * 0.5;
            
            const now = Date.now();
            const timeDelta = now - lastDragTime;
            if (timeDelta > 0) {
                dragVelocity = -diffX / timeDelta;
            }
            
            startX = e.clientX;
            lastDragTime = now;
        });

        let autoScrollSpeed = 1;

        function updateCarousel() {
            // Calculate maxScroll dynamically to prevent empty space at the end
            const containerWidth = track.parentElement.clientWidth;
            let currentMaxScroll = (cards.length * itemWidth) - containerWidth + gap; // +gap to allow the last card some padding
            if (currentMaxScroll < 0) currentMaxScroll = 0;

            if (!isDragging) {
                 // Auto-scroll logic
                 targetPos += autoScrollSpeed;
                 
                 // Ping-pong bounce at the edges
                 if (targetPos >= currentMaxScroll) {
                     targetPos = currentMaxScroll;
                     autoScrollSpeed = -1; // Reverse direction
                 } else if (targetPos <= 0) {
                     targetPos = 0;
                     autoScrollSpeed = 1; // Reverse direction
                 }
            }
            
            // Keep drag target within strict bounds
            if (isDragging) {
                 if (targetPos < 0) targetPos = 0;
                 if (targetPos > currentMaxScroll) targetPos = currentMaxScroll;
            }
            
            currentPos += (targetPos - currentPos) * ease;
            
            // Start offset is just the gap, so the first card sits naturally without huge empty space
            const startOffset = gap;
            
            // Flat linear translation
            track.style.transform = `translateX(${startOffset - currentPos}px)`;
            
            requestAnimationFrame(updateCarousel);
        }

        track.style.cursor = 'grab';
        
        // Start from the very beginning (left edge)
        targetPos = 0;
        currentPos = targetPos;
        
        updateCarousel();
    }

    // HOVERFLEX FAQ / SERVICES INTERACTIVE SYSTEM
    const faqItems = document.querySelectorAll('.faq-item');
    const previewImages = document.querySelectorAll('.faq-preview-img');

    if (faqItems.length > 0 && previewImages.length > 0) {
        // Initialize height for the default active accordion item on page load
        const defaultActive = document.querySelector('.faq-item.active');
        if (defaultActive) {
            const content = defaultActive.querySelector('.faq-content');
            if (content) {
                content.style.maxHeight = content.scrollHeight + 'px';
                content.style.paddingBottom = '8px';
            }
        }

        faqItems.forEach((item, index) => {
            const handleInteraction = () => {
                // Avoid redundant active switches
                if (item.classList.contains('active')) return;

                // Remove active status and collapse other items smoothly
                faqItems.forEach(i => {
                    i.classList.remove('active');
                    const content = i.querySelector('.faq-content');
                    if (content) {
                        content.style.maxHeight = '0px';
                        content.style.paddingBottom = '0px';
                    }
                });
                previewImages.forEach(img => img.classList.remove('active'));

                // Set active status on targeted item and expand it dynamically
                item.classList.add('active');
                const content = item.querySelector('.faq-content');
                if (content) {
                    content.style.maxHeight = content.scrollHeight + 'px';
                    content.style.paddingBottom = '8px';
                }
                
                const targetImage = document.querySelector(`.faq-preview-img[data-index="${index}"]`);
                if (targetImage) {
                    targetImage.classList.add('active');
                }
            };

            // Desktop hover interaction
            item.addEventListener('mouseenter', handleInteraction);

            // Touch/mobile click support
            item.addEventListener('click', handleInteraction);
        });

        // Recalculate heights on window resize to ensure full responsiveness
        window.addEventListener('resize', () => {
            const activeItem = document.querySelector('.faq-item.active');
            if (activeItem) {
                const content = activeItem.querySelector('.faq-content');
                if (content) {
                    content.style.maxHeight = content.scrollHeight + 'px';
                }
            }
        });
    }

    // MOBILE MENU LOGIC
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    const mobileMenuClose = document.querySelector('.mobile-menu-close');
    const mobileMenuOverlay = document.querySelector('.mobile-menu-overlay');
    const mobileNavLinks = document.querySelectorAll('.mobile-nav-links a, .mobile-nav-actions a');

    if (mobileMenuToggle && mobileMenuClose && mobileMenuOverlay) {
        const toggleMenu = () => {
            mobileMenuOverlay.classList.toggle('active');
            // Lock body scroll when menu is open
            document.body.style.overflow = mobileMenuOverlay.classList.contains('active') ? 'hidden' : '';
        };

        mobileMenuToggle.addEventListener('click', toggleMenu);
        mobileMenuClose.addEventListener('click', toggleMenu);

        // Close menu when a link is clicked
        mobileNavLinks.forEach(link => {
            link.addEventListener('click', toggleMenu);
        });
    }
});
