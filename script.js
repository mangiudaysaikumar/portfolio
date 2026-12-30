/* =========================================================
   Theme toggle  (light is the default first-load theme)
   ========================================================= */
const root = document.documentElement;
const themeToggle = document.getElementById('themeToggle');

themeToggle.addEventListener('click', () => {
  const next = root.classList.contains('dark') ? 'light' : 'dark';
  root.classList.remove('light', 'dark');
  root.classList.add(next);
  try { localStorage.setItem('theme', next); } catch (e) {}
});

/* =========================================================
   Typing animation
   ========================================================= */
const words = ['web app security', 'VAPT', 'ethical hacking', 'secure systems'];
const typedEl = document.getElementById('typed');
let wordIndex = 0;
let charIndex = 0;
let deleting = false;

function type() {
  const current = words[wordIndex];

  if (deleting) {
    typedEl.textContent = current.slice(0, --charIndex);
  } else {
    typedEl.textContent = current.slice(0, ++charIndex);
  }

  let delay = deleting ? 45 : 100;

  if (!deleting && charIndex === current.length) {
    delay = 1600;
    deleting = true;
  } else if (deleting && charIndex === 0) {
    deleting = false;
    wordIndex = (wordIndex + 1) % words.length;
    delay = 350;
  }

  setTimeout(type, delay);
}
if (typedEl) type();

/* =========================================================
   Navbar: scroll state, mobile menu, scroll spy
   ========================================================= */
const nav = document.getElementById('nav');
const navBurger = document.getElementById('navBurger');
const navLinks = Array.from(document.querySelectorAll('.nav__links a'));

window.addEventListener('scroll', () => {
  nav.classList.toggle('is-scrolled', window.scrollY > 8);
}, { passive: true });

function setMenu(open) {
  nav.classList.toggle('is-open', open);
  navBurger.setAttribute('aria-expanded', String(open));
  navBurger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

navBurger.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
navLinks.forEach(link => link.addEventListener('click', () => setMenu(false)));

document.addEventListener('click', (e) => {
  if (nav.classList.contains('is-open') && !nav.contains(e.target)) setMenu(false);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') setMenu(false);
});

window.addEventListener('resize', () => { if (window.innerWidth > 860) setMenu(false); });

const sections = document.querySelectorAll('main section[id]');
const spy = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    navLinks.forEach(link => {
      link.classList.toggle('is-active', link.getAttribute('href') === '#' + entry.target.id);
    });
  });
}, { rootMargin: '-45% 0px -50% 0px' });
sections.forEach(section => spy.observe(section));

/* =========================================================
   Scroll reveal
   ========================================================= */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (!entry.isIntersecting) return;
    setTimeout(() => entry.target.classList.add('is-visible'), Math.min(i, 5) * 70);
    revealObserver.unobserve(entry.target);
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* =========================================================
   Animated counters
   ========================================================= */
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = Number(el.dataset.target) || 0;
    const duration = 900;
    const start = performance.now();

    (function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased);
      if (progress < 1) requestAnimationFrame(tick);
    })(start);

    counterObserver.unobserve(el);
  });
}, { threshold: 0.5 });

document.querySelectorAll('.fact__num').forEach(el => counterObserver.observe(el));

/* =========================================================
   Lightbox (supports single images and small galleries)
   ========================================================= */
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxCaption = document.getElementById('lightboxCaption');
const lightboxCounter = document.getElementById('lightboxCounter');
const lightboxClose = document.getElementById('lightboxClose');
const lightboxPrev = document.getElementById('lightboxPrev');
const lightboxNext = document.getElementById('lightboxNext');

let gallery = [];
let galleryIndex = 0;
let lastFocused = null;

function renderSlide() {
  lightboxImg.src = gallery[galleryIndex];
  lightboxCaption.textContent = lightboxImg.dataset.title || '';
  const multiple = gallery.length > 1;
  lightboxPrev.hidden = !multiple;
  lightboxNext.hidden = !multiple;
  lightboxCounter.hidden = !multiple;
  if (multiple) lightboxCounter.textContent = (galleryIndex + 1) + ' / ' + gallery.length;
}

function openLightbox(images, title) {
  gallery = Array.isArray(images) ? images : [images];
  galleryIndex = 0;
  lightboxImg.dataset.title = title || '';
  lastFocused = document.activeElement;
  renderSlide();
  lightbox.hidden = false;
  lightbox.classList.add('is-open');
  document.body.style.overflow = 'hidden';
  lightboxClose.focus();
}

function closeLightbox() {
  lightbox.classList.remove('is-open');
  lightbox.hidden = true;
  lightboxImg.src = '';
  document.body.style.overflow = '';
  if (lastFocused) lastFocused.focus();
}

function step(delta) {
  if (gallery.length < 2) return;
  galleryIndex = (galleryIndex + delta + gallery.length) % gallery.length;
  renderSlide();
}

document.querySelectorAll('[data-images]').forEach(trigger => {
  trigger.addEventListener('click', () => {
    const images = trigger.dataset.images.split(',').map(s => s.trim()).filter(Boolean);
    openLightbox(images, trigger.dataset.title);
  });
});

lightboxClose.addEventListener('click', closeLightbox);
lightboxPrev.addEventListener('click', () => step(-1));
lightboxNext.addEventListener('click', () => step(1));
lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });

document.addEventListener('keydown', (e) => {
  if (lightbox.hidden) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') step(-1);
  if (e.key === 'ArrowRight') step(1);
});

/* =========================================================
   Contact form (client-side confirmation)
   ========================================================= */
const form = document.getElementById('contactForm');
const formNote = document.getElementById('formSuccess');

form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }
  formNote.hidden = false;
  form.reset();
  setTimeout(() => { formNote.hidden = true; }, 5000);
});

/* =========================================================
   Footer year
   ========================================================= */
document.getElementById('year').textContent = new Date().getFullYear();
