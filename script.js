/* ============================================
   VenturesBiz — Interactivity
   Handles: nav, FAQ, pricing toggle, particles,
   scroll animations
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

    // ---------- Header scroll effect ----------
    const header = document.getElementById('header');
    const onScroll = () => {
        header.classList.toggle('scrolled', window.scrollY > 50);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // ---------- Mobile nav ----------
    const hamburger = document.getElementById('hamburger');
    const mobileNav = document.getElementById('mobile-nav');

    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        mobileNav.classList.toggle('active');
        document.body.style.overflow = mobileNav.classList.contains('active') ? 'hidden' : '';
    });

    mobileNav.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            mobileNav.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    // ---------- FAQ accordion ----------
    document.querySelectorAll('.faq-question').forEach(btn => {
        btn.addEventListener('click', () => {
            const item = btn.parentElement;
            const wasActive = item.classList.contains('active');

            // Close all
            document.querySelectorAll('.faq-item').forEach(el => el.classList.remove('active'));

            // Toggle current
            if (!wasActive) item.classList.add('active');
        });
    });

    // ---------- Pricing toggle ----------
    const pricingSwitch = document.getElementById('pricing-switch');
    const toggleMonthly = document.getElementById('toggle-monthly');
    const toggleAnnually = document.getElementById('toggle-annually');
    const priceValues = document.querySelectorAll('.price-value');
    const periods = document.querySelectorAll('.period');

    const monthlyPrices = ['37', '75', 'Custom'];
    const annualPrices = ['29', '59', 'Custom'];

    let isAnnual = false;

    if (pricingSwitch) {
        pricingSwitch.addEventListener('click', () => {
            isAnnual = !isAnnual;
            pricingSwitch.classList.toggle('active', isAnnual);
            toggleMonthly.classList.toggle('active', !isAnnual);
            toggleAnnually.classList.toggle('active', isAnnual);

            priceValues.forEach((el, i) => {
                const prices = isAnnual ? annualPrices : monthlyPrices;
                el.textContent = prices[i];
            });

            periods.forEach(el => {
                el.textContent = isAnnual ? '/month (billed annually)' : '/month';
            });
        });
    }

    // ---------- Scroll reveal (IntersectionObserver) ----------
    const revealElements = document.querySelectorAll('.reveal');

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // ---------- Smooth scroll for anchor links ----------
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            const href = anchor.getAttribute('href');
            if (href === '#') return;
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // ---------- Particle Canvas ----------
    const canvas = document.getElementById('particles-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let particles = [];
        let animationId;

        const resize = () => {
            const section = canvas.closest('section') || canvas.parentElement;
            canvas.width = section.offsetWidth;
            canvas.height = section.offsetHeight;
        };

        class Particle {
            constructor() {
                this.reset();
            }

            reset() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.size = Math.random() * 2 + 0.5;
                this.speedX = (Math.random() - 0.5) * 0.3;
                this.speedY = (Math.random() - 0.5) * 0.3;
                this.opacity = Math.random() * 0.5 + 0.1;
                this.pulse = Math.random() * Math.PI * 2;
                this.pulseSpeed = Math.random() * 0.02 + 0.005;

                // Mix of purple and gold
                const hue = Math.random() > 0.6 ? 45 : 270; // gold or purple
                const sat = Math.random() * 30 + 50;
                const light = Math.random() * 20 + 55;
                this.color = `hsla(${hue}, ${sat}%, ${light}%, `;
            }

            update() {
                this.x += this.speedX;
                this.y += this.speedY;
                this.pulse += this.pulseSpeed;

                const currentOpacity = this.opacity * (0.5 + 0.5 * Math.sin(this.pulse));

                if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height) {
                    this.reset();
                }

                return currentOpacity;
            }

            draw(opacity) {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fillStyle = this.color + opacity + ')';
                ctx.fill();
            }
        }

        const initParticles = () => {
            const count = Math.min(80, Math.floor(canvas.width * canvas.height / 12000));
            particles = [];
            for (let i = 0; i < count; i++) {
                particles.push(new Particle());
            }
        };

        const drawConnections = () => {
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < 120) {
                        const opacity = (1 - dist / 120) * 0.12;
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.strokeStyle = `rgba(124, 58, 237, ${opacity})`;
                        ctx.lineWidth = 0.5;
                        ctx.stroke();
                    }
                }
            }
        };

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            particles.forEach(p => {
                const opacity = p.update();
                p.draw(opacity);
            });

            drawConnections();

            animationId = requestAnimationFrame(animate);
        };

        resize();
        initParticles();
        animate();

        window.addEventListener('resize', () => {
            resize();
            initParticles();
        });
    }

});

/* ========== LEAD GEN MODAL ========== */
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwmXcAxlAXIc4-_Y3KTBBswkGF8Fxi5gxhO_FJf4kW-je-Qk3tDeIowX0oAXqJG5HtPzA/exec';

function openLeadModal() {
    const modal = document.getElementById('leadModal');
    const form = document.getElementById('leadForm');
    const success = document.getElementById('modalSuccess');
    // Reset to form view
    form.style.display = '';
    success.style.display = 'none';
    form.reset();
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    // Close mobile nav if open
    const mobileNav = document.getElementById('mobile-nav');
    const hamburger = document.getElementById('hamburger');
    if (mobileNav && mobileNav.classList.contains('active')) {
        mobileNav.classList.remove('active');
        hamburger.classList.remove('active');
    }
}

function closeLeadModal() {
    const modal = document.getElementById('leadModal');
    modal.classList.remove('active');
    document.body.style.overflow = '';
}

// Close button
document.getElementById('modalClose')?.addEventListener('click', closeLeadModal);

