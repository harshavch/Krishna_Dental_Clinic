/* ===== JAVASCRIPT – Krishna Dental Care ===== */

// ──────────────────────────────────────────────
// Navbar: scroll class + hamburger menu
// ──────────────────────────────────────────────
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('nav-links');

window.addEventListener('scroll', () => {
  if (window.scrollY > 20) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinks.classList.toggle('open');
  document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
});

// Close mobile menu when a nav link is clicked
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
    document.body.style.overflow = '';
  });
});

// ──────────────────────────────────────────────
// Scroll-reveal using IntersectionObserver
// ──────────────────────────────────────────────
const revealEls = document.querySelectorAll(
  '.service-card, .trust-card, .review-card, .feat-item, ' +
  '.credential-item, .contact-card, .ehs-card, .doctor-inner, ' +
  '.trust-features, .reviews-row'
);

revealEls.forEach((el, i) => {
  el.classList.add('reveal');
  // Stagger children within grids
  if (el.parentElement?.classList.contains('services-grid') ||
    el.parentElement?.classList.contains('trust-grid') ||
    el.parentElement?.classList.contains('reviews-row') ||
    el.parentElement?.classList.contains('trust-features') ||
    el.parentElement?.classList.contains('doctor-credentials') ||
    el.parentElement?.classList.contains('contact-info')) {
    const siblingIndex = Array.from(el.parentElement.children).indexOf(el);
    el.style.transitionDelay = `${siblingIndex * 0.08}s`;
  }
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

revealEls.forEach(el => observer.observe(el));

// ──────────────────────────────────────────────
// Section-level reveals (headings etc.)
// ──────────────────────────────────────────────
const sectionHeaders = document.querySelectorAll('.section-header, .doctor-info-col, .ehs-content');
sectionHeaders.forEach(el => {
  el.classList.add('reveal');
});
sectionHeaders.forEach(el => observer.observe(el));

// ──────────────────────────────────────────────
// Appointment form – logic handled in js/booking.js
// ──────────────────────────────────────────────
const apptForm = document.getElementById('appt-form');
const bookingConfirmation = document.getElementById('booking-confirmation');

if (apptForm) {
  // Initial state check - remaining logic moved to booking.js for Supabase integration
  apptForm.style.display = 'block';
  if (bookingConfirmation) bookingConfirmation.style.display = 'none';
}

// ──────────────────────────────────────────────
// Toast notification
// ──────────────────────────────────────────────
function showToast(message, type = 'success') {
  // Remove existing toast
  const existing = document.querySelector('.kdc-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'kdc-toast';
  toast.textContent = message;

  Object.assign(toast.style, {
    position: 'fixed',
    bottom: '24px',
    left: '50%',
    transform: 'translateX(-50%) translateY(20px)',
    background: type === 'success' ? '#1B5E20' : '#B71C1C',
    color: 'white',
    padding: '14px 26px',
    borderRadius: '10px',
    fontFamily: 'Inter, sans-serif',
    fontSize: '0.9rem',
    fontWeight: '500',
    boxShadow: '0 8px 28px rgba(0,0,0,0.22)',
    zIndex: '9999',
    maxWidth: '90vw',
    textAlign: 'center',
    opacity: '0',
    transition: 'opacity 0.3s ease, transform 0.3s ease',
    pointerEvents: 'none'
  });

  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateX(-50%) translateY(0)';
  });

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(10px)';
    setTimeout(() => toast.remove(), 350);
  }, 4500);
}

// ──────────────────────────────────────────────
// Active nav link highlight on scroll
// ──────────────────────────────────────────────
const sections = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links .nav-link');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.id;
      navAnchors.forEach(a => {
        a.style.color = '';
        a.style.fontWeight = '';
      });
      const active = document.querySelector(`.nav-link[href="#${id}"]`);
      if (active) {
        active.style.color = 'var(--primary)';
        active.style.fontWeight = '700';
      }
    }
  });
}, { threshold: 0.4 });

sections.forEach(s => sectionObserver.observe(s));

// ──────────────────────────────────────────────
// Doctor photo – graceful fallback
// ──────────────────────────────────────────────
const doctorPhoto = document.getElementById('doctor-photo');
if (doctorPhoto) {
  doctorPhoto.addEventListener('error', () => {
    // Create an elegant placeholder
    const placeholder = document.createElement('div');
    Object.assign(placeholder.style, {
      width: '100%',
      aspectRatio: '3/4',
      maxWidth: '400px',
      background: 'linear-gradient(135deg, #E3F2FD, #E0F2F1)',
      borderRadius: '22px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '14px',
      boxShadow: '0 24px 64px rgba(0,0,0,0.18)',
    });
    placeholder.innerHTML = `
      <div style="width:80px;height:80px;background:linear-gradient(135deg,#1565C0,#00897B);border-radius:50%;display:flex;align-items:center;justify-content:center;">
        <svg viewBox="0 0 24 24" style="width:44px;height:44px;fill:white;"><path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/></svg>
      </div>
      <div style="font-family:'Playfair Display',serif;font-size:1.5rem;font-weight:700;color:#0D47A1;">Dr. Sravani</div>
      <div style="font-size:0.85rem;color:#00897B;font-weight:600;">MDS – Periodontist & Implantologist</div>
    `;
    doctorPhoto.replaceWith(placeholder);
  });
}

// ──────────────────────────────────────────────
// Hero background image fallback
// ──────────────────────────────────────────────
// Already handled via CSS background with overlay, no JS needed.

console.log('✅ Krishna Dental Care – Website loaded successfully.');
