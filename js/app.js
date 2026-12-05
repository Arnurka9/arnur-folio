import { I18nManager } from "./i18n.js";
import { ContactFormValidator } from "./form.js";

const DESKTOP_BREAKPOINT = 900;
const SCROLL_ACTIVE_OFFSET = 140;
const SCROLL_BOTTOM_THRESHOLD = 24;
const REVEAL_VIEWPORT_RATIO = 0.92;

/**
 * Manages mobile navigation drawer state, Escape dismissal,
 * outside-click closing, and active section highlighting.
 */
export class NavigationManager {
  /**
   * @param {HTMLElement|null} menuToggleBtn
   * @param {HTMLElement|null} navList
   * @param {I18nManager} i18n
   */
  constructor(menuToggleBtn, navList, i18n) {
    this.menuToggleBtn = menuToggleBtn;
    this.navList = navList;
    this.headerEl = this.navList
      ? this.navList.closest(".site-header")
      : document.querySelector(".site-header");
    this.i18n = i18n;
    this.isOpen = false;
    this.navLinks = this.navList
      ? Array.from(this.navList.querySelectorAll('.nav-link[href^="#"]'))
      : [];
    this.trackedSections = [];
  }

  init() {
    if (this.menuToggleBtn && this.navList) {
      this.menuToggleBtn.addEventListener("click", () => {
        this.toggleMobileMenu();
      });
    }

    for (const link of this.navLinks) {
      link.addEventListener("click", () => {
        if (this.isOpen) {
          this.closeMenu();
        }
      });

      const targetId = link.getAttribute("href")?.slice(1);
      if (targetId) {
        const sectionEl = document.getElementById(targetId);
        if (sectionEl) {
          this.trackedSections.push({ id: targetId, el: sectionEl, link });
        }
      }
    }

    document.addEventListener("click", (event) => {
      if (!this.isOpen || !this.headerEl) {
        return;
      }
      if (event.target instanceof Node && !this.headerEl.contains(event.target)) {
        this.closeMenu();
      }
    });

    this.highlightActiveSection();
  }

  toggleMobileMenu() {
    if (this.isOpen) {
      this.closeMenu();
      return;
    }

    if (!this.navList || !this.menuToggleBtn) {
      return;
    }

    this.isOpen = true;
    this.navList.classList.add("is-open");
    this.menuToggleBtn.setAttribute("aria-expanded", "true");
    this.syncToggleAriaLabel("nav.menuToggleClose", "Close navigation menu");
  }

  /**
   * @param {{ restoreFocus?: boolean }} [options]
   */
  closeMenu(options = {}) {
    const { restoreFocus = false } = options;
    if (!this.navList || !this.menuToggleBtn) {
      this.isOpen = false;
      return;
    }

    const wasOpen = this.isOpen;
    this.isOpen = false;
    this.navList.classList.remove("is-open");
    this.menuToggleBtn.setAttribute("aria-expanded", "false");
    this.syncToggleAriaLabel("nav.menuToggleOpen", "Open navigation menu");

    if (wasOpen && restoreFocus) {
      this.menuToggleBtn.focus();
    }
  }

  /**
   * @param {string} key
   * @param {string} fallbackText
   */
  syncToggleAriaLabel(key, fallbackText) {
    if (!this.menuToggleBtn) {
      return;
    }
    this.menuToggleBtn.setAttribute("data-i18n-aria", key);
    const localized = this.i18n ? this.i18n.t(key) : "";
    this.menuToggleBtn.setAttribute("aria-label", localized || fallbackText);
  }

  highlightActiveSection() {
    if (this.trackedSections.length === 0) {
      return;
    }

    const updateActiveFromScroll = () => {
      const scrollMarker = window.scrollY + SCROLL_ACTIVE_OFFSET;
      let activeId = "";

      for (const entry of this.trackedSections) {
        const top = entry.el.getBoundingClientRect().top + window.scrollY;
        if (top <= scrollMarker) {
          activeId = entry.id;
        }
      }

      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - SCROLL_BOTTOM_THRESHOLD) {
        activeId = this.trackedSections[this.trackedSections.length - 1].id;
      }

      for (const entry of this.trackedSections) {
        const isCurrent = entry.id === activeId;
        entry.link.classList.toggle("is-active", isCurrent);
        if (isCurrent) {
          entry.link.setAttribute("aria-current", "location");
        } else {
          entry.link.removeAttribute("aria-current");
        }
      }
    };

    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (ticking) {
          return;
        }
        ticking = true;
        window.requestAnimationFrame(() => {
          updateActiveFromScroll();
          ticking = false;
        });
      },
      { passive: true }
    );

    updateActiveFromScroll();
  }

  /**
   * @param {KeyboardEvent} event
   */
  handleKeyboardEscape(event) {
    if (event.key === "Escape" && this.isOpen) {
      this.closeMenu({ restoreFocus: true });
    }
  }
}

/**
 * Application bootstrap coordinating i18n, navigation, form validation,
 * global keyboard/resize handlers, and reduced-motion-safe scroll reveal.
 */
export class AppController {
  constructor() {
    this.i18n = new I18nManager();
    this.nav = new NavigationManager(
      document.getElementById("menu-toggle"),
      document.getElementById("primary-nav"),
      this.i18n
    );
    this.formValidator = new ContactFormValidator(
      document.getElementById("contact-form"),
      this.i18n
    );
    this.revealObserver = null;
  }

  async init() {
    this.nav.init();
    this.formValidator.bindSubmit();
    this.bindGlobalEvents();
    this.initScrollAnimations();

    this.i18n.onChange(() => {
      this.formValidator.refreshLocalization();
    });

    await this.i18n.init();
  }

  bindGlobalEvents() {
    document.addEventListener("keydown", (event) => {
      this.nav.handleKeyboardEscape(event);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth >= DESKTOP_BREAKPOINT && this.nav.isOpen) {
        this.nav.closeMenu();
      }
    });

    window.addEventListener("hashchange", () => {
      this.revealHashTarget();
    });
  }

  initScrollAnimations() {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion || typeof IntersectionObserver !== "function") {
      return;
    }

    const targets = Array.from(
      document.querySelectorAll("main .section:not(#home):not(.split-band), main .split-panel")
    );
    if (targets.length === 0) {
      return;
    }

    const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
    this.revealObserver = new IntersectionObserver(
      (entries, obs) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.01, rootMargin: "0px" }
    );

    for (const el of targets) {
      const rect = el.getBoundingClientRect();
      if (rect.top < viewportHeight * REVEAL_VIEWPORT_RATIO) {
        continue;
      }
      el.classList.add("reveal-pending");
      this.revealObserver.observe(el);
    }

    this.revealHashTarget();
  }

  revealHashTarget() {
    const rawHash = window.location.hash;
    if (!rawHash || rawHash.length < 2) {
      return;
    }

    let targetId = "";
    try {
      targetId = decodeURIComponent(rawHash.slice(1));
    } catch {
      return;
    }

    const target = document.getElementById(targetId);
    if (!target) {
      return;
    }

    const toReveal = new Set();
    if (target.classList.contains("reveal-pending")) {
      toReveal.add(target);
    }
    const ancestor = target.closest(".reveal-pending");
    if (ancestor) {
      toReveal.add(ancestor);
    }
    for (const child of target.querySelectorAll(".reveal-pending")) {
      toReveal.add(child);
    }

    for (const el of toReveal) {
      el.classList.add("is-visible");
      this.revealObserver?.unobserve(el);
    }
  }
}

function bootstrap() {
  const app = new AppController();
  app.init();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrap, { once: true });
} else {
  bootstrap();
}
