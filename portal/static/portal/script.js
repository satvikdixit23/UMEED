function qs(sel, ctx) { return (ctx || document).querySelector(sel); }
function qsa(sel, ctx) { return Array.from((ctx || document).querySelectorAll(sel)); }

// Navbar scroll shadow
const navbar = qs('.nav');
let ticking = false;
window.addEventListener('scroll', function () {
  if (!ticking) {
    requestAnimationFrame(function () {
      if (window.scrollY > 12) {
        navbar.classList.add('nav--scrolled');
      } else {
        navbar.classList.remove('nav--scrolled');
      }
      // To-top button
      var btn = qs('#toTopBtn');
      if (btn) {
        if (window.scrollY > 700) {
          btn.classList.add('to-top--on');
        } else {
          btn.classList.remove('to-top--on');
        }
      }
      ticking = false;
    });
    ticking = true;
  }
});

// To-top click
var toTopBtn = qs('#toTopBtn');
if (toTopBtn) {
  toTopBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// Mobile drawer
var burgerBtn = qs('#burgerBtn');
var drawer = qs('#drawer');
var scrim = qs('#scrim');

function toggleDrawer(open) {
  if (open === undefined) {
    open = !drawer.classList.contains('nav__drawer--open');
  }
  if (open) {
    drawer.classList.add('nav__drawer--open');
    scrim.classList.add('nav__scrim--on');
    burgerBtn.setAttribute('aria-expanded', 'true');
    burgerBtn.setAttribute('aria-label', 'Close menu');
    burgerBtn.innerHTML =
      '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>';
    document.body.style.overflow = 'hidden';
  } else {
    drawer.classList.remove('nav__drawer--open');
    scrim.classList.remove('nav__scrim--on');
    burgerBtn.setAttribute('aria-expanded', 'false');
    burgerBtn.setAttribute('aria-label', 'Open menu');
    burgerBtn.innerHTML =
      '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>';
    document.body.style.overflow = '';
  }
}

if (burgerBtn) {
  burgerBtn.addEventListener('click', function () { toggleDrawer(); });
}
if (scrim) {
  scrim.addEventListener('click', function () { toggleDrawer(false); });
}

// Drawer links close drawer
qsa('#drawer a').forEach(function (a) {
  a.addEventListener('click', function () { toggleDrawer(false); });
});

// reveal-on-scroll
var revealObserver = null;
if (typeof IntersectionObserver !== 'undefined') {
  revealObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.18, rootMargin: '0px 0px -8% 0px' }
  );
}

qsa('.reveal').forEach(function (el) {
  if (revealObserver) {
    revealObserver.observe(el);
  } else {
    el.classList.add('in');
  }
});

// Footer year
var yr = qs('#footerYear');
if (yr) {
  yr.textContent = new Date().getFullYear();
}
