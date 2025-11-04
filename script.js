let currentFormStep = 1;

const SoundManager = {
    sounds: {
        click: ['click1', 'click2', 'click3'],
        success: ['success1', 'success2'],
        error: ['error1'],
        hover: ['hover1', 'hover2'],
        toggle: ['toggle1'],
        navigation: ['nav1', 'nav2']
    },
    
    init() {
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    },
    
    play(type) {
        if (!this.audioContext) this.init();
        
        const sounds = this.sounds[type];
        if (!sounds) return;
        
        const soundName = sounds[Math.floor(Math.random() * sounds.length)];
        this.playSound(soundName, type);
    },
    
    playSound(name, type) {
        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            let frequency, duration, volume;
            
            switch(type) {
                case 'click':
                    frequency = 800 + Math.random() * 200;
                    duration = 0.1;
                    volume = 0.1;
                    break;
                case 'success':
                    frequency = 1000;
                    duration = 0.3;
                    volume = 0.15;
                    break;
                case 'error':
                    frequency = 400;
                    duration = 0.5;
                    volume = 0.1;
                    break;
                case 'hover':
                    frequency = 600 + Math.random() * 100;
                    duration = 0.05;
                    volume = 0.05;
                    break;
                case 'toggle':
                    frequency = 700;
                    duration = 0.2;
                    volume = 0.1;
                    break;
                case 'navigation':
                    frequency = 500 + Math.random() * 300;
                    duration = 0.15;
                    volume = 0.08;
                    break;
                default:
                    frequency = 600;
                    duration = 0.1;
                    volume = 0.1;
            }
            
            oscillator.frequency.value = frequency;
            gainNode.gain.value = volume;
            
            oscillator.start();
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);
            oscillator.stop(this.audioContext.currentTime + duration);
            
        } catch (e) {
            console.log('Audio not supported:', e);
        }
    }
};

const AnimationManager = {
    init() {
        this.addButtonAnimations();
        this.addCardAnimations();
        this.addScrollAnimations();
    },
    
    addButtonAnimations() {
        document.addEventListener('mouseover', (e) => {
            if (e.target.matches('.btn, .nav-link, .sidebar ul li, .card, .service-card')) {
                this.animateElement(e.target, 'hover');
            }
        });
        
        document.addEventListener('click', (e) => {
            if (e.target.matches('.btn, .nav-link, .sidebar ul li, .card, .service-card')) {
                this.animateElement(e.target, 'click');
            }
        });
    },
    
    addCardAnimations() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.animation = `cardSlideUp 0.6s ease-out ${entry.target.dataset.delay || '0s'} forwards`;
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });
        
        document.querySelectorAll('.card, .service-card').forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(30px)';
            card.dataset.delay = `${index * 0.1}s`;
            observer.observe(card);
        });
    },
    
    addScrollAnimations() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                }
            });
        }, { threshold: 0.1 });
        
        document.querySelectorAll('.section-spacing, .hero-section, .section-title').forEach(section => {
            observer.observe(section);
        });
    },
    
    animateElement(element, type) {
        switch(type) {
            case 'hover':
                element.style.transform = 'translateY(-2px) scale(1.02)';
                SoundManager.play('hover');
                break;
            case 'click':
                element.style.transform = 'translateY(0px) scale(0.98)';
                setTimeout(() => {
                    element.style.transform = 'translateY(-2px) scale(1.02)';
                }, 150);
                SoundManager.play('click');
                break;
        }
    }
};

function initDarkMode() {
    const darkModeToggle = document.getElementById('darkModeToggle');
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    const greetingScreen = document.getElementById('greetingScreen');
    
    const mainContent = document.querySelector('.main-website');
    if (mainContent) {
        mainContent.style.visibility = 'hidden';
    }
    
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
        if (darkModeToggle) darkModeToggle.checked = true;
        
        if (greetingScreen) {
            greetingScreen.classList.remove('dark-mode');
        }
    } else {
        document.body.classList.remove('dark-mode');
        if (darkModeToggle) darkModeToggle.checked = false;
    }
    
    setTimeout(updateSearchHighlightColors, 50);
    
    setTimeout(() => {
        if (mainContent) {
            mainContent.style.visibility = 'visible';
        }
        document.body.style.transition = 'all 0.3s ease';
    }, 10);
    
    if (darkModeToggle) {
        darkModeToggle.addEventListener('change', function() {
            SoundManager.play('toggle');
            
            document.body.style.transition = 'all 0.5s ease';
            
            const shouldBeDark = this.checked;
            document.body.classList.toggle('dark-mode', shouldBeDark);
            localStorage.setItem('darkMode', shouldBeDark);
            
            setTimeout(updateSearchHighlightColors, 50);
            
            if (document.getElementById('faqAccordion')) {
                setTimeout(initFAQ, 100);
            }
            
            const mode = shouldBeDark ? 'dark' : 'light';
            showNotification(`🌙 Switched to ${mode} mode`, 'success');
        });
    }
}

