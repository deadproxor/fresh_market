/**
 * Smart back navigation for privacy-geodata.html.
 * Resolves the return destination from ?from= query param or same-origin referrer,
 * updating both link href and data-i18n translation key dynamically.
 */
(function () {
  'use strict';

  const TARGETS = {
    shop: {
      href: 'shop/',
      i18nKey: 'privacy_geodata.back_to_shop',
      fallbackText: '← Вернуться на рынок'
    },
    landing: {
      href: 'index.html',
      i18nKey: 'privacy_geodata.back_to_home',
      fallbackText: '← Вернуться на главную'
    },
    admin: {
      href: 'admin/index.html',
      i18nKey: 'privacy_geodata.back_to_admin',
      fallbackText: '← Вернуться в панель закупщика'
    },
    components: {
      href: 'components.html',
      i18nKey: 'privacy_geodata.back_to_components',
      fallbackText: '← Вернуться к компонентам'
    }
  };

  function resolveFromPath(pathname) {
    const p = (pathname || '').toLowerCase();
    if (/\/admin(\/|$)/.test(p)) return TARGETS.admin;
    if (/\/shop(\/|$)/.test(p)) return TARGETS.shop;
    if (p.endsWith('/components.html') || p.endsWith('components.html')) return TARGETS.components;
    if (p.endsWith('/index.html') || p.endsWith('/')) return TARGETS.landing;
    return null;
  }

  function resolveBackTarget() {
    try {
      const params = new URLSearchParams(window.location.search);
      const from = (params.get('from') || '').trim().toLowerCase();
      if (from && TARGETS[from]) {
        return TARGETS[from];
      }
    } catch (e) { }

    if (document.referrer) {
      try {
        const refUrl = new URL(document.referrer);
        if (refUrl.origin === window.location.origin && !refUrl.pathname.endsWith('privacy-geodata.html')) {
          const matched = resolveFromPath(refUrl.pathname);
          if (matched) return matched;
          return {
            href: refUrl.href,
            i18nKey: 'privacy_geodata.back_generic',
            fallbackText: '← Назад',
            useHistoryBack: window.history.length > 1
          };
        }
      } catch (e) { }
    }

    return TARGETS.landing;
  }

  function applyBackLinks() {
    const target = resolveBackTarget();
    const links = document.querySelectorAll('a[data-privacy-back]');
    if (!links.length) return;

    links.forEach(function (link) {
      link.setAttribute('href', target.href);
      link.setAttribute('data-i18n', target.i18nKey);

      if (window.i18n && window.i18n.isReady && typeof window.i18n.t === 'function') {
        const translated = window.i18n.t(target.i18nKey);
        link.textContent = (translated && translated !== target.i18nKey)
          ? translated
          : target.fallbackText;
      } else {
        link.textContent = target.fallbackText;
      }

      if (target.useHistoryBack && !link.dataset.backBound) {
        link.dataset.backBound = '1';
        link.addEventListener('click', function (e) {
          e.preventDefault();
          window.history.back();
        });
      }
    });
  }

  function initPrivacyPage() {
    const bootSkeletonEl = document.getElementById('privacyBootSkeleton');
    if (window.i18n && !window.i18n.isReady && bootSkeletonEl && window.FreshMarketSkeletons && typeof window.FreshMarketSkeletons.privacyBoot === 'function') {
      bootSkeletonEl.innerHTML = window.FreshMarketSkeletons.privacyBoot();
      bootSkeletonEl.style.display = 'block';
    }

    const finishBoot = () => {
      if (document.documentElement) {
        document.documentElement.classList.remove('i18n-boot-pending');
      }
      if (bootSkeletonEl) {
        bootSkeletonEl.style.display = 'none';
        bootSkeletonEl.innerHTML = '';
      }
      applyBackLinks();
    };

    if (window.i18n && typeof window.i18n.whenReady === 'function') {
      window.i18n.whenReady(2200).finally(finishBoot);
    } else {
      finishBoot();
    }
  }

  window.addEventListener('freshmarket:langchange', applyBackLinks);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPrivacyPage, { once: true });
  } else {
    initPrivacyPage();
  }
})();
