// Inscription form submission
const inscriptionForm = document.querySelector('#inscriptionForm');
if (inscriptionForm) {
    inscriptionForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const nombre = this.querySelector('input[name="nombre"]').value.trim();
        const email = this.querySelector('input[name="email"]').value.trim();
        const telefono = this.querySelector('input[name="telefono"]').value.trim();
        const cc = this.querySelector('input[name="cc"]').value.trim();
        const edad = this.querySelector('input[name="edad"]').value.trim();
        const numero_moto = this.querySelector('input[name="numero_moto"]').value.trim();
        const numero_licencia = this.querySelector('input[name="numero_licencia"]').value.trim();
        const categoria = this.querySelector('#categoriaSelect').value;
        const club_exclusivo = this.querySelector('#clubExclusivoSelect').value;

        // Validación básica
        if (!nombre || !email || !telefono || !cc || !edad || !numero_moto || !numero_licencia || !categoria) {
            alert('Por favor, completa todos los campos requeridos.');
            return;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            alert('Por favor, ingresa un email válido.');
            return;
        }

        const submitBtn = this.querySelector('.submit-btn');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Enviando...';
        submitBtn.disabled = true;

        fetch(`${API_BASE_URL}/api/inscripcion`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                nombre,
                email,
                telefono,
                cc,
                edad: edad ? parseInt(edad) : null,
                numero_moto,
                numero_licencia,
                categoria: categoria === '' ? null : categoria,
                club_exclusivo: club_exclusivo === '' ? null : club_exclusivo
            })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                // Mensaje de confirmación antes de redirigir
                alert('¡Inscripción guardada correctamente! Ahora serás redirigido al pago.');
                window.location.href = 'pago_inscripcion.html';
            } else {
                alert('Error: ' + (data.message || 'No se pudo guardar la inscripción.'));
            }
        })
        .catch(error => {
            console.error('Error:', error);
            alert('Error al enviar la inscripción. Por favor, intenta de nuevo.');
        })
        .finally(() => {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        });
    });
}
// Theme toggle functionality
const API_BASE_URL = window.location.hostname === 'localhost'
    ? 'http://localhost:3000'
    : 'https://monkey-ranch-api.onrender.com';
const themeToggle = document.getElementById('themeToggle');
const htmlElement = document.documentElement;
const body = document.body;
const header = document.querySelector('header');

// Check for saved theme preference or system preference
const savedTheme = localStorage.getItem('theme');
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

// Initialize theme
if (savedTheme) {
    if (savedTheme === 'dark') {
        body.classList.add('dark-mode');
        themeToggle.textContent = '☀️';
    }
} else if (prefersDark) {
    body.classList.add('dark-mode');
    themeToggle.textContent = '☀️';
}

// Handle theme toggle
themeToggle.addEventListener('click', function() {
    body.classList.toggle('dark-mode');
    
    if (body.classList.contains('dark-mode')) {
        themeToggle.textContent = '☀️';
        localStorage.setItem('theme', 'dark');
    } else {
        themeToggle.textContent = '🌙';
        localStorage.setItem('theme', 'light');
    }
});

// Mobile Menu Toggle
const mobileMenuToggle = document.getElementById('mobileMenuToggle');
const navLinks = document.getElementById('navLinks');

if (mobileMenuToggle && navLinks) {
    mobileMenuToggle.addEventListener('click', function() {
        navLinks.classList.toggle('active');
        mobileMenuToggle.classList.toggle('active');
        
        // Prevent body scrolling when menu is open
        if (navLinks.classList.contains('active')) {
            body.style.overflow = 'hidden';
        } else {
            body.style.overflow = '';
        }
    });

    // Close menu when clicking on a link
    const navLinksItems = navLinks.querySelectorAll('a');
    navLinksItems.forEach(link => {
        link.addEventListener('click', function() {
            navLinks.classList.remove('active');
            mobileMenuToggle.classList.remove('active');
            body.style.overflow = '';
        });
    });

    // Close menu when clicking outside
    document.addEventListener('click', function(event) {
        const isClickInsideMenu = navLinks.contains(event.target);
        const isClickOnToggle = mobileMenuToggle.contains(event.target);
        
        if (!isClickInsideMenu && !isClickOnToggle && navLinks.classList.contains('active')) {
            navLinks.classList.remove('active');
            mobileMenuToggle.classList.remove('active');
            body.style.overflow = '';
        }
    });
}

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// CTA Button click handler
const ctaButton = document.querySelector('.cta-button');
if (ctaButton) {
    ctaButton.addEventListener('click', function() {
        const servicesSection = document.querySelector('#services');
        if (servicesSection) {
            servicesSection.scrollIntoView({
                behavior: 'smooth'
            });
        }
    });
}