function initSidebar() {
    const sidebarLinks = document.querySelectorAll('.sidebar ul li');
    
    sidebarLinks.forEach(link => {
        if (!link.onclick) {
            const text = link.textContent.toLowerCase();
            
            if (text.includes('story') || text.includes('about')) {
                link.onclick = () => scrollToSection('about-story');
            } else if (text.includes('team')) {
                link.onclick = () => scrollToSection('team');
            } else if (text.includes('mission') || text.includes('values')) {
                link.onclick = () => scrollToSection('mission');
            } else if (text.includes('gallery') || text.includes('design')) {
                link.onclick = () => scrollToSection('gallery');
            } else if (text.includes('faq')) {
                link.onclick = () => scrollToSection('faq');
            } else if (text.includes('manicure')) {
                link.onclick = () => scrollToSection('manicures');
            } else if (text.includes('pedicure')) {
                link.onclick = () => scrollToSection('pedicures');
            } else if (text.includes('nail art')) {
                link.onclick = () => scrollToSection('nail-art');
            } else if (text.includes('treatment')) {
                link.onclick = () => scrollToSection('treatments');
            } else if (text.includes('booking') || text.includes('appointment')) {
                link.onclick = () => scrollToSection('booking');
            } else if (text.includes('contact') || text.includes('info')) {
                link.onclick = () => scrollToSection('contact-info');
            } else if (text.includes('location')) {
                link.onclick = () => scrollToSection('location');
            } else if (text.includes('hour')) {
                link.onclick = () => scrollToSection('hours');
            } else if (text.includes('package') || text.includes('pricing')) {
                link.onclick = () => scrollToSection('main-packages');
            } else if (text.includes('special')) {
                link.onclick = () => scrollToSection('special-packages');
            }
        }
        
        link.addEventListener('click', function(e) {
            SoundManager.play('navigation');
            
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.cssText = `
                position: absolute;
                border-radius: 50%;
                background: rgba(255, 107, 147, 0.6);
                transform: scale(0);
                animation: ripple 0.6s linear;
                width: ${size}px;
                height: ${size}px;
                left: ${x}px;
                top: ${y}px;
                pointer-events: none;
            `;
            
            this.style.position = 'relative';
            this.style.overflow = 'hidden';
            this.appendChild(ripple);
            
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
        
        link.addEventListener('mouseenter', function() {
            SoundManager.play('hover');
        });
    });
}

function initImageOptimization() {
    const images = document.querySelectorAll('img[data-src]');
    
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                
                setTimeout(() => {
                    img.src = img.dataset.src;
                    img.onload = () => {
                        img.classList.remove('lazy-image');
                        img.classList.add('lazy-loaded');
                        img.style.animation = 'fadeInScale 1.2s ease-out forwards';
                    };
                }, 800);
                
                observer.unobserve(img);
            }
        });
    }, { threshold: 0.1 });
    
    images.forEach(img => {
        img.classList.add('lazy-image');
        img.style.opacity = '0';
        img.style.transform = 'scale(0.9)';
        imageObserver.observe(img);
    });
}

window.showNotification = function(message, type = 'info', duration = 4000) {
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => {
        notification.remove();
    });
    
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        info: 'fa-info-circle',
        warning: 'fa-exclamation-triangle'
    };
    
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${icons[type]} me-2"></i>
            <span>${message}</span>
            <button class="notification-close">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    notification.querySelector('.notification-close').addEventListener('click', () => {
        hideNotification(notification);
    });
    
    if (duration > 0) {
        setTimeout(() => {
            hideNotification(notification);
        }, duration);
    }
    
    return notification;
};

