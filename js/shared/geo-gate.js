/**
 * Riper / FreshMarket — Shared Geolocation Access Control (geo-gate.js)
 * Enforces GPS verification and maximum radius around the service center
 * across all application entry points (Landing, Shop, Admin, UI Workbench).
 */
(function (window, document) {
  'use strict';

  const FALLBACK_COORDS = (window.MARKET_COORDS && Number.isFinite(window.MARKET_COORDS.lat))
    ? window.MARKET_COORDS
    : { lat: 10.6120, lng: 104.1780 };

  const DEFAULT_RADIUS_KM = 12;

  const RU_FALLBACKS = {
    'geo_gate.checking_title': 'Проверяем местоположение',
    'geo_gate.checking_desc': 'Определяем, доступно ли приложение в вашей текущей зоне обслуживания.',
    'geo_gate.prompt_title': 'Включите геолокацию',
    'geo_gate.prompt_desc': 'Для работы приложения необходимо подтвердить ваше текущее местоположение. Без доступа к геолокации сервис недоступен.',
    'geo_gate.btn_enable': 'Включить геолокацию',
    'geo_gate.denied_title': 'Доступ к геолокации запрещён',
    'geo_gate.denied_desc': 'Приложение работает только при включённой геолокации в пределах зоны обслуживания.',
    'geo_gate.denied_hint': 'Разрешите доступ к местоположению в настройках браузера или устройства для этого сайта, затем обновите страницу.',
    'geo_gate.unavailable_title': 'Не удалось определить местоположение',
    'geo_gate.unavailable_desc': 'Убедитесь, что службы геолокации (GPS) включены на устройстве, и повторите попытку.',
    'geo_gate.out_of_zone_title': 'Сервис недоступен в вашем регионе',
    'geo_gate.out_of_zone_desc': 'Ууупс, похоже, вы слишком далеко. Приносим свои извинения, но пока мы работаем только в славном городе Кампот.',
    'geo_gate.out_of_zone_distance': 'Расстояние до нас: {distance} км.',
    'geo_gate.privacy_link': 'Как мы обрабатываем геоданные →'
  };

  function computeHaversineKm(lat1, lon1, lat2, lon2) {
    if (typeof window.calculateDistanceKm === 'function') {
      return window.calculateDistanceKm(lat1, lon1, lat2, lon2);
    }
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round((R * c) * 100) / 100;
  }

  function resolvePrivacyHref() {
    const p = (window.location.pathname || '').toLowerCase();
    if (/\/admin(\/|$)/.test(p)) {
      return '../privacy-geodata.html?from=admin';
    }
    if (/\/shop(\/|$)/.test(p)) {
      return '../privacy-geodata.html?from=shop';
    }
    const from = (p.endsWith('/components.html') || p.endsWith('components.html')) ? 'components' : 'landing';
    return 'privacy-geodata.html?from=' + from;
  }

  function isOverlayExemptNode(el) {
    if (!el || el.nodeType !== 1) return true;
    const tag = el.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'LINK' || tag === 'META') return true;
    if (el.id === 'geoGateOverlay' || el.classList.contains('geo-gate-overlay')) return true;
    if (el.id === 'splashScreen' || el.classList.contains('splash-screen')) return true;
    if (el.id === 'toastContainer' || el.classList.contains('toast-container')) return true;
    return false;
  }

  class GeoGateController {
    constructor() {
      this.config = {
        enabled: true,
        center_lat: FALLBACK_COORDS.lat,
        center_lng: FALLBACK_COORDS.lng,
        radius_km: DEFAULT_RADIUS_KM
      };
      this.state = 'checking';
      this.passed = false;
      this.lastCoords = null;
      this.lastDistanceKm = null;
      this.requestInFlight = false;
      this.booted = false;
      this.initialized = false;
      this.onLockCallbacks = [];
      this.onUnlockCallbacks = [];
      this.configPromise = null;
    }

    t(key, params = null) {
      if (window.i18n && window.i18n.isReady && typeof window.i18n.t === 'function') {
        const val = window.i18n.t(key, params);
        if (val && val !== key) return val;
      }
      let fallback = RU_FALLBACKS[key] || '';
      if (params && typeof fallback === 'string') {
        fallback = fallback.replace(/\{(\w+)\}/g, (match, pName) => (
          params[pName] !== undefined ? params[pName] : match
        ));
      }
      return fallback;
    }

    isBlocked() {
      return Boolean(this.config && this.config.enabled && !this.passed);
    }

    addHooks(options = {}) {
      if (typeof options.onLock === 'function') {
        this.onLockCallbacks.push(options.onLock);
        if (this.booted && this.isBlocked()) {
          try { options.onLock(this.state, this.lastDistanceKm); } catch (_) { }
        }
      }
      if (typeof options.onUnlock === 'function') {
        this.onUnlockCallbacks.push(options.onUnlock);
        if (this.booted && !this.isBlocked()) {
          try { options.onUnlock(this.lastCoords); } catch (_) { }
        }
      }
    }

    init(options = {}) {
      this.addHooks(options);
      if (this.initialized) {
        if (options.externalConfigPromise && typeof options.externalConfigPromise.then === 'function') {
          options.externalConfigPromise.finally(() => {
            if (this.booted) this.evaluate();
          });
        }
        return this;
      }
      this.initialized = true;

      const bootstrap = () => {
        this.ensureOverlayDom();
        this.cacheDom();
        this.bindEvents();
        if (document.body && document.body.classList.contains('geo-gate-locked')) {
          if (document.documentElement) {
            document.documentElement.classList.add('geo-gate-locked');
          }
          this.setBodyChildrenInert(true);
        }

        const i18nReadyPromise = (window.i18n && !window.i18n.isReady)
          ? (typeof window.i18n.whenReady === 'function'
              ? window.i18n.whenReady(2200)
              : new Promise((resolve) => window.i18n.onReady(resolve)))
          : Promise.resolve();

        if (!window.i18n || window.i18n.isReady) {
          this.renderState('checking');
        } else {
          this.renderSkeleton();
        }

        const fetchPromise = this.fetchRemoteConfig();
        const promises = [fetchPromise, i18nReadyPromise];
        if (options.externalConfigPromise && typeof options.externalConfigPromise.then === 'function') {
          promises.push(options.externalConfigPromise);
        }

        const waitAll = Promise.race([
          Promise.allSettled(promises),
          new Promise((resolve) => setTimeout(resolve, 2500))
        ]);

        waitAll.finally(() => {
          this.booted = true;
          this.evaluate();
        });
      };

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
      } else {
        bootstrap();
      }
      return this;
    }

    buildOverlayHtml() {
      const privacyHref = resolvePrivacyHref();
      const hasI18n = Boolean(window.i18n);
      const showSkeleton = Boolean(window.i18n && !window.i18n.isReady);

      if (window.FreshMarketOverlays && typeof window.FreshMarketOverlays.getGeoGateHtml === 'function') {
        return window.FreshMarketOverlays.getGeoGateHtml({
          privacyHref,
          hasI18n,
          showSkeleton,
          translate: (key) => this.t(key)
        });
      }

      const brandName = (window.FreshMarketBrand && window.FreshMarketBrand.current && window.FreshMarketBrand.current.name) || 'Riper';
      const skeletonHtml = (showSkeleton && window.FreshMarketSkeletons && typeof window.FreshMarketSkeletons.geoGateBody === 'function')
        ? window.FreshMarketSkeletons.geoGateBody()
        : '';
      const hiddenStyle = showSkeleton ? ' style="display: none;"' : '';
      return (
        '<div class="geo-gate-card" id="geoGateCard" data-geo-state="checking">' +
        '<div class="geo-gate-top">' +
        '<div class="geo-gate-brand">' +
        '<span class="geo-gate-logo" data-brand-logo="header"></span>' +
        '<span data-brand-name>' + brandName + '</span>' +
        '</div>' +
        (hasI18n ? '<div id="geoGateLangPicker" data-lang-picker></div>' : '') +
        '</div>' +
        '<div class="geo-gate-indicator" id="geoGateIndicator" aria-hidden="true">' +
        '<span class="geo-gate-spinner"></span>' +
        '</div>' +
        '<div id="geoGateSkeletonBody"' + (skeletonHtml ? '' : ' style="display: none;"') + '>' + skeletonHtml + '</div>' +
        '<h2 class="geo-gate-title" id="geoGateTitle" data-i18n="geo_gate.checking_title"' + hiddenStyle + '>' + (showSkeleton ? '' : this.t('geo_gate.checking_title')) + '</h2>' +
        '<p class="geo-gate-desc" id="geoGateDesc" data-i18n="geo_gate.checking_desc"' + hiddenStyle + '>' + (showSkeleton ? '' : this.t('geo_gate.checking_desc')) + '</p>' +
        '<div class="geo-gate-distance-pill" id="geoGateDistance" style="display: none;"></div>' +
        '<div class="geo-gate-hint" id="geoGateHint" style="display: none;"></div>' +
        '<div class="geo-gate-actions" id="geoGateActions" style="display: none;">' +
        '<button type="button" class="btn btn-primary" id="btnGeoGateRetry" data-i18n="geo_gate.btn_enable">' + (showSkeleton ? '' : this.t('geo_gate.btn_enable')) + '</button>' +
        '</div>' +
        '<!--div class="geo-gate-footer">' +
        '<a href="' + privacyHref + '" target="_blank" rel="noopener noreferrer" data-i18n="geo_gate.privacy_link">' + (showSkeleton ? '' : this.t('geo_gate.privacy_link')) + '</a>' +
        '</div-->' +
        '</div>'
      );
    }

    ensureOverlayDom() {
      let overlay = document.getElementById('geoGateOverlay');
      if (overlay) return overlay;

      overlay = document.createElement('div');
      overlay.id = 'geoGateOverlay';
      overlay.className = 'geo-gate-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-labelledby', 'geoGateTitle');
      overlay.innerHTML = this.buildOverlayHtml();

      document.body.insertBefore(overlay, document.body.firstChild);

      if (window.FreshMarketBrand && typeof window.FreshMarketBrand.applyToDOM === 'function') {
        window.FreshMarketBrand.applyToDOM(overlay);
      }
      if (window.i18n && typeof window.i18n.mountLanguageDropdown === 'function') {
        const picker = overlay.querySelector('#geoGateLangPicker');
        if (picker) window.i18n.mountLanguageDropdown(picker);
      }
      return overlay;
    }

    cacheDom() {
      this.overlay = document.getElementById('geoGateOverlay');
      this.card = document.getElementById('geoGateCard');
      this.indicator = document.getElementById('geoGateIndicator');
      this.skeletonBodyEl = document.getElementById('geoGateSkeletonBody');
      this.titleEl = document.getElementById('geoGateTitle');
      this.descEl = document.getElementById('geoGateDesc');
      this.distanceEl = document.getElementById('geoGateDistance');
      this.hintEl = document.getElementById('geoGateHint');
      this.actionsEl = document.getElementById('geoGateActions');
      this.retryBtn = document.getElementById('btnGeoGateRetry');
    }

    renderSkeleton() {
      if (this.card) {
        this.card.setAttribute('data-geo-state', 'checking');
      }
      if (this.indicator) {
        this.indicator.innerHTML = '<span class="geo-gate-spinner"></span>';
      }
      if (this.skeletonBodyEl) {
        if (!this.skeletonBodyEl.innerHTML.trim() && window.FreshMarketSkeletons && typeof window.FreshMarketSkeletons.geoGateBody === 'function') {
          this.skeletonBodyEl.innerHTML = window.FreshMarketSkeletons.geoGateBody();
        }
        this.skeletonBodyEl.style.display = 'block';
      }
      if (this.titleEl) this.titleEl.style.display = 'none';
      if (this.descEl) this.descEl.style.display = 'none';
      if (this.distanceEl) this.distanceEl.style.display = 'none';
      if (this.hintEl) this.hintEl.style.display = 'none';
      if (this.actionsEl) this.actionsEl.style.display = 'none';
    }

    bindEvents() {
      if (this.retryBtn && !this.retryBtn.dataset.geoGateBound) {
        this.retryBtn.dataset.geoGateBound = '1';
        this.retryBtn.addEventListener('click', () => {
          this.requestPosition(true);
        });
      }

      if (!this._langListenerBound) {
        this._langListenerBound = true;
        window.addEventListener('freshmarket:langchange', () => {
          if (!this.passed) {
            this.renderState(this.state, this.lastDistanceKm);
          }
          const footerLink = this.overlay?.querySelector('.geo-gate-footer a');
          if (footerLink) {
            footerLink.textContent = this.t('geo_gate.privacy_link');
          }
        });
      }

      if (window.i18n && typeof window.i18n.onReady === 'function' && !this._i18nReadyBound) {
        this._i18nReadyBound = true;
        window.i18n.onReady(() => {
          if (!this.passed) {
            this.renderState(this.state, this.lastDistanceKm);
          }
          const footerLink = this.overlay?.querySelector('.geo-gate-footer a');
          if (footerLink) {
            footerLink.textContent = this.t('geo_gate.privacy_link');
          }
        });
      }
    }

    fetchRemoteConfig() {
      if (this.configPromise) return this.configPromise;
      const sbUrl = window.FreshMarketConfig?.SUPABASE_URL || '';
      const sbKey = window.FreshMarketConfig?.SUPABASE_ANON_KEY || '';
      if (!sbUrl || !sbKey || typeof fetch !== 'function' || !navigator.onLine) {
        return Promise.resolve(this.config);
      }

      const url = `${sbUrl.replace(/\/+$/, '')}/rest/v1/service_settings?key=eq.geo_gate&select=value`;
      const controller = typeof AbortController === 'function' ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 2400) : null;

      this.configPromise = fetch(url, {
        method: 'GET',
        headers: {
          apikey: sbKey,
          Authorization: `Bearer ${sbKey}`,
          Accept: 'application/json'
        },
        signal: controller ? controller.signal : undefined
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((rows) => {
          if (Array.isArray(rows) && rows[0] && rows[0].value) {
            this.applyConfig(rows[0].value, false);
          }
          return this.config;
        })
        .catch(() => this.config)
        .finally(() => {
          if (timer) clearTimeout(timer);
        });

      return this.configPromise;
    }

    applyConfig(cfg, shouldEvaluate = true) {
      if (!cfg || typeof cfg !== 'object') return;
      const enabled = typeof cfg.enabled === 'boolean' ? cfg.enabled : true;
      const centerLat = Number(cfg.center_lat);
      const centerLng = Number(cfg.center_lng);
      const radiusKm = Number(cfg.radius_km);

      this.config = {
        enabled,
        center_lat: Number.isFinite(centerLat) ? centerLat : FALLBACK_COORDS.lat,
        center_lng: Number.isFinite(centerLng) ? centerLng : FALLBACK_COORDS.lng,
        radius_km: (Number.isFinite(radiusKm) && radiusKm > 0) ? radiusKm : DEFAULT_RADIUS_KM
      };

      if (shouldEvaluate && this.booted) {
        this.evaluate();
      }
    }

    setBodyChildrenInert(isLocked) {
      if (!document.body) return;
      Array.from(document.body.children).forEach((el) => {
        if (isOverlayExemptNode(el)) return;
        if (isLocked) {
          if (!el.hasAttribute('inert')) {
            el.setAttribute('data-geo-inert-applied', '1');
            el.setAttribute('inert', '');
            el.setAttribute('aria-hidden', 'true');
          } else if (el.getAttribute('aria-hidden') === 'true') {
            el.setAttribute('data-geo-inert-applied', '1');
          }
        } else if (el.hasAttribute('data-geo-inert-applied') || (el.hasAttribute('inert') && el.getAttribute('aria-hidden') === 'true')) {
          el.removeAttribute('data-geo-inert-applied');
          el.removeAttribute('inert');
          el.removeAttribute('aria-hidden');
        }
      });
    }

    lock(state = 'prompt', distanceKm = null) {
      this.passed = false;
      this.state = state;
      this.lastDistanceKm = distanceKm;

      if (state !== 'checking') {
        const splash = document.getElementById('splashScreen');
        if (splash) {
          splash.classList.add('hide');
        }
      }

      if (document.documentElement) {
        document.documentElement.classList.add('geo-gate-locked');
      }
      if (document.body) {
        document.body.classList.add('geo-gate-locked');
      }
      this.setBodyChildrenInert(true);

      if (this.overlay) {
        this.overlay.classList.remove('is-hidden');
      }
      this.renderState(state, distanceKm);

      this.onLockCallbacks.forEach((cb) => {
        try { cb(state, distanceKm); } catch (_) { }
      });
    }

    unlock() {
      this.passed = true;
      this.state = 'allowed';

      if (document.documentElement) {
        document.documentElement.classList.remove('geo-gate-locked');
      }
      if (document.body) {
        document.body.classList.remove('geo-gate-locked');
      }
      this.setBodyChildrenInert(false);

      if (this.overlay) {
        this.overlay.classList.add('is-hidden');
      }

      this.onUnlockCallbacks.forEach((cb) => {
        try { cb(this.lastCoords); } catch (_) { }
      });
    }

    renderState(state = 'checking', distanceKm = null) {
      this.state = state;
      if (distanceKm !== null && distanceKm !== undefined) {
        this.lastDistanceKm = distanceKm;
      }

      if (this.skeletonBodyEl) {
        this.skeletonBodyEl.style.display = 'none';
      }
      if (this.titleEl) this.titleEl.style.display = '';
      if (this.descEl) this.descEl.style.display = '';

      if (this.card) {
        this.card.setAttribute('data-geo-state', state);
      }

      if (this.indicator) {
        this.indicator.innerHTML = state === 'checking'
          ? '<span class="geo-gate-spinner"></span>'
          : '<span class="geo-gate-dot"></span>';
      }

      const radius = this.config?.radius_km || DEFAULT_RADIUS_KM;
      let titleText = '';
      let descText = '';
      let hintText = '';
      let distText = '';
      let btnText = '';
      let showActions = true;

      if (state === 'checking') {
        titleText = this.t('geo_gate.checking_title');
        descText = this.t('geo_gate.checking_desc');
        showActions = false;
      } else if (state === 'denied') {
        titleText = this.t('geo_gate.denied_title');
        descText = this.t('geo_gate.denied_desc');
        hintText = this.t('geo_gate.denied_hint');
        showActions = false;
      } else if (state === 'unavailable') {
        titleText = this.t('geo_gate.unavailable_title');
        descText = this.t('geo_gate.unavailable_desc');
        showActions = false;
      } else if (state === 'out_of_zone') {
        titleText = this.t('geo_gate.out_of_zone_title');
        descText = this.t('geo_gate.out_of_zone_desc');
        if (Number.isFinite(this.lastDistanceKm)) {
          distText = this.t('geo_gate.out_of_zone_distance', {
            distance: this.lastDistanceKm.toFixed(1),
            radius
          });
        }
        showActions = false;
      } else {
        titleText = this.t('geo_gate.prompt_title');
        descText = this.t('geo_gate.prompt_desc');
        btnText = this.t('geo_gate.btn_enable');
      }

      if (this.titleEl) this.titleEl.textContent = titleText;
      if (this.descEl) this.descEl.textContent = descText;

      if (this.distanceEl) {
        this.distanceEl.textContent = distText;
        this.distanceEl.style.display = distText ? 'inline-flex' : 'none';
      }

      if (this.hintEl) {
        this.hintEl.textContent = hintText;
        this.hintEl.style.display = hintText ? 'block' : 'none';
      }

      if (this.actionsEl) {
        this.actionsEl.style.display = showActions ? 'flex' : 'none';
      }
      if (this.retryBtn && btnText) {
        this.retryBtn.textContent = btnText;
        this.retryBtn.disabled = (state === 'checking');
      }
    }

    async evaluate() {
      if (!this.overlay) {
        this.ensureOverlayDom();
        this.cacheDom();
        this.bindEvents();
      }

      if (!this.config?.enabled) {
        this.unlock();
        return;
      }

      if (this.lastCoords && Number.isFinite(this.lastCoords.lat) && Number.isFinite(this.lastCoords.lng)) {
        const distKm = computeHaversineKm(
          this.lastCoords.lat,
          this.lastCoords.lng,
          this.config.center_lat,
          this.config.center_lng
        );
        this.lastCoords.distanceKm = distKm;
        if (distKm <= this.config.radius_km) {
          this.unlock();
        } else {
          this.lock('out_of_zone', distKm);
        }
        return;
      }

      if (!('geolocation' in navigator)) {
        this.lock('unavailable');
        return;
      }

      let permState = 'prompt';
      try {
        if (navigator.permissions && typeof navigator.permissions.query === 'function') {
          const perm = await navigator.permissions.query({ name: 'geolocation' });
          permState = perm?.state || 'prompt';
        }
      } catch (_) { }

      if (permState === 'denied') {
        this.lock('denied');
        return;
      }

      if (permState === 'prompt') {
        this.lock('prompt');
      } else {
        this.lock('checking');
      }

      this.requestPosition(false);
    }

    requestPosition(isUserInitiated = false) {
      if (!('geolocation' in navigator)) {
        this.lock('unavailable');
        return;
      }
      if (this.requestInFlight && !isUserInitiated) return;
      this.requestInFlight = true;

      if (isUserInitiated) {
        this.lock('checking');
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.requestInFlight = false;
          const lat = Number(position?.coords?.latitude);
          const lng = Number(position?.coords?.longitude);
          if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
            this.lock('unavailable');
            return;
          }

          const distKm = computeHaversineKm(
            lat,
            lng,
            this.config.center_lat,
            this.config.center_lng
          );
          this.lastCoords = { lat, lng, distanceKm: distKm };

          if (!this.config.enabled || distKm <= this.config.radius_km) {
            this.unlock();
          } else {
            this.lock('out_of_zone', distKm);
          }
        },
        (error) => {
          this.requestInFlight = false;
          if (!this.config?.enabled) {
            this.unlock();
            return;
          }
          if (error && error.code === 1) {
            this.lock('denied');
          } else {
            this.lock(isUserInitiated ? 'unavailable' : 'prompt');
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 12000,
          maximumAge: 60000
        }
      );
    }
  }

  window.FreshMarketGeoGate = new GeoGateController();
})(window, document);
