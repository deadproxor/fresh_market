/**
 * FreshMarket — Lightweight i18n Localization Engine (i18n.js)
 * Supports RU, UA, EN, KM with Waterfall Language Detection,
 * Reactive DOM bindings, and Dropdown Controller
 */

(function () {
  'use strict';

  const SUPPORTED_LANGS = {
    ru: { code: 'ru', label: 'RU', name: 'Русский', flag: '🇷🇺' },
    en: { code: 'en', label: 'EN', name: 'English', flag: '🇬🇧' },
    fr: { code: 'fr', label: 'FR', name: 'Français', flag: '🇫🇷' },
    ua: { code: 'ua', label: 'UA', name: 'Українська', flag: '🇺🇦' },
    km: { code: 'km', label: 'KM', name: 'ភាសាខ្មែរ', flag: '🇰🇭' }
  };

  const DEFAULT_LANG = 'ru';
  const STORAGE_KEY = 'freshmarket_lang';
  const DICT_CACHE_PREFIX = 'freshmarket_i18n_v1_';

  const SCRIPT_ASSET_VERSION = (() => {
    try {
      const src = (typeof document !== 'undefined' && document.currentScript && document.currentScript.src) || '';
      const match = src.match(/[?&]v=([^&]+)/);
      return match ? match[1] : '1';
    } catch (_) {
      return '1';
    }
  })();

  class I18nEngine {
    constructor() {
      this.currentLang = DEFAULT_LANG;
      this.dictionaries = {};
      this.isReady = false;
      this.hasError = false;
      this.readyCallbacks = [];
      this._preloadPromise = null;
      this._initPromise = null;
      this.runtimeTokens = {
        fee: '10',
        cutoff: '23:00',
        reopen: '05:00',
        window: '9:00–12:00',
        min: '$10',
        min_raw: '10',
        z1: '$1',
        z2: '$2',
        z3: '$3.50',
        z1d: '$1.00',
        z2d: '$2.00',
        z3d: '$3.50',
        z1_raw: '1',
        z2_raw: '2',
        z3_raw: '3.50',
        khr_rate: '4000',
        ...(typeof window !== 'undefined' && window.__freshMarketRuntimeTokens ? window.__freshMarketRuntimeTokens : {})
      };
    }

    /**
     * Update live runtime interpolation tokens (fees, delivery zones, schedule)
     * and re-apply DOM bindings without emitting a manual language-switch toast.
     */
    setRuntimeTokens(tokens = {}, reRender = true) {
      if (!tokens || typeof tokens !== 'object') return;
      Object.keys(tokens).forEach((key) => {
        if (tokens[key] !== undefined && tokens[key] !== null) {
          this.runtimeTokens[key] = String(tokens[key]);
        }
      });
      if (reRender && this.isReady && typeof document !== 'undefined') {
        this.applyToDOM(document);
      }
    }

    /**
     * Multi-tier Waterfall Language Detection:
     * 1. URL search param ?lang=...
     * 2. localStorage saved preference
     * 3. Browser/OS language (navigator.languages / navigator.language)
     * 4. Default fallback: 'ru'
     */
    detectLanguage() {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const urlLang = urlParams.get('lang');
        if (urlLang && SUPPORTED_LANGS[urlLang.toLowerCase()]) {
          return urlLang.toLowerCase();
        }
      } catch (e) { }

      try {
        const savedLang = localStorage.getItem(STORAGE_KEY);
        if (savedLang && SUPPORTED_LANGS[savedLang.toLowerCase()]) {
          return savedLang.toLowerCase();
        }
      } catch (e) { }

      try {
        const browserLangs = navigator.languages || [navigator.language || navigator.userLanguage || ''];
        for (let l of browserLangs) {
          if (!l) continue;
          const code = l.toLowerCase().split('-')[0];
          if (code === 'uk' || code === 'ua') return 'ua';
          if (code === 'ru' || code === 'be') return 'ru';
          if (code === 'fr') return 'fr';
          if (code === 'km') return 'km';
          if (code === 'en') return 'en';
        }
      } catch (e) { }

      return DEFAULT_LANG;
    }

    /**
     * Resolve base path for /locales/ depending on current page location
     */
    getLocalesBasePath() {
      const path = window.location.pathname || '';
      if (/\/(admin|shop)(\/|$)/i.test(path)) {
        return '../locales/';
      }
      return './locales/';
    }

    readCachedDictionary(lang) {
      if (this.dictionaries[lang]) return this.dictionaries[lang];
      try {
        const key = `${DICT_CACHE_PREFIX}${SCRIPT_ASSET_VERSION}_${lang}`;
        const raw = localStorage.getItem(key);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) {
          this.dictionaries[lang] = parsed;
          return parsed;
        }
      } catch (_) { }
      return null;
    }

    writeCachedDictionary(lang, data) {
      if (!data || typeof data !== 'object' || Object.keys(data).length === 0) return;
      try {
        const targetKey = `${DICT_CACHE_PREFIX}${SCRIPT_ASSET_VERSION}_${lang}`;
        localStorage.setItem(targetKey, JSON.stringify(data));
        // Prune older cached versions for this language
        for (let i = localStorage.length - 1; i >= 0; i--) {
          const k = localStorage.key(i);
          if (k && k.startsWith(DICT_CACHE_PREFIX) && k.endsWith(`_${lang}`) && k !== targetKey) {
            localStorage.removeItem(k);
          }
        }
      } catch (_) { }
    }

    /**
     * Fetch and cache dictionary JSON for a language
     */
    async loadDictionary(lang) {
      const cached = this.readCachedDictionary(lang);
      if (cached) {
        return cached;
      }

      const basePath = this.getLocalesBasePath();
      const url = `${basePath}${lang}.json?v=${encodeURIComponent(SCRIPT_ASSET_VERSION)}`;

      try {
        const resp = await fetch(url, { cache: 'default' });
        if (!resp.ok) throw new Error(`HTTP ${resp.status} while fetching ${url}`);
        const data = await resp.json();
        this.dictionaries[lang] = data;
        this.writeCachedDictionary(lang, data);
        return data;
      } catch (err) {
        console.warn(`[i18n] Failed to load locale "${lang}" from ${url}:`, err);
        this.hasError = true;
        // Fallback to empty object so we don't crash
        this.dictionaries[lang] = {};
        return this.dictionaries[lang];
      }
    }

    /**
     * Eagerly detect language and load dictionaries in <head> before DOMContentLoaded
     */
    preload() {
      if (this._preloadPromise) return this._preloadPromise;

      this.currentLang = this.detectLanguage();
      if (typeof document !== 'undefined' && document.documentElement) {
        document.documentElement.setAttribute('lang', this.currentLang);
      }

      const ruCached = this.readCachedDictionary('ru');
      const targetCached = this.currentLang === 'ru' ? ruCached : this.readCachedDictionary(this.currentLang);

      if (ruCached && targetCached) {
        this.isReady = true;
        if (typeof document !== 'undefined' && document.documentElement) {
          document.documentElement.classList.remove('i18n-boot-pending');
        }
        this._preloadPromise = Promise.resolve(true);
        return this._preloadPromise;
      }

      if (typeof document !== 'undefined' && document.documentElement) {
        document.documentElement.classList.add('i18n-boot-pending');
      }

      const failSafeTimer = (typeof setTimeout === 'function')
        ? setTimeout(() => {
            if (typeof document !== 'undefined' && document.documentElement) {
              document.documentElement.classList.remove('i18n-boot-pending');
            }
          }, 2200)
        : null;

      this._preloadPromise = Promise.all([
        this.loadDictionary('ru'),
        this.currentLang !== 'ru' ? this.loadDictionary(this.currentLang) : Promise.resolve()
      ]).finally(() => {
        if (failSafeTimer) clearTimeout(failSafeTimer);
      });

      return this._preloadPromise;
    }

    /**
     * Initialize engine on page load (idempotent)
     */
    async init() {
      if (this._initPromise) return this._initPromise;

      this._initPromise = (async () => {
        await this.preload();

        if (typeof document !== 'undefined' && document.documentElement) {
          document.documentElement.setAttribute('lang', this.currentLang);
        }

        this.isReady = true;

        // Apply translations to DOM elements
        this.applyToDOM();

        if (typeof document !== 'undefined' && document.documentElement) {
          document.documentElement.classList.remove('i18n-boot-pending');
        }

        // Execute queued callbacks
        this.readyCallbacks.forEach(cb => {
          try { cb(this); } catch (e) { console.error(e); }
        });
        this.readyCallbacks = [];

        // Auto-mount any language dropdown placeholders on the page
        this.mountAllLanguageDropdowns();

        return this;
      })();

      return this._initPromise;
    }

    whenReady(timeoutMs = 2200) {
      if (this.isReady && typeof document !== 'undefined' && document.readyState !== 'loading') {
        return Promise.resolve(this);
      }
      const p = this._initPromise || this.init();
      if (!timeoutMs || timeoutMs <= 0) return p;
      return Promise.race([
        p,
        new Promise((resolve) => setTimeout(() => resolve(this), timeoutMs))
      ]);
    }

    onReady(callback) {
      if (this.isReady) {
        callback(this);
      } else {
        this.readyCallbacks.push(callback);
      }
    }

    /**
     * Get translated string with fallback and parameter interpolation
     * Usage: i18n.t('cart.total_label') or i18n.t('toasts.item_added', { count: 3 })
     */
    t(keyPath, params = null, options = null) {
      if (!keyPath) return '';

      const escapeParam = (val) => {
        if (val === null || val === undefined) return '';
        return String(val)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
      };

      const getNested = (obj, path) => {
        if (!obj) return null;
        const keys = path.split('.');
        let cur = obj;
        for (const k of keys) {
          if (cur && typeof cur === 'object' && k in cur) {
            cur = cur[k];
          } else {
            return null;
          }
        }
        return cur;
      };

      // 1. Check current dictionary
      let val = getNested(this.dictionaries[this.currentLang], keyPath);

      // 2. Fallback to 'ru' if missing
      if (val === null && this.currentLang !== 'ru') {
        val = getNested(this.dictionaries['ru'], keyPath);
      }

      // 3. Fallback to key itself
      if (val === null) {
        return keyPath;
      }

      // Interpolate brand tokens + caller parameters {paramName}
      if (typeof val === 'string') {
        const brandTokens = (window.FreshMarketBrand && typeof window.FreshMarketBrand.getInterpolationTokens === 'function')
          ? window.FreshMarketBrand.getInterpolationTokens(this.currentLang)
          : { brand: 'Riper' };
        const mergedParams = params && typeof params === 'object'
          ? { ...brandTokens, ...this.runtimeTokens, ...params }
          : { ...brandTokens, ...this.runtimeTokens };

        const shouldEscape = Boolean(options && options.escapeParams);
        val = val.replace(/\{(\w+)\}/g, (match, pName) => {
          if (mergedParams[pName] === undefined) return match;
          return shouldEscape ? escapeParam(mergedParams[pName]) : mergedParams[pName];
        });

        if (brandTokens.brand && val.includes('FreshMarket')) {
          const safeBrand = shouldEscape ? escapeParam(brandTokens.brand) : brandTokens.brand;
          val = val.replace(/\bFreshMarket\b/g, safeBrand);
        }
      }

      return val;
    }

    /**
     * Change language dynamically, update DOM, save preference, and emit event
     */
    async setLanguage(lang) {
      if (!SUPPORTED_LANGS[lang]) {
        console.warn(`[i18n] Unsupported language requested: "${lang}"`);
        return;
      }

      if (this.currentLang === lang && this.dictionaries[lang]) {
        return;
      }

      await this.loadDictionary(lang);
      this.currentLang = lang;

      try {
        localStorage.setItem(STORAGE_KEY, lang);
      } catch (e) { }

      document.documentElement.setAttribute('lang', lang);

      // Update all data-i18n in DOM
      this.applyToDOM();

      // Update dropdown UI labels
      this.updateAllLanguageDropdowns();

      // Emit custom event for components/controllers
      window.dispatchEvent(new CustomEvent('freshmarket:langchange', {
        detail: { lang, info: SUPPORTED_LANGS[lang] }
      }));
    }

    /**
     * Translate DOM elements via data attributes:
     * - [data-i18n="key"] -> textContent
     * - [data-i18n-html="key"] -> innerHTML
     * - [data-i18n-placeholder="key"] -> placeholder
     * - [data-i18n-title="key"] -> title
     * - [data-i18n-alt="key"] -> alt
     * - [data-i18n-aria-label="key"] -> aria-label
     * - [data-i18n-content="key"] -> content
     */
    applyToDOM(root = document) {
      if (!root) return;

      // textContent
      root.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        const translated = this.t(key);
        if (translated && translated !== key) {
          el.textContent = translated;
          if (translated.includes('\n')) {
            el.style.whiteSpace = 'pre-line';
          }
        }
      });

      // innerHTML
      root.querySelectorAll('[data-i18n-html]').forEach(el => {
        const key = el.getAttribute('data-i18n-html');
        const translated = this.t(key, null, { escapeParams: true });
        if (translated && translated !== key) {
          el.innerHTML = translated;
        }
      });

      // placeholder
      root.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        const translated = this.t(key);
        if (translated && translated !== key) {
          el.setAttribute('placeholder', translated);
        }
      });

      // title
      root.querySelectorAll('[data-i18n-title]').forEach(el => {
        const key = el.getAttribute('data-i18n-title');
        const translated = this.t(key);
        if (translated && translated !== key) {
          el.setAttribute('title', translated);
        }
      });

      // alt
      root.querySelectorAll('[data-i18n-alt]').forEach(el => {
        const key = el.getAttribute('data-i18n-alt');
        const translated = this.t(key);
        if (translated && translated !== key) {
          el.setAttribute('alt', translated);
        }
      });

      // aria-label
      root.querySelectorAll('[data-i18n-aria-label]').forEach(el => {
        const key = el.getAttribute('data-i18n-aria-label');
        const translated = this.t(key);
        if (translated && translated !== key) {
          el.setAttribute('aria-label', translated);
        }
      });

      // content (meta tags)
      root.querySelectorAll('[data-i18n-content]').forEach(el => {
        const key = el.getAttribute('data-i18n-content');
        const translated = this.t(key);
        if (translated && translated !== key) {
          el.setAttribute('content', translated);
        }
      });

      // Sync centralized brand elements if branding module is loaded
      if (window.FreshMarketBrand && typeof window.FreshMarketBrand.applyToDOM === 'function') {
        window.FreshMarketBrand.applyToDOM(root);
      }
    }

    /**
     * Render and wire up language selector dropdown component
     */
    mountLanguageDropdown(container) {
      if (typeof container === 'string') {
        container = document.querySelector(container);
      }
      if (!container) return;

      const current = SUPPORTED_LANGS[this.currentLang] || SUPPORTED_LANGS[DEFAULT_LANG];
      const rawPickerTitle = this.isReady ? this.t('header.lang_picker_title') : '';
      const pickerTitle = (rawPickerTitle && rawPickerTitle !== 'header.lang_picker_title')
        ? rawPickerTitle
        : 'Выбор языка / Language';

      container.classList.add('lang-dropdown-container');
      container.innerHTML = `
        <button type="button" class="lang-dropdown-trigger icon-btn" aria-haspopup="true" aria-expanded="false" title="${pickerTitle}" aria-label="${pickerTitle}">
          <span class="lang-flag">${current.flag}</span>
        </button>
        <div class="lang-dropdown-menu" role="menu">
          ${Object.values(SUPPORTED_LANGS).map(item => `
            <button type="button" class="lang-dropdown-item ${item.code === this.currentLang ? 'active' : ''}" data-lang="${item.code}" role="menuitem">
              <span class="lang-item-flag">${item.flag}</span>
              <span class="lang-item-name">${item.name}</span>
              <span class="lang-item-code">${item.label}</span>
              ${item.code === this.currentLang ? '<span class="lang-item-check">✓</span>' : ''}
            </button>
          `).join('')}
        </div>
      `;

      const trigger = container.querySelector('.lang-dropdown-trigger');
      const menu = container.querySelector('.lang-dropdown-menu');

      const toggleMenu = (open) => {
        const isOpen = open !== undefined ? open : !menu.classList.contains('show');
        menu.classList.toggle('show', isOpen);
        trigger.setAttribute('aria-expanded', String(isOpen));
      };

      trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        // Close any other open dropdowns
        document.querySelectorAll('.lang-dropdown-menu.show').forEach(m => {
          if (m !== menu) m.classList.remove('show');
        });
        toggleMenu();
      });

      menu.querySelectorAll('.lang-dropdown-item').forEach(itemBtn => {
        itemBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const targetLang = itemBtn.getAttribute('data-lang');
          toggleMenu(false);
          this.setLanguage(targetLang);
        });
      });

      // Global click outside listener
      if (!window._langDropdownGlobalBound) {
        document.addEventListener('click', (e) => {
          if (!e.target.closest('.lang-dropdown-container')) {
            document.querySelectorAll('.lang-dropdown-menu.show').forEach(m => {
              m.classList.remove('show');
              const t = m.previousElementSibling;
              if (t) t.setAttribute('aria-expanded', 'false');
            });
          }
        });
        document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape') {
            document.querySelectorAll('.lang-dropdown-menu.show').forEach(m => {
              m.classList.remove('show');
              const t = m.previousElementSibling;
              if (t) t.setAttribute('aria-expanded', 'false');
            });
          }
        });
        window._langDropdownGlobalBound = true;
      }
    }

    /**
     * Auto-mount all elements matching [data-lang-picker]
     */
    mountAllLanguageDropdowns() {
      document.querySelectorAll('[data-lang-picker]').forEach(el => {
        this.mountLanguageDropdown(el);
      });
    }

    /**
     * Update triggers and active states of all dropdowns when language changes
     */
    updateAllLanguageDropdowns() {
      const current = SUPPORTED_LANGS[this.currentLang] || SUPPORTED_LANGS[DEFAULT_LANG];
      const rawPickerTitle = this.isReady ? this.t('header.lang_picker_title') : '';
      const pickerTitle = (rawPickerTitle && rawPickerTitle !== 'header.lang_picker_title')
        ? rawPickerTitle
        : 'Выбор языка / Language';
      document.querySelectorAll('.lang-dropdown-container').forEach(container => {
        const trigger = container.querySelector('.lang-dropdown-trigger');
        if (trigger) {
          trigger.setAttribute('title', pickerTitle);
          trigger.setAttribute('aria-label', pickerTitle);
        }
        const flagEl = container.querySelector('.lang-flag');
        if (flagEl) flagEl.textContent = current.flag;

        container.querySelectorAll('.lang-dropdown-item').forEach(item => {
          const itemLang = item.getAttribute('data-lang');
          const isActive = itemLang === this.currentLang;
          item.classList.toggle('active', isActive);

          let checkEl = item.querySelector('.lang-item-check');
          if (isActive) {
            if (!checkEl) {
              const span = document.createElement('span');
              span.className = 'lang-item-check';
              span.textContent = '✓';
              item.appendChild(span);
            }
          } else {
            if (checkEl) checkEl.remove();
          }
        });
      });
    }

    getSupportedLanguages() {
      return SUPPORTED_LANGS;
    }
  }

  // Create global singleton
  const i18n = new I18nEngine();

  if (typeof window !== 'undefined') {
    window.i18n = i18n;
    // Start loading dictionary immediately in <head>, apply to DOM as soon as ready
    i18n.preload();
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => i18n.init(), { once: true });
    } else {
      i18n.init();
    }
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { i18n, SUPPORTED_LANGS };
  }
})();