function hideNotification(notification) {
    notification.classList.remove('show');
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 300);
}

document.addEventListener('DOMContentLoaded', function() {
    console.log("DOM loaded!");
    
    SoundManager.init();
    AnimationManager.init();
    
    const isHomepage = window.location.pathname.endsWith('index.html') || 
                      window.location.pathname === '/' ||
                      window.location.pathname.endsWith('/');
    
    if (isHomepage) {
        initGreetingScreen();
    } else {
        const mainWebsite = document.getElementById('mainWebsite');
        if (mainWebsite) {
            mainWebsite.classList.add('show');
        }
        setTimeout(initMainSiteFeatures, 100);
    }
});

function scrollToSection(sectionId) {
    const element = document.getElementById(sectionId);
    if (element) {
        SoundManager.play('navigation');
        
        element.scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
        });
        
        element.style.animation = 'highlightFlash 2s ease';
        setTimeout(() => {
            element.style.animation = '';
        }, 2000);
    }
}

function initEnhancedValidation() {
    document.addEventListener('input', function(e) {
        if (e.target.type === 'email') {
            const email = e.target.value;
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            
            if (email && !emailRegex.test(email)) {
                e.target.classList.add('is-invalid');
                e.target.classList.remove('is-valid');
            } else if (email) {
                e.target.classList.remove('is-invalid');
                e.target.classList.add('is-valid');
            }
        }
        
        if (e.target.type === 'tel') {
            const phone = e.target.value.replace(/\D/g, '');
            if (phone && phone.length !== 10) {
                e.target.classList.add('is-invalid');
                e.target.classList.remove('is-valid');
            } else if (phone) {
                e.target.classList.remove('is-invalid');
                e.target.classList.add('is-valid');
            }
        }
    });
}

function initAccessibility() {
    document.querySelectorAll('.btn, .nav-link, .card').forEach(element => {
        if (!element.getAttribute('aria-label')) {
            const text = element.textContent.trim() || element.title;
            if (text) {
                element.setAttribute('aria-label', text);
            }
        }
    });
    
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            const openModal = document.querySelector('.popup-form.show');
            if (openModal) {
                closePopup();
            }
        }
    });
}

function initGreetingScreen() {
    const greetingScreen = document.getElementById('greetingScreen');
    const mainWebsite = document.getElementById('mainWebsite');
    const enterBtn = document.getElementById('enterSiteBtn');
    const greetingText = document.getElementById('greetingText');
    const greetingQuote = document.getElementById('greetingQuote');

    if (!greetingScreen || !enterBtn) return;

    function getTimeBasedGreeting() {
        const now = new Date();
        const hour = now.getHours();
        let timeOfDay, quote;

        switch(true) {
            case (hour >= 5 && hour < 12):
                timeOfDay = "Good Morning!";
                quote = "Mornings are when everything is possible. Start your day with beauty!";
                break;
            case (hour >= 12 && hour < 17):
                timeOfDay = "Good Afternoon!";
                quote = "The day is in full swing - perfect time for a little break and self-care!";
                break;
            case (hour >= 17 && hour < 21):
                timeOfDay = "Good Evening!";
                quote = "Evening is the perfect time for relaxation and beauty treatments.";
                break;
            default:
                timeOfDay = "Welcome!";
                quote = "Even at night, you can be the brightest star!";
        }

        return { timeOfDay, quote };
    }

    const greeting = getTimeBasedGreeting();
    greetingText.textContent = greeting.timeOfDay;
    greetingQuote.textContent = `"${greeting.quote}"`;

    enterBtn.addEventListener('click', function() {
        SoundManager.play('click');
        greetingScreen.style.opacity = '0';
        
        setTimeout(() => {
            greetingScreen.style.display = 'none';
            mainWebsite.classList.add('show');
            initMainSiteFeatures();
        }, 500);
    });
}