// Contact form submission
const contactForm = document.querySelector('#contactForm');
if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const nombreInput = this.querySelector('input[name="nombre"]');
    const emailInput = this.querySelector('input[name="email"]');
    const telefonoInput = this.querySelector('input[name="telefono"]');
    const instagramInput = this.querySelector('input[name="instagram"]');
    const facebookInput = this.querySelector('input[name="facebook"]');
    const mensajeInput = this.querySelector('textarea[name="mensaje"]');
    const clubInput = this.querySelector('select[name="club_exclusivo"]');
    
    const nombre = nombreInput.value.trim();
    const email = emailInput.value.trim();
    const telefono = telefonoInput.value.trim();
    const instagram = instagramInput ? instagramInput.value.trim() : '';
    const facebook = facebookInput ? facebookInput.value.trim() : '';
    const mensaje = mensajeInput.value.trim();
    const club_exclusivo = clubInput ? clubInput.value : '';
    
    // Client-side validation - only check the 4 required fields
    if (!nombre || !email || !telefono || !mensaje) {
        alert('Por favor, completa todos los campos del formulario.');
        // Mark empty fields with red border
        [nombreInput, emailInput, telefonoInput, mensajeInput].forEach(input => {
            if (!input.value.trim()) {
                input.style.borderColor = '#ff6b6b';
            }
        });
        return;
    } else {
        // Reset border colors
        [nombreInput, emailInput, telefonoInput, mensajeInput].forEach(input => {
            input.style.borderColor = 'var(--border-color)';
        });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        alert('Por favor, ingresa un email válido.');
        return;
    }

    // Submit to backend
    const submitBtn = this.querySelector('.submit-btn');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Enviando...';
    submitBtn.disabled = true;

    fetch(`${API_BASE_URL}/api/contact`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ nombre, email, telefono, mensaje, instagram, facebook, club_exclusivo })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            alert(data.message);
            this.reset();
            [nombreInput, emailInput, telefonoInput, mensajeInput].forEach(input => {
                input.style.borderColor = 'var(--border-color)';
            });
        } else {
            alert('Error: ' + data.message);
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert('Error al enviar el mensaje. Por favor, intenta de nuevo.');
    })
    .finally(() => {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    });
    });
}

function trackPageVisit() {
    fetch(`${API_BASE_URL}/api/visits/track`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ path: window.location.pathname })
    }).catch(error => {
        console.error('Error tracking visit:', error);
    });
}

document.addEventListener('DOMContentLoaded', trackPageVisit);

// Add scroll animation for service cards
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

document.querySelectorAll('.service-card').forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';
    card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(card);
});

// Shrink header and straighten logo on scroll
if (header) {
    const toggleHeaderCompact = () => {
        if (window.scrollY > 40) {
            header.classList.add('header-compact');
        } else {
            header.classList.remove('header-compact');
        }
    };

    toggleHeaderCompact();
    window.addEventListener('scroll', toggleHeaderCompact, { passive: true });
}

// Contact Bar Toggle Functionality
const contactBar = document.getElementById('contactBar');
const contactTab = document.getElementById('contactTab');
const closeContactBtn = document.getElementById('closeContact');
const callBtn = document.getElementById('callBtn');

if (contactTab && contactBar) {
    // Open contact bar
    contactTab.addEventListener('click', function() {
        contactBar.style.display = 'flex';
        contactTab.classList.remove('show');
    });
    
    // Close contact bar
    if (closeContactBtn) {
        closeContactBtn.addEventListener('click', function() {
            contactBar.style.display = 'none';
            contactTab.classList.add('show');
        });
    }
    
    // Phone button action
    if (callBtn) {
        callBtn.addEventListener('click', function() {
            window.location.href = 'tel:+525542121718';
        });
    }
}

// VIP Form submission
const vipForm = document.querySelector('#vipForm');
if (vipForm) {
    vipForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const nombreInput = this.querySelector('input[placeholder="Tu nombre"]');
        const emailInput = this.querySelector('input[placeholder="Tu correo"]');
        const whatsappInput = this.querySelector('input[placeholder="Tu WhatsApp"]');
        const boletosSelect = this.querySelector('#boletosSelect');
        const nombre = nombreInput.value.trim();
        const email = emailInput.value.trim();
        const whatsapp = whatsappInput.value.trim();
        const boletos = boletosSelect.value;
        
        // Client-side validation
        let isValid = true;
        const fields = [
            { element: nombreInput, value: nombre },
            { element: emailInput, value: email },
            { element: whatsappInput, value: whatsapp },
            { element: boletosSelect, value: boletos }
        ];

        fields.forEach(field => {
            if (!field.value) {
                isValid = false;
                field.element.style.borderColor = '#ff6b6b';
            } else {
                field.element.style.borderColor = 'var(--border-color)';
            }
        });
        
        if (!isValid) {
            alert('Por favor, completa todos los campos del formulario.');
            return;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            alert('Por favor, ingresa un email válido.');
            return;
        }

        // Submit to backend
        const submitBtn = this.querySelector('.submit-btn');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Enviando...';
        submitBtn.disabled = true;

        fetch(`${API_BASE_URL}/api/vip`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ nombre, email, whatsapp, boletos })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert(data.message);
                this.reset();
                inputs.forEach(input => {
                    input.style.borderColor = 'var(--border-color)';
                });
            } else {
                alert('Error: ' + data.message);
            }
        })
        .catch(error => {
            console.error('Error:', error);
            alert('Error al enviar el formulario. Por favor, intenta de nuevo.');
        })
        .finally(() => {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        });
    });
}