// Click outside to close
document.getElementById('leadModal')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeLeadModal();
});

// Escape key to close
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLeadModal();
});

// Form submission
document.getElementById('leadForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitBtn = document.getElementById('leadSubmitBtn');
    const form = document.getElementById('leadForm');
    const success = document.getElementById('modalSuccess');

    // Disable button
    submitBtn.disabled = true;
    submitBtn.querySelector('span').textContent = 'Sending...';

    const formData = {
        name: document.getElementById('lead-name').value,
        email: document.getElementById('lead-email').value,
        country: document.getElementById('lead-country').value,
        phone: document.getElementById('lead-phone').value,
        business: document.getElementById('lead-business').value,
        timestamp: new Date().toISOString()
    };

    try {
        // Destination: info@fatimaadventuresbase.com.ng
        if (GOOGLE_SCRIPT_URL !== 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE') {
            await fetch(GOOGLE_SCRIPT_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
        } else {
            // Log to console if no script URL is configured
            console.log('Lead captured (no Google Sheet configured):', formData);
        }

        // Show success
        form.style.display = 'none';
        success.style.display = 'block';

        // Auto-close after 4 seconds
        setTimeout(() => {
            closeLeadModal();
        }, 4000);

    } catch (error) {
        console.error('Error submitting form:', error);
        // Still show success (no-cors won't get response)
        form.style.display = 'none';
        success.style.display = 'block';
        setTimeout(() => closeLeadModal(), 4000);
    } finally {
        submitBtn.disabled = false;
        submitBtn.querySelector('span').textContent = 'Submit & Book Call';
    }
});

/* ========== NEWSLETTER POPUP & SUBSCRIBE ========== */

// ⚠️ REPLACE THIS with your Newsletter Google Apps Script Web App URL
// Updated to send to info@fatimaadventuresbase.com.ng
const NEWSLETTER_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwmXcAxlAXIc4-_Y3KTBBswkGF8Fxi5gxhO_FJf4kW-je-Qk3tDeIowX0oAXqJG5HtPzA/exec';

// Newsletter popup — show after 30 seconds (only once per 24 hours)
setTimeout(() => {
    const lastShown = localStorage.getItem('newsletterPopupLastShown');
    const now = Date.now();
    const ONE_DAY = 24 * 60 * 60 * 1000;

    if (!lastShown || (now - parseInt(lastShown)) > ONE_DAY) {
        // Don't show if another modal is open
        const leadModal = document.getElementById('leadModal');
        if (!leadModal || !leadModal.classList.contains('active')) {
            document.getElementById('newsletterPopup')?.classList.add('active');
            document.body.style.overflow = 'hidden';
            localStorage.setItem('newsletterPopupLastShown', now.toString());
        }
    }
}, 30000);

function closeNewsletterPopup() {
    const popup = document.getElementById('newsletterPopup');
    popup?.classList.remove('active');
    document.body.style.overflow = '';
}

// Close button
document.getElementById('newsletterClose')?.addEventListener('click', closeNewsletterPopup);

// Click outside to close
document.getElementById('newsletterPopup')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeNewsletterPopup();
});

// Escape key — close newsletter popup too
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeNewsletterPopup();
});

// Shared subscribe function for both forms
async function subscribeNewsletter(email, submitBtn, msgEl, originalText) {
    submitBtn.disabled = true;
    if (submitBtn.querySelector('span')) {
        submitBtn.querySelector('span').textContent = 'Subscribing...';
    } else {
        submitBtn.textContent = 'Subscribing...';
    }

    const payload = {
        email: email,
        source: submitBtn.id === 'popupSubscribeBtn' ? 'popup' : 'footer',
        timestamp: new Date().toISOString()
    };

    try {
        // Destination: info@fatimaadventuresbase.com.ng
        if (NEWSLETTER_SCRIPT_URL !== 'YOUR_NEWSLETTER_GOOGLE_SCRIPT_URL_HERE') {
            await fetch(NEWSLETTER_SCRIPT_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        } else {
            console.log('Newsletter subscriber (no Sheet configured):', payload);
        }

        msgEl.textContent = '✓ Subscribed successfully!';
        msgEl.className = msgEl.className.replace(/error/g, '') + ' success';
        msgEl.style.display = 'block';

        // Auto-close popup after 2 seconds
        if (submitBtn.id === 'popupSubscribeBtn') {
            setTimeout(() => closeNewsletterPopup(), 2000);
        }

    } catch (error) {
        console.error('Newsletter subscribe error:', error);
        msgEl.textContent = '✓ Subscribed successfully!';
        msgEl.className = msgEl.className.replace(/error/g, '') + ' success';
        msgEl.style.display = 'block';
        if (submitBtn.id === 'popupSubscribeBtn') {
            setTimeout(() => closeNewsletterPopup(), 2000);
        }
    } finally {
        submitBtn.disabled = false;
        if (submitBtn.querySelector('span')) {
            submitBtn.querySelector('span').textContent = originalText;
        } else {
            submitBtn.textContent = originalText;
        }
    }
}

// Popup form
document.getElementById('newsletterPopupForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('popup-newsletter-email').value;
    const btn = document.getElementById('popupSubscribeBtn');
    const msg = document.getElementById('popupSubscribeMsg');
    subscribeNewsletter(email, btn, msg, 'Subscribe Now');
});

// Footer form
document.getElementById('footerNewsletterForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('footer-newsletter-email').value;
    const btn = document.getElementById('footerSubscribeBtn');
    const msg = document.getElementById('footerSubscribeMsg');
    subscribeNewsletter(email, btn, msg, 'Subscribe');
});
