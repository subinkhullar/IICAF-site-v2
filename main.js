/**
 * Immaculate Ideal Creative Arts Foundation (IICAF)
 * Master Front-End Controller (Vanilla ES6+, Zero Dependencies)
 * Supports all 15 pages: Navigation, Scroll Reveals, Counters, Parallax,
 * Combined Category Filtering & Live Search, Audio Coordination,
 * Accessible Modals, FAQ Accordions, Forms, and Toast Notifications.
 */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. UTILITY: TOAST NOTIFICATION
     ------------------------------------------------------------------------ */
  let toastTimer = null;

  function showToast(message) {
    if (!message) return;

    let toast = document.getElementById('iicaf-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'iicaf-toast';
      toast.className = 'toast-notification';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.hidden = false;

    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }

    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 4200);
  }

  /* ------------------------------------------------------------------------
     2. FOOTER YEAR
     ------------------------------------------------------------------------ */
  function initCurrentYear() {
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      const currentYear = new Date().getFullYear();
      yearEl.textContent = String(Math.max(2026, currentYear));
    }
  }

  /* ------------------------------------------------------------------------
     3. STICKY HEADER & MOBILE NAVIGATION
     ------------------------------------------------------------------------ */
  function initHeaderAndNav() {
    const header = document.getElementById('site-header');
    const navToggle = document.getElementById('nav-toggle');
    const primaryNav = document.getElementById('primary-navigation');

    if (header) {
      const updateHeaderScroll = () => {
        if (window.scrollY > 24) {
          header.classList.add('scrolled');
        } else {
          header.classList.remove('scrolled');
        }
      };
      updateHeaderScroll();
      window.addEventListener('scroll', updateHeaderScroll, { passive: true });
    }

    if (!navToggle || !primaryNav) return;

    const closeMenu = (restoreFocus = false) => {
      primaryNav.classList.remove('is-open');
      navToggle.setAttribute('aria-expanded', 'false');
      if (restoreFocus) {
        navToggle.focus();
      }
    };

    const toggleMenu = () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isOpen));
      primaryNav.classList.toggle('is-open', !isOpen);
    };

    navToggle.addEventListener('click', toggleMenu);

    primaryNav.querySelectorAll('.nav-link').forEach((link) => {
      link.addEventListener('click', () => {
        if (window.innerWidth <= 991) {
          closeMenu(false);
        }
      });
    });

    document.addEventListener('click', (event) => {
      if (
        primaryNav.classList.contains('is-open') &&
        !primaryNav.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        closeMenu(false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && primaryNav.classList.contains('is-open')) {
        closeMenu(true);
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 991 && primaryNav.classList.contains('is-open')) {
        closeMenu(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. SCROLL REVEAL ANIMATIONS
     ------------------------------------------------------------------------ */
  function initScrollReveals() {
    const revealEls = document.querySelectorAll('.reveal-on-scroll');
    if (!revealEls.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const delay = parseInt(el.dataset.delay || '0', 10);
          if (delay > 0) {
            el.style.transitionDelay = `${delay}ms`;
          }
          el.classList.add('is-visible');
          obs.unobserve(el);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     5. ANIMATED METRIC COUNTERS
     ------------------------------------------------------------------------ */
  function initCounters() {
    const counters = document.querySelectorAll('[data-counter]');
    if (!counters.length) return;

    const animateCounter = (el) => {
      const target = parseInt(el.dataset.counter || '0', 10);
      if (Number.isNaN(target)) return;

      if (prefersReducedMotion) {
        el.textContent = String(target);
        return;
      }

      const duration = 1200;
      const startTime = performance.now();
      const startVal = 0;

      const step = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(startVal + (target - startVal) * eased);
        el.textContent = String(current);

        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          el.textContent = String(target);
        }
      };

      window.requestAnimationFrame(step);
    };

    if (!('IntersectionObserver' in window) || prefersReducedMotion) {
      counters.forEach((el) => {
        el.textContent = el.dataset.counter || el.textContent;
      });
      return;
    }

    const counterObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.45 }
    );

    counters.forEach((el) => counterObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     6. SUBTLE HERO PARALLAX
     ------------------------------------------------------------------------ */
  function initParallax() {
    if (prefersReducedMotion) return;

    const parallaxSections = document.querySelectorAll('[data-parallax]');
    if (!parallaxSections.length) return;

    let ticking = false;

    const updateParallax = () => {
      ticking = false;
      if (window.innerWidth < 992) return;

      const scrollY = window.scrollY;
      parallaxSections.forEach((section) => {
        const rect = section.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) return;
        const backdrop = section.querySelector('.hero-backdrop');
        if (backdrop) {
          const offset = Math.min(Math.max(scrollY * 0.14, -40), 60);
          backdrop.style.transform = `translate3d(0, ${offset}px, 0)`;
        }
      });
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          window.requestAnimationFrame(updateParallax);
          ticking = true;
        }
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     7. COMBINED CATEGORY FILTERING & LIVE SEARCH
     ------------------------------------------------------------------------ */
  const FILTER_GROUP_TO_GRID = {
    projects: '#projects-grid',
    music: '#music-tracks-grid',
    films: '#films-grid',
    episodes: '#episodes-grid',
    podcasts: '#podcast-episodes-list',
    books: '#books-grid',
    articles: '#articles-grid',
    events: '#events-grid',
    gallery: '#gallery-grid',
  };

  function initFilteringAndSearch() {
    const gridState = new Map();

    const getOrCreateEmptyNotice = (gridEl) => {
      let notice = gridEl.parentElement.querySelector(`.filter-empty-state[data-for="${gridEl.id}"]`);
      if (!notice) {
        notice = document.createElement('p');
        notice.className = 'filter-empty-state';
        notice.dataset.for = gridEl.id;
        notice.setAttribute('role', 'status');
        notice.setAttribute('aria-live', 'polite');
        notice.textContent = 'No matching items found. Try another category or clear your search keyword.';
        notice.hidden = true;
        gridEl.insertAdjacentElement('afterend', notice);
      }
      return notice;
    };

    const applyGridFilters = (gridEl) => {
      if (!gridEl) return;
      const state = gridState.get(gridEl) || { category: 'all', query: '' };
      const items = Array.from(gridEl.children).filter((child) =>
        child.hasAttribute('data-category') || child.hasAttribute('data-search')
      );

      let visibleCount = 0;

      items.forEach((item) => {
        const itemCategory = (item.dataset.category || '').toLowerCase();
        const matchesCategory = state.category === 'all' || itemCategory === state.category;

        const searchableText = `${item.dataset.search || ''} ${item.textContent || ''}`.toLowerCase();
        const matchesQuery = !state.query || searchableText.includes(state.query);

        const isMatch = matchesCategory && matchesQuery;
        item.classList.toggle('is-hidden', !isMatch);
        if (isMatch) {
          item.classList.add('is-visible');
          visibleCount += 1;
        }
      });

      const emptyNotice = getOrCreateEmptyNotice(gridEl);
      emptyNotice.hidden = visibleCount > 0;
    };

    // Filter button groups
    document.querySelectorAll('[data-filter-group]').forEach((groupEl) => {
      const groupName = groupEl.dataset.filterGroup;
      const gridSelector = FILTER_GROUP_TO_GRID[groupName];
      const gridEl = gridSelector ? document.querySelector(gridSelector) : null;
      if (!gridEl) return;

      if (!gridState.has(gridEl)) {
        gridState.set(gridEl, { category: 'all', query: '' });
      }

      const buttons = groupEl.querySelectorAll('.filter-btn[data-filter]');
      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const selectedFilter = (btn.dataset.filter || 'all').toLowerCase();
          buttons.forEach((other) => {
            const active = other === btn;
            other.classList.toggle('active', active);
            other.setAttribute('aria-selected', String(active));
          });

          const state = gridState.get(gridEl);
          state.category = selectedFilter;
          applyGridFilters(gridEl);
        });
      });
    });

    // Sidebar / external trigger links (e.g., Blogs sidebar)
    document.querySelectorAll('[data-trigger-filter]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const filterVal = (trigger.dataset.triggerFilter || 'all').toLowerCase();
        const targetBtn = document.querySelector(`.filter-btn[data-filter="${filterVal}"]`);
        if (targetBtn) {
          targetBtn.click();
        }
      });
    });

    // Live search inputs
    document.querySelectorAll('input[data-search-target]').forEach((input) => {
      const targetSelector = input.dataset.searchTarget;
      const gridEl = targetSelector ? document.querySelector(targetSelector) : null;
      if (!gridEl) return;

      if (!gridState.has(gridEl)) {
        gridState.set(gridEl, { category: 'all', query: '' });
      }

      const handleSearch = () => {
        const state = gridState.get(gridEl);
        state.query = input.value.trim().toLowerCase();
        applyGridFilters(gridEl);
      };

      input.addEventListener('input', handleSearch);
      input.addEventListener('search', handleSearch);
    });
  }

  /* ------------------------------------------------------------------------
     8. FAQ ACCORDION (Sahaja Yoga Page)
     ------------------------------------------------------------------------ */
  function initAccordions() {
    document.querySelectorAll('[data-accordion]').forEach((accordion) => {
      const triggers = accordion.querySelectorAll('.faq-trigger');

      triggers.forEach((trigger) => {
        trigger.addEventListener('click', () => {
          const panelId = trigger.getAttribute('aria-controls');
          const panel = panelId ? document.getElementById(panelId) : null;
          if (!panel) return;

          const isExpanded = trigger.getAttribute('aria-expanded') === 'true';

          // Collapse siblings for clean reading
          triggers.forEach((otherTrigger) => {
            if (otherTrigger === trigger) return;
            const otherPanelId = otherTrigger.getAttribute('aria-controls');
            const otherPanel = otherPanelId ? document.getElementById(otherPanelId) : null;
            otherTrigger.setAttribute('aria-expanded', 'false');
            if (otherPanel) otherPanel.hidden = true;
          });

          trigger.setAttribute('aria-expanded', String(!isExpanded));
          panel.hidden = isExpanded;
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     9. ACCESSIBLE MODALS (Details / Reader & Video Player)
     ------------------------------------------------------------------------ */
  function initModals() {
    let activeModal = null;
    let lastFocusedElement = null;

    const openModal = (modal, opener) => {
      if (!modal) return;
      lastFocusedElement = opener || document.activeElement;
      activeModal = modal;
      modal.hidden = false;
      document.body.style.overflow = 'hidden';

      const closeBtn = modal.querySelector('.modal-close, button, [href]');
      if (closeBtn) {
        closeBtn.focus();
      }
    };

    const closeModal = () => {
      if (!activeModal) return;

      // Reset embedded iframe playback on close
      const iframe = activeModal.querySelector('iframe');
      if (iframe && iframe.src) {
        const currentSrc = iframe.src;
        iframe.src = currentSrc;
      }

      // Pause HTML5 video if present
      const video = activeModal.querySelector('video');
      if (video && !video.paused) {
        video.pause();
      }

      activeModal.hidden = true;
      document.body.style.overflow = '';

      if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
        lastFocusedElement.focus();
      }

      activeModal = null;
      lastFocusedElement = null;
    };

    // Text / Story / Book / Film Details Modal (#sample-modal)
    const detailModal = document.getElementById('sample-modal');
    if (detailModal) {
      const titleEl = document.getElementById('modal-title');
      const statusEl = document.getElementById('modal-status');
      const bodyEl = document.getElementById('modal-body');

      document.querySelectorAll('.sample-modal-trigger').forEach((trigger) => {
        trigger.addEventListener('click', () => {
          if (titleEl) titleEl.textContent = trigger.dataset.modalTitle || 'IICAF Details';
          if (statusEl) statusEl.textContent = trigger.dataset.modalStatus || 'Foundation Info';
          if (bodyEl) bodyEl.textContent = trigger.dataset.modalBody || '';
          openModal(detailModal, trigger);
        });
      });

      ['modal-close', 'modal-dismiss'].forEach((id) => {
        const btn = document.getElementById(id);
        if (btn) btn.addEventListener('click', closeModal);
      });

      detailModal.addEventListener('click', (event) => {
        if (event.target === detailModal) closeModal();
      });
    }

    // Video Player Modal (#video-modal)
    const videoModal = document.getElementById('video-modal');
    if (videoModal) {
      const videoTitleEl = document.getElementById('video-modal-title');
      const videoMetaEl = document.getElementById('video-modal-meta');

      document.querySelectorAll('.sample-video-trigger').forEach((trigger) => {
        trigger.addEventListener('click', () => {
          if (videoTitleEl) videoTitleEl.textContent = trigger.dataset.videoTitle || 'IICAF Video';
          if (videoMetaEl) videoMetaEl.textContent = trigger.dataset.videoMeta || 'Conscious Cinema';
          openModal(videoModal, trigger);
        });
      });

      ['video-modal-close', 'video-modal-dismiss'].forEach((id) => {
        const btn = document.getElementById(id);
        if (btn) btn.addEventListener('click', closeModal);
      });

      videoModal.addEventListener('click', (event) => {
        if (event.target === videoModal) closeModal();
      });
    }

    // Keyboard Escape & Focus Trap
    document.addEventListener('keydown', (event) => {
      if (!activeModal) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
        return;
      }

      if (event.key === 'Tab') {
        const focusable = activeModal.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     10. AUDIO PLAYER COORDINATION & ACTION BUTTONS
     ------------------------------------------------------------------------ */
  function initAudioAndActions() {
    const audioPlayers = document.querySelectorAll('audio');
    if (audioPlayers.length > 1) {
      audioPlayers.forEach((player) => {
        player.addEventListener('play', () => {
          audioPlayers.forEach((other) => {
            if (other !== player && !other.paused) {
              other.pause();
            }
          });
        });
      });
    }

    document.querySelectorAll('.sample-action-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const msg = btn.dataset.sampleMsg || 'Action noted.';
        showToast(msg);
      });
    });
  }

  /* ------------------------------------------------------------------------
     11. FORM VALIDATION & INTERACTIVE SUBMISSION FEEDBACK
     ------------------------------------------------------------------------ */
  function initForms() {
    const forms = document.querySelectorAll('form[data-demo-form]');
    if (!forms.length) return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const panRegex = /^[A-Za-z]{5}[0-9]{4}[A-Za-z]{1}$/;

    forms.forEach((form) => {
      const feedbackEl = form.querySelector('.form-feedback');

      form.addEventListener('submit', (event) => {
        event.preventDefault();

        const requiredFields = Array.from(form.querySelectorAll('[required]'));
        let firstInvalid = null;
        let errorMsg = '';

        for (const field of requiredFields) {
          const val = field.value.trim();
          if (!val) {
            firstInvalid = field;
            errorMsg = 'Please complete all required fields marked with *.';
            break;
          }
          if (field.type === 'email' && !emailRegex.test(val)) {
            firstInvalid = field;
            errorMsg = 'Please enter a valid email address.';
            break;
          }
        }

        // Optional Indian PAN validation on Donation Receipt form
        if (!firstInvalid) {
          const panField = form.querySelector('#donor-pan');
          if (panField && panField.value.trim() !== '' && !panRegex.test(panField.value.trim())) {
            firstInvalid = panField;
            errorMsg = 'Please enter a valid 10-character PAN (e.g., ABCDE1234F) or leave it blank.';
          }
        }

        if (firstInvalid) {
          if (feedbackEl) {
            feedbackEl.textContent = errorMsg;
            feedbackEl.classList.remove('is-success');
            feedbackEl.classList.add('is-error');
          }
          firstInvalid.focus();
          return;
        }

        let successMsg =
          'Thank you! Your submission has been recorded. For immediate assistance, write to immaculateihf@gmail.com or call +91 98112 03017.';

        if (form.id === 'donation-receipt-form') {
          successMsg =
            'Thank you for your patronage! Your 80G receipt request has been logged. Kindly also confirm your UTR/Ref at immaculateihf@gmail.com if needed.';
        } else if (form.classList.contains('newsletter-form')) {
          successMsg = 'Welcome to IICAF Dispatches! You are subscribed to updates on films, bhajans, and outreach.';
        } else if (form.closest('.page-volunteer')) {
          successMsg =
            'Thank you for applying to Team Immaculate! Our creative coordination desk will review your profile and reach out shortly.';
        }

        if (feedbackEl) {
          feedbackEl.textContent = successMsg;
          feedbackEl.classList.remove('is-error');
          feedbackEl.classList.add('is-success');
        }

        showToast(successMsg);
        form.reset();
      });
    });
  }

  /* ------------------------------------------------------------------------
     12. BOOTSTRAP ON DOM READY
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    initCurrentYear();
    initHeaderAndNav();
    initScrollReveals();
    initCounters();
    initParallax();
    initFilteringAndSearch();
    initAccordions();
    initModals();
    initAudioAndActions();
    initForms();
  });
})();