/**
 * Premium Interactive JS Pipeline for Standalone "Book a Demo" Page
 * Studio: Brandxium (2026)
 */

document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. CORE LAYOUT UTILITIES ---
    
    // Scroll reveal transitions
    const reveals = document.querySelectorAll('.reveal');
    const revealOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -40px 0px"
    };
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, revealOptions);
    
    reveals.forEach(reveal => revealObserver.observe(reveal));

    // Nav Scroll Scrolled State Toggle
    const nav = document.querySelector('.demo-nav');
    if (nav) {
        const toggleNav = () => {
            if (window.scrollY > 20) {
                nav.classList.add('scrolled');
            } else {
                nav.classList.remove('scrolled');
            }
        };
        window.addEventListener('scroll', toggleNav);
        toggleNav();
    }

    // --- 2. LUXURY FRAMER-STYLE HOVER SPOTLIGHT sweep ---
    const cards = document.querySelectorAll('.benefit-card, .bento-card-demo, .review-card-demo, .console-box');
    cards.forEach(card => {
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            card.style.setProperty('--x', `${x}px`);
            card.style.setProperty('--y', `${y}px`);
        });
    });

    // --- 3. PREMIUM CUSTOM CURSOR SYSTEM ---
    let cursor = document.querySelector('.custom-cursor');
    if (!cursor) {
        cursor = document.createElement('div');
        cursor.classList.add('custom-cursor');
        document.body.appendChild(cursor);
    }

    document.addEventListener('mousemove', e => {
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
    });

    const addCursorHover = () => cursor.classList.add('cursor-hover');
    const removeCursorHover = () => cursor.classList.remove('cursor-hover');

    window.bindCursorTargets = () => {
        const hoverTargets = document.querySelectorAll('a, button, .benefit-card, .bento-card-demo, .review-card-demo, .cal-day:not(.disabled), .time-pill, .nico-trigger-btn, .nico-quick-reply-pill, #nicoSend, .nico-header-close, .nico-tooltip-close');
        
        hoverTargets.forEach(el => {
            el.removeEventListener('mouseenter', addCursorHover);
            el.removeEventListener('mouseleave', removeCursorHover);
            el.addEventListener('mouseenter', addCursorHover);
            el.addEventListener('mouseleave', removeCursorHover);
        });
    };

    window.bindCursorTargets();


    // --- 4. DYNAMIC SCHEDULER & CALENDAR ENGINE ---
    const daysGrid = document.getElementById('calendar-days-grid');
    const monthIndicator = document.getElementById('calendar-month-indicator');
    const timeSlotsWrapper = document.getElementById('time-slots-wrapper');
    const timeSlotsGrid = document.getElementById('time-slots-grid');
    const liveSelectionDisplay = document.getElementById('selected-datetime-display');
    
    const selectedDateVal = document.getElementById('selected-date-val');
    const selectedTimeVal = document.getElementById('selected-time-val');

    // Calendar state
    const today = new Date();
    let currentMonth = today.getMonth(); // 0-indexed
    let currentYear = today.getFullYear();

    const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];

    const weekDaysNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

    function generateCalendar(month, year) {
        if (!daysGrid) return;
        daysGrid.innerHTML = '';

        // Display Month & Year Indicator
        if (monthIndicator) {
            monthIndicator.textContent = `${monthNames[month]} ${year}`;
        }

        const firstDay = new Date(year, month, 1);
        const totalDays = new Date(year, month + 1, 0).getDate();
        
        // standard JS Sunday = 0, Monday = 1, etc.
        // Mon-Sun format indexing padding days (Mon=0, Tue=1 ... Sun=6)
        let firstDayIndex = firstDay.getDay();
        let paddingDays = (firstDayIndex + 6) % 7;

        // Render spacer elements
        for (let i = 0; i < paddingDays; i++) {
            const spacer = document.createElement('div');
            spacer.classList.add('cal-day', 'disabled');
            daysGrid.appendChild(spacer);
        }

        // Render actual days
        for (let day = 1; day <= totalDays; day++) {
            const dayBtn = document.createElement('button');
            dayBtn.type = 'button';
            dayBtn.classList.add('cal-day');
            dayBtn.textContent = day;

            const dateObj = new Date(year, month, day);
            const dayOfWeek = dateObj.getDay();
            const isWeekend = (dayOfWeek === 0 || dayOfWeek === 6); // 0=Sunday, 6=Saturday

            // Calculate past comparison boundaries
            const todayBoundary = new Date(today.getFullYear(), today.getMonth(), today.getDate());
            const compareDate = new Date(year, month, day);
            const isPast = compareDate < todayBoundary;

            // Mark today specifically
            if (today.getDate() === day && today.getMonth() === month && today.getFullYear() === year) {
                dayBtn.classList.add('today');
            }

            // Weekends or past days are locked/disabled
            if (isPast || isWeekend) {
                dayBtn.classList.add('disabled');
                dayBtn.setAttribute('disabled', 'true');
            } else {
                // Interactive clickable dates
                dayBtn.addEventListener('click', () => {
                    // Update active state in UI
                    document.querySelectorAll('.cal-day').forEach(d => d.classList.remove('active'));
                    dayBtn.classList.add('active');

                    // Store formatted date values
                    const formatMonth = String(month + 1).padStart(2, '0');
                    const formatDay = String(day).padStart(2, '0');
                    const dateString = `${year}-${formatMonth}-${formatDay}`;
                    selectedDateVal.value = dateString;

                    // Set calendar text representations
                    const dayOfWeekName = weekDaysNames[dayOfWeek];
                    const niceMonth = monthNames[month];
                    const friendlyDateText = `${dayOfWeekName}, ${niceMonth} ${day}, ${year}`;
                    
                    // Reset selected time & display selection
                    selectedTimeVal.value = '';
                    liveSelectionDisplay.textContent = friendlyDateText + ' (Select a slot)';
                    
                    // Trigger Time Slots Reveal
                    revealTimeSlots(friendlyDateText);
                });
            }

            daysGrid.appendChild(dayBtn);
        }

        // Refresh pointer hover triggers
        window.bindCursorTargets();
    }

    function revealTimeSlots(dateFriendlyText) {
        if (!timeSlotsWrapper || !timeSlotsGrid) return;

        // Reset grid
        timeSlotsGrid.innerHTML = '';
        timeSlotsWrapper.classList.add('active');

        // Dynamic slot generations (EST Business hours)
        const slots = [
            "09:00 AM", "10:30 AM", "11:30 AM", 
            "01:00 PM", "02:30 PM", "04:00 PM"
        ];

        slots.forEach(slot => {
            const slotPill = document.createElement('button');
            slotPill.type = 'button';
            slotPill.classList.add('time-pill');
            slotPill.textContent = slot;

            slotPill.addEventListener('click', () => {
                // Toggle active state
                document.querySelectorAll('.time-pill').forEach(tp => tp.classList.remove('active'));
                slotPill.classList.add('active');

                // Save choice
                selectedTimeVal.value = slot;
                
                // Update final summary line
                liveSelectionDisplay.innerHTML = `${dateFriendlyText} @ <span class="neon-text" style="font-weight:700;">${slot} EST</span>`;
            });

            timeSlotsGrid.appendChild(slotPill);
        });

        // Dynamic elements bounds cursor reload
        window.bindCursorTargets();
    }

    // Initialize calendar
    generateCalendar(currentMonth, currentYear);


    // --- 5. ONBOARDING QUALIFICATION FORM & SUCCESS MODAL ---
    const qualificationForm = document.getElementById('qualification-form');
    const successOverlay = document.getElementById('success-modal-overlay');
    const successCloseBtn = document.getElementById('success-close-btn');

    // Form submission processing
    if (qualificationForm) {
        qualificationForm.addEventListener('submit', e => {
            e.preventDefault();

            const dateValue = selectedDateVal.value;
            const timeValue = selectedTimeVal.value;

            // 1. Strict Scheduler Qualification check
            if (!dateValue || !timeValue) {
                // Slide / Shake scheduling section or alert
                const schedulerBox = document.querySelector('.scheduler-box');
                if (schedulerBox) {
                    schedulerBox.style.animation = 'none';
                    setTimeout(() => {
                        schedulerBox.style.border = '1px solid #FF5555';
                        schedulerBox.style.boxShadow = '0 0 25px rgba(255, 85, 85, 0.15)';
                        schedulerBox.style.transform = 'scale(0.99)';
                        setTimeout(() => {
                            schedulerBox.style.transform = '';
                        }, 150);
                    }, 10);

                    // Alert display
                    liveSelectionDisplay.innerHTML = `<span style="color:#FF5555; font-weight:700;"><i class="ri-error-warning-line"></i> Please select a valid date & time first!</span>`;
                }
                
                // Smooth scroll to scheduler
                document.getElementById('booking-console').scrollIntoView({ behavior: 'smooth' });
                return;
            }

            // Restore normal scheduling styles if valid
            const schedulerBox = document.querySelector('.scheduler-box');
            if (schedulerBox) {
                schedulerBox.style.border = '';
                schedulerBox.style.boxShadow = '';
            }

            // 2. Fetch Form Input Values
            const fullName = document.getElementById('fullname').value;
            const brandName = document.getElementById('brandname').value;
            const email = document.getElementById('email').value;
            const whatsapp = document.getElementById('whatsapp').value;
            const serviceSelect = document.getElementById('service');
            const serviceText = serviceSelect.options[serviceSelect.selectedIndex].text;
            const detailsText = document.getElementById('project-details').value;

            // 3. Inject Values to the Success Modal Box
            const sumDatetimeVal = document.getElementById('sum-datetime-val');
            const sumBrandVal = document.getElementById('sum-brand-val');
            const sumServiceVal = document.getElementById('sum-service-val');

            // Format date presentation for success card
            const dateObj = new Date(dateValue);
            const friendlyDate = dateObj.toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                timeZone: 'UTC' // keep consistent with UTC calendar string format
            });

            if (sumDatetimeVal) {
                sumDatetimeVal.innerHTML = `${friendlyDate} @ <span class="neon-text">${timeValue} EST</span>`;
            }
            if (sumBrandVal) {
                sumBrandVal.textContent = brandName;
            }
            if (sumServiceVal) {
                sumServiceVal.textContent = serviceText;
            }

            // --- WEB3FORMS EMAIL INTEGRATION ---
            // Sends a formatted email table automatically
            const submitBtn = qualificationForm.querySelector('button[type="submit"]');
            const originalBtnText = submitBtn ? submitBtn.innerHTML : 'Book Demo &rarr;';
            if (submitBtn) {
                submitBtn.innerHTML = 'Booking...';
                submitBtn.disabled = true;
            }

            const formData = new FormData();
            // Connected to: brandxiumdesign@gmail.com
            formData.append('access_key', 'af114874-6c70-4918-bcbb-9d3d5be20a80');
            formData.append('subject', 'New Demo Booking: ' + brandName);
            formData.append('Full Name', fullName);
            formData.append('Brand Name', brandName);
            formData.append('Email', email);
            formData.append('WhatsApp', whatsapp);
            formData.append('Service Required', serviceText);
            formData.append('Project Details', detailsText);
            formData.append('Selected Date', friendlyDate);
            formData.append('Selected Time', timeValue + ' EST');

            fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                body: formData
            })
            .then(response => {
                // 4. Trigger Beautiful Scale-in Modal Reveal
                if (successOverlay) {
                    successOverlay.classList.add('active');
                }
            })
            .catch(error => {
                console.error('Email error:', error);
                if (successOverlay) {
                    successOverlay.classList.add('active');
                }
            })
            .finally(() => {
                if (submitBtn) {
                    submitBtn.innerHTML = originalBtnText;
                    submitBtn.disabled = false;
                }
            });
        });
    }

    // Modal Close and Return Action
    if (successCloseBtn) {
        successCloseBtn.addEventListener('click', () => {
            // Remove success overlays
            if (successOverlay) {
                successOverlay.classList.remove('active');
            }

            // Reset Form Values and Selection display state
            if (qualificationForm) {
                qualificationForm.reset();
            }
            
            selectedDateVal.value = '';
            selectedTimeVal.value = '';
            
            document.querySelectorAll('.cal-day').forEach(d => d.classList.remove('active'));
            if (timeSlotsWrapper) {
                timeSlotsWrapper.classList.remove('active');
            }
            if (timeSlotsGrid) {
                timeSlotsGrid.innerHTML = '';
            }
            if (liveSelectionDisplay) {
                liveSelectionDisplay.textContent = 'No date selected yet';
            }

            // Redirect smoothly back to homepage
            window.location.href = 'index.html';
        });
    }
});
