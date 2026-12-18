/**
 * Riper — Единый шаблон всех общих оверлеев и диалогов (overlay-templates.js)
 * ============================================================================
 * Все общие модальные окна и оверлеи (Splash Screen, Geo-Gate, Alert/Confirm,
 * Geodata Privacy и Toast-контейнер) собраны здесь в одном читаемом месте.
 *
 * Где менять логотип:
 *   Отредактируйте путь в OVERLAY_LOGOS ниже — картинка сразу обновится везде.
 */
(function () {
  'use strict';

  // 👇 Прямые пути к изображениям логотипов (меняйте здесь)
  const OVERLAY_LOGOS = {
    splash: 'assets/brand/riper_logo_icon_letter.png',
    geoGate: 'assets/brand/riper_logo_master.png'
  };

  function getBasePath() {
    if (typeof window === 'undefined' || !window.location) return './';
    const path = window.location.pathname || '';
    return /\/(admin|shop)(\/|$)/i.test(path) ? '../' : './';
  }

  function getBrandInfo() {
    const current = window.FreshMarketBrand && window.FreshMarketBrand.current;
    return {
      name: (current && current.name) || 'Riper',
      adminTitle: (current && current.adminTitle) || 'Riper Admin'
    };
  }

  // --------------------------------------------------------------------------
  // 1. Стартовый сплэш-скрин (#splashScreen)
  // --------------------------------------------------------------------------
  function getSplashScreenHtml(variant = 'shop') {
    const base = getBasePath();
    const brand = getBrandInfo();
    const isAdmin = variant === 'admin';
    const logoSrc = `${base}${OVERLAY_LOGOS.splash}`;

    const adminMetaHtml = isAdmin
      ? `
      <div class="splash-title" data-brand-admin-title>${brand.adminTitle}</div>
      <div class="splash-version" id="splashVersion"></div>`
      : `
      <!-- При необходимости можно включить заголовок и версию для витрины:
      <div class="splash-title" data-i18n="splash.title" data-brand-name>${brand.name}</div>
      <div class="splash-subtitle" data-i18n="splash.subtitle" data-brand-slogan>Доставка свежих продуктов</div>
      <div class="splash-version" id="splashVersion"></div>
      -->`;

    return `
      <div class="splash-content">
        <div class="splash-icon-wrap">
          <img src="${logoSrc}" class="brand-logo-img brand-logo-splash" alt="${brand.name}" loading="eager" />
        </div>${adminMetaHtml}
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // 2. Оверлей геолокации (#geoGateOverlay)
  // --------------------------------------------------------------------------
  function getGeoGateHtml({ privacyHref, hasI18n = false, translate, showSkeleton = false } = {}) {
    const base = getBasePath();
    const resolvedPrivacyHref = privacyHref || `${base}privacy-geodata.html`;
    const brand = getBrandInfo();
    const logoSrc = `${base}${OVERLAY_LOGOS.geoGate}`;
    const t = typeof translate === 'function' ? translate : (k) => k;
    const skeletonHtml = (showSkeleton && window.FreshMarketSkeletons && typeof window.FreshMarketSkeletons.geoGateBody === 'function')
      ? window.FreshMarketSkeletons.geoGateBody()
      : '';
    const textHiddenStyle = showSkeleton ? ' style="display: none;"' : '';

    return `
      <div class="geo-gate-card" id="geoGateCard" data-geo-state="checking">
        <div class="geo-gate-top">
          <div class="geo-gate-brand">
            <span class="geo-gate-logo">
              <img src="${logoSrc}" alt="${brand.name}" loading="eager" />
            </span>
            <!--span data-brand-name>${brand.name}</span-->
          </div>
          ${hasI18n ? '<div id="geoGateLangPicker" data-lang-picker></div>' : ''}
        </div>

        <div class="geo-gate-indicator" id="geoGateIndicator" aria-hidden="true">
          <span class="geo-gate-spinner"></span>
        </div>

        <div id="geoGateSkeletonBody"${skeletonHtml ? '' : ' style="display: none;"'}>${skeletonHtml}</div>

        <h2 class="geo-gate-title" id="geoGateTitle" data-i18n="geo_gate.checking_title"${textHiddenStyle}>${showSkeleton ? '' : t('geo_gate.checking_title')}</h2>
        <p class="geo-gate-desc" id="geoGateDesc" data-i18n="geo_gate.checking_desc"${textHiddenStyle}>${showSkeleton ? '' : t('geo_gate.checking_desc')}</p>

        <div class="geo-gate-distance-pill" id="geoGateDistance" style="display: none;"></div>
        <div class="geo-gate-hint" id="geoGateHint" style="display: none;"></div>

        <div class="geo-gate-actions" id="geoGateActions" style="display: none;">
          <button type="button" class="btn btn-primary" id="btnGeoGateRetry" data-i18n="geo_gate.btn_enable">${showSkeleton ? '' : t('geo_gate.btn_enable')}</button>
        </div>

        <!--div class="geo-gate-footer">
          <a href="${resolvedPrivacyHref}" target="_blank" rel="noopener noreferrer" data-i18n="geo_gate.privacy_link">${showSkeleton ? '' : t('geo_gate.privacy_link')}</a>
        </div-->
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // 3. Универсальный Alert / Confirm диалог (#alertDialog)
  // --------------------------------------------------------------------------
  function getAlertDialogHtml() {
    return `
      <div class="dialog-card">
        <h3 class="dialog-title" id="dialogTitle"></h3>
        <p class="dialog-message" id="dialogMessage"></p>
        <div class="dialog-actions" id="dialogActions" style="display: flex; gap: 8px; justify-content: center; width: 100%;">
          <button type="button" class="btn btn-secondary dialog-btn" id="dialogBtnCancel" data-i18n="common.cancel" style="display: none;">Отмена</button>
          <button type="button" class="btn btn-primary dialog-btn" id="dialogBtnOk" data-i18n="dialogs.btn_ok">Понятно</button>
        </div>
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // 4. Модальное окно политики геоданных (#geodataPrivacyDialog)
  // --------------------------------------------------------------------------
  function getGeodataDialogHtml(privacyHref) {
    const resolvedPrivacyHref = privacyHref || `${getBasePath()}privacy-geodata.html?from=shop`;
    return `
      <div class="dialog-card">
        <h3 class="dialog-title" id="geodataDialogTitle" data-i18n="cart.geodata_modal_title">Конфиденциальность и геоданные</h3>
        <p class="dialog-message" id="geodataDialogMessage" style="text-align: left; font-size: 13px;" data-i18n="cart.geodata_modal_summary">
          Координаты точки доставки и сетевой IP-адрес обрабатываются картографическими сервисами (OpenStreetMap, OSRM)
          для расчёта маршрута и подсказки адреса. Персональные контакты (имя, телефон, мессенджер) и состав заказа
          внешним серверам не передаются.
        </p>
        <button type="button" class="btn btn-primary dialog-btn" id="btnGeodataModalClose" data-i18n="cart.geodata_modal_close">Понятно</button>
        <a href="${resolvedPrivacyHref}" class="dialog-link" target="_blank" rel="noopener noreferrer" data-i18n="cart.geodata_modal_link">
          Читать полный текст политики →
        </a>
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // 5. Монтирование шаблонов на страницу (по data-overlays на <body>)
  // --------------------------------------------------------------------------
  function createEl(tag, attrs, html) {
    const el = document.createElement(tag);
    Object.keys(attrs).forEach((key) => el.setAttribute(key, attrs[key]));
    if (html) el.innerHTML = html;
    return el;
  }

  function mountSplash(variant) {
    if (document.getElementById('splashScreen') || !document.body) return;
    const splash = createEl('div', {
      id: 'splashScreen',
      class: 'splash-screen'
    }, getSplashScreenHtml(variant));
    document.body.insertBefore(splash, document.body.firstChild);
  }

  function applyI18nWhenReady(rootEl) {
    if (!rootEl || !window.i18n) return;
    const sync = () => {
      if (typeof window.i18n.applyToDOM === 'function') {
        window.i18n.applyToDOM(rootEl);
      }
    };
    if (window.i18n.isReady) {
      sync();
    } else if (typeof window.i18n.whenReady === 'function') {
      window.i18n.whenReady().then(sync);
    } else if (typeof window.i18n.onReady === 'function') {
      window.i18n.onReady(sync);
    }
  }

  function mountAlertDialog() {
    if (document.getElementById('alertDialog') || !document.body) return;
    const dialog = createEl('div', {
      id: 'alertDialog',
      class: 'modal-overlay modal-overlay-dialog',
      style: 'display: none;',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'dialogTitle'
    }, getAlertDialogHtml());
    document.body.appendChild(dialog);
    applyI18nWhenReady(dialog);
  }

  function mountGeodataDialog() {
    if (document.getElementById('geodataPrivacyDialog') || !document.body) return;
    const dialog = createEl('div', {
      id: 'geodataPrivacyDialog',
      class: 'modal-overlay modal-overlay-dialog',
      style: 'display: none;',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'geodataDialogTitle'
    }, getGeodataDialogHtml());
    document.body.appendChild(dialog);
    applyI18nWhenReady(dialog);
  }

  function mountToastContainer() {
    if (document.getElementById('toastContainer') || !document.body) return;
    const container = createEl('div', {
      id: 'toastContainer',
      class: 'toast-container'
    });
    document.body.appendChild(container);
  }

  function mountFromBody() {
    if (!document.body) return;
    const raw = document.body.getAttribute('data-overlays') || '';
    const tokens = raw.split(',').map((s) => s.trim()).filter(Boolean);

    tokens.forEach((token) => {
      if (token.startsWith('splash')) {
        const variant = token.split(':')[1] || 'shop';
        mountSplash(variant);
      } else if (token === 'alert') {
        mountAlertDialog();
      } else if (token === 'geodata') {
        mountGeodataDialog();
      } else if (token === 'toast') {
        mountToastContainer();
      }
    });
  }

  window.FreshMarketOverlays = {
    LOGOS: OVERLAY_LOGOS,
    getSplashScreenHtml,
    getGeoGateHtml,
    getAlertDialogHtml,
    getGeodataDialogHtml,
    mountFromBody
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', mountFromBody, { once: true });
    } else {
      mountFromBody();
    }
  }
})();