function initServiceRatings() {
    console.log("Initializing service ratings...");
    
    const services = [
        { name: 'Creative Nail Art', rating: 0, id: 'nail-art' },
        { name: 'Luxury Manicure', rating: 0, id: 'manicure' },
        { name: 'Spa Pedicure', rating: 0, id: 'pedicure' },
        { name: 'Premium Treatments', rating: 0, id: 'treatments' }
    ];
    
    services.forEach(service => {
        const ratingContainer = document.querySelector(`.rating-stars[data-service="${service.id}"]`);
        if (ratingContainer) {
            const stars = ratingContainer.querySelectorAll('.star');
            const ratingText = ratingContainer.closest('.service-rating').querySelector('.rating-text');
            
            const savedRating = loadRating(service.id);
            if (savedRating > 0) {
                service.rating = savedRating;
                updateStarsDisplay(stars, savedRating);
                if (ratingText) {
                    ratingText.textContent = `You rated: ${savedRating}/5`;
                    ratingText.style.color = '#ffc107';
                }
            }
            
            stars.forEach((star, index) => {
                star.addEventListener('mouseenter', function() {
                    stars.forEach((s, i) => {
                        s.classList.toggle('active', i <= index);
                    });
                });
                
                star.addEventListener('mouseleave', function() {
                    updateStarsDisplay(stars, service.rating);
                });
                
                star.addEventListener('click', function() {
                    const rating = index + 1;
                    service.rating = rating;
                    
                    updateStarsDisplay(stars, rating);
                    
                    if (ratingText) {
                        ratingText.textContent = `You rated: ${rating}/5`;
                        ratingText.style.color = '#ffc107';
                        ratingText.style.fontWeight = '600';
                    }
                    
                    SoundManager.play('click');
                    showNotification(`⭐ Rated "${service.name}" ${rating}/5 stars!`, 'success');
                    
                    saveRating(service.id, rating);
                });
            });
        }
    });
}

function updateStarsDisplay(stars, rating) {
    stars.forEach((star, index) => {
        star.classList.toggle('active', index < rating);
    });
}

function saveRating(serviceId, rating) {
    const ratings = JSON.parse(localStorage.getItem('powerpuffRatings') || '{}');
    ratings[serviceId] = rating;
    localStorage.setItem('powerpuffRatings', JSON.stringify(ratings));
}

function loadRating(serviceId) {
    const ratings = JSON.parse(localStorage.getItem('powerpuffRatings') || '{}');
    return ratings[serviceId] || 0;
}

function initFormReset() {
    console.log("Initializing form reset...");
    
    document.querySelectorAll('.reset-form').forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            console.log("Reset button clicked!");
            
            const form = this.closest('form');
            if (form) {
                form.reset();
                
                form.querySelectorAll('.is-invalid, .is-valid').forEach(input => {
                    input.classList.remove('is-invalid', 'is-valid');
                });
                
                if (typeof currentFormStep !== 'undefined') {
                    currentFormStep = 1;
                    showFormStep(currentFormStep);
                    updateProgressBar();
                    updateStepIndicators();
                }
                
                SoundManager.play('click');
                showNotification('🔄 Form has been reset!', 'info');
            }
        });
    });
}

function initMultiStepForm() {
    console.log("Initializing multi-step form...");
    
    const formSteps = document.querySelectorAll('.form-step');
    const nextButtons = document.querySelectorAll('.next-step');
    const prevButtons = document.querySelectorAll('.prev-step');
    const bookingForm = document.getElementById('bookingForm');

    if (formSteps.length === 0) return;

    showFormStep(currentFormStep);
    updateStepIndicators();
    initMinDate();

    nextButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            console.log("Next button clicked, current step:", currentFormStep);
            
            if (validateCurrentStep(currentFormStep)) {
                if (currentFormStep === 2) updateBookingSummary();
                currentFormStep++;
                showFormStep(currentFormStep);
                updateProgressBar();
                updateStepIndicators();
                SoundManager.play('click');
            }
        });
    });

    prevButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            currentFormStep--;
            showFormStep(currentFormStep);
            updateProgressBar();
            updateStepIndicators();
            SoundManager.play('click');
        });
    });

    if (bookingForm) {
        bookingForm.addEventListener('submit', function(event) {
            event.preventDefault();
            console.log("Form submitted!");
            
            if (validateCurrentStep(currentFormStep)) {
                SoundManager.play('success');
                showNotification('🎉 Booking submitted successfully! We will contact you soon.', 'success');
                bookingForm.reset();
                currentFormStep = 1;
                showFormStep(currentFormStep);
                updateProgressBar();
                updateStepIndicators();
            }
        });
    }
}

