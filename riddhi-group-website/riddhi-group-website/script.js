// Cinematic black & gold opening intro
const brandIntro = document.getElementById('brand-intro');
const introSkip = document.getElementById('intro-skip');
if (brandIntro) {
  let introClosed = false;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const openSite = () => {
    if (introClosed) return;
    introClosed = true;
    brandIntro.classList.add('is-opening');
    document.body.classList.remove('intro-active');
    setTimeout(() => {
      brandIntro.classList.add('is-done');
    }, reducedMotion ? 120 : 1050);
  };

  const introTimer = setTimeout(openSite, reducedMotion ? 900 : 3300);

  if (introSkip) {
    introSkip.addEventListener('click', () => {
      clearTimeout(introTimer);
      openSite();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!introClosed && (e.key === 'Escape' || e.key === 'Enter')) {
      clearTimeout(introTimer);
      openSite();
    }
  });
}

const header = document.getElementById('site-header');
const menuButton = document.querySelector('.menu-toggle');
const nav = document.getElementById('primary-nav');
const toast = document.getElementById('toast');

// Sticky header scroll state
const updateHeader = () => {
  if (!header) return;
  header.classList.toggle('is-scrolled', window.scrollY > 40);
};
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

// Mobile navigation
const closeNav = () => {
  if (!nav || !menuButton) return;
  nav.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
};

if (menuButton && nav) {
  menuButton.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeNav);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeNav();
  });

  document.addEventListener('click', (e) => {
    if (nav.classList.contains('open') && !nav.contains(e.target) && !menuButton.contains(e.target)) {
      closeNav();
    }
  });
}

// Active nav link on scroll
const sections = document.querySelectorAll('main section[id]');
const navLinks = document.querySelectorAll('.nav a[href^="#"]');
if (sections.length && navLinks.length) {
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      });
    },
    { rootMargin: '-40% 0px -50% 0px' }
  );
  sections.forEach((section) => navObserver.observe(section));
}

// Pre-select service (and optional material) from cards
document.querySelectorAll('[data-enquiry]').forEach((link) => {
  link.addEventListener('click', () => {
    const select = document.querySelector('select[name="service"]');
    if (select) {
      const label = link.dataset.enquiry;
      if (label === 'Building materials') select.value = 'Building materials';
      else if (label === 'House construction') select.value = 'House construction with materials';
      else select.value = 'Real estate brokerage';
    }
    const material = link.dataset.material;
    const messageBox = document.querySelector('textarea[name="message"]');
    if (material && messageBox) {
      messageBox.value = `I would like a quote/details for: ${material}`;
      messageBox.focus({ preventScroll: true });
    }
  });
});

// Toast helper
let toastTimer;
const showToast = (msg) => {
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2600);
};

// One-click copy buttons
document.querySelectorAll('[data-copy]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const text = btn.getAttribute('data-copy');
    try {
      await navigator.clipboard.writeText(text);
      showToast(`Copied: ${text}`);
    } catch {
      showToast(text);
    }
  });
});

// WhatsApp enquiry form
const form = document.getElementById('enquiry-form');
if (form) {
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const recipient = data.get('recipient') || '919826436705';
    const message = [
      'Hello Riddhi Group,',
      'I would like to make an enquiry.',
      '',
      `Name: ${data.get('name')}`,
      `Phone: ${data.get('phone')}`,
      `Service: ${data.get('service')}`,
      `Details: ${data.get('message') || 'Not provided'}`,
    ].join('\n');

    window.open(
      `https://wa.me/${recipient}?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener'
    );
    showToast('Opening WhatsApp with your enquiry…');
  });
}

// Footer year
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Horizontal client reviews strip controls & progress
const reviewsTrack = document.getElementById('reviews-track');
const revPrev = document.getElementById('rev-prev');
const revNext = document.getElementById('rev-next');
const reviewsCounter = document.getElementById('reviews-counter');
const reviewsBar = document.getElementById('reviews-bar');

if (reviewsTrack) {
  const items = reviewsTrack.querySelectorAll('.review-item');
  const total = items.length;

  const getStep = () => {
    const first = items[0];
    if (!first) return 380;
    const style = window.getComputedStyle(first);
    return first.offsetWidth + parseFloat(style.marginRight || '0');
  };

  const updateProgress = () => {
    const maxScroll = Math.max(1, reviewsTrack.scrollWidth - reviewsTrack.clientWidth);
    const ratio = Math.min(1, Math.max(0, reviewsTrack.scrollLeft / maxScroll));
    const current = Math.min(total, Math.max(1, Math.round(ratio * (total - 1)) + 1));
    if (reviewsCounter) reviewsCounter.textContent = `${String(current).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    if (reviewsBar) reviewsBar.style.width = `${Math.max(8, ratio * 100)}%`;
  };

  updateProgress();
  reviewsTrack.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress, { passive: true });

  if (revPrev) revPrev.addEventListener('click', () => reviewsTrack.scrollBy({ left: -getStep(), behavior: 'smooth' }));
  if (revNext) revNext.addEventListener('click', () => reviewsTrack.scrollBy({ left: getStep(), behavior: 'smooth' }));

  // Drag-to-scroll on desktop
  let isDown = false;
  let startX = 0;
  let scrollStart = 0;
  reviewsTrack.addEventListener('mousedown', (e) => {
    isDown = true;
    startX = e.pageX - reviewsTrack.offsetLeft;
    scrollStart = reviewsTrack.scrollLeft;
  });
  window.addEventListener('mouseup', () => { isDown = false; });
  reviewsTrack.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - reviewsTrack.offsetLeft;
    reviewsTrack.scrollLeft = scrollStart - (x - startX) * 1.3;
  });
}

// Scroll reveal animation
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);
document.querySelectorAll('.reveal-on-scroll').forEach((el) => revealObserver.observe(el));
