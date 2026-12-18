/**
 * FreshMarket — Client Shop Application (shop.js)
 * Architecture: Vanilla JS + Supabase Client + PWA Ready
 */

const SHOP_VERSION = '1.5.112';
window.SHOP_VERSION = SHOP_VERSION;

const FAB_ICONS = {
  cart: `<svg class="fab-svg" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>`,
  close: `<svg class="fab-svg" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`,
  confirm: `<svg class="fab-svg" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
  edit: `<svg class="fab-svg" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>`,
  trash: `<svg class="fab-svg" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>`
};

// Categories Configuration (inherits from shared categories.js or falls back)
const CATEGORIES = (Array.isArray(window.FRESHMARKET_CATEGORIES) && window.FRESHMARKET_CATEGORIES.length > 0)
  ? window.FRESHMARKET_CATEGORIES
  : [
    { id: 'all', name: 'Все', icon: '🧺', img: 'assets/categories/all.png' },
    { id: 'vegetables', name: 'Овощи', icon: '🥦', img: 'assets/categories/vegetables.png' },
    { id: 'roots_tubers', name: 'Корнеплоды', icon: '🥔', img: 'assets/categories/roots_tubers.png' },
    { id: 'fruits', name: 'Фрукты', icon: '🥭', img: 'assets/categories/fruits.png' },
    { id: 'herbs', name: 'Зелень и травы', icon: '🌿', img: 'assets/categories/herbs.png' },
    { id: 'spices_roots', name: 'Корни и пряности', icon: '🫚', img: 'assets/categories/spices_roots.png' },
    { id: 'seafood', name: 'Морепродукты и рыба', icon: '🐟', img: 'assets/categories/seafood.png' },
    { id: 'meat', name: 'Мясо и птица', icon: '🥩', img: 'assets/categories/meat.png' },
    { id: 'sauces', name: 'Соусы и бакалея', icon: '🥫', img: 'assets/categories/sauces.png' },
    { id: 'legumes_nuts', name: 'Бобовые, орехи и тофу', icon: '🥜', img: 'assets/categories/legumes_nuts.png' },
    { id: 'grains_noodles', name: 'Крупы, мука и лапша', icon: '🌾', img: 'assets/categories/grains_noodles.png' },
    { id: 'dairy_eggs', name: 'Молочные продукты и яйца', icon: '🥚', img: 'assets/categories/dairy_eggs.png' },
    { id: 'mushrooms', name: 'Грибы', icon: '🍄', img: 'assets/categories/mushrooms.png' },
    { id: 'homemade', name: 'Домашние продукты', icon: '🍯', img: 'assets/categories/homemade.png' },
    { id: 'street_exotic', name: 'Стритфуд', icon: '🦗', img: 'assets/categories/street_exotic.png' },
    { id: 'other', name: 'Другое', icon: '📦', img: 'assets/categories/other.png' }
  ];

function generateUUID() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

function generateOrderNumber(nowMs = Date.now(), clockOffsetMs = null) {
  const effectiveOffset = clockOffsetMs !== null
    ? clockOffsetMs
    : ((typeof window !== 'undefined' && typeof window._freshMarketClockOffsetMs === 'number') ? window._freshMarketClockOffsetMs : 0);
  let dateStr;
  if (typeof window !== 'undefined' && window.FreshMarketMarketTime) {
    dateStr = window.FreshMarketMarketTime.getMarketParts(nowMs, effectiveOffset).yymmdd;
  } else {
    const mkt = new Date(nowMs + effectiveOffset + (7 * 3600000));
    const yy = String(mkt.getUTCFullYear()).slice(-2);
    const mm = String(mkt.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(mkt.getUTCDate()).padStart(2, '0');
    dateStr = `${yy}${mm}${dd}`;
  }
  const randomSuffix = Math.floor(100 + Math.random() * 900);
  const prefix = window.FreshMarketBrand?.current?.orderPrefix || 'RP';
  return `${prefix}-${dateStr}-${randomSuffix}`;
}

class ShopApp {
  constructor() {
    this.products = [];
    this.produceDictionary = [];
    this.selectedCategory = 'all';
    this.searchQuery = '';
    this.activeHomeTab = localStorage.getItem('freshmarket_home_tab') || 'categories';
    this.cart = this.loadCart();
    this.currentUser = null;
    this.userProfile = null;
    this.initialCartSynced = false;
    this.cloudCartDebounceTimer = null;
    this.realtimeCartChannel = null;
    this.currentSlide = 0;
    this.khrRate = this.getKhrRate();
    this.minOrderUsd = 10;
    const savedShopLayout = localStorage.getItem('freshmarket_shop_layout');
    this.shopLayout = ['grid-1', 'grid-2', 'grid-3'].includes(savedShopLayout) ? savedShopLayout : 'grid-2';
    this.isCartAddressCustomized = false;
    this.profileMap = null;
    this.profileCustomerMarker = null;
    this.profileRoutePolyline = null;
    this.currentOrdersTab = 'current';
    this.cachedUserOrders = [];
    this.nightCutoffConfirmed = false;
    this.isHandlingOAuthCallback = false;
    this.enableFacebookLogin = false;
    this._syncAuthCartPromise = null;
    this._authEpoch = 0;
    this._isExplicitLogout = false;
    this._pendingAuthPhone = '';

    this._geoGatePendingOnboarding = false;
    this._geoGatePendingView = null;
    this._geoGatePendingRoute = null;
    this._pendingDeepLinkProductId = null;
    this._catalogRequested = false;
    this._serviceSettingsPromise = null;
    this._serverSchedule = null;
    this._serverScheduleFetchedAt = 0;
    this._serverClockOffsetMs = 0;
    this.cutoffTimeStr = '23:00';
    this.reopenTimeStr = '05:00';
    this.deliveryWindow = '9:00–12:00';
    this.currentDeliveryLat = null;
    this.currentDeliveryLng = null;
    this._serverOrderQuote = null;
    this._quoteSyncTimer = null;
    this._navHistoryReady = false;
    this._isRestoringHistory = false;
    this._useExitGuard = false;
    this._navCursor = 0;
    this._navMaxCursor = 0;
    this._lastBackExitAttemptAt = 0;
    this._exitGuardRearmTimer = null;
    this._pendingModalPop = null;
    this._scrollByRoute = new Map();
    this._activeAlertDismissHandler = null;
    this._activeAlertKeydownHandler = null;
    this._geodataKeydownHandler = null;
    this._edgeSwipeIndicator = null;

    // 0. Synchronous fast recovery of cached customer session and profile
    this.initCachedUser();

    this.initSplashScreen();
    this.initDomElements();
    this.showLoadingState();
    const hasOAuthParams = this.hasOAuthCallbackParams();
    const initialDeepLink = !hasOAuthParams ? this.parseNavHash(window.location.hash) : null;
    if (initialDeepLink) {
      this._geoGatePendingRoute = initialDeepLink;
      this._pendingDeepLinkProductId = initialDeepLink.productId || null;
      if (initialDeepLink.view === 'catalog') {
        if (initialDeepLink.homeTab) this.activeHomeTab = initialDeepLink.homeTab;
        if (initialDeepLink.category) this.selectedCategory = initialDeepLink.category;
        this.setHomeTab(this.activeHomeTab, false, { history: 'none', animate: false });
      } else if (initialDeepLink.view === 'orders' && initialDeepLink.ordersTab) {
        this.currentOrdersTab = initialDeepLink.ordersTab;
      }
    }
    this.initSupabase();
    this.initGeoGate();
    this.initEventListeners();
    this._geoGatePendingView = hasOAuthParams ? 'profile' : (initialDeepLink?.view || 'catalog');
    this.initNavigationController({ hasOAuthParams, initialDeepLink });
    this.initBottomSheetDragDismiss();
    this.initEdgeSwipeNavigation();
    this.initOnboarding(hasOAuthParams);
    this.updateCartUi();
    this.updateHeaderUi();
    this.initServiceWorker();

    if (window.i18n && typeof window.i18n.onReady === 'function') {
      window.i18n.onReady(() => {
        this.updateCartUi();
        if (this.products && this.products.length > 0) {
          this.renderCategories();
          this.renderProducts();
        }
        if (this.currentView === 'cart') {
          this.renderCartModalList();
        } else if (this.currentView === 'profile') {
          this.renderProfileView();
        } else if (this.currentView === 'orders' && this.cachedUserOrders.length > 0) {
          this.renderOrdersList();
        }
        this.updateScheduleHeaderUi();
        this.updateNightCutoffBanner();
      });
    }
  }

  t(key, fallback = '', params = null) {
    if (window.i18n && window.i18n.isReady && typeof window.i18n.t === 'function') {
      const val = window.i18n.t(key, params);
      if (val && val !== key) return val;
    }
    if (params && typeof fallback === 'string') {
      return fallback.replace(/\{(\w+)\}/g, (match, pName) => (params[pName] !== undefined ? params[pName] : match));
    }
    return fallback;
  }

  get logPrefix() {
    return window.FreshMarketBrand && typeof window.FreshMarketBrand.getLogPrefix === 'function'
      ? window.FreshMarketBrand.getLogPrefix('Shop')
      : '[Riper Shop]';
  }

  getUserOrdersStorageKey(userId = this.currentUser?.id) {
    if (!userId) return null;
    if (window.FreshMarketSessionStorage && typeof window.FreshMarketSessionStorage.getOrdersKey === 'function') {
      return window.FreshMarketSessionStorage.getOrdersKey(userId);
    }
    return `freshmarket_my_orders_${userId}`;
  }

  getUserRecentAddressesKey(userId = this.currentUser?.id) {
    if (!userId) return null;
    if (window.FreshMarketSessionStorage && typeof window.FreshMarketSessionStorage.getRecentAddressesKey === 'function') {
      return window.FreshMarketSessionStorage.getRecentAddressesKey(userId);
    }
    return `freshmarket_recent_addresses_${userId}`;
  }

  getUserLastOrderTsKey(userId = this.currentUser?.id) {
    if (!userId) return null;
    if (window.FreshMarketSessionStorage && typeof window.FreshMarketSessionStorage.getLastOrderTimestampKey === 'function') {
      return window.FreshMarketSessionStorage.getLastOrderTimestampKey(userId);
    }
    return `freshmarket_last_order_ts_${userId}`;
  }

  sanitizeCachedProfile(profile) {
    if (!profile || typeof profile !== 'object') return null;
    return {
      id: profile.id || null,
      email: profile.email || '',
      full_name: profile.full_name || '',
      avatar_url: profile.avatar_url || '',
      messenger: profile.messenger || 'telegram',
      phone: profile.phone || '',
      address: profile.address || '',
      address_name: profile.address_name || '',
      preferred_lang: profile.preferred_lang || '',
      shop_layout: profile.shop_layout || '',
      onboarding_completed: Boolean(profile.onboarding_completed),
      default_replacement_policy: profile.default_replacement_policy || 'call_to_agree'
    };
  }

  initCachedUser() {
    try {
      const sessionHelper = window.FreshMarketSessionStorage;
      const authInfo = sessionHelper
        ? sessionHelper.getAuthSessionInfo()
        : (() => {
            const rawAuth = localStorage.getItem('freshmarket_customer_auth');
            const parsed = rawAuth ? JSON.parse(rawAuth) : null;
            const user = parsed?.user || parsed?.currentSession?.user || null;
            return { hasSession: Boolean(user?.id), userId: user?.id || null, user };
          })();

      if (!authInfo.hasSession || !authInfo.userId) {
        if (sessionHelper) {
          const prevOwner = sessionHelper.getSessionOwner();
          sessionHelper.clearCustomerData({
            removeAuth: false,
            explicitLogout: false,
            userId: prevOwner
          });
        }
        return;
      }

      const prevOwner = sessionHelper ? sessionHelper.getSessionOwner() : null;
      if (prevOwner && prevOwner !== authInfo.userId && sessionHelper) {
        sessionHelper.clearCustomerData({
          removeAuth: false,
          explicitLogout: false,
          userId: prevOwner
        });
      }

      this.currentUser = authInfo.user;
      if (sessionHelper) {
        sessionHelper.setSessionOwner(authInfo.userId);
      }

      const rawProfile = localStorage.getItem('freshmarket_user_profile');
      if (rawProfile) {
        const parsedProfile = JSON.parse(rawProfile);
        if (parsedProfile && parsedProfile.id === authInfo.userId) {
          this.userProfile = parsedProfile;
        } else {
          localStorage.removeItem('freshmarket_user_profile');
        }
      }
    } catch (_) {}
  }

  parseCustomerAuthIdentifier(rawInput) {
    const trimmed = String(rawInput || '').trim();
    if (!trimmed) {
      return { isValid: false, type: '', authEmail: '', displayIdentity: '', normalizedPhone: '' };
    }

    // 1. Email address
    if (trimmed.includes('@')) {
      const emailLower = trimmed.toLowerCase();
      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLower);
      return {
        isValid: emailValid,
        type: 'email',
        authEmail: emailLower,
        displayIdentity: emailLower,
        normalizedPhone: ''
      };
    }

    // 2. Phone number (supports +855..., 855..., or local 012...)
    let digits = trimmed.replace(/\D/g, '');
    if (digits.startsWith('00') && digits.length > 9) {
      digits = digits.slice(2);
    } else if (digits.startsWith('0') && digits.length >= 8 && digits.length <= 10) {
      digits = '855' + digits.slice(1);
    }

    if (digits.length < 7 || digits.length > 15) {
      return { isValid: false, type: 'phone', authEmail: '', displayIdentity: '', normalizedPhone: '' };
    }

    const normalizedPhone = '+' + digits;
    const authEmail = `tel.${digits}@phone.riper.app`;
    return {
      isValid: true,
      type: 'phone',
      authEmail,
      displayIdentity: normalizedPhone,
      normalizedPhone
    };
  }

  getActiveOAuthIdentity(user = this.currentUser) {
    if (!user) {
      return { provider: '', providerLabel: '', fullName: '', avatarUrl: '', email: '', phone: '' };
    }
    const rawUserEmail = String(user.email || '').trim().toLowerCase();
    const metaData = user.user_metadata || {};
    const isSyntheticPhone = rawUserEmail.endsWith('@phone.riper.app') || metaData.auth_type === 'phone';

    if (isSyntheticPhone) {
      const extractedDigits = rawUserEmail.replace(/^tel\.|@phone\.riper\.app$/g, '').replace(/\D/g, '');
      const phoneDisplay = metaData.phone || (extractedDigits ? `+${extractedDigits}` : rawUserEmail);
      const fullName = metaData.full_name || metaData.name || '';
      return {
        provider: 'phone',
        providerLabel: 'Phone',
        fullName,
        avatarUrl: metaData.avatar_url || '',
        email: phoneDisplay,
        phone: phoneDisplay
      };
    }

    const requestedProvider = (localStorage.getItem('freshmarket_last_oauth_provider') || '').trim().toLowerCase();
    const identities = Array.isArray(user.identities) ? user.identities : [];
    let activeIdentity = null;

    if (requestedProvider && identities.length > 0) {
      activeIdentity = identities.find((id) => String(id.provider || '').toLowerCase() === requestedProvider) || null;
    }

    if (!activeIdentity && identities.length > 0) {
      activeIdentity = [...identities].sort((a, b) => {
        const tA = Date.parse(a.last_sign_in_at || a.updated_at || a.created_at || 0) || 0;
        const tB = Date.parse(b.last_sign_in_at || b.updated_at || b.created_at || 0) || 0;
        return tB - tA;
      })[0];
    }

    const rawProvider = String(
      activeIdentity?.provider ||
      requestedProvider ||
      user.app_metadata?.provider ||
      ''
    ).toLowerCase();

    const providerLabel = rawProvider === 'facebook'
      ? 'Facebook'
      : rawProvider === 'google'
        ? 'Google'
        : rawProvider === 'email'
          ? 'Email'
          : (rawProvider ? rawProvider.charAt(0).toUpperCase() + rawProvider.slice(1) : '');

    const idData = activeIdentity?.identity_data || {};

    const fullName = idData.full_name || idData.name || metaData.full_name || metaData.name || '';
    const avatarUrl = idData.avatar_url || idData.picture || metaData.avatar_url || metaData.picture || '';
    const email = idData.email || user.email || metaData.email || '';

    return {
      provider: rawProvider,
      providerLabel,
      fullName,
      avatarUrl,
      email,
      phone: metaData.phone || ''
    };
  }

  getKhrRate() {
    const saved = localStorage.getItem('freshmarket_khr_rate');
    const num = saved ? parseInt(saved, 10) : 4000;
    return (!isNaN(num) && num > 0) ? num : 4000;
  }

  getMarketParts(nowMs = Date.now()) {
    if (window.FreshMarketMarketTime && typeof window.FreshMarketMarketTime.getMarketParts === 'function') {
      return window.FreshMarketMarketTime.getMarketParts(nowMs, this._serverClockOffsetMs);
    }
    const mkt = new Date(nowMs + (this._serverClockOffsetMs || 0) + (7 * 3600000));
    const year = mkt.getUTCFullYear();
    const month = mkt.getUTCMonth() + 1;
    const day = mkt.getUTCDate();
    const hour = mkt.getUTCHours();
    const minute = mkt.getUTCMinutes();
    const pad2 = (n) => String(n).padStart(2, '0');
    return {
      year,
      month,
      day,
      hour,
      minute,
      totalMins: hour * 60 + minute,
      dateStr: `${year}-${pad2(month)}-${pad2(day)}`,
      yymmdd: `${String(year).slice(-2)}${pad2(month)}${pad2(day)}`
    };
  }

  getMarketLocalTime() {
    // UTC+7 (Asia/Phnom_Penh) — returns adjusted UTC epoch Date (read via getUTC* methods only)
    return new Date(Date.now() + (this._serverClockOffsetMs || 0) + (7 * 3600000));
  }

  getDeliveryScheduleState(nowMs = Date.now()) {
    if (window.FreshMarketMarketTime && typeof window.FreshMarketMarketTime.computeSchedule === 'function') {
      return window.FreshMarketMarketTime.computeSchedule({
        nowMs,
        clockOffsetMs: this._serverClockOffsetMs,
        cutoffTimeStr: this.cutoffTimeStr || '23:00',
        reopenTimeStr: this.reopenTimeStr || '05:00',
        serverSchedule: this._serverSchedule
      });
    }
    const parts = this.getMarketParts(nowMs);
    const cutoffStr = this.cutoffTimeStr || '23:00';
    const reopenStr = this.reopenTimeStr || '05:00';
    const [ch, cm] = cutoffStr.split(':').map((x) => parseInt(x, 10));
    const [rh, rm] = reopenStr.split(':').map((x) => parseInt(x, 10));
    const cutoffMins = (Number.isFinite(ch) ? ch : 23) * 60 + (Number.isFinite(cm) ? cm : 0);
    const reopenMins = (Number.isFinite(rh) ? rh : 5) * 60 + (Number.isFinite(rm) ? rm : 0);
    const addDays = parts.totalMins >= cutoffMins ? 2 : 1;
    const nextDate = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + addDays));
    const pad2 = (n) => String(n).padStart(2, '0');
    const isNightCutoff = cutoffMins > reopenMins
      ? (parts.totalMins >= cutoffMins || parts.totalMins < reopenMins)
      : (cutoffMins < reopenMins && parts.totalMins >= cutoffMins && parts.totalMins < reopenMins);
    return {
      marketDate: parts.dateStr,
      isNightCutoff,
      nextDeliveryDate: `${nextDate.getUTCFullYear()}-${pad2(nextDate.getUTCMonth() + 1)}-${pad2(nextDate.getUTCDate())}`
    };
  }

  isNightCutoffActive(nowMs = Date.now()) {
    return this.getDeliveryScheduleState(nowMs).isNightCutoff;
  }

  getNextAvailableDeliveryDate(nowMs = Date.now()) {
    return this.getDeliveryScheduleState(nowMs).nextDeliveryDate;
  }

  formatDeliveryDateLabel(isoDateStr) {
    const currentLang = window.i18n?.currentLang || 'ru';
    const localeCode = currentLang === 'ua' ? 'uk-UA' : currentLang === 'km' ? 'km-KH' : currentLang === 'en' ? 'en-US' : currentLang === 'fr' ? 'fr-FR' : 'ru-RU';
    if (window.FreshMarketMarketTime && typeof window.FreshMarketMarketTime.formatDeliveryDateLabel === 'function') {
      return window.FreshMarketMarketTime.formatDeliveryDateLabel(isoDateStr, localeCode);
    }
    return new Date(`${isoDateStr}T00:00:00+07:00`).toLocaleDateString(localeCode, {
      day: 'numeric',
      month: 'long',
      timeZone: 'Asia/Phnom_Penh'
    });
  }

  async loadDeliverySchedule() {
    if (!this.sb) return null;
    try {
      const { data, error } = await this.sb.rpc('get_delivery_schedule');
      if (!error && data && typeof data === 'object' && data.next_delivery_date) {
        const nowMs = Date.now();
        this._serverSchedule = data;
        this._serverScheduleFetchedAt = nowMs;
        if (typeof data.server_now_ms === 'number' && Number.isFinite(data.server_now_ms)) {
          this._serverClockOffsetMs = data.server_now_ms - nowMs;
          window._freshMarketClockOffsetMs = this._serverClockOffsetMs;
        }
        if (data.cutoff_time) {
          this.cutoffTimeStr = data.cutoff_time;
        }
        if (data.reopen_time) {
          this.reopenTimeStr = data.reopen_time;
        }
        this.updateScheduleHeaderUi();
        this.updateNightCutoffBanner();
        return data;
      }
    } catch (err) {
      console.debug(this.logPrefix, 'Could not fetch server delivery schedule:', err);
    }
    return null;
  }

  updateScheduleHeaderUi() {
    const titleEl = document.getElementById('cartScheduleTitle');
    if (!titleEl) return;
    const cutoff = this.cutoffTimeStr || '23:00';
    titleEl.textContent = this.t('shop.schedule_title', `Orders accepted until ${cutoff}`, { cutoff });
  }

  updateNightCutoffBanner() {
    this.updateScheduleHeaderUi();
    const banner = document.getElementById('cartNightCutoffNotice');
    if (!banner) return;
    if (this.isNightCutoffActive()) {
      const nextDate = this.getNextAvailableDeliveryDate();
      const formattedDate = this.formatDeliveryDateLabel(nextDate);
      const cutoff = this.cutoffTimeStr || '23:00';
      const reopen = this.reopenTimeStr || '05:00';
      const titleEl = document.getElementById('cartNightCutoffTitle');
      const descEl = document.getElementById('cartNightCutoffDesc');
      if (titleEl) {
        titleEl.textContent = window.i18n ? window.i18n.t('dialogs.night_cutoff_title') : '🌙 Morning market intake closed';
      }
      if (descEl) {
        descEl.textContent = window.i18n
          ? window.i18n.t('dialogs.night_cutoff_desc', { date: formattedDate, cutoff, reopen })
          : `Orders for this morning closed at ${cutoff}. You can place your order for the next available market morning (${formattedDate}) at ${reopen}.`;
      }
      banner.style.display = 'block';
    } else {
      banner.style.display = 'none';
    }
  }

  async loadServiceSettings() {
    if (!this.sb) return;
    try {
      if (window.FreshMarketServiceConfig && typeof window.FreshMarketServiceConfig.fetchConfig === 'function') {
        const cfg = await window.FreshMarketServiceConfig.fetchConfig(this.sb);
        if (cfg) {
          const oldRate = this.khrRate;
          if (typeof cfg.khr_rate === 'number' && cfg.khr_rate > 0) {
            this.khrRate = cfg.khr_rate;
            localStorage.setItem('freshmarket_khr_rate', String(cfg.khr_rate));
          }
          if (cfg.schedule && typeof cfg.schedule === 'object') {
            this._serverSchedule = cfg.schedule;
            this._serverScheduleFetchedAt = Date.now();
          }
          this.applyServiceRules(cfg);
          if (oldRate !== this.khrRate) {
            this.updateFloatingCartBar();
            if (this.currentView === 'cart') {
              this.renderCartModalList();
            }
          }
        }
      }

      const { data, error } = await this.sb
        .from('service_settings')
        .select('key, value');

      if (!error && Array.isArray(data)) {
        for (const row of data) {
          if (row.key === 'khr_rate' && row.value) {
            const rate = typeof row.value === 'object' ? Number(row.value.rate) : Number(row.value);
            if (!isNaN(rate) && rate >= 1000 && rate <= 10000) {
              const oldRate = this.khrRate;
              this.khrRate = rate;
              localStorage.setItem('freshmarket_khr_rate', String(rate));
              if (oldRate !== rate) {
                this.updateFloatingCartBar();
                if (this.currentView === 'cart') {
                  this.renderCartModalList();
                }
              }
              console.log(`${this.logPrefix} Active KHR exchange rate from cloud: $1 = ${rate} ៛`);
            }
          } else if (row.key === 'service_rules' && row.value) {
            this.applyServiceRules(row.value);
          } else if (row.key === 'geo_gate' && row.value) {
            this.applyGeoGateConfig(row.value);
          }
        }
      }
    } catch (err) {
      console.debug(this.logPrefix, 'Could not fetch service_settings:', err);
    }
  }

  applyGeoGateConfig(cfg) {
    if (window.FreshMarketGeoGate && typeof window.FreshMarketGeoGate.applyConfig === 'function') {
      window.FreshMarketGeoGate.applyConfig(cfg);
    }
  }

  isGeoGateBlocked() {
    return Boolean(window.FreshMarketGeoGate && window.FreshMarketGeoGate.isBlocked());
  }

  initGeoGate() {
    if (!window.FreshMarketGeoGate || typeof window.FreshMarketGeoGate.init !== 'function') {
      if (!this._catalogRequested) {
        this.loadCatalog();
      }
      return;
    }

    window.FreshMarketGeoGate.init({
      externalConfigPromise: this._serviceSettingsPromise,
      onLock: () => {
        if (this.onboardingOverlay && this.onboardingOverlay.style.display !== 'none') {
          this.onboardingOverlay.style.display = 'none';
          this._geoGatePendingOnboarding = true;
          if (typeof this.updateModalOpenState === 'function') {
            this.updateModalOpenState();
          }
        }
      },
      onUnlock: () => {
        if (!this._catalogRequested) {
          this.loadCatalog();
        }
        if (this._geoGatePendingView) {
          const targetView = this._geoGatePendingView;
          this._geoGatePendingView = null;
          this.switchView(targetView, { history: 'replace', animate: false });
        }
        if (this._geoGatePendingOnboarding) {
          this._geoGatePendingOnboarding = false;
          this.openOnboarding({ history: 'push' });
        }
      }
    });
  }

  applyServiceRules(rules) {
    if (!rules || typeof rules !== 'object') return;
    if (typeof rules.service_fee_percent === 'number' && rules.service_fee_percent >= 0) {
      this.serviceFeePercent = rules.service_fee_percent;
    }
    if (typeof rules.min_order_usd === 'number' && rules.min_order_usd >= 0) {
      this.minOrderUsd = rules.min_order_usd;
    }
    if (rules.zones && typeof rules.zones === 'object') {
      if (typeof window.DELIVERY_ZONES === 'object') {
        if (rules.zones.zone_1 !== undefined) window.DELIVERY_ZONES.zone_1.fee = Number(rules.zones.zone_1);
        if (rules.zones.zone_2 !== undefined) window.DELIVERY_ZONES.zone_2.fee = Number(rules.zones.zone_2);
        if (rules.zones.zone_3 !== undefined) window.DELIVERY_ZONES.zone_3.fee = Number(rules.zones.zone_3);
      }
    }
    if (rules.cutoff_time) {
      this.cutoffTimeStr = rules.cutoff_time;
      if (this._serverSchedule) {
        this._serverSchedule.cutoff_time = rules.cutoff_time;
      }
    }
    if (rules.reopen_time) {
      this.reopenTimeStr = rules.reopen_time;
      if (this._serverSchedule) {
        this._serverSchedule.reopen_time = rules.reopen_time;
      }
    }
    if (rules.delivery_window) {
      if (window.FreshMarketServiceConfig && typeof window.FreshMarketServiceConfig.normalizeConfig === 'function') {
        this.deliveryWindow = window.FreshMarketServiceConfig.normalizeConfig({ delivery_window: rules.delivery_window }).delivery_window;
      } else if (typeof rules.delivery_window === 'object') {
        const start = String(rules.delivery_window.start || '').trim();
        const end = String(rules.delivery_window.end || '').trim();
        if (start && end) this.deliveryWindow = `${start}–${end}`;
      } else {
        this.deliveryWindow = String(rules.delivery_window).trim();
      }
    }
    if (rules.payment_methods) {
      this.paymentMethodsText = rules.payment_methods;
    }
    if (window.FreshMarketServiceConfig && typeof window.FreshMarketServiceConfig.applyConfig === 'function') {
      window.FreshMarketServiceConfig.applyConfig({
        ...rules,
        min_order_usd: this.minOrderUsd,
        service_fee_percent: typeof this.serviceFeePercent === 'number' ? this.serviceFeePercent : 10,
        khr_rate: this.khrRate,
        cutoff_time: this.cutoffTimeStr,
        reopen_time: this.reopenTimeStr,
        delivery_window: this.deliveryWindow,
        schedule: this._serverSchedule
      });
    }
    this._serverOrderQuote = null;
    this.updateFloatingCartBar();
    this.updateScheduleHeaderUi();
    if (this.currentView === 'cart') {
      this.prefillCheckoutData();
      this.renderCartModalList();
    } else if (this.currentView === 'profile') {
      this.renderProfileView();
    }
    this.updateNightCutoffBanner();
    this.scheduleCartServerQuoteSync();
  }

  setupRealtimeServiceSettingsSync() {
    if (!this.sb || !navigator.onLine) return;
    try {
      if (this.realtimeServiceSettingsChannel) {
        this.sb.removeChannel(this.realtimeServiceSettingsChannel);
        this.realtimeServiceSettingsChannel = null;
      }
      this.realtimeServiceSettingsChannel = this.sb.channel('public-service-settings')
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'service_settings'
        }, () => {
          this.loadServiceSettings();
        })
        .subscribe();
    } catch (e) {
      console.debug(this.logPrefix, 'Realtime service_settings subscription error:', e);
    }
  }

  teardownRealtimeServiceSettingsSync() {
    if (this.realtimeServiceSettingsChannel && this.sb) {
      try {
        this.sb.removeChannel(this.realtimeServiceSettingsChannel);
      } catch (_) {}
      this.realtimeServiceSettingsChannel = null;
    }
  }

  applyShopLayout() {
    const normalizedLayout = ['grid-1', 'grid-2', 'grid-3'].includes(this.shopLayout)
      ? this.shopLayout
      : 'grid-2';
    const appEl = document.getElementById('app');
    if (appEl) {
      appEl.setAttribute('data-shop-layout', normalizedLayout);
    }
    if (!this.shopProductsGrid) return;
    this.shopProductsGrid.classList.remove('layout-grid-1', 'layout-grid-2', 'layout-grid-3');
    this.shopProductsGrid.classList.add(`layout-${normalizedLayout}`);
  }

  // ------------------------------------------------------------------------
  // Splash Screen Controller
  // ------------------------------------------------------------------------
  initSplashScreen() {
    const splash = document.getElementById('splashScreen');
    const splashVersion = document.getElementById('splashVersion');
    if (splashVersion) splashVersion.textContent = `v${SHOP_VERSION}`;
    if (!splash) return;
    const minDelay = new Promise((resolve) => setTimeout(resolve, 450));
    const i18nReady = (window.i18n && typeof window.i18n.whenReady === 'function')
      ? window.i18n.whenReady(2000)
      : Promise.resolve();
    Promise.all([minDelay, i18nReady]).finally(() => {
      splash.classList.add('hide');
    });
  }

  // ------------------------------------------------------------------------
  // 1. Supabase Initialization & Deterministic OAuth Callback Handling
  // ------------------------------------------------------------------------
  parseOAuthCallbackParams() {
    const searchParams = new URLSearchParams(window.location.search || '');
    const rawHash = (window.location.hash || '').replace(/^#/, '');
    const hashParams = new URLSearchParams(rawHash);

    const code = searchParams.get('code') || '';
    const accessToken = hashParams.get('access_token') || '';
    const refreshToken = hashParams.get('refresh_token') || '';
    const error = searchParams.get('error') || hashParams.get('error') || '';
    const errorCode = searchParams.get('error_code') || hashParams.get('error_code') || '';
    const errorDescription = searchParams.get('error_description') || hashParams.get('error_description') || '';

    return {
      hasParams: Boolean(code || accessToken || error),
      code,
      accessToken,
      refreshToken,
      error,
      errorCode,
      errorDescription
    };
  }

  hasOAuthCallbackParams() {
    return this.parseOAuthCallbackParams().hasParams;
  }

  cleanOAuthUrlParams() {
    try {
      const url = new URL(window.location.href);
      ['code', 'state', 'error', 'error_code', 'error_description'].forEach((k) => {
        url.searchParams.delete(k);
      });
      const rawHash = (url.hash || '').replace(/^#/, '');
      if (
        rawHash === '_=_' ||
        rawHash.includes('access_token=') ||
        rawHash.includes('refresh_token=') ||
        rawHash.includes('error=') ||
        rawHash.includes('error_description=')
      ) {
        url.hash = '';
      }
      const navState = this._navHistoryReady
        ? this.buildNavState()
        : (window.history.state || {});
      const targetHash = this._navHistoryReady
        ? this.serializeNavHash(navState)
        : (url.hash ? url.hash : '');
      const cleanUrl = url.pathname + (url.search ? url.search : '') + targetHash;
      window.history.replaceState(navState, document.title, cleanUrl);
    } catch (err) {
      console.warn(this.logPrefix, 'Could not clean OAuth URL params:', err);
    }
  }

  initSupabase() {
    const sbUrl = window.FreshMarketConfig?.SUPABASE_URL || '';
    const sbKey = window.FreshMarketConfig?.SUPABASE_ANON_KEY || '';
    if (sbUrl && sbKey && window.supabase) {
      try {
        this.sb = window.supabase.createClient(sbUrl, sbKey, {
          auth: {
            storageKey: 'freshmarket_customer_auth',
            storage: window.localStorage,
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: false
          }
        });

        // 1. Real-time auth state changes (login, logout, token refresh)
        this.sb.auth.onAuthStateChange(async (event, session) => {
          // Ignore transient null INITIAL_SESSION while OAuth callback exchange is in flight
          if (this.isHandlingOAuthCallback && !session) {
            return;
          }

          if (session?.user) {
            await this.applyAuthenticatedSession(session.user);
          } else {
            const sessionHelper = window.FreshMarketSessionStorage;
            const prevOwner = this.currentUser?.id || (sessionHelper ? sessionHelper.getSessionOwner() : null);
            const hasStaleState = Boolean(
              this.currentUser ||
              this.userProfile ||
              prevOwner ||
              localStorage.getItem('freshmarket_user_profile') ||
              localStorage.getItem('freshmarket_cart_synced_user')
            );
            if (hasStaleState) {
              this.resetClientAccountState({
                removeAuth: event === 'SIGNED_OUT',
                explicitLogout: this._isExplicitLogout,
                preservePendingSyncFor: this._isExplicitLogout ? null : prevOwner
              });
            } else {
              this.teardownRealtimeProfileSync();
              this.teardownRealtimeOrdersSync();
              this.userProfile = null;
              this.updateUserAvatar();
            }
          }
          if (this.currentView === 'profile') {
            this.renderProfileView();
          } else if (this.currentView === 'cart') {
            this.renderCartModalList();
          }
        });

        // 2. Deterministic auth bootstrap: exchange OAuth callback first, else restore session
        this.bootstrapAuthSession();
        this._serviceSettingsPromise = this.loadServiceSettings();
        this.loadDeliverySchedule();
        this.setupRealtimeServiceSettingsSync();
      } catch (err) {
        console.warn(this.logPrefix, 'Supabase client init error:', err);
      }
    }
  }

  async bootstrapAuthSession() {
    if (!this.sb) return;
    const oauthParams = this.parseOAuthCallbackParams();
    if (oauthParams.hasParams) {
      await this.handleOAuthCallback(oauthParams);
      return;
    }
    await this.checkInitialSession();
  }

  async handleOAuthCallback(oauthParams) {
    if (!this.sb) return;
    this.isHandlingOAuthCallback = true;

    try {
      // 1. Surface any provider / Supabase error from the redirect URL
      if (oauthParams.error) {
        const rawErr = oauthParams.errorDescription || oauthParams.errorCode || oauthParams.error;
        const decodedErr = rawErr.replace(/\+/g, ' ');
        console.error(this.logPrefix, 'OAuth callback error:', {
          error: oauthParams.error,
          errorCode: oauthParams.errorCode,
          errorDescription: decodedErr
        });
        try {
          localStorage.removeItem('freshmarket_last_oauth_provider');
        } catch (_) {}
        this.cleanOAuthUrlParams();
        this.showToast(
          this.t('toasts.auth_failed', '⚠️ Ошибка авторизации: {error}', { error: decodedErr })
        );
        this.switchView('profile');
        return;
      }

      // 2. Notify user that sign-in is completing
      this.showToast(this.t('toasts.auth_in_progress', '⏳ Завершение входа...'));

      let authSession = null;
      let authError = null;

      if (oauthParams.code) {
        // PKCE flow (?code=...)
        const res = await this.sb.auth.exchangeCodeForSession(oauthParams.code);
        authSession = res.data?.session || null;
        authError = res.error || null;
      } else if (oauthParams.accessToken) {
        // Implicit flow (#access_token=...&refresh_token=...)
        const res = await this.sb.auth.setSession({
          access_token: oauthParams.accessToken,
          refresh_token: oauthParams.refreshToken || ''
        });
        authSession = res.data?.session || null;
        authError = res.error || null;
      }

      // Strip single-use OAuth parameters from address bar
      this.cleanOAuthUrlParams();

      if (authError || !authSession?.user) {
        const errDetail = authError?.message || 'Не удалось установить сессию';
        console.error(this.logPrefix, 'OAuth session exchange failed:', authError);
        try {
          localStorage.removeItem('freshmarket_last_oauth_provider');
        } catch (_) {}
        this.showToast(
          this.t('toasts.auth_failed', '⚠️ Ошибка авторизации: {error}', { error: errDetail })
        );
        await this.checkInitialSession();
        this.switchView('profile');
        return;
      }

      // 3. Apply authenticated session & sync profile
      await this.applyAuthenticatedSession(authSession.user);
      this.switchView('profile');

      const oauthIdentity = this.getActiveOAuthIdentity(this.currentUser);
      const userName =
        oauthIdentity.fullName ||
        this.userProfile?.full_name ||
        oauthIdentity.email ||
        '';
      const baseWelcome = this.t('toasts.auth_success', '👋 Добро пожаловать!');
      const welcomeText = userName ? `${baseWelcome.replace(/!$/, '')}, ${userName}!` : baseWelcome;
      this.showToast(welcomeText);
    } catch (err) {
      console.error(this.logPrefix, 'Unexpected OAuth callback error:', err);
      this.cleanOAuthUrlParams();
      const errDetail = err?.message || 'Unexpected error';
      this.showToast(
        this.t('toasts.auth_failed', '⚠️ Ошибка авторизации: {error}', { error: errDetail })
      );
      this.switchView('profile');
    } finally {
      this.isHandlingOAuthCallback = false;
      if (this.currentView === 'profile') {
        this.renderProfileView();
      }
    }
  }

  async checkInitialSession() {
    if (!this.sb) return;
    try {
      const { data: { session }, error } = await this.sb.auth.getSession();
      if (!error && session?.user) {
        await this.applyAuthenticatedSession(session.user);
        if (this.currentView === 'profile') {
          this.renderProfileView();
        } else if (this.currentView === 'cart') {
          this.renderCartModalList();
        }
      } else if (!session && !this.isHandlingOAuthCallback) {
        // If Supabase confirms no active session, clear active account state cleanly
        const sessionHelper = window.FreshMarketSessionStorage;
        const prevOwner = this.currentUser?.id || (sessionHelper ? sessionHelper.getSessionOwner() : null);
        if (this.currentUser || this.userProfile || prevOwner) {
          this.resetClientAccountState({
            removeAuth: true,
            explicitLogout: false,
            preservePendingSyncFor: prevOwner
          });
        }
      }
    } catch (err) {
      console.warn(this.logPrefix, 'Initial session check error:', err);
    }
  }

  async applyAuthenticatedSession(user) {
    if (!user || !user.id) return;
    const sessionHelper = window.FreshMarketSessionStorage;
    const prevOwner = (sessionHelper && sessionHelper.getSessionOwner()) || (this.currentUser && this.currentUser.id) || null;
    if (prevOwner && prevOwner !== user.id) {
      this.resetClientAccountState({
        removeAuth: false,
        explicitLogout: false,
        preservePendingSyncFor: prevOwner,
        skipViewRefresh: true
      });
    }
    if (!this.currentUser || this.currentUser.id !== user.id) {
      this._authEpoch += 1;
    }
    this.currentUser = user;
    if (sessionHelper) {
      sessionHelper.setSessionOwner(user.id);
    }
    this.updateUserAvatar();
    this.setupRealtimeProfileSync();
    this.setupRealtimeOrdersSync();
    await this.loadUserProfileAndSyncCart();
  }

  // ------------------------------------------------------------------------
  // 2. User Profile & Cross-Device Cart Synchronization
  // ------------------------------------------------------------------------
  async loadUserProfileAndSyncCart() {
    if (!this.sb || !this.currentUser) return;
    if (this._syncAuthCartPromise) return this._syncAuthCartPromise;
    this.isSyncingAuthCart = true;

    const targetUserId = this.currentUser.id;
    const startEpoch = this._authEpoch;
    const isSameSession = () => Boolean(this.currentUser && this.currentUser.id === targetUserId && this._authEpoch === startEpoch);

    this._syncAuthCartPromise = (async () => {
      try {
      const { data: profile, error } = await this.sb
        .from('profiles')
        .select('*')
        .eq('id', targetUserId)
        .maybeSingle();

      if (!isSameSession()) return;

      if (error) {
        console.warn(this.logPrefix, 'Error fetching profile:', error);
        this.updateUserAvatar();
        return;
      }

      const oauthIdentity = this.getActiveOAuthIdentity(this.currentUser);
      const initialPhone = oauthIdentity.phone || this._pendingAuthPhone || '';
      this._pendingAuthPhone = '';

      if (!profile) {
        const nowIso = new Date().toISOString();
        const newProfile = {
          id: targetUserId,
          email: oauthIdentity.email || this.currentUser.email || '',
          full_name: oauthIdentity.fullName || '',
          avatar_url: oauthIdentity.avatarUrl || '',
          messenger: 'telegram',
          phone: initialPhone,
          address: '',
          preferred_lang: window.i18n?.currentLang || 'ru',
          onboarding_completed: localStorage.getItem('freshmarket_hide_onboarding') === 'true',
          shop_layout: this.shopLayout || 'grid-2',
          default_replacement_policy: localStorage.getItem('freshmarket_replacement_policy') || 'call_to_agree',
          cart: this.cart || {},
          cart_updated_at: nowIso,
          updated_at: nowIso
        };
        await this.sb.from('profiles').upsert(newProfile);
        if (!isSameSession()) return;
        this.userProfile = newProfile;
        localStorage.setItem('freshmarket_user_profile', JSON.stringify(this.sanitizeCachedProfile(newProfile)));
        localStorage.setItem('freshmarket_cart_synced_user', targetUserId);
        this.updateUserAvatar();
        return;
      }

      this.userProfile = profile;
      const profilePatch = {};
      if (oauthIdentity.avatarUrl && oauthIdentity.avatarUrl !== profile.avatar_url) {
        profile.avatar_url = oauthIdentity.avatarUrl;
        profilePatch.avatar_url = oauthIdentity.avatarUrl;
      }
      if (oauthIdentity.fullName && oauthIdentity.fullName !== profile.full_name) {
        profile.full_name = oauthIdentity.fullName;
        profilePatch.full_name = oauthIdentity.fullName;
      }
      if (oauthIdentity.phone && !profile.phone) {
        profile.phone = oauthIdentity.phone;
        profilePatch.phone = oauthIdentity.phone;
      }
      if (Object.keys(profilePatch).length > 0) {
        this.updateProfileField(profilePatch);
      }
      localStorage.setItem('freshmarket_user_profile', JSON.stringify(this.sanitizeCachedProfile(profile)));

      // Remove legacy unscoped contact/address keys if present
      ['freshmarket_customer_messenger', 'freshmarket_customer_phone', 'freshmarket_customer_address', 'freshmarket_customer_address_name', 'freshmarket_default_address'].forEach((k) => {
        try { localStorage.removeItem(k); } catch (_) {}
      });

      // 2. Cross-device Preferences Synchronization
      // A. Preferred Language
      if (profile.preferred_lang && window.i18n && window.i18n.currentLang !== profile.preferred_lang) {
        window.i18n.setLanguage(profile.preferred_lang);
      }

      // B. Onboarding Completed State
      if (profile.onboarding_completed) {
        localStorage.setItem('freshmarket_hide_onboarding', 'true');
        if (this.onboardingOverlay && this.onboardingOverlay.style.display !== 'none') {
          this.finishOnboarding();
        }
      }

      // C. Shop Layout (grid-1 / grid-2 / grid-3) — localStorage takes priority; profile.shop_layout is fallback only when localStorage is empty
      const localShopLayout = localStorage.getItem('freshmarket_shop_layout');
      if (!['grid-1', 'grid-2', 'grid-3'].includes(localShopLayout) && profile.shop_layout && ['grid-1', 'grid-2', 'grid-3'].includes(profile.shop_layout)) {
        this.shopLayout = profile.shop_layout;
        localStorage.setItem('freshmarket_shop_layout', profile.shop_layout);
        this.applyShopLayout();
      }

      // D. Default Replacement Policy
      if (profile.default_replacement_policy) {
        localStorage.setItem('freshmarket_replacement_policy', profile.default_replacement_policy);
        const radio = document.querySelector(`input[name="replacementPolicy"][value="${profile.default_replacement_policy}"]`);
        if (radio) radio.checked = true;
      }

      // 3. Cross-device Cart Synchronization with Guaranteed Guest Cart Protection
      const cloudCart = (profile.cart && typeof profile.cart === 'object' && !Array.isArray(profile.cart))
        ? profile.cart
        : {};

      const cloudKeys = Object.keys(cloudCart);
      const localKeys = Object.keys(this.cart || {});
      const syncedUserKey = 'freshmarket_cart_synced_user';
      const lastSyncedUser = localStorage.getItem(syncedUserKey);
      const localUpdatedAt = parseInt(localStorage.getItem('freshmarket_cart_updated_at') || '0', 10);
      const cloudUpdatedAt = profile.cart_updated_at
        ? new Date(profile.cart_updated_at).getTime()
        : (profile.updated_at ? new Date(profile.updated_at).getTime() : 0);

      const isFirstLoginOnDevice = lastSyncedUser !== targetUserId;

      if (isFirstLoginOnDevice) {
        // Scenario 1: Initial login of guest on clean/unowned device
        if (localKeys.length > 0 && cloudKeys.length === 0) {
          const now = Date.now();
          localStorage.setItem('freshmarket_cart', JSON.stringify(this.cart));
          localStorage.setItem('freshmarket_cart_updated_at', String(now));
          this.updateCartUi();
          this.renderProducts();
          if (this.currentView === 'cart') this.renderCartModalList();
          this.syncCartToCloud(true);
        } else if (localKeys.length > 0 && cloudKeys.length > 0) {
          const mergedCart = { ...cloudCart, ...this.cart };
          this.cart = mergedCart;
          const now = Date.now();
          localStorage.setItem('freshmarket_cart', JSON.stringify(mergedCart));
          localStorage.setItem('freshmarket_cart_updated_at', String(now));
          this.updateCartUi();
          this.renderProducts();
          if (this.currentView === 'cart') this.renderCartModalList();
          this.syncCartToCloud(true);
        } else if (localKeys.length === 0 && cloudKeys.length > 0) {
          this.cart = cloudCart;
          localStorage.setItem('freshmarket_cart', JSON.stringify(cloudCart));
          localStorage.setItem('freshmarket_cart_updated_at', String(cloudUpdatedAt || Date.now()));
          this.updateCartUi();
          this.renderProducts();
          if (this.currentView === 'cart') this.renderCartModalList();
        }
        localStorage.setItem(syncedUserKey, targetUserId);
      } else {
        // Scenario 2: Regular cross-device LWW cart sync for the same account
        const localCartStr = JSON.stringify(this.cart || {});
        const cloudCartStr = JSON.stringify(cloudCart);

        if (localCartStr !== cloudCartStr) {
          if (cloudUpdatedAt >= localUpdatedAt) {
            this.cart = cloudCart;
            localStorage.setItem('freshmarket_cart', cloudCartStr);
            localStorage.setItem('freshmarket_cart_updated_at', String(cloudUpdatedAt || Date.now()));
            this.updateCartUi();
            this.renderProducts();
            if (this.currentView === 'cart') this.renderCartModalList();
          } else {
            this.syncCartToCloud(true);
          }
        }
      }

      if (!isSameSession()) return;
      localStorage.setItem(syncedUserKey, targetUserId);
      this.updateUserAvatar();
    } catch (err) {
      console.warn(this.logPrefix, 'Error syncing profile & cart:', err);
    } finally {
      this.isSyncingAuthCart = false;
      this._syncAuthCartPromise = null;
      if (this.currentView === 'profile') {
        this.renderProfileView();
      } else if (this.currentView === 'cart') {
        this.renderCartModalList();
      }
    }
    })();

    return this._syncAuthCartPromise;
  }

  async updateProfileField(fields) {
    if (!this.sb || !this.currentUser) return;
    const targetUserId = this.currentUser.id;
    const startEpoch = this._authEpoch;
    try {
      const { error } = await this.sb.from('profiles').update({
        ...fields,
        updated_at: new Date().toISOString()
      }).eq('id', targetUserId);
      if (error) {
        console.warn(this.logPrefix, 'Error updating profile fields:', error);
        return;
      }
      if (this._authEpoch !== startEpoch || this.currentUser?.id !== targetUserId) return;
      if (this.userProfile && this.userProfile.id === targetUserId) {
        Object.assign(this.userProfile, fields);
        localStorage.setItem('freshmarket_user_profile', JSON.stringify(this.sanitizeCachedProfile(this.userProfile)));
      }
    } catch (err) {
      console.warn(this.logPrefix, 'Error updating profile fields:', err);
    }
  }

  syncCartToCloud(immediate = false) {
    if (!this.sb || !this.currentUser) return;
    const targetUserId = this.currentUser.id;
    const startEpoch = this._authEpoch;
    if (this.cloudCartDebounceTimer) {
      clearTimeout(this.cloudCartDebounceTimer);
      this.cloudCartDebounceTimer = null;
    }

    const doSync = async () => {
      if (!this.sb || !this.currentUser || this.currentUser.id !== targetUserId || this._authEpoch !== startEpoch) {
        return;
      }
      try {
        const cartPayload = (this.cart && typeof this.cart === 'object') ? this.cart : {};
        const nowIso = new Date().toISOString();
        const nowMs = new Date(nowIso).getTime();

        // 1. Try direct update first (updating cart_updated_at dedicated timestamp)
        const { error: updateErr } = await this.sb
          .from('profiles')
          .update({
            cart: cartPayload,
            cart_updated_at: nowIso,
            updated_at: nowIso
          })
          .eq('id', targetUserId);

        if (this._authEpoch !== startEpoch || this.currentUser?.id !== targetUserId) return;

        if (updateErr) {
          // 2. If update failed (e.g. profile row does not exist yet), try upsert
          const { error: upsertErr } = await this.sb
            .from('profiles')
            .upsert({
              id: targetUserId,
              cart: cartPayload,
              cart_updated_at: nowIso,
              updated_at: nowIso
            }, { onConflict: 'id' });
          if (this._authEpoch !== startEpoch || this.currentUser?.id !== targetUserId) return;
          if (upsertErr) {
            console.warn(this.logPrefix, 'Failed to sync cart to cloud:', upsertErr);
          } else {
            localStorage.setItem('freshmarket_cart_updated_at', String(nowMs));
          }
        } else {
          localStorage.setItem('freshmarket_cart_updated_at', String(nowMs));
        }
      } catch (err) {
        console.warn(this.logPrefix, 'Error syncing cart to cloud:', err);
      }
    };

    if (immediate) {
      doSync();
    } else {
      this.cloudCartDebounceTimer = setTimeout(doSync, 200);
    }
  }

  setupRealtimeProfileSync() {
    if (!this.sb || !this.currentUser || !navigator.onLine) return;
    if (this.realtimeCartChannel) {
      try {
        this.sb.removeChannel(this.realtimeCartChannel);
      } catch (_) {}
      this.realtimeCartChannel = null;
    }

    try {
      this.realtimeCartChannel = this.sb.channel(`cart-sync-${this.currentUser.id}`)
        .on('postgres_changes', {
          event: 'UPDATE',
          schema: 'public',
          table: 'profiles',
          filter: `id=eq.${this.currentUser.id}`
        }, (payload) => {
          if (payload?.new) {
            this.handleRemoteProfileUpdate(payload.new);
          }
        })
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            console.log(this.logPrefix, 'Realtime profile sync active');
          }
        });
    } catch (err) {
      console.warn(this.logPrefix, 'Could not initialize realtime channel:', err);
    }
  }

  teardownRealtimeProfileSync() {
    if (this.realtimeCartChannel && this.sb) {
      try {
        this.sb.removeChannel(this.realtimeCartChannel);
      } catch (_) {}
      this.realtimeCartChannel = null;
    }
  }

  handleRemoteProfileUpdate(remoteProfile) {
    if (this.isSyncingAuthCart) return;
    if (!remoteProfile || !this.currentUser || remoteProfile.id !== this.currentUser.id) return;

    const cloudCart = (remoteProfile.cart && typeof remoteProfile.cart === 'object' && !Array.isArray(remoteProfile.cart))
      ? remoteProfile.cart
      : {};

    const localCartStr = JSON.stringify(this.cart || {});
    const cloudCartStr = JSON.stringify(cloudCart);
    const cloudUpdatedAt = remoteProfile.cart_updated_at
      ? new Date(remoteProfile.cart_updated_at).getTime()
      : (remoteProfile.updated_at ? new Date(remoteProfile.updated_at).getTime() : 0);
    const localUpdatedAt = parseInt(localStorage.getItem('freshmarket_cart_updated_at') || '0', 10);

    // Применяем удаленное состояние только если оно новее локального (LWW, включая очистку после заказа на другом устройстве)
    if (localCartStr !== cloudCartStr && cloudUpdatedAt > localUpdatedAt) {
      this.cart = cloudCart;
      localStorage.setItem('freshmarket_cart', cloudCartStr);
      localStorage.setItem('freshmarket_cart_updated_at', String(cloudUpdatedAt));
      this.updateCartUi();
      this.renderProducts();
      if (this.currentView === 'cart') {
        this.renderCartModalList();
        this.prefillCheckoutData();
      }
    }
  }

  setupRealtimeOrdersSync() {
    if (!this.sb || !this.currentUser || !navigator.onLine) return;
    if (this.realtimeOrdersChannel) {
      try {
        this.sb.removeChannel(this.realtimeOrdersChannel);
      } catch (_) {}
      this.realtimeOrdersChannel = null;
    }

    try {
      this.realtimeOrdersChannel = this.sb.channel(`customer-orders-${this.currentUser.id}`)
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `user_id=eq.${this.currentUser.id}`
        }, (payload) => {
          this.handleRemoteOrderUpdate(payload);
        })
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            console.log(this.logPrefix, 'Realtime orders sync active');
          }
        });
    } catch (err) {
      console.warn(this.logPrefix, 'Could not initialize customer orders realtime channel:', err);
    }
  }

  teardownRealtimeOrdersSync() {
    if (this.realtimeOrdersChannel && this.sb) {
      try {
        this.sb.removeChannel(this.realtimeOrdersChannel);
      } catch (_) {}
      this.realtimeOrdersChannel = null;
    }
  }

  handleRemoteOrderUpdate(payload) {
    if (!payload) return;
    const { eventType, new: newRecord } = payload;
    if (eventType === 'UPDATE' && newRecord) {
      const orderId = newRecord.id;
      const orderNum = newRecord.order_number || 'RP-ЗАКАЗ';
      const newStatus = newRecord.status || 'pending';

      if (Array.isArray(this.cachedUserOrders) && this.currentUser?.id && newRecord.user_id === this.currentUser.id) {
        const idx = this.cachedUserOrders.findIndex(o => o.id === orderId);
        if (idx >= 0) {
          const oldStatus = this.cachedUserOrders[idx].status;
          this.cachedUserOrders[idx] = {
            ...this.cachedUserOrders[idx],
            ...newRecord
          };
          try {
            const ordersKey = this.getUserOrdersStorageKey(this.currentUser.id);
            if (ordersKey) {
              localStorage.setItem(ordersKey, JSON.stringify(this.cachedUserOrders.slice(0, 30)));
            }
          } catch (_) {}

          if (oldStatus !== newStatus) {
            const statusKeyMap = {
              new: 'status_pending',
              shopping: 'status_purchasing',
              needs_confirmation: 'status_clarify'
            };
            const statusKey = statusKeyMap[newStatus] || `status_${newStatus}`;
            const rawTranslation = window.i18n ? window.i18n.t(`orders.${statusKey}`) : '';
            const statusLabel = (rawTranslation && rawTranslation !== `orders.${statusKey}`) ? rawTranslation : newStatus;
            const toastText = window.i18n
              ? `${orderNum}: ${statusLabel}`
              : `Заказ ${orderNum}: ${statusLabel}`;
            this.showToast?.(toastText, 'info', 4000);
          }

          if (this.currentView === 'orders') {
            this.renderOrdersList();
          }
          this.loadOrders(true);
          return;
        }
      }

      if (this.currentView === 'orders') {
        this.loadOrders(true);
      }
    } else if (eventType === 'INSERT') {
      if (this.currentView === 'orders') {
        this.loadOrders();
      }
    }
  }



  // ------------------------------------------------------------------------
  // 3. DOM Elements & Navigation
  // ------------------------------------------------------------------------
  initDomElements() {
    // Header Actions & Search
    this.headerLangPicker = document.getElementById('headerLangPicker');
    this.headerCartBtn = document.getElementById('headerCartBtn');
    this.headerCartBadge = document.getElementById('headerCartBadge');
    this.headerAvatarBtn = document.getElementById('headerAvatarBtn');
    this.btnAuthProfile = document.getElementById('btnAuthProfile');
    this.btnShopHeaderLogout = document.getElementById('btnShopHeaderLogout');
    this.userAvatarIcon = document.getElementById('userAvatarIcon');
    this.shopSearchInput = document.getElementById('shopSearchInput');
    this.shopSearchClear = document.getElementById('shopSearchClear');
    this.shopHomeTabs = document.getElementById('shopHomeTabs');
    this.tabBtnCategories = document.getElementById('tabBtnCategories');
    this.tabBtnProducts = document.getElementById('tabBtnProducts');
    this.tabViewCategories = document.getElementById('tabViewCategories');
    this.tabViewProducts = document.getElementById('tabViewProducts');
    this.shopCategoriesContainer = document.getElementById('shopCategoriesContainer');
    this.shopCategoryGrid = document.getElementById('shopCategoryGrid');
    this.shopProductsGrid = document.getElementById('shopProductsGrid');
    this.shopProductsCount = document.getElementById('shopProductsCount');
    this.applyShopLayout();
    this.setHomeTab(this.activeHomeTab, false, { history: 'none', animate: false });

    // Cart Badge in Navigation
    this.navCartBadge = document.getElementById('navCartBadge');

    // Full-page Tab Views
    this.viewCatalog = document.getElementById('viewCatalog');
    this.viewCart = document.getElementById('viewCart');
    this.viewOrders = document.getElementById('viewOrders');
    this.viewProfile = document.getElementById('viewProfile');

    // Cart View Elements
    this.cartEmptyState = document.getElementById('cartEmptyState');
    this.cartSectionItems = document.getElementById('cartSectionItems');
    this.cartItemsList = document.getElementById('cartItemsList');
    this.checkoutForm = document.getElementById('checkoutForm');
    this.cartAuthGate = document.getElementById('cartAuthGate');
    this.btnCartAuthGate = document.getElementById('btnCartAuthGate');
    this.btnChangeUserProfile = document.getElementById('btnChangeUserProfile');
    this.btnCancelCheckout = document.getElementById('btnCancelCheckout');

    // Orders View Elements
    this.ordersModalBody = document.getElementById('ordersModalBody');

    // Profile View Elements
    this.authModalBody = document.getElementById('authModalBody');

    // Bottom Navigation
    this.navCatalog = document.getElementById('navCatalog');
    this.navCart = document.getElementById('navCart');
    this.navOrders = document.getElementById('navOrders');
    this.navProfile = document.getElementById('navProfile');

    // Onboarding
    this.onboardingOverlay = document.getElementById('onboardingOverlay');
    this.onboardingSlider = document.getElementById('onboardingSlider');
    this.btnSkipOnboarding = document.getElementById('btnSkipOnboarding');
    this.btnNextOnboarding = document.getElementById('btnNextOnboarding');
    this.chkDontShowOnboarding = document.getElementById('chkDontShowOnboarding');

    // Product Bottom Sheet Elements
    this.productBottomSheet = document.getElementById('productBottomSheet');
    this.sheetBtnRemove = document.getElementById('sheetBtnRemove');
    this.sheetBtnSubmit = document.getElementById('sheetBtnSubmit');
    this.sheetProductMedia = document.getElementById('sheetProductMedia');
    this.sheetProductName = document.getElementById('sheetProductName');
    this.sheetProductKhmer = document.getElementById('sheetProductKhmer');
    this.sheetPriceUsd = document.getElementById('sheetPriceUsd');
    this.sheetPriceKhr = document.getElementById('sheetPriceKhr');
    this.sheetFormBadge = document.getElementById('sheetFormBadge');
    this.sheetOptionsGrid = document.getElementById('sheetOptionsGrid');
    this.sheetCommentInput = document.getElementById('sheetCommentInput');
    this.sheetTagsRow = document.getElementById('sheetTagsRow');

    // Floating Cart Bar Elements
    this.floatingCartBar = document.getElementById('floatingCartBar');
    this.floatingCartCount = document.getElementById('floatingCartCount');
    this.floatingCartTotal = document.getElementById('floatingCartTotal');
    this.btnFloatingToCart = document.getElementById('btnFloatingToCart');
    this.activeSheetProductId = null;
    this.activeSheetSelectedQty = null;

    // Alert / Error Dialog Modal Elements
    this.alertDialog = document.getElementById('alertDialog');
    this.dialogTitle = document.getElementById('dialogTitle');
    this.dialogMessage = document.getElementById('dialogMessage');
    this.dialogBtnOk = document.getElementById('dialogBtnOk');
  }

  // ------------------------------------------------------------------------
  // 4. Event Listeners
  // ------------------------------------------------------------------------
  initEventListeners() {
    // Header Actions
    if (this.headerAvatarBtn) {
      this.headerAvatarBtn.addEventListener('click', () => this.switchView('profile'));
    }
    if (this.headerCartBtn) {
      this.headerCartBtn.addEventListener('click', () => this.switchView('cart'));
    }

    // Profile & Auth
    if (this.btnAuthProfile) {
      this.btnAuthProfile.addEventListener('click', () => this.openAuthModal());
    }

    if (this.btnShopHeaderLogout) {
      this.btnShopHeaderLogout.addEventListener('click', () => this.handleCustomerLogout());
    }

    // Product Bottom Sheet & Floating Bar listeners
    if (this.productBottomSheet) {
      this.productBottomSheet.addEventListener('click', (e) => {
        if (e.target === this.productBottomSheet) this.closeProductSheet();
      });
    }
    if (this.sheetBtnSubmit) {
      this.sheetBtnSubmit.addEventListener('click', () => this.submitProductSheet());
    }
    if (this.sheetBtnRemove) {
      this.sheetBtnRemove.addEventListener('click', () => this.removeProductFromSheet());
    }
    if (this.btnFloatingToCart) {
      this.btnFloatingToCart.addEventListener('click', () => this.switchView('cart'));
    }

    // Dismissible market schedule banner in Cart (remembered in sessionStorage)
    const scheduleBanner = document.getElementById('marketScheduleBanner');
    const btnCloseScheduleBanner = document.getElementById('btnCloseScheduleBanner');
    if (scheduleBanner) {
      try {
        if (sessionStorage.getItem('freshmarket_schedule_banner_dismissed') === '1') {
          scheduleBanner.style.display = 'none';
        }
      } catch (_) {}
      if (btnCloseScheduleBanner) {
        btnCloseScheduleBanner.addEventListener('click', () => {
          scheduleBanner.style.display = 'none';
          try {
            sessionStorage.setItem('freshmarket_schedule_banner_dismissed', '1');
          } catch (_) {}
        });
      }
    }
    if (this.sheetTagsRow) {
      this.sheetTagsRow.querySelectorAll('.sheet-tag-btn').forEach((tagBtn) => {
        tagBtn.addEventListener('click', () => {
          const tagKey = tagBtn.dataset.tagKey;
          const tagText = (tagKey && window.i18n ? window.i18n.t(`product.${tagKey}`) : null) || tagBtn.dataset.tag || tagBtn.textContent.trim();
          if (!this.sheetCommentInput) return;
          if (this.sheetCommentInput.value) {
            if (!this.sheetCommentInput.value.includes(tagText)) {
              this.sheetCommentInput.value += ', ' + tagText;
            }
          } else {
            this.sheetCommentInput.value = tagText;
          }
        });
      });
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.productBottomSheet && this.productBottomSheet.style.display === 'flex') {
        this.closeProductSheet();
      }
    });

    // i18n Language change reactive re-render
    window.addEventListener('freshmarket:langchange', () => {
      this.renderCategories();
      this.renderProducts();
      this.updateCartUi();
      if (this.productBottomSheet && this.productBottomSheet.style.display === 'flex' && this.activeSheetProductId) {
        this.openProductSheet(this.activeSheetProductId);
      }
      this.updateScheduleHeaderUi();
      if (this.onboardingOverlay && this.onboardingOverlay.style.display === 'flex') {
        this.setSlide(this.currentSlide || 0);
      }
      if (this.currentView === 'cart') {
        this.renderCartModalList();
        this.prefillCheckoutData();
        this.updateNightCutoffBanner();
      } else if (this.currentView === 'orders') {
        this.loadOrders();
      } else if (this.currentView === 'profile') {
        this.renderProfileView();
      }
      if (this.currentDeliveryDistance !== undefined && typeof getDeliveryZoneByDistance === 'function') {
        const currentZoneInfo = getDeliveryZoneByDistance(this.currentDeliveryDistance);
        this.updateDeliveryMapBadge(currentZoneInfo, this.currentDeliveryDistance);
      }
      if (window.i18n) {
        this.showToast(window.i18n.t('toasts.lang_changed'), 'info', 2000);
        if (this.sb && this.currentUser) {
          this.updateProfileField({ preferred_lang: window.i18n.currentLang });
        }
      }
    });

    // Cross-device / Cross-tab focus & storage re-sync (Landing <-> Shop, multi-tab)
    const verifyAndResyncActiveSession = () => {
      if (!this.sb) return;
      const sessionHelper = window.FreshMarketSessionStorage;
      if (sessionHelper) {
        const authInfo = sessionHelper.getAuthSessionInfo();
        if (!authInfo.hasSession && (this.currentUser || this.userProfile)) {
          this.resetClientAccountState({
            removeAuth: false,
            explicitLogout: true
          });
          return;
        }
        if (authInfo.hasSession && this.currentUser && authInfo.userId !== this.currentUser.id) {
          this.resetClientAccountState({
            removeAuth: false,
            explicitLogout: false,
            preservePendingSyncFor: this.currentUser.id,
            skipViewRefresh: true
          });
          this.checkInitialSession();
          return;
        }
      }
      if (this.currentUser) {
        this.loadUserProfileAndSyncCart();
        if (this.currentView === 'orders') {
          this.loadOrders(true);
        }
      }
      if (this.sb && navigator.onLine && (Date.now() - (this._serverScheduleFetchedAt || 0) > 60000)) {
        this.loadDeliverySchedule();
      } else {
        this.updateNightCutoffBanner();
      }
    };

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        verifyAndResyncActiveSession();
      }
    });
    window.addEventListener('focus', verifyAndResyncActiveSession);
    window.addEventListener('storage', (e) => {
      if (!e || e.key === 'freshmarket_customer_auth' || e.key === 'freshmarket_session_owner') {
        verifyAndResyncActiveSession();
      }
    });

    // Reactive Storage Change listener (Cross-tab synchronization)
    window.addEventListener('storage', (e) => {
      if (e.key === 'freshmarket_khr_rate') {
        this.khrRate = this.getKhrRate();
        this.renderProducts();
      } else if (e.key === 'freshmarket_cart') {
        this.cart = this.loadCart();
        this.updateCartUi();
        this.renderProducts();
        if (this.currentView === 'cart') {
          this.renderCartModalList();
        }
      } else if (e.key === 'freshmarket_shop_layout') {
        const nextLayout = e.newValue;
        this.shopLayout = ['grid-1', 'grid-2', 'grid-3'].includes(nextLayout) ? nextLayout : 'grid-2';
        this.applyShopLayout();
        const layoutSelector = document.getElementById('profileLayoutSelector');
        if (layoutSelector) {
          layoutSelector.querySelectorAll('.messenger-pill').forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.layout === this.shopLayout);
          });
        }
      }
    });
    window.addEventListener('freshmarket:ratechange', (e) => {
      if (e.detail && e.detail.rate) {
        this.khrRate = e.detail.rate;
      } else {
        this.khrRate = this.getKhrRate();
      }
      this.renderProducts();
    });

    // Search
    if (this.shopSearchInput) {
      this.shopSearchInput.addEventListener('input', (e) => {
        const val = e.target.value.trim();
        if (this.shopSearchClear) {
          this.shopSearchClear.style.display = val ? 'flex' : 'none';
        }
        if (val.length >= 2) {
          this.searchQuery = val.toLowerCase();
          this.setHomeTab('products', true, { history: 'replace', animate: false });
          if (this.selectedCategory !== 'all') {
            this.selectedCategory = 'all';
            this.renderCategories();
          }
        } else {
          this.searchQuery = '';
        }
        this.renderProducts();
      });
    }

    if (this.shopSearchClear) {
      this.shopSearchClear.addEventListener('click', () => {
        if (this.shopSearchInput) {
          this.shopSearchInput.value = '';
          this.searchQuery = '';
          this.shopSearchClear.style.display = 'none';
          this.shopSearchInput.focus();
          this.renderProducts();
        }
      });
    }

    // Cart Modal
    if (this.btnCloseCart) {
      this.btnCloseCart.addEventListener('click', () => this.closeCartModal());
    }
    if (this.btnCancelCheckout) {
      this.btnCancelCheckout.addEventListener('click', () => this.closeCartModal());
    }
    if (this.btnCartAuthGate) {
      this.btnCartAuthGate.addEventListener('click', () => {
        this.switchView('profile');
      });
    }
    if (this.btnChangeUserProfile) {
      this.btnChangeUserProfile.addEventListener('click', () => {
        this.switchView('profile');
      });
    }

    // Checkout Form
    if (this.checkoutForm) {
      this.checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleCheckoutSubmit();
      });

      this.checkoutForm.querySelectorAll('input[name="replacementPolicy"]').forEach((r) => {
        r.addEventListener('change', (e) => {
          const val = e.target.value;
          localStorage.setItem('freshmarket_replacement_policy', val);
          this.updateCartPreferencesBadge(val);
          if (this.sb && this.currentUser) {
            this.updateProfileField({ default_replacement_policy: val });
          }
        });
      });

      this.setupDeliveryLocationHandlers();
    }

    // Home Screen Segmented Tabs
    if (this.tabBtnCategories) {
      this.tabBtnCategories.addEventListener('click', () => {
        this.setHomeTab('categories', true, { history: 'push', animate: true });
      });
    }
    if (this.tabBtnProducts) {
      this.tabBtnProducts.addEventListener('click', () => {
        this.setHomeTab('products', true, { history: 'push', animate: true });
      });
    }

    // Bottom Navigation (Full View Switching)
    if (this.navCatalog) {
      this.navCatalog.addEventListener('click', () => {
        if (this.currentView === 'catalog') {
          const needsReset = this.activeHomeTab !== 'categories' || this.selectedCategory !== 'all';
          this.setHomeTab('categories', true, { history: 'none', animate: needsReset });
          this.selectedCategory = 'all';
          this.renderCategories();
          this.renderProducts();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          if (needsReset) {
            this.syncHistoryState('push');
          }
        } else {
          this.switchView('catalog');
        }
      });
    }
    if (this.navCart) {
      this.navCart.addEventListener('click', () => {
        if (this.currentView === 'cart') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          this.switchView('cart');
        }
      });
    }
    if (this.navOrders) {
      this.navOrders.addEventListener('click', () => {
        if (this.currentView === 'orders') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          this.switchView('orders');
        }
      });
    }

    // Orders view segmented tabs: Current / Upcoming / Archive
    document.querySelectorAll('#ordersSegmentedTabs [data-orders-tab]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const tab = e.currentTarget.dataset.ordersTab;
        if (tab && tab !== this.currentOrdersTab) {
          this.currentOrdersTab = tab;
          this.renderOrdersList();
          this.syncHistoryState('replace');
        }
      });
    });

    if (this.navProfile) {
      this.navProfile.addEventListener('click', () => {
        if (this.currentView === 'profile') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          this.switchView('profile');
        }
      });
    }

    // Online/Offline status
    window.addEventListener('online', () => {
      this.showToast(window.i18n ? window.i18n.t('toasts.network_restored') : '🟢 Сеть восстановлена: обновляем каталог...');
      this.loadServiceSettings();
      this.loadDeliverySchedule();
      this.setupRealtimeServiceSettingsSync();
      if (this.currentUser) {
        this.setupRealtimeProfileSync();
        this.setupRealtimeOrdersSync();
      }
      if (!this.isGeoGateBlocked()) {
        this.loadCatalog();
      }
    });

    window.addEventListener('offline', () => {
      this.teardownRealtimeServiceSettingsSync();
      this.teardownRealtimeProfileSync();
      this.teardownRealtimeOrdersSync();
      this.showToast(window.i18n ? window.i18n.t('toasts.network_lost') : '📡 Потеряно соединение с интернетом');
      if (!this.isGeoGateBlocked()) {
        this.showOfflineState();
      }
    });
  }

  isStandalonePwa() {
    return (
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true
    );
  }

  isAndroidDevice() {
    return /Android/i.test(navigator.userAgent || '');
  }

  runWithViewTransition(mutationFn, { animate = true } = {}) {
    if (typeof mutationFn !== 'function') return;
    const reducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canTransition =
      animate &&
      !reducedMotion &&
      typeof document.startViewTransition === 'function' &&
      document.visibilityState === 'visible' &&
      !document.body.classList.contains('modal-open');

    if (!canTransition) {
      mutationFn();
      return;
    }

    const mainEl = document.querySelector('.shop-main-content');
    try {
      if (mainEl) mainEl.classList.add('vt-transitioning');
      const vt = document.startViewTransition(() => {
        mutationFn();
      });
      const cleanup = () => {
        if (mainEl) mainEl.classList.remove('vt-transitioning');
      };
      if (vt && vt.finished) {
        vt.finished.then(cleanup, cleanup);
      } else {
        cleanup();
      }
    } catch (_) {
      if (mainEl) mainEl.classList.remove('vt-transitioning');
      mutationFn();
    }
  }

  parseNavHash(rawHash = '') {
    const hash = String(rawHash || '').replace(/^#/, '').trim();
    if (!hash || hash === '_=_' || hash.includes('access_token=') || hash.includes('refresh_token=')) {
      return null;
    }
    if (hash === 'cart') return { view: 'cart', homeTab: 'categories', category: 'all' };
    if (hash === 'profile') return { view: 'profile', homeTab: 'categories', category: 'all' };
    if (hash === 'products') return { view: 'catalog', homeTab: 'products', category: 'all' };
    if (hash === 'categories') return { view: 'catalog', homeTab: 'categories', category: 'all' };
    if (hash === 'orders' || hash.startsWith('orders/')) {
      const sub = hash.split('/')[1] || 'current';
      const ordersTab = ['current', 'upcoming', 'archive'].includes(sub) ? sub : 'current';
      return { view: 'orders', ordersTab };
    }
    if (hash.startsWith('cat=')) {
      const cat = decodeURIComponent(hash.slice(4) || 'all') || 'all';
      return { view: 'catalog', homeTab: 'products', category: cat };
    }
    if (hash.startsWith('product=')) {
      const productId = decodeURIComponent(hash.slice(8) || '').trim();
      if (productId) {
        return { view: 'catalog', homeTab: 'products', category: 'all', productId };
      }
    }
    return null;
  }

  serializeNavHash(state = {}) {
    if (state.modal === 'product' && state.productId) {
      return `#product=${encodeURIComponent(state.productId)}`;
    }
    const view = state.view || 'catalog';
    if (view === 'cart') return '#cart';
    if (view === 'profile') return '#profile';
    if (view === 'orders') {
      return state.ordersTab && state.ordersTab !== 'current'
        ? `#orders/${state.ordersTab}`
        : '#orders';
    }
    if ((state.homeTab || 'categories') === 'products') {
      const cat = state.category || 'all';
      return cat !== 'all' ? `#cat=${encodeURIComponent(cat)}` : '#products';
    }
    return '';
  }

  getRouteScrollKey(state = {}) {
    const view = state.view || 'catalog';
    if (view === 'catalog') {
      return `catalog:${state.homeTab || 'categories'}:${state.category || 'all'}`;
    }
    if (view === 'orders') {
      return `orders:${state.ordersTab || 'current'}`;
    }
    return view;
  }

  getActiveModalName() {
    if (this.alertDialog && this.alertDialog.style.display === 'flex') return 'alert';
    if (this.geodataDialog && this.geodataDialog.style.display === 'flex') return 'geodata';
    if (this.productBottomSheet && this.productBottomSheet.style.display === 'flex') return 'product';
    if (this.onboardingOverlay && this.onboardingOverlay.style.display === 'flex') return 'onboarding';
    return null;
  }

  buildNavState(overrides = {}) {
    const base = {
      fmNav: true,
      navIdx: this._navCursor,
      view: this.currentView || 'catalog',
      homeTab: this.activeHomeTab || 'categories',
      category: this.selectedCategory || 'all',
      ordersTab: this.currentOrdersTab || 'current',
      modal: overrides.modal !== undefined ? overrides.modal : null,
      productId: overrides.productId !== undefined ? overrides.productId : null
    };
    return Object.assign(base, overrides);
  }

  getNavUrl(state) {
    const base = window.location.pathname + window.location.search;
    const hash = this.serializeNavHash(state);
    return hash ? `${base}${hash}` : base;
  }

  isTopHistoryModal(modalName) {
    return Boolean(window.history.state && window.history.state.fmNav && window.history.state.modal === modalName);
  }

  clearExitGuardRearm() {
    if (this._exitGuardRearmTimer) {
      clearTimeout(this._exitGuardRearmTimer);
      this._exitGuardRearmTimer = null;
    }
  }

  ensureExitGuardBasePushed() {
    if (!this._useExitGuard) return;
    if (window.history.state && window.history.state.fmExitGuard) {
      this.clearExitGuardRearm();
      const rootState = this.buildNavState({
        view: 'catalog',
        homeTab: 'categories',
        category: 'all',
        modal: null,
        productId: null
      });
      this._navCursor = 0;
      rootState.navIdx = 0;
      window.history.pushState(rootState, document.title, this.getNavUrl(rootState));
      this._navMaxCursor = 0;
    }
  }

  syncHistoryState(mode = 'push', overrides = {}) {
    if (!this._navHistoryReady || this._isRestoringHistory || this.isHandlingOAuthCallback) return;

    const currentTop = window.history.state;
    const nextState = this.buildNavState(overrides);
    const nextUrl = this.getNavUrl(nextState);

    if (mode === 'replace') {
      if (currentTop && currentTop.fmExitGuard) {
        this.ensureExitGuardBasePushed();
        return;
      }
      nextState.navIdx = this._navCursor;
      window.history.replaceState(nextState, document.title, nextUrl);
      return;
    }

    if (currentTop && currentTop.fmExitGuard) {
      this.ensureExitGuardBasePushed();
    }

    // Avoid pushing identical route duplicates
    if (
      currentTop &&
      currentTop.fmNav &&
      currentTop.view === nextState.view &&
      currentTop.homeTab === nextState.homeTab &&
      currentTop.category === nextState.category &&
      currentTop.ordersTab === nextState.ordersTab &&
      currentTop.modal === nextState.modal &&
      currentTop.productId === nextState.productId
    ) {
      window.history.replaceState(currentTop, document.title, nextUrl);
      return;
    }

    if (currentTop && currentTop.fmNav && !currentTop.modal) {
      this._scrollByRoute.set(this.getRouteScrollKey(currentTop), window.scrollY || 0);
    }

    this._navCursor += 1;
    this._navMaxCursor = this._navCursor;
    nextState.navIdx = this._navCursor;
    window.history.pushState(nextState, document.title, nextUrl);
  }

  pushModalHistory(modalName, extra = {}) {
    if (!this._navHistoryReady || this._isRestoringHistory) return;
    if (this.isTopHistoryModal(modalName)) {
      if (modalName === 'product' && extra.productId) {
        const updated = this.buildNavState({ modal: 'product', productId: extra.productId });
        window.history.replaceState(updated, document.title, this.getNavUrl(updated));
      }
      return;
    }
    this.syncHistoryState('push', { modal: modalName, ...extra });
  }

  popModalHistory(expectedModal, onAfterPop = null) {
    if (!this._navHistoryReady || !this.isTopHistoryModal(expectedModal)) {
      if (typeof onAfterPop === 'function') onAfterPop();
      return;
    }
    if (this._pendingModalPop && this._pendingModalPop.timerId) {
      clearTimeout(this._pendingModalPop.timerId);
    }
    this._pendingModalPop = {
      expectedModal,
      callback: typeof onAfterPop === 'function' ? onAfterPop : null,
      timerId: setTimeout(() => {
        if (!this._pendingModalPop) return;
        const cb = this._pendingModalPop.callback;
        this._pendingModalPop = null;
        if (typeof cb === 'function') cb();
      }, 160)
    };
    window.history.back();
  }

  initNavigationController({ hasOAuthParams = false, initialDeepLink = null } = {}) {
    if (this._navHistoryReady) return;
    this._navHistoryReady = true;
    this._useExitGuard = this.isAndroidDevice() || this.isStandalonePwa();

    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    const existingState = window.history.state;
    const isNonRootInitial = Boolean(
      initialDeepLink &&
        (initialDeepLink.view !== 'catalog' ||
          initialDeepLink.homeTab === 'products' ||
          (initialDeepLink.category && initialDeepLink.category !== 'all'))
    );

    if (!hasOAuthParams && (!existingState || (!existingState.fmNav && !existingState.fmExitGuard))) {
      const rootState = this.buildNavState({
        navIdx: 0,
        view: 'catalog',
        homeTab: 'categories',
        category: 'all',
        ordersTab: 'current',
        modal: null,
        productId: null
      });
      const baseRootUrl = window.location.pathname + window.location.search;

      if (this._useExitGuard) {
        window.history.replaceState({ fmExitGuard: true, navIdx: -1 }, document.title, baseRootUrl);
        this._navCursor = 0;
        this._navMaxCursor = 0;
        window.history.pushState(rootState, document.title, this.getNavUrl(rootState));

        if (isNonRootInitial) {
          this._navCursor = 1;
          this._navMaxCursor = 1;
          const initialState = this.buildNavState({ navIdx: 1 });
          window.history.pushState(initialState, document.title, this.getNavUrl(initialState));
        }
      } else {
        this._navCursor = 0;
        this._navMaxCursor = 0;
        const initialState = this.buildNavState({ navIdx: 0 });
        window.history.replaceState(initialState, document.title, this.getNavUrl(initialState));
      }
    } else if (existingState && existingState.fmNav && typeof existingState.navIdx === 'number') {
      this._navCursor = existingState.navIdx;
      this._navMaxCursor = Math.max(this._navMaxCursor, existingState.navIdx);
    }

    window.addEventListener('popstate', (event) => this.handlePopState(event));
  }

  handlePopState(event) {
    const state = event ? event.state : null;

    if (this._pendingModalPop) {
      const pending = this._pendingModalPop;
      this._pendingModalPop = null;
      if (pending.timerId) clearTimeout(pending.timerId);
      if (state && typeof state.navIdx === 'number') {
        this._navCursor = Math.max(0, state.navIdx);
      }
      if (typeof pending.callback === 'function') {
        pending.callback();
      }
      return;
    }

    if (state && state.fmExitGuard) {
      const now = Date.now();
      if (now - this._lastBackExitAttemptAt <= 2000) {
        this._lastBackExitAttemptAt = 0;
        this.clearExitGuardRearm();
        return;
      }
      this._lastBackExitAttemptAt = now;
      this.showToast(
        this.t('toasts.back_exit_confirm', 'Нажмите «Назад» ещё раз для выхода'),
        'info',
        2000
      );
      this.clearExitGuardRearm();
      this._exitGuardRearmTimer = setTimeout(() => {
        this._exitGuardRearmTimer = null;
        if (window.history.state && window.history.state.fmExitGuard) {
          this._lastBackExitAttemptAt = 0;
          this.ensureExitGuardBasePushed();
        }
      }, 2100);
      return;
    }

    if (!state || !state.fmNav) {
      const fallbackRoute = this.parseNavHash(window.location.hash) || {
        view: 'catalog',
        homeTab: 'categories',
        category: 'all',
        ordersTab: 'current'
      };
      this.applyNavigationState(fallbackRoute);
      return;
    }

    if (typeof state.navIdx === 'number') {
      this._navCursor = Math.max(0, state.navIdx);
    }
    this.clearExitGuardRearm();

    if (state.modal === 'alert') {
      const cleaned = { ...state, modal: null, productId: null };
      window.history.replaceState(cleaned, document.title, this.getNavUrl(cleaned));
      this.applyNavigationState(cleaned);
      return;
    }

    this.applyNavigationState(state);
  }

  applyNavigationState(targetState = {}) {
    if (this.isGeoGateBlocked()) return;

    this._isRestoringHistory = true;
    try {
      const targetModal = targetState.modal || null;
      const hadRouteChange =
        (targetState.view || 'catalog') !== this.currentView ||
        (targetState.homeTab || 'categories') !== this.activeHomeTab ||
        (targetState.category || 'all') !== this.selectedCategory ||
        (targetState.ordersTab || 'current') !== this.currentOrdersTab;

      // 1. Close overlays that are no longer part of targetState
      if (targetModal !== 'alert' && this.alertDialog && this.alertDialog.style.display === 'flex') {
        if (typeof this._activeAlertDismissHandler === 'function') {
          const fn = this._activeAlertDismissHandler;
          this._activeAlertDismissHandler = null;
          this.closeAlertDialog({ fromPopState: true });
          fn();
        } else {
          this.closeAlertDialog({ fromPopState: true });
        }
      }
      if (targetModal !== 'geodata' && this.geodataDialog && this.geodataDialog.style.display === 'flex') {
        this.closeGeodataPrivacyDialog({ fromPopState: true });
      }
      if (targetModal !== 'product' && this.productBottomSheet && this.productBottomSheet.style.display === 'flex') {
        this.closeProductSheet({ fromPopState: true });
      }
      if (targetModal !== 'onboarding' && this.onboardingOverlay && this.onboardingOverlay.style.display === 'flex') {
        this.finishOnboarding({ fromPopState: true });
      }

      // 2. Apply main view / tabs / category filter
      const nextView = targetState.view || 'catalog';
      const nextHomeTab = targetState.homeTab || 'categories';
      const nextCat = targetState.category || 'all';
      const nextOrdersTab = targetState.ordersTab || 'current';

      if (hadRouteChange) {
        const applyDom = () => {
          if (nextView === 'catalog') {
            this.selectedCategory = nextCat;
            this.setHomeTab(nextHomeTab, false, { history: 'none', animate: false });
          } else if (nextView === 'orders') {
            this.currentOrdersTab = nextOrdersTab;
          }
          if (nextView !== this.currentView) {
            this.switchView(nextView, { history: 'none', animate: false, skipScrollReset: true });
          } else if (nextView === 'catalog') {
            this.renderCategories();
            this.renderProducts();
          } else if (nextView === 'orders') {
            this.renderOrdersList();
          }
        };

        this.runWithViewTransition(applyDom, { animate: !targetModal });

        const savedY = this._scrollByRoute.get(this.getRouteScrollKey(targetState)) || 0;
        requestAnimationFrame(() => {
          window.scrollTo({ top: savedY, behavior: 'instant' });
        });
      }

      // 3. Reopen modal on Forward navigation when supported
      if (targetModal === 'product' && targetState.productId) {
        const exists = this.products.some((p) => String(p.id) === String(targetState.productId));
        if (exists) {
          this.openProductSheet(targetState.productId, { history: 'none' });
        } else {
          this._pendingDeepLinkProductId = targetState.productId;
        }
      } else if (targetModal === 'onboarding') {
        this.openOnboarding({ history: 'none' });
      } else if (targetModal === 'geodata') {
        this.showGeodataPrivacyDialog({ history: 'none' });
      }
    } finally {
      this._isRestoringHistory = false;
    }
  }

  initBottomSheetDragDismiss() {
    if (!this.productBottomSheet) return;
    const card = this.productBottomSheet.querySelector('.product-bottom-sheet-card');
    const handle = document.getElementById('sheetDragHandle');
    const bodyScroll = this.productBottomSheet.querySelector('.sheet-body-scroll');
    if (!card) return;

    let isTracking = false;
    let isDragging = false;
    let startedOnHandle = false;
    let startX = 0;
    let startY = 0;
    let startAt = 0;
    let currentDy = 0;

    const resetCardStyle = () => {
      card.classList.remove('is-dragging');
      card.style.transition = '';
      card.style.transform = '';
    };

    this.productBottomSheet.addEventListener(
      'touchstart',
      (e) => {
        if (this.productBottomSheet.style.display !== 'flex') return;
        if (!e.touches || e.touches.length !== 1) return;
        const target = e.target;
        if (!card.contains(target)) return;

        const interactive = target.closest('input, textarea, select, button, .qty-btn, .qty-select, .sheet-tag-btn, .sheet-option-chip');
        startedOnHandle = Boolean((handle && handle.contains(target)) || target.closest('.sheet-header-product'));
        if (interactive && !startedOnHandle) return;

        const atTop = !bodyScroll || bodyScroll.scrollTop <= 1;
        if (!startedOnHandle && !atTop) return;

        isTracking = true;
        isDragging = false;
        currentDy = 0;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        startAt = Date.now();
      },
      { passive: true }
    );

    this.productBottomSheet.addEventListener(
      'touchmove',
      (e) => {
        if (!isTracking || !e.touches || e.touches.length !== 1) return;
        const dx = e.touches[0].clientX - startX;
        const dy = e.touches[0].clientY - startY;

        if (!isDragging) {
          if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 8) {
            isTracking = false;
            return;
          }
          if (!startedOnHandle && dy <= 6) {
            if (dy < -4) isTracking = false;
            return;
          }
          if (Math.abs(dy) < 6) return;
          isDragging = true;
          card.classList.add('is-dragging');
        }

        const translateY = dy >= 0 ? dy : -Math.min(18, Math.abs(dy) * 0.16);
        currentDy = translateY;
        card.style.transform = `translate3d(0, ${translateY}px, 0)`;
        if (e.cancelable && dy > 0) {
          e.preventDefault();
        }
      },
      { passive: false }
    );

    const finishDrag = () => {
      if (!isTracking) return;
      isTracking = false;
      if (!isDragging) return;
      isDragging = false;

      const elapsed = Math.max(1, Date.now() - startAt);
      const velocity = currentDy / elapsed;
      const shouldDismiss = currentDy > 110 || (velocity > 0.55 && currentDy > 42);

      card.classList.remove('is-dragging');
      if (shouldDismiss) {
        card.style.transition = 'transform 170ms cubic-bezier(0.2, 0.8, 0.2, 1)';
        card.style.transform = 'translate3d(0, 100%, 0)';
        setTimeout(() => {
          resetCardStyle();
          if (this.productBottomSheet && this.productBottomSheet.style.display === 'flex') {
            this.closeProductSheet();
          }
        }, 165);
      } else {
        card.style.transition = 'transform 200ms cubic-bezier(0.2, 0.8, 0.2, 1)';
        card.style.transform = 'translate3d(0, 0, 0)';
        setTimeout(() => {
          resetCardStyle();
        }, 205);
      }
    };

    this.productBottomSheet.addEventListener('touchend', finishDrag, { passive: true });
    this.productBottomSheet.addEventListener('touchcancel', finishDrag, { passive: true });
  }

  getEdgeSwipeIndicator() {
    if (!this._edgeSwipeIndicator) {
      const el = document.createElement('div');
      el.className = 'nav-edge-swipe-indicator';
      el.setAttribute('aria-hidden', 'true');
      el.textContent = '‹';
      document.body.appendChild(el);
      this._edgeSwipeIndicator = el;
    }
    return this._edgeSwipeIndicator;
  }

  initEdgeSwipeNavigation() {
    // Let Safari browser mode use its own hardware-accelerated screen-edge swipe;
    // enable custom edge-swipe pill for Standalone PWA (iOS/Android) and Android Chrome.
    if (!this.isStandalonePwa() && !this.isAndroidDevice()) return;

    let active = false;
    let dir = null;
    let startX = 0;
    let startY = 0;
    let lockedAxis = null;
    let lastSignedDx = 0;

    const resetIndicator = () => {
      if (!this._edgeSwipeIndicator) return;
      this._edgeSwipeIndicator.classList.remove('visible', 'ready');
      this._edgeSwipeIndicator.style.transform = '';
    };

    const canSwipeDirection = (direction) => {
      if (direction === 'back') {
        if (window.navigation && typeof window.navigation.canGoBack === 'boolean') {
          return window.navigation.canGoBack;
        }
        return this._navCursor > 0 || Boolean(this.getActiveModalName());
      }
      if (direction === 'forward') {
        if (this.getActiveModalName()) return false;
        if (window.navigation && typeof window.navigation.canGoForward === 'boolean') {
          return window.navigation.canGoForward;
        }
        return this._navCursor < this._navMaxCursor;
      }
      return false;
    };

    document.addEventListener(
      'touchstart',
      (e) => {
        if (this.isGeoGateBlocked()) return;
        if (!e.touches || e.touches.length !== 1) return;
        const touch = e.touches[0];
        const vw = window.innerWidth || document.documentElement.clientWidth || 375;
        const edgeWidth = 24;

        let candidateDir = null;
        if (touch.clientX <= edgeWidth) {
          candidateDir = 'back';
        } else if (touch.clientX >= vw - edgeWidth) {
          candidateDir = 'forward';
        }
        if (!candidateDir || !canSwipeDirection(candidateDir)) return;

        const target = e.target;
        if (
          target &&
          target.closest(
            '.leaflet-container, .category-filter-pills, .onboarding-slider, input, textarea, select'
          )
        ) {
          return;
        }

        active = true;
        dir = candidateDir;
        startX = touch.clientX;
        startY = touch.clientY;
        lockedAxis = null;
        lastSignedDx = 0;
      },
      { passive: true }
    );

    document.addEventListener(
      'touchmove',
      (e) => {
        if (!active || !e.touches || e.touches.length !== 1) return;
        const dx = e.touches[0].clientX - startX;
        const dy = e.touches[0].clientY - startY;

        if (!lockedAxis) {
          if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
          if (Math.abs(dy) > Math.abs(dx) * 1.1) {
            active = false;
            resetIndicator();
            return;
          }
          lockedAxis = 'x';
        }

        const signedDx = dir === 'back' ? dx : -dx;
        if (signedDx <= 0) {
          lastSignedDx = 0;
          resetIndicator();
          return;
        }

        lastSignedDx = signedDx;
        const progress = Math.min(1, signedDx / 76);
        const indicator = this.getEdgeSwipeIndicator();
        indicator.dataset.dir = dir;
        indicator.textContent = dir === 'back' ? '‹' : '›';
        indicator.classList.add('visible');
        indicator.classList.toggle('ready', signedDx >= 64);

        const offset = dir === 'back' ? -34 + progress * 48 : 34 - progress * 48;
        indicator.style.transform = `translate3d(${offset}px, -50%, 0)`;

        if (e.cancelable && signedDx > 14) {
          e.preventDefault();
        }
      },
      { passive: false }
    );

    const endGesture = () => {
      if (!active) return;
      const shouldTrigger = lockedAxis === 'x' && lastSignedDx >= 64;
      const triggerDir = dir;
      active = false;
      dir = null;
      lockedAxis = null;
      lastSignedDx = 0;
      resetIndicator();

      if (shouldTrigger) {
        if (triggerDir === 'back') {
          window.history.back();
        } else if (triggerDir === 'forward') {
          window.history.forward();
        }
      }
    };

    document.addEventListener('touchend', endGesture, { passive: true });
    document.addEventListener('touchcancel', endGesture, { passive: true });
  }

  switchView(viewName, { history = 'push', animate = true, skipScrollReset = false } = {}) {
    if (this.isGeoGateBlocked()) {
      this._geoGatePendingView = viewName;
      return;
    }
    if (viewName === 'orders' && !this.isUserAuthenticated()) {
      viewName = 'catalog';
    }
    const prevView = this.currentView;
    const isSameView = prevView === viewName;

    if (!this._isRestoringHistory && history === 'push' && !isSameView && this._navHistoryReady) {
      const currentKey = this.getRouteScrollKey(this.buildNavState({ view: prevView }));
      this._scrollByRoute.set(currentKey, window.scrollY || 0);
    }

    this.currentView = viewName;

    const views = {
      catalog: this.viewCatalog,
      cart: this.viewCart,
      orders: this.viewOrders,
      profile: this.viewProfile
    };

    const navButtons = {
      catalog: this.navCatalog,
      cart: this.navCart,
      orders: this.navOrders,
      profile: this.navProfile
    };

    const applyDomChanges = () => {
      Object.entries(views).forEach(([name, el]) => {
        if (el) {
          el.style.display = name === viewName ? 'flex' : 'none';
        }
      });

      Object.entries(navButtons).forEach(([name, btn]) => {
        if (btn) {
          btn.classList.toggle('active', name === viewName);
        }
      });

      this.updateFloatingCartBar();

      if (viewName === 'cart') {
        this._userToggledCartDelivery = false;
        this._userToggledCartPrefs = false;
        this.renderCartModalList();
        this.updateNightCutoffBanner();
      } else if (viewName === 'orders') {
        this.loadOrders();
      } else if (viewName === 'profile') {
        this.renderProfileView();
      }
    };

    this.runWithViewTransition(applyDomChanges, { animate: animate && !isSameView });

    if (!skipScrollReset) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }

    if (!this._isRestoringHistory) {
      if (history === 'push') {
        this.syncHistoryState('push');
      } else if (history === 'replace') {
        this.syncHistoryState('replace');
      }
    }
  }

  setActiveNav(id) {
    const idToView = {
      navCatalog: 'catalog',
      navCart: 'cart',
      navOrders: 'orders',
      navProfile: 'profile'
    };
    if (idToView[id]) {
      this.switchView(idToView[id]);
    } else {
      [this.navCatalog, this.navCart, this.navOrders, this.navProfile].forEach((el) => {
        if (el) el.classList.remove('active');
      });
      const target = document.getElementById(id);
      if (target) target.classList.add('active');
    }
  }

  setHomeTab(tabName, save = true, { history = 'none', animate = false } = {}) {
    const changed = this.activeHomeTab !== tabName;
    if (!this._isRestoringHistory && history === 'push' && changed && this._navHistoryReady) {
      const currentKey = this.getRouteScrollKey(this.buildNavState());
      this._scrollByRoute.set(currentKey, window.scrollY || 0);
    }

    this.activeHomeTab = tabName;
    if (save) {
      try {
        localStorage.setItem('freshmarket_home_tab', tabName);
      } catch (e) {
        console.warn('Could not save home tab to localStorage:', e);
      }
    }

    const applyTabDom = () => {
      if (this.tabBtnCategories) {
        this.tabBtnCategories.classList.toggle('active', tabName === 'categories');
      }
      if (this.tabBtnProducts) {
        this.tabBtnProducts.classList.toggle('active', tabName === 'products');
      }
      if (this.tabViewCategories) {
        this.tabViewCategories.style.display = tabName === 'categories' ? 'block' : 'none';
      }
      if (this.tabViewProducts) {
        this.tabViewProducts.style.display = tabName === 'products' ? 'block' : 'none';
      }
    };

    this.runWithViewTransition(applyTabDom, { animate: animate && changed });

    if (!this._isRestoringHistory) {
      if (history === 'push' && changed) {
        this.syncHistoryState('push');
      } else if (history === 'replace') {
        this.syncHistoryState('replace');
      }
    }
  }

  // ------------------------------------------------------------------------
  // 5. Onboarding Carousel Controller
  // ------------------------------------------------------------------------
  initOnboarding(skipAutoOpen = false) {
    const hideOnboarding = localStorage.getItem('freshmarket_hide_onboarding') === 'true';
    if (!skipAutoOpen && !hideOnboarding && this.onboardingOverlay) {
      if (!this.isGeoGateBlocked()) {
        this.openOnboarding();
      } else {
        this._geoGatePendingOnboarding = true;
      }
    }

    if (this.btnSkipOnboarding) {
      this.btnSkipOnboarding.addEventListener('click', () => this.finishOnboarding());
    }

    if (this.btnNextOnboarding) {
      this.btnNextOnboarding.addEventListener('click', () => {
        if (this.currentSlide < 2) {
          this.setSlide(this.currentSlide + 1);
        } else {
          this.finishOnboarding();
        }
      });
    }

    // Touch swipe gestures support
    if (this.onboardingSlider) {
      let touchStartX = 0;
      let touchStartY = 0;
      this.onboardingSlider.addEventListener('touchstart', (e) => {
        if (!e.changedTouches || !e.changedTouches[0]) return;
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
      }, { passive: true });

      this.onboardingSlider.addEventListener('touchend', (e) => {
        if (!e.changedTouches || !e.changedTouches[0]) return;
        const diffX = e.changedTouches[0].screenX - touchStartX;
        const diffY = e.changedTouches[0].screenY - touchStartY;
        if (Math.abs(diffX) > 40 && Math.abs(diffX) > Math.abs(diffY)) {
          if (diffX < 0) {
            // swipe left -> next slide
            if (this.currentSlide < 2) {
              this.setSlide(this.currentSlide + 1);
            }
          } else {
            // swipe right -> previous slide
            if (this.currentSlide > 0) {
              this.setSlide(this.currentSlide - 1);
            }
          }
        }
      }, { passive: true });
    }

    // Keyboard navigation
    window.addEventListener('keydown', (e) => {
      if (!this.onboardingOverlay || this.onboardingOverlay.style.display === 'none') return;
      if (e.key === 'Escape') {
        this.finishOnboarding();
      } else if (e.key === 'ArrowRight') {
        if (this.currentSlide < 2) this.setSlide(this.currentSlide + 1);
      } else if (e.key === 'ArrowLeft') {
        if (this.currentSlide > 0) this.setSlide(this.currentSlide - 1);
      }
    });

    // Allow clicking dots to navigate
    const dots = document.querySelectorAll('.onboarding-dots .dot');
    dots.forEach((dot, index) => {
      dot.addEventListener('click', () => this.setSlide(index));
      dot.style.cursor = 'pointer';
    });
  }

  openOnboarding({ history = 'push' } = {}) {
    if (this.isGeoGateBlocked()) {
      this._geoGatePendingOnboarding = true;
      return;
    }
    const alreadyOpen = Boolean(this.onboardingOverlay && this.onboardingOverlay.style.display === 'flex');
    this.setSlide(0);
    if (this.chkDontShowOnboarding) {
      this.chkDontShowOnboarding.checked = false;
    }
    if (this.onboardingOverlay) {
      this.onboardingOverlay.style.display = 'flex';
      document.body.classList.add('modal-open');
    }
    if (!alreadyOpen && !this._isRestoringHistory && history === 'push') {
      this.pushModalHistory('onboarding');
    }
  }

  setSlide(index) {
    this.currentSlide = index;
    const slides = document.querySelectorAll('.onboarding-slide');
    const dots = document.querySelectorAll('.onboarding-dots .dot');

    slides.forEach((s, i) => s.classList.toggle('active', i === index));
    dots.forEach((d, i) => d.classList.toggle('active', i === index));

    const btnRow = this.btnNextOnboarding?.parentElement;
    if (this.btnSkipOnboarding) {
      this.btnSkipOnboarding.style.display = index === 2 ? 'none' : 'block';
    }
    if (btnRow) {
      btnRow.classList.toggle('single-btn', index === 2);
    }

    if (this.btnNextOnboarding) {
      this.btnNextOnboarding.textContent = index === 2 
        ? (window.i18n ? window.i18n.t('onboarding.btn_start') : 'Начать покупки') 
        : (window.i18n ? window.i18n.t('onboarding.btn_next') : 'Далее →');
    }
  }

  finishOnboarding({ fromPopState = false } = {}) {
    if (!this.onboardingOverlay || this.onboardingOverlay.style.display === 'none') {
      return;
    }
    if (this.chkDontShowOnboarding && this.chkDontShowOnboarding.checked) {
      localStorage.setItem('freshmarket_hide_onboarding', 'true');
      if (this.sb && this.currentUser) {
        this.updateProfileField({ onboarding_completed: true });
      }
    }
    this.onboardingOverlay.style.display = 'none';
    this.updateModalOpenState();
    if (!fromPopState && !this._isRestoringHistory && this.isTopHistoryModal('onboarding')) {
      this.popModalHistory('onboarding');
    }
  }

  // ------------------------------------------------------------------------
  // 6. Catalog Loading & Rendering
  // ------------------------------------------------------------------------
  resolveAssetPath(relPath) {
    if (!relPath) return '';
    if (window.FreshMarketBrand && typeof window.FreshMarketBrand.resolveAssetPath === 'function') {
      return window.FreshMarketBrand.resolveAssetPath(relPath);
    }
    if (/^(https?:|data:|blob:|\/)/.test(relPath)) return relPath;
    const clean = relPath.replace(/^\.?\//, '');
    const isSubdir = typeof window !== 'undefined' && window.location && /\/(admin|shop)(\/|$)/i.test(window.location.pathname || '');
    return isSubdir ? `../${clean}` : `./${clean}`;
  }

  async loadProduceDictionary() {
    if (this.produceDictionary && this.produceDictionary.length > 0) {
      return this.produceDictionary;
    }
    try {
      const fetchOpts = { cache: 'no-cache' };
      let resp = await fetch('../data/products_dictionary.json?v=1.5.112', fetchOpts);
      if (!resp.ok) resp = await fetch('./data/products_dictionary.json?v=1.5.112', fetchOpts);
      if (!resp.ok) resp = await fetch('./products_dictionary.json?v=1.5.112', fetchOpts);
      if (resp.ok) {
        const data = await resp.json();
        const core = Array.isArray(data.core) ? data.core : [];
        const fromDb = Array.isArray(data.from_database) ? data.from_database : [];
        this.produceDictionary = Array.isArray(data) ? data : [...core, ...fromDb];
        return this.produceDictionary;
      }
    } catch (e) {
      console.warn(this.logPrefix, 'Could not load dictionary:', e);
    }
    this.produceDictionary = [];
    return this.produceDictionary;
  }

  enrichProductsWithDict(products) {
    if (!Array.isArray(products) || products.length === 0) return products;
    if (!this.produceDictionary || this.produceDictionary.length === 0) return products;

    const norm = (s) => (s || '').toLowerCase().trim();
    const getKhTokens = (s) => norm(s).split('(')[0].split('/').map(norm).filter(Boolean);

    // Prioritize items with uploaded photos and prices when deduplicating
    const sorted = [...products].sort((a, b) => {
      const aImg = a.img_url && a.img_url.trim() ? 1 : 0;
      const bImg = b.img_url && b.img_url.trim() ? 1 : 0;
      if (bImg !== aImg) return bImg - aImg;
      const aPrice = a.price != null ? 1 : 0;
      const bPrice = b.price != null ? 1 : 0;
      return bPrice - aPrice;
    });

    const seenKeys = new Set();
    const result = [];

    sorted.forEach((item) => {
      const enName = norm(item.name_en);
      const ruName = norm(item.name_ru);
      const khName = norm(item.name_kh);
      const khTokens = getKhTokens(item.name_kh);
      const itemCat = norm(item.category);

      // 1. Primary match by EN or RU name / synonym
      let match = this.produceDictionary.find((d) => {
        const dEn = norm(d.en);
        const dRu = norm(d.ru);
        if (enName && (dEn === enName || dEn.split('/').map(norm).includes(enName))) return true;
        if (ruName && (dRu === ruName || dRu.split('/').map(norm).includes(ruName))) return true;
        return false;
      });

      // 2. Fallback match by exact Khmer token within same category
      if (!match && khTokens.length > 0) {
        match = this.produceDictionary.find((d) => {
          const dCat = norm(d.cat);
          if (itemCat && dCat && itemCat !== dCat) return false;
          const dKh = norm(d.kh);
          if (dKh === khName) return true;
          const dKhTokens = getKhTokens(d.kh);
          return khTokens.some((t) => dKhTokens.includes(t));
        });
      }

      if (match) {
        if (match.ru) item.name_ru = match.ru;
        if (match.en) item.name_en = match.en;
        if (match.kh) item.name_kh = match.kh;
        item.name_ua = match.ua || item.name_ua || match.ru || '';
        item.name_fr = match.fr || item.name_fr || match.en || '';
        if (!item.desc && match.desc) item.desc = match.desc;
      }

      const dedupKey = `${norm(item.category)}::${norm(item.name_en || item.name_ru)}`;
      if (!seenKeys.has(dedupKey)) {
        seenKeys.add(dedupKey);
        result.push(item);
      }
    });

    return result;
  }

  async loadCatalog() {
    if (this.isGeoGateBlocked()) return;
    this._catalogRequested = true;
    this.showLoadingState();

    // 1. Check network connectivity
    if (!navigator.onLine) {
      this.showOfflineState();
      return;
    }

    // Load Produce Dictionary to enrich products with UA/FR/KH translations
    await this.loadProduceDictionary();
    await this.loadServiceSettings();

    // 2. Fetch from Supabase
    if (this.sb) {
      try {
        const { data, error } = await this.sb
          .from('products')
          .select('*')
          .order('category', { ascending: true });

        if (!error && data && data.length > 0) {
          const visibleProducts = data.filter((p) => p.is_visible !== false);
          this.products = this.enrichProductsWithDict(visibleProducts);
          this.renderProducts();
          this.renderCategories();
          if (this._pendingDeepLinkProductId) {
            const targetPid = this._pendingDeepLinkProductId;
            this._pendingDeepLinkProductId = null;
            const targetProduct = this.products.find((p) => String(p.id) === String(targetPid));
            if (targetProduct && !this.isGeoGateBlocked()) {
              this.openProductSheet(targetProduct.id, { history: 'push' });
            }
          }
          return;
        } else if (error) {
          console.warn(this.logPrefix, 'Supabase fetch error:', error);
        }
      } catch (err) {
        console.warn(this.logPrefix, 'Supabase connection error:', err);
      }
    }

    // 3. Fallback when fetch fails or returns empty
    const offTitle = window.i18n ? window.i18n.t('offline.empty_title') : 'Каталог недоступен офлайн';
    const offDesc = window.i18n ? window.i18n.t('offline.empty_desc') : 'Не удалось загрузить свежие продукты с рынка. Проверьте интернет-соединение.';
    this.showOfflineState(offTitle, offDesc);
  }

  showOfflineState(title = null, desc = null) {
    const finalTitle = title || (window.i18n ? window.i18n.t('offline.empty_title') : 'Нет подключения к сети');
    const finalDesc = desc || (window.i18n ? window.i18n.t('offline.empty_desc') : 'Не удалось загрузить свежие продукты с рынка. Проверьте интернет-соединение.');
    const retryText = window.i18n ? window.i18n.t('offline.retry_btn') : '🔄 Попробовать снова';
    this.products = [];
    this.renderCategories();

    if (this.shopProductsCount) {
      this.shopProductsCount.textContent = window.i18n ? window.i18n.t('offline.banner') : 'Нет подключения к сети';
    }

    if (this.shopProductsGrid) {
      this.shopProductsGrid.removeAttribute('aria-busy');
      this.shopProductsGrid.innerHTML = `
        <div class="empty-state offline-empty-state">
          <div class="empty-icon">📡</div>
          <div class="empty-title">${this.escapeHtml(finalTitle)}</div>
          <div class="empty-desc">${this.escapeHtml(finalDesc)}</div>
          <button type="button" class="btn btn-primary btn-retry-catalog" id="btnRetryCatalog">
            ${retryText}
          </button>
        </div>
      `;
      const btn = this.shopProductsGrid.querySelector('#btnRetryCatalog');
      if (btn) {
        btn.addEventListener('click', () => {
          this.loadCatalog();
        });
      }
    }

    if (this.shopCategoryGrid) {
      this.shopCategoryGrid.removeAttribute('aria-busy');
      this.shopCategoryGrid.innerHTML = `
        <div class="empty-state offline-empty-state" style="grid-column: 1 / -1;">
          <div class="empty-icon">📡</div>
          <div class="empty-title">${this.escapeHtml(finalTitle)}</div>
          <div class="empty-desc">${this.escapeHtml(finalDesc)}</div>
          <button type="button" class="btn btn-primary" id="btnRetryCategories">
            ${retryText}
          </button>
        </div>
      `;
      const btnCat = this.shopCategoryGrid.querySelector('#btnRetryCategories');
      if (btnCat) {
        btnCat.addEventListener('click', () => {
          this.loadCatalog();
        });
      }
    }
  }

  showLoadingState() {
    this.applyShopLayout();
    const skeletons = window.FreshMarketSkeletons;
    const hasI18n = window.i18n && window.i18n.isReady;
    const loadTitle = hasI18n ? window.i18n.t('shop.loading_title') : 'Загрузка свежих продуктов...';

    if (this.shopCategoryGrid) {
      this.shopCategoryGrid.setAttribute('aria-busy', 'true');
      this.shopCategoryGrid.setAttribute('aria-label', loadTitle);
      if (skeletons && typeof skeletons.categoryGrid === 'function') {
        this.shopCategoryGrid.innerHTML = skeletons.categoryGrid(9);
      }
    }

    if (this.shopCategoriesContainer) {
      this.shopCategoriesContainer.setAttribute('aria-busy', 'true');
      if (skeletons && typeof skeletons.filterPills === 'function') {
        this.shopCategoriesContainer.innerHTML = skeletons.filterPills(6);
      }
    }

    if (this.shopProductsGrid) {
      this.shopProductsGrid.setAttribute('aria-busy', 'true');
      this.shopProductsGrid.setAttribute('aria-label', loadTitle);
      if (skeletons && typeof skeletons.productGrid === 'function') {
        this.shopProductsGrid.innerHTML = skeletons.productGrid(6);
      } else {
        const loadDesc = hasI18n ? window.i18n.t('shop.loading_desc') : 'Связываемся с базой утреннего рынка';
        this.shopProductsGrid.innerHTML = `
          <div class="empty-state">
            <div class="empty-icon">🥬</div>
            <div class="empty-title" data-i18n="shop.loading_title">${loadTitle}</div>
            <div class="empty-desc" data-i18n="shop.loading_desc">${loadDesc}</div>
          </div>
        `;
      }
    }
  }

  renderCategories() {
    if (!this.shopCategoriesContainer) return;
    this.shopCategoriesContainer.removeAttribute('aria-busy');

    // Calculate count per category (case-insensitive & slug resilient)
    const counts = {};
    CATEGORIES.forEach((cat) => {
      if (cat.id === 'all') {
        counts[cat.id] = this.products.length;
      } else {
        const catNorm = (cat.name || '').toLowerCase().trim();
        const idNorm = (cat.id || '').toLowerCase().trim();
        counts[cat.id] = this.products.filter((p) => {
          const pCat = (p.category || '').toLowerCase().trim();
          return pCat === catNorm || pCat === idNorm;
        }).length;
      }
    });

    this.shopCategoriesContainer.innerHTML = CATEGORIES.map((cat) => {
      const count = counts[cat.id] || 0;
      const isActive = this.selectedCategory === cat.id ? 'active' : '';
      const catName = window.i18n ? window.i18n.t(`categories.${cat.id}`) : cat.name;
      return `
        <button type="button" class="filter-pill ${isActive}" data-category="${cat.id}">
          <span class="category-name">${catName}</span>
          <span class="category-count">${count}</span>
        </button>
      `;
    }).join('');

    this.shopCategoriesContainer.querySelectorAll('.filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextCat = btn.dataset.category;
        if (nextCat === this.selectedCategory) return;
        this.selectedCategory = nextCat;
        this.renderCategories();
        this.renderProducts();
        this.syncHistoryState('push');
      });
    });

    // Auto-scroll active pill into view within horizontal container
    const activePill = this.shopCategoriesContainer.querySelector('.filter-pill.active');
    if (activePill && typeof activePill.scrollIntoView === 'function') {
      activePill.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    }

    // Render Category Cards Grid on Home Screen
    if (this.shopCategoryGrid) {
      this.shopCategoryGrid.removeAttribute('aria-busy');
      const mainCategories = CATEGORIES.filter((c) => c.id !== 'all');
      this.shopCategoryGrid.innerHTML = mainCategories.map((cat) => {
        const count = counts[cat.id] || 0;
        const isActive = this.selectedCategory === cat.id ? 'active' : '';
        const catName = window.i18n ? window.i18n.t(`categories.${cat.id}`) : cat.name;
        return `
          <div class="category-card ${isActive}" data-category="${cat.id}">
            ${count > 0 ? `<span class="cat-card-count">${count}</span>` : ''}
            <div class="cat-card-icon-wrap">
              ${cat.img ? `
                <img src="${this.resolveAssetPath(cat.img)}" class="cat-card-brand-img" alt="${this.escapeHtml(catName)}" loading="lazy" />
              ` : `
                <span class="cat-card-icon">${cat.icon}</span>
              `}
            </div>
            <span class="cat-card-name">${catName}</span>
          </div>
        `;
      }).join('');

      this.shopCategoryGrid.querySelectorAll('.category-card').forEach((card) => {
        card.addEventListener('click', () => {
          const catId = card.dataset.category;
          const prevKey = this.getRouteScrollKey(this.buildNavState());
          this._scrollByRoute.set(prevKey, window.scrollY || 0);
          this.selectedCategory = catId;
          this.setHomeTab('products', true, { history: 'none', animate: true });
          this.renderCategories();
          this.renderProducts();
          this.syncHistoryState('push');
          window.scrollTo({ top: 0, behavior: 'smooth' });
          setTimeout(() => {
            const currentActivePill = this.shopCategoriesContainer?.querySelector('.filter-pill.active');
            if (currentActivePill && typeof currentActivePill.scrollIntoView === 'function') {
              currentActivePill.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
            }
          }, 60);
        });
      });
    }
  }

  getProductOptions(product) {
    const form = (product.form || '').toLowerCase();
    const unitField = (product.unit || '').toLowerCase();
    const uInfo = this.getUnitInfo(product.unit);
    const uKey = uInfo ? uInfo.key : '';

    const unitBunch = window.i18n ? window.i18n.t('common.unit_bunch') : 'пучок';
    const unitPcs = window.i18n ? window.i18n.t('common.unit_pcs') : 'шт';
    const unitKg = window.i18n ? window.i18n.t('common.weight_kg') : 'кг';
    const unitL = window.i18n ? window.i18n.t('common.unit_l') : 'л';

    // 1. Bottles & Sauces -> Volume options (0.2, 0.5, 0.7, 1)
    if (form.includes('бутылк') || form.includes('bottle') || form.includes('соус') || form.includes('жидкий') || uKey === '0_2_l' || uKey === '0_5_l' || uKey === '0_7_l' || uKey === '1_l' || uKey === '1_bottle' || unitField.includes('бут')) {
      return {
        unit: unitL,
        options: ['0.2', '0.5', '0.7', '1'].map((n) => `${n} ${unitL}`),
        defaultQty: (uInfo ? uInfo.label : product.unit) || `0.5 ${unitL}`
      };
    }

    // 2. Bunches
    if (uKey === '1_bunch' || uKey === 'bunch' || unitField.includes('пучок') || unitField.includes('связка') || form.includes('пучок') || form.includes('связка') || form.includes('букет')) {
      return {
        unit: unitBunch,
        options: [1, 2, 3, 4, 5, 10].map((n) => `${n} ${unitBunch}`),
        defaultQty: (uInfo ? uInfo.label : product.unit) || `1 ${unitBunch}`
      };
    }

    // 3. Pieces / Packs / Trays
    if (uKey === '10_pcs') {
      return {
        unit: unitPcs,
        options: [10, 20, 30, 50].map((n) => `${n} ${unitPcs}`),
        defaultQty: (uInfo ? uInfo.label : product.unit) || `10 ${unitPcs}`
      };
    }
    if (uKey === '1_pc' || uKey === 'pc' || uKey === '1_pack' || uKey === 'pack' || uKey === '1_tray' || unitField.includes('шт') || unitField.includes('упак') || form.includes('штук') || form.includes('кочан') || form.includes('пачка') || form.includes('банка') || form.includes('упаковк')) {
      return {
        unit: unitPcs,
        options: [1, 2, 3, 4, 5, 10].map((n) => `${n} ${unitPcs}`),
        defaultQty: (uInfo ? uInfo.label : product.unit) || `1 ${unitPcs}`
      };
    }

    // 4. Default Produce / Seafood / Meat weight (kg)
    return {
      unit: unitKg,
      options: ['0.5', '1', '1.5', '2', '3', '5'].map((n) => `${n} ${unitKg}`),
      defaultQty: (uInfo ? uInfo.label : product.unit) || `1 ${unitKg}`
    };
  }

  getFormInfo(form) {
    if (typeof window.normalizeFormInfo === 'function') {
      return window.normalizeFormInfo(form);
    }
    if (!form || typeof form !== 'string') return null;
    const formTrim = form.trim();
    if (!formTrim) return null;
    const formNorm = formTrim.toLowerCase();
    const formMap = {
      'целый': 'whole', 'цілий': 'whole', 'whole': 'whole', 'ទាំងមូល': 'whole',
      'корень': 'root', 'корінь': 'root', 'root': 'root', 'មើម': 'root',
      'пучок': 'bunch', 'bunch': 'bunch', 'កញ្ចប់': 'bunch',
      'стручок': 'pods', 'pods': 'pods', 'ផ្លែ': 'pods',
      'нарезка': 'sliced', 'нарізка': 'sliced', 'sliced': 'sliced', 'ចំណិត': 'sliced',
      'филе': 'fillet', 'філе': 'fillet', 'fillet': 'fillet', 'សាច់សុទ្ធ': 'fillet',
      'фарш': 'minced', 'minced': 'minced', 'សាច់ចិញ្ច្រាំ': 'minced',
      'очищенный': 'peeled', 'очищений': 'peeled', 'peeled': 'peeled', 'បកសម្បក': 'peeled',
      'сушеный': 'dried', 'сушений': 'dried', 'dried': 'dried', 'ក្រៀម': 'dried',
      'молотый': 'powder', 'мелений': 'powder', 'powder': 'powder', 'ម្សៅ': 'powder',
      'паста': 'paste', 'paste': 'paste', 'គ្រឿងបុក': 'paste',
      'маринованный': 'pickled', 'маринований': 'pickled', 'pickled': 'pickled', 'ជ្រក់': 'pickled',
      'замороженный': 'frozen', 'заморожений': 'frozen', 'frozen': 'frozen', 'កក': 'frozen',
      'бутылка': 'bottle', 'пляшка': 'bottle', 'bottle': 'bottle', 'ដប': 'bottle',
      'соус': 'bottle', 'жидкий': 'bottle', 'liquid': 'bottle'
    };
    const key = formMap[formNorm] || null;
    let label = formTrim;
    if (key && window.i18n) {
      const trans = window.i18n.t(`forms.${key}`);
      if (trans && trans !== `forms.${key}`) {
        label = trans;
      }
    }
    return { key, label };
  }

  getUnitInfo(unit) {
    if (!unit || typeof unit !== 'string') return null;
    const trim = unit.trim();
    if (!trim) return null;
    const norm = trim.toLowerCase();
    const unitMap = {
      '1_kg': '1_kg', '1 кг': '1_kg', '1 kg': '1_kg', '1кг': '1_kg', '1kg': '1_kg', '១ គីឡូ': '1_kg',
      '500_g': '500_g', '500 г': '500_g', '500 g': '500_g', '500г': '500_g', '500g': '500_g', '៥០០ ក្រាម': '500_g',
      '250_g': '250_g', '250 г': '250_g', '250 g': '250_g', '250г': '250_g', '250g': '250_g', '២៥០ ក្រាម': '250_g',
      '100_g': '100_g', '100 г': '100_g', '100 g': '100_g', '100г': '100_g', '100g': '100_g', '១០០ ក្រាម': '100_g',
      '1_pc': '1_pc', '1 шт': '1_pc', '1 pc': '1_pc', '1шт': '1_pc', '1pc': '1_pc', '១ ផ្លែ': '1_pc', '១ ដើម': '1_pc', '១ ផ្លែ/ដើម': '1_pc',
      '1_bunch': '1_bunch', '1 пучок': '1_bunch', '1 bunch': '1_bunch', '1пучок': '1_bunch', '១ ដុំ': '1_bunch', '១ បាច់': '1_bunch', '១ ដុំ/បាច់': '1_bunch',
      '1_pack': '1_pack', '1 упак': '1_pack', '1 pack': '1_pack', '1 упаковка': '1_pack', '១ កញ្ចប់': '1_pack',
      '1_tray': '1_tray', '1 лоток': '1_tray', '1 tray': '1_tray', '១ ថាស': '1_tray',
      '1_bottle': '1_bottle', '1 бут': '1_bottle', '1 bottle': '1_bottle', '1 бутылка': '1_bottle', '១ ដប': '1_bottle',
      '0_2_l': '0_2_l', '0.2 л': '0_2_l', '0.2л': '0_2_l', '0.2 l': '0_2_l', '0.2l': '0_2_l', '0.2 bottle': '0_2_l', '0.2 бут': '0_2_l', '០.២ ល': '0_2_l',
      '0_5_l': '0_5_l', '0.5 л': '0_5_l', '0.5л': '0_5_l', '0.5 l': '0_5_l', '0.5l': '0_5_l', '0.5 bottle': '0_5_l', '0.5 бут': '0_5_l', '០.៥ ល': '0_5_l',
      '0_7_l': '0_7_l', '0.7 л': '0_7_l', '0.7л': '0_7_l', '0.7 l': '0_7_l', '0.7l': '0_7_l', '0.7 bottle': '0_7_l', '0.7 бут': '0_7_l', '០.៧ ល': '0_7_l',
      '1_l': '1_l', '1 л': '1_l', '1л': '1_l', '1 l': '1_l', '1l': '1_l', '1.0 л': '1_l', '1.0 l': '1_l', '1 литр': '1_l', '១ ល': '1_l',
      '10_pcs': '10_pcs', '10 шт': '10_pcs', '10 pcs': '10_pcs', '10шт': '10_pcs', '10pcs': '10_pcs', 'десяток': '10_pcs', '១០ គ្រាប់': '10_pcs',
      'kg': 'kg', 'кг': 'kg', 'គីឡូ': 'kg',
      'g': 'g', 'г': 'g', 'ក្រាម': 'g',
      'pc': 'pc', 'шт': 'pc', 'ផ្លែ/ដើម': 'pc',
      'bunch': 'bunch', 'пучок': 'bunch', 'ដុំ/បាច់': 'bunch',
      'pack': 'pack', 'упак': 'pack', 'упаковка': 'pack', 'កញ្ចប់': 'pack'
    };
    const key = unitMap[norm] || null;
    let label = trim;
    if (key && window.i18n && typeof window.i18n.t === 'function') {
      const trans = window.i18n.t(`units.${key}`);
      if (trans && trans !== `units.${key}`) {
        label = trans;
      }
    }
    return { key: key || norm, label };
  }

  calculateItemCost(product, qtyInput, explicitUnit = '') {
    const rate = this.khrRate || 4000;
    if (window.FreshMarketUnits && typeof window.FreshMarketUnits.calculateCost === 'function') {
      return window.FreshMarketUnits.calculateCost(product, qtyInput, explicitUnit, rate);
    }
    const rawPrice = Number(product?.price ?? product?.estimated_price ?? 0);
    if (!Number.isFinite(rawPrice) || rawPrice <= 0) {
      return { hasPrice: false, incompatibleUnit: false, khr: 0, usd: 0, unitPriceKhr: 0, unitPriceUsd: 0, multiplier: 1 };
    }

    const unitPriceKhr = rawPrice < 50 ? Math.round(rawPrice * rate) : Math.round(rawPrice);
    const unitPriceUsd = unitPriceKhr / rate;
    const qtyStr = String(qtyInput ?? '').trim();
    const numMatch = qtyStr.match(/^([\d.]+)/);
    const qVal = numMatch ? (parseFloat(numMatch[1]) || 1) : 1;
    const khr = Math.round(unitPriceKhr * qVal);
    const usd = Number((khr / rate).toFixed(2));
    return { hasPrice: true, incompatibleUnit: false, khr, usd, unitPriceKhr, unitPriceUsd: Number(unitPriceUsd.toFixed(2)), multiplier: qVal };
  }

  buildQuoteItemsPayload() {
    return Object.values(this.cart || {}).map(({ product, qty, qtyNum, unit, comment }) => {
      if (!product) return null;
      let parsedQty = 1;
      let finalUnit = 'kg';
      if (window.FreshMarketUnits && typeof window.FreshMarketUnits.parseQuantityString === 'function') {
        const parsed = window.FreshMarketUnits.parseQuantityString(qtyNum ? `${qtyNum} ${unit || ''}` : qty, unit || product.unit || 'kg');
        parsedQty = parsed.qty;
        finalUnit = parsed.unit;
      } else {
        const numMatch = String(qty || '').match(/^([\d.]+)/);
        parsedQty = numMatch ? parseFloat(numMatch[1]) : 1;
        finalUnit = unit || product.unit || 'kg';
      }
      return {
        product_id: product.id || null,
        unit: finalUnit,
        requested_qty: parsedQty,
        quantity: parsedQty,
        customer_comment: comment || ''
      };
    }).filter(Boolean);
  }

  getCartQuoteSignature() {
    const itemsSig = Object.values(this.cart || {})
      .map(({ product, qty, qtyNum, unit }) => `${product?.id || ''}:${qtyNum || qty || ''}:${unit || ''}`)
      .sort()
      .join('|');
    const coordsSig = (Number.isFinite(Number(this.currentDeliveryLat)) && Number.isFinite(Number(this.currentDeliveryLng)))
      ? `${Number(this.currentDeliveryLat).toFixed(5)},${Number(this.currentDeliveryLng).toFixed(5)}`
      : 'none';
    return `${itemsSig}::${coordsSig}::${this.khrRate || 4000}::${this.serviceFeePercent ?? 10}::${this.currentDeliveryFee ?? 1}`;
  }

  scheduleCartServerQuoteSync() {
    if (!this.sb || !navigator.onLine) return;
    const items = Object.values(this.cart || {});
    if (items.length === 0) {
      this._serverOrderQuote = null;
      return;
    }
    if (this._quoteSyncTimer) {
      clearTimeout(this._quoteSyncTimer);
    }
    this._quoteSyncTimer = setTimeout(() => {
      this._quoteSyncTimer = null;
      this.syncCartServerQuote();
    }, 150);
  }

  async syncCartServerQuote() {
    if (!this.sb || !navigator.onLine) return null;
    const itemsPayload = this.buildQuoteItemsPayload();
    if (itemsPayload.length === 0) return null;

    const sigBefore = this.getCartQuoteSignature();
    const hasCoords = Number.isFinite(Number(this.currentDeliveryLat)) && Number.isFinite(Number(this.currentDeliveryLng));
    try {
      const { data, error } = await this.sb.rpc('calculate_order_quote', {
        p_items: itemsPayload,
        p_delivery_lat: hasCoords ? Number(this.currentDeliveryLat) : null,
        p_delivery_lng: hasCoords ? Number(this.currentDeliveryLng) : null
      });
      if (!error && data && typeof data === 'object') {
        if (this.getCartQuoteSignature() !== sigBefore) {
          return null;
        }
        this._serverOrderQuote = { sig: sigBefore, data };
        if (typeof data.min_order_usd === 'number' && data.min_order_usd >= 0) {
          this.minOrderUsd = data.min_order_usd;
        }
        if (typeof data.service_fee_percent === 'number' && data.service_fee_percent >= 0) {
          this.serviceFeePercent = data.service_fee_percent;
        }
        if (typeof data.khr_rate === 'number' && data.khr_rate > 0) {
          this.khrRate = data.khr_rate;
        }
        this.renderCartSummary();
        this.updateFloatingCartBar();
        return data;
      }
    } catch (err) {
      console.debug(this.logPrefix, 'Server order quote sync skipped (fallback used):', err);
    }
    return null;
  }

  calculateCartFinancials(overrideDeliveryFee = null) {
    const rate = this.khrRate || 4000;
    const items = Object.values(this.cart || {});
    let itemsKhr = 0;
    let unknownCount = 0;

    items.forEach(({ product, qty, qtyNum, unit }) => {
      if (!product) return;
      const cost = this.calculateItemCost(product, qtyNum || qty, unit || '');
      if (cost.hasPrice) {
        itemsKhr += cost.khr;
      } else {
        unknownCount += 1;
      }
    });

    if (
      overrideDeliveryFee === null &&
      this._serverOrderQuote &&
      this._serverOrderQuote.sig === this.getCartQuoteSignature() &&
      this._serverOrderQuote.data
    ) {
      const sq = this._serverOrderQuote.data;
      return {
        count: items.length,
        unknownCount,
        itemsKhr: Math.round(Number(sq.market_items_total_khr ?? itemsKhr)),
        itemsUsd: Number(Number(sq.market_items_total ?? 0).toFixed(2)),
        serviceFeeKhr: Math.round(Number(sq.service_fee_khr ?? 0)),
        serviceFeeUsd: Number(Number(sq.service_fee ?? 0).toFixed(2)),
        deliveryFeeKhr: Math.round(Number(sq.delivery_fee ?? 0) * rate),
        deliveryFeeUsd: Number(Number(sq.delivery_fee ?? 0).toFixed(2)),
        grandTotalKhr: Math.round(Number(sq.grand_total_khr ?? 0)),
        grandTotalUsd: Number(Number(sq.grand_total ?? 0).toFixed(2)),
        fromServer: true
      };
    }

    const itemsUsd = Number((itemsKhr / rate).toFixed(2));
    const feeRate = (typeof this.serviceFeePercent === 'number' ? this.serviceFeePercent : 10.0) / 100.0;
    const serviceFeeUsd = Number((itemsUsd * feeRate).toFixed(2));
    const serviceFeeKhr = Math.round(itemsKhr * feeRate);
    const rawDelivery = overrideDeliveryFee !== null && overrideDeliveryFee !== undefined
      ? Number(overrideDeliveryFee)
      : Number(this.currentDeliveryFee ?? 1.00);
    const deliveryFeeUsd = Number((Number.isFinite(rawDelivery) ? rawDelivery : 1.00).toFixed(2));
    const deliveryFeeKhr = Math.round(deliveryFeeUsd * rate);
    const grandTotalUsd = Number((itemsUsd + serviceFeeUsd + deliveryFeeUsd).toFixed(2));
    const grandTotalKhr = itemsKhr + serviceFeeKhr + deliveryFeeKhr;

    return {
      count: items.length,
      unknownCount,
      itemsKhr,
      itemsUsd,
      serviceFeeKhr,
      serviceFeeUsd,
      deliveryFeeKhr,
      deliveryFeeUsd,
      grandTotalKhr,
      grandTotalUsd
    };
  }

  renderPriceBadge(price, unit = '', extraClass = '') {
    const cls = extraClass ? `card-price-badge ${extraClass}` : 'card-price-badge';
    if (price !== null && price !== undefined && price !== '' && !isNaN(Number(price))) {
      const khr = Number(price);
      const usd = (khr / this.khrRate).toFixed(2);
      const uInfo = this.getUnitInfo(unit);
      const unitLabel = uInfo ? uInfo.label : unit;
      const unitKey = uInfo ? uInfo.key : '';
      const unitSuffix = unitLabel ? ` / <span class="badge-unit-text" ${unitKey ? `data-unit-id="${this.escapeHtml(unitKey)}" data-i18n="units.${this.escapeHtml(unitKey)}"` : ''}>${this.escapeHtml(unitLabel)}</span>` : '';
      return `
        <div class="${cls}">
          <span class="price-khr">${Math.round(khr).toLocaleString('en-US')} ៛${unitSuffix}</span>
          <span class="price-usd">~$${usd}</span>
        </div>
      `;
    }
    return `
      <div class="${cls} price-na">
        <span class="price-na">n/a</span>
      </div>
    `;
  }

  getLocalizedProductName(item, lang = null) {
    if (!item) return '';
    const currentLang = (lang || (window.i18n ? window.i18n.currentLang : 'ru')).toLowerCase();

    if (currentLang === 'ua' || currentLang === 'uk') {
      return item.name_ua || item.ua || item.name_ru || item.ru || item.name_en || item.en || '';
    }
    if (currentLang === 'fr') {
      return item.name_fr || item.fr || item.name_en || item.en || item.name_ru || item.ru || '';
    }
    if (currentLang === 'en') {
      return item.name_en || item.en || item.name_ru || item.ru || '';
    }
    if (currentLang === 'km') {
      return item.name_km || item.name_kh || item.kh || item.name_en || item.en || '';
    }
    // Default: Russian
    return item.name_ru || item.ru || item.name_en || item.en || '';
  }

  getKhmerSubtitle(item, lang = null) {
    if (!item) return '';
    const currentLang = (lang || (window.i18n ? window.i18n.currentLang : 'ru')).toLowerCase();
    if (currentLang === 'km') {
      return item.name_en || item.en || '';
    }
    return item.name_kh || item.name_km || item.kh || '';
  }

  getLocalizedMessengerName(messenger) {
    if (messenger === 'whatsapp') return 'WhatsApp';
    if (messenger === 'phone') {
      return window.i18n ? window.i18n.t('cart.messenger_phone') : 'телефонный звонок';
    }
    return 'Telegram';
  }

  renderProducts() {
    if (!this.shopProductsGrid) return;
    this.shopProductsGrid.removeAttribute('aria-busy');

    let filtered = this.products;

    // Filter by Category (case-insensitive & slug resilient)
    if (this.selectedCategory !== 'all') {
      const selectedCatObj = CATEGORIES.find((c) => c.id === this.selectedCategory);
      const catNorm = (selectedCatObj?.name || '').toLowerCase().trim();
      const idNorm = (selectedCatObj?.id || this.selectedCategory || '').toLowerCase().trim();
      filtered = filtered.filter((p) => {
        const pCat = (p.category || '').toLowerCase().trim();
        return pCat === catNorm || pCat === idNorm;
      });
    }

    const currentLang = (window.i18n ? window.i18n.currentLang : 'ru').toLowerCase();

    // Filter by Search Query (strictly by active UI language name)
    if (this.searchQuery) {
      const q = this.searchQuery.toLowerCase();
      filtered = filtered.filter((p) => {
        const primaryName = this.getLocalizedProductName(p, currentLang).toLowerCase();
        return primaryName.includes(q);
      });
    }

    // Sort alphabetically according to the active UI language (RU, EN, KM, FR, UA)
    const collatorLocale = currentLang === 'ua' || currentLang === 'uk'
      ? 'uk'
      : currentLang === 'km'
        ? 'km'
        : currentLang === 'fr'
          ? 'fr'
          : currentLang === 'en'
            ? 'en'
            : 'ru';
    const collator = new Intl.Collator(collatorLocale, { sensitivity: 'base', numeric: true });
    filtered = [...filtered].sort((a, b) => {
      const nameA = this.getLocalizedProductName(a, currentLang).trim();
      const nameB = this.getLocalizedProductName(b, currentLang).trim();
      return collator.compare(nameA, nameB);
    });

    // Update Counter
    if (this.shopProductsCount) {
      const foundLabel = window.i18n ? window.i18n.t('categories.found_count') : 'Найдено продуктов';
      this.shopProductsCount.textContent = `${foundLabel}: ${filtered.length}`;
    }

    if (filtered.length === 0) {
      const notFoundTitle = window.i18n ? window.i18n.t('categories.not_found_title') : 'Продукты не найдены';
      const notFoundDesc = window.i18n ? window.i18n.t('categories.not_found_desc') : 'Попробуйте изменить категорию или поисковый запрос';
      this.shopProductsGrid.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🔍</div>
          <div class="empty-title">${notFoundTitle}</div>
          <div class="empty-desc">${notFoundDesc}</div>
        </div>
      `;
      return;
    }

    this.applyShopLayout();

    const selectQtyTitle = window.i18n ? window.i18n.t('product.select_qty_title') : 'Выберите количество / вес:';
    const backBtnText = window.i18n ? window.i18n.t('product.back_btn') : '✕ Назад';
    const removeBtnTitle = window.i18n ? window.i18n.t('product.remove_btn') : 'Убрать из корзины';
    const editOrderTitle = window.i18n ? window.i18n.t('product.edit_order') : 'Изменить заказ';
    const addToCartTitle = window.i18n ? window.i18n.t('product.add_to_cart') : 'Добавить в заказ';

    this.shopProductsGrid.innerHTML = filtered.map((item) => {
      const cartItem = this.cart[item.id];
      const inCart = Boolean(cartItem);
      const qtyText = cartItem ? cartItem.qty : '';
      const catObj = CATEGORIES.find((c) => c.name === item.category || c.id === item.category);
      const catIcon = catObj ? catObj.icon : '📦';
      const catImg = catObj ? catObj.img : null;
      const catId = catObj ? catObj.id : (item.category || 'other');
      const catName = catObj ? (window.i18n ? window.i18n.t(`categories.${catObj.id}`) : catObj.name) : (item.category || (window.i18n ? window.i18n.t('common.product') : 'Продукт'));
      const optionsConfig = this.getProductOptions(item);
      const currentSelectedQty = inCart ? cartItem.qty : '';
      const formInfo = this.getFormInfo(item.form);

      const primaryName = this.getLocalizedProductName(item);

      // 1. Photo Container with In-Cart Badge, Price Badge and Add/Edit Button
      const photoBlock = `
        <div class="card-slider-viewport">
          <div class="card-photo-container" data-id="${item.id}" ${item.img_url ? 'data-media-preloader' : ''} title="${inCart ? editOrderTitle : addToCartTitle}">
            ${item.img_url ? `
              <img src="${this.sanitizeUrl(item.img_url)}" class="card-photo-full" alt="${this.escapeHtml(primaryName)}" loading="lazy" />
            ` : `
              <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-size: 52px;" title="${inCart ? editOrderTitle : addToCartTitle}">
                ${catImg ? `<img src="${this.resolveAssetPath(catImg)}" class="card-empty-brand-img" alt="${this.escapeHtml(catName)}" loading="lazy" />` : catIcon}
              </div>
            `}
            ${inCart ? `<span class="badge-in-cart" id="badge_${item.id}">✓ ${this.escapeHtml(qtyText)}${cartItem.comment ? ' 💬' : ''}</span>` : `<span class="badge-in-cart" id="badge_${item.id}" style="display: none;"></span>`}
            ${this.renderPriceBadge(item.price, item.unit)}
            <button type="button" class="card-btn-add" data-id="${item.id}" title="${inCart ? editOrderTitle : addToCartTitle}">
              ${inCart ? '✓' : '+'}
            </button>
          </div>
        </div>
      `;

      // 2. Product Names Block: Primary localized title (+ inline price shown in 3-col layout)
      const namesBlock = `
        <div class="card-names-block">
          <div class="card-header-row">
            <div class="card-name-title-wrap">
              <div class="card-name-en card-name-primary">${this.escapeHtml(primaryName)}</div>
            </div>
          </div>
          ${this.renderPriceBadge(item.price, item.unit, 'card-price-inline')}
        </div>
      `;

      // 3. Badges Block (Category Icon & Form Badge)
      const badgesBlock = `
        <div class="card-badges">
          <span class="badge badge-category" data-cat-id="${this.escapeHtml(catId)}" title="${this.escapeHtml(catName)}" aria-label="${this.escapeHtml(catName)}">
            ${catImg ? `
              <img src="${catImg}" class="badge-cat-brand-img" alt="${this.escapeHtml(catName)}" loading="lazy" />
            ` : `
              <span class="badge-cat-icon">${catIcon}</span>
            `}
          </span>
          ${formInfo ? `
            <span class="badge badge-form" ${formInfo.key ? `data-form-id="${this.escapeHtml(formInfo.key)}" data-i18n="forms.${this.escapeHtml(formInfo.key)}"` : ''}>${this.escapeHtml(formInfo.label)}</span>
          ` : ''}
        </div>
      `;

      return `
        <div class="product-card shop-product-card ${inCart ? 'in-cart' : ''}" data-id="${item.id}">
          ${photoBlock}
          ${namesBlock}
          ${badgesBlock}
        </div>
      `;
    }).join('');

    // Click Handlers -> Open Product Bottom Sheet
    this.shopProductsGrid.querySelectorAll('.card-photo-container, .card-btn-add').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = el.dataset.id;
        if (id) {
          this.openProductSheet(id);
        }
      });
    });

    if (window.FreshMarketSkeletons && typeof window.FreshMarketSkeletons.bindImagePreloaders === 'function') {
      window.FreshMarketSkeletons.bindImagePreloaders(this.shopProductsGrid);
    }
  }

  // ------------------------------------------------------------------------
  // Product Bottom Sheet Implementation
  // ------------------------------------------------------------------------
  openProductSheet(productId, { history = 'push' } = {}) {
    const product = this.products.find((p) => p.id === productId);
    if (!product || !this.productBottomSheet) return;
    const alreadyOpen = this.productBottomSheet.style.display === 'flex';

    this.activeSheetProductId = productId;
    const cartItem = this.cart[productId];
    const inCart = Boolean(cartItem);
    const optionsConfig = this.getProductOptions(product);

    // Initial selected quantity & unit
    this.activeSheetSelectedQty = inCart ? cartItem.qty : (optionsConfig.defaultQty || optionsConfig.options[0]);
    this.activeSheetSelectedQtyNum = (inCart && cartItem.qtyNum) ? cartItem.qtyNum : null;
    this.activeSheetSelectedUnit = (inCart && cartItem.unit) ? cartItem.unit : null;
    this.activeSheetQtyController = null;

    // Product Header Info
    const catObj = CATEGORIES.find((c) => c.name === product.category || c.id === product.category);
    const catIcon = catObj ? catObj.icon : '📦';
    const primaryName = this.getLocalizedProductName(product);
    const formInfo = this.getFormInfo(product.form);

    if (this.sheetProductMedia) {
      if (product.img_url) {
        this.sheetProductMedia.innerHTML = `<img src="${this.sanitizeUrl(product.img_url)}" alt="${this.escapeHtml(primaryName)}" />`;
      } else {
        const catImg = catObj ? catObj.img : null;
        this.sheetProductMedia.innerHTML = catImg
          ? `<img src="${this.resolveAssetPath(catImg)}" class="card-empty-brand-img" alt="${this.escapeHtml(primaryName)}" />`
          : catIcon;
      }
    }

    if (this.sheetProductName) this.sheetProductName.textContent = primaryName;
    if (this.sheetProductKhmer) {
      this.sheetProductKhmer.textContent = '';
      this.sheetProductKhmer.style.display = 'none';
    }

    // Price tags with localized base unit from DB (product.unit)
    const rate = this.khrRate || 4000;
    const hasPrice = product.price !== null && product.price !== undefined && product.price !== '' && !isNaN(Number(product.price)) && Number(product.price) > 0;
    const khrPrice = hasPrice ? Number(product.price) : 0;
    const uInfo = this.getUnitInfo(product.unit);
    const unitLabel = uInfo ? uInfo.label : (product.unit || '');
    const unitSuffix = unitLabel ? ` / ${unitLabel}` : '';
    const priceUsd = hasPrice
      ? `$${(khrPrice / rate).toFixed(2)}${unitSuffix}`
      : (window.i18n ? window.i18n.t('product.price_na') : 'n/a');
    const priceKhr = hasPrice ? `~${Math.round(khrPrice).toLocaleString('en-US')} ៛` : '';

    if (this.sheetPriceUsd) this.sheetPriceUsd.textContent = priceUsd;
    if (this.sheetPriceKhr) this.sheetPriceKhr.textContent = priceKhr;

    if (this.sheetFormBadge) {
      if (formInfo) {
        this.sheetFormBadge.textContent = formInfo.label;
        this.sheetFormBadge.style.display = 'inline-flex';
      } else {
        this.sheetFormBadge.style.display = 'none';
      }
    }

    // Populate Universal Quantity & Unit Selector
    if (this.sheetOptionsGrid) {
      if (window.FreshMarketQtySelector && typeof window.FreshMarketQtySelector.renderPicker === 'function') {
        this.sheetOptionsGrid.classList.add('has-qty-selector');
        this.activeSheetQtyController = window.FreshMarketQtySelector.renderPicker(this.sheetOptionsGrid, {
          product,
          value: inCart ? cartItem.qty : null,
          unit: inCart && cartItem.unit ? cartItem.unit : null,
          qty: inCart && cartItem.qtyNum ? cartItem.qtyNum : null,
          onChange: (nextState) => {
            this.activeSheetSelectedQty = nextState.formatted;
            this.activeSheetSelectedQtyNum = nextState.qty;
            this.activeSheetSelectedUnit = nextState.unit;
            this.updateSheetSubmitBtnText(product, inCart);
          }
        });
      } else {
        this.sheetOptionsGrid.classList.remove('has-qty-selector');
        this.sheetOptionsGrid.innerHTML = optionsConfig.options.map((opt) => `
          <button type="button" class="sheet-option-chip ${this.activeSheetSelectedQty === opt ? 'active' : ''}" data-val="${opt}">
            ${opt}
          </button>
        `).join('');

        this.sheetOptionsGrid.querySelectorAll('.sheet-option-chip').forEach((chip) => {
          chip.addEventListener('click', () => {
            this.sheetOptionsGrid.querySelectorAll('.sheet-option-chip').forEach((c) => c.classList.remove('active'));
            chip.classList.add('active');
            this.activeSheetSelectedQty = chip.dataset.val;
            this.updateSheetSubmitBtnText(product, inCart);
          });
        });
      }
    }

    // Customer Comment Input
    if (this.sheetCommentInput) {
      this.sheetCommentInput.value = (cartItem && cartItem.comment) ? cartItem.comment : '';
    }

    // Action buttons
    if (this.sheetBtnRemove) {
      this.sheetBtnRemove.style.display = inCart ? 'block' : 'none';
    }

    this.updateSheetSubmitBtnText(product, inCart);

    // Show modal and reset scroll position to the hero image
    const sheetCard = this.productBottomSheet.querySelector('.product-bottom-sheet-card');
    if (sheetCard) {
      sheetCard.classList.remove('is-dragging');
      sheetCard.style.transition = '';
      sheetCard.style.transform = '';
    }
    const bodyScroll = this.productBottomSheet.querySelector('.sheet-body-scroll');
    if (bodyScroll) bodyScroll.scrollTop = 0;
    this.productBottomSheet.style.display = 'flex';
    document.body.classList.add('modal-open');
    if (!alreadyOpen && !this._isRestoringHistory && history === 'push') {
      this.pushModalHistory('product', { productId: product.id });
    }
  }

  updateSheetSubmitBtnText(product, inCart) {
    if (!this.sheetBtnSubmit) return;

    let estPrice = '';
    const cost = this.calculateItemCost(
      product,
      this.activeSheetSelectedQtyNum || this.activeSheetSelectedQty,
      this.activeSheetSelectedUnit || ''
    );
    if (cost.hasPrice) {
      estPrice = ` • ~$${cost.usd.toFixed(2)}`;
    } else if (cost.incompatibleUnit) {
      estPrice = ` • ${this.t('product.by_weight_hint', 'по весу')}`;
    }

    if (inCart) {
      const saveText = window.i18n ? window.i18n.t('product.btn_update_order') : 'Сохранить';
      this.sheetBtnSubmit.textContent = `${saveText}${estPrice}`;
    } else {
      const addText = window.i18n ? window.i18n.t('product.confirm_btn') : 'В заказ';
      this.sheetBtnSubmit.textContent = `${addText}${estPrice}`;
    }
  }

  closeProductSheet({ fromPopState = false } = {}) {
    if (!this.productBottomSheet || this.productBottomSheet.style.display === 'none') {
      return;
    }
    const sheetCard = this.productBottomSheet.querySelector('.product-bottom-sheet-card');
    if (sheetCard) {
      sheetCard.classList.remove('is-dragging');
      sheetCard.style.transition = '';
      sheetCard.style.transform = '';
    }
    this.productBottomSheet.style.display = 'none';
    this.updateModalOpenState();
    this.activeSheetProductId = null;
    this.activeSheetSelectedQty = null;
    this.activeSheetSelectedQtyNum = null;
    this.activeSheetSelectedUnit = null;
    this.activeSheetQtyController = null;
    if (!fromPopState && !this._isRestoringHistory && this.isTopHistoryModal('product')) {
      this.popModalHistory('product');
    }
  }

  submitProductSheet() {
    if (!this.activeSheetProductId) return;
    const product = this.products.find((p) => p.id === this.activeSheetProductId);
    if (!product) return;

    const pickerState = this.activeSheetQtyController ? this.activeSheetQtyController.getState() : null;
    const qty = pickerState ? pickerState.formatted : (this.activeSheetSelectedQty || '1 кг');
    const qtyNum = pickerState ? pickerState.qty : null;
    const unit = pickerState ? pickerState.unit : (this.activeSheetSelectedUnit || null);
    const comment = this.sheetCommentInput ? this.sheetCommentInput.value.trim() : '';

    this.cart[this.activeSheetProductId] = {
      product: product,
      qty: qty,
      qtyNum: qtyNum,
      unit: unit,
      comment: comment
    };

    this.saveCart();
    this.renderProducts();
    if (this.currentView === 'cart') {
      this.renderCartModalList();
    }
    this.closeProductSheet();

    const localizedName = this.getLocalizedProductName(product);
    const addedMsg = window.i18n ? window.i18n.t('toasts.item_added') : 'В корзине';
    this.showToast(`${addedMsg}: ${localizedName} (${qty})`);
  }

  removeProductFromSheet() {
    if (!this.activeSheetProductId) return;
    const id = this.activeSheetProductId;
    this.removeFromCart(id);
    this.closeProductSheet();
  }

  getMinOrderState(totals = null) {
    const t = totals || this.calculateCartFinancials();
    const minUsd = (typeof this.minOrderUsd === 'number' && this.minOrderUsd >= 0) ? this.minOrderUsd : 10;
    const currentUsd = Number(t.itemsUsd || 0);
    const remainingUsd = Math.max(0, Number((minUsd - currentUsd).toFixed(2)));
    const isBelowMin = minUsd > 0 && remainingUsd > 0;
    const progressPct = minUsd > 0 ? Math.min(100, Math.max(0, Math.round((currentUsd / minUsd) * 100))) : 100;
    return { minUsd, currentUsd, remainingUsd, isBelowMin, progressPct };
  }

  updateFloatingCartBar() {
    if (!this.floatingCartBar) return;
    const totals = this.calculateCartFinancials();
    const count = totals.count;

    const appEl = document.getElementById('app');

    // Only show on catalog view when items > 0
    if (count > 0 && this.currentView === 'catalog') {
      if (this.floatingCartCount) this.floatingCartCount.textContent = count;

      if (this.floatingCartTotal) {
        const byReceiptShort = this.t('cart.by_receipt_short', 'по чеку');
        const plusByReceipt = this.t('cart.plus_by_receipt', '+ по чеку');
        if (totals.itemsKhr > 0 && totals.unknownCount > 0) {
          this.floatingCartTotal.textContent = `~$${totals.itemsUsd.toFixed(2)} ${plusByReceipt}`;
        } else if (totals.itemsKhr > 0) {
          this.floatingCartTotal.textContent = `~$${totals.itemsUsd.toFixed(2)} / ${totals.itemsKhr.toLocaleString('en-US')} ៛`;
        } else if (totals.unknownCount > 0) {
          this.floatingCartTotal.textContent = byReceiptShort;
        } else {
          this.floatingCartTotal.textContent = '';
        }
      }

      if (this.btnFloatingToCart) {
        const minState = this.getMinOrderState(totals);
        if (minState.isBelowMin) {
          const remainingText = this.t('cart.min_order_remaining', 'Ещё {amount} до заказа')
            .replace('{amount}', `$${minState.remainingUsd.toFixed(2)}`);
          this.btnFloatingToCart.disabled = true;
          this.btnFloatingToCart.classList.add('is-below-min');
          this.btnFloatingToCart.style.setProperty('--min-progress', `${minState.progressPct}%`);
          this.btnFloatingToCart.textContent = remainingText;
        } else {
          this.btnFloatingToCart.disabled = false;
          this.btnFloatingToCart.classList.remove('is-below-min');
          this.btnFloatingToCart.style.removeProperty('--min-progress');
          this.btnFloatingToCart.textContent = this.t('cart.floating_to_cart', 'В заказ →');
        }
      }

      this.floatingCartBar.style.display = 'flex';
      if (appEl) appEl.classList.add('has-floating-cart');
    } else {
      this.floatingCartBar.style.display = 'none';
      if (appEl) appEl.classList.remove('has-floating-cart');
    }
  }

  // ------------------------------------------------------------------------
  // 7. Cart State Management
  // ------------------------------------------------------------------------
  loadCart() {
    try {
      const saved = localStorage.getItem('freshmarket_cart');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  }

  saveCart(immediate = false) {
    localStorage.setItem('freshmarket_cart', JSON.stringify(this.cart));
    localStorage.setItem('freshmarket_cart_updated_at', String(Date.now()));
    this.updateCartUi();
    if (this.currentUser) {
      this.syncCartToCloud(immediate);
    }
  }

  addToCart(productId) {
    const product = this.products.find((p) => p.id === productId);
    if (!product) return;

    // Default quantity format
    const defaultQty = product.form && product.form.toLowerCase().includes('пучок') 
      ? (window.i18n ? `1 ${window.i18n.t('common.unit_bunch')}` : '1 пучок') 
      : (window.i18n ? `1 ${window.i18n.t('common.weight_kg')}` : '1 кг');

    this.cart[productId] = {
      product: product,
      qty: defaultQty
    };

    this.saveCart();
    this.renderProducts();
    this.showToast(`${window.i18n ? window.i18n.t('toasts.item_added') : 'Добавлено'}: ${this.getLocalizedProductName(product)}`);
  }

  increaseQty(productId) {
    if (!this.cart[productId]) return;
    const current = this.cart[productId].qty;
    // Simple incremental heuristic
    const match = current.match(/^([\d.]+)\s*(.*)$/);
    if (match) {
      const val = parseFloat(match[1]) + 1;
      const unit = match[2] || (window.i18n ? window.i18n.t('common.weight_kg') : 'кг');
      this.cart[productId].qty = `${val} ${unit}`;
    } else {
      this.cart[productId].qty = window.i18n ? `2 ${window.i18n.t('common.weight_kg')}` : '2 кг';
    }
    this.saveCart();
    this.renderProducts();
    this.renderCartModalList();
  }

  decreaseQty(productId) {
    if (!this.cart[productId]) return;
    const current = this.cart[productId].qty;
    const match = current.match(/^([\d.]+)\s*(.*)$/);
    if (match) {
      const val = parseFloat(match[1]) - 1;
      const unit = match[2] || (window.i18n ? window.i18n.t('common.weight_kg') : 'кг');
      if (val <= 0) {
        delete this.cart[productId];
        this.saveCart(true);
      } else {
        this.cart[productId].qty = `${val} ${unit}`;
        this.saveCart(false);
      }
    } else {
      delete this.cart[productId];
      this.saveCart(true);
    }
    this.renderProducts();
    this.renderCartModalList();
  }

  removeFromCart(productId, shouldReRender = true) {
    delete this.cart[productId];
    this.saveCart(true);
    if (shouldReRender) {
      this.renderProducts();
    }
    this.renderCartModalList();
  }

  updateCartUi() {
    const items = Object.values(this.cart);
    const count = items.length;

    // Update Bottom Nav Badge Indicator
    if (this.navCartBadge) {
      if (count > 0) {
        this.navCartBadge.textContent = count;
        this.navCartBadge.style.display = 'inline-flex';
      } else {
        this.navCartBadge.style.display = 'none';
      }
    }

    // Update Header Cart Badge Indicator
    if (this.headerCartBadge) {
      if (count > 0) {
        this.headerCartBadge.textContent = count;
        this.headerCartBadge.style.display = 'inline-flex';
      } else {
        this.headerCartBadge.style.display = 'none';
      }
    }

    // Update Cart Card Badge
    const cartItemsBadge = document.getElementById('cartSectionItemsBadge');
    if (cartItemsBadge) {
      const totals = this.calculateCartFinancials();
      const byReceiptShort = this.t('cart.by_receipt_short', 'по чеку');
      const plusByReceipt = this.t('cart.plus_by_receipt', '+ по чеку');
      cartItemsBadge.style.whiteSpace = 'nowrap';
      if (totals.itemsUsd > 0 && totals.unknownCount > 0) {
        cartItemsBadge.textContent = `${count} • ~$${totals.itemsUsd.toFixed(2)} ${plusByReceipt}`;
      } else if (totals.itemsUsd > 0) {
        cartItemsBadge.textContent = `${count} • ~$${totals.itemsUsd.toFixed(2)}`;
      } else if (totals.unknownCount > 0) {
        cartItemsBadge.textContent = `${count} • ${byReceiptShort}`;
      } else {
        cartItemsBadge.textContent = `${count}`;
      }
    }

    this.renderCartSummary();
    this.updateFloatingCartBar();
    this.scheduleCartServerQuoteSync();
  }

  renderCartSummary() {
    const summaryBox = document.getElementById('cartSummaryBox');
    const submitBtn = document.getElementById('btnSubmitOrder');
    const totals = this.calculateCartFinancials();

    const submitBaseText = this.t('cart.submit_btn', 'Оформить заказ →');
    const byReceiptShort = this.t('cart.by_receipt_short', 'по чеку');
    const plusByReceipt = this.t('cart.plus_by_receipt', '+ по чеку');

    if (submitBtn) {
      const minState = this.getMinOrderState(totals);
      if (totals.count > 0 && minState.isBelowMin) {
        const remainingText = this.t('cart.min_order_remaining', 'Ещё {amount} до заказа')
          .replace('{amount}', `$${minState.remainingUsd.toFixed(2)}`);
        submitBtn.disabled = true;
        submitBtn.classList.add('is-below-min');
        submitBtn.style.setProperty('--min-progress', `${minState.progressPct}%`);
        submitBtn.textContent = remainingText;
      } else {
        submitBtn.disabled = totals.count === 0;
        submitBtn.classList.remove('is-below-min');
        submitBtn.style.removeProperty('--min-progress');
        submitBtn.textContent = submitBaseText;
      }
    }

    if (!summaryBox) return;
    if (totals.count === 0) {
      summaryBox.style.display = 'none';
      summaryBox.innerHTML = '';
      return;
    }

    const currentPercent = typeof this.serviceFeePercent === 'number' ? this.serviceFeePercent : 10;
    const feeStr = Number.isInteger(currentPercent) ? String(currentPercent) : String(Number(currentPercent.toFixed(2)));
    const subtotalLabel = this.t('cart.subtotal_label', 'Товары по чеку');
    const rawFeeLabel = this.t('cart.buyer_fee_label', `Комиссия закупщика (${feeStr}%)`, { fee: feeStr });
    const feeLabel = rawFeeLabel.replace(/10%|\{percent\}%?/, `${feeStr}%`);
    const deliveryLabel = this.t('cart.delivery_label', 'Доставка до двери');
    const totalLabel = this.t('cart.total_label', 'Итого к оплате');
    const unknownNoteRaw = this.t('cart.unknown_items_note', '* Цена для {count} поз. неизвестна и будет рассчитана по чеку с рынка');
    const unknownNote = unknownNoteRaw.replace('{count}', String(totals.unknownCount));

    const allUnknown = totals.itemsUsd === 0 && totals.unknownCount > 0;
    const someUnknown = totals.itemsUsd > 0 && totals.unknownCount > 0;

    const subtotalValueHtml = allUnknown
      ? `<span class="cart-item-price-unknown">${this.escapeHtml(byReceiptShort)}</span>`
      : `<b>~$${totals.itemsUsd.toFixed(2)}${someUnknown ? ` ${this.escapeHtml(plusByReceipt)}` : ''}</b> <span class="cart-item-price-khr">(${totals.itemsKhr.toLocaleString('en-US')} ៛)</span>`;

    const feeValueHtml = allUnknown
      ? `<span class="cart-item-price-unknown">+${currentPercent}% (${this.escapeHtml(byReceiptShort)})</span>`
      : `<b>~$${totals.serviceFeeUsd.toFixed(2)}${someUnknown ? ` + ${currentPercent}%` : ''}</b>`;

    const totalValueHtml = allUnknown
      ? `<span class="cart-summary-total-val">$${totals.deliveryFeeUsd.toFixed(2)} ${this.escapeHtml(plusByReceipt)}</span>`
      : `<span class="cart-summary-total-val">~$${totals.grandTotalUsd.toFixed(2)}${someUnknown ? ` ${this.escapeHtml(plusByReceipt)}` : ''}<span class="cart-summary-total-khr">(~${totals.grandTotalKhr.toLocaleString('en-US')} ៛)</span></span>`;

    summaryBox.style.display = 'flex';
    summaryBox.innerHTML = `
      <div class="cart-summary-row">
        <span>${this.escapeHtml(subtotalLabel)}:</span>
        <span>${subtotalValueHtml}</span>
      </div>
      <div class="cart-summary-row">
        <span>${this.escapeHtml(feeLabel)}:</span>
        <span>${feeValueHtml}</span>
      </div>
      <div class="cart-summary-row">
        <span>${this.escapeHtml(deliveryLabel)}:</span>
        <span><b>$${totals.deliveryFeeUsd.toFixed(2)}</b></span>
      </div>
      <div class="cart-summary-total">
        <span>${this.escapeHtml(totalLabel)}:</span>
        ${totalValueHtml}
      </div>
      ${totals.unknownCount > 0 ? `<div class="cart-summary-unknown-note">${this.escapeHtml(unknownNote)}</div>` : ''}
    `;
  }

  // ------------------------------------------------------------------------
  // 8. Cart & Checkout View
  // ------------------------------------------------------------------------
  openCartModal() {
    this.switchView('cart');
  }

  closeCartModal() {
    this.switchView('catalog');
  }

  isUserAuthenticated() {
    return Boolean(this.currentUser);
  }

  getCurrentCustomerInfo() {
    const defaultCustomer = window.i18n ? window.i18n.t('common.customer') : 'Покупатель';
    let name = defaultCustomer;
    let email = '';
    let messenger = 'telegram';
    let phone = '';
    let address = '';
    let addressName = '';

    if (this.currentUser) {
      name = this.currentUser.user_metadata?.full_name || this.currentUser.user_metadata?.name || this.currentUser.email || defaultCustomer;
      email = this.currentUser.email || '';
      if (this.currentUser.phone) {
        phone = this.currentUser.phone;
      }
    }

    if (this.userProfile && (!this.currentUser || this.userProfile.id === this.currentUser.id)) {
      if (this.userProfile.full_name) name = this.userProfile.full_name;
      if (this.userProfile.phone) phone = this.userProfile.phone;
      if (this.userProfile.messenger) messenger = this.userProfile.messenger;
      if (this.userProfile.address) address = this.userProfile.address;
      if (this.userProfile.address_name) addressName = this.userProfile.address_name;
      if (this.userProfile.email) email = this.userProfile.email;
    }

    // Parse prefix if address stored as "Name: Location" and addressName not explicitly separate
    if (!addressName && address && address.includes(': ')) {
      const match = address.match(/^([^:(]+):\s+(.+)$/);
      if (match && !match[1].startsWith('http')) {
        addressName = match[1].trim();
        address = match[2].trim();
      }
    }

    return { name, email, messenger, phone, address, addressName };
  }

  renderCartModalList() {
    const items = Object.values(this.cart);
    const emptyState = this.cartEmptyState || document.getElementById('cartEmptyState');
    const itemsSection = this.cartSectionItems || document.getElementById('cartSectionItems');

    if (items.length === 0) {
      if (emptyState) {
        emptyState.style.display = 'flex';
        const btn = document.getElementById('btnCartEmptyToCatalog');
        if (btn && !btn._hasClickListener) {
          btn.addEventListener('click', () => {
            this.switchView('catalog');
          });
          btn._hasClickListener = true;
        }
      }
      if (itemsSection) itemsSection.style.display = 'none';
      if (this.cartItemsList) this.cartItemsList.innerHTML = '';
      if (this.checkoutForm) this.checkoutForm.style.display = 'none';
      if (this.cartAuthGate) this.cartAuthGate.style.display = 'none';
      return;
    }

    if (emptyState) emptyState.style.display = 'none';
    if (itemsSection) itemsSection.style.display = '';

    const isAuth = this.isUserAuthenticated();
    if (!isAuth) {
      if (this.checkoutForm) this.checkoutForm.style.display = 'none';
      if (this.cartAuthGate) this.cartAuthGate.style.display = 'flex';
    } else {
      if (this.cartAuthGate) this.cartAuthGate.style.display = 'none';
      if (this.checkoutForm) this.checkoutForm.style.display = 'block';
      this.prefillCheckoutData();
    }

    const qtyPlaceholder = window.i18n ? window.i18n.t('cart.qty_placeholder') : '1 кг / 3 шт';
    const removeTitle = window.i18n ? window.i18n.t('cart.remove_item') : 'Удалить';

    const unknownPriceText = this.t('cart.item_price_unknown', 'Цена неизвестна (по чеку)');
    const byWeightText = this.t('product.by_weight_hint', 'по весу');
    const byReceiptShortText = this.t('cart.by_receipt_short', 'по чеку');

    this.cartItemsList.innerHTML = items.map(({ product, qty, qtyNum, unit, comment }) => {
      const itemCost = this.calculateItemCost(product, qtyNum || qty, unit || '');
      const fallbackPriceLabel = itemCost.incompatibleUnit ? `${byWeightText} (${byReceiptShortText})` : unknownPriceText;
      const priceHtml = itemCost.hasPrice
        ? `<div class="cart-item-price" data-price-id="${product.id}">~$${itemCost.usd.toFixed(2)} <span class="cart-item-price-khr">/ ${itemCost.khr.toLocaleString('en-US')} ៛</span></div>`
        : `<div class="cart-item-price cart-item-price-unknown" data-price-id="${product.id}">${this.escapeHtml(fallbackPriceLabel)}</div>`;
      return `
      <div class="cart-item-row" data-id="${product.id}">
        <div class="cart-item-info" title="${window.i18n ? window.i18n.t('product.edit_order') : 'Изменить заказ'}">
          <div class="cart-item-name">${this.escapeHtml(this.getLocalizedProductName(product))}</div>
          ${priceHtml}
          ${comment ? `
            <div class="cart-item-comment-row">
              <span class="cart-comment-badge">💬 ${this.escapeHtml(comment)}</span>
            </div>
          ` : ''}
        </div>
        <div class="cart-item-qty-input-wrap">
          <input type="text" class="cart-item-qty-input" value="${this.escapeHtml(qty)}" data-id="${product.id}" placeholder="${qtyPlaceholder}" />
        </div>
        <button type="button" class="cart-item-remove-btn" data-id="${product.id}" title="${removeTitle}">✕</button>
      </div>
    `;
    }).join('');

    this.renderCartSummary();

    // Clicking cart item info opens Product Bottom Sheet for easy adjustment
    this.cartItemsList.querySelectorAll('.cart-item-info').forEach((info) => {
      info.style.cursor = 'pointer';
      info.addEventListener('click', (e) => {
        const row = info.closest('.cart-item-row');
        const id = row ? row.dataset.id : null;
        if (id) {
          this.openProductSheet(id);
        }
      });
    });

    // Quantity manual change & remove listeners
    this.cartItemsList.querySelectorAll('.cart-item-qty-input').forEach((input) => {
      const handleQtyUpdate = (e, isFinal = false) => {
        const id = e.target.dataset.id;
        if (this.cart[id]) {
          const rawVal = e.target.value.trim();
          if (isFinal && !rawVal) {
            this.cart[id].qty = window.i18n ? `1 ${window.i18n.t('common.unit_pcs')}` : '1 шт';
            this.cart[id].qtyNum = 1;
            this.cart[id].unit = 'pc';
            e.target.value = this.cart[id].qty;
          } else if (rawVal) {
            this.cart[id].qty = rawVal;
            if (window.FreshMarketUnits && typeof window.FreshMarketUnits.parseQuantityString === 'function') {
              const parsedManual = window.FreshMarketUnits.parseQuantityString(rawVal, this.cart[id].unit || this.cart[id].product?.unit || 'kg');
              this.cart[id].qtyNum = parsedManual.qty;
              this.cart[id].unit = parsedManual.unit;
            }
          }
          const priceEl = this.cartItemsList.querySelector(`[data-price-id="${id}"]`);
          if (priceEl && this.cart[id].product) {
            const cost = this.calculateItemCost(this.cart[id].product, this.cart[id].qtyNum || this.cart[id].qty, this.cart[id].unit || '');
            if (cost.hasPrice) {
              priceEl.classList.remove('cart-item-price-unknown');
              priceEl.innerHTML = `~$${cost.usd.toFixed(2)} <span class="cart-item-price-khr">/ ${cost.khr.toLocaleString('en-US')} ៛</span>`;
            } else {
              priceEl.classList.add('cart-item-price-unknown');
              priceEl.textContent = cost.incompatibleUnit
                ? `${this.t('product.by_weight_hint', 'по весу')} (${this.t('cart.by_receipt_short', 'по чеку')})`
                : this.t('cart.item_price_unknown', 'Цена неизвестна (по чеку)');
            }
          }
          this.saveCart();
        }
      };
      input.addEventListener('input', (e) => handleQtyUpdate(e, false));
      input.addEventListener('change', (e) => handleQtyUpdate(e, true));
    });

    this.cartItemsList.querySelectorAll('.cart-item-remove-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.id || e.currentTarget?.dataset.id || e.target?.dataset.id;
        if (id) {
          this.removeFromCart(id);
        }
      });
    });
  }

  prefillCheckoutData() {
    const { name, messenger, phone, address, addressName } = this.getCurrentCustomerInfo();

    const nameBadge = document.getElementById('checkoutUserName');
    const phoneBadge = document.getElementById('checkoutUserPhone');
    const addressNameInput = document.getElementById('deliveryAddressName');
    const addressInput = document.getElementById('deliveryAddress');

    if (nameBadge) nameBadge.textContent = name;
    if (phoneBadge) {
      if (!phone) {
        const contactHint = window.i18n ? window.i18n.t('cart.specify_contact') : '⚠️ Укажите контакт (Telegram / WhatsApp)';
        phoneBadge.innerHTML = `<span style="color: var(--accent-amber, #f59e0b);">${contactHint}</span>`;
      } else {
        const phoneMessengerLabel = this.t('profile.messenger_phone', 'Телефон');
        const messengerPrefix = messenger === 'whatsapp'
          ? '💬 WhatsApp:'
          : messenger === 'phone'
            ? `📞 ${phoneMessengerLabel}:`
            : '✈️ Telegram:';
        phoneBadge.textContent = `${messengerPrefix} ${phone}`;
      }
    }

    if (addressNameInput && (!addressNameInput.value || !this.isCartAddressCustomized)) {
      const presetKey = this.resolveAddressPresetKey(addressName);
      const effectivePreset = presetKey || 'home';
      if (['home', 'office', 'villa'].includes(effectivePreset)) {
        addressNameInput.value = window.i18n ? window.i18n.t(`cart.preset_${effectivePreset}`) : (addressName || 'Дом');
      } else {
        addressNameInput.value = addressName || '';
      }
    }
    if (addressInput && (!addressInput.value || !this.isCartAddressCustomized)) {
      addressInput.value = address;
    }

    this.syncCartAddressPresetPills(addressNameInput?.value);

    // Pre-calculate delivery zone & fee from saved address coordinates even if map section is collapsed
    const activeAddrVal = (addressInput?.value || address || '').trim();
    const savedCoords = typeof extractCoordsFromText === 'function' ? extractCoordsFromText(activeAddrVal) : null;
    if (savedCoords && Number.isFinite(savedCoords.lat) && Number.isFinite(savedCoords.lng)) {
      this.currentDeliveryLat = savedCoords.lat;
      this.currentDeliveryLng = savedCoords.lng;
      const approxServerKm = typeof window.calculateServerCompatibleDistanceKm === 'function'
        ? window.calculateServerCompatibleDistanceKm(savedCoords.lat, savedCoords.lng)
        : Number((calculateDistanceKm(savedCoords.lat, savedCoords.lng, (window.MARKET_COORDS || { lat: 10.6120 }).lat, (window.MARKET_COORDS || { lng: 104.1780 }).lng) * 1.25).toFixed(2));
      const zoneInfo = typeof getDeliveryZoneByDistance === 'function'
        ? getDeliveryZoneByDistance(approxServerKm)
        : { zoneId: 'zone_1', fee: 1.00, name: 'Зона 1', zoneKey: 'zone_1_name' };
      this.currentDeliveryZone = zoneInfo.zoneId;
      this.currentDeliveryFee = zoneInfo.fee;
      this.currentDeliveryDistance = approxServerKm;
      this.updateDeliveryMapBadge(zoneInfo, approxServerKm);
    } else if (activeAddrVal.length >= 5) {
      // Manual text address without GPS coordinates uses zone_outside / clarify with Zone 3 fee per server rule
      const zone3Fee = Number.isFinite(Number(window.DELIVERY_ZONES?.zone_3?.fee)) ? Number(window.DELIVERY_ZONES.zone_3.fee) : 3.50;
      const outsideName = window.i18n ? window.i18n.t('cart.zone_outside_name') : 'Вне стандартной зоны (согласование)';
      this.currentDeliveryLat = null;
      this.currentDeliveryLng = null;
      this.currentDeliveryZone = 'zone_outside';
      this.currentDeliveryFee = zone3Fee;
      this.currentDeliveryDistance = null;
      this.updateDeliveryMapBadge({
        zoneId: 'zone_outside',
        fee: zone3Fee,
        isOutsideCity: true,
        isBlocked: false,
        zoneKey: 'zone_outside_name',
        name: outsideName
      });
    } else {
      this.currentDeliveryLat = null;
      this.currentDeliveryLng = null;
      this.currentDeliveryZone = null;
      this.currentDeliveryFee = null;
      this.currentDeliveryDistance = null;
      this.resetDeliveryMapStatus('deliveryMapStatusText', 'deliveryMapStatusBadge');
    }

    // Auto-collapse delivery & preferences sections when required fields are valid
    const deliverySection = document.getElementById('cartSectionDelivery');
    const prefsSection = document.getElementById('cartSectionPreferences');
    const isNameValid = (name || '').trim().length >= 2 && (name || '').trim().length <= 100;
    const isPhoneValid = (phone || '').trim().length >= 3;
    const isAddressValid = activeAddrVal.length >= 5 && activeAddrVal.length <= 300;
    const isZoneValid = !this.currentDeliveryDistance || this.currentDeliveryDistance <= 10.0;
    const isDeliveryComplete = isNameValid && isPhoneValid && isAddressValid && isZoneValid;

    if (deliverySection && !this._userToggledCartDelivery) {
      deliverySection.classList.toggle('is-collapsed', isDeliveryComplete);
    }
    if (prefsSection && !this._userToggledCartPrefs) {
      prefsSection.classList.add('is-collapsed');
    }

    // Accordion expand/collapse click handlers for Cart Cards
    document.querySelectorAll('#viewCart .settings-section-header').forEach((header) => {
      if (header.dataset.hasCartToggleListener) return;
      header.dataset.hasCartToggleListener = 'true';
      header.addEventListener('click', () => {
        const section = header.closest('.settings-section');
        if (section) {
          if (section.id === 'cartSectionDelivery') this._userToggledCartDelivery = true;
          if (section.id === 'cartSectionPreferences') this._userToggledCartPrefs = true;
          section.classList.toggle('is-collapsed');
          if (section.id === 'cartSectionDelivery' && !section.classList.contains('is-collapsed')) {
            setTimeout(() => {
              if (this.checkoutMap) {
                this.checkoutMap.invalidateSize({ pan: false });
                const marketCoords = window.MARKET_COORDS || { lat: 10.6120, lng: 104.1780 };
                const pos = this.checkoutCustomerMarker ? this.checkoutCustomerMarker.getLatLng() : null;
                if (pos) {
                  this.safelyPositionMiniMap(this.checkoutMap, marketCoords, pos.lat, pos.lng, Boolean(this.checkoutRoutePolyline));
                }
              } else {
                this.initCheckoutMiniMap();
              }
            }, 340);
          }
        }
      });
    });

    this.renderRecentDeliveryAddresses();
    if (!deliverySection || !deliverySection.classList.contains('is-collapsed')) {
      this.initCheckoutMiniMap();
    }

    const savedPolicy = this.userProfile?.default_replacement_policy || localStorage.getItem('freshmarket_replacement_policy') || 'call_to_agree';
    const radio = document.querySelector(`input[name="replacementPolicy"][value="${savedPolicy}"]`);
    if (radio) radio.checked = true;
    this.updateCartPreferencesBadge(savedPolicy);
    this.renderCartSummary();
  }

  resolveAddressPresetKey(val) {
    if (!val) return null;
    const clean = String(val).trim().toLowerCase();
    if (!clean) return null;

    const synonyms = {
      home: ['home', 'дом', 'дім', 'maison', 'ផ្ទះ'],
      office: ['office', 'офис', 'офіс', 'bureau', 'ការិយាល័យ'],
      villa: ['villa', 'вилла', 'вілла', 'វីឡា'],
      other: ['other', 'другое', 'інше', 'autre', 'ផ្សេងទៀត']
    };

    for (const [key, list] of Object.entries(synonyms)) {
      if (list.includes(clean)) return key;
    }

    if (window.i18n && typeof window.i18n.t === 'function') {
      for (const key of ['home', 'office', 'villa', 'other']) {
        const tr = window.i18n.t(`cart.preset_${key}`)?.trim().toLowerCase();
        if (tr && tr === clean) return key;
      }
    }

    return 'other';
  }

  syncCartAddressPresetPills(activeVal) {
    const pills = document.querySelectorAll('#cartAddressPresetSelector .address-preset-pill, #cartAddressPresetSelector .messenger-pill');
    if (!pills.length) return;

    const nameInput = document.getElementById('deliveryAddressName');
    const isFocused = nameInput && document.activeElement === nameInput;

    let targetKey = null;
    if (activeVal) {
      targetKey = this.resolveAddressPresetKey(activeVal);
    } else if (isFocused) {
      targetKey = 'other';
    } else {
      targetKey = 'home';
    }

    pills.forEach((pill) => {
      const preset = pill.dataset.preset;
      pill.classList.toggle('active', preset === targetKey);
    });
  }

  updateCartPreferencesBadge(policy) {
    const badge = document.getElementById('cartPreferencesBadge');
    if (!badge) return;
    badge.style.whiteSpace = 'nowrap';
    if (policy === 'picker_choice') {
      badge.textContent = this.t('cart.sub_picker_title', 'Закупщик');
    } else if (policy === 'do_not_replace') {
      badge.textContent = this.t('cart.sub_remove_title', 'Не заменять');
    } else {
      badge.textContent = this.t('cart.sub_call_title', 'Позвонить');
    }
  }

  safelyPositionMiniMap(map, marketCoords, targetLat, targetLng, hasRoute = false) {
    if (!map || typeof map.getContainer !== 'function') return false;
    const container = map.getContainer();
    if (!container || container.offsetWidth < 64 || container.offsetHeight < 64) {
      return false;
    }

    const mLat = Number(marketCoords?.lat);
    const mLng = Number(marketCoords?.lng);
    const lat = Number(targetLat);
    const lng = Number(targetLng);
    if (!Number.isFinite(mLat) || !Number.isFinite(mLng) || !Number.isFinite(lat) || !Number.isFinite(lng)) {
      return false;
    }

    try {
      if (typeof map.stop === 'function') map.stop();
      map.invalidateSize({ pan: false });
      const size = map.getSize();
      if (!size || size.x < 64 || size.y < 64 || !Number.isFinite(size.x) || !Number.isFinite(size.y)) {
        return false;
      }

      const isSamePoint = Math.abs(lat - mLat) < 0.0002 && Math.abs(lng - mLng) < 0.0002;
      if (hasRoute && !isSamePoint) {
        map.fitBounds([[mLat, mLng], [lat, lng]], {
          padding: [28, 28],
          maxZoom: 15,
          animate: false
        });
      } else {
        map.setView([lat, lng], 14, { animate: false });
      }
      return true;
    } catch (err) {
      console.warn(this.logPrefix, 'Mini-map positioning skipped:', err);
      return false;
    }
  }

  initCheckoutMiniMap() {
    const mapContainer = document.getElementById('checkoutMiniMap');
    if (!mapContainer || typeof L === 'undefined') return;

    if (this._checkoutMapInitTimer) {
      clearTimeout(this._checkoutMapInitTimer);
      this._checkoutMapInitTimer = null;
    }

    const marketCoords = window.MARKET_COORDS || { lat: 10.6120, lng: 104.1780 };

    this._checkoutMapInitTimer = setTimeout(() => {
      this._checkoutMapInitTimer = null;
      const container = document.getElementById('checkoutMiniMap');
      if (!container || container.offsetWidth < 64 || container.offsetHeight < 64) {
        return;
      }

      if (!this.checkoutMap) {
        this._lastCheckoutCoordsKey = null;
        this.checkoutRoutePolyline = null;
        this.checkoutMap = L.map('checkoutMiniMap', {
          center: [marketCoords.lat, marketCoords.lng],
          zoom: 14,
          zoomControl: false,
          attributionControl: false
        });

        // OpenStreetMap HOT (Humanitarian): high contrast roads, buildings, and landmarks without API key
        L.tileLayer('https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png', {
          subdomains: 'abc',
          maxZoom: 19
        }).addTo(this.checkoutMap);

        // Market Hub Marker (Icon only, no text label)
        const hubIcon = L.divIcon({
          className: 'checkout-hub-pin',
          html: '<div style="background: var(--accent-emerald, #10b981); width: 26px; height: 26px; border-radius: 50%; border: 2.5px solid #ffffff; box-shadow: 0 2px 8px rgba(16, 185, 129, 0.45); display: flex; align-items: center; justify-content: center; font-size: 13px;">🛒</div>',
          iconSize: [26, 26],
          iconAnchor: [13, 13]
        });
        L.marker([marketCoords.lat, marketCoords.lng], { icon: hubIcon }).addTo(this.checkoutMap);

        // Concentric Delivery Circles: Zone 3 (6km), Zone 2 (3km), Zone 1 (1km)
        L.circle([marketCoords.lat, marketCoords.lng], {
          radius: 6000,
          color: '#10b981',
          fillColor: '#10b981',
          fillOpacity: 0.04,
          weight: 1,
          dashArray: '3, 6'
        }).addTo(this.checkoutMap);

        L.circle([marketCoords.lat, marketCoords.lng], {
          radius: 3000,
          color: '#10b981',
          fillColor: '#10b981',
          fillOpacity: 0.08,
          weight: 1.2
        }).addTo(this.checkoutMap);

        L.circle([marketCoords.lat, marketCoords.lng], {
          radius: 1000,
          color: '#059669',
          fillColor: '#10b981',
          fillOpacity: 0.16,
          weight: 1.5
        }).addTo(this.checkoutMap);

        // Draggable Customer Marker
        const pinIcon = L.divIcon({
          className: 'checkout-customer-pin',
          html: '<span>📍</span>',
          iconSize: [28, 28],
          iconAnchor: [14, 26]
        });

        this.checkoutCustomerMarker = L.marker([marketCoords.lat, marketCoords.lng], {
          icon: pinIcon,
          draggable: true
        }).addTo(this.checkoutMap);

        // Marker drag event
        this.checkoutCustomerMarker.on('dragend', async (e) => {
          this.isCartAddressCustomized = true;
          const pos = e.target.getLatLng();
          await this.applyLocationToCheckout(pos.lat, pos.lng, false);
        });

        // Map click event
        this.checkoutMap.on('click', async (e) => {
          this.isCartAddressCustomized = true;
          const pos = e.latlng;
          this.checkoutCustomerMarker.setLatLng(pos);
          await this.applyLocationToCheckout(pos.lat, pos.lng, false);
        });
      }

      if (this.checkoutMap) {
        this.checkoutMap.invalidateSize({ pan: false });
        const addressInput = document.getElementById('deliveryAddress');
        const coords = typeof extractCoordsFromText === 'function' ? extractCoordsFromText(addressInput?.value) : null;
        if (coords && Number.isFinite(coords.lat) && Number.isFinite(coords.lng)) {
          const coordsKey = `${coords.lat.toFixed(5)},${coords.lng.toFixed(5)}`;
          if (this._lastCheckoutCoordsKey !== coordsKey || !this.checkoutRoutePolyline) {
            this._lastCheckoutCoordsKey = coordsKey;
            this.applyLocationToCheckout(coords.lat, coords.lng, true);
          } else {
            if (this.checkoutCustomerMarker) {
              this.checkoutCustomerMarker.setLatLng([coords.lat, coords.lng]);
            }
            this.safelyPositionMiniMap(this.checkoutMap, marketCoords, coords.lat, coords.lng, Boolean(this.checkoutRoutePolyline));
          }
        } else {
          if (!this._lastCheckoutCoordsKey) {
            this._lastCheckoutCoordsKey = 'default';
            this.safelyPositionMiniMap(this.checkoutMap, marketCoords, marketCoords.lat, marketCoords.lng, false);
          }
        }
      }
    }, 340);
  }

  resetDeliveryMapStatus(textElId, badgeElId) {
    const badgeText = document.getElementById(textElId);
    const badgeContainer = document.getElementById(badgeElId);
    if (badgeContainer) {
      badgeContainer.classList.remove('is-clarify', 'is-blocked');
    }
    if (badgeText) {
      badgeText.setAttribute('data-i18n', 'cart.location_not_selected');
      badgeText.textContent = this.t('cart.location_not_selected', 'Точка доставки ещё не выбрана');
    }
  }

  updateDeliveryMapBadge(zoneInfo, roadKm, durationMin) {
    const badgeText = document.getElementById('deliveryMapStatusText');
    const badgeContainer = document.getElementById('deliveryMapStatusBadge');
    const cartZoneBadge = document.getElementById('cartDeliveryZoneBadge');

    const byRoadText = this.t('cart.by_road', 'по дороге');
    const minText = this.t('cart.min', 'мин');
    const kmUnit = this.t('common.unit_km', 'км');
    const zoneName = zoneInfo.zoneKey ? this.t(`cart.${zoneInfo.zoneKey}`, zoneInfo.name) : zoneInfo.name;

    let infoStr = '';
    if (roadKm !== undefined) {
      infoStr = ` • ${roadKm} ${kmUnit} ${byRoadText}`;
      if (durationMin !== undefined) {
        infoStr += ` (~${durationMin} ${minText})`;
      }
    }

    if (badgeContainer) {
      badgeContainer.classList.remove('is-clarify', 'is-blocked');
      if (zoneInfo.isBlocked) {
        badgeContainer.classList.add('is-blocked');
      } else if (zoneInfo.isOutsideCity) {
        badgeContainer.classList.add('is-clarify');
      }
    }

    const zoneFeeNum = Number.isFinite(Number(zoneInfo.fee)) ? Number(zoneInfo.fee) : 1.00;
    const zone3FeeNum = Number.isFinite(Number(window.DELIVERY_ZONES?.zone_3?.fee))
      ? Number(window.DELIVERY_ZONES.zone_3.fee)
      : 3.50;

    if (badgeText) {
      badgeText.removeAttribute('data-i18n');
      if (zoneInfo.isBlocked) {
        badgeText.textContent = `${zoneName}${infoStr}`;
      } else if (zoneInfo.isOutsideCity) {
        badgeText.textContent = `${zoneName}${infoStr}`;
      } else {
        const feeStr = `$${zoneFeeNum.toFixed(2)}`;
        badgeText.textContent = `${zoneName} (${feeStr})${infoStr}`;
      }
    }

    if (cartZoneBadge) {
      if (zoneInfo.isBlocked) {
        cartZoneBadge.textContent = zoneName;
      } else if (zoneInfo.isOutsideCity) {
        cartZoneBadge.textContent = `${zoneName} • $${zone3FeeNum.toFixed(2)}+`;
      } else {
        const feeStr = `$${zoneFeeNum.toFixed(2)}`;
        cartZoneBadge.textContent = `${zoneName} • ${feeStr}`;
      }
    }

    this.renderCartSummary();
  }

  async fetchDeliveryQuote(lat, lng) {
    const numLat = Number(lat);
    const numLng = Number(lng);
    const hasCoords = Number.isFinite(numLat) && Number.isFinite(numLng);

    if (this.sb && navigator.onLine && hasCoords) {
      try {
        const { data, error } = await this.sb.rpc('calculate_delivery_quote', {
          p_lat: numLat,
          p_lng: numLng
        });
        if (!error && data && data.delivery_zone) {
          if (data.zones && typeof window.DELIVERY_ZONES === 'object') {
            if (data.zones.zone_1 !== undefined) window.DELIVERY_ZONES.zone_1.fee = Number(data.zones.zone_1);
            if (data.zones.zone_2 !== undefined) window.DELIVERY_ZONES.zone_2.fee = Number(data.zones.zone_2);
            if (data.zones.zone_3 !== undefined) window.DELIVERY_ZONES.zone_3.fee = Number(data.zones.zone_3);
          }
          const distKm = typeof data.distance_km === 'number' ? data.distance_km : Number(data.distance_km);
          const isBlocked = Boolean(data.is_blocked);
          const isOutsideCity = Boolean(data.is_outside_city);
          const zoneKey = isBlocked
            ? 'zone_blocked_name'
            : (data.delivery_zone === 'zone_1'
                ? 'zone_1_name'
                : data.delivery_zone === 'zone_2'
                  ? 'zone_2_name'
                  : data.delivery_zone === 'zone_3'
                    ? 'zone_3_name'
                    : 'zone_outside_name');
          const name = window.i18n ? window.i18n.t(`cart.${zoneKey}`) : data.delivery_zone;
          return {
            zoneId: data.delivery_zone,
            fee: Number(data.delivery_fee || 0),
            distanceKm: Number.isFinite(distKm) ? distKm : 0,
            isOutside: isBlocked,
            isOutsideCity,
            isBlocked,
            zoneKey,
            name
          };
        }
      } catch (err) {
        console.debug(this.logPrefix, 'Delivery quote RPC fallback used:', err);
      }
    }

    const fallbackKm = hasCoords && typeof window.calculateServerCompatibleDistanceKm === 'function'
      ? window.calculateServerCompatibleDistanceKm(numLat, numLng)
      : 0;
    return getDeliveryZoneByDistance(fallbackKm);
  }

  async applyLocationToCheckout(lat, lng, panMap = true) {
    const numLat = Number(lat);
    const numLng = Number(lng);
    if (!Number.isFinite(numLat) || !Number.isFinite(numLng)) return;

    this.currentDeliveryLat = numLat;
    this.currentDeliveryLng = numLng;
    const marketCoords = window.MARKET_COORDS || { lat: 10.6120, lng: 104.1780 };
    this._lastCheckoutCoordsKey = `${numLat.toFixed(5)},${numLng.toFixed(5)}`;

    if (this.checkoutCustomerMarker) {
      this.checkoutCustomerMarker.setLatLng([numLat, numLng]);
    }

    // Fetch authoritative server quote (zone & fee) and OSRM polyline (visual route & ETA) in parallel
    const routePromise = (typeof window.calculateRoadDistanceAndRoute === 'function')
      ? window.calculateRoadDistanceAndRoute(marketCoords.lat, marketCoords.lng, numLat, numLng)
      : Promise.resolve({
          roadDistanceKm: calculateServerCompatibleDistanceKm(numLat, numLng),
          durationMin: 5,
          coordinates: [[marketCoords.lat, marketCoords.lng], [numLat, numLng]]
        });

    const [zoneInfo, routeInfo] = await Promise.all([
      this.fetchDeliveryQuote(numLat, numLng),
      routePromise
    ]);

    this.currentDeliveryZone = zoneInfo.zoneId;
    this.currentDeliveryFee = zoneInfo.fee;
    this.currentDeliveryDistance = zoneInfo.distanceKm;
    this.scheduleCartServerQuoteSync();

    // Draw route polyline on Leaflet map
    if (this.checkoutMap && routeInfo.coordinates && routeInfo.coordinates.length > 0) {
      if (this.checkoutRoutePolyline) {
        this.checkoutMap.removeLayer(this.checkoutRoutePolyline);
        this.checkoutRoutePolyline = null;
      }
      this.checkoutRoutePolyline = L.polyline(routeInfo.coordinates, {
        color: '#10b981',
        weight: 4,
        opacity: 0.85,
        lineJoin: 'round',
        lineCap: 'round'
      }).addTo(this.checkoutMap);

      if (panMap) {
        this.safelyPositionMiniMap(this.checkoutMap, marketCoords, numLat, numLng, true);
      }
    } else if (panMap && this.checkoutMap) {
      this.safelyPositionMiniMap(this.checkoutMap, marketCoords, numLat, numLng, false);
    }

    this.updateDeliveryMapBadge(zoneInfo, zoneInfo.distanceKm, routeInfo.durationMin);

    const mapUrl = `https://maps.google.com/?q=${Number(lat).toFixed(5)},${Number(lng).toFixed(5)}`;
    const addressInput = document.getElementById('deliveryAddress');
    if (!addressInput) return;

    let placeName = '';
    if (typeof window.reverseGeocodeCoords === 'function') {
      placeName = await window.reverseGeocodeCoords(lat, lng);
    }

    if (placeName) {
      addressInput.value = `${placeName} (${mapUrl})`;
    } else {
      addressInput.value = mapUrl;
    }
  }

  setupDeliveryLocationHandlers() {
    const btnGetLocation = document.getElementById('btnGetLocation');
    const addressInput = document.getElementById('deliveryAddress');
    const nameInput = document.getElementById('deliveryAddressName');
    if (!btnGetLocation || !addressInput) return;

    if (nameInput && !nameInput.dataset.hasNameListener) {
      nameInput.dataset.hasNameListener = 'true';
      nameInput.addEventListener('input', () => {
        this.isCartAddressCustomized = true;
        this.syncCartAddressPresetPills(nameInput.value);
      });
      nameInput.addEventListener('focus', () => {
        if (!nameInput.value.trim()) {
          this.syncCartAddressPresetPills('other');
        }
      });
      nameInput.addEventListener('blur', () => {
        if (!nameInput.value.trim()) {
          nameInput.value = window.i18n ? window.i18n.t('cart.preset_home') : 'Дом';
          this.syncCartAddressPresetPills('home');
        }
      });
    }

    const presetPills = document.querySelectorAll('#cartAddressPresetSelector .address-preset-pill, #cartAddressPresetSelector .messenger-pill');
    presetPills.forEach((pill) => {
      if (pill.dataset.hasPresetListener) return;
      pill.dataset.hasPresetListener = 'true';
      pill.addEventListener('click', (e) => {
        e.preventDefault();
        const presetKey = pill.dataset.preset;
        if (!nameInput) return;

        this.isCartAddressCustomized = true;

        if (presetKey === 'other') {
          const isStandard = ['home', 'office', 'villa'].some((k) => {
            const tr = (window.i18n ? window.i18n.t(`cart.preset_${k}`) : '').trim().toLowerCase();
            return tr && nameInput.value.trim().toLowerCase() === tr;
          });
          if (isStandard) {
            nameInput.value = '';
          }
          nameInput.focus();
          this.syncCartAddressPresetPills('other');
        } else {
          const text = (window.i18n ? window.i18n.t(`cart.preset_${presetKey}`) : pill.textContent).trim();
          nameInput.value = text;
          this.syncCartAddressPresetPills(presetKey);
        }
      });
    });

    btnGetLocation.addEventListener('click', () => {
      this.isCartAddressCustomized = true;
      if (!navigator.geolocation) {
        this.showToast(window.i18n ? window.i18n.t('toasts.location_error') : 'Геолокация не поддерживается вашим браузером');
        return;
      }

      btnGetLocation.disabled = true;
      btnGetLocation.style.opacity = '0.5';

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          btnGetLocation.disabled = false;
          btnGetLocation.style.opacity = '1';

          const lat = position.coords.latitude;
          const lng = position.coords.longitude;

          await this.applyLocationToCheckout(lat, lng, true);

          this.showToast(window.i18n ? window.i18n.t('toasts.location_detected') : '📍 Местоположение определено');
        },
        (error) => {
          btnGetLocation.disabled = false;
          btnGetLocation.style.opacity = '1';
          console.warn('Geolocation error:', error);
          this.showToast(window.i18n ? window.i18n.t('toasts.location_error') : 'Не удалось определить координаты. Укажите адрес вручную');
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
      );
    });

    addressInput.addEventListener('input', (e) => {
      this.isCartAddressCustomized = true;
      const val = addressInput.value.trim();
      const coords = typeof extractCoordsFromText === 'function' ? extractCoordsFromText(val) : null;
      if (coords) {
        this.applyLocationToCheckout(coords.lat, coords.lng, true);
      }
    });

    const btnGeodataPrivacy = document.getElementById('btnGeodataPrivacy');
    if (btnGeodataPrivacy) {
      btnGeodataPrivacy.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.showGeodataPrivacyDialog();
      });
    }

    const btnGeodataPrivacyOpen = document.getElementById('btnGeodataPrivacyModalOpen');
    if (btnGeodataPrivacyOpen) {
      btnGeodataPrivacyOpen.addEventListener('click', (e) => {
        e.preventDefault();
        this.showGeodataPrivacyDialog();
      });
      btnGeodataPrivacyOpen.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.showGeodataPrivacyDialog();
        }
      });
    }
  }

  saveRecentDeliveryAddress(address, coords = null, name = '') {
    if (!address || typeof address !== 'string' || !this.currentUser?.id) return;
    const cleanAddr = address.trim();
    if (!cleanAddr) return;
    const recentKey = this.getUserRecentAddressesKey(this.currentUser.id);
    if (!recentKey) return;

    try {
      let recents = JSON.parse(localStorage.getItem(recentKey) || '[]');
      if (!Array.isArray(recents)) recents = [];

      const extracted = coords || (typeof extractCoordsFromText === 'function' ? extractCoordsFromText(cleanAddr) : null);

      recents = recents.filter(item => {
        const text = typeof item === 'string' ? item : item?.address;
        return text && text.toLowerCase() !== cleanAddr.toLowerCase();
      });

      recents.unshift({
        name: (name || '').trim(),
        address: cleanAddr,
        lat: extracted?.lat || null,
        lng: extracted?.lng || null
      });

      recents = recents.slice(0, 3);
      localStorage.setItem(recentKey, JSON.stringify(recents));
    } catch (_) {}
  }

  renderRecentDeliveryAddresses() {
    const container = document.getElementById('recentLocationsContainer');
    const list = document.getElementById('recentLocationsList');
    if (!container || !list) return;

    if (!this.currentUser?.id) {
      container.style.display = 'none';
      list.innerHTML = '';
      return;
    }

    try {
      const recentKey = this.getUserRecentAddressesKey(this.currentUser.id);
      let recents = recentKey ? JSON.parse(localStorage.getItem(recentKey) || '[]') : [];
      if (!Array.isArray(recents)) recents = [];

      const savedAddr = this.userProfile?.address || this.userProfile?.default_delivery_address || '';
      const savedName = this.userProfile?.address_name || '';
      if (recents.length === 0 && savedAddr && savedAddr.trim() && recentKey) {
        const extracted = typeof extractCoordsFromText === 'function' ? extractCoordsFromText(savedAddr) : null;
        recents = [{ name: savedName, address: savedAddr.trim(), lat: extracted?.lat || null, lng: extracted?.lng || null }];
        localStorage.setItem(recentKey, JSON.stringify(recents));
      }

      if (recents.length === 0) {
        container.style.display = 'none';
        list.innerHTML = '';
        return;
      }

      container.style.display = 'block';
      list.innerHTML = recents.map((item, idx) => {
        const addr = typeof item === 'string' ? item : (item?.address || '');
        const addrName = typeof item === 'object' && item?.name ? item.name : '';
        const fullDisplay = addrName ? `${addrName}: ${addr}` : addr;
        const displayLabel = fullDisplay.length > 32 ? fullDisplay.slice(0, 30) + '…' : fullDisplay;
        const safeTitle = typeof escapeHtml === 'function' ? escapeHtml(fullDisplay) : fullDisplay;
        const safeLabel = typeof escapeHtml === 'function' ? escapeHtml(displayLabel) : displayLabel;
        return `<button type="button" class="recent-location-chip" data-idx="${idx}" title="${safeTitle}">
          <span class="chip-text">${safeLabel}</span>
        </button>`;
      }).join('');

      list.querySelectorAll('.recent-location-chip').forEach(btn => {
        btn.addEventListener('click', async () => {
          this.isCartAddressCustomized = true;
          const idx = parseInt(btn.dataset.idx, 10);
          const item = recents[idx];
          if (!item) return;
          let chosenAddr = typeof item === 'string' ? item : (item?.address || '');
          let chosenName = typeof item === 'object' && item ? (item.name || '') : '';
          const addressInput = document.getElementById('deliveryAddress');
          const addressNameInput = document.getElementById('deliveryAddressName');

          // Parse prefix from chosenAddr if chosenName was not separated
          if (!chosenName && chosenAddr && chosenAddr.includes(': ')) {
            const match = chosenAddr.match(/^([^:(]+):\s+(.+)$/);
            if (match && !match[1].startsWith('http')) {
              chosenName = match[1].trim();
              chosenAddr = match[2].trim();
            }
          }

          if (addressNameInput) {
            const presetKey = this.resolveAddressPresetKey(chosenName);
            let displayPresetName = chosenName;
            if (presetKey && ['home', 'office', 'villa'].includes(presetKey)) {
              displayPresetName = window.i18n ? window.i18n.t(`cart.preset_${presetKey}`) : chosenName;
            }
            addressNameInput.value = displayPresetName || '';
            this.syncCartAddressPresetPills(presetKey || 'home');
          }

          if (addressInput && chosenAddr) {
            addressInput.value = chosenAddr;

            // Extract or use saved coordinates to set pin on map
            let lat = typeof item === 'object' && item ? item.lat : null;
            let lng = typeof item === 'object' && item ? item.lng : null;

            if (!lat || !lng) {
              const coords = typeof extractCoordsFromText === 'function' ? extractCoordsFromText(chosenAddr) : null;
              if (coords) {
                lat = coords.lat;
                lng = coords.lng;
              }
            }

            if (lat && lng) {
              await this.applyLocationToCheckout(lat, lng, true);
            }
          }
        });
      });
    } catch (_) {
      container.style.display = 'none';
    }
  }

  // ------------------------------------------------------------------------
  // 9. Checkout Submission
  // ------------------------------------------------------------------------
  async handleCheckoutSubmit() {
    if (!this.isUserAuthenticated()) {
      this.showToast(window.i18n ? window.i18n.t('toasts.auth_required') : '⚠️ Войдите через Google или Facebook для оформления заказа');
      this.openAuthModal();
      return;
    }

    // Ночное окно 23:00–05:00 UTC+7: прием на ближайшее утро закрыт, предлагаем выбор:
    // 1) Заказать на следующее доступное утро
    // 2) Отменить и очистить корзину
    if (this.isNightCutoffActive() && !this.nightCutoffConfirmed) {
      const nextDate = this.getNextAvailableDeliveryDate();
      const formattedDate = this.formatDeliveryDateLabel(nextDate);
      const cutoff = this.cutoffTimeStr || '23:00';
      const reopen = this.reopenTimeStr || '05:00';

      const title = window.i18n ? window.i18n.t('dialogs.night_cutoff_title') : 'Morning market intake closed';
      const desc = window.i18n
        ? window.i18n.t('dialogs.night_cutoff_desc', { date: formattedDate, cutoff, reopen })
        : `Orders for this morning closed at ${cutoff} (picker shopping lists are already finalized). You can place your order for the next available market morning (${formattedDate}) at ${reopen}, or clear your cart.`;
      const confirmText = window.i18n ? window.i18n.t('dialogs.btn_order_next_day', { date: formattedDate }) : `Заказать на ${formattedDate}`;
      const cancelText = window.i18n ? window.i18n.t('dialogs.btn_clear_cart') : 'Очистить корзину';

      this.showConfirmDialog({
        title,
        message: desc,
        confirmText,
        cancelText,
        onConfirm: () => {
          this.nightCutoffConfirmed = true;
          this.handleCheckoutSubmit();
        },
        onCancel: () => {
          this.nightCutoffConfirmed = false;
          this.cart = {};
          this.saveCart(true);
          this.renderProducts();
          this.closeCartModal();
          this.showToast(window.i18n ? window.i18n.t('toasts.cart_is_empty') : 'Корзина очищена', 'info', 3000);
        }
      });
      return;
    }

    const { name: customerName, messenger: customerMessenger, phone: customerPhone } = this.getCurrentCustomerInfo();

    const trimmedName = (customerName || '').trim();
    const trimmedPhone = (customerPhone || '').trim();

    // Client Pre-Validation: customer name and phone before any network activity
    if (!trimmedPhone || trimmedName.length < 2 || trimmedName.length > 100) {
      const friendly = this.getFriendlyErrorMessage({ message: 'customer name or phone required' });
      this.showAlertDialog({
        ...friendly,
        onConfirm: () => this.openAuthModal()
      });
      return;
    }

    const nameInput = document.getElementById('deliveryAddressName');
    const addressInput = document.getElementById('deliveryAddress');
    const commentInput = document.getElementById('customerComment');
    const replacementRadio = document.querySelector('input[name="replacementPolicy"]:checked');

    const customAddrName = (nameInput?.value || '').trim();
    const rawDeliveryAddress = (addressInput?.value || '').trim();
    const customerComment = (commentInput?.value || '').trim();
    const replacementPolicy = replacementRadio?.value || 'call_to_agree';

    let deliveryAddress = rawDeliveryAddress;
    if (customAddrName && rawDeliveryAddress) {
      deliveryAddress = `${customAddrName}: ${rawDeliveryAddress}`;
    }

    localStorage.setItem('freshmarket_replacement_policy', replacementPolicy);
    if (this.sb && this.currentUser) {
      this.updateProfileField({ default_replacement_policy: replacementPolicy });
    }

    // Client Pre-Validation: delivery address (5..300 chars) before any network activity
    if (!rawDeliveryAddress || rawDeliveryAddress.length < 5 || deliveryAddress.length > 300) {
      const deliverySection = document.getElementById('cartSectionDelivery');
      if (deliverySection) {
        deliverySection.classList.remove('is-collapsed');
        this.initCheckoutMiniMap();
      }
      const friendly = this.getFriendlyErrorMessage({ message: 'delivery address required' });
      this.showAlertDialog({
        ...friendly,
        onConfirm: () => { if (addressInput) addressInput.focus(); }
      });
      return;
    }

    const items = Object.values(this.cart);
    if (items.length === 0) {
      this.showToast(window.i18n ? window.i18n.t('toasts.cart_is_empty') : '⚠️ Корзина пуста');
      return;
    }

    // Client Pre-Validation: Minimum order amount (known items subtotal >= minOrderUsd)
    const minState = this.getMinOrderState();
    if (minState.isBelowMin) {
      const minMsg = this.t('cart.min_order_error', 'Минимальная сумма заказа — {min}. Добавьте товаров ещё на {remaining}.')
        .replace('{min}', `$${minState.minUsd.toFixed(2)}`)
        .replace('{remaining}', `$${minState.remainingUsd.toFixed(2)}`);
      this.showToast(minMsg, 'warning', 4500);
      return;
    }

    // Client Pre-Validation: Rate Limit check (60 seconds) from per-user timestamp
    const lastOrderTsKey = this.getUserLastOrderTsKey();
    const lastOrderTime = lastOrderTsKey ? parseInt(localStorage.getItem(lastOrderTsKey) || '0', 10) : 0;
    const now = Date.now();
    if (lastOrderTime && (now - lastOrderTime) < 60000) {
      const friendly = this.getFriendlyErrorMessage({ message: 'Rate limit exceeded: please wait 60 seconds between orders' });
      this.showAlertDialog(friendly);
      return;
    }

    const submitBtn = document.getElementById('btnSubmitOrder');
    if (submitBtn) submitBtn.disabled = true;

    // Client Pre-Validation: Active Orders check (max 5 active orders via lightweight HEAD query)
    if (this.sb && this.currentUser) {
      try {
        const { count: activeCount, error: countErr } = await this.sb
          .from('orders')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', this.currentUser.id)
          .in('status', ['pending', 'new', 'accepted', 'clarify', 'needs_confirmation', 'shopping', 'purchasing']);

        if (!countErr && typeof activeCount === 'number' && activeCount >= 5) {
          const friendly = this.getFriendlyErrorMessage({ message: 'Maximum pending orders limit reached (5 active orders max)' });
          this.showAlertDialog(friendly);
          if (submitBtn) submitBtn.disabled = false;
          return;
        }
      } catch (headCheckErr) {
        console.debug(this.logPrefix, 'Active orders HEAD pre-check bypassed:', headCheckErr);
      }
    }

    // Coordinates of delivery address
    const pinCoords = this.checkoutCustomerMarker ? this.checkoutCustomerMarker.getLatLng() : null;
    const coords = typeof extractCoordsFromText === 'function' ? extractCoordsFromText(rawDeliveryAddress) : null;
    const finalLat = (pinCoords && typeof pinCoords.lat === 'number') ? pinCoords.lat : (coords?.lat || null);
    const finalLng = (pinCoords && typeof pinCoords.lng === 'number') ? pinCoords.lng : (coords?.lng || null);

    let effectiveDistanceKm = this.currentDeliveryDistance;
    if (finalLat && finalLng) {
      const serverDistKm = typeof window.calculateServerCompatibleDistanceKm === 'function'
        ? window.calculateServerCompatibleDistanceKm(finalLat, finalLng)
        : (typeof calculateDistanceKm === 'function'
            ? Number((calculateDistanceKm(finalLat, finalLng, (window.MARKET_COORDS || { lat: 10.6120 }).lat, (window.MARKET_COORDS || { lng: 104.1780 }).lng) * 1.25).toFixed(2))
            : null);
      if (serverDistKm !== null) {
        effectiveDistanceKm = serverDistKm;
      }
    }

    // Hard limit: > 10 km from market
    if (typeof effectiveDistanceKm === 'number' && effectiveDistanceKm > 10.0) {
      const friendly = this.getFriendlyErrorMessage({ message: 'Delivery address is outside delivery service radius (exceeds 10 km limit)' });
      this.showAlertDialog(friendly);
      if (submitBtn) submitBtn.disabled = false;
      return;
    }

    // Buffer zone: 6.0 - 10.0 km -> clarify via selected messenger
    if (typeof effectiveDistanceKm === 'number' && effectiveDistanceKm > 6.0 && !this._confirmedClarifyOutside) {
      if (submitBtn) submitBtn.disabled = false;
      const messengerLabel = this.getLocalizedMessengerName(customerMessenger);
      const title = window.i18n ? window.i18n.t('dialogs.delivery_clarify_title') : 'Уточнение доставки';
      const distStr = Number(effectiveDistanceKm).toFixed(1);
      const rawTemplate = window.i18n ? window.i18n.t('dialogs.delivery_clarify_desc') : 'Выбранная точка находится в {dist} км от рынка (вне стандартной зоны 6 км). Заказ будет отправлен со статусом «Уточнить», и закупщик свяжется с вами через {messenger} для согласования условий. Отправить заявку?';
      const message = rawTemplate.replace('{dist}', distStr).replace('{messenger}', messengerLabel);
      const confirmText = window.i18n ? window.i18n.t('dialogs.btn_clarify_confirm') : 'Отправить на уточнение';
      const cancelText = window.i18n ? window.i18n.t('dialogs.btn_clarify_cancel') : 'Изменить адрес';

      this.showConfirmDialog({
        title,
        message,
        confirmText,
        cancelText,
        onConfirm: () => {
          this._confirmedClarifyOutside = true;
          this.handleCheckoutSubmit();
        },
        onCancel: () => {
          this._confirmedClarifyOutside = false;
        }
      });
      return;
    }
    this._confirmedClarifyOutside = false;

    // Save order address in per-user recents (does not overwrite profile default if already set)
    const effectiveSavedName = customAddrName || (window.i18n ? window.i18n.t('cart.preset_home') : 'Дом');
    this.saveRecentDeliveryAddress(rawDeliveryAddress, pinCoords ? { lat: pinCoords.lat, lng: pinCoords.lng } : null, effectiveSavedName);
    if (this.userProfile && this.currentUser && this.userProfile.id === this.currentUser.id && !this.userProfile.address) {
      this.userProfile.address = rawDeliveryAddress;
      this.userProfile.address_name = effectiveSavedName;
      try {
        localStorage.setItem('freshmarket_user_profile', JSON.stringify(this.sanitizeCachedProfile(this.userProfile)));
      } catch (_) {}
      this.updateProfileField({ address: rawDeliveryAddress });
    }

    // Determine delivery zone & fee automatically
    let deliveryZoneId = this.currentDeliveryZone || 'zone_1';
    let deliveryFee = (typeof this.currentDeliveryFee === 'number' && Number.isFinite(this.currentDeliveryFee))
      ? this.currentDeliveryFee
      : 1.00;
    let initialStatus = 'pending';

    if (typeof effectiveDistanceKm === 'number') {
      const zoneInfo = typeof getDeliveryZoneByDistance === 'function'
        ? getDeliveryZoneByDistance(effectiveDistanceKm)
        : { zoneId: 'zone_1', fee: 1.00 };
      deliveryZoneId = zoneInfo.zoneId;
      deliveryFee = zoneInfo.fee;
      if (zoneInfo.isOutsideCity) {
        initialStatus = 'clarify';
      }
    }

    const orderNumber = generateOrderNumber();
    const orderId = generateUUID();

    // Target delivery date (с учетом ночного дедлайна 23:00 UTC+7)
    const targetDate = this.getNextAvailableDeliveryDate();

    let finalCustomerComment = customerComment;
    if (initialStatus === 'clarify') {
      const note = this.t(
        'orders.clarify_distance_note',
        '[⚠️ Delivery outside standard zone (~{distance} km) — clarify via {messenger}]',
        { distance: Number(effectiveDistanceKm).toFixed(1), messenger: customerMessenger }
      );
      finalCustomerComment = customerComment ? `${customerComment}\n${note}` : note;
    }

    const cartTotals = this.calculateCartFinancials(deliveryFee);

    const orderPayload = {
      id: orderId,
      order_number: orderNumber,
      user_id: this.currentUser.id,
      customer_name: customerName,
      customer_messenger: customerMessenger,
      customer_phone: customerPhone,
      delivery_address: deliveryAddress,
      delivery_zone: deliveryZoneId,
      delivery_lat: finalLat,
      delivery_lng: finalLng,
      customer_notes: finalCustomerComment,
      customer_comment: finalCustomerComment,
      target_delivery_date: targetDate,
      replacement_policy: replacementPolicy,
      replace_rule: replacementPolicy,
      status: initialStatus,
      payment_status: 'pending',
      payment_method: 'cash',
      estimated_total: cartTotals.itemsUsd,
      market_items_total: cartTotals.itemsUsd,
      actual_market_total: 0.00,
      service_fee: cartTotals.serviceFeeUsd,
      delivery_fee: cartTotals.deliveryFeeUsd,
      grand_total: cartTotals.grandTotalUsd,
      created_at: new Date().toISOString()
    };

    const orderItemsPayload = items.map(({ product, qty, qtyNum, unit, comment }) => {
      const title = this.getLocalizedProductName(product) || (window.i18n ? window.i18n.t('common.product') : 'Товар');
      let parsedQty = 1;
      let finalUnit = 'kg';
      if (window.FreshMarketUnits && typeof window.FreshMarketUnits.parseQuantityString === 'function') {
        const parsed = window.FreshMarketUnits.parseQuantityString(qtyNum ? `${qtyNum} ${unit || ''}` : qty, unit || product.unit || 'kg');
        parsedQty = parsed.qty;
        finalUnit = parsed.unit;
      } else {
        const numMatch = String(qty || '').match(/^([\d.]+)/);
        parsedQty = numMatch ? parseFloat(numMatch[1]) : 1;
        const unitMatch = String(qty || '').replace(/^[\d.\s]+/, '').trim();
        finalUnit = unitMatch || product.unit || 'kg';
      }
      const itemCost = this.calculateItemCost(product, parsedQty, finalUnit);
      const nameRu = product.name_ru || title;
      const nameEn = product.name_en || '';
      const nameKh = product.name_kh || '';
      const imgUrl = product.img_url || '';
      const category = product.category || '';
      const form = product.form || '';
      const estUsd = itemCost.hasPrice ? (itemCost.usd || 0.00) : 0.00;

      return {
        id: generateUUID(),
        order_id: orderId,
        product_id: product.id || null,
        // Canonical prefixed fields
        product_title: title,
        product_name_en: nameEn,
        product_name_kh: nameKh,
        product_name_ru: nameRu,
        product_img_url: imgUrl,
        product_category: category,
        product_form: form,
        customer_comment: comment || '',
        estimated_price: estUsd,
        // Backward-compatible short aliases for create_order RPC
        title: title,
        name_en: nameEn,
        name_kh: nameKh,
        name_ru: nameRu,
        img_url: imgUrl,
        category: category,
        form: form,
        comment: comment || '',
        price: estUsd,
        quantity: parsedQty,
        requested_qty: parsedQty,
        unit: finalUnit,
        status: 'pending',
        actual_cost: 0.00,
        created_at: new Date().toISOString()
      };
    });

    let supabaseSuccess = false;
    let syncErrorMsg = null;
    let finalOrderNumber = orderNumber;
    let businessError = null;

    try {
      // 1. Send to Supabase atomically via RPC create_order
      if (this.sb) {
        const { data: rpcData, error: rpcErr } = await this.sb.rpc('create_order', {
          p_order_id: orderId,
          p_customer_name: customerName,
          p_customer_phone: customerPhone,
          p_customer_messenger: customerMessenger,
          p_delivery_address: deliveryAddress,
          p_delivery_zone: deliveryZoneId,
          p_customer_comment: customerComment,
          p_replacement_policy: replacementPolicy,
          p_target_delivery_date: targetDate,
          p_items: orderItemsPayload,
          p_delivery_lat: finalLat,
          p_delivery_lng: finalLng
        });

        if (!rpcErr && rpcData?.success) {
          supabaseSuccess = true;
          const tsKey = this.getUserLastOrderTsKey(orderPayload.user_id);
          if (tsKey) localStorage.setItem(tsKey, String(Date.now()));
          if (rpcData.order_id) {
            orderPayload.id = rpcData.order_id;
          }
          if (rpcData.order_number) {
            finalOrderNumber = rpcData.order_number;
            orderPayload.order_number = rpcData.order_number;
          }
          if (rpcData.delivery_zone) {
            orderPayload.delivery_zone = rpcData.delivery_zone;
          }
          if (typeof rpcData.delivery_fee === 'number') {
            orderPayload.delivery_fee = rpcData.delivery_fee;
            const updatedTotals = this.calculateCartFinancials(rpcData.delivery_fee);
            orderPayload.estimated_total = updatedTotals.itemsUsd;
            orderPayload.market_items_total = updatedTotals.itemsUsd;
            orderPayload.service_fee = updatedTotals.serviceFeeUsd;
            orderPayload.grand_total = updatedTotals.grandTotalUsd;
          }
          if (rpcData.status) {
            orderPayload.status = rpcData.status;
          }
          if (rpcData.target_delivery_date) {
            orderPayload.target_delivery_date = rpcData.target_delivery_date;
          }
        } else {
          if (rpcErr) {
            businessError = rpcErr;
          }
          throw rpcErr || new Error('RPC create_order failed');
        }
      } else {
        syncErrorMsg = this.t('toasts.sync_no_db', 'No database connection');
      }
    } catch (err) {
      const errMsg = String(err?.message || '');
      const isNetworkFailure = !navigator.onLine || (
        err instanceof TypeError && !err?.code && !err?.status
      ) || (!err?.code && /failed to fetch|networkerror|load failed|network request failed|abort|timeout/i.test(errMsg));

      if (!isNetworkFailure && !businessError) {
        businessError = err;
      }
      if (err?.code !== 'P0001' && !/limit|reached|wait|exceeded/i.test(errMsg)) {
        console.debug(this.logPrefix, 'Checkout Supabase error:', err);
      }
      syncErrorMsg = errMsg || this.t('toasts.sync_connection_failed', 'Database connection failed');
    } finally {
      if (submitBtn) submitBtn.disabled = false;
      this.nightCutoffConfirmed = false;
    }

    // If server actively rejected the order (e.g. rate limit or 5 max pending orders)
    if (businessError) {
      const friendly = this.getFriendlyErrorMessage(businessError);
      this.showAlertDialog(friendly);
      // Keep cart intact so customer does not lose their selection
      return;
    }

    // 2. Save locally in client history with synchronization status
    this.saveOrderLocally({
      ...orderPayload,
      order_number: finalOrderNumber,
      items: orderItemsPayload,
      sync_status: supabaseSuccess ? 'synced' : 'pending_sync',
      sync_error: syncErrorMsg
    });

    if (!supabaseSuccess) {
      const tsKey = this.getUserLastOrderTsKey(orderPayload.user_id);
      if (tsKey) localStorage.setItem(tsKey, String(Date.now()));
    }

    // Clear cart & refresh catalog cards
    this.cart = {};
    this.isCartAddressCustomized = false;
    const checkoutAddrInput = document.getElementById('deliveryAddress');
    if (checkoutAddrInput) checkoutAddrInput.value = '';
    const checkoutNameInput = document.getElementById('deliveryAddressName');
    if (checkoutNameInput) checkoutNameInput.value = '';
    this.syncCartAddressPresetPills('');
    this.saveCart(true);
    this.renderProducts();
    this.closeCartModal();

    if (supabaseSuccess) {
      this.showToast(
        window.i18n ? `${window.i18n.t('toasts.order_sent')} (${finalOrderNumber})` : `🎉 Заказ ${finalOrderNumber} успешно отправлен закупщику!`,
        'success',
        4000
      );
    } else {
      const warnMsg = window.i18n
        ? window.i18n.t('orders.saved_offline_warning', { orderNumber: finalOrderNumber, error: syncErrorMsg })
        : `⚠️ Заказ ${finalOrderNumber} сохранен локально, но не передан в базу: ${syncErrorMsg}`;
      this.showToast(warnMsg, 'warning', 7000);
    }
    this.openOrdersModal();
  }

  saveOrderLocally(order) {
    if (!this.isUserAuthenticated() || !this.currentUser?.id || !order || order.user_id !== this.currentUser.id) return;
    const ordersKey = this.getUserOrdersStorageKey(this.currentUser.id);
    if (!ordersKey) return;
    try {
      const saved = JSON.parse(localStorage.getItem(ordersKey) || '[]');
      const list = Array.isArray(saved) ? saved.filter((o) => o && o.user_id === this.currentUser.id) : [];
      list.unshift(order);
      localStorage.setItem(ordersKey, JSON.stringify(list.slice(0, 30)));
      localStorage.removeItem('freshmarket_my_orders');
    } catch (err) {
      console.warn('Local order save error:', err);
    }
  }

  // ------------------------------------------------------------------------
  // 10. Orders History View
  // ------------------------------------------------------------------------
  openOrdersModal() {
    if (this.isUserAuthenticated()) {
      this.switchView('orders');
    } else {
      this.switchView('catalog');
    }
  }

  closeOrdersModal() {
    this.switchView('catalog');
  }

  async loadOrders(silent = false) {
    if (!this.ordersModalBody || this.isGeoGateBlocked()) return;
    if (!this.isUserAuthenticated()) {
      this.switchView('catalog');
      return;
    }

    if (!silent) {
      const ordersLoading = window.i18n ? window.i18n.t('orders.loading') : 'Загрузка заказов...';
      this.ordersModalBody.setAttribute('aria-busy', 'true');
      this.ordersModalBody.setAttribute('aria-label', ordersLoading);
      if (window.FreshMarketSkeletons && typeof window.FreshMarketSkeletons.ordersList === 'function') {
        this.ordersModalBody.innerHTML = window.FreshMarketSkeletons.ordersList(3);
      } else {
        this.ordersModalBody.innerHTML = `
          <div class="empty-state" style="padding: 30px 20px;">
            <div class="empty-icon">⏳</div>
            <div class="empty-title">${ordersLoading}</div>
          </div>
        `;
      }
    }

    const targetUserId = this.currentUser?.id;
    const startEpoch = this._authEpoch;
    const ordersKey = this.getUserOrdersStorageKey(targetUserId);

    // 1. Sync any locally pending orders first if online and authenticated
    if (this.sb && targetUserId) {
      await this.syncPendingOrders();
    }
    if (!this.currentUser || this.currentUser.id !== targetUserId || this._authEpoch !== startEpoch) {
      return;
    }

    let orders = [];
    let fetchedFromServer = false;

    // 2. Fetch authenticated user's orders from Supabase (DB is always the source of truth)
    if (this.sb && targetUserId) {
      try {
        const { data, error } = await this.sb
          .from('orders')
          .select('*, order_items(*, products(id, name_ru, name_en, name_kh, name_ua, name_fr, img_url, category, form, price, unit))')
          .eq('user_id', targetUserId)
          .order('created_at', { ascending: false });

        if (!this.currentUser || this.currentUser.id !== targetUserId || this._authEpoch !== startEpoch) {
          return;
        }

        if (!error && Array.isArray(data)) {
          fetchedFromServer = true;
          orders = data.map((o) => ({
            ...o,
            items: o.order_items || [],
            sync_status: 'synced'
          }));
          if (ordersKey) {
            localStorage.setItem(ordersKey, JSON.stringify(orders.slice(0, 30)));
          }
          localStorage.removeItem('freshmarket_my_orders');
        }
      } catch (err) {
        console.warn('Supabase fetch orders error:', err);
      }
    }

    if (!this.currentUser || this.currentUser.id !== targetUserId || this._authEpoch !== startEpoch) {
      return;
    }

    // 3. Offline fallback ONLY if server fetch failed, strictly scoped to active user
    if (!fetchedFromServer && targetUserId && ordersKey) {
      orders = JSON.parse(localStorage.getItem(ordersKey) || '[]')
        .filter((o) => o && o.user_id === targetUserId);
    }

    this.renderOrdersList(orders);
  }

  async syncPendingOrders() {
    if (!this.sb || !this.currentUser?.id) return;
    const targetUserId = this.currentUser.id;
    const startEpoch = this._authEpoch;
    const ordersKey = this.getUserOrdersStorageKey(targetUserId);
    if (!ordersKey) return;

    try {
      // Confirm active Supabase auth session belongs to targetUserId before sending any local queue item
      const { data: sessionData, error: sessionErr } = await this.sb.auth.getSession();
      const verifiedUserId = sessionData?.session?.user?.id || null;
      if (sessionErr || !verifiedUserId || verifiedUserId !== targetUserId || this._authEpoch !== startEpoch || this.currentUser?.id !== targetUserId) {
        return;
      }

      // Discard legacy unscoped queue key to prevent cross-account replay
      localStorage.removeItem('freshmarket_my_orders');

      const rawList = JSON.parse(localStorage.getItem(ordersKey) || '[]');
      const localOrders = Array.isArray(rawList)
        ? rawList.filter((o) => o && o.user_id === targetUserId)
        : [];
      let hasUpdates = Array.isArray(rawList) && localOrders.length !== rawList.length;

      // Restore temporarily throttled orders belonging exclusively to targetUserId
      localOrders.forEach(o => {
        if (o.user_id === targetUserId && o.sync_status === 'rejected' && o.sync_error && /limit|reached|wait|exceeded|P0001/i.test(o.sync_error)) {
          o.sync_status = 'pending_sync';
          hasUpdates = true;
        }
      });

      const pendingOrders = localOrders.filter(o => o.sync_status === 'pending_sync' && o.user_id === targetUserId);
      if (pendingOrders.length === 0) {
        if (hasUpdates) {
          localStorage.setItem(ordersKey, JSON.stringify(localOrders));
        }
        return;
      }

      const tsKey = this.getUserLastOrderTsKey(targetUserId);
      const lastOrderTime = tsKey ? parseInt(localStorage.getItem(tsKey) || '0', 10) : 0;
      const now = Date.now();
      if (lastOrderTime && (now - lastOrderTime) < 60000 && pendingOrders.some(o => o.sync_error && /rate limit/i.test(o.sync_error))) {
        return;
      }

      for (const order of pendingOrders) {
        if (this._authEpoch !== startEpoch || this.currentUser?.id !== targetUserId || order.user_id !== targetUserId) {
          return;
        }
        const { items, sync_status, sync_error } = order;

        const sanitizedItems = (items || []).map(it => {
          const numMatch = String(it.quantity || it.requested_qty || '').match(/^([\d.]+)/);
          const parsedQty = numMatch ? parseFloat(numMatch[1]) : (Number(it.quantity) || 1);
          return {
            ...it,
            quantity: parsedQty,
            requested_qty: parsedQty
          };
        });

        let synced = false;
        try {
          // Call atomic idempotent RPC create_order without reassigning ownership on client
          const { data: rpcData, error: rpcErr } = await this.sb.rpc('create_order', {
            p_order_id: order.id,
            p_customer_name: order.customer_name,
            p_customer_phone: order.customer_phone,
            p_customer_messenger: order.customer_messenger || 'telegram',
            p_delivery_address: order.delivery_address,
            p_delivery_zone: order.delivery_zone || 'zone_1',
            p_customer_comment: order.customer_comment || order.customer_notes || '',
            p_replacement_policy: order.replacement_policy || 'call_to_agree',
            p_target_delivery_date: order.target_delivery_date || null,
            p_items: sanitizedItems,
            p_delivery_lat: order.delivery_lat || null,
            p_delivery_lng: order.delivery_lng || null
          });

          if (this._authEpoch !== startEpoch || this.currentUser?.id !== targetUserId) {
            return;
          }

          if (!rpcErr && rpcData?.success) {
            synced = true;
            if (tsKey) localStorage.setItem(tsKey, String(Date.now()));
            if (rpcData.order_number) {
              order.order_number = rpcData.order_number;
            }
            if (rpcData.status) {
              order.status = rpcData.status;
            }
            if (rpcData.delivery_zone) {
              order.delivery_zone = rpcData.delivery_zone;
            }
            if (typeof rpcData.delivery_fee === 'number') {
              order.delivery_fee = rpcData.delivery_fee;
            }
            if (rpcData.target_delivery_date) {
              order.target_delivery_date = rpcData.target_delivery_date;
            }
          } else {
            order.sync_error = rpcErr?.message || 'RPC create_order failed';
            const isLimit = /limit|reached|wait|exceeded/i.test(rpcErr?.message || '') || rpcErr?.code === 'P0001';
            if (isLimit) {
              if (tsKey) localStorage.setItem(tsKey, String(Date.now()));
              hasUpdates = true;
              console.debug(this.logPrefix, 'Sync throttled by server limits:', rpcErr?.message);
              break;
            } else {
              console.debug(this.logPrefix, 'Resync RPC info:', rpcErr);
            }
          }
        } catch (syncItemErr) {
          console.debug(this.logPrefix, 'Resync item exception:', syncItemErr);
        }

        if (synced) {
          order.sync_status = 'synced';
          delete order.sync_error;
          hasUpdates = true;
        }
      }
      if (hasUpdates && this._authEpoch === startEpoch && this.currentUser?.id === targetUserId) {
        localStorage.setItem(ordersKey, JSON.stringify(localOrders));
      }
    } catch (e) {
      console.debug('Sync pending orders info:', e);
    }
  }

  renderOrdersList(orders) {
    if (!this.ordersModalBody) return;
    this.ordersModalBody.removeAttribute('aria-busy');

    if (Array.isArray(orders)) {
      this.cachedUserOrders = orders;
    } else {
      orders = this.cachedUserOrders || [];
    }

    const activeTab = this.currentOrdersTab === 'archive' ? 'archive' : 'current';
    this.currentOrdersTab = activeTab;
    document.querySelectorAll('#ordersSegmentedTabs [data-orders-tab]').forEach((btn) => {
      const isActive = btn.dataset.ordersTab === activeTab;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    const todayStr = this.getMarketParts().dateStr;

    const filteredOrders = (orders || []).filter((order) => {
      const isTerminal = order.status === 'completed' || order.status === 'cancelled' || order.status === 'rejected';

      if (activeTab === 'archive') {
        return isTerminal;
      }
      return !isTerminal;
    });

    if (filteredOrders.length === 0) {
      let emptyTitle, emptyDesc;
      if (activeTab === 'archive') {
        emptyTitle = window.i18n ? window.i18n.t('orders.empty_archive_title') : 'Архив заказов пуст';
        emptyDesc = window.i18n ? window.i18n.t('orders.empty_archive_desc') : 'Здесь сохраняется история выполненных и закрытых доставок.';
      } else {
        emptyTitle = window.i18n ? window.i18n.t('orders.empty_current_title') : 'Нет текущих заказов';
        emptyDesc = window.i18n ? window.i18n.t('orders.empty_current_desc') : 'Все ваши активные заказы и предзаказы на утренний закуп отображаются здесь.';
      }
      const toCatalogBtn = window.i18n ? window.i18n.t('nav.catalog') : 'Перейти в каталог 🛍️';
      this.ordersModalBody.innerHTML = `
        <div class="empty-state" style="padding: 36px 20px;">
          <div class="empty-icon">📋</div>
          <div class="empty-title">${this.escapeHtml(emptyTitle)}</div>
          <div class="empty-desc">${this.escapeHtml(emptyDesc)}</div>
          <button type="button" class="btn btn-primary" id="btnOrdersEmptyToCatalog">${toCatalogBtn}</button>
        </div>
      `;
      document.getElementById('btnOrdersEmptyToCatalog')?.addEventListener('click', () => {
        this.switchView('catalog');
      });
      return;
    }

    const statusMap = {
      pending: { label: window.i18n ? (window.i18n.t('orders.status_pending') || window.i18n.t('orders.status_new')) : 'Новый', class: 'status-pending' },
      new: { label: window.i18n ? (window.i18n.t('orders.status_pending') || window.i18n.t('orders.status_new')) : 'Новый', class: 'status-new' },
      accepted: { label: window.i18n ? window.i18n.t('orders.status_accepted') : 'Принят', class: 'status-accepted' },
      clarify: { label: window.i18n ? window.i18n.t('orders.status_clarify') : 'Уточнение', class: 'status-clarify' },
      needs_confirmation: { label: window.i18n ? window.i18n.t('orders.status_clarify') : 'Уточнение', class: 'status-clarify' },
      shopping: { label: window.i18n ? window.i18n.t('orders.status_purchasing') : 'Закупка', class: 'status-purchasing' },
      purchasing: { label: window.i18n ? window.i18n.t('orders.status_purchasing') : 'Закупка', class: 'status-purchasing' },
      delivering: { label: window.i18n ? window.i18n.t('orders.status_delivering') : 'Доставка', class: 'status-delivering' },
      completed: { label: window.i18n ? window.i18n.t('orders.status_completed') : 'Доставлен', class: 'status-completed' },
      cancelled: { label: window.i18n ? window.i18n.t('orders.status_cancelled') : 'Отменен', class: 'status-cancelled' },
      rejected: { label: window.i18n ? window.i18n.t('orders.status_rejected') : 'Отклонен', class: 'status-rejected' }
    };

    const deliveryPrefix = window.i18n ? window.i18n.t('orders.delivery_prefix') : 'Доставка:';
    const tomorrowLabel = window.i18n ? window.i18n.t('orders.delivery_tomorrow') : 'Завтра';
    const todayLabel = window.i18n ? window.i18n.t('orders.delivery_today') : 'Сегодня';
    const receiptBtnText = window.i18n ? window.i18n.t('orders.receipt_btn') : '🧾 Чек';
    const receiptTitleText = window.i18n ? window.i18n.t('orders.receipt_title') : 'Посмотреть QR-чек';
    const marketLabel = window.i18n ? window.i18n.t('orders.market_label') : 'Рынок:';
    const feeDeliveryLabel = window.i18n ? window.i18n.t('orders.fee_delivery_label') : 'Услуга + Доставка:';
    const totalLabel = window.i18n ? window.i18n.t('orders.total_label') : 'Итого:';
    const replacementLabel = window.i18n ? window.i18n.t('orders.replacement_label') : 'При отсутствии товара:';
    const pendingSyncTitle = this.t('orders.pending_sync_title', 'Ожидает связи с базой');
    const toggleCardTitle = this.t('shop.card_toggle_title', 'Свернуть / Развернуть');
    const support = this.getSupportContacts();
    const currentLocale = window.i18n?.currentLang || 'ru';
    const localeCode = currentLocale === 'ua'
      ? 'uk-UA'
      : currentLocale === 'km'
        ? 'km-KH'
        : currentLocale === 'fr'
          ? 'fr-FR'
          : currentLocale === 'en'
            ? 'en-US'
            : 'ru-RU';

    this.ordersModalBody.innerHTML = filteredOrders.map((order) => {
      const st = statusMap[order.status] || { label: order.status, class: '' };
      const items = order.items || [];
      const orderFin = this.calculateOrderFinancials(order);
      const dateStr = new Date(order.created_at).toLocaleDateString(localeCode, {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      });

      const orderTarget = order.target_delivery_date;
      const targetDisplay = orderTarget === todayStr ? todayLabel : (orderTarget || tomorrowLabel);
      const orderPercent = typeof order?.service_percent === 'number'
        ? order.service_percent
        : (typeof this.serviceFeePercent === 'number' ? this.serviceFeePercent : 10);
      const canCancel = ['pending', 'new', 'accepted', 'clarify', 'needs_confirmation'].includes(order.status);

      return `
        <div class="settings-section order-card" id="order-${this.escapeHtml(order.order_number)}">
          <div class="settings-section-header">
            <div class="settings-section-title" style="flex-direction: column; align-items: flex-start; gap: 2px;">
              <span class="order-card-number">${this.escapeHtml(order.order_number)}</span>
              <span class="order-card-date">${dateStr} • ${deliveryPrefix} ${targetDisplay}</span>
            </div>
            <div class="settings-section-header-right">
              <span class="order-status-pill ${st.class}">${st.label}</span>
              ${order.sync_status === 'pending_sync' ? `<span class="badge badge-amber" title="${this.escapeHtml(pendingSyncTitle)}">⏳</span>` : ''}
              <button type="button" class="btn-card-toggle" title="${this.escapeHtml(toggleCardTitle)}" aria-label="${this.escapeHtml(toggleCardTitle)}">
                <svg class="toggle-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </button>
            </div>
          </div>

          <div class="settings-section-body">
            <div class="order-replacement-policy-tag">
              <span class="order-replacement-label">${this.escapeHtml(replacementLabel)}</span>
              <span class="order-replacement-value">${this.formatReplacementPolicy(order.replacement_policy || order.replace_rule)}</span>
            </div>

            <!-- Items preview -->
            <div class="order-card-items">
              ${items.map((item, idx) => {
                const linkedProd = item.products || (this.products || []).find((p) => p.id === item.product_id) || null;
                const rawItemTitle = (item.product_title && item.product_title !== 'Товар') ? String(item.product_title).trim() : '';
                const rawSavedRu = (item.product_name_ru && item.product_name_ru !== 'Товар') ? String(item.product_name_ru).trim() : '';
                const savedCustomTitle = rawSavedRu || rawItemTitle;
                const matchesLinkedProd = linkedProd && savedCustomTitle && [
                  linkedProd.name_ru,
                  linkedProd.name_en,
                  linkedProd.name_ua,
                  linkedProd.name_fr,
                  linkedProd.name_kh
                ].some((n) => n && String(n).trim().toLowerCase() === savedCustomTitle.toLowerCase());
                const isRenamedByBuyer = Boolean(savedCustomTitle && (!linkedProd || !matchesLinkedProd));
                const replacementCatalogProd = isRenamedByBuyer
                  ? (this.products || []).find((p) => [p.name_ru, p.name_en, p.name_ua, p.name_fr, p.name_kh].some((n) => n && String(n).trim().toLowerCase() === savedCustomTitle.toLowerCase()))
                  : null;
                const itemTitle = (isRenamedByBuyer
                  ? (replacementCatalogProd ? this.getLocalizedProductName(replacementCatalogProd) : savedCustomTitle)
                  : (linkedProd ? this.getLocalizedProductName(linkedProd) : ''))
                  || this.getLocalizedProductName(item)
                  || savedCustomTitle
                  || (window.i18n ? window.i18n.t('common.product') : 'Товар');
                const itemQty = item.quantity || item.requested_qty || 1;
                const itemUnit = (window.FreshMarketUnits && typeof window.FreshMarketUnits.getUnitLabel === 'function')
                  ? window.FreshMarketUnits.getUnitLabel(item.unit || 'kg')
                  : (item.unit || 'кг');
                const isMissing = item.status === 'missing';
                const isPicked = item.status === 'picked';
                const statusIcon = isPicked ? '✅ ' : isMissing ? '❌ ' : '';
                const nameStyle = isMissing ? ' style="text-decoration: line-through; color: var(--text-muted);"' : '';
                const itemUsd = orderFin.itemPricesUsd[idx] || 0;
                const priceTag = isMissing
                  ? `<span class="order-item-price-missing" style="color: var(--accent-rose, #ef4444); font-size: 12px; font-weight: 600; margin-left: 8px; white-space: nowrap;">${this.escapeHtml(this.t('product.out_of_stock', 'нет в наличии'))}</span>`
                  : itemUsd > 0
                    ? `<span style="font-weight: 600; color: var(--text-primary); margin-left: 8px; white-space: nowrap;">$${itemUsd.toFixed(2)}</span>`
                    : `<span class="order-item-price-unknown">${this.escapeHtml(this.t('cart.by_receipt_short', 'по чеку'))}</span>`;
                return `
                <div class="order-item-mini">
                  <span class="order-item-mini-name">${statusIcon}<span${nameStyle}>${this.escapeHtml(itemTitle)} (${this.escapeHtml(itemQty)} ${this.escapeHtml(itemUnit)})</span>${item.customer_comment ? ` <small style="color: var(--text-muted);">[💬 ${this.escapeHtml(item.customer_comment)}]</small>` : ''}</span>
                  <span style="display: inline-flex; align-items: center; gap: 6px;">
                    ${item.receipt_url ? `
                      <a href="${this.sanitizeUrl(item.receipt_url)}" target="_blank" rel="noopener noreferrer" class="receipt-link" title="${receiptTitleText}">${receiptBtnText}</a>
                    ` : ''}
                    ${priceTag}
                  </span>
                </div>
              `;
              }).join('')}
            </div>

            <!-- Totals Calculation -->
            <div class="order-card-footer">
              <div class="order-calc-breakdown">
                <div>${marketLabel} ${orderFin.marketTotalUsd === 0 && orderFin.unknownCount > 0 ? `<b class="order-item-price-unknown">${this.escapeHtml(this.t('cart.by_receipt_short', 'по чеку'))}</b>` : `<b>$${orderFin.marketTotalUsd.toFixed(2)}${orderFin.unknownCount > 0 ? ` ${this.escapeHtml(this.t('cart.plus_by_receipt', '+ по чеку'))}` : ''}</b>`}</div>
                <div>${feeDeliveryLabel} <b>${orderFin.marketTotalUsd === 0 && orderFin.unknownCount > 0 ? `$${orderFin.deliveryFeeUsd.toFixed(2)} + ${orderPercent}%` : `$${(orderFin.serviceFeeUsd + orderFin.deliveryFeeUsd).toFixed(2)}`}</b></div>
              </div>
              <div class="order-grand-total">
                ${totalLabel} ${orderFin.marketTotalUsd === 0 && orderFin.unknownCount > 0 ? `<b>$${orderFin.deliveryFeeUsd.toFixed(2)} ${this.escapeHtml(this.t('cart.plus_by_receipt', '+ по чеку'))}</b>` : `<b>$${orderFin.grandTotalUsd.toFixed(2)}${orderFin.unknownCount > 0 ? ` ${this.escapeHtml(this.t('cart.plus_by_receipt', '+ по чеку'))}` : ''}</b>`}
              </div>
            </div>

            ${canCancel ? `
              <div class="order-card-actions">
                <button type="button" class="btn-order-cancel" data-cancel-order-id="${this.escapeHtml(order.id || '')}" data-cancel-order-num="${this.escapeHtml(order.order_number)}">
                  ${this.escapeHtml(this.t('orders.btn_cancel_order', 'Отменить заказ'))}
                </button>
              </div>
            ` : ['shopping', 'purchasing', 'delivering'].includes(order.status) ? `
              <div class="order-card-actions">
                <a href="${this.escapeHtml(support.whatsappUrl)}" target="_blank" rel="noopener noreferrer" class="btn-order-support">
                  ${this.escapeHtml(this.t('orders.btn_contact_support', 'Поддержка WhatsApp'))}: ${this.escapeHtml(support.whatsappPhone)}
                </a>
              </div>
            ` : ''}
          </div>
        </div>
      `;
    }).join('');

    // Accordion expand/collapse click handlers for order cards
    this.ordersModalBody.querySelectorAll('.settings-section-header').forEach((header) => {
      header.addEventListener('click', () => {
        const section = header.closest('.settings-section');
        if (section) {
          section.classList.toggle('is-collapsed');
        }
      });
    });

    // Wire order cancellation buttons
    this.ordersModalBody.querySelectorAll('.btn-order-cancel').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const orderId = btn.dataset.cancelOrderId;
        const orderNum = btn.dataset.cancelOrderNum;
        this.handleCancelOrderClick(orderId, orderNum);
      });
    });
  }

  handleCancelOrderClick(orderId, orderNum) {
    const title = this.t('orders.cancel_confirm_title', 'Отмена заказа');
    const rawDesc = this.t('orders.cancel_confirm_desc', 'Вы уверены, что хотите отменить заказ {orderNumber}?');
    const message = rawDesc.replace('{orderNumber}', orderNum || '');
    const confirmText = this.t('orders.btn_confirm_cancel', 'Да, отменить');
    const cancelText = this.t('common.cancel', 'Отмена');

    this.showConfirmDialog({
      title,
      message,
      confirmText,
      cancelText,
      onConfirm: () => {
        this.executeCancelOrder(orderId, orderNum);
      }
    });
  }

  async executeCancelOrder(orderId, orderNum) {
    const cancellingMsg = this.t('orders.cancelling_toast', 'Отменяем заказ...');
    this.showToast(cancellingMsg, 'info', 3000);

    try {
      if (orderId && orderId !== 'undefined' && orderId !== 'null' && this.sb) {
        const { error } = await this.sb.rpc('cancel_order', { p_order_id: orderId });
        if (error) {
          console.error('Cancel order RPC error:', error);
          throw error;
        }
      }

      // Update cached orders locally
      if (Array.isArray(this.cachedUserOrders)) {
        const idx = this.cachedUserOrders.findIndex((o) => (orderId && o.id === orderId) || (orderNum && o.order_number === orderNum));
        if (idx !== -1) {
          this.cachedUserOrders[idx] = {
            ...this.cachedUserOrders[idx],
            status: 'cancelled',
            sync_status: orderId ? 'synced' : 'cancelled_local',
            updated_at: new Date().toISOString()
          };
          try {
            const ordersKey = this.getUserOrdersStorageKey(this.currentUser?.id);
            if (ordersKey) {
              localStorage.setItem(ordersKey, JSON.stringify(this.cachedUserOrders.slice(0, 30)));
            }
          } catch (e) {
            console.debug('Failed to update local orders cache:', e);
          }
        }
      }

      const successRaw = this.t('orders.cancelled_success_toast', 'Заказ {orderNumber} успешно отменен');
      this.showToast(successRaw.replace('{orderNumber}', orderNum || ''), 'info', 4000);

      // Re-render orders view
      this.renderOrdersList();
    } catch (err) {
      console.error('Error cancelling order:', err);
      const errMsg = err?.message || this.t('orders.cancel_error_toast', 'Не удалось отменить заказ');
      this.showToast(errMsg, 'warning', 5000);
    }
  }

  /**
   * Returns centralized support contact details with safe defaults.
   */
  getSupportContacts() {
    const brandSupport = window.FreshMarketBrand?.current?.support || {};
    return {
      whatsappPhone: brandSupport.whatsappPhone || '+855 71 229 9861',
      whatsappUrl: brandSupport.whatsappUrl || 'https://wa.me/855712299861',
      email: brandSupport.email || 'bongdarignac@proton.me',
      emailUrl: brandSupport.emailUrl || 'mailto:bongdarignac@proton.me'
    };
  }

  calculateOrderFinancials(order) {
    const rate = this.khrRate || 4000;
    const items = order?.items || order?.order_items || [];
    let calcItemsUsd = 0;
    let unknownCount = 0;

    const itemPricesUsd = items.map((item) => {
      if (item.status === 'missing') {
        return 0;
      }
      const actualCost = Number(item.actual_cost || 0);
      if (actualCost > 0) {
        const usd = actualCost >= 500 ? Number((actualCost / rate).toFixed(2)) : Number(actualCost.toFixed(2));
        calcItemsUsd += usd;
        return usd;
      }

      const catalogProduct = (this.products || []).find((p) => p.id === item.product_id);
      const qtyVal = item.quantity || item.requested_qty || 1;
      const unitVal = item.unit || catalogProduct?.unit || 'кг';
      const estPrice = Number(item.estimated_price || 0);

      // If estimated_price was saved as item subtotal in USD (< 500)
      if (estPrice > 0 && estPrice < 500) {
        const usd = Number(estPrice.toFixed(2));
        calcItemsUsd += usd;
        return usd;
      }

      // If estimated_price was saved as raw catalog price in KHR (>= 500) or fallback to catalog product
      const refProduct = {
        price: estPrice >= 500 ? estPrice : (catalogProduct?.price || 0),
        unit: catalogProduct?.unit || item.unit || '1 кг',
        form: item.product_form || catalogProduct?.form || ''
      };
      const cost = this.calculateItemCost(refProduct, `${qtyVal} ${unitVal}`, unitVal);
      if (cost.hasPrice) {
        calcItemsUsd += cost.usd;
        return cost.usd;
      }
      unknownCount += 1;
      return 0;
    });

    calcItemsUsd = Number(calcItemsUsd.toFixed(2));

    const dbActualMarket = Number(order?.actual_market_total || 0);
    const dbMarketItems = Number(order?.market_items_total || order?.estimated_total || 0);
    const hasAssemblyStatuses = items.some((it) => it.status === 'picked' || it.status === 'missing');
    const marketTotalUsd = dbActualMarket > 0
      ? (dbActualMarket >= 500 ? Number((dbActualMarket / rate).toFixed(2)) : dbActualMarket)
      : (hasAssemblyStatuses ? calcItemsUsd : (dbMarketItems > 0 && dbMarketItems < 500 ? dbMarketItems : calcItemsUsd));

    const dbServiceFee = Number(order?.service_fee || 0);
    const orderPercent = typeof order?.service_percent === 'number' ? order.service_percent : (typeof this.serviceFeePercent === 'number' ? this.serviceFeePercent : 10);
    const serviceFeeUsd = (dbActualMarket > 0 && dbServiceFee > 0) ? dbServiceFee : Number((marketTotalUsd * (orderPercent / 100.0)).toFixed(2));
    const rawDeliveryFee = order?.delivery_fee;
    const deliveryFeeUsd = (rawDeliveryFee !== null && rawDeliveryFee !== undefined && rawDeliveryFee !== '' && Number.isFinite(Number(rawDeliveryFee)))
      ? Number(rawDeliveryFee)
      : 1.00;
    const grandTotalUsd = Number((marketTotalUsd + serviceFeeUsd + deliveryFeeUsd).toFixed(2));

    // If actual market receipt total is registered, no unknown items remain in totals
    const effectiveUnknownCount = dbActualMarket > 0 ? 0 : unknownCount;

    return {
      itemPricesUsd,
      unknownCount: effectiveUnknownCount,
      marketTotalUsd,
      serviceFeeUsd,
      deliveryFeeUsd,
      grandTotalUsd
    };
  }

  formatReplacementPolicy(policy) {
    const t = (k, fallback) => (window.i18n ? window.i18n.t(k) : fallback);
    if (policy === 'picker_choice') {
      return `🔄 ${t('cart.sub_picker_title', 'На усмотрение закупщика')}`;
    }
    if (policy === 'do_not_replace') {
      return `❌ ${t('cart.sub_remove_title', 'Не заменять')}`;
    }
    return `📞 ${t('cart.sub_call_title', 'Позвонить / написать')}`;
  }

  // ------------------------------------------------------------------------
  // 11. Auth & Profile View
  // ------------------------------------------------------------------------
  openAuthModal() {
    this.switchView('profile');
  }

  closeAuthModal() {
    this.switchView('catalog');
  }

  renderProfileView() {
    if (!this.authModalBody || this.isGeoGateBlocked()) return;

    const t = (key, fallback) => (window.i18n ? window.i18n.t(key) : fallback);

    const brandName = window.FreshMarketBrand?.current?.name || 'Riper';
    const defaultCustomer = t('common.customer', 'Покупатель');
    const contactsTitle = t('profile.contacts_title', 'Контакты и доставка');
    const langTitle = t('profile.lang_title', 'Язык интерфейса');
    const appTitle = t('profile.app_title', `Приложение ${brandName}`);
    const appOfflineHint = t('profile.app_offline_hint', 'Быстрый доступ к каталогу и сохраненным контактам даже при нестабильной связи.');
    const aboutTitle = t('profile.about_title', `О сервисе ${brandName}`);
    const rulesSchedule = t('profile.rules_schedule', '⏰ Приём заказов до 23:00 • Доставка 9:00–12:00');
    const rulesPricing = t('profile.rules_pricing', '🧾 Оплата: Чеки с рынка + сервисный сбор 10% + доставка ($1 / $2 / $3.50)');
    const support = this.getSupportContacts();
    const supportWhatsappLabel = t('profile.support_whatsapp', 'Поддержка (WhatsApp):');
    const supportEmailLabel = t('profile.support_email', 'Эл. почта:');
    const accountTitle = t('profile.account_title', 'Аккаунт и вход');
    const statusOnline = t('profile.status_online', 'В сети');
    const statusGuest = t('profile.status_guest', 'Гость');

    const messengerLabelText = t('profile.messenger_label', 'Предпочтительный мессенджер для связи *:');
    const tgPill = t('profile.messenger_telegram', 'Telegram');
    const waPill = t('profile.messenger_whatsapp', 'WhatsApp');
    const phonePill = t('profile.messenger_phone', 'Звонок');
    const addressLabelText = t('profile.address_label', 'Адрес или ориентир доставки по умолчанию:');
    const addressNameLabelText = t('cart.address_name_label', 'Название или ориентир:');
    const addressNamePlaceholderText = t('cart.address_name_placeholder', 'Например: Дом, Офис, Вилла 12...');
    const presetHomeText = t('cart.preset_home', 'Дом');
    const presetOfficeText = t('cart.preset_office', 'Офис');
    const presetVillaText = t('cart.preset_villa', 'Вилла');
    const presetOtherText = t('cart.preset_other', 'Другое');
    const addressLocationLabelText = t('cart.address_location_label', 'Точка на карте / Адрес *:');
    const addressPlaceholderText = t('cart.address_placeholder', 'Нажмите кнопку для определения локации или вставьте из буфера');
    const btnGetLocationText = t('cart.btn_get_location', 'Моё местоположение');
    const mapHintText = t('cart.map_hint', 'Перетащите метку 📍 для выбора точки');
    const geodataPrivacyHintText = t('cart.geodata_privacy_hint', 'Конфиденциальность геоданных');
    const geodataBtnTitle = t('cart.geodata_btn_label', 'Подробнее о геоданных');
    const defaultZoneStatusText = t('cart.location_not_selected', 'Точка доставки ещё не выбрана');
    const saveContactsText = t('profile.save_contacts_btn', 'Сохранить контакты');
    const installAppText = t('profile.install_app_btn', 'Установить приложение');
    const howItWorksText = t('profile.how_it_works_btn', `Как работает ${brandName}`);
    const toggleCardTitle = t('shop.card_toggle_title', 'Свернуть / Развернуть');
    const logoutBtnText = t('profile.logout_btn', 'Выйти из аккаунта');
    const layoutTitle = t('profile.layout_title', 'Вид витрины товаров:');
    const layout3ColsText = t('profile.layout_3_cols', '3 колонки');
    const layout2ColsText = t('profile.layout_2_cols', '2 колонки');
    const layout1ColText = t('profile.layout_1_col', '1 колонка');
    const loginIntroText = t('profile.login_intro', 'Войдите через Google или Facebook для связи с закупщиком и оформления заказов:');
    const googleBtnText = t('auth.btn_google', 'Войти через Google');
    const fbBtnText = t('auth.btn_facebook', 'Войти через Facebook');
    const dividerOrText = t('auth.divider_or', 'или');
    const tabLoginText = t('auth.tab_login', 'Вход');
    const tabRegisterText = t('auth.tab_register', 'Регистрация');
    const identifierLabelText = t('auth.identifier_label', 'Email или номер телефона');
    const identifierPlaceholderText = t('auth.identifier_placeholder', 'name@mail.com или +855...');
    const nameLabelText = t('auth.name_label', 'Ваше имя');
    const namePlaceholderText = t('auth.name_placeholder', 'Как к вам обращаться');
    const passwordLabelText = t('auth.password_label', 'Пароль');
    const passwordPlaceholderText = t('auth.password_placeholder', 'Минимум 6 символов');
    const btnSubmitLoginText = t('auth.btn_submit_login', 'Войти');
    const btnSubmitRegisterText = t('auth.btn_submit_register', 'Создать аккаунт');
    const btnEmailOtpText = t('auth.btn_email_otp', 'Забыли пароль? Войти по коду на Email');
    const otpCodeLabelText = t('auth.otp_code_label', 'Код из письма (6 цифр)');
    const btnVerifyOtpText = t('auth.btn_verify_otp', 'Подтвердить код');
    const activeAuthMode = this.customerAuthMode === 'register' ? 'register' : 'login';

    const getPhoneLabelAndPlaceholder = (msgType) => {
      if (msgType === 'telegram') {
        return {
          label: t('profile.phone_label_telegram', 'Юзернейм Telegram (@username) или номер *:'),
          placeholder: t('profile.phone_placeholder_telegram', '@username или +855...')
        };
      } else if (msgType === 'whatsapp') {
        return {
          label: t('profile.phone_label_whatsapp', 'Номер телефона WhatsApp (с кодом) *:'),
          placeholder: t('profile.phone_placeholder_whatsapp', '+855 ... (номер WhatsApp)')
        };
      } else {
        return {
          label: t('profile.phone_label_call', 'Номер телефона для звонков *:'),
          placeholder: t('profile.phone_placeholder_call', '+855 ...')
        };
      }
    };

    const profileOwned = Boolean(this.userProfile && (!this.currentUser || this.userProfile.id === this.currentUser.id));
    let currentMessenger = (profileOwned && this.userProfile.messenger) || 'telegram';
    let phone = (profileOwned && this.userProfile.phone) || (this.currentUser?.phone || '');
    let address = (profileOwned && this.userProfile.address) || '';
    let addressName = (profileOwned && this.userProfile.address_name) || '';

    if (!addressName && address && address.includes(': ')) {
      const match = address.match(/^([^:(]+):\s+(.+)$/);
      if (match && !match[1].startsWith('http')) {
        addressName = match[1].trim();
        address = match[2].trim();
      }
    }
    const phoneMeta = getPhoneLabelAndPlaceholder(currentMessenger);

    const currentLang = window.i18n?.currentLang || 'ru';
    const langBadges = { ru: '🇷🇺 RU', en: '🇬🇧 EN', fr: '🇫🇷 FR', ua: '🇺🇦 UA', km: '🇰🇭 KM' };
    const activeLangBadge = langBadges[currentLang] || '🇷🇺 RU';

    const isAuthenticated = !!this.currentUser;
    const oauthIdentity = this.getActiveOAuthIdentity(this.currentUser);
    const userName = isAuthenticated
      ? (oauthIdentity.fullName || this.userProfile?.full_name || oauthIdentity.email || defaultCustomer)
      : defaultCustomer;
    const userEmail = isAuthenticated
      ? (oauthIdentity.email || this.userProfile?.email || '')
      : '';
    const userAvatarUrl = isAuthenticated
      ? (oauthIdentity.avatarUrl || this.userProfile?.avatar_url || '')
      : '';
    const providerBadgeHtml = (isAuthenticated && oauthIdentity.providerLabel)
      ? `<span class="badge" style="font-size: 11px; padding: 2px 8px; border-radius: 999px; background: ${oauthIdentity.provider === 'facebook' ? 'rgba(24, 119, 242, 0.12)' : 'rgba(15, 23, 42, 0.07)'}; color: ${oauthIdentity.provider === 'facebook' ? '#1877F2' : 'var(--text-secondary)'}; font-weight: 700;">${this.escapeHtml(oauthIdentity.providerLabel)}</span>`
      : '';

    const profilePresetKey = this.resolveAddressPresetKey(addressName);
    const effectiveProfilePreset = profilePresetKey || 'home';
    const isProfileHomeActive = effectiveProfilePreset === 'home';
    const isProfileOfficeActive = effectiveProfilePreset === 'office';
    const isProfileVillaActive = effectiveProfilePreset === 'villa';
    const isProfileOtherActive = effectiveProfilePreset === 'other';
    let localizedProfileAddrName = addressName || '';
    if (['home', 'office', 'villa'].includes(effectiveProfilePreset)) {
      localizedProfileAddrName = window.i18n ? window.i18n.t(`cart.preset_${effectiveProfilePreset}`) : (addressName || 'Дом');
    }

    this.authModalBody.innerHTML = `
      <div class="profile-view" style="width: 100%;">
        
        <!-- SECTION 1: ACCOUNT & SESSION (Open by default) -->
        <div class="settings-section" id="profileSectionAccount">
          <div class="settings-section-header">
            <div class="settings-section-title">
              <span>${accountTitle}</span>
            </div>
            <div class="settings-section-header-right">
              ${providerBadgeHtml}
              <span class="badge ${isAuthenticated ? 'badge-success' : 'badge-gray'}">${isAuthenticated ? statusOnline : statusGuest}</span>
              <button type="button" class="btn-card-toggle" title="${this.escapeHtml(toggleCardTitle)}" aria-label="${this.escapeHtml(toggleCardTitle)}">
                <svg class="toggle-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </button>
            </div>
          </div>
          <div class="settings-section-body">
            ${isAuthenticated ? `
              <div style="display: flex; align-items: center; gap: 12px; padding: 6px 0;">
                <div style="font-size: 28px; width: 44px; height: 44px; border-radius: 50%; background: var(--bg-main, #f5f5f7); display: flex; align-items: center; justify-content: center; border: 1px solid var(--border-subtle); overflow: hidden; flex-shrink: 0;">
                  ${userAvatarUrl ? `<img src="${this.sanitizeUrl(userAvatarUrl)}" alt="${this.escapeHtml(userName)}" referrerpolicy="no-referrer" style="width: 100%; height: 100%; object-fit: cover; border-radius: 50%;" />` : '👤'}
                </div>
                <div style="overflow: hidden;">
                  <div style="font-weight: 700; font-size: 14.5px; color: var(--text-primary); text-overflow: ellipsis; overflow: hidden; white-space: nowrap;">${this.escapeHtml(userName)}</div>
                  <div style="font-size: 12px; color: var(--text-muted); text-overflow: ellipsis; overflow: hidden; white-space: nowrap;">${this.escapeHtml(userEmail)}</div>
                </div>
              </div>
              <button type="button" class="btn btn-secondary" id="btnLogout" style="width: 100%; margin-top: 6px;">
                ${logoutBtnText}
              </button>
            ` : `
              <div class="auth-intro-text" style="font-size: 13px; color: var(--text-secondary); line-height: 1.5; margin-bottom: 4px;">
                ${loginIntroText}
              </div>
              <button type="button" class="btn-auth-provider btn-auth-google" id="btnLoginGoogle" style="width: 100%; margin-bottom: ${this.enableFacebookLogin ? '8px' : '0'};">
                ${googleBtnText}
              </button>
              <button type="button" class="btn-auth-provider btn-auth-facebook" id="btnLoginFacebook" style="width: 100%;${this.enableFacebookLogin ? '' : ' display: none;'}" ${this.enableFacebookLogin ? '' : 'disabled aria-hidden="true"'}>
                ${fbBtnText}
              </button>

              <div class="auth-divider">${this.escapeHtml(dividerOrText)}</div>

              <div class="customer-auth-card">
                <div class="segmented-tabs customer-auth-tabs" id="customerAuthModeTabs" role="tablist">
                  <button type="button" class="tab-item ${activeAuthMode === 'login' ? 'active' : ''}" data-auth-mode="login" role="tab" aria-selected="${activeAuthMode === 'login' ? 'true' : 'false'}">
                    ${this.escapeHtml(tabLoginText)}
                  </button>
                  <button type="button" class="tab-item ${activeAuthMode === 'register' ? 'active' : ''}" data-auth-mode="register" role="tab" aria-selected="${activeAuthMode === 'register' ? 'true' : 'false'}">
                    ${this.escapeHtml(tabRegisterText)}
                  </button>
                </div>

                <form id="customerAuthForm" class="customer-auth-form" novalidate>
                  <div class="customer-auth-field" id="authNameFieldWrap" style="display: ${activeAuthMode === 'register' ? 'flex' : 'none'};">
                    <label class="field-label" for="authNameInput">${this.escapeHtml(nameLabelText)}</label>
                    <input type="text" id="authNameInput" class="text-input" autocomplete="name" placeholder="${this.escapeHtml(namePlaceholderText)}" />
                  </div>

                  <div class="customer-auth-field">
                    <label class="field-label" for="authIdentifierInput">${this.escapeHtml(identifierLabelText)}</label>
                    <input type="text" id="authIdentifierInput" class="text-input" autocomplete="username" placeholder="${this.escapeHtml(identifierPlaceholderText)}" required />
                  </div>

                  <div class="customer-auth-field">
                    <label class="field-label" for="authPasswordInput">${this.escapeHtml(passwordLabelText)}</label>
                    <input type="password" id="authPasswordInput" class="text-input" autocomplete="${activeAuthMode === 'register' ? 'new-password' : 'current-password'}" placeholder="${this.escapeHtml(passwordPlaceholderText)}" minlength="6" required />
                  </div>

                  <div id="customerAuthErrorBox" class="customer-auth-error" role="alert"></div>

                  <button type="submit" class="btn btn-primary" id="btnSubmitCustomerAuth" style="width: 100%; height: 44px; font-weight: 700;"
                          data-login-label="${this.escapeHtml(btnSubmitLoginText)}"
                          data-register-label="${this.escapeHtml(btnSubmitRegisterText)}">
                    ${this.escapeHtml(activeAuthMode === 'register' ? btnSubmitRegisterText : btnSubmitLoginText)}
                  </button>
                </form>

                <div class="customer-auth-otp-link-row" id="authOtpLinkRow" style="display: ${activeAuthMode === 'login' ? 'flex' : 'none'};">
                  <button type="button" class="btn-auth-otp-link" id="btnSendEmailOtp">
                    ${this.escapeHtml(btnEmailOtpText)}
                  </button>
                </div>

                <div class="customer-auth-otp-box" id="customerAuthOtpBox">
                  <label class="field-label" for="authOtpCodeInput">${this.escapeHtml(otpCodeLabelText)}</label>
                  <div style="display: flex; gap: 8px;">
                    <input type="text" id="authOtpCodeInput" class="text-input" inputmode="numeric" maxlength="8" placeholder="123456" style="flex: 1; text-align: center; font-weight: 700; letter-spacing: 2px;" />
                    <button type="button" class="btn btn-primary" id="btnVerifyEmailOtp" style="white-space: nowrap;">
                      ${this.escapeHtml(btnVerifyOtpText)}
                    </button>
                  </div>
                </div>
              </div>
            `}
          </div>
        </div>

        <!-- SECTION 2: CONTACTS & DELIVERY (Only for authenticated users, Collapsed by default) -->
        ${isAuthenticated ? `
        <div class="settings-section is-collapsed" id="profileSectionContacts">
          <div class="settings-section-header">
            <div class="settings-section-title">
              <span>${contactsTitle}</span>
            </div>
            <div class="settings-section-header-right">
              <span class="badge badge-success" id="profileContactsBadge">${currentMessenger === 'telegram' ? tgPill : currentMessenger === 'whatsapp' ? waPill : phonePill}</span>
              <button type="button" class="btn-card-toggle" title="${this.escapeHtml(toggleCardTitle)}" aria-label="${this.escapeHtml(toggleCardTitle)}">
                <svg class="toggle-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </button>
            </div>
          </div>
          <div class="settings-section-body">
            <label class="field-label" style="margin-bottom: 2px;">${messengerLabelText}</label>
            <div class="messenger-selector" id="profileMessengerSelector">
              <button type="button" class="messenger-pill ${currentMessenger === 'telegram' ? 'active' : ''}" data-messenger="telegram">${tgPill}</button>
              <button type="button" class="messenger-pill ${currentMessenger === 'whatsapp' ? 'active' : ''}" data-messenger="whatsapp">${waPill}</button>
              <button type="button" class="messenger-pill ${currentMessenger === 'phone' ? 'active' : ''}" data-messenger="phone">${phonePill}</button>
            </div>

            <label class="field-label" for="profilePhone" id="profilePhoneLabel" style="margin-top: 8px;">
              ${phoneMeta.label}
            </label>
            <input type="text" id="profilePhone" class="text-input" placeholder="${phoneMeta.placeholder}" value="${this.escapeHtml(phone)}" required />

            <!-- Custom Location / Address Name (e.g. Home, Office, Villa, Other) -->
            <div class="form-group" style="margin-top: 10px; margin-bottom: 8px;">
              <label class="field-label" for="profileAddressName">${addressNameLabelText}</label>
              <div class="messenger-selector address-preset-selector" id="profileAddressPresetSelector" style="margin-top: 0; margin-bottom: 2px;">
                <button type="button" class="messenger-pill address-preset-pill ${isProfileHomeActive ? 'active' : ''}" data-preset="home">${presetHomeText}</button>
                <button type="button" class="messenger-pill address-preset-pill ${isProfileOfficeActive ? 'active' : ''}" data-preset="office">${presetOfficeText}</button>
                <button type="button" class="messenger-pill address-preset-pill ${isProfileVillaActive ? 'active' : ''}" data-preset="villa">${presetVillaText}</button>
                <button type="button" class="messenger-pill address-preset-pill ${isProfileOtherActive ? 'active' : ''}" data-preset="other">${presetOtherText}</button>
              </div>
              <input type="text" id="profileAddressName" class="text-input" placeholder="${addressNamePlaceholderText}" value="${this.escapeHtml(localizedProfileAddrName)}" />
            </div>

            <div class="form-group" style="margin-bottom: 0;">
              <label class="field-label" for="profileAddress">${addressLocationLabelText}</label>
              <div class="input-action-wrapper">
                <input type="text" id="profileAddress" class="text-input" placeholder="${this.escapeHtml(addressPlaceholderText)}" value="${this.escapeHtml(address)}" />
                <button type="button" class="input-trailing-btn" id="btnGetProfileLocation" title="${this.escapeHtml(btnGetLocationText)}" aria-label="${this.escapeHtml(btnGetLocationText)}">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="7"></circle>
                    <circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none"></circle>
                    <line x1="12" y1="2" x2="12" y2="5"></line>
                    <line x1="12" y1="19" x2="12" y2="22"></line>
                    <line x1="2" y1="12" x2="5" y2="12"></line>
                    <line x1="19" y1="12" x2="22" y2="12"></line>
                  </svg>
                </button>
              </div>

              <!-- Mini-Map Interactive Delivery Radius for Profile -->
              <div class="delivery-mini-map-wrap" id="profileMiniMapWrap">
                <div id="profileMiniMap" class="delivery-mini-map"></div>
                <div class="delivery-map-status-bar" id="profileMapStatusBar">
                  <span class="delivery-map-status-badge" id="profileMapStatusBadge">
                    <span>📍</span> <span id="profileMapStatusText" data-i18n="cart.location_not_selected">${defaultZoneStatusText}</span>
                  </span>
                  <span class="delivery-map-status-hint">${mapHintText}</span>
                </div>
              </div>
              <div class="delivery-map-privacy-note" id="btnProfileGeodataPrivacyWrap" role="button" tabindex="0">
                <span>${geodataPrivacyHintText}</span>
                <button type="button" class="btn-help-badge" id="btnProfileGeodataPrivacy" aria-label="${this.escapeHtml(geodataBtnTitle)}" title="${this.escapeHtml(geodataBtnTitle)}">?</button>
              </div>
            </div>
            
            <button type="button" class="btn btn-primary" id="btnSaveProfileDetails" style="margin-top: 10px; width: 100%;">
              ${saveContactsText}
            </button>
          </div>
        </div>
        ` : ''}

        <!-- SECTION 3: INTERFACE LANGUAGE (Collapsed) -->
        <div class="settings-section is-collapsed" id="profileSectionLang">
          <div class="settings-section-header">
            <div class="settings-section-title">
              <span>${langTitle}</span>
            </div>
            <div class="settings-section-header-right">
              <span class="badge badge-primary">${activeLangBadge}</span>
              <button type="button" class="btn-card-toggle" title="${this.escapeHtml(toggleCardTitle)}" aria-label="${this.escapeHtml(toggleCardTitle)}">
                <svg class="toggle-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </button>
            </div>
          </div>
          <div class="settings-section-body">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
              <button type="button" class="filter-pill profile-lang-pill ${currentLang === 'ru' ? 'active' : ''}" data-lang="ru">
                🇷🇺 Русский
              </button>
              <button type="button" class="filter-pill profile-lang-pill ${currentLang === 'en' ? 'active' : ''}" data-lang="en">
                🇬🇧 English
              </button>
              <button type="button" class="filter-pill profile-lang-pill ${currentLang === 'fr' ? 'active' : ''}" data-lang="fr">
                🇫🇷 Français
              </button>
              <button type="button" class="filter-pill profile-lang-pill ${currentLang === 'ua' ? 'active' : ''}" data-lang="ua">
                🇺🇦 Українська
              </button>
              <button type="button" class="filter-pill profile-lang-pill ${currentLang === 'km' ? 'active' : ''}" data-lang="km">
                🇰🇭 ភាសាខ្មែរ
              </button>
            </div>
          </div>
        </div>

        <!-- SECTION 4: APP & PWA (Collapsed) -->
        <div class="settings-section is-collapsed" id="profileSectionApp">
          <div class="settings-section-header">
            <div class="settings-section-title">
              <span>${appTitle}</span>
            </div>
            <div class="settings-section-header-right">
              <span class="badge badge-success">PWA</span>
              <button type="button" class="btn-card-toggle" title="${this.escapeHtml(toggleCardTitle)}" aria-label="${this.escapeHtml(toggleCardTitle)}">
                <svg class="toggle-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </button>
            </div>
          </div>
          <div class="settings-section-body">
            <!-- Showcase Layout Selector -->
            <div class="form-group" style="margin-bottom: 12px;">
              <label class="field-label">${layoutTitle}</label>
              <div class="messenger-selector" id="profileLayoutSelector">
                <button type="button" class="messenger-pill ${this.shopLayout === 'grid-3' ? 'active' : ''}" data-layout="grid-3">
                  ${layout3ColsText}
                </button>
                <button type="button" class="messenger-pill ${this.shopLayout === 'grid-2' ? 'active' : ''}" data-layout="grid-2">
                  ${layout2ColsText}
                </button>
                <button type="button" class="messenger-pill ${this.shopLayout === 'grid-1' ? 'active' : ''}" data-layout="grid-1">
                  ${layout1ColText}
                </button>
              </div>
            </div>

            <p class="form-field-hint" style="margin: 0 0 10px 0;">
              ${appOfflineHint}
            </p>
            <button type="button" class="btn btn-primary" id="btnInstallAppUser" style="width: 100%;">
              ${installAppText}
            </button>
          </div>
        </div>

        <!-- SECTION 5: SERVICE RULES (Collapsed) -->
        <div class="settings-section is-collapsed" id="profileSectionAbout">
          <div class="settings-section-header">
            <div class="settings-section-title">
              <span>${aboutTitle}</span>
            </div>
            <div class="settings-section-header-right">
              <button type="button" class="btn-card-toggle" title="${this.escapeHtml(toggleCardTitle)}" aria-label="${this.escapeHtml(toggleCardTitle)}">
                <svg class="toggle-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </button>
            </div>
          </div>
          <div class="settings-section-body">
            <div style="font-size: 13px; color: var(--text-secondary); line-height: 1.5; display: flex; flex-direction: column; gap: 6px;">
              <div>${rulesSchedule}</div>
              <div>${rulesPricing}</div>
              <div>${this.escapeHtml(supportWhatsappLabel)} <a href="${this.escapeHtml(support.whatsappUrl)}" target="_blank" rel="noopener noreferrer" class="profile-support-link">${this.escapeHtml(support.whatsappPhone)}</a></div>
              <div>${this.escapeHtml(supportEmailLabel)} <a href="${this.escapeHtml(support.emailUrl)}" class="profile-support-link">${this.escapeHtml(support.email)}</a></div>
            </div>
            <button type="button" class="btn btn-secondary" id="btnShowOnboardingFromProfile" style="width: 100%; margin-top: 4px;">
              ${howItWorksText}
            </button>
          </div>
        </div>

      </div>
    `;

    // Accordion expand/collapse click handlers
    this.authModalBody.querySelectorAll('.settings-section-header').forEach((header) => {
      header.addEventListener('click', () => {
        const section = header.closest('.settings-section');
        if (section) {
          section.classList.toggle('is-collapsed');
          if (section.id === 'profileSectionContacts' && !section.classList.contains('is-collapsed')) {
            setTimeout(() => {
              if (this.profileMap) {
                this.profileMap.invalidateSize({ pan: false });
                const marketCoords = window.MARKET_COORDS || { lat: 10.6120, lng: 104.1780 };
                const pos = this.profileCustomerMarker ? this.profileCustomerMarker.getLatLng() : null;
                if (pos) {
                  this.safelyPositionMiniMap(this.profileMap, marketCoords, pos.lat, pos.lng, Boolean(this.profileRoutePolyline));
                }
              } else {
                this.initProfileMiniMap();
              }
            }, 340);
          }
        }
      });
    });

    // Language pills selection handler
    this.authModalBody.querySelectorAll('.profile-lang-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        const lang = btn.dataset.lang;
        if (window.i18n && typeof window.i18n.setLanguage === 'function') {
          window.i18n.setLanguage(lang);
        }
      });
    });

    // Messenger selector pill click handler
    const selector = document.getElementById('profileMessengerSelector');
    selector?.querySelectorAll('.messenger-pill').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        selector.querySelectorAll('.messenger-pill').forEach((b) => b.classList.remove('active'));
        e.currentTarget.classList.add('active');
        currentMessenger = e.currentTarget.dataset.messenger;
        const phoneLabel = document.getElementById('profilePhoneLabel');
        const phoneInput = document.getElementById('profilePhone');
        if (phoneLabel && phoneInput) {
          const updatedMeta = getPhoneLabelAndPlaceholder(currentMessenger);
          phoneLabel.textContent = updatedMeta.label;
          phoneInput.placeholder = updatedMeta.placeholder;
        }
        const badge = document.getElementById('profileContactsBadge');
        if (badge) {
          badge.textContent = currentMessenger === 'telegram' ? tgPill : currentMessenger === 'whatsapp' ? waPill : phonePill;
        }
      });
    });

    // Profile address preset pills handler
    const profileAddrNameInput = document.getElementById('profileAddressName');
    const profilePresetPills = document.querySelectorAll('#profileAddressPresetSelector .address-preset-pill, #profileAddressPresetSelector .messenger-pill');

    const syncProfilePresetPills = (val) => {
      const isFocused = profileAddrNameInput && document.activeElement === profileAddrNameInput;
      let targetKey = null;
      if (val) {
        targetKey = this.resolveAddressPresetKey(val);
      } else if (isFocused) {
        targetKey = 'other';
      } else {
        targetKey = 'home';
      }
      profilePresetPills.forEach((pill) => {
        const presetKey = pill.dataset.preset;
        pill.classList.toggle('active', presetKey === targetKey);
      });
    };

    if (profileAddrNameInput) {
      profileAddrNameInput.addEventListener('input', () => {
        syncProfilePresetPills(profileAddrNameInput.value);
      });
      profileAddrNameInput.addEventListener('focus', () => {
        if (!profileAddrNameInput.value.trim()) {
          syncProfilePresetPills('other');
        }
      });
      profileAddrNameInput.addEventListener('blur', () => {
        if (!profileAddrNameInput.value.trim()) {
          profileAddrNameInput.value = window.i18n ? window.i18n.t('cart.preset_home') : 'Дом';
          syncProfilePresetPills('home');
        }
      });
    }

    profilePresetPills.forEach((pill) => {
      pill.addEventListener('click', (e) => {
        e.preventDefault();
        const presetKey = pill.dataset.preset;
        if (!profileAddrNameInput) return;

        this.isCartAddressCustomized = true;

        if (presetKey === 'other') {
          const isStandard = ['home', 'office', 'villa'].some((k) => {
            const tr = (window.i18n ? window.i18n.t(`cart.preset_${k}`) : '').trim().toLowerCase();
            return tr && profileAddrNameInput.value.trim().toLowerCase() === tr;
          });
          if (isStandard) {
            profileAddrNameInput.value = '';
          }
          profileAddrNameInput.focus();
          syncProfilePresetPills('other');
        } else {
          const text = (window.i18n ? window.i18n.t(`cart.preset_${presetKey}`) : pill.textContent).trim();
          profileAddrNameInput.value = text;
          syncProfilePresetPills(presetKey);
        }
      });
    });

    // Save Contacts click handler
    document.getElementById('btnSaveProfileDetails')?.addEventListener('click', async () => {
      let pAddressName = document.getElementById('profileAddressName')?.value.trim() || '';
      const pPhone = document.getElementById('profilePhone')?.value.trim() || '';
      const pAddress = document.getElementById('profileAddress')?.value.trim() || '';
      if (!pPhone) {
        this.showToast(window.i18n ? window.i18n.t('toasts.contacts_required') : '⚠️ Укажите контакт (Telegram / WhatsApp / телефон) для связи');
        document.getElementById('profilePhone')?.focus();
        return;
      }
      if (!pAddressName && pAddress) {
        pAddressName = window.i18n ? window.i18n.t('cart.preset_home') : 'Дом';
      }
      if (pAddress) {
        const pinCoords = this.profileCustomerMarker ? this.profileCustomerMarker.getLatLng() : null;
        this.saveRecentDeliveryAddress(pAddress, pinCoords ? { lat: pinCoords.lat, lng: pinCoords.lng } : null, pAddressName);

        // If the cart address has not been customized by the user for the current order, update it to the new default:
        if (!this.isCartAddressCustomized) {
          const cartAddrNameInput = document.getElementById('deliveryAddressName');
          if (cartAddrNameInput) {
            cartAddrNameInput.value = pAddressName;
            this.syncCartAddressPresetPills(pAddressName);
          }
          const cartAddrInput = document.getElementById('deliveryAddress');
          if (cartAddrInput) {
            cartAddrInput.value = pAddress;
          }
          if (this.checkoutMap && pinCoords) {
            this.applyLocationToCheckout(pinCoords.lat, pinCoords.lng, true);
          }
        }
      }

      if (this.sb && this.currentUser) {
        const targetUserId = this.currentUser.id;
        const startEpoch = this._authEpoch;
        try {
          await this.sb.from('profiles').update({
            phone: pPhone,
            address: pAddress,
            messenger: currentMessenger,
            updated_at: new Date().toISOString()
          }).eq('id', targetUserId);
          if (this._authEpoch === startEpoch && this.currentUser?.id === targetUserId) {
            if (!this.userProfile || this.userProfile.id !== targetUserId) {
              this.userProfile = { id: targetUserId };
            }
            this.userProfile.phone = pPhone;
            this.userProfile.address = pAddress;
            this.userProfile.address_name = pAddressName;
            this.userProfile.messenger = currentMessenger;
            localStorage.setItem('freshmarket_user_profile', JSON.stringify(this.sanitizeCachedProfile(this.userProfile)));
          }
        } catch (err) {
          console.warn(this.logPrefix, 'Error saving profile to Supabase:', err);
        }
      }

      this.showToast(window.i18n ? window.i18n.t('toasts.contacts_saved') : '✅ Контакты сохранены');
    });

    // Layout selector pill click handler
    const layoutSelector = document.getElementById('profileLayoutSelector');
    layoutSelector?.querySelectorAll('.messenger-pill').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        layoutSelector.querySelectorAll('.messenger-pill').forEach((b) => b.classList.remove('active'));
        e.currentTarget.classList.add('active');
        this.shopLayout = e.currentTarget.dataset.layout;
        localStorage.setItem('freshmarket_shop_layout', this.shopLayout);
        this.applyShopLayout();
        if (this.sb && this.currentUser) {
          this.updateProfileField({ shop_layout: this.shopLayout });
        }
        this.showToast(window.i18n ? window.i18n.t('toasts.settings_saved') : '✅ Настройки сохранены', 'info', 2000);
      });
    });

    // Install App click handler
    document.getElementById('btnInstallAppUser')?.addEventListener('click', () => {
      this.triggerInstallPrompt();
    });

    // Onboarding / How It Works click handler
    document.getElementById('btnShowOnboardingFromProfile')?.addEventListener('click', () => {
      this.openOnboarding();
    });

    // Logout click handler
    document.getElementById('btnLogout')?.addEventListener('click', () => {
      this.handleCustomerLogout();
    });

    // OAuth Login click handlers
    document.getElementById('btnLoginGoogle')?.addEventListener('click', async () => {
      if (this.sb) {
        try {
          localStorage.setItem('freshmarket_last_oauth_provider', 'google');
        } catch (_) {}
        const redirectTo = window.location.origin + window.location.pathname;
        const { error } = await this.sb.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo,
            queryParams: {
              prompt: 'select_account'
            }
          }
        });
        if (error) {
          console.error(this.logPrefix, 'Google OAuth start error:', error);
          this.showToast(
            this.t('toasts.auth_failed', '⚠️ Ошибка авторизации: {error}', {
              error: error.message || 'Google OAuth error'
            })
          );
        }
      } else {
        this.showToast(window.i18n ? window.i18n.t('toasts.network_lost') : 'Supabase не подключен');
      }
    });

    document.getElementById('btnLoginFacebook')?.addEventListener('click', async () => {
      if (!this.enableFacebookLogin) return;
      if (this.sb) {
        try {
          localStorage.setItem('freshmarket_last_oauth_provider', 'facebook');
        } catch (_) {}
        const redirectTo = window.location.origin + window.location.pathname;
        const { error } = await this.sb.auth.signInWithOAuth({
          provider: 'facebook',
          options: {
            redirectTo,
            scopes: 'public_profile,email'
          }
        });
        if (error) {
          console.error(this.logPrefix, 'Facebook OAuth start error:', error);
          this.showToast(
            this.t('toasts.auth_failed', '⚠️ Ошибка авторизации: {error}', {
              error: error.message || 'Facebook OAuth error'
            })
          );
        }
      } else {
        this.showToast(window.i18n ? window.i18n.t('toasts.network_lost') : 'Supabase не подключен');
      }
    });

    // Universal Email / Phone + Password Auth handlers
    const authModeTabs = document.getElementById('customerAuthModeTabs');
    const authForm = document.getElementById('customerAuthForm');
    const authErrorBox = document.getElementById('customerAuthErrorBox');
    const authNameWrap = document.getElementById('authNameFieldWrap');
    const authSubmitBtn = document.getElementById('btnSubmitCustomerAuth');
    const authOtpLinkRow = document.getElementById('authOtpLinkRow');
    const authOtpBox = document.getElementById('customerAuthOtpBox');

    const setAuthError = (msg) => {
      if (!authErrorBox) return;
      if (msg) {
        authErrorBox.textContent = msg;
        authErrorBox.classList.add('active');
      } else {
        authErrorBox.textContent = '';
        authErrorBox.classList.remove('active');
      }
    };

    authModeTabs?.addEventListener('click', (e) => {
      const tabBtn = e.target.closest('[data-auth-mode]');
      if (!tabBtn) return;
      const mode = tabBtn.dataset.authMode === 'register' ? 'register' : 'login';
      this.customerAuthMode = mode;
      setAuthError('');
      authOtpBox?.classList.remove('active');

      authModeTabs.querySelectorAll('[data-auth-mode]').forEach((b) => {
        const isAct = b.dataset.authMode === mode;
        b.classList.toggle('active', isAct);
        b.setAttribute('aria-selected', isAct ? 'true' : 'false');
      });

      if (authNameWrap) {
        authNameWrap.style.display = mode === 'register' ? 'flex' : 'none';
      }
      if (authOtpLinkRow) {
        authOtpLinkRow.style.display = mode === 'login' ? 'flex' : 'none';
      }
      if (authSubmitBtn) {
        authSubmitBtn.textContent = mode === 'register'
          ? (authSubmitBtn.dataset.registerLabel || btnSubmitRegisterText)
          : (authSubmitBtn.dataset.loginLabel || btnSubmitLoginText);
      }
      const pwdInput = document.getElementById('authPasswordInput');
      if (pwdInput) {
        pwdInput.setAttribute('autocomplete', mode === 'register' ? 'new-password' : 'current-password');
      }
    });

    authForm?.addEventListener('submit', async (e) => {
      e.preventDefault();
      setAuthError('');

      if (!this.sb) {
        setAuthError(window.i18n ? window.i18n.t('toasts.network_lost') : 'Supabase не подключен');
        return;
      }

      const mode = this.customerAuthMode === 'register' ? 'register' : 'login';
      const rawIdentifier = document.getElementById('authIdentifierInput')?.value || '';
      const rawPassword = document.getElementById('authPasswordInput')?.value || '';
      const rawName = (document.getElementById('authNameInput')?.value || '').trim();

      if (!rawIdentifier.trim() || !rawPassword) {
        setAuthError(t('auth.error_empty_fields', 'Введите Email/телефон и пароль'));
        return;
      }

      const parsed = this.parseCustomerAuthIdentifier(rawIdentifier);
      if (!parsed.isValid) {
        setAuthError(t('auth.error_invalid_phone', 'Введите корректный Email или номер телефона'));
        return;
      }

      if (rawPassword.length < 6) {
        setAuthError(t('auth.error_short_password', 'Пароль должен содержать минимум 6 символов'));
        return;
      }

      if (authSubmitBtn) {
        authSubmitBtn.disabled = true;
      }

      try {
        try {
          localStorage.setItem('freshmarket_last_oauth_provider', parsed.type);
        } catch (_) {}

        let authData = null;
        let authErr = null;

        if (mode === 'register') {
          const metaPayload = {
            auth_type: parsed.type
          };
          if (rawName) {
            metaPayload.full_name = rawName;
            metaPayload.name = rawName;
          }
          if (parsed.normalizedPhone) {
            metaPayload.phone = parsed.normalizedPhone;
          }

          const signUpRes = await this.sb.auth.signUp({
            email: parsed.authEmail,
            password: rawPassword,
            options: {
              data: metaPayload
            }
          });
          authData = signUpRes.data;
          authErr = signUpRes.error;

          // If user already exists, seamlessly attempt sign-in with the provided password
          if (authErr && /already registered|already exists/i.test(authErr.message || '')) {
            const fallbackIn = await this.sb.auth.signInWithPassword({
              email: parsed.authEmail,
              password: rawPassword
            });
            authData = fallbackIn.data;
            authErr = fallbackIn.error;
          }
        } else {
          const signInRes = await this.sb.auth.signInWithPassword({
            email: parsed.authEmail,
            password: rawPassword
          });
          authData = signInRes.data;
          authErr = signInRes.error;
        }

        if (authErr) {
          throw authErr;
        }

        if (parsed.normalizedPhone) {
          this._pendingAuthPhone = parsed.normalizedPhone;
        }

        if (authData?.session?.user) {
          await this.applyAuthenticatedSession(authData.session.user);
          this.renderProfileView();
          const welcomeBase = this.t('toasts.auth_success', '👋 Добро пожаловать!');
          this.showToast(welcomeBase);
        } else if (authData?.user && parsed.type === 'email') {
          const sentMsg = this.t('auth.otp_sent_toast', 'Код отправлен на {email}', { email: parsed.displayIdentity });
          this.showToast(sentMsg, 'info', 4500);
          authOtpBox?.classList.add('active');
        } else if (authData?.user && parsed.type === 'phone') {
          setAuthError(
            this.t(
              'auth.error_phone_confirm_disabled',
              'Вход по номеру телефона временно недоступен: используйте Google или Email.'
            )
          );
        }
      } catch (err) {
        console.warn(this.logPrefix, 'Customer credential auth error:', err);
        setAuthError(err?.message || this.t('auth.error_generic', 'Ошибка авторизации'));
      } finally {
        if (authSubmitBtn) {
          authSubmitBtn.disabled = false;
        }
      }
    });

    // Email OTP fallback (for real email addresses)
    document.getElementById('btnSendEmailOtp')?.addEventListener('click', async () => {
      setAuthError('');
      if (!this.sb) return;
      const rawIdentifier = document.getElementById('authIdentifierInput')?.value || '';
      const parsed = this.parseCustomerAuthIdentifier(rawIdentifier);
      if (!parsed.isValid || parsed.type !== 'email') {
        setAuthError(t('auth.error_invalid_phone', 'Введите корректный Email для получения кода'));
        document.getElementById('authIdentifierInput')?.focus();
        return;
      }

      try {
        const { error } = await this.sb.auth.signInWithOtp({
          email: parsed.authEmail,
          options: {
            shouldCreateUser: true
          }
        });
        if (error) throw error;
        authOtpBox?.classList.add('active');
        const sentMsg = this.t('auth.otp_sent_toast', 'Код отправлен на {email}', { email: parsed.displayIdentity });
        this.showToast(sentMsg, 'info', 4000);
        document.getElementById('authOtpCodeInput')?.focus();
      } catch (err) {
        setAuthError(err?.message || this.t('auth.error_otp_send', 'Не удалось отправить код на Email'));
      }
    });

    document.getElementById('btnVerifyEmailOtp')?.addEventListener('click', async () => {
      setAuthError('');
      if (!this.sb) return;
      const rawIdentifier = document.getElementById('authIdentifierInput')?.value || '';
      const parsed = this.parseCustomerAuthIdentifier(rawIdentifier);
      const token = (document.getElementById('authOtpCodeInput')?.value || '').trim();
      if (!parsed.isValid || parsed.type !== 'email' || !token) {
        setAuthError(t('auth.error_otp_empty', 'Введите Email и код из письма'));
        return;
      }

      try {
        try {
          localStorage.setItem('freshmarket_last_oauth_provider', 'email');
        } catch (_) {}
        const { data, error } = await this.sb.auth.verifyOtp({
          email: parsed.authEmail,
          token,
          type: 'email'
        });
        if (error) throw error;
        if (data?.session?.user) {
          await this.applyAuthenticatedSession(data.session.user);
          this.renderProfileView();
          this.showToast(this.t('toasts.auth_success', '👋 Добро пожаловать!'));
        }
      } catch (err) {
        setAuthError(err?.message || this.t('auth.error_otp_invalid', 'Неверный или истекший код'));
      }
    });

    if (isAuthenticated) {
      this.initProfileMiniMap();
      this.setupProfileLocationHandlers();
    }
  }

  resetClientAccountState({ removeAuth = false, explicitLogout = false, preservePendingSyncFor = null, skipViewRefresh = false } = {}) {
    // 0. Tear down active Realtime subscriptions & invalidate in-flight async syncs
    this._authEpoch += 1;
    this.teardownRealtimeProfileSync();
    this.teardownRealtimeOrdersSync();

    // 1. Unified clear via FreshMarketSessionStorage
    const ownerForCleanup = preservePendingSyncFor || this.currentUser?.id || window.FreshMarketSessionStorage?.getSessionOwner() || null;
    if (window.FreshMarketSessionStorage && typeof window.FreshMarketSessionStorage.clearCustomerData === 'function') {
      window.FreshMarketSessionStorage.clearCustomerData({
        removeAuth,
        explicitLogout,
        userId: ownerForCleanup
      });
    } else {
      const fallbackKeys = [
        'freshmarket_user_profile',
        'freshmarket_cart_synced_user',
        'freshmarket_session_owner',
        'freshmarket_customer_phone',
        'freshmarket_customer_messenger',
        'freshmarket_customer_address',
        'freshmarket_customer_address_name',
        'freshmarket_default_address',
        'freshmarket_recent_addresses',
        'freshmarket_my_orders',
        'freshmarket_cart',
        'freshmarket_cart_updated_at',
        'freshmarket_replacement_policy',
        'freshmarket_last_order_timestamp',
        'freshmarket_last_oauth_provider',
        'freshmarket_pending_sync_orders'
      ];
      if (removeAuth) fallbackKeys.push('freshmarket_customer_auth');
      fallbackKeys.forEach((k) => {
        try { localStorage.removeItem(k); } catch (_) {}
      });
    }

    // 2. Reset in-memory application state
    this.currentUser = null;
    this.userProfile = null;
    this.cart = {};
    this.cachedUserOrders = [];
    this._pendingAuthPhone = '';
    this.deliveryDistanceKm = 0;
    this.deliveryFee = 0;
    this.currentDeliveryZone = null;
    this.currentDeliveryFee = null;
    this.isCartAddressCustomized = false;
    this._lastCheckoutCoordsKey = null;
    this._lastProfileCoordsKey = null;

    // 3. Reset Profile Map & Leaflet Markers
    if (this.profileMap) {
      try { this.profileMap.remove(); } catch (_) {}
      this.profileMap = null;
      this.profileCustomerMarker = null;
      this.profileRoutePolyline = null;
    }
    if (this.checkoutCustomerMarker && this.checkoutMap) {
      try {
        this.checkoutMap.removeLayer(this.checkoutCustomerMarker);
      } catch (_) {}
      this.checkoutCustomerMarker = null;
    }
    if (this.checkoutRoutePolyline && this.checkoutMap) {
      try {
        this.checkoutMap.removeLayer(this.checkoutRoutePolyline);
      } catch (_) {}
      this.checkoutRoutePolyline = null;
    }
    if (this.checkoutMap) {
      const marketCoords = window.MARKET_COORDS || { lat: 10.6120, lng: 104.1780 };
      try {
        this.checkoutMap.setView([marketCoords.lat, marketCoords.lng], 13);
      } catch (_) {}
    }

    // 4. Reset inputs in Cart and Profile DOM
    const inputIdsToClear = [
      'deliveryAddress',
      'deliveryAddressName',
      'customerComment',
      'profilePhone',
      'profileAddress',
      'profileAddressName'
    ];
    inputIdsToClear.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });

    // 5. Reset UI components
    this.syncCartAddressPresetPills('');
    this.currentDeliveryZone = null;
    this.currentDeliveryFee = null;
    this.currentDeliveryDistance = null;
    this.resetDeliveryMapStatus('deliveryMapStatusText', 'deliveryMapStatusBadge');
    const recentContainer = document.getElementById('recentLocationsContainer');
    if (recentContainer) recentContainer.style.display = 'none';
    const recentList = document.getElementById('recentLocationsList');
    if (recentList) recentList.innerHTML = '';

    this.updateCartUi();
    this.renderProducts();
    this.updateHeaderUi();

    if (skipViewRefresh) return;

    if (this.currentView === 'orders') {
      this.switchView('catalog');
    } else if (this.currentView === 'cart') {
      this.renderCartModalList();
    } else {
      this.renderProfileView();
    }
  }

  async handleCustomerLogout() {
    const logoutUserId = this.currentUser?.id || window.FreshMarketSessionStorage?.getSessionOwner() || null;
    this._isExplicitLogout = true;
    try {
      this.teardownRealtimeProfileSync();
      this.teardownRealtimeOrdersSync();

      if (this.sb) {
        try {
          await this.sb.auth.signOut();
        } catch (err) {
          console.warn(this.logPrefix, 'SignOut error:', err);
        }
      }

      this.resetClientAccountState({
        removeAuth: true,
        explicitLogout: true,
        preservePendingSyncFor: logoutUserId
      });

      this.showToast(window.i18n ? window.i18n.t('toasts.logged_out') : 'Вы вышли из профиля');
    } finally {
      this._isExplicitLogout = false;
    }
  }

  initProfileMiniMap() {
    const mapContainer = document.getElementById('profileMiniMap');
    if (!mapContainer || typeof L === 'undefined') return;

    if (this._profileMapInitTimer) {
      clearTimeout(this._profileMapInitTimer);
      this._profileMapInitTimer = null;
    }

    if (this.profileMap) {
      try {
        this.profileMap.remove();
      } catch (_) {}
      this.profileMap = null;
      this.profileCustomerMarker = null;
      this.profileRoutePolyline = null;
      this._lastProfileCoordsKey = null;
    }

    const marketCoords = window.MARKET_COORDS || { lat: 10.6120, lng: 104.1780 };

    this._profileMapInitTimer = setTimeout(() => {
      this._profileMapInitTimer = null;
      const container = document.getElementById('profileMiniMap');
      if (!container || container.offsetWidth < 64 || container.offsetHeight < 64) {
        return;
      }

      if (this.profileMap) {
        try {
          this.profileMap.remove();
        } catch (_) {}
        this.profileMap = null;
        this.profileCustomerMarker = null;
        this.profileRoutePolyline = null;
        this._lastProfileCoordsKey = null;
      }

      this.profileMap = L.map('profileMiniMap', {
        center: [marketCoords.lat, marketCoords.lng],
        zoom: 14,
        zoomControl: false,
        attributionControl: false
      });

      L.tileLayer('https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png', {
        subdomains: 'abc',
        maxZoom: 19
      }).addTo(this.profileMap);

      const hubIcon = L.divIcon({
        className: 'checkout-hub-pin',
        html: '<div style="background: var(--accent-emerald, #10b981); width: 26px; height: 26px; border-radius: 50%; border: 2.5px solid #ffffff; box-shadow: 0 2px 8px rgba(16, 185, 129, 0.45); display: flex; align-items: center; justify-content: center; font-size: 13px;">🛒</div>',
        iconSize: [26, 26],
        iconAnchor: [13, 13]
      });
      L.marker([marketCoords.lat, marketCoords.lng], { icon: hubIcon }).addTo(this.profileMap);

      L.circle([marketCoords.lat, marketCoords.lng], {
        radius: 6000,
        color: '#10b981',
        fillColor: '#10b981',
        fillOpacity: 0.04,
        weight: 1,
        dashArray: '3, 6'
      }).addTo(this.profileMap);

      L.circle([marketCoords.lat, marketCoords.lng], {
        radius: 3000,
        color: '#10b981',
        fillColor: '#10b981',
        fillOpacity: 0.08,
        weight: 1.2
      }).addTo(this.profileMap);

      L.circle([marketCoords.lat, marketCoords.lng], {
        radius: 1000,
        color: '#059669',
        fillColor: '#10b981',
        fillOpacity: 0.16,
        weight: 1.5
      }).addTo(this.profileMap);

      const pinIcon = L.divIcon({
        className: 'checkout-customer-pin',
        html: '<span>📍</span>',
        iconSize: [28, 28],
        iconAnchor: [14, 26]
      });

      this.profileCustomerMarker = L.marker([marketCoords.lat, marketCoords.lng], {
        icon: pinIcon,
        draggable: true
      }).addTo(this.profileMap);

      this.profileCustomerMarker.on('dragend', async (e) => {
        const pos = e.target.getLatLng();
        await this.applyLocationToProfile(pos.lat, pos.lng, false);
      });

      this.profileMap.on('click', async (e) => {
        const pos = e.latlng;
        this.profileCustomerMarker.setLatLng(pos);
        await this.applyLocationToProfile(pos.lat, pos.lng, false);
      });

      this.profileMap.invalidateSize({ pan: false });
      const addressInput = document.getElementById('profileAddress');
      const coords = typeof extractCoordsFromText === 'function' ? extractCoordsFromText(addressInput?.value) : null;
      if (coords && Number.isFinite(coords.lat) && Number.isFinite(coords.lng)) {
        const coordsKey = `${coords.lat.toFixed(5)},${coords.lng.toFixed(5)}`;
        if (this._lastProfileCoordsKey !== coordsKey || !this.profileRoutePolyline) {
          this._lastProfileCoordsKey = coordsKey;
          this.applyLocationToProfile(coords.lat, coords.lng, true);
        } else {
          if (this.profileCustomerMarker) {
            this.profileCustomerMarker.setLatLng([coords.lat, coords.lng]);
          }
          this.safelyPositionMiniMap(this.profileMap, marketCoords, coords.lat, coords.lng, Boolean(this.profileRoutePolyline));
        }
      } else {
        if (!this._lastProfileCoordsKey) {
          this._lastProfileCoordsKey = 'default';
          this.safelyPositionMiniMap(this.profileMap, marketCoords, marketCoords.lat, marketCoords.lng, false);
        }
      }
    }, 340);
  }

  updateProfileDeliveryMapBadge(zoneInfo, roadKm, durationMin) {
    const badgeText = document.getElementById('profileMapStatusText');
    const badgeContainer = document.getElementById('profileMapStatusBadge');
    if (!badgeText) return;

    const byRoadText = this.t('cart.by_road', 'по дороге');
    const minText = this.t('cart.min', 'мин');
    const kmUnit = this.t('common.unit_km', 'км');
    const zoneName = zoneInfo.zoneKey ? this.t(`cart.${zoneInfo.zoneKey}`, zoneInfo.name) : zoneInfo.name;

    let infoStr = '';
    if (roadKm !== undefined) {
      infoStr = ` • ${roadKm} ${kmUnit} ${byRoadText}`;
      if (durationMin !== undefined) {
        infoStr += ` (~${durationMin} ${minText})`;
      }
    }

    if (badgeContainer) {
      badgeContainer.classList.remove('is-clarify', 'is-blocked');
      if (zoneInfo.isBlocked) {
        badgeContainer.classList.add('is-blocked');
      } else if (zoneInfo.isOutsideCity) {
        badgeContainer.classList.add('is-clarify');
      }
    }

    badgeText.removeAttribute('data-i18n');
    if (zoneInfo.isBlocked || zoneInfo.isOutsideCity) {
      badgeText.textContent = `${zoneName}${infoStr}`;
    } else {
      const feeStr = `$${Number(zoneInfo.fee || 1).toFixed(2)}`;
      badgeText.textContent = `${zoneName} (${feeStr})${infoStr}`;
    }
  }

  async applyLocationToProfile(lat, lng, panMap = true) {
    const numLat = Number(lat);
    const numLng = Number(lng);
    if (!Number.isFinite(numLat) || !Number.isFinite(numLng)) return;

    const marketCoords = window.MARKET_COORDS || { lat: 10.6120, lng: 104.1780 };
    this._lastProfileCoordsKey = `${numLat.toFixed(5)},${numLng.toFixed(5)}`;

    if (this.profileCustomerMarker) {
      this.profileCustomerMarker.setLatLng([numLat, numLng]);
    }

    const routePromise = (typeof window.calculateRoadDistanceAndRoute === 'function')
      ? window.calculateRoadDistanceAndRoute(marketCoords.lat, marketCoords.lng, numLat, numLng)
      : Promise.resolve({
          roadDistanceKm: calculateServerCompatibleDistanceKm(numLat, numLng),
          durationMin: 5,
          coordinates: [[marketCoords.lat, marketCoords.lng], [numLat, numLng]]
        });

    const [zoneInfo, routeInfo] = await Promise.all([
      this.fetchDeliveryQuote(numLat, numLng),
      routePromise
    ]);

    if (this.profileMap && routeInfo.coordinates && routeInfo.coordinates.length > 0) {
      if (this.profileRoutePolyline) {
        this.profileMap.removeLayer(this.profileRoutePolyline);
        this.profileRoutePolyline = null;
      }
      this.profileRoutePolyline = L.polyline(routeInfo.coordinates, {
        color: '#10b981',
        weight: 4,
        opacity: 0.85,
        lineJoin: 'round',
        lineCap: 'round'
      }).addTo(this.profileMap);

      if (panMap) {
        this.safelyPositionMiniMap(this.profileMap, marketCoords, numLat, numLng, true);
      }
    } else if (panMap && this.profileMap) {
      this.safelyPositionMiniMap(this.profileMap, marketCoords, numLat, numLng, false);
    }

    this.updateProfileDeliveryMapBadge(zoneInfo, zoneInfo.distanceKm, routeInfo.durationMin);

    const mapUrl = `https://maps.google.com/?q=${Number(lat).toFixed(5)},${Number(lng).toFixed(5)}`;
    const addressInput = document.getElementById('profileAddress');
    if (!addressInput) return;

    let placeName = '';
    if (typeof window.reverseGeocodeCoords === 'function') {
      placeName = await window.reverseGeocodeCoords(lat, lng);
    }

    if (placeName) {
      addressInput.value = `${placeName} (${mapUrl})`;
    } else {
      addressInput.value = mapUrl;
    }
  }

  setupProfileLocationHandlers() {
    const btnGetLocation = document.getElementById('btnGetProfileLocation');
    const addressInput = document.getElementById('profileAddress');
    if (!btnGetLocation || !addressInput) return;

    btnGetLocation.addEventListener('click', () => {
      if (!navigator.geolocation) {
        this.showToast(window.i18n ? window.i18n.t('toasts.location_error') : 'Геолокация не поддерживается вашим браузером');
        return;
      }

      btnGetLocation.disabled = true;
      btnGetLocation.style.opacity = '0.5';

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          btnGetLocation.disabled = false;
          btnGetLocation.style.opacity = '1';

          const lat = position.coords.latitude;
          const lng = position.coords.longitude;

          await this.applyLocationToProfile(lat, lng, true);

          this.showToast(window.i18n ? window.i18n.t('toasts.location_detected') : '📍 Местоположение определено');
        },
        (error) => {
          btnGetLocation.disabled = false;
          btnGetLocation.style.opacity = '1';
          console.warn('Geolocation error in profile:', error);
          this.showToast(window.i18n ? window.i18n.t('toasts.location_error') : 'Не удалось определить координаты. Укажите адрес вручную');
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
      );
    });

    addressInput.addEventListener('input', (e) => {
      const val = addressInput.value.trim();
      const coords = typeof extractCoordsFromText === 'function' ? extractCoordsFromText(val) : null;
      if (coords) {
        this.applyLocationToProfile(coords.lat, coords.lng, true);
      }
    });

    const btnGeodataPrivacy = document.getElementById('btnProfileGeodataPrivacy');
    if (btnGeodataPrivacy) {
      btnGeodataPrivacy.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.showGeodataPrivacyDialog();
      });
    }

    const btnProfileGeodataWrap = document.getElementById('btnProfileGeodataPrivacyWrap');
    if (btnProfileGeodataWrap) {
      btnProfileGeodataWrap.addEventListener('click', (e) => {
        e.preventDefault();
        this.showGeodataPrivacyDialog();
      });
      btnProfileGeodataWrap.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.showGeodataPrivacyDialog();
        }
      });
    }
  }

  updateHeaderUi() {
    const isAuth = this.isUserAuthenticated();

    // 1. Language Picker (Visible only for guests)
    if (this.headerLangPicker) {
      this.headerLangPicker.style.display = isAuth ? 'none' : 'inline-flex';
    }

    // 2. Header Cart Button (Visible only for authenticated users)
    if (this.headerCartBtn) {
      this.headerCartBtn.style.display = isAuth ? 'inline-flex' : 'none';
    }

    // 3. Header Avatar / Profile Button
    if (this.headerAvatarBtn) {
      if (isAuth) {
        const oauthIdentity = this.getActiveOAuthIdentity(this.currentUser);
        const avatarUrl = oauthIdentity.avatarUrl || this.userProfile?.avatar_url || '';
        const userName = oauthIdentity.fullName || this.userProfile?.full_name || oauthIdentity.email || '';
        const initial = userName ? userName.charAt(0).toUpperCase() : '👤';

        const safeAvatarUrl = avatarUrl ? this.sanitizeUrl(avatarUrl) : '';
        if (safeAvatarUrl) {
          this.headerAvatarBtn.innerHTML = `
            <img src="${safeAvatarUrl}" alt="${this.escapeHtml(userName)}" referrerpolicy="no-referrer" />
            <span style="display: none; width: 100%; height: 100%; align-items: center; justify-content: center; font-size: 13.5px; font-weight: 700; color: var(--text-primary);">${this.escapeHtml(initial)}</span>
          `;
          const avatarImg = this.headerAvatarBtn.querySelector('img');
          if (avatarImg) {
            avatarImg.addEventListener('error', () => {
              avatarImg.style.display = 'none';
              if (avatarImg.nextElementSibling) {
                avatarImg.nextElementSibling.style.display = 'flex';
              }
            });
          }
        } else {
          this.headerAvatarBtn.innerHTML = `<span style="display: flex; width: 100%; height: 100%; align-items: center; justify-content: center; font-size: 13.5px; font-weight: 700; color: var(--text-primary);">${this.escapeHtml(initial)}</span>`;
        }
      } else {
        // Guest: clean neutral silhouette
        this.headerAvatarBtn.innerHTML = `
          <svg class="header-avatar-silhouette" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg>
        `;
      }
    }

    if (this.btnShopHeaderLogout) {
      this.btnShopHeaderLogout.style.display = isAuth ? 'inline-flex' : 'none';
    }

    // 4. Bottom Nav Orders Button (Visible only for authenticated users)
    if (this.navOrders) {
      this.navOrders.style.display = isAuth ? '' : 'none';
    }
    if (!isAuth && this.currentView === 'orders') {
      this.switchView('catalog');
    }
  }

  updateUserAvatar() {
    this.updateHeaderUi();
  }

  // ------------------------------------------------------------------------
  // 12. PWA Service Worker & Installation Prompts
  // ------------------------------------------------------------------------
  initServiceWorker() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw-shop.js', { scope: './' })
          .then((reg) => {
            console.log(this.logPrefix, 'Service Worker active with scope:', reg.scope);
          })
          .catch((err) => {
            console.warn(this.logPrefix, 'Service Worker registration failed:', err);
          });
      });
    }

    // Capture beforeinstallprompt for manual 1-click trigger
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredInstallPrompt = e;
      console.log(this.logPrefix, 'PWA install prompt ready');
    });

    window.addEventListener('appinstalled', () => {
      this.deferredInstallPrompt = null;
      const brandName = window.FreshMarketBrand?.current?.name || 'Riper';
      this.showToast(window.i18n ? window.i18n.t('toasts.app_installed') : `🎉 Приложение ${brandName} успешно установлено!`);
    });
  }

  triggerInstallPrompt() {
    if (!this.deferredInstallPrompt) {
      this.showToast(window.i18n ? window.i18n.t('toasts.install_hint') : 'ℹ️ Чтобы установить: нажмите «Поделиться / Меню» в браузере и выберите «На экран Домой»');
      return;
    }
    this.deferredInstallPrompt.prompt();
    this.deferredInstallPrompt.userChoice.then((choiceResult) => {
      if (choiceResult && choiceResult.outcome === 'accepted') {
        this.showToast(window.i18n ? window.i18n.t('toasts.install_started') : '✅ Установка приложения начата');
      }
      this.deferredInstallPrompt = null;
    });
  }

  // ------------------------------------------------------------------------
  // 13. Helpers & Toast Notifications (Grouped via FreshMarketToast)
  // ------------------------------------------------------------------------
  showToast(msg, type = 'auto', duration = null) {
    if (window.FreshMarketToast && typeof window.FreshMarketToast.show === 'function') {
      const closeToastTitle = window.i18n && window.i18n.isReady ? window.i18n.t('common.close') : 'Закрыть';
      return window.FreshMarketToast.show(msg, type, duration, { closeTitle: closeToastTitle });
    }
    return null;
  }

  removeToast(toastEl) {
    if (window.FreshMarketToast && typeof window.FreshMarketToast.dismiss === 'function') {
      window.FreshMarketToast.dismiss(toastEl);
      return;
    }
    if (!toastEl || toastEl.classList.contains('toast-hiding')) return;
    if (toastEl._toastTimer) {
      clearTimeout(toastEl._toastTimer);
    }
    toastEl.classList.add('toast-hiding');
    setTimeout(() => {
      if (toastEl.parentNode) {
        toastEl.parentNode.removeChild(toastEl);
      }
    }, 250);
  }

  // ------------------------------------------------------------------------
  // 13.1 Alert / Error Dialog Controller
  // ------------------------------------------------------------------------
  showAlertDialog({ title, message, buttonText, onConfirm } = {}) {
    if (!this.alertDialog) {
      this.alertDialog = document.getElementById('alertDialog');
      this.dialogTitle = document.getElementById('dialogTitle');
      this.dialogMessage = document.getElementById('dialogMessage');
      this.dialogBtnOk = document.getElementById('dialogBtnOk');
      this.dialogBtnCancel = document.getElementById('dialogBtnCancel');
    }
    if (!this.dialogBtnCancel) {
      this.dialogBtnCancel = document.getElementById('dialogBtnCancel');
    }
    if (this.dialogBtnCancel) {
      this.dialogBtnCancel.style.display = 'none';
    }
    if (!this.alertDialog) {
      alert(`${title ? title + '\n\n' : ''}${message || ''}`);
      if (typeof onConfirm === 'function') onConfirm();
      return;
    }

    const defaultTitle = window.i18n ? window.i18n.t('dialogs.generic_error_title') : 'Внимание';
    const defaultBtn = window.i18n ? window.i18n.t('dialogs.btn_ok') : 'Понятно';

    if (this.dialogTitle) this.dialogTitle.textContent = title || defaultTitle;
    if (this.dialogMessage) this.dialogMessage.textContent = message || '';
    if (this.dialogBtnOk) this.dialogBtnOk.textContent = buttonText || defaultBtn;

    const alreadyOpen = this.alertDialog.style.display === 'flex';
    this.alertDialog.style.display = 'flex';
    document.body.classList.add('modal-open');
    if (!alreadyOpen && !this._isRestoringHistory) {
      this.pushModalHistory('alert');
    }

    const handleDismiss = () => {
      this.closeAlertDialog({ onAfterPop: onConfirm });
    };

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleDismiss();
      }
    };
    if (this._activeAlertKeydownHandler) {
      window.removeEventListener('keydown', this._activeAlertKeydownHandler);
    }
    this._activeAlertKeydownHandler = onKeyDown;
    this._activeAlertDismissHandler = typeof onConfirm === 'function' ? onConfirm : null;
    window.addEventListener('keydown', onKeyDown, { once: true });

    if (this.dialogBtnOk) {
      this.dialogBtnOk.onclick = () => {
        handleDismiss();
      };
    }

    this.alertDialog.onclick = (e) => {
      if (e.target === this.alertDialog) {
        handleDismiss();
      }
    };
  }

  showConfirmDialog({ title, message, confirmText, cancelText, onConfirm, onCancel } = {}) {
    if (!this.alertDialog) {
      this.alertDialog = document.getElementById('alertDialog');
      this.dialogTitle = document.getElementById('dialogTitle');
      this.dialogMessage = document.getElementById('dialogMessage');
      this.dialogBtnOk = document.getElementById('dialogBtnOk');
      this.dialogBtnCancel = document.getElementById('dialogBtnCancel');
    }
    if (!this.dialogBtnCancel) {
      this.dialogBtnCancel = document.getElementById('dialogBtnCancel');
    }

    const defaultTitle = window.i18n ? window.i18n.t('dialogs.generic_error_title') : 'Внимание';
    const defaultConfirm = window.i18n ? window.i18n.t('dialogs.btn_clarify_confirm') : 'Отправить на уточнение';
    const defaultCancel = window.i18n ? window.i18n.t('dialogs.btn_clarify_cancel') : 'Изменить адрес';

    if (this.dialogTitle) this.dialogTitle.textContent = title || defaultTitle;
    if (this.dialogMessage) this.dialogMessage.textContent = message || '';
    if (this.dialogBtnOk) this.dialogBtnOk.textContent = confirmText || defaultConfirm;
    if (this.dialogBtnCancel) {
      this.dialogBtnCancel.textContent = cancelText || defaultCancel;
      this.dialogBtnCancel.style.display = 'inline-flex';
    }

    const alreadyOpen = this.alertDialog.style.display === 'flex';
    this.alertDialog.style.display = 'flex';
    document.body.classList.add('modal-open');
    if (!alreadyOpen && !this._isRestoringHistory) {
      this.pushModalHistory('alert');
    }

    const handleConfirm = () => {
      this.closeAlertDialog({ onAfterPop: onConfirm });
    };

    const handleCancel = () => {
      this.closeAlertDialog({ onAfterPop: onCancel });
    };

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleCancel();
      }
    };
    if (this._activeAlertKeydownHandler) {
      window.removeEventListener('keydown', this._activeAlertKeydownHandler);
    }
    this._activeAlertKeydownHandler = onKeyDown;
    this._activeAlertDismissHandler = typeof onCancel === 'function' ? onCancel : null;
    window.addEventListener('keydown', onKeyDown, { once: true });

    if (this.dialogBtnOk) {
      this.dialogBtnOk.onclick = () => {
        handleConfirm();
      };
    }

    if (this.dialogBtnCancel) {
      this.dialogBtnCancel.onclick = () => {
        handleCancel();
      };
    }

    this.alertDialog.onclick = (e) => {
      if (e.target === this.alertDialog) {
        handleCancel();
      }
    };
  }

  updateModalOpenState() {
    const isAlertOpen = this.alertDialog && this.alertDialog.style.display === 'flex';
    const isProductSheetOpen = this.productBottomSheet && this.productBottomSheet.style.display === 'flex';
    const isOnboardingOpen = this.onboardingOverlay && this.onboardingOverlay.style.display === 'flex';
    const isGeodataOpen = this.geodataDialog && this.geodataDialog.style.display === 'flex';

    if (!isAlertOpen && !isProductSheetOpen && !isOnboardingOpen && !isGeodataOpen) {
      document.body.classList.remove('modal-open');
    } else {
      document.body.classList.add('modal-open');
    }
  }

  closeAlertDialog({ fromPopState = false, onAfterPop = null } = {}) {
    if (this._activeAlertKeydownHandler) {
      window.removeEventListener('keydown', this._activeAlertKeydownHandler);
      this._activeAlertKeydownHandler = null;
    }
    this._activeAlertDismissHandler = null;
    const wasOpen = Boolean(this.alertDialog && this.alertDialog.style.display === 'flex');
    if (this.alertDialog) {
      this.alertDialog.style.display = 'none';
      if (this.dialogBtnCancel) {
        this.dialogBtnCancel.style.display = 'none';
      }
    }
    this.updateModalOpenState();
    if (!wasOpen) {
      if (typeof onAfterPop === 'function') onAfterPop();
      return;
    }
    if (!fromPopState && !this._isRestoringHistory && this.isTopHistoryModal('alert')) {
      this.popModalHistory('alert', onAfterPop);
    } else if (typeof onAfterPop === 'function') {
      onAfterPop();
    }
  }

  showGeodataPrivacyDialog({ history = 'push' } = {}) {
    if (!this.geodataDialog) {
      this.geodataDialog = document.getElementById('geodataPrivacyDialog');
      this.btnGeodataModalClose = document.getElementById('btnGeodataModalClose');
    }
    if (!this.geodataDialog) return;

    const alreadyOpen = this.geodataDialog.style.display === 'flex';
    this.geodataDialog.style.display = 'flex';
    document.body.classList.add('modal-open');
    if (!alreadyOpen && !this._isRestoringHistory && history === 'push') {
      this.pushModalHistory('geodata');
    }

    const handleDismiss = () => {
      this.closeGeodataPrivacyDialog();
    };

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleDismiss();
      }
    };
    if (this._geodataKeydownHandler) {
      window.removeEventListener('keydown', this._geodataKeydownHandler);
    }
    this._geodataKeydownHandler = onKeyDown;
    window.addEventListener('keydown', onKeyDown, { once: true });

    if (this.btnGeodataModalClose) {
      this.btnGeodataModalClose.onclick = () => {
        handleDismiss();
      };
    }

    this.geodataDialog.onclick = (e) => {
      if (e.target === this.geodataDialog) {
        handleDismiss();
      }
    };
  }

  closeGeodataPrivacyDialog({ fromPopState = false } = {}) {
    if (this._geodataKeydownHandler) {
      window.removeEventListener('keydown', this._geodataKeydownHandler);
      this._geodataKeydownHandler = null;
    }
    if (!this.geodataDialog || this.geodataDialog.style.display === 'none') {
      return;
    }
    this.geodataDialog.style.display = 'none';
    this.updateModalOpenState();
    if (!fromPopState && !this._isRestoringHistory && this.isTopHistoryModal('geodata')) {
      this.popModalHistory('geodata');
    }
  }

  getFriendlyErrorMessage(err) {
    const rawMsg = err?.message || String(err || '');
    if (/minimum order amount/i.test(rawMsg)) {
      const minState = this.getMinOrderState();
      return {
        title: window.i18n ? window.i18n.t('dialogs.generic_error_title') : 'Notice',
        message: this.t('cart.min_order_error', 'Minimum order is {min}. Please add {remaining} more.', {
          min: `$${minState.minUsd.toFixed(2)}`,
          remaining: `$${minState.remainingUsd.toFixed(2)}`
        })
      };
    }
    if (/exceeds.*10.*km|outside.*radius|outside.*delivery.*service/i.test(rawMsg)) {
      return {
        title: window.i18n ? window.i18n.t('dialogs.delivery_too_far_title') : 'Вне зоны доставки',
        message: window.i18n ? window.i18n.t('dialogs.delivery_too_far_desc') : 'Выбранная точка находится на расстоянии более 10 км от рынка. Доставка на такое расстояние не осуществляется. Пожалуйста, укажите точку в пределах 10 км.'
      };
    }
    if (/maximum.*pending.*orders|pending.*orders.*limit|too many pending|active.*orders/i.test(rawMsg)) {
      return {
        title: window.i18n ? window.i18n.t('dialogs.max_pending_title') : 'Заказы в обработке',
        message: window.i18n ? window.i18n.t('dialogs.max_pending_desc') : 'У вас уже есть 5 активных заказов, которые ожидают утренней закупки на рынке. Новые заказы можно будет оформить после доставки текущих.'
      };
    }
    if (/rate limit|exceeded.*(?:minutes|seconds)|wait.*(?:minutes|seconds)|between orders/i.test(rawMsg)) {
      return {
        title: window.i18n ? window.i18n.t('dialogs.rate_limit_title') : 'Подождите немного',
        message: window.i18n ? window.i18n.t('dialogs.rate_limit_desc') : 'Вы недавно отправили заказ. Пожалуйста, подождите 60 секунд перед отправкой следующей заявки.'
      };
    }
    if (/authentication required|jwt|token.*expired|unauthorized|not authenticated|PGRST301/i.test(rawMsg)) {
      return {
        title: window.i18n ? window.i18n.t('dialogs.generic_error_title') : 'Notice',
        message: window.i18n ? window.i18n.t('toasts.auth_expired') : 'Your sign-in session has expired. Please sign in again and retry your order.'
      };
    }
    if (/customer name|delivery address|phone|contacts|required field/i.test(rawMsg)) {
      return {
        title: window.i18n ? window.i18n.t('dialogs.contacts_required_title') : 'Укажите контакты',
        message: window.i18n ? window.i18n.t('dialogs.contacts_required_desc') : 'Пожалуйста, укажите имя, телефон и адрес доставки для связи с закупщиком.'
      };
    }
    return {
      title: window.i18n ? window.i18n.t('dialogs.generic_error_title') : 'Внимание',
      message: rawMsg || (window.i18n ? window.i18n.t('dialogs.generic_error_desc') : 'Не удалось отправить заказ. Пожалуйста, проверьте подключение к интернету и повторите попытку.')
    };
  }

  escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  sanitizeUrl(url) {
    if (typeof window.sanitizeUrl === 'function') {
      return window.sanitizeUrl(url);
    }
    return (url && typeof url === 'string') ? url.trim().replace(/"/g, '&quot;') : '';
  }

  declension(number, titles) {
    const cases = [2, 0, 1, 1, 1, 2];
    return titles[
      number % 100 > 4 && number % 100 < 20
        ? 2
        : cases[number % 10 < 5 ? number % 10 : 5]
    ];
  }
}

// Instantiate App on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  window.shopApp = new ShopApp();
});