function showFormStep(stepNumber) {
    document.querySelectorAll('.form-step').forEach(step => {
        step.classList.remove('active');
    });
    const currentStep = document.querySelector(`.form-step[data-step="${stepNumber}"]`);
    if (currentStep) {
        currentStep.classList.add('active');
    }
}

function updateStepIndicators() {
    document.querySelectorAll('.step-indicator').forEach(indicator => {
        const step = parseInt(indicator.dataset.step);
        indicator.classList.remove('active', 'completed');
        
        if (step < currentFormStep) {
            indicator.classList.add('completed');
        } else if (step === currentFormStep) {
            indicator.classList.add('active');
        }
    });
}

function validateCurrentStep(step) {
    const currentStep = document.querySelector(`.form-step[data-step="${step}"]`);
    const inputs = currentStep.querySelectorAll('input[required], select[required]');
    let isValid = true;
    
    inputs.forEach(input => {
        input.classList.remove('is-invalid', 'is-valid');
        
        if (input.type === 'email' && input.value) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(input.value)) {
                input.classList.add('is-invalid');
                isValid = false;
                return;
            }
        }
        
        if (input.type === 'tel' && input.value) {
            const phoneDigits = input.value.replace(/\D/g, '');
            if (phoneDigits.length !== 10) {
                input.classList.add('is-invalid');
                isValid = false;
                return;
            }
        }
        
        if (!input.value.trim()) {
            input.classList.add('is-invalid');
            isValid = false;
        } else {
            input.classList.add('is-valid');
        }
    });

    if (!isValid) {
        SoundManager.play('error');
        showNotification('❌ Please fill all required fields correctly', 'error');
        
        const firstError = currentStep.querySelector('.is-invalid');
        if (firstError) {
            firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            firstError.focus();
        }
    }
    
    return isValid;
}

function updateProgressBar() {
    const progressBar = document.querySelector('.progress-bar');
    if (progressBar) {
        const totalSteps = document.querySelectorAll('.form-step').length;
        const progress = ((currentFormStep - 1) / (totalSteps - 1)) * 100;
        progressBar.style.width = `${progress}%`;
    }
}

function updateBookingSummary() {
    const summaryContent = document.getElementById('summaryContent');
    if (summaryContent) {
        const getValue = (id) => {
            const element = document.getElementById(id);
            return element ? element.value : 'Not provided';
        };
        
        summaryContent.innerHTML = `
            <div class="row border-bottom pb-2 mb-2">
                <div class="col-6"><strong>Name:</strong></div>
                <div class="col-6">${getValue('bookingName')}</div>
            </div>
            <div class="row border-bottom pb-2 mb-2">
                <div class="col-6"><strong>Phone:</strong></div>
                <div class="col-6">${getValue('bookingPhone')}</div>
            </div>
            <div class="row border-bottom pb-2 mb-2">
                <div class="col-6"><strong>Service:</strong></div>
                <div class="col-6">${getValue('bookingService')}</div>
            </div>
            <div class="row">
                <div class="col-6"><strong>Date:</strong></div>
                <div class="col-6">${getValue('bookingDate')}</div>
            </div>
        `;
    }
}

function initAccordion() {
    document.querySelectorAll('.accordion-header').forEach(header => {
        header.addEventListener('click', function() {
            const content = this.nextElementSibling;
            const icon = this.querySelector('.accordion-icon');
            
            document.querySelectorAll('.accordion-content').forEach(item => {
                if (item !== content) {
                    item.style.maxHeight = null;
                    item.classList.remove('show');
                }
            });
            
            document.querySelectorAll('.accordion-icon').forEach(item => {
                if (item !== icon) item.textContent = '+';
            });
            
            document.querySelectorAll('.accordion-header').forEach(item => {
                if (item !== this) item.classList.remove('active');
            });
            
            this.classList.toggle('active');
            
            if (content.style.maxHeight) {
                content.style.maxHeight = null;
                content.classList.remove('show');
                icon.textContent = '+';
            } else {
                content.style.maxHeight = content.scrollHeight + "px";
                content.classList.add('show');
                icon.textContent = '−';
            }
            
            SoundManager.play('click');
        });
    });
}

