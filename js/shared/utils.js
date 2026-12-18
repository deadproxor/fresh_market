/**
 * FreshMarket — Shared Utility Functions & Helpers (utils.js)
 * Architecture: Pure Vanilla JS / Zero Dependencies
 */

/**
 * Sanitize URLs for <img> and <a> tags to prevent XSS (javascript: etc.)
 */
function sanitizeUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const clean = url.trim();
  // Reject protocol-relative URLs (//evil.com) and SVG data URIs (XSS vector in <a>)
  if (/^\/\//.test(clean) || /^data:image\/svg\+xml/i.test(clean)) {
    return '';
  }
  if (/^(https?:\/\/|\/|\.\/|\.\.\/|data:image\/(?:png|jpe?g|webp|gif|avif);)/i.test(clean)) {
    return clean
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }
  return '';
}

/**
 * Escape HTML special characters for safe innerHTML injection
 */
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Cryptographically safe UUID v4 generator
 */
function generateUUID() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    try {
      return crypto.randomUUID();
    } catch (_) {}
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Delivery Zones Definition (3 zones)
 */
const DELIVERY_ZONES = {
  zone_1: {
    id: 'zone_1',
    name: 'Зона 1: Центр (до 1 км)',
    desc: 'Центральные районы в радиусе до 1 км',
    fee: 1.00
  },
  zone_2: {
    id: 'zone_2',
    name: 'Зона 2: Средние районы (1–3 км)',
    desc: 'Районы города на удалении 1–3 км',
    fee: 2.00
  },
  zone_3: {
    id: 'zone_3',
    name: 'Зона 3: Дальние районы (3–6 км)',
    desc: 'Удалённые районы и окраины 3–6 км',
    fee: 3.50
  }
};

/**
 * Calculate order grand total based on market concierge model
 * Grand Total = Market Total + Service Fee (10%) + Delivery Fee
 */
function calculateOrderTotals(actualMarketTotal = 0, deliveryZoneId = 'zone_1', servicePercent = 10.0) {
  const market = Number(actualMarketTotal) || 0;
  const zone = DELIVERY_ZONES[deliveryZoneId] || DELIVERY_ZONES.zone_1;
  const serviceFee = Math.round(market * (servicePercent / 100.0) * 100) / 100;
  const deliveryFee = zone.fee;
  const grandTotal = Math.round((market + serviceFee + deliveryFee) * 100) / 100;

  return {
    actualMarketTotal: market,
    servicePercent,
    serviceFee,
    deliveryFee,
    grandTotal
  };
}

const MARKET_COORDS = { lat: 10.6120, lng: 104.1780 };

/**
 * Calculate distance in km between two geo points (Haversine formula)
 */
function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round((R * c) * 100) / 100;
}

/**
 * Calculate server-compatible road-adjusted distance from MARKET_COORDS (Haversine * 1.25)
 */
function calculateServerCompatibleDistanceKm(lat, lon, originLat = MARKET_COORDS.lat, originLon = MARKET_COORDS.lng) {
  const numLat = Number(lat);
  const numLon = Number(lon);
  if (!Number.isFinite(numLat) || !Number.isFinite(numLon)) return null;
  const directKm = calculateDistanceKm(numLat, numLon, originLat, originLon);
  return Math.round(directKm * 1.25 * 100) / 100;
}

/**
 * Determine delivery zone & fee by distance in km using live DELIVERY_ZONES tariffs
 */
function getDeliveryZoneByDistance(distanceKm) {
  const dist = Number(distanceKm) || 0;
  const feeZone1 = Number.isFinite(Number(DELIVERY_ZONES?.zone_1?.fee)) ? Number(DELIVERY_ZONES.zone_1.fee) : 1.00;
  const feeZone2 = Number.isFinite(Number(DELIVERY_ZONES?.zone_2?.fee)) ? Number(DELIVERY_ZONES.zone_2.fee) : 2.00;
  const feeZone3 = Number.isFinite(Number(DELIVERY_ZONES?.zone_3?.fee)) ? Number(DELIVERY_ZONES.zone_3.fee) : 3.50;
  let zoneId = 'zone_1';
  let fee = feeZone1;
  let isOutside = false;
  let isOutsideCity = false;
  let isBlocked = false;
  let zoneKey = 'zone_1_name';
  let defaultName = 'Зона 1: Центр';

  if (dist <= 1.0) {
    zoneId = 'zone_1';
    fee = feeZone1;
    zoneKey = 'zone_1_name';
    defaultName = 'Зона 1: Центр';
  } else if (dist <= 3.0) {
    zoneId = 'zone_2';
    fee = feeZone2;
    zoneKey = 'zone_2_name';
    defaultName = 'Зона 2: Средние районы';
  } else if (dist <= 6.0) {
    zoneId = 'zone_3';
    fee = feeZone3;
    zoneKey = 'zone_3_name';
    defaultName = 'Зона 3: Дальние районы';
  } else if (dist <= 10.0) {
    zoneId = 'zone_outside';
    fee = feeZone3;
    isOutsideCity = true;
    zoneKey = 'zone_outside_name';
    defaultName = 'Вне стандартной зоны (согласование)';
  } else {
    zoneId = 'zone_outside';
    fee = 0.00;
    isOutside = true;
    isOutsideCity = true;
    isBlocked = true;
    zoneKey = 'zone_blocked_name';
    defaultName = 'Вне зоны доставки (> 10 км)';
  }

  const name = (typeof window !== 'undefined' && window.i18n && typeof window.i18n.t === 'function')
    ? window.i18n.t(`cart.${zoneKey}`)
    : defaultName;

  return { zoneId, fee, distanceKm: dist, isOutside, isOutsideCity, isBlocked, zoneKey, name };
}

/**
 * Try to extract coordinates { lat, lng } from address text or maps URL
 */
function extractCoordsFromText(text) {
  if (!text || typeof text !== 'string') return null;
  const match = text.match(/(?:q=|ll=|@|^|\s)(-?\d+\.\d{3,})\s*,\s*(-?\d+\.\d{3,})/);
  if (match) {
    const lat = parseFloat(match[1]);
    const lng = parseFloat(match[2]);
    if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
      return { lat, lng };
    }
  }
  return null;
}