// Flyer section background on scroll
const heroSection = document.querySelector('.hero');
const flyerSection = document.querySelector('.flyer-section');

if (heroSection && flyerSection) {
    window.addEventListener('scroll', function() {
        const heroRect = heroSection.getBoundingClientRect();
        const flyerRect = flyerSection.getBoundingClientRect();
        
        // Cuando flyer llega al 50% del hero
        const heroMidpoint = heroRect.top + (heroRect.height * 0.5);
        
        if (flyerRect.top <= heroMidpoint) {
            flyerSection.classList.add('dark-background');
        } else {
            flyerSection.classList.remove('dark-background');
        }
    });
}

// VIP Carousel functionality
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const vipCards = document.querySelectorAll('.vip-card');
let currentCardIndex = 0;

function updateCarousel() {
    // Pause any videos on all cards when updating
    vipCards.forEach((card, index) => {
        card.classList.remove('active');
        const v = card.querySelector('video');
        if (v && !v.paused) {
            try { v.pause(); } catch (e) { /* ignore */ }
        }
        if (index === currentCardIndex) {
            card.classList.add('active');
        }
    });
    // If the new active card contains a video, reset and play it
    const newActiveVideo = document.querySelector('.vip-card.active video');
    if (newActiveVideo) {
        try {
            newActiveVideo.currentTime = 0;
            // Ensure muted so autoplay works in browsers
            newActiveVideo.muted = true;
            newActiveVideo.play().catch(() => {});
        } catch (e) { /* ignore */ }
    }
    // After switching, schedule the next automatic advance
    scheduleNextAdvance();
}

function nextCard() {
    // If active card has a video that hasn't ended yet, block advancing
    const activeVideo = document.querySelector('.vip-card.active video');
    if (activeVideo && !activeVideo.ended) {
        return; // do not advance until video ends
    }
    currentCardIndex = (currentCardIndex + 1) % vipCards.length;
    updateCarousel();
}

function prevCard() {
    const activeVideo = document.querySelector('.vip-card.active video');
    if (activeVideo && !activeVideo.ended) {
        return; // block backwards as well while video plays
    }
    currentCardIndex = (currentCardIndex - 1 + vipCards.length) % vipCards.length;
    updateCarousel();
}

let autoAdvanceTimer = null;
function clearAutoAdvance() {
    if (autoAdvanceTimer) {
        clearTimeout(autoAdvanceTimer);
        autoAdvanceTimer = null;
    }
}

function scheduleNextAdvance() {
    clearAutoAdvance();
    const activeVideo = document.querySelector('.vip-card.active video');
    if (activeVideo) {
        // If video already ended, schedule normal timeout
        if (activeVideo.ended) {
            autoAdvanceTimer = setTimeout(() => { nextCard(); }, 6000);
        } else {
            // Wait for the video to finish, then advance once
            const onEnded = () => {
                nextCard();
            };
            // Use once listener to avoid duplicates
            activeVideo.addEventListener('ended', onEnded, { once: true });
            // As a fallback, also schedule a safety timeout (video duration + 1s)
            try {
                const remaining = (activeVideo.duration && !isNaN(activeVideo.duration)) ? Math.max(1000, (activeVideo.duration - activeVideo.currentTime) * 1000 + 1000) : null;
                if (remaining) {
                    autoAdvanceTimer = setTimeout(() => { nextCard(); }, remaining);
                }
            } catch (e) {
                // ignore
            }
        }
    } else {
        // No video on active card — normal auto-advance every 6s
        autoAdvanceTimer = setTimeout(() => { nextCard(); }, 6000);
    }
}

if (prevBtn && nextBtn) {
    prevBtn.addEventListener('click', prevCard);
    nextBtn.addEventListener('click', nextCard);
    
    // Start the auto-advance scheduling
    scheduleNextAdvance();
}

// VIP Form show/hide functionality
const vipFormElement = document.getElementById('vipForm');
if (vipFormElement) {
    const comprarBtns = document.querySelectorAll('.vip-card .cta-button');
    comprarBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            vipFormElement.classList.add('show');
            // Scroll to form
            vipFormElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });
}

console.log('Monkey Ranch website loaded successfully!');