function initPopupForm() {
    const showPopupBtns = document.querySelectorAll('#subscribeBtn, .btn-outline-light');
    const popupForm = document.getElementById('popupForm');
    const closeBtn = document.getElementById('closePopup');
    const popupOverlay = document.getElementById('popupOverlay');

    function showPopup() {
        if (popupForm) {
            popupForm.style.display = 'block';
            setTimeout(() => {
                popupForm.classList.add('show');
            }, 10);
        }
        if (popupOverlay) {
            popupOverlay.style.display = 'block';
            setTimeout(() => {
                popupOverlay.classList.add('show');
            }, 10);
        }
        SoundManager.play('click');
        document.body.style.overflow = 'hidden';
    }

    function closePopup() {
        if (popupForm) {
            popupForm.classList.remove('show');
            setTimeout(() => {
                popupForm.style.display = 'none';
            }, 300);
        }
        if (popupOverlay) {
            popupOverlay.classList.remove('show');
            setTimeout(() => {
                popupOverlay.style.display = 'none';
            }, 300);
        }
        document.body.style.overflow = 'auto';
    }

    window.showPopupForm = showPopup;
    window.closePopup = closePopup;

    showPopupBtns.forEach(btn => {
        btn.addEventListener('click', showPopup);
    });

    if (closeBtn) closeBtn.addEventListener('click', closePopup);
    if (popupOverlay) popupOverlay.addEventListener('click', closePopup);

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && popupForm && popupForm.classList.contains('show')) {
            closePopup();
        }
    });
}

function initImageGallery() {
    document.querySelectorAll('.image-gallery').forEach(gallery => {
        const mainImage = gallery.querySelector('.main-image');
        const thumbnails = gallery.querySelectorAll('.thumbnail');
        
        if (mainImage && thumbnails.length > 0) {
            thumbnails.forEach(thumb => {
                thumb.addEventListener('click', function() {
                    mainImage.src = this.src;
                    mainImage.alt = this.alt;
                    mainImage.style.transform = 'scale(0.95)';
                    setTimeout(() => mainImage.style.transform = 'scale(1)', 150);
                    
                    thumbnails.forEach(t => t.classList.remove('active'));
                    this.classList.add('active');
                    SoundManager.play('click');
                });
            });
        }
    });
}

function initDesignShowcase() {
    document.querySelectorAll('.showcase-thumb').forEach((thumb, index) => {
        thumb.addEventListener('click', function() {
            document.querySelectorAll('.showcase-item').forEach(item => {
                item.style.opacity = '0';
            });
            const items = document.querySelectorAll('.showcase-item');
            if (items[index]) items[index].style.opacity = '1';
            SoundManager.play('click');
        });
    });
}

function addHoverAnimations() {
    document.querySelectorAll('.card').forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
        });
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });
}

function initFAQ() {
    const faqContainer = document.getElementById('faqAccordion');
    if (!faqContainer) return;

    const faqItems = [
        { 
            question: "What are your working hours?", 
            answer: "We are open Monday-Friday: 9:00 AM - 8:00 PM, Saturday: 10:00 AM - 6:00 PM, and Sunday: 11:00 AM - 5:00 PM." 
        },
        { 
            question: "Do I need to make an appointment?", 
            answer: "While walk-ins are welcome, we highly recommend making an appointment to ensure availability and minimize waiting time." 
        },
        { 
            question: "What safety measures do you have?", 
            answer: "We follow strict hygiene protocols, including sterilizing all tools after each use and maintaining a clean environment." 
        },
        { 
            question: "How long does a manicure last?", 
            answer: "A regular manicure typically lasts 1-2 weeks, while gel manicures can last 2-3 weeks with proper care." 
        },
        { 
            question: "Do you use quality products?", 
            answer: "Yes! We use only premium, professional-grade products from trusted brands." 
        },
        { 
            question: "Can I bring my own design?", 
            answer: "Absolutely! We love when clients bring their own ideas and we can help create custom designs." 
        }
    ];

    faqContainer.innerHTML = faqItems.map((item, index) => `
        <div class="accordion-item">
            <div class="accordion-header" id="faqHeading${index}">
                <h5 class="mb-0">${item.question}<span class="accordion-icon">+</span></h5>
            </div>
            <div class="accordion-content" id="faqContent${index}">
                <p>${item.answer}</p>
            </div>
        </div>
    `).join('');

    document.querySelectorAll('.accordion-header').forEach(header => {
        header.addEventListener('click', function() {
            const content = this.nextElementSibling;
            const icon = this.querySelector('.accordion-icon');
            
            document.querySelectorAll('.accordion-content').forEach(item => {
                if (item !== content) {
                    item.style.maxHeight = null;
                    item.classList.remove('show');
                }
            });
            
            document.querySelectorAll('.accordion-icon').forEach(item => {
                if (item !== icon) item.textContent = '+';
            });
            
            document.querySelectorAll('.accordion-header').forEach(item => {
                if (item !== this) item.classList.remove('active');
            });
            
            this.classList.toggle('active');
            
            if (content.style.maxHeight) {
                content.style.maxHeight = null;
                content.classList.remove('show');
                icon.textContent = '+';
            } else {
                content.style.maxHeight = content.scrollHeight + "px";
                content.classList.add('show');
                icon.textContent = '−';
            }
            
            SoundManager.play('click');
        });
    });
}

