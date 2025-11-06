// Always start at top on refresh/back
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.addEventListener('pageshow', function () { window.scrollTo(0, 0); });
window.addEventListener('load', function () { setTimeout(() => window.scrollTo(0, 0), 0); });

// REMOVE splash/fade: clean up any leftovers and do not intercept links
document.addEventListener('DOMContentLoaded', function () {
  document.body.classList.remove('page-fade', 'is-exiting');
  var splash = document.getElementById('nwrSplash');
  if (splash) splash.remove();
});

// NOTE: Delete the following blocks from this file if present:
// 1) The entire "Splash overlay helpers" IIFE
// 2) The "fade-out on internal link clicks (optional)" handler
// 3) The "Single navigation transition" IIFE

// ensure on load we end up at top (small timeout to override native jumps)
document.addEventListener('DOMContentLoaded', function () {
  setTimeout(function () { window.scrollTo(0, 0); }, 10);

  // Smooth scroll for in-page links (animated, accounts for sticky header)
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (ev) {
      var href = a.getAttribute('href');
      // allow links that are just "#" or empty to behave normally
      if (!href || href === '#') return;

      var target = document.querySelector(href);
      if (!target) return; // not an in-page anchor we can handle

      ev.preventDefault();

      // compute offset so the target is not hidden behind the sticky header
      var header = document.querySelector('.site-header');
      var headerHeight = header ? header.getBoundingClientRect().height : 0;
      var rect = target.getBoundingClientRect();
      var targetTop = window.pageYOffset + rect.top - headerHeight - 12; // small gap

      // perform smooth scroll
      window.scrollTo({ top: Math.max(0, targetTop), left: 0, behavior: 'smooth' });

      // update the URL hash without jumping
      if (history.pushState) {
        history.pushState(null, '', href);
      } else {
        // fallback: set hash (may jump in some old browsers)
        location.hash = href;
      }
    }, { passive: false });
  });

  // Mobile nav toggle
  var navToggle = document.getElementById('navToggle');
  var navLinks = document.getElementById('navLinks');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      var open = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
  }

  // Footer year
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Reviews carousel controls (animated scroll + optional autoplay)
  var track = document.getElementById('reviewsTrack');
  var prevBtn = document.getElementById('reviewsPrev');
  var nextBtn = document.getElementById('reviewsNext');

  if (track) {
    // compute a sensible step (one card + gap)
    function getStep() {
      var card = track.querySelector('.review-card');
      if (!card) return Math.round(track.clientWidth * 0.9);
      var gap = parseFloat(getComputedStyle(track).gap) || 12;
      return Math.round(card.getBoundingClientRect().width + gap);
    }

    function scrollReviews(dir) {
      var step = getStep();
      var max = track.scrollWidth - track.clientWidth;
      var target = Math.max(0, Math.min(max, track.scrollLeft + dir * step));
      // smooth animated scroll
      track.scrollTo({ left: target, behavior: 'smooth' });
    }

    if (prevBtn) prevBtn.addEventListener('click', function (e) { e.preventDefault(); scrollReviews(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function (e) { e.preventDefault(); scrollReviews(1); });

    // keyboard support
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') scrollReviews(-1);
      if (e.key === 'ArrowRight') scrollReviews(1);
    });

    // optional autoplay with pause on hover/focus
    var autoplayId = null;
    function startAuto() {
      if (autoplayId) return;
      autoplayId = setInterval(function () {
        // advance; if at end jump to start
        if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 6) {
          track.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          scrollReviews(1);
        }
      }, 6000);
    }
    function stopAuto() { if (autoplayId) { clearInterval(autoplayId); autoplayId = null; } }

    track.addEventListener('mouseenter', stopAuto);
    track.addEventListener('mouseleave', startAuto);
    track.addEventListener('focusin', stopAuto);
    track.addEventListener('focusout', startAuto);

    // start autoplay if enough content
    if (track.scrollWidth > track.clientWidth + 8) startAuto();
  }

  // Login modal
  var openLogin = document.getElementById('openLogin');
  var loginModal = document.getElementById('loginModal');
  var closeLogin = document.getElementById('closeLogin');
  var loginBackdrop = document.getElementById('loginBackdrop');
  var loggedInBtn = document.getElementById('loggedInBtn');
  function openModal(){ if (loginModal) loginModal.classList.add('open'); }
  function closeModal(){ if (loginModal) loginModal.classList.remove('open'); }
  if (openLogin) openLogin.addEventListener('click', openModal);
  if (closeLogin) closeLogin.addEventListener('click', closeModal);
  if (loginBackdrop) loginBackdrop.addEventListener('click', closeModal);
  var loginForm = document.getElementById('loginForm');
  function updateAuthUI() {
    var isAuthed = (localStorage.getItem('nwr-auth') === 'true') || (sessionStorage.getItem('nwr-auth') === 'true');
    var loginEls = document.querySelectorAll('.btn-login');
    var signupEls = document.querySelectorAll('.btn-signup');
    var wrapEl = document.getElementById('loggedInWrap');
    var loggedBtn = document.getElementById('loggedInBtn');

    // hide login/signup when authed
    loginEls.forEach(e => e.style.display = isAuthed ? 'none' : '');
    signupEls.forEach(e => e.style.display = isAuthed ? 'none' : '');

    if (wrapEl && loggedBtn) {
      wrapEl.style.display = isAuthed ? '' : 'none';
      loggedBtn.style.display = isAuthed ? '' : 'none';
    }
  }

  function showThankYou(modalId, title, message) {
    var modal = document.getElementById(modalId);
    if (!modal) return;
    var content = modal.querySelector('.modal-content');
    if (!content) return;
    content.innerHTML = '<div class="thankyou"><h3>'+title+'</h3><p>'+message+'</p></div>';
    setTimeout(function(){
      localStorage.setItem('nwr-auth', 'true');
      window.location.href = window.location.pathname + window.location.search;
    }, 2000);
  }

  if (loginForm) loginForm.addEventListener('submit', function(e){
    e.preventDefault();
    showThankYou('loginModal', 'Welcome back!', 'You\'re being redirected...');
  });

  // Signup modal
  var openSignup = document.getElementById('openSignup');
  var signupModal = document.getElementById('signupModal');
  var closeSignup = document.getElementById('closeSignup');
  var signupBackdrop = document.getElementById('signupBackdrop');
  function openSignupModal(){ if (signupModal) signupModal.classList.add('open'); }
  function closeSignupModal(){ if (signupModal) signupModal.classList.remove('open'); }
  if (openSignup) openSignup.addEventListener('click', openSignupModal);
  if (closeSignup) closeSignup.addEventListener('click', closeSignupModal);
  if (signupBackdrop) signupBackdrop.addEventListener('click', closeSignupModal);
  var signupForm = document.getElementById('signupForm');
  if (signupForm) signupForm.addEventListener('submit', function(e){
    e.preventDefault();
    showThankYou('signupModal', 'Thanks for signing up!', 'Setting things up...');
  });

  // Cross-links between modals
  var toSignup = document.getElementById('toSignup');
  var toLogin = document.getElementById('toLogin');
  if (toSignup) toSignup.addEventListener('click', function(e){ e.preventDefault(); closeModal(); openSignupModal(); });
  if (toLogin) toLogin.addEventListener('click', function(e){ e.preventDefault(); closeSignupModal(); openModal(); });

  // Theme toggle
  var themeToggle = document.getElementById('themeToggle');
  var storedTheme = localStorage.getItem('nwr-theme');
  function applyTheme(theme) {
    var root = document.documentElement;
    if (theme === 'light') {
      root.classList.add('theme-light');
      if (themeToggle) {
        themeToggle.textContent = '☀️ Light';
        themeToggle.setAttribute('aria-label', 'Switch to dark mode');
        themeToggle.title = 'Switch to dark mode';
      }
    } else {
      root.classList.remove('theme-light');
      if (themeToggle) {
        themeToggle.textContent = '🌙 Dark';
        themeToggle.setAttribute('aria-label', 'Switch to light mode');
        themeToggle.title = 'Switch to light mode';
      }
    }
  }
  applyTheme(storedTheme || 'dark');
  updateAuthUI();
  if (themeToggle) {
    themeToggle.addEventListener('click', function(){
      // tap animation
      themeToggle.classList.remove('press-anim');
      // force reflow
      void themeToggle.offsetWidth;
      themeToggle.classList.add('press-anim');

      var isLight = document.documentElement.classList.toggle('theme-light');
      var mode = isLight ? 'light' : 'dark';
      localStorage.setItem('nwr-theme', mode);
      if (isLight) {
        themeToggle.textContent = '☀️ Light';
        themeToggle.setAttribute('aria-label', 'Switch to dark mode');
        themeToggle.title = 'Switch to dark mode';
      } else {
        themeToggle.textContent = '🌙 Dark';
        themeToggle.setAttribute('aria-label', 'Switch to light mode');
        themeToggle.title = 'Switch to light mode';
      }
    });
  }

  // Logged-in dropdown behaviour
  (function() {
    const wrap = document.getElementById('loggedInWrap');
    const btn = document.getElementById('loggedInBtn');
    const menu = document.getElementById('loggedInMenu');

    if (!wrap || !btn || !menu) return;

    // show the logged-in UI for demo if needed (remove if server-driven)
    wrap.style.display = ''; // make visible (updateAuthUI will override based on auth)

    btn.addEventListener('click', (e) => {
        const isOpen = menu.classList.toggle('open');
        btn.setAttribute('aria-expanded', String(isOpen));
        menu.setAttribute('aria-hidden', String(!isOpen));

        // small pop animation
        btn.classList.add('clicked');
        setTimeout(() => btn.classList.remove('clicked'), 220);
    });

    // menu navigation for non-logout items
    const navItems = menu.querySelectorAll('.menu-item:not(.logout)');
    navItems.forEach(item => {
      item.addEventListener('click', () => {
        const target = item.dataset.page;
        if (target) {
          window.location.href = target;
        } else {
          // fallback: close menu
          menu.classList.remove('open');
          btn.setAttribute('aria-expanded', 'false');
          menu.setAttribute('aria-hidden', 'true');
        }
      });
    });

    // close when clicking outside
    document.addEventListener('click', (e) => {
        if (!wrap.contains(e.target) && menu.classList.contains('open')) {
            menu.classList.remove('open');
            btn.setAttribute('aria-expanded', 'false');
            menu.setAttribute('aria-hidden', 'true');
        }
    });

    // keyboard: Esc to close, arrow keys basic nav
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && menu.classList.contains('open')) {
            menu.classList.remove('open');
            btn.setAttribute('aria-expanded', 'false');
            menu.setAttribute('aria-hidden', 'true');
            btn.focus();
        }
    });

    // logout handler: clear auth (both storages), update UI and redirect after fake load
    const logoutBtn = menu.querySelector('.menu-item.logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            // show a short fake-loading state in the menu
            menu.classList.add('loading');
            const itemsList = menu.querySelector('ul');
            if (itemsList) itemsList.style.display = 'none';

            const loader = document.createElement('div');
            loader.className = 'menu-loader';
            loader.setAttribute('aria-hidden', 'true');
            loader.innerHTML = '<span class="loader-dot" aria-hidden="true"></span> Logging out...';
            menu.appendChild(loader);

            // keep the tiny loading for 500ms, then perform logout and redirect
            setTimeout(() => {
                // remove auth flags from both storages
                localStorage.removeItem('nwr-auth');
                sessionStorage.removeItem('nwr-auth');
                updateAuthUI();

                // cleanup loader and close menu
                if (loader && loader.parentNode) loader.parentNode.removeChild(loader);
                if (itemsList) itemsList.style.display = '';
                menu.classList.remove('open', 'loading');
                btn.setAttribute('aria-expanded', 'false');
                menu.setAttribute('aria-hidden', 'true');

                // redirect after the fake load
                window.location.href = 'index.html';
            }, 500);
        });
    }
  })();

  // If user clicks a link that navigates to another page with a hash
  // store the hash so the destination page can perform a smooth scroll
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href');
    if (!href || href.indexOf('mailto:') === 0 || href.indexOf('tel:') === 0) return;
    try {
      var url = new URL(href, location.href);
      if (url.origin !== location.origin) return; // external – ignore
      if (!url.hash) return; // no hash – ignore
      // only set flag when navigating to a different page (cross-page hash)
      var samePath = url.pathname.replace(/\/$/, '') === location.pathname.replace(/\/$/, '');
      if (!samePath) {
        sessionStorage.setItem('nwr-scroll-to', url.hash);
      }
    } catch (e) {
      // ignore bad URLs
    }
  }, { capture: true });

  // gently slow the background montage and ensure autoplay (muted)
  try {
    const bg = document.getElementById('bgMontage');
    if (bg) {
      bg.playbackRate = 0.95;
      const p = bg.play();
      if (p && p.catch) p.catch(()=>{});
    }
  } catch (e) { console.warn('bg video control error', e); }

  // optional small parallax: adjust scale slightly on scroll for depth
  var bubble = document.querySelector('.bg-video-bubble');
  if (bubble && window.innerWidth >= 900) {
    bubble.setAttribute('data-parallax','true');
    window.addEventListener('scroll', function () {
      var pct = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight)));
      var scale = 1.04 + pct * 0.02;
      var v = bubble.querySelector('.bg-video');
      if (v) v.style.transform = 'scale(' + scale + ') translateY(' + (pct * -6) + 'px)';
    }, { passive: true });
  }

  // Scroll reveal observer
  document.addEventListener('DOMContentLoaded', function () {
    const els = document.querySelectorAll('[data-reveal]');
    if (!els.length) return;

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const el = entry.target;
        if (entry.isIntersecting) {
          el.classList.remove('reveal');
          io.unobserve(el);
        }
      });
    }, { threshold: 0.2 });

    els.forEach((el) => {
      io.observe(el);
    });
  });
});

//# sourceMappingURL=main.js.map