/**
 * Calculate driving route & road distance between two points via OSRM
 * Fallback to Haversine * 1.25 if network is unavailable
 */
async function calculateRoadDistanceAndRoute(lat1, lon1, lat2, lon2) {
  const pLat1 = parseFloat(lat1);
  const pLon1 = parseFloat(lon1);
  const pLat2 = parseFloat(lat2);
  const pLon2 = parseFloat(lon2);

  const directKm = calculateDistanceKm(pLat1, pLon1, pLat2, pLon2);
  const fallbackKm = Math.round(directKm * 1.25 * 100) / 100;
  const fallbackDurationMin = Math.max(1, Math.round(fallbackKm * 2.5));

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);

    const url = `https://router.project-osrm.org/route/v1/driving/${pLon1},${pLat1};${pLon2},${pLat2}?overview=full&geometries=geojson`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();
      if (data && data.code === 'Ok' && data.routes && data.routes.length > 0) {
        const route = data.routes[0];
        const roadDistanceKm = Math.round((route.distance / 1000.0) * 100) / 100;
        const durationMin = Math.max(1, Math.round(route.duration / 60.0));
        const latLngs = (route.geometry?.coordinates || []).map(coord => [coord[1], coord[0]]);
        return {
          roadDistanceKm,
          durationMin,
          coordinates: latLngs,
          isActualRoad: true
        };
      }
    }
  } catch (e) {
    console.warn('OSRM routing fallback used:', e);
  }

  return {
    roadDistanceKm: fallbackKm,
    durationMin: fallbackDurationMin,
    coordinates: [[pLat1, pLon1], [pLat2, pLon2]],
    isActualRoad: false
  };
}

/**
 * Reverse geocode coordinates via OpenStreetMap Nominatim
 * Returns a short readable place / street name or null
 */