function initAboutPage() {
    initGallery();
    initFAQ();
    initMinDate();
}

function initMinDate() {
    const dateInput = document.getElementById('bookingDate');
    if (dateInput) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        dateInput.min = tomorrow.toISOString().split('T')[0];
    }
}

function updateDateTime() {
    const now = new Date();
    const options = { 
        year: 'numeric', month: 'long', day: 'numeric',
        hour: '2-digit', minute: '2-digit', second: '2-digit'
    };
    const formattedDateTime = now.toLocaleDateString('en-US', options);
    
    const datetimeElement = document.getElementById('currentDateTime');
    if (datetimeElement) datetimeElement.textContent = formattedDateTime;
}

function initScrollProgress() {
    const progressContainer = document.createElement('div');
    progressContainer.className = 'scroll-progress-container';
    progressContainer.innerHTML = '<div class="scroll-progress-bar"></div>';
    document.body.prepend(progressContainer);
    
    window.addEventListener('scroll', function() {
        const windowHeight = window.innerHeight;
        const documentHeight = document.documentElement.scrollHeight;
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        const progress = (scrollTop / (documentHeight - windowHeight)) * 100;
        const progressBar = document.querySelector('.scroll-progress-bar');
        if (progressBar) {
            progressBar.style.width = progress + '%';
        }
    });
}

document.addEventListener('DOMContentLoaded', function() {
    initScrollProgress();
});

function initKeyboardNavigation() {
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Tab') {
            document.documentElement.classList.add('keyboard-navigation');
        }
        
        if (e.key === 'Escape') {
            const openModal = document.querySelector('.popup-form.show');
            if (openModal) {
                closePopup();
            }
        }
        
        if (e.key === 'Enter') {
            const activeElement = document.activeElement;
            if (activeElement.classList.contains('sidebar-link') || 
                activeElement.classList.contains('nav-link')) {
                activeElement.click();
            }
        }
    });
    
    document.addEventListener('mousedown', function() {
        document.documentElement.classList.remove('keyboard-navigation');
    });
}

document.addEventListener('DOMContentLoaded', function() {
    console.log("DOM loaded!");
    
    initDarkMode();
    
    const isHomepage = window.location.pathname.endsWith('index.html') || 
                      window.location.pathname === '/' ||
                      window.location.pathname.endsWith('/');
    
    if (isHomepage) {
        initGreetingScreen();
    } else {
        const mainWebsite = document.getElementById('mainWebsite');
        if (mainWebsite) {
            mainWebsite.classList.add('show');
        }
        setTimeout(initMainSiteFeatures, 100);
    }
    
    setTimeout(() => {
        document.body.classList.add('loaded');
    }, 300);
});

