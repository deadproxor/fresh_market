/**
 * FreshMarket - Landing Page Interactive Controller (landing.js)
 * Architecture: Pure Vanilla JS + Leaflet Map + Ambient Parallax
 */

// 1. Immediate OAuth Auto-Forward: If auth tokens arrive at landing, seamlessly forward to shop
(function () {
  var h = window.location.hash || '';
  var s = window.location.search || '';
  if (h.indexOf('access_token') !== -1 || h.indexOf('error') !== -1 || s.indexOf('code=') !== -1 || s.indexOf('error=') !== -1) {
    window.location.replace('shop/' + s + h);
  }
})();

document.addEventListener('DOMContentLoaded', function () {
  var bootSkeletonEl = document.getElementById('landingBootSkeleton');
  var rootEl = document.documentElement;
  var hasPendingBoot = rootEl && (
    rootEl.classList.contains('i18n-boot-pending') ||
    rootEl.classList.contains('config-boot-pending')
  );
  if (hasPendingBoot && bootSkeletonEl && window.FreshMarketSkeletons && typeof window.FreshMarketSkeletons.landingBoot === 'function') {
    bootSkeletonEl.innerHTML = window.FreshMarketSkeletons.landingBoot();
    bootSkeletonEl.style.display = 'block';
  }

  // 0. Bind shimmer preloaders for landing photos still downloading
  if (window.FreshMarketSkeletons && typeof window.FreshMarketSkeletons.bindImagePreloaders === 'function') {
    window.FreshMarketSkeletons.bindImagePreloaders(document);
  }

  // 1. Interactive Receipt Calculator Logic
  var calcStallProduce = document.getElementById('calcStallProduce');
  var calcBuyerFee = document.getElementById('calcBuyerFee');
  var calcDeliveryFee = document.getElementById('calcDeliveryFee');
  var calcTotal = document.getElementById('calcTotal');
  var calcKhrEquivalent = document.getElementById('calcKhrEquivalent');
  var zoneButtons = document.querySelectorAll('.calc-zone-btn');

  var produceAmount = 18.50;
  var feeRate = 0.10;
  var khrRate = 4000;
  var activeDeliveryFee = 1.00;

  function updateCalculator() {
    var buyerFee = produceAmount * feeRate;
    var total = produceAmount + buyerFee + activeDeliveryFee;
    var totalKhr = Math.round(total * khrRate);

    if (calcStallProduce) calcStallProduce.textContent = '$' + produceAmount.toFixed(2);
    if (calcBuyerFee) calcBuyerFee.textContent = '+$' + buyerFee.toFixed(2);
    if (calcDeliveryFee) calcDeliveryFee.textContent = '+$' + activeDeliveryFee.toFixed(2);
    if (calcTotal) calcTotal.textContent = '$' + total.toFixed(2);
    if (calcKhrEquivalent) calcKhrEquivalent.textContent = '≈ ' + totalKhr.toLocaleString('en-US') + ' ៛';
  }

  function applyLandingServiceConfig(cfg) {
    if (!cfg || typeof cfg !== 'object') return;
    if (typeof cfg.service_fee_percent === 'number' && cfg.service_fee_percent >= 0) {
      feeRate = cfg.service_fee_percent / 100.0;
    }
    if (typeof cfg.khr_rate === 'number' && cfg.khr_rate > 0) {
      khrRate = cfg.khr_rate;
    }
    if (cfg.zones && typeof cfg.zones === 'object') {
      zoneButtons.forEach(function (btn) {
        var z = String(btn.dataset.zone || '');
        var key = 'zone_' + z;
        if (cfg.zones[key] !== undefined && Number.isFinite(Number(cfg.zones[key]))) {
          var feeVal = Number(cfg.zones[key]);
          btn.dataset.fee = feeVal.toFixed(2);
          if (btn.classList.contains('active')) {
            activeDeliveryFee = feeVal;
          }
        }
      });
      document.querySelectorAll('.zone-interactive-row[data-zone]').forEach(function (row) {
        var z = String(row.dataset.zone || '');
        var key = 'zone_' + z;
        var rateEl = row.querySelector('.zir-rate');
        if (rateEl && cfg.zones[key] !== undefined && Number.isFinite(Number(cfg.zones[key]))) {
          rateEl.textContent = '$' + Number(cfg.zones[key]).toFixed(2);
        }
      });
    }
    updateCalculator();
    applyLandingDynamicI18n();
  }

  zoneButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      zoneButtons.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      activeDeliveryFee = parseFloat(btn.dataset.fee) || 1.00;
      updateCalculator();
    });
  });

  // Initial calculation
  updateCalculator();

  // 2. Live Ambient Leaflet Map Controller
  var HUB_COORDS = [10.6120, 104.1780]; // Market Hub location

  // Parallax Configuration: tweak amplitude and viewport progress pivot
  var MAP_PARALLAX_CONFIG = {
    amplitude: 180,       // Total vertical travel distance in pixels
    centerProgress: 0.7   // Viewport scroll pivot (0.0 = bottom entry, 0.5 = middle, 1.0 = top exit)
  };

  var liveMap = null;
  var zoneCircles = {};

  // Dynamic Framer: aligns HUB_COORDS to the exact center of .map-visual-pane (col-7)
  function getFramerCamera(customZoom) {
    var visualPane = document.querySelector('.map-visual-pane');
    var mapEl = document.getElementById('liveLeafletMap');
    var mapWrapper = document.querySelector('.unified-map-wrapper');
    var zoom = (typeof customZoom === 'number') ? customZoom : (window.innerWidth > 1080 ? 13.0 : 11.5);

    if (!visualPane || !mapEl || !liveMap || window.innerWidth <= 1080) {
      return { center: HUB_COORDS, zoom: zoom };
    }

    var vRect = visualPane.getBoundingClientRect();
    var refRect = mapWrapper ? mapWrapper.getBoundingClientRect() : mapEl.getBoundingClientRect();
    var targetContainerX = (vRect.left - refRect.left) + (vRect.width / 2);
    var targetContainerY = (vRect.top - refRect.top) + (vRect.height / 2);

    var containerCenterX = refRect.width / 2;
    var containerCenterY = refRect.height / 2;

    var offsetX = targetContainerX - containerCenterX;
    var offsetY = targetContainerY - containerCenterY;

    var hubWorldPoint = liveMap.project(HUB_COORDS, zoom);
    var targetWorldPoint = L.point(hubWorldPoint.x - offsetX, hubWorldPoint.y - offsetY);
    var targetLatLng = liveMap.unproject(targetWorldPoint, zoom);

    return {
      center: targetLatLng,
      zoom: zoom
    };
  }

  var mapContainer = document.getElementById('liveLeafletMap');
  if (mapContainer && typeof L !== 'undefined') {
    liveMap = L.map('liveLeafletMap', {
      center: HUB_COORDS,
      zoom: 12.3,
      zoomSnap: 0.1,
      zoomDelta: 0.5,
      zoomControl: false,
      attributionControl: true,
      scrollWheelZoom: false,
      touchZoom: false,
      dragging: true,
      doubleClickZoom: false
    });

    // Set initial camera to center hub in col-7
    var initialCam = getFramerCamera();
    liveMap.setView(initialCam.center, initialCam.zoom);

    // OpenStreetMap Tile Layer (Muted Pastel Theme via CSS)
    var mapUnderlayEl = document.getElementById('unifiedMapUnderlay');
    var osmTiles = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      subdomains: ['a', 'b', 'c'],
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'
    });
    if (mapUnderlayEl) {
      mapUnderlayEl.classList.add('is-media-loading');
      var finishMapPreloader = function () {
        mapUnderlayEl.classList.remove('is-media-loading');
        mapUnderlayEl.classList.add('is-media-ready');
      };
      osmTiles.once('load', finishMapPreloader);
      setTimeout(finishMapPreloader, 4000);
    }
    osmTiles.addTo(liveMap);

    // Concentric delivery zones (1000m, 3000m, 6000m)
    zoneCircles = {
      3: L.circle(HUB_COORDS, {
        radius: 6000,
        color: '#059669',
        dashArray: '6, 6',
        weight: 1.5,
        fillColor: '#059669',
        fillOpacity: 0.03
      }).addTo(liveMap),
      2: L.circle(HUB_COORDS, {
        radius: 3000,
        color: '#059669',
        dashArray: '5, 5',
        weight: 1.5,
        fillColor: '#059669',
        fillOpacity: 0.07
      }).addTo(liveMap),
      1: L.circle(HUB_COORDS, {
        radius: 1000,
        color: '#059669',
        weight: 2,
        fillColor: '#059669',
        fillOpacity: 0.16
      }).addTo(liveMap)
    };

    // Center Market Hub Marker with pulse animation
    var initialHubLabel = (window.i18n && window.i18n.isReady)
      ? window.i18n.t('landing.zones.hub_marker_label')
      : 'Market Hub • 5 AM';
    if (!initialHubLabel || initialHubLabel === 'landing.zones.hub_marker_label') {
      initialHubLabel = 'Market Hub • 5 AM';
    }
    var hubIcon = L.divIcon({
      className: 'custom-hub-icon',
      html: '<div class="leaflet-hub-marker"><div class="hub-pulse-ring"></div><div class="hub-center-dot"></div><div class="hub-label-pill">🌱 <span id="landingHubMarkerLabel">' + initialHubLabel + '</span></div></div>',
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });
    L.marker(HUB_COORDS, { icon: hubIcon }).addTo(liveMap);

    // Click on circles triggers zone highlight
    Object.keys(zoneCircles).forEach(function (z) {
      var circle = zoneCircles[z];
      circle.on('click', function (e) {
        L.DomEvent.stopPropagation(e);
        highlightZone(z);
      });
      circle.on('mouseover', function () { highlightZone(z); });
    });

    // Tactile drag restriction: max 200px from calibrated home center
    var isSpringingBack = false;

    liveMap.on('drag', function () {
      if (isSpringingBack) return;
      var homeCam = getFramerCamera();
      var currentZoom = liveMap.getZoom();
      var currentCenter = liveMap.getCenter();
      var currentPoint = liveMap.project(currentCenter, currentZoom);
      var homePoint = liveMap.project(homeCam.center, currentZoom);

      var dx = currentPoint.x - homePoint.x;
      var dy = currentPoint.y - homePoint.y;
      var MAX_DRAG = 200; // 200px limit in all directions

      var clampedDx = Math.max(-MAX_DRAG, Math.min(MAX_DRAG, dx));
      var clampedDy = Math.max(-MAX_DRAG, Math.min(MAX_DRAG, dy));

      if (dx !== clampedDx || dy !== clampedDy) {
        var clampedPoint = L.point(homePoint.x + clampedDx, homePoint.y + clampedDy);
        liveMap.setView(liveMap.unproject(clampedPoint, currentZoom), currentZoom, { animate: false });
      }
    });

    // Elastic spring-back to calibrated center on mouse release
    liveMap.on('dragend', function () {
      isSpringingBack = true;
      var homeCam = getFramerCamera();
      liveMap.panTo(homeCam.center, { duration: 0.55, easeLinearity: 0.25 });
      setTimeout(function () {
        isSpringingBack = false;
      }, 600);
    });

    // Resize handler
    window.addEventListener('resize', function () {
      if (liveMap) {
        liveMap.invalidateSize();
        var cam = getFramerCamera();
        liveMap.setView(cam.center, cam.zoom);
      }
    });

    // IntersectionObserver camera choreography between Bento and Delivery Zones
    var zonesSection = document.getElementById('deliveryZones');
    if ('IntersectionObserver' in window && zonesSection) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var cam = getFramerCamera();
            liveMap.flyTo(cam.center, cam.zoom, { duration: 1.0 });
          }
        });
      }, { threshold: 0.25 });
      observer.observe(zonesSection);
    }

    // Smooth GPU Scroll Parallax for Unified Map Underlay
    var mapWrapper = document.querySelector('.unified-map-wrapper');
    var mapUnderlay = document.getElementById('unifiedMapUnderlay');
    var isParallaxTicking = false;

    function updateMapParallax() {
      if (!mapWrapper || !mapUnderlay) return;
      var rect = mapWrapper.getBoundingClientRect();
      var winH = window.innerHeight;

      if (rect.bottom > 0 && rect.top < winH) {
        var progress = (winH - rect.top) / (winH + rect.height);
        var translateY = (progress - MAP_PARALLAX_CONFIG.centerProgress) * MAP_PARALLAX_CONFIG.amplitude;
        mapUnderlay.style.transform = 'translate3d(0, ' + translateY.toFixed(1) + 'px, 0)';
      }
      isParallaxTicking = false;
    }

    window.addEventListener('scroll', function () {
      if (!isParallaxTicking) {
        requestAnimationFrame(updateMapParallax);
        isParallaxTicking = true;
      }
    }, { passive: true });

    // Initial alignment
    updateMapParallax();
  }

  var zoneRows = document.querySelectorAll('.zone-interactive-row');

  function highlightZone(zoneId) {
    if (window.innerWidth <= 1080) {
      return;
    }

    var id = parseInt(zoneId, 10);

    zoneRows.forEach(function (row) {
      var isTarget = parseInt(row.dataset.zone, 10) === id;
      row.classList.toggle('active', isTarget);
      row.setAttribute('aria-selected', isTarget ? 'true' : 'false');
    });

    if (liveMap && zoneCircles) {
      Object.keys(zoneCircles).forEach(function (z) {
        var isTarget = parseInt(z, 10) === id;
        var circle = zoneCircles[z];
        if (z === '1') {
          circle.setStyle({
            fillOpacity: isTarget ? 0.24 : 0.08,
            weight: isTarget ? 2.5 : 1.5,
            dashArray: isTarget ? null : '4, 4'
          });
        } else if (z === '2') {
          circle.setStyle({
            fillOpacity: isTarget ? 0.18 : 0.05,
            weight: isTarget ? 2.5 : 1.5,
            dashArray: isTarget ? null : '5, 5'
          });
        } else if (z === '3') {
          circle.setStyle({
            fillOpacity: isTarget ? 0.14 : 0.02,
            weight: isTarget ? 2.5 : 1.5,
            dashArray: isTarget ? null : '6, 6'
          });
        }
      });
    }
  }

  zoneRows.forEach(function (row) {
    var zoneId = row.dataset.zone;
    row.addEventListener('click', function () { highlightZone(zoneId); });
    row.addEventListener('mouseenter', function () { highlightZone(zoneId); });
    row.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        highlightZone(zoneId);
      }
    });
  });

  // 3. Customer Auth check for logout button (uses unified session cleanup)
  try {
    var sessionStorageHelper = window.FreshMarketSessionStorage;
    var btnLogout = document.getElementById('btnLandingLogout');
    var syncLandingLogoutBtn = function () {
      if (!btnLogout) return;
      var hasSession = false;
      if (sessionStorageHelper && typeof sessionStorageHelper.getAuthSessionInfo === 'function') {
        hasSession = sessionStorageHelper.getAuthSessionInfo().hasSession;
      } else {
        var rawAuth = localStorage.getItem('freshmarket_customer_auth');
        if (rawAuth) {
          var parsed = JSON.parse(rawAuth);
          hasSession = Boolean(parsed && (parsed.access_token || parsed.user));
        }
      }
      btnLogout.style.display = hasSession ? 'inline-flex' : 'none';
    };

    syncLandingLogoutBtn();
    if (btnLogout && btnLogout.style.display !== 'none') {
      btnLogout.addEventListener('click', function () {
        if (sessionStorageHelper && typeof sessionStorageHelper.clearCustomerData === 'function') {
          var info = sessionStorageHelper.getAuthSessionInfo();
          sessionStorageHelper.clearCustomerData({
            removeAuth: true,
            explicitLogout: true,
            userId: info.userId
          });
        } else {
          localStorage.removeItem('freshmarket_customer_auth');
        }
        btnLogout.style.display = 'none';
        window.location.reload();
      });
    }
    window.addEventListener('storage', function (e) {
      if (!e || e.key === 'freshmarket_customer_auth' || e.key === 'freshmarket_session_owner') {
        syncLandingLogoutBtn();
      }
    });
  } catch (err) { }

  // 4. Reactive i18n sync for document meta & Leaflet hub marker
  function applyLandingDynamicI18n() {
    if (!window.i18n || typeof window.i18n.t !== 'function') return;

    var pageTitle = window.i18n.t('landing.meta.title');
    if (pageTitle && pageTitle !== 'landing.meta.title') {
      document.title = pageTitle;
    }

    var metaDesc = document.querySelector('meta[name="description"]');
    var pageDesc = window.i18n.t('landing.meta.description');
    if (metaDesc && pageDesc && pageDesc !== 'landing.meta.description') {
      metaDesc.setAttribute('content', pageDesc);
    }

    var hubLabelEl = document.getElementById('landingHubMarkerLabel');
    var hubLabel = window.i18n.t('landing.zones.hub_marker_label');
    if (hubLabelEl && hubLabel && hubLabel !== 'landing.zones.hub_marker_label') {
      hubLabelEl.textContent = hubLabel;
    }
  }

  if (window.i18n && typeof window.i18n.onReady === 'function') {
    window.i18n.onReady(applyLandingDynamicI18n);
  }
  window.addEventListener('freshmarket:langchange', applyLandingDynamicI18n);

  // Sync live service rules, fee rate, delivery zones, and KHR rate from server config
  var cachedCfg = (window.FreshMarketServiceConfig && typeof window.FreshMarketServiceConfig.getActiveConfig === 'function')
    ? window.FreshMarketServiceConfig.getActiveConfig()
    : null;
  if (cachedCfg) {
    applyLandingServiceConfig(cachedCfg);
  }

  window.addEventListener('freshmarket:serviceconfig', function (e) {
    if (e && e.detail) {
      applyLandingServiceConfig(e.detail);
    }
  });

  var i18nWaitPromise = (window.i18n && typeof window.i18n.whenReady === 'function')
    ? window.i18n.whenReady(1800)
    : Promise.resolve();
  var configWaitPromise = (window.FreshMarketServiceConfig && typeof window.FreshMarketServiceConfig.fetchConfig === 'function')
    ? Promise.race([
        window.FreshMarketServiceConfig.fetchConfig().then(function (cfg) {
          if (cfg) applyLandingServiceConfig(cfg);
          return cfg;
        }),
        new Promise(function (resolve) { setTimeout(function () { resolve(null); }, 1500); })
      ])
    : Promise.resolve(null);

  Promise.allSettled([i18nWaitPromise, configWaitPromise]).finally(function () {
    if (rootEl) {
      rootEl.classList.remove('i18n-boot-pending', 'config-boot-pending');
    }
    if (bootSkeletonEl) {
      bootSkeletonEl.style.display = 'none';
      bootSkeletonEl.innerHTML = '';
    }
    applyLandingDynamicI18n();
    if (liveMap && typeof liveMap.invalidateSize === 'function') {
      liveMap.invalidateSize();
      var readyCam = getFramerCamera();
      liveMap.setView(readyCam.center, readyCam.zoom, { animate: false });
    }
  });

  // 5. Global Geo-Gate Enforcement across Landing Page
  if (window.FreshMarketGeoGate && typeof window.FreshMarketGeoGate.init === 'function') {
    window.FreshMarketGeoGate.init({
      onUnlock: function () {
        if (liveMap && typeof liveMap.invalidateSize === 'function') {
          setTimeout(function () {
            liveMap.invalidateSize({ pan: false });
            var cam = getFramerCamera();
            liveMap.setView(cam.center, cam.zoom, { animate: false });
          }, 80);
        }
      }
    });
  }
});