async function reverseGeocodeCoords(lat, lng) {
  try {
    const parsedLat = parseFloat(lat);
    const parsedLng = parseFloat(lng);
    if (isNaN(parsedLat) || isNaN(parsedLng)) return null;

    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${parsedLat}&lon=${parsedLng}&accept-language=en,ru`;
    const res = await fetch(url, { headers: { 'Accept': 'application/json' } });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data) return null;

    const a = data.address || {};
    const primary = a.hotel || a.tourism || a.building || a.amenity || a.shop || a.leisure || '';
    const street = a.road || a.street || a.pedestrian || a.residential || '';
    const area = a.suburb || a.neighbourhood || a.city_district || a.quarter || '';

    const parts = [primary, street, area].filter(Boolean);
    if (parts.length > 0) {
      return parts.slice(0, 2).join(', ');
    }

    if (data.display_name) {
      return data.display_name.split(',').slice(0, 2).join(', ').trim();
    }
    return null;
  } catch (e) {
    console.warn('Reverse geocoding error:', e);
    return null;
  }
}

/**
 * Unified Grouped Toast Notification Controller
 * Groups incoming notifications into a single card with duplicate counters,
 * severity priority, pause-on-read, and extended auto-dismiss timeouts
 * (20s for info/success, 60s for error/warning).
 */
const FreshMarketToast = (() => {
  const DEFAULT_DURATION_MS = 20000;
  const ERROR_DURATION_MS = 60000;
  const MIN_RESUME_MS = 3000;
  const MAX_ROWS = 12;
  const SEVERITY_RANK = { info: 1, success: 2, warning: 3, error: 4 };

  function detectType(cleanMsg, type) {
    if (type && type !== 'auto') return type;
    if (/^⚠️|^❌|ошибка|не удалось|пуста|заполните|error|failed|помилка|erreur/i.test(cleanMsg)) {
      return 'error';
    }
    if (/^✅|^🎉|успешно|оформлен|сохранен|добавлен|обновлен|добро пожаловать|welcome|bienvenue|ласкаво/i.test(cleanMsg)) {
      return 'success';
    }
    return 'info';
  }

  function extractIconAndMessage(rawMsg, toastType) {
    let cleanMsg = String(rawMsg || '').trim();
    let icon = '';
    const emojiMatch = cleanMsg.match(
      /^([\uD800-\uDBFF][\uDC00-\uDFFF]|[\u2600-\u27BF]|\p{Emoji_Presentation}|\p{Extended_Pictographic})/u
    );
    if (emojiMatch) {
      icon = emojiMatch[0];
      cleanMsg = cleanMsg.slice(icon.length).trim();
    } else if (toastType === 'success') {
      icon = '✅';
    } else if (toastType === 'error' || toastType === 'warning') {
      icon = '⚠️';
    } else {
      icon = 'ℹ️';
    }
    return { icon, cleanMsg };
  }

  function getHighestSeverity(toastEl) {
    const rows = toastEl.querySelectorAll('.toast-message-row');
    let best = 'info';
    let bestRank = 0;
    rows.forEach((row) => {
      const t = row.dataset.toastType || 'info';
      const rank = SEVERITY_RANK[t] || 1;
      if (rank > bestRank) {
        bestRank = rank;
        best = t;
      }
    });
    return best;
  }

  function applySeverityClass(toastEl, severity) {
    toastEl.classList.remove('toast-info', 'toast-success', 'toast-warning', 'toast-error');
    toastEl.classList.add(`toast-${severity}`);
  }

  function scheduleDismiss(toastEl, durationMs) {
    if (!toastEl || toastEl.classList.contains('toast-hiding')) return;
    if (toastEl._toastTimer) {
      clearTimeout(toastEl._toastTimer);
      toastEl._toastTimer = null;
    }
    toastEl._remainingMs = durationMs;
    if (toastEl._isPaused) {
      return;
    }
    toastEl._startedAt = Date.now();
    toastEl._toastTimer = setTimeout(() => {
      dismiss(toastEl);
    }, durationMs);
  }

  function pauseDismiss(toastEl) {
    if (!toastEl || toastEl._isPaused || toastEl.classList.contains('toast-hiding')) return;
    toastEl._isPaused = true;
    if (toastEl._toastTimer) {
      clearTimeout(toastEl._toastTimer);
      toastEl._toastTimer = null;
      const elapsed = Date.now() - (toastEl._startedAt || Date.now());
      toastEl._remainingMs = Math.max(MIN_RESUME_MS, (toastEl._remainingMs || DEFAULT_DURATION_MS) - elapsed);
    }
  }

  function resumeDismiss(toastEl) {
    if (!toastEl || !toastEl._isPaused || toastEl.classList.contains('toast-hiding')) return;
    toastEl._isPaused = false;
    const nextMs = Math.max(MIN_RESUME_MS, toastEl._remainingMs || DEFAULT_DURATION_MS);
    scheduleDismiss(toastEl, nextMs);
  }

  function dismiss(toastEl) {
    if (!toastEl || toastEl.classList.contains('toast-hiding')) return;
    if (toastEl._toastTimer) {
      clearTimeout(toastEl._toastTimer);
      toastEl._toastTimer = null;
    }
    toastEl.classList.add('toast-hiding');
    setTimeout(() => {
      if (toastEl.parentNode) {
        toastEl.parentNode.removeChild(toastEl);
      }
    }, 250);
  }

  function createGroupToast(container, closeTitle) {
    const toastEl = document.createElement('div');
    toastEl.className = 'toast-item toast-grouped toast-info';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    toastEl._isPaused = false;
    toastEl._remainingMs = DEFAULT_DURATION_MS;

    toastEl.innerHTML = `
      <div class="toast-messages-list"></div>
      <button type="button" class="toast-close-btn" title="${escapeHtml(closeTitle)}" aria-label="${escapeHtml(closeTitle)}">✕</button>
    `;

    const closeBtn = toastEl.querySelector('.toast-close-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        dismiss(toastEl);
      });
    }

    toastEl.addEventListener('mouseenter', () => pauseDismiss(toastEl));
    toastEl.addEventListener('mouseleave', () => resumeDismiss(toastEl));
    toastEl.addEventListener('touchstart', () => pauseDismiss(toastEl), { passive: true });
    toastEl.addEventListener('touchend', () => resumeDismiss(toastEl), { passive: true });
    toastEl.addEventListener('touchcancel', () => resumeDismiss(toastEl), { passive: true });

    container.appendChild(toastEl);
    return toastEl;
  }

  function show(msg, type = 'auto', duration = null, options = {}) {
    if (typeof document === 'undefined') return null;
    const container = options.container || document.getElementById('toastContainer');
    if (!container) return null;

    const rawText = String(msg || '').trim();
    if (!rawText) return null;

    const toastType = detectType(rawText, type);
    const { icon, cleanMsg } = extractIconAndMessage(rawText, toastType);
    const closeTitle =
      options.closeTitle ||
      (typeof window !== 'undefined' && window.i18n && window.i18n.isReady
        ? window.i18n.t('common.close')
        : 'Закрыть');

    let toastEl = container.querySelector('.toast-item.toast-grouped:not(.toast-hiding)');
    if (!toastEl) {
      toastEl = createGroupToast(container, closeTitle);
    }

    const listEl = toastEl.querySelector('.toast-messages-list');
    if (!listEl) return toastEl;

    const rowKey = `${toastType}::${cleanMsg}`;
    const existingRows = Array.from(listEl.querySelectorAll('.toast-message-row'));
    const duplicateRow = existingRows.find((r) => r.dataset.toastKey === rowKey);

    if (duplicateRow) {
      const nextCount = (parseInt(duplicateRow.dataset.toastCount || '1', 10) || 1) + 1;
      duplicateRow.dataset.toastCount = String(nextCount);
      let badge = duplicateRow.querySelector('.toast-dup-badge');
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'toast-dup-badge';
        duplicateRow.appendChild(badge);
      }
      badge.textContent = `×${nextCount}`;
      // Move duplicate to bottom so latest occurrence is immediately visible
      listEl.appendChild(duplicateRow);
    } else {
      if (existingRows.length >= MAX_ROWS) {
        existingRows[0].remove();
      }
      const rowEl = document.createElement('div');
      rowEl.className = `toast-message-row toast-row-${toastType}`;
      rowEl.dataset.toastKey = rowKey;
      rowEl.dataset.toastType = toastType;
      rowEl.dataset.toastCount = '1';
      rowEl.innerHTML = `
        <span class="toast-icon">${escapeHtml(icon)}</span>
        <span class="toast-text">${escapeHtml(cleanMsg)}</span>
      `;
      listEl.appendChild(rowEl);
    }

    // Update overall group severity (error > warning > success > info)
    const highestSeverity = getHighestSeverity(toastEl);
    applySeverityClass(toastEl, highestSeverity);

    // Compute extended timeout (never shorter than group's severity minimum)
    const severityBaseMs =
      highestSeverity === 'error' || highestSeverity === 'warning'
        ? ERROR_DURATION_MS
        : DEFAULT_DURATION_MS;
    const requestedMs = Number(duration) || 0;
    const effectiveDuration = Math.max(severityBaseMs, requestedMs);

    scheduleDismiss(toastEl, effectiveDuration);

    // Keep newest entry scrolled into view
    listEl.scrollTop = listEl.scrollHeight;
    return toastEl;
  }

  return {
    DEFAULT_DURATION_MS,
    ERROR_DURATION_MS,
    show,
    dismiss
  };
})();

/**
 * Shared Skeleton Preloader HTML generators & media loading binder
 */
const FreshMarketSkeletons = (() => {
  function repeatHtml(count, renderItem) {
    const n = Math.max(1, Number(count) || 1);
    let html = '';
    for (let i = 0; i < n; i++) {
      html += renderItem(i);
    }
    return html;
  }

  function rowCard() {
    return `
      <div class="skeleton-row-card" aria-hidden="true">
        <div class="skeleton-shimmer skeleton-circle"></div>
        <div class="skeleton-row-body">
          <div class="skeleton-shimmer skeleton-title"></div>
          <div class="skeleton-shimmer skeleton-line"></div>
          <div class="skeleton-shimmer skeleton-line"></div>
          <div class="skeleton-shimmer skeleton-line skeleton-w-95"></div>
          <div class="skeleton-shimmer skeleton-line skeleton-w-80"></div>
        </div>
      </div>
    `;
  }

  function categoryGrid(count = 9) {
    return repeatHtml(count, () => `
      <div class="skeleton-category-card" aria-hidden="true">
        <div class="skeleton-shimmer skeleton-category-icon"></div>
        <div class="skeleton-shimmer skeleton-category-label"></div>
      </div>
    `);
  }

  function filterPills(count = 6) {
    const widths = [74, 102, 86, 112, 92, 78];
    const items = repeatHtml(count, (idx) => {
      const w = widths[idx % widths.length];
      return `<div class="skeleton-shimmer skeleton-pill" style="width: ${w}px;"></div>`;
    });
    return `<div class="skeleton-pills-row" aria-hidden="true">${items}</div>`;
  }

  function productGrid(count = 6) {
    return repeatHtml(count, () => `
      <div class="skeleton-product-card" aria-hidden="true">
        <div class="skeleton-shimmer skeleton-product-media"></div>
        <div class="skeleton-product-body">
          <div class="skeleton-shimmer skeleton-title" style="width: 72%; height: 15px; margin-bottom: 2px;"></div>
          <div class="skeleton-shimmer skeleton-line skeleton-w-90"></div>
          <div class="skeleton-shimmer skeleton-line skeleton-w-60"></div>
          <div class="skeleton-product-meta">
            <div class="skeleton-shimmer skeleton-line skeleton-w-45" style="height: 12px;"></div>
            <div class="skeleton-shimmer skeleton-line skeleton-w-30" style="height: 12px;"></div>
          </div>
        </div>
      </div>
    `);
  }

  function ordersList(count = 3) {
    const cards = repeatHtml(count, () => `
      <div class="skeleton-order-card" aria-hidden="true">
        <div class="skeleton-order-header">
          <div class="skeleton-order-title-col">
            <div class="skeleton-shimmer skeleton-line skeleton-w-45" style="height: 15px;"></div>
            <div class="skeleton-shimmer skeleton-line skeleton-w-70"></div>
          </div>
          <div class="skeleton-shimmer skeleton-pill" style="width: 78px; height: 26px;"></div>
        </div>
        <div class="skeleton-order-items">
          <div class="skeleton-order-item-row">
            <div class="skeleton-shimmer skeleton-line skeleton-w-60"></div>
            <div class="skeleton-shimmer skeleton-line skeleton-w-30" style="max-width: 48px;"></div>
          </div>
          <div class="skeleton-order-item-row">
            <div class="skeleton-shimmer skeleton-line skeleton-w-45"></div>
            <div class="skeleton-shimmer skeleton-line skeleton-w-30" style="max-width: 42px;"></div>
          </div>
        </div>
        <div class="skeleton-order-footer">
          <div class="skeleton-shimmer skeleton-line skeleton-w-45"></div>
          <div class="skeleton-shimmer skeleton-line skeleton-w-30" style="height: 16px; max-width: 74px;"></div>
        </div>
      </div>
    `);
    return `<div class="skeleton-orders-stack">${cards}</div>`;
  }

  function bindImagePreloaders(root = document, selector = '[data-media-preloader]') {
    if (!root || typeof root.querySelectorAll !== 'function') return;
    root.querySelectorAll(selector).forEach((frame) => {
      const img = frame.querySelector('img');
      if (!img) return;
      if (img.complete) {
        frame.classList.remove('is-media-loading');
        frame.classList.add('is-media-ready');
        return;
      }
      frame.classList.add('is-media-loading');
      frame.classList.remove('is-media-ready');
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        frame.classList.remove('is-media-loading');
        frame.classList.add('is-media-ready');
      };
      img.addEventListener('load', finish, { once: true });
      img.addEventListener('error', finish, { once: true });
      setTimeout(finish, 6000);
    });
  }

  function geoGateBody() {
    return `
      <div class="skeleton-geo-body" aria-hidden="true">
        <div class="skeleton-shimmer skeleton-title skeleton-geo-title"></div>
        <div class="skeleton-shimmer skeleton-line skeleton-w-95"></div>
        <div class="skeleton-shimmer skeleton-line skeleton-w-80"></div>
        <div class="skeleton-geo-actions">
          <div class="skeleton-shimmer skeleton-pill skeleton-geo-btn"></div>
        </div>
      </div>
    `;
  }

  function dialogBody() {
    return `
      <div class="skeleton-dialog-body" aria-hidden="true">
        <div class="skeleton-shimmer skeleton-title skeleton-w-70"></div>
        <div class="skeleton-shimmer skeleton-line skeleton-w-95"></div>
        <div class="skeleton-shimmer skeleton-line skeleton-w-90"></div>
        <div class="skeleton-shimmer skeleton-line skeleton-w-60"></div>
        <div class="skeleton-shimmer skeleton-pill skeleton-geo-btn"></div>
      </div>
    `;
  }

  function landingBoot() {
    return `
      <div class="skeleton-landing-boot" aria-hidden="true">
        <div class="canvas-container skeleton-landing-hero">
          <div class="skeleton-landing-copy">
            <div class="skeleton-shimmer skeleton-title skeleton-landing-h1"></div>
            <div class="skeleton-shimmer skeleton-title skeleton-w-80"></div>
            <div class="skeleton-shimmer skeleton-line skeleton-w-95"></div>
            <div class="skeleton-shimmer skeleton-line skeleton-w-90"></div>
            <div class="skeleton-shimmer skeleton-line skeleton-w-70"></div>
            <div class="skeleton-landing-pills">
              <div class="skeleton-shimmer skeleton-pill skeleton-landing-cta"></div>
              <div class="skeleton-shimmer skeleton-pill skeleton-landing-cta-sm"></div>
            </div>
            <div class="skeleton-landing-metrics">
              <div class="skeleton-shimmer skeleton-landing-metric"></div>
              <div class="skeleton-shimmer skeleton-landing-metric"></div>
              <div class="skeleton-shimmer skeleton-landing-metric"></div>
            </div>
          </div>
          <div class="skeleton-shimmer skeleton-rect skeleton-landing-media"></div>
        </div>
        <div class="canvas-container skeleton-landing-bento">
          <div class="skeleton-shimmer skeleton-rect skeleton-landing-bento-wide"></div>
          <div class="skeleton-shimmer skeleton-rect skeleton-landing-bento-card"></div>
          <div class="skeleton-shimmer skeleton-rect skeleton-landing-bento-card"></div>
        </div>
      </div>
    `;
  }

  function privacyBoot() {
    return `
      <div class="skeleton-privacy-boot" aria-hidden="true">
        <div class="skeleton-shimmer skeleton-pill skeleton-w-30"></div>
        <div class="skeleton-shimmer skeleton-title skeleton-w-80"></div>
        <div class="skeleton-shimmer skeleton-line skeleton-w-95"></div>
        <div class="skeleton-shimmer skeleton-line skeleton-w-70"></div>
        ${rowCard(3)}
      </div>
    `;
  }

  return {
    rowCard,
    categoryGrid,
    filterPills,
    productGrid,
    ordersList,
    geoGateBody,
    dialogBody,
    landingBoot,
    privacyBoot,
    bindImagePreloaders
  };
})();

/**
 * Unified Customer Session & Local Storage Isolation Helper (Landing + Shop)
 * Ensures clean single-account boundaries across logout, session loss, and tab switches.
 */
const FreshMarketSessionStorage = (() => {
  const AUTH_KEY = 'freshmarket_customer_auth';
  const SESSION_OWNER_KEY = 'freshmarket_session_owner';
  const SHARED_PROFILE_AND_LEGACY_KEYS = [
    'freshmarket_user_profile',
    'freshmarket_cart_synced_user',
    'freshmarket_session_owner',
    'freshmarket_customer_phone',
    'freshmarket_customer_messenger',
    'freshmarket_customer_address',
    'freshmarket_customer_address_name',
    'freshmarket_default_address',
    'freshmarket_recent_addresses',
    'freshmarket_replacement_policy',
    'freshmarket_last_order_timestamp',
    'freshmarket_last_oauth_provider',
    'freshmarket_pending_sync_orders',
    'freshmarket_my_orders'
  ];
  const CART_KEYS = [
    'freshmarket_cart',
    'freshmarket_cart_updated_at'
  ];

  function safeStorageGet(key) {
    try {
      return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
    } catch (_) {
      return null;
    }
  }

  function safeStorageSet(key, val) {
    try {
      if (typeof localStorage !== 'undefined') localStorage.setItem(key, val);
    } catch (_) {}
  }

  function safeStorageRemove(key) {
    try {
      if (typeof localStorage !== 'undefined') localStorage.removeItem(key);
    } catch (_) {}
  }

  function getOrdersKey(userId) {
    return userId ? `freshmarket_my_orders_${userId}` : null;
  }

  function getRecentAddressesKey(userId) {
    return userId ? `freshmarket_recent_addresses_${userId}` : null;
  }

  function getLastOrderTimestampKey(userId) {
    return userId ? `freshmarket_last_order_ts_${userId}` : null;
  }

  function getSessionOwner() {
    return safeStorageGet(SESSION_OWNER_KEY) || null;
  }

  function setSessionOwner(userId) {
    if (userId) {
      safeStorageSet(SESSION_OWNER_KEY, String(userId));
    } else {
      safeStorageRemove(SESSION_OWNER_KEY);
    }
  }

  function getAuthSessionInfo() {
    try {
      const raw = safeStorageGet(AUTH_KEY);
      if (!raw) return { hasSession: false, userId: null, user: null };
      const parsed = JSON.parse(raw);
      const user = parsed?.user || parsed?.currentSession?.user || null;
      const userId = user?.id || null;
      const hasToken = Boolean(parsed?.access_token || parsed?.currentSession?.access_token || userId);
      return {
        hasSession: Boolean(hasToken && userId),
        userId,
        user
      };
    } catch (_) {
      return { hasSession: false, userId: null, user: null };
    }
  }

  function pruneToPendingOnly(ordersKey, ownerUserId) {
    if (!ordersKey || !ownerUserId) return;
    try {
      const raw = safeStorageGet(ordersKey);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        safeStorageRemove(ordersKey);
        return;
      }
      const pendingOnly = parsed.filter((o) => o && o.sync_status === 'pending_sync' && o.user_id === ownerUserId);
      if (pendingOnly.length > 0) {
        safeStorageSet(ordersKey, JSON.stringify(pendingOnly.slice(0, 15)));
      } else {
        safeStorageRemove(ordersKey);
      }
    } catch (_) {
      safeStorageRemove(ordersKey);
    }
  }

  function clearCustomerData({ removeAuth = false, explicitLogout = false, userId = null, clearCart = true } = {}) {
    const resolvedOwner = userId || getSessionOwner() || getAuthSessionInfo().userId;

    SHARED_PROFILE_AND_LEGACY_KEYS.forEach((k) => safeStorageRemove(k));
    if (clearCart) {
      CART_KEYS.forEach((k) => safeStorageRemove(k));
    }
    if (removeAuth) {
      safeStorageRemove(AUTH_KEY);
    }

    if (resolvedOwner) {
      const recentKey = getRecentAddressesKey(resolvedOwner);
      const tsKey = getLastOrderTimestampKey(resolvedOwner);
      const ordersKey = getOrdersKey(resolvedOwner);
      if (recentKey) safeStorageRemove(recentKey);
      if (tsKey) safeStorageRemove(tsKey);

      if (ordersKey) {
        if (explicitLogout) {
          safeStorageRemove(ordersKey);
        } else {
          pruneToPendingOnly(ordersKey, resolvedOwner);
        }
      }
    }

    // Defensive cleanup of any orphaned non-pending recent address / timestamp / order keys
    if (explicitLogout && typeof localStorage !== 'undefined') {
      try {
        Object.keys(localStorage).forEach((k) => {
          if (
            k.startsWith('freshmarket_recent_addresses_') ||
            k.startsWith('freshmarket_last_order_ts_') ||
            (resolvedOwner ? k === getOrdersKey(resolvedOwner) : k.startsWith('freshmarket_my_orders_'))
          ) {
            safeStorageRemove(k);
          }
        });
      } catch (_) {}
    }
  }

  return {
    AUTH_KEY,
    SESSION_OWNER_KEY,
    getOrdersKey,
    getRecentAddressesKey,
    getLastOrderTimestampKey,
    getSessionOwner,
    setSessionOwner,
    getAuthSessionInfo,
    clearCustomerData
  };
})();

/**
 * Authoritative Market Time & Delivery Schedule Calculator (Asia/Phnom_Penh, UTC+7)
 * Uses UTC arithmetic only (never getTimezoneOffset() + toISOString()) so results are
 * identical across any browser/device timezone (UTC, UTC+3, UTC+7, UTC-5, etc.).
 */
const FreshMarketMarketTime = (() => {
  const MARKET_TIMEZONE = 'Asia/Phnom_Penh';
  const MARKET_OFFSET_MS = 7 * 3600000;

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function parseTimeHHMM(timeStr, defaultHour = 23, defaultMinute = 0) {
    let hour = defaultHour;
    let minute = defaultMinute;
    const raw = String(timeStr || '').trim();
    if (raw.includes(':')) {
      const parts = raw.split(':');
      const h = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10);
      if (Number.isFinite(h) && h >= 0 && h <= 23) hour = h;
      if (Number.isFinite(m) && m >= 0 && m <= 59) minute = m;
    }
    return {
      hour,
      minute,
      totalMins: hour * 60 + minute,
      normalized: `${pad2(hour)}:${pad2(minute)}`
    };
  }

  function parseCutoffTime(cutoffTimeStr = '23:00') {
    return parseTimeHHMM(cutoffTimeStr, 23, 0);
  }

  function isInNightWindow(totalMins, cutoffMins, reopenMins) {
    if (cutoffMins > reopenMins) {
      return totalMins >= cutoffMins || totalMins < reopenMins;
    }
    if (cutoffMins < reopenMins) {
      return totalMins >= cutoffMins && totalMins < reopenMins;
    }
    return false;
  }

  function getMarketParts(nowMs = Date.now(), clockOffsetMs = 0) {
    const baseMs = Number.isFinite(nowMs) ? nowMs : Date.now();
    const offset = Number.isFinite(clockOffsetMs) ? clockOffsetMs : 0;
    const mkt = new Date(baseMs + offset + MARKET_OFFSET_MS);
    const year = mkt.getUTCFullYear();
    const month = mkt.getUTCMonth() + 1;
    const day = mkt.getUTCDate();
    const hour = mkt.getUTCHours();
    const minute = mkt.getUTCMinutes();
    const second = mkt.getUTCSeconds();
    const dateStr = `${year}-${pad2(month)}-${pad2(day)}`;
    const yymmdd = `${String(year).slice(-2)}${pad2(month)}${pad2(day)}`;
    return {
      year,
      month,
      day,
      hour,
      minute,
      second,
      totalMins: hour * 60 + minute,
      dateStr,
      yymmdd
    };
  }

  function addDaysToIsoDate(isoDate, days) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || '').trim());
    if (!match) return '';
    const d = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]) + Number(days || 0)));
    return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
  }

  function computeSchedule({ nowMs = Date.now(), clockOffsetMs = 0, cutoffTimeStr = '23:00', reopenTimeStr = '05:00', serverSchedule = null } = {}) {
    const effectiveCutoff = (serverSchedule && serverSchedule.cutoff_time) ? serverSchedule.cutoff_time : cutoffTimeStr;
    const effectiveReopen = (serverSchedule && serverSchedule.reopen_time) ? serverSchedule.reopen_time : reopenTimeStr;
    const cutoff = parseTimeHHMM(effectiveCutoff, 23, 0);
    const reopen = parseTimeHHMM(effectiveReopen, 5, 0);
    const parts = getMarketParts(nowMs, clockOffsetMs);
    const isNightCutoff = isInNightWindow(parts.totalMins, cutoff.totalMins, reopen.totalMins);
    const nextDeliveryDate = addDaysToIsoDate(parts.dateStr, parts.totalMins >= cutoff.totalMins ? 2 : 1);

    return {
      marketTimezone: MARKET_TIMEZONE,
      cutoffTime: cutoff.normalized,
      reopenTime: reopen.normalized,
      marketDate: parts.dateStr,
      yymmdd: parts.yymmdd,
      marketHour: parts.hour,
      marketMinute: parts.minute,
      isNightCutoff,
      nextDeliveryDate
    };
  }

  function formatDeliveryDateLabel(isoDateStr, localeCode = 'ru-RU') {
    const clean = String(isoDateStr || '').trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) return clean;
    try {
      const anchor = new Date(`${clean}T00:00:00+07:00`);
      return anchor.toLocaleDateString(localeCode, {
        day: 'numeric',
        month: 'long',
        timeZone: MARKET_TIMEZONE
      });
    } catch (_) {
      return new Date(`${clean}T00:00:00Z`).toLocaleDateString(localeCode, {
        day: 'numeric',
        month: 'long',
        timeZone: 'UTC'
      });
    }
  }

  return {
    MARKET_TIMEZONE,
    MARKET_OFFSET_MS,
    parseTimeHHMM,
    parseCutoffTime,
    isInNightWindow,
    getMarketParts,
    addDaysToIsoDate,
    computeSchedule,
    formatDeliveryDateLabel
  };
})();

const FreshMarketServiceConfig = (() => {
  const CONFIG_CACHE_KEY = 'freshmarket_service_config_v1';
  const CONFIG_CACHE_TTL_MS = 24 * 3600 * 1000;
  let cachedConfig = null;
  let hasCacheHit = false;
  let activeFetchPromise = null;

  function readCachedConfig() {
    if (cachedConfig) return cachedConfig;
    try {
      const raw = localStorage.getItem(CONFIG_CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.data && typeof parsed.data === 'object') {
        const age = Date.now() - Number(parsed.ts || 0);
        if (age >= 0 && age <= CONFIG_CACHE_TTL_MS) {
          cachedConfig = normalizeConfig(parsed.data);
          hasCacheHit = true;
          return cachedConfig;
        }
      }
    } catch (_) { }
    return null;
  }

  function writeCachedConfig(cfg) {
    if (!cfg || typeof cfg !== 'object') return;
    try {
      localStorage.setItem(CONFIG_CACHE_KEY, JSON.stringify({ ts: Date.now(), data: cfg }));
    } catch (_) { }
  }

  function hasCachedConfig() {
    return hasCacheHit || Boolean(readCachedConfig());
  }

  function getActiveConfig() {
    return cachedConfig || readCachedConfig();
  }
  function formatCompactNumber(val, fallback = 0) {
    const num = Number(val);
    const safe = (Number.isFinite(num) && num >= 0) ? num : fallback;
    return Number.isInteger(safe) ? String(safe) : Number(safe.toFixed(2)).toString();
  }

  function formatShortUsd(val, fallback = 0) {
    const num = Number(val);
    const safe = (Number.isFinite(num) && num >= 0) ? num : fallback;
    return Number.isInteger(safe) ? `$${safe}` : `$${safe.toFixed(2)}`;
  }

  function formatFixedUsd(val, fallback = 0) {
    const num = Number(val);
    const safe = (Number.isFinite(num) && num >= 0) ? num : fallback;
    return `$${safe.toFixed(2)}`;
  }

  function formatRawUsd(val, fallback = 0) {
    const num = Number(val);
    const safe = (Number.isFinite(num) && num >= 0) ? num : fallback;
    return Number.isInteger(safe) ? String(safe) : safe.toFixed(2);
  }

  function formatDeliveryWindow(rawVal, fallback = '09:00–12:00') {
    if (!rawVal) return fallback;
    if (typeof rawVal === 'object') {
      const start = String(rawVal.start || '').trim();
      const end = String(rawVal.end || '').trim();
      if (start && end) return `${start}–${end}`;
      return fallback;
    }
    const str = String(rawVal).trim();
    if (!str) return fallback;
    if (str.startsWith('{')) {
      try {
        const parsed = JSON.parse(str);
        if (parsed && typeof parsed === 'object') {
          const start = String(parsed.start || '').trim();
          const end = String(parsed.end || '').trim();
          if (start && end) return `${start}–${end}`;
        }
      } catch (_) { }
      return fallback;
    }
    return str;
  }

  function normalizeConfig(raw = {}) {
    const zonesRaw = (raw && raw.zones && typeof raw.zones === 'object') ? raw.zones : {};
    const schedule = (raw && raw.schedule && typeof raw.schedule === 'object') ? raw.schedule : null;

    const minNum = raw && raw.min_order_usd !== undefined ? Number(raw.min_order_usd) : 10;
    const feeNum = raw && raw.service_fee_percent !== undefined ? Number(raw.service_fee_percent) : 10;
    const khrNum = raw && raw.khr_rate !== undefined ? Number(raw.khr_rate) : 4000;
    const z1Num = zonesRaw.zone_1 !== undefined ? Number(zonesRaw.zone_1) : Number(DELIVERY_ZONES.zone_1.fee || 1);
    const z2Num = zonesRaw.zone_2 !== undefined ? Number(zonesRaw.zone_2) : Number(DELIVERY_ZONES.zone_2.fee || 2);
    const z3Num = zonesRaw.zone_3 !== undefined ? Number(zonesRaw.zone_3) : Number(DELIVERY_ZONES.zone_3.fee || 3.5);

    const cutoff = (raw && raw.cutoff_time) || (schedule && schedule.cutoff_time) || '23:00';
    const reopen = (raw && raw.reopen_time) || (schedule && schedule.reopen_time) || '05:00';
    const deliveryWindow = formatDeliveryWindow(raw && raw.delivery_window, '09:00–12:00');
    const paymentMethods = (raw && raw.payment_methods) || '';

    return {
      min_order_usd: (Number.isFinite(minNum) && minNum >= 0) ? minNum : 10,
      service_fee_percent: (Number.isFinite(feeNum) && feeNum >= 0) ? feeNum : 10,
      khr_rate: (Number.isFinite(khrNum) && khrNum > 0) ? khrNum : 4000,
      cutoff_time: String(cutoff).trim() || '23:00',
      reopen_time: String(reopen).trim() || '05:00',
      delivery_window: deliveryWindow,
      payment_methods: String(paymentMethods || ''),
      zones: {
        zone_1: (Number.isFinite(z1Num) && z1Num >= 0) ? z1Num : 1.00,
        zone_2: (Number.isFinite(z2Num) && z2Num >= 0) ? z2Num : 2.00,
        zone_3: (Number.isFinite(z3Num) && z3Num >= 0) ? z3Num : 3.50
      },
      schedule
    };
  }

  function buildRuntimeTokens(cfg) {
    const c = normalizeConfig(cfg);
    return {
      fee: formatCompactNumber(c.service_fee_percent, 10),
      cutoff: c.cutoff_time,
      reopen: c.reopen_time,
      window: c.delivery_window,
      min: formatShortUsd(c.min_order_usd, 10),
      min_raw: formatRawUsd(c.min_order_usd, 10),
      z1: formatShortUsd(c.zones.zone_1, 1),
      z2: formatShortUsd(c.zones.zone_2, 2),
      z3: formatShortUsd(c.zones.zone_3, 3.5),
      z1d: formatFixedUsd(c.zones.zone_1, 1),
      z2d: formatFixedUsd(c.zones.zone_2, 2),
      z3d: formatFixedUsd(c.zones.zone_3, 3.5),
      z1_raw: formatRawUsd(c.zones.zone_1, 1),
      z2_raw: formatRawUsd(c.zones.zone_2, 2),
      z3_raw: formatRawUsd(c.zones.zone_3, 3.5),
      khr_rate: String(Math.round(c.khr_rate))
    };
  }

  function applyConfig(rawConfig, options = {}) {
    const cfg = normalizeConfig(rawConfig);
    cachedConfig = cfg;
    if (options.persist !== false) {
      writeCachedConfig(cfg);
    }
    if (typeof DELIVERY_ZONES === 'object') {
      DELIVERY_ZONES.zone_1.fee = cfg.zones.zone_1;
      DELIVERY_ZONES.zone_2.fee = cfg.zones.zone_2;
      DELIVERY_ZONES.zone_3.fee = cfg.zones.zone_3;
    }
    if (cfg.schedule && typeof cfg.schedule.server_now_ms === 'number' && Number.isFinite(cfg.schedule.server_now_ms)) {
      if (typeof window !== 'undefined') {
        window._freshMarketClockOffsetMs = cfg.schedule.server_now_ms - Date.now();
      }
    }
    const tokens = buildRuntimeTokens(cfg);
    if (typeof window !== 'undefined') {
      window.__freshMarketRuntimeTokens = tokens;
      if (window.i18n && typeof window.i18n.setRuntimeTokens === 'function') {
        window.i18n.setRuntimeTokens(tokens, options.reRender !== false);
      }
      if (options.emit !== false && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
        window.dispatchEvent(new CustomEvent('freshmarket:serviceconfig', { detail: cfg }));
      }
    }
    return cfg;
  }

  async function fetchConfig(sb = null) {
    if (activeFetchPromise && !sb) {
      return activeFetchPromise;
    }
    const run = async () => {
      if (sb && typeof sb.rpc === 'function') {
        try {
          const { data, error } = await sb.rpc('get_service_config');
          if (!error && data && typeof data === 'object') {
            return applyConfig(data);
          }
        } catch (_) { }
      }

      const baseUrl = (typeof window !== 'undefined' && window.FreshMarketConfig && window.FreshMarketConfig.SUPABASE_URL) || '';
      const anonKey = (typeof window !== 'undefined' && window.FreshMarketConfig && window.FreshMarketConfig.SUPABASE_ANON_KEY) || '';
      if (!baseUrl || !anonKey || typeof fetch !== 'function') return null;

      const headers = {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
        'Content-Type': 'application/json'
      };

      try {
        const rpcResp = await fetch(`${baseUrl}/rest/v1/rpc/get_service_config`, {
          method: 'POST',
          headers,
          body: '{}',
          cache: 'no-store'
        });
        if (rpcResp.ok) {
          const data = await rpcResp.json();
          if (data && typeof data === 'object') {
            return applyConfig(data);
          }
        }
      } catch (_) { }

      // Graceful fallback if get_service_config migration is not deployed yet
      try {
        const [settingsResp, schedResp] = await Promise.all([
          fetch(`${baseUrl}/rest/v1/service_settings?select=key,value`, { headers, cache: 'no-store' }),
          fetch(`${baseUrl}/rest/v1/rpc/get_delivery_schedule`, { method: 'POST', headers, body: '{}', cache: 'no-store' })
        ]);
        const fallbackRaw = {};
        if (settingsResp.ok) {
          const rows = await settingsResp.json();
          if (Array.isArray(rows)) {
            for (const row of rows) {
              if (row.key === 'khr_rate' && row.value) {
                const rate = typeof row.value === 'object' ? Number(row.value.rate) : Number(row.value);
                if (Number.isFinite(rate) && rate > 0) fallbackRaw.khr_rate = rate;
              } else if (row.key === 'service_rules' && row.value && typeof row.value === 'object') {
                Object.assign(fallbackRaw, row.value);
              }
            }
          }
        }
        if (schedResp.ok) {
          const sched = await schedResp.json();
          if (sched && typeof sched === 'object') {
            fallbackRaw.schedule = sched;
          }
        }
        if (Object.keys(fallbackRaw).length > 0) {
          return applyConfig(fallbackRaw);
        }
      } catch (_) { }

      return null;
    };

    const p = run().finally(() => {
      if (activeFetchPromise === p) {
        activeFetchPromise = null;
      }
    });
    if (!sb) activeFetchPromise = p;
    return p;
  }

  function preload() {
    const cached = readCachedConfig();
    if (cached) {
      applyConfig(cached, { reRender: false, persist: false, emit: false });
      // Stale-while-revalidate quietly in the background
      fetchConfig().catch(() => { });
      return Promise.resolve(cached);
    }

    const isLandingPage = typeof window !== 'undefined'
      && /\/(index\.html)?$/i.test(window.location?.pathname || '')
      && !/\/(admin|shop)\//i.test(window.location?.pathname || '');
    if (isLandingPage && typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.classList.add('config-boot-pending');
      setTimeout(() => {
        if (document.documentElement) {
          document.documentElement.classList.remove('config-boot-pending');
        }
      }, 1500);
    }

    return fetchConfig().finally(() => {
      if (isLandingPage && typeof document !== 'undefined' && document.documentElement) {
        document.documentElement.classList.remove('config-boot-pending');
      }
    });
  }

  return {
    normalizeConfig,
    buildRuntimeTokens,
    applyConfig,
    fetchConfig,
    getActiveConfig,
    hasCachedConfig,
    preload
  };
})();

if (typeof window !== 'undefined') {
  window.FreshMarketConfig = Object.freeze({
    SUPABASE_URL: 'https://qifazsptdgcskrchfocc.supabase.co',
    SUPABASE_ANON_KEY: 'sb_publishable_N0kYhX05rgDeXuh9B6DgNg_Fese__Pg'
  });
  window.DEFAULT_SUPABASE_URL = window.FreshMarketConfig.SUPABASE_URL;
  window.DEFAULT_SUPABASE_KEY = window.FreshMarketConfig.SUPABASE_ANON_KEY;
  window.FreshMarketToast = FreshMarketToast;
  window.FreshMarketSkeletons = FreshMarketSkeletons;
  window.FreshMarketSessionStorage = FreshMarketSessionStorage;
  window.FreshMarketMarketTime = FreshMarketMarketTime;
  window.FreshMarketServiceConfig = FreshMarketServiceConfig;
  FreshMarketServiceConfig.preload();
  window.sanitizeUrl = sanitizeUrl;
  window.escapeHtml = escapeHtml;
  window.generateUUID = generateUUID;
  window.DELIVERY_ZONES = DELIVERY_ZONES;
  window.calculateOrderTotals = calculateOrderTotals;
  window.MARKET_COORDS = MARKET_COORDS;
  window.calculateDistanceKm = calculateDistanceKm;
  window.calculateServerCompatibleDistanceKm = calculateServerCompatibleDistanceKm;
  window.getDeliveryZoneByDistance = getDeliveryZoneByDistance;
  window.extractCoordsFromText = extractCoordsFromText;
  window.reverseGeocodeCoords = reverseGeocodeCoords;
  window.calculateRoadDistanceAndRoute = calculateRoadDistanceAndRoute;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    FreshMarketToast,
    FreshMarketSkeletons,
    FreshMarketSessionStorage,
    FreshMarketMarketTime,
    FreshMarketServiceConfig,
    sanitizeUrl,
    escapeHtml,
    generateUUID,
    DELIVERY_ZONES,
    calculateOrderTotals,
    MARKET_COORDS,
    calculateDistanceKm,
    calculateServerCompatibleDistanceKm,
    getDeliveryZoneByDistance,
    extractCoordsFromText,
    reverseGeocodeCoords,
    calculateRoadDistanceAndRoute
  };
}