function fixPricingCards() {
    const pricingCards = document.querySelectorAll('.pricing-card');
    
    pricingCards.forEach(card => {
        if (!card.classList.contains('featured')) {
            const cardBody = card.querySelector('.card-body');
            const title = card.querySelector('.card-title');
            const text = card.querySelector('.card-text');
            const price = card.querySelector('.price-amount');
            
            if (cardBody) cardBody.style.color = 'var(--text-dark)';
            if (title) {
                title.style.color = 'var(--text-dark)';
                title.style.webkitTextFillColor = 'var(--text-dark)';
            }
            if (text) {
                text.style.color = 'var(--text-light)';
                text.style.webkitTextFillColor = 'var(--text-light)';
            }
            if (price && !card.classList.contains('featured')) {
                price.style.background = 'var(--gradient-primary)';
                price.style.webkitBackgroundClip = 'text';
                price.style.webkitTextFillColor = 'transparent';
                price.style.color = 'transparent';
            }
        } else {
            const cardBody = card.querySelector('.card-body');
            const title = card.querySelector('.card-title');
            const text = card.querySelector('.card-text');
            const price = card.querySelector('.price-amount');
            
            if (cardBody) cardBody.style.color = 'white';
            if (title) {
                title.style.color = 'white';
                title.style.webkitTextFillColor = 'white';
            }
            if (text) {
                text.style.color = 'rgba(255, 255, 255, 0.9)';
                text.style.webkitTextFillColor = 'rgba(255, 255, 255, 0.9)';
            }
            if (price) {
                price.style.color = 'white';
                price.style.webkitTextFillColor = 'white';
                price.style.background = 'none';
            }
        }
    });
}

function enhancePricingCards() {
    const featuredCard = document.querySelector('.pricing-card.featured');
    const popularBadge = document.querySelector('.popular-badge');
    
    if (featuredCard && popularBadge) {
        featuredCard.style.zIndex = '1';
        popularBadge.style.zIndex = '10';
        
        featuredCard.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.05) translateY(-12px)';
            this.style.boxShadow = '0 30px 60px rgba(255, 107, 147, 0.4)';
            popularBadge.style.transform = 'scale(1.1)';
        });
        
        featuredCard.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1.02) translateY(0)';
            this.style.boxShadow = 'var(--shadow-hover)';
            popularBadge.style.transform = 'scale(1)';
        });
    }
    
    if (document.body.classList.contains('dark-mode')) {
        const textElements = document.querySelectorAll('.card-title, .card-text, .pricing-item h6, .service-features li');
        textElements.forEach(el => {
            if (getComputedStyle(el).color === 'rgb(44, 62, 80)') {
                el.style.color = '#ffffff';
            }
            if (getComputedStyle(el).color === 'rgb(108, 117, 125)') { 
                el.style.color = '#e9ecef';
            }
        });
    }
}

function forceColorFixes() {
    const greetingScreen = document.getElementById('greetingScreen');
    if (greetingScreen) {
        greetingScreen.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
        const content = greetingScreen.querySelector('.greeting-content');
        if (content) {
            content.style.background = 'rgba(255, 255, 255, 0.95)';
            content.style.color = '#2c3e50';
        }
    }
    
    if (document.body.classList.contains('dark-mode')) {
        const forms = document.querySelectorAll('form');
        forms.forEach(form => {
            const inputs = form.querySelectorAll('.form-control, .form-select, .input-group-text');
            inputs.forEach(input => {
                input.style.background = '#2d2d2d';
                input.style.color = '#ffffff';
                input.style.borderColor = '#495057';
            });
            
            const labels = form.querySelectorAll('.form-label, .form-text, .form-check-label');
            labels.forEach(label => {
                label.style.color = '#ffffff';
            });
        });
        
        const searchContainers = document.querySelectorAll('.search-container, .search-highlight-container');
        searchContainers.forEach(container => {
            container.style.color = '#ffffff';
            const texts = container.querySelectorAll('.form-text, h5, small');
            texts.forEach(text => {
                text.style.color = '#ffffff';
            });
        });
    }
}

function initMainSiteFeatures() {
    console.log("Initializing ALL features...");
    
    initDarkMode();
    initSidebar();
    initEnhancedValidation();
    initImageOptimization();
    initAccessibility();
    initKeyboardNavigation();
    
    initServiceRatings();
    initFormReset();
    initMultiStepForm();
    initAccordion();
    initPopupForm();
    initImageGallery();
    initDesignShowcase();
    addHoverAnimations();
    
    setTimeout(forceColorFixes, 100);
    
    if (window.location.pathname.includes('pricing.html')) {
        setTimeout(() => {
            fixPricingCards();
            enhancePricingCards();
        }, 100);
    }
    
    if (document.getElementById('faqAccordion')) {
        initFAQ();
    }
    
    initMinDate();
    
    updateDateTime();
    setInterval(updateDateTime, 1000);
    
    console.log("All features initialized!");
}