/**
 * FreshMarket - Pure Vanilla JavaScript Application
 * Zero external libraries / 100% lightweight & offline-ready
 */

// ==========================================================================
// 1. CONSTANTS & INITIAL DATA
// ==========================================================================

const APP_VERSION = '1.5.108';
window.APP_VERSION = APP_VERSION;

const ALLOWED_GEMINI_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.5-pro',
  'gemini-2.0-flash',
  'gemini-1.5-flash',
  'gemini-1.5-pro'
];

function getBrandLogPrefix(scope = '') {
  return window.FreshMarketBrand && typeof window.FreshMarketBrand.getLogPrefix === 'function'
    ? window.FreshMarketBrand.getLogPrefix(scope)
    : (scope ? `[Riper ${scope}]` : '[Riper]');
}

// Shared product categories from categories.js (excluding 'all' used only for storefront filtering)
const CATEGORIES = (Array.isArray(window.FRESHMARKET_CATEGORIES) && window.FRESHMARKET_CATEGORIES.length > 0)
  ? window.FRESHMARKET_CATEGORIES.filter(c => c.id !== 'all')
  : [
    { id: 'vegetables', name: 'Овощи', icon: '🥦' },
    { id: 'roots_tubers', name: 'Корнеплоды', icon: '🥔' },
    { id: 'fruits', name: 'Фрукты', icon: '🥭' },
    { id: 'herbs', name: 'Зелень и травы', icon: '🌿' },
    { id: 'spices_roots', name: 'Корни и пряности', icon: '🫚' },
    { id: 'seafood', name: 'Морепродукты и рыба', icon: '🐟' },
    { id: 'meat', name: 'Мясо и птица', icon: '🥩' },
    { id: 'sauces', name: 'Соусы и бакалея', icon: '🥫' },
    { id: 'legumes_nuts', name: 'Бобовые, орехи и тофу', icon: '🥜' },
    { id: 'grains_noodles', name: 'Крупы, мука и лапша', icon: '🌾' },
    { id: 'dairy_eggs', name: 'Молочные продукты и яйца', icon: '🥚' },
    { id: 'mushrooms', name: 'Грибы', icon: '🍄' },
    { id: 'homemade', name: 'Домашние продукты', icon: '🍯' },
    { id: 'street_exotic', name: 'Стритфуд', icon: '🦗' },
    { id: 'other', name: 'Другое', icon: '📦' }
  ];

function normalizeCategoryToSlug(cat) {
  if (!cat || typeof cat !== 'string') return 'other';
  const trimmed = cat.trim();
  const lower = trimmed.toLowerCase();
  // Backward compatibility for legacy Streetfood category labels
  if (lower === 'уличная экзотика' || lower === 'street exotic') {
    return 'street_exotic';
  }
  const found = CATEGORIES.find(c => (
    c.id === trimmed ||
    c.name.toLowerCase() === lower ||
    (c.name_en && c.name_en.toLowerCase() === lower)
  ));
  return found ? found.id : 'other';
}

const FORMS = (window.FRESHMARKET_FORMS ? [...window.FRESHMARKET_FORMS] : [
  { id: 'whole', label: 'Целый' },
  { id: 'bunch', label: 'Пучок' },
  { id: 'pods', label: 'Стручок' },
  { id: 'root', label: 'Корень' },
  { id: 'sliced', label: 'Нарезка' },
  { id: 'fillet', label: 'Филе' },
  { id: 'minced', label: 'Фарш' },
  { id: 'peeled', label: 'Очищенный' },
  { id: 'dried', label: 'Сушеный' },
  { id: 'powder', label: 'Молотый' },
  { id: 'paste', label: 'Паста' },
  { id: 'pickled', label: 'Маринованный' },
  { id: 'frozen', label: 'Замороженный' },
  { id: 'bottle', label: 'Бутылка' }
]).concat([{ id: 'custom', label: 'Свой вариант...' }]);

function getFormInfo(form) {
  if (typeof window.normalizeFormInfo === 'function') {
    return window.normalizeFormInfo(form);
  }
  if (!form || typeof form !== 'string') return null;
  const t = form.trim();
  return { key: null, label: t, formObj: null };
}

const UNITS = [
  { id: '1_kg', label: '1 кг' },
  { id: '500_g', label: '500 г' },
  { id: '250_g', label: '250 г' },
  { id: '100_g', label: '100 г' },
  { id: '1_pc', label: '1 шт' },
  { id: '1_bunch', label: '1 пучок' },
  { id: '1_pack', label: '1 упак' },
  { id: '1_tray', label: '1 лоток' },
  { id: '1_bottle', label: '1 бут' },
  { id: '0_2_l', label: '0.2 л' },
  { id: '0_5_l', label: '0.5 л' },
  { id: '0_7_l', label: '0.7 л' },
  { id: '1_l', label: '1 л' },
  { id: '10_pcs', label: '10 шт' },
  { id: 'kg', label: 'кг' },
  { id: 'g', label: 'г' },
  { id: 'pc', label: 'шт' },
  { id: 'bunch', label: 'пучок' },
  { id: 'pack', label: 'упак' }
];

function getUnitInfo(unit) {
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
  if (key) {
    if (window.i18n && typeof window.i18n.t === 'function') {
      const trans = window.i18n.t(`units.${key}`);
      if (trans && trans !== `units.${key}`) {
        label = trans;
      }
    } else {
      const found = UNITS.find(u => u.id === key);
      if (found) label = found.label;
    }
  }
  return { key: key || norm, label };
}

// Produce Dictionary loaded dynamically from external products_dictionary.json + persistent custom extensions
let PRODUCE_DICTIONARY = [];
let PRODUCE_DICTIONARY_SECTIONS = { core: [], from_database: [] };
window.PRODUCE_DICTIONARY = PRODUCE_DICTIONARY;
window.PRODUCE_DICTIONARY_SECTIONS = PRODUCE_DICTIONARY_SECTIONS;
const CUSTOM_DICT_KEY = 'freshmarket_custom_produce_dictionary';

// Load produce dictionary from standalone JSON file + localStorage custom items
async function loadProduceDictionary() {
  try {
    const bust = `?t=${Date.now()}`;
    const fetchOpts = { cache: 'no-store' };
    let response = await fetch(`../data/products_dictionary.json${bust}`, fetchOpts);
    if (!response.ok) {
      response = await fetch(`./data/products_dictionary.json${bust}`, fetchOpts);
    }
    if (!response.ok) {
      response = await fetch(`./products_dictionary.json${bust}`, fetchOpts);
    }
    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data)) {
        PRODUCE_DICTIONARY = data;
        PRODUCE_DICTIONARY_SECTIONS = { core: data, from_database: [] };
      } else if (data && typeof data === 'object') {
        const core = Array.isArray(data.core) ? data.core : [];
        const fromDb = Array.isArray(data.from_database) ? data.from_database : [];
        PRODUCE_DICTIONARY_SECTIONS = { core, from_database: fromDb };
        // Core dictionary has 100% priority, then additions from database
        PRODUCE_DICTIONARY = [...core, ...fromDb];
      }
      window.PRODUCE_DICTIONARY = PRODUCE_DICTIONARY;
      window.PRODUCE_DICTIONARY_SECTIONS = PRODUCE_DICTIONARY_SECTIONS;
    }
  } catch (err) {
    console.warn(getBrandLogPrefix('Admin'), 'Could not load external products_dictionary.json, using fallback', err);
  }

  // Merge custom user-added items from localStorage
  try {
    const savedCustom = localStorage.getItem(CUSTOM_DICT_KEY);
    if (savedCustom) {
      const customItems = JSON.parse(savedCustom);
      if (Array.isArray(customItems)) {
        customItems.forEach(custom => {
          const exists = PRODUCE_DICTIONARY.some(p =>
            (p.ru && custom.ru && p.ru.toLowerCase() === custom.ru.toLowerCase()) ||
            (p.en && custom.en && p.en.toLowerCase() === custom.en.toLowerCase())
          );
          if (!exists) {
            PRODUCE_DICTIONARY.unshift(custom);
          }
        });
      }
    }
  } catch (err) {
    console.error('Error loading custom dictionary items', err);
  }

  console.log(`${getBrandLogPrefix()} Loaded ${PRODUCE_DICTIONARY.length} produce definitions (${PRODUCE_DICTIONARY_SECTIONS.core.length} core, ${PRODUCE_DICTIONARY_SECTIONS.from_database.length} from db)`);
  if (window.app) {
    if (typeof window.app.updateStats === 'function') {
      window.app.updateStats();
    }
    if (typeof window.app.renderSettingsDictionary === 'function') {
      window.app.renderSettingsDictionary();
    }
  }
}

// Auto-save new completed product to produce dictionary
function saveCustomProduceToDictionary(product) {
  if (!product.name_ru || !product.name_en || !product.name_kh) return;
  const ru = product.name_ru.trim();
  const en = product.name_en.trim();
  const kh = product.name_kh.trim();
  if (!ru || !en || !kh) return;

  const exists = PRODUCE_DICTIONARY.some(p =>
    (p.ru && p.ru.toLowerCase() === ru.toLowerCase()) ||
    (p.en && p.en.toLowerCase() === en.toLowerCase())
  );

  if (!exists) {
    const newItem = {
      ru,
      en,
      kh,
      cat: normalizeCategoryToSlug(product.category),
      form: product.form || 'Целый',
      desc: product.description || ''
    };
    PRODUCE_DICTIONARY.unshift(newItem);

    try {
      const savedCustom = localStorage.getItem(CUSTOM_DICT_KEY);
      const customItems = savedCustom ? JSON.parse(savedCustom) : [];
      customItems.unshift(newItem);
      localStorage.setItem(CUSTOM_DICT_KEY, JSON.stringify(customItems));
      console.log(`${getBrandLogPrefix()} Saved new product «${en}» to custom dictionary`);
    } catch (e) {
      console.error('Failed to persist custom dictionary item', e);
    }
  }
}

// Initial immediate fetch
loadProduceDictionary();


// Initial seed products with English transcription in brackets
const INITIAL_PRODUCTS = [
  {
    id: 'prod_1',
    category: 'Зелень и травы',
    name_en: 'Lemongrass',
    name_kh: 'ស្លឹកគ្រៃ (Sloek Krey)',
    name_ru: 'Лемонграсс',
    form: 'Пучок',
    description: 'Свежие стебли лимонного сорго с плотным основанием',
    img_url: '',
    created_at: new Date().toISOString()
  },
  {
    id: 'prod_2',
    category: 'Корни и пряности',
    name_en: 'Galangal',
    name_kh: 'រំដេង (Romdeng)',
    name_ru: 'Галангал',
    form: 'Корень',
    description: 'Плотный корень с ярким хвойно-цитрусовым ароматом для карри и супов',
    img_url: '',
    created_at: new Date().toISOString()
  },
  {
    id: 'prod_3',
    category: 'Зелень и травы',
    name_en: 'Morning Glory',
    name_kh: 'ត្រកួន (Trakoun)',
    name_ru: 'Водный шпинат',
    form: 'Пучок',
    description: 'Для быстрого обжаривания с чесноком на сильном огне',
    img_url: '',
    created_at: new Date().toISOString()
  },
  {
    id: 'prod_4',
    category: 'Фрукты',
    name_en: 'Dragon Fruit',
    name_kh: 'ផ្លែស្រកានាគ (Plae Sroka Neak)',
    name_ru: 'Питахайя (Драгонфрут)',
    form: 'Целый',
    description: 'Свежие плоды с ярко-розовой кожурой',
    img_url: '',
    created_at: new Date().toISOString()
  }
];

// ==========================================================================
// 2. STORAGE LAYER (LOCALSTORAGE & SUPABASE READY ADAPTER)
// ==========================================================================

const STORAGE_KEY = 'freshmarket_products_v2';

class LocalStorageAdapter {
  async getAll() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_PRODUCTS));
      return INITIAL_PRODUCTS;
    }
    try {
      return JSON.parse(raw);
    } catch (e) {
      console.error('Failed to parse localStorage data', e);
      return [];
    }
  }

  async create(product) {
    const products = await this.getAll();
    const newProduct = {
      ...product,
      id: 'prod_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      created_at: new Date().toISOString()
    };
    products.unshift(newProduct);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    return newProduct;
  }

  async update(id, updatedFields) {
    const products = await this.getAll();
    const index = products.findIndex(p => p.id === id);
    if (index === -1) throw new Error('Product not found');
    products[index] = { ...products[index], ...updatedFields };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    return products[index];
  }

  async delete(id) {
    let products = await this.getAll();
    products = products.filter(p => p.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  }
}

/**
 * Cloudinary Photo Storage Service
 */
class CloudinaryService {
  static getConfig() {
    if (window.adminApp && window.adminApp.cachedAdminSettings?.cloudinary) {
      const c = window.adminApp.cachedAdminSettings.cloudinary;
      return {
        cloudName: (c.cloudName || '').trim(),
        uploadPreset: (c.preset || c.uploadPreset || '').trim(),
        folder: (c.folder || 'freshmarket').trim(),
        apiKey: (c.apiKey || '').trim()
      };
    }
    const nameEl = document.getElementById('settingCloudinaryName');
    const presetEl = document.getElementById('settingCloudinaryPreset');
    const folderEl = document.getElementById('settingCloudinaryFolder');
    const keyEl = document.getElementById('settingCloudinaryApiKey');
    return {
      cloudName: (nameEl?.value || localStorage.getItem('freshmarket_cloudinary_cloud_name') || '').trim(),
      uploadPreset: (presetEl?.value || localStorage.getItem('freshmarket_cloudinary_preset') || '').trim(),
      folder: (folderEl?.value || localStorage.getItem('freshmarket_cloudinary_folder') || 'freshmarket').trim(),
      apiKey: (keyEl?.value || localStorage.getItem('freshmarket_cloudinary_api_key') || '').trim()
    };
  }

  static isConfigured() {
    const { cloudName, uploadPreset } = this.getConfig();
    return Boolean(cloudName && uploadPreset);
  }

  static extractPublicId(url) {
    if (!url || typeof url !== 'string') return null;
    if (!url.includes('cloudinary.com') && !url.includes('res.cloudinary')) return null;
    try {
      const cleanUrl = url.split('?')[0].split('#')[0];
      const uploadIdx = cleanUrl.indexOf('/upload/');
      if (uploadIdx === -1) return null;
      let afterUpload = cleanUrl.substring(uploadIdx + '/upload/'.length);
      // Strip transformations and version prefix like v1234567890/
      afterUpload = afterUpload.replace(/^(?:[a-z]_[^/]+,)*v\d+\//, '');
      afterUpload = afterUpload.replace(/^(?:[a-z]{1,2}_[^/]+(?:\/|$))+/, '');
      const dotIdx = afterUpload.lastIndexOf('.');
      if (dotIdx !== -1) {
        afterUpload = afterUpload.substring(0, dotIdx);
      }
      return decodeURIComponent(afterUpload).trim();
    } catch (e) {
      return null;
    }
  }

  static async sha1(str) {
    const buffer = new TextEncoder().encode(str);
    const digest = await crypto.subtle.digest('SHA-1', buffer);
    return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  static async upload(fileOrBase64) {
    if (!this.isConfigured() || !fileOrBase64) {
      return fileOrBase64;
    }

    // If it's already a hosted URL, return as is
    if (typeof fileOrBase64 === 'string' && (fileOrBase64.startsWith('http://') || fileOrBase64.startsWith('https://'))) {
      return fileOrBase64;
    }

    const { cloudName, uploadPreset, folder } = this.getConfig();
    const formData = new FormData();
    formData.append('file', fileOrBase64);
    formData.append('upload_preset', uploadPreset);
    if (folder) {
      formData.append('folder', folder);
    }

    const res = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`, {
      method: 'POST',
      body: formData
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error?.message || `Ошибка Cloudinary: ${res.statusText}`);
    }

    const data = await res.json();
    return data.secure_url || data.url;
  }

  static async delete(urlOrPublicId) {
    if (!urlOrPublicId) return;

    const publicId = urlOrPublicId.includes('http') ? this.extractPublicId(urlOrPublicId) : urlOrPublicId.trim();
    if (!publicId) return;

    // Invoke Supabase Edge Function (Zero-Secret client architecture)
    const sb = window.supabaseClient || window.adminApp?.sb;
    if (sb && sb.functions) {
      try {
        const { data, error } = await sb.functions.invoke('cloudinary-destroy', {
          body: { public_id: publicId }
        });
        if (!error && (data?.result === 'ok' || data?.data?.result === 'ok')) {
          console.log('[CloudinaryService] Image deleted via Supabase Edge Function:', data);
          return data;
        }
        if (error) {
          console.warn('[CloudinaryService] Edge Function returned error:', error.message || error);
          throw new Error(error.message || 'Ошибка Edge Function cloudinary-destroy');
        }
      } catch (efErr) {
        console.warn('[CloudinaryService] Edge Function invoke failed:', efErr);
        throw efErr;
      }
    } else {
      console.warn('[CloudinaryService] Supabase Edge Function client not available. Image deletion skipped.');
    }
  }
}

/**
 * Supabase Storage Adapter (Pure fetch wrapper)
 */
class SupabaseAdapter {
  constructor(supabaseUrl, supabaseAnonKey) {
    this.url = supabaseUrl ? supabaseUrl.replace(/\/+$/, '') : '';
    this.key = supabaseAnonKey || '';
  }

  get headers() {
    let token = this.key;
    const canonicalUrl = (window.FreshMarketConfig?.SUPABASE_URL || '').replace(/\/+$/, '');
    const isCanonicalOrigin = Boolean(canonicalUrl && this.url === canonicalUrl);
    if (isCanonicalOrigin) {
      try {
        const rawSession = sessionStorage.getItem('freshmarket_admin_auth');
        if (rawSession) {
          const parsed = JSON.parse(rawSession);
          if (parsed?.access_token) {
            token = parsed.access_token;
          }
        }
      } catch (e) { }
    }

    return {
      'apikey': this.key,
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=representation'
    };
  }

  async getAll() {
    if (!this.url || !this.key) throw new Error('Параметры Supabase не настроены');
    const endpoint = `${this.url}/rest/v1/products?select=*&order=created_at.desc`;
    let lastErr = null;

    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch(endpoint, { headers: this.headers });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.message || `Supabase error: ${res.statusText}`);
        }
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
          } catch (_) { }
        }
        return data;
      } catch (err) {
        lastErr = err;
        if (attempt === 0) {
          await new Promise((r) => setTimeout(r, 700));
        }
      }
    }
    throw lastErr || new Error('Ошибка сети при загрузке каталога');
  }

  async getById(id) {
    if (!this.url || !this.key) throw new Error('Параметры Supabase не настроены');
    const res = await fetch(`${this.url}/rest/v1/products?id=eq.${encodeURIComponent(id)}&select=*`, {
      headers: this.headers
    });
    if (!res.ok) throw new Error(`Supabase error: ${res.statusText}`);
    const data = await res.json();
    return data[0] || null;
  }

  async create(product) {
    if (!this.url || !this.key) throw new Error('Параметры Supabase не настроены');
    const payload = {
      id: product.id || generateUUID(),
      created_at: product.created_at || new Date().toISOString(),
      ...product
    };
    if (!payload.id) {
      payload.id = generateUUID();
    }
    let res = await fetch(`${this.url}/rest/v1/products`, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      const errText = `${err.code || ''} ${err.message || ''} ${err.hint || ''}`;
      if (/allowed_units|is_visible|PGRST204/i.test(errText)) {
        const fallbackPayload = { ...payload };
        if (/allowed_units|PGRST204/i.test(errText)) delete fallbackPayload.allowed_units;
        if (/is_visible|PGRST204/i.test(errText)) delete fallbackPayload.is_visible;
        res = await fetch(`${this.url}/rest/v1/products`, {
          method: 'POST',
          headers: this.headers,
          body: JSON.stringify(fallbackPayload)
        });
        if (!res.ok) {
          const err2 = await res.json().catch(() => ({}));
          throw new Error(err2.message || err2.hint || `Supabase error: ${res.statusText}`);
        }
      } else {
        throw new Error(err.message || err.hint || `Supabase error: ${res.statusText}`);
      }
    }
    const data = await res.json();
    return (data && data[0]) ? data[0] : payload;
  }

  async update(id, updatedFields) {
    if (!this.url || !this.key) throw new Error('Параметры Supabase не настроены');
    let res = await fetch(`${this.url}/rest/v1/products?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: this.headers,
      body: JSON.stringify(updatedFields)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      const errText = `${err.code || ''} ${err.message || ''} ${err.hint || ''}`;
      const keys = Object.keys(updatedFields || {});
      const isOnlyVisibilityToggle = keys.length === 1 && keys[0] === 'is_visible';
      if (isOnlyVisibilityToggle && /is_visible|PGRST204/i.test(errText)) {
        throw new Error('В базе ещё нет колонки is_visible — примените миграцию 20261121010000_product_visibility.sql');
      }
      if (!isOnlyVisibilityToggle && /allowed_units|is_visible|PGRST204/i.test(errText)) {
        const fallbackFields = { ...updatedFields };
        if (/allowed_units|PGRST204/i.test(errText)) delete fallbackFields.allowed_units;
        if (/is_visible|PGRST204/i.test(errText)) delete fallbackFields.is_visible;
        res = await fetch(`${this.url}/rest/v1/products?id=eq.${encodeURIComponent(id)}`, {
          method: 'PATCH',
          headers: this.headers,
          body: JSON.stringify(fallbackFields)
        });
        if (!res.ok) {
          const err2 = await res.json().catch(() => ({}));
          throw new Error(err2.message || err2.hint || `Supabase error: ${res.statusText}`);
        }
      } else {
        throw new Error(err.message || err.hint || `Supabase error: ${res.statusText}`);
      }
    }
    const data = await res.json();
    return data[0];
  }

  async delete(id) {
    if (!this.url || !this.key) throw new Error('Параметры Supabase не настроены');
    const res = await fetch(`${this.url}/rest/v1/products?id=eq.${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: this.headers
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `Supabase error: ${res.statusText}`);
    }
    const data = await res.json().catch(() => null);
    if (Array.isArray(data) && data.length === 0) {
      throw new Error('Товар не найден в базе данных или недостаточно прав для удаления (требуется сессия администратора)');
    }
    return data;
  }

  async createBatch(productsArray) {
    if (!this.url || !this.key) throw new Error('Параметры Supabase не настроены');
    if (!Array.isArray(productsArray) || productsArray.length === 0) return [];
    const res = await fetch(`${this.url}/rest/v1/products`, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify(productsArray)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || err.hint || `Supabase batch insert error: ${res.statusText}`);
    }
    return await res.json();
  }

  async syncFromDictionaryRpc(items) {
    if (!this.url || !this.key) throw new Error('Параметры Supabase не настроены');
    const res = await fetch(`${this.url}/rest/v1/rpc/sync_products_from_dictionary`, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify({ p_items: items })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      const error = new Error(err.message || err.hint || `RPC error: ${res.statusText}`);
      error.code = err.code || String(res.status);
      throw error;
    }
    return await res.json();
  }

  async testConnection() {
    if (!this.url || !this.key) throw new Error('Введите URL и Anon Key');
    const res = await fetch(`${this.url}/rest/v1/products?select=id&limit=1`, {
      headers: this.headers
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || `Ошибка доступа (${res.status}): проверьте URL, ключ и создание таблицы products.`);
    }
    return true;
  }
}

function isValidSupabaseUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const clean = url.trim();
  if (/^https:\/\/[a-z0-9_-]+\.supabase\.co(?:\/.*)?$/i.test(clean)) return true;
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(?::\d+)?(?:\/.*)?$/i.test(clean)) return true;
  return false;
}

function getActiveStorage() {
  const fallbackUrl = window.FreshMarketConfig?.SUPABASE_URL || '';
  const fallbackKey = window.FreshMarketConfig?.SUPABASE_ANON_KEY || '';
  const provider = window.adminApp?.cachedAdminSettings?.storage?.provider || localStorage.getItem('freshmarket_storage_provider') || 'supabase';
  const sbUrl = localStorage.getItem('freshmarket_supabase_url') || fallbackUrl;
  const sbKey = localStorage.getItem('freshmarket_supabase_key') || fallbackKey;

  if (provider === 'supabase' && sbUrl && sbKey && isValidSupabaseUrl(sbUrl)) {
    return new SupabaseAdapter(sbUrl, sbKey);
  }
  return new LocalStorageAdapter();
}

let storage = getActiveStorage();

// ==========================================================================
// 3. ONLINE & LOCAL LOOKUP SERVICE (RU <-> EN <-> KH + Transcription)
// ==========================================================================

class LookupService {
  static normalize(str) {
    return (str || '').trim().toLowerCase().replace(/ё/g, 'е');
  }

  static findInDictionary(term) {
    const clean = this.normalize(term);
    if (!clean) return null;

    // 1. Exact match (full string or slash/comma-separated alternative)
    let match = PRODUCE_DICTIONARY.find(item => {
      const ruNorm = this.normalize(item.ru);
      const enNorm = this.normalize(item.en);
      const khNorm = this.normalize(item.kh);
      if (ruNorm === clean || enNorm === clean || khNorm === clean) return true;
      const ruParts = ruNorm.split(/\s*[\/,]\s*/);
      const enParts = enNorm.split(/\s*[\/,]\s*/);
      return ruParts.includes(clean) || enParts.includes(clean);
    });
    if (match) return match;

    // 2. Exact word match (matches complete words in title, e.g. "картофель" matches "картофель молодой")
    match = PRODUCE_DICTIONARY.find(item => {
      const ruWords = this.normalize(item.ru).split(/[\s,/-]+/);
      const enWords = this.normalize(item.en).split(/[\s,/-]+/);
      return ruWords.includes(clean) || enWords.includes(clean);
    });
    if (match) return match;

    // 3. Fallback: Token & Stem matching (e.g. "курица", "куриное", "курицу", "куриный" -> match "куриц")
    const searchTokens = clean.split(/[\s,/-]+/).filter(t => t.length >= 3);
    for (const token of searchTokens) {
      const stem = token.length > 4 ? token.slice(0, 4) : token;
      match = PRODUCE_DICTIONARY.find(item => {
        const ruTokens = this.normalize(item.ru).split(/[\s,/-]+/);
        const enTokens = this.normalize(item.en).split(/[\s,/-]+/);
        return ruTokens.some(r => r.startsWith(stem)) || enTokens.some(e => e.startsWith(stem));
      });
      if (match) return match;
    }

    // 4. Fallback contains check (lowest priority)
    return PRODUCE_DICTIONARY.find(item => {
      const ruNorm = this.normalize(item.ru);
      const enNorm = this.normalize(item.en);
      const khNorm = this.normalize(item.kh);
      return ruNorm.includes(clean) || clean.includes(ruNorm) ||
        enNorm.includes(clean) || clean.includes(enNorm) ||
        khNorm.includes(clean);
    }) || null;
  }

  static findSuggestions(term, limit = 6) {
    const clean = this.normalize(term);
    if (!clean || clean.length < 1) return [];

    const searchTokens = clean.split(/[\s,/-]+/).filter(Boolean);

    const matches = PRODUCE_DICTIONARY.filter(item => {
      const ruNorm = this.normalize(item.ru);
      const enNorm = this.normalize(item.en);
      const khNorm = this.normalize(item.kh);

      return searchTokens.every(token =>
        ruNorm.includes(token) ||
        enNorm.includes(token) ||
        khNorm.includes(token)
      );
    });

    return matches.slice(0, limit);
  }

  static async lookup(term) {
    const clean = this.normalize(term);
    if (!clean) return null;

    // 1. Check local dictionary first
    const localMatch = this.findInDictionary(clean);
    if (localMatch) {
      return {
        name_ru: localMatch.ru,
        name_en: localMatch.en,
        name_kh: localMatch.kh,
        category: localMatch.cat,
        form: localMatch.form,
        description: localMatch.desc,
        source: 'dict'
      };
    }

    // 2. Query free translation API
    try {
      const isCyrillic = /[а-я]/i.test(clean);
      let translatedEn = '';
      let translatedRu = '';
      let translatedKh = '';

      if (isCyrillic) {
        translatedRu = term;
        const enRes = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(term)}&langpair=ru|en`);
        if (enRes.ok) {
          const enData = await enRes.json();
          if (enData.responseData && enData.responseData.translatedText) {
            translatedEn = enData.responseData.translatedText;
          }
        }

        // Cross check translated English against dictionary to see if Khmer is known!
        if (translatedEn) {
          const crossMatch = this.findInDictionary(translatedEn);
          if (crossMatch) {
            return {
              name_ru: term,
              name_en: crossMatch.en,
              name_kh: crossMatch.kh,
              category: crossMatch.cat,
              form: crossMatch.form,
              description: crossMatch.desc,
              source: 'dict'
            };
          }
        }
      } else {
        translatedEn = term;
        const ruRes = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(term)}&langpair=en|ru`);
        if (ruRes.ok) {
          const ruData = await ruRes.json();
          if (ruData.responseData && ruData.responseData.translatedText) {
            translatedRu = ruData.responseData.translatedText;
          }
        }

        // Cross check translated Russian against dictionary
        if (translatedRu) {
          const crossMatch = this.findInDictionary(translatedRu);
          if (crossMatch) {
            return {
              name_ru: crossMatch.ru,
              name_en: term,
              name_kh: crossMatch.kh,
              category: crossMatch.cat,
              form: crossMatch.form,
              description: crossMatch.desc,
              source: 'dict'
            };
          }
        }
      }

      // If Khmer translation is still missing, query Google Translate for Khmer
      if (!translatedKh) {
        try {
          const queryForKh = translatedEn || translatedRu || term;
          const kmRes = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=km&dt=t&q=${encodeURIComponent(queryForKh)}`);
          if (kmRes.ok) {
            const kmData = await kmRes.json();
            if (kmData && kmData[0] && kmData[0][0] && kmData[0][0][0]) {
              translatedKh = kmData[0][0][0];
            }
          }
        } catch (khErr) {
          console.warn('Khmer online translation error', khErr);
        }
      }

      return {
        name_ru: translatedRu || term,
        name_en: translatedEn || term,
        name_kh: translatedKh,
        source: 'online'
      };
    } catch (e) {
      console.warn('Online translation fetch failed', e);
      return null;
    }
  }
}

// ==========================================================================
// 4. IMAGE COMPRESSION UTILITY (Pure Canvas)
// ==========================================================================

function compressImage(file, maxWidth = 800, quality = 0.75) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const compressedBase64 = canvas.toDataURL('image/jpeg', quality);
        resolve(compressedBase64);
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
}

// ==========================================================================
// 5. APPLICATION CONTROLLER
// ==========================================================================

class App {
  constructor() {
    this.products = [];
    this.activeFilterCategory = 'all';
    this.visibilityFilter = 'all';
    this.searchQuery = '';
    this.currentMainView = 'viewCatalog';
    this.activeCatalogTab = 'categories';
    this.adminLayout = localStorage.getItem('freshmarket_admin_products_layout') || 'grid-2';
    this.selectedCategory = CATEGORIES[0].name;
    this.selectedForm = FORMS[0].label;
    this.currentImageBase64 = '';
    this.editModalImageBase64 = '';
    this.khrRate = this.getKhrRate();
    // Clean up legacy sensitive keys if present in localStorage (Zero-Secret client architecture)
    localStorage.removeItem('freshmarket_cloudinary_api_secret');
    localStorage.removeItem('freshmarket_cloudinary_secret');
    localStorage.removeItem('freshmarket_gemini_api_key');
    this.initElements();
    this.initEventListeners();
    this.initAutocomplete();
    this.renderCategoryChips();
    this.renderFormChips();
    this.renderCategoryFilterPills();
    this.renderCategoriesGrid();
    this.initLayoutSwitcher();
    this.initVisibilityFilter();
    this._catalogGeoUnlocked = false;
    if (window.FreshMarketGeoGate && typeof window.FreshMarketGeoGate.isBlocked === 'function' && window.FreshMarketGeoGate.isBlocked()) {
      if (typeof window.FreshMarketGeoGate.addHooks === 'function') {
        window.FreshMarketGeoGate.addHooks({
          onUnlock: () => {
            if (!this._catalogGeoUnlocked) {
              this._catalogGeoUnlocked = true;
              this.loadData();
            }
          }
        });
      }
    } else {
      this._catalogGeoUnlocked = true;
      this.loadData();
    }
    this.initServiceWorker();
    this.renderAppVersion();
    this.initSplashScreen();
  }

  getKhrRate() {
    const saved = localStorage.getItem('freshmarket_khr_rate');
    const num = saved ? parseInt(saved, 10) : 4000;
    return (!isNaN(num) && num > 0) ? num : 4000;
  }

  updatePriceHint(currency, priceVal, hintEl) {
    if (!hintEl) return;
    const clean = priceVal !== '' && !isNaN(Number(priceVal)) ? Number(priceVal) : null;
    if (currency === 'USD') {
      if (clean !== null && clean >= 0) {
        const khr = Math.round(clean * this.khrRate).toLocaleString('en-US');
        hintEl.textContent = `≈ ${khr} ៛ (по курсу 1 USD = ${this.khrRate.toLocaleString('en-US')} KHR)`;
      } else {
        hintEl.textContent = `≈ 0 ៛ (по курсу 1 USD = ${this.khrRate.toLocaleString('en-US')} KHR)`;
      }
    } else {
      // Default KHR base
      if (clean !== null && clean >= 0) {
        const usd = (clean / this.khrRate).toFixed(2);
        hintEl.textContent = `≈ $${usd} (по курсу 1 USD = ${this.khrRate.toLocaleString('en-US')} KHR)`;
      } else {
        hintEl.textContent = `≈ $0.00 (по курсу 1 USD = ${this.khrRate.toLocaleString('en-US')} KHR)`;
      }
    }
  }

  async saveKhrRate(val) {
    const rate = (!isNaN(val) && val >= 1000 && val <= 10000) ? val : 4000;
    this.khrRate = rate;
    localStorage.setItem('freshmarket_khr_rate', String(rate));
    if (this.settingKhrRate) this.settingKhrRate.value = rate;
    if (this.settingModalKhrRate) this.settingModalKhrRate.value = rate;
    if (this.khrRateBadge) this.khrRateBadge.textContent = `1$ = ${rate.toLocaleString('en-US')} ៛`;
    if (this.fieldPrice && this.priceHint) {
      this.updatePriceHint(this.fieldCurrency?.value || 'KHR', this.fieldPrice.value.trim(), this.priceHint);
    }
    window.dispatchEvent(new CustomEvent('freshmarket:ratechange', { detail: { rate } }));
    this.renderProductsList();

    // Cloud sync to service_settings table in Supabase
    const sb = window.supabaseClient || this.sb;
    if (sb) {
      try {
        const payload = {
          rate: rate,
          updated_at: new Date().toISOString()
        };
        const { error } = await sb
          .from('service_settings')
          .upsert({
            key: 'khr_rate',
            value: payload,
            description: 'Официальный/рыночный курс пересчета USD к KHR',
            updated_at: new Date().toISOString()
          }, { onConflict: 'key' });

        if (error) {
          console.warn('[Admin] Cloud sync khr_rate warning:', error.message);
          this.showToast(`✅ Курс сохранен ($1 = ${rate.toLocaleString('en-US')} ៛)`);
        } else {
          this.showToast(`✅ Курс обновлен и синхронизирован: $1 = ${rate.toLocaleString('en-US')} ៛`, 'success');
        }
      } catch (e) {
        console.warn('[Admin] Cloud sync khr_rate failed:', e);
        this.showToast(`✅ Курс обновлен: $1 = ${rate.toLocaleString('en-US')} ៛`);
      }
    } else {
      this.showToast(`✅ Курс обновлен: $1 = ${rate.toLocaleString('en-US')} ៛`);
    }
  }

  renderAppVersion() {
    const splashEl = document.getElementById('splashVersion');
    if (splashEl) splashEl.textContent = `v${APP_VERSION}`;
    const settingsVerEl = document.getElementById('settingsAppVersion');
    if (settingsVerEl) settingsVerEl.textContent = `v${APP_VERSION}`;
  }

  initSplashScreen() {
    const splash = document.getElementById('splashScreen');
    if (!splash) return;
    setTimeout(() => {
      splash.classList.add('hide');
    }, 600);
  }

  initElements() {
    // Header & Tech Settings
    this.headerCountBadge = document.getElementById('headerCountBadge');
    this.btnTechSettings = document.getElementById('btnTechSettings');

    // Section Views
    this.viewCatalog = document.getElementById('viewCatalog');
    this.viewOrders = document.getElementById('viewOrders');
    this.viewSettings = document.getElementById('viewSettings');

    // Bottom Navigation Elements
    this.navBtnCatalog = document.getElementById('navBtnCatalog');
    this.navBtnOrders = document.getElementById('navBtnOrders');
    this.navBtnSettings = document.getElementById('navBtnSettings');
    this.navBtnFabAdd = document.getElementById('navBtnFabAdd');

    // Catalog Mode Switcher Tabs (Categories vs All Products)
    this.adminHomeTabs = document.getElementById('adminHomeTabs');
    this.adminTabBtnCategories = document.getElementById('adminTabBtnCategories');
    this.adminTabBtnProducts = document.getElementById('adminTabBtnProducts');
    this.adminTabViewCategories = document.getElementById('adminTabViewCategories');
    this.adminTabViewProducts = document.getElementById('adminTabViewProducts');
    this.adminCategoryGrid = document.getElementById('adminCategoryGrid');

    // Legacy Navigation fallbacks
    this.navBtnAdd = document.getElementById('navBtnAdd');
    this.navBtnList = document.getElementById('navBtnList');
    this.viewAdd = document.getElementById('viewAdd');
    this.viewList = document.getElementById('viewList');

    // Stats & Dashboard
    this.statCategoriesRatio = document.getElementById('statCategoriesRatio');
    this.statDictCount = document.getElementById('statDictCount');
    this.statProductsCount = document.getElementById('statProductsCount');
    this.statDbCount = document.getElementById('statDbCount');
    this.statBadgeCore = document.getElementById('statBadgeCore');
    this.statBadgeDb = document.getElementById('statBadgeDb');
    this.statBadgeTotal = document.getElementById('statBadgeTotal');
    this.categoryStatsGrid = document.getElementById('categoryStatsGrid');
    this.recentList = document.getElementById('recentList');
    this.btnViewAllRecent = document.getElementById('btnViewAllRecent');

    // Add Modal Elements
    this.addModal = document.getElementById('addModal');
    this.addModalCloseBtn = document.getElementById('addModalCloseBtn');
    this.btnCancelAdd = document.getElementById('btnCancelAdd');
    this.productForm = document.getElementById('productForm');
    this.categoryChips = document.getElementById('categoryChips');
    this.fieldCategory = document.getElementById('fieldCategory');
    this.formChips = document.getElementById('formChips');
    this.fieldForm = document.getElementById('fieldForm');
    this.customFormWrap = document.getElementById('customFormWrap');
    this.fieldCustomForm = document.getElementById('fieldCustomForm');

    // Names, Lookup & Autocomplete
    this.fieldNameEn = document.getElementById('fieldNameEn');
    this.fieldNameRu = document.getElementById('fieldNameRu');
    this.fieldNameKh = document.getElementById('fieldNameKh');
    this.suggestionsEn = document.getElementById('suggestionsEn');
    this.suggestionsRu = document.getElementById('suggestionsRu');
    this.btnLookup = document.getElementById('btnLookup');
    this.lookupSpinner = document.getElementById('lookupSpinner');

    // Image & Notes
    this.imagePickerZone = document.getElementById('imagePickerZone');
    this.fieldImageFile = document.getElementById('fieldImageFile');
    this.imagePlaceholder = document.getElementById('imagePlaceholder');
    this.imagePreviewContainer = document.getElementById('imagePreviewContainer');
    this.imagePreview = document.getElementById('imagePreview');
    this.aiScanOverlay = document.getElementById('aiScanOverlay');
    this.btnRemovePhoto = document.getElementById('btnRemovePhoto');
    this.fieldImgUrl = document.getElementById('fieldImgUrl');
    this.fieldCurrency = document.getElementById('fieldCurrency');
    this.fieldPrice = document.getElementById('fieldPrice');
    this.fieldUnit = document.getElementById('fieldUnit');
    this.fieldAllowedUnitsContainer = document.getElementById('fieldAllowedUnitsContainer');
    this.priceHint = document.getElementById('priceHint');
    this.fieldDescription = document.getElementById('fieldDescription');
    this.fieldIsVisible = document.getElementById('fieldIsVisible');
    this.adminVisibilityFilter = document.getElementById('adminVisibilityFilter');

    this.createAllowedUnitsCtrl = null;
    if (this.fieldAllowedUnitsContainer && window.FreshMarketQtySelector && typeof window.FreshMarketQtySelector.renderConfig === 'function') {
      this.createAllowedUnitsCtrl = window.FreshMarketQtySelector.renderConfig(this.fieldAllowedUnitsContainer, {
        baseUnit: this.fieldUnit ? this.fieldUnit.value : '1_kg',
        category: normalizeCategoryToSlug(this.selectedCategory || (CATEGORIES[0] && CATEGORIES[0].id) || 'vegetables'),
        form: this.selectedForm || 'Целый'
      });
    }
    if (this.fieldUnit && this.createAllowedUnitsCtrl) {
      this.fieldUnit.addEventListener('change', () => {
        this.createAllowedUnitsCtrl.syncWithContext({ baseUnit: this.fieldUnit.value });
      });
    }

    // Settings Modal Elements
    this.btnSettings = document.getElementById('btnSettings');
    this.settingsModal = document.getElementById('settingsModal');
    this.settingsModalCloseBtn = document.getElementById('settingsModalCloseBtn');
    this.btnCancelSettings = document.getElementById('btnCancelSettings');
    this.settingsForm = document.getElementById('settingsForm');
    this.settingApiKey = document.getElementById('settingApiKey');
    this.settingModel = document.getElementById('settingModel');
    this.customModelWrap = document.getElementById('customModelWrap');
    this.settingCustomModel = document.getElementById('settingCustomModel');

    this.providerLocal = document.getElementById('providerLocal');
    this.providerSupabase = document.getElementById('providerSupabase');
    this.supabaseFieldsWrap = document.getElementById('supabaseFieldsWrap');
    this.settingSupabaseUrl = document.getElementById('settingSupabaseUrl');
    this.settingSupabaseKey = document.getElementById('settingSupabaseKey');
    this.btnTestSupabase = document.getElementById('btnTestSupabase');
    this.btnMigrateToSupabase = document.getElementById('btnMigrateToSupabase');

    this.settingCloudinaryName = document.getElementById('settingCloudinaryName');
    this.settingCloudinaryPreset = document.getElementById('settingCloudinaryPreset');
    this.settingCloudinaryFolder = document.getElementById('settingCloudinaryFolder');
    this.settingCloudinaryApiKey = document.getElementById('settingCloudinaryApiKey');
    this.btnTestCloudinary = document.getElementById('btnTestCloudinary');

    // Settings Backup & Import/Export Elements
    this.btnExportSettings = document.getElementById('btnExportSettings');
    this.btnImportSettings = document.getElementById('btnImportSettings');
    this.inputImportSettingsFile = document.getElementById('inputImportSettingsFile');
    this.btnCopySettingsClipboard = document.getElementById('btnCopySettingsClipboard');
    this.btnPasteSettingsClipboard = document.getElementById('btnPasteSettingsClipboard');

    // List Screen Elements
    this.searchInput = document.getElementById('searchInput');
    this.searchClearBtn = document.getElementById('searchClearBtn');
    this.categoryFilterPills = document.getElementById('categoryFilterPills');
    this.productsGrid = document.getElementById('productsGrid');
    this.adminProductsToolbar = document.getElementById('adminProductsToolbar');
    this.adminProductsCount = document.getElementById('adminProductsCount');
    this.adminLayoutSwitcher = document.getElementById('adminLayoutSwitcher');
    this.btnLayoutList = document.getElementById('btnLayoutList');
    this.btnLayoutGrid = document.getElementById('btnLayoutGrid');
    this.emptyState = document.getElementById('emptyState');
    this.btnEmptyGoAdd = document.getElementById('btnEmptyGoAdd');

    // Toast & Modals
    this.toastContainer = document.getElementById('toastContainer');
    this.editModal = document.getElementById('editModal');
    this.modalBody = document.getElementById('modalBody');
    this.modalCloseBtn = document.getElementById('modalCloseBtn');

    // Delete Confirm Modal
    this.deleteModal = document.getElementById('deleteModal');
    this.deleteModalCloseBtn = document.getElementById('deleteModalCloseBtn');
    this.deleteConfirmMsg = document.getElementById('deleteConfirmMsg');
    this.btnCancelDelete = document.getElementById('btnCancelDelete');
    this.btnConfirmDelete = document.getElementById('btnConfirmDelete');
    this.pendingDeleteId = null;
    this.pendingDeleteName = '';

    // Settings Draft Dictionary Elements
    this.settingsDictCountBadge = document.getElementById('settingsDictCountBadge');
    this.settingsDictSearchInput = document.getElementById('settingsDictSearchInput');
    this.settingsDictSearchClear = document.getElementById('settingsDictSearchClear');
    this.settingsDictList = document.getElementById('settingsDictList');
    this.dictFilterAll = document.getElementById('dictFilterAll');
    this.dictFilterCore = document.getElementById('dictFilterCore');
    this.dictFilterDb = document.getElementById('dictFilterDb');
    this.activeDictFilter = 'all';
    this.dictSearchQuery = '';

    // Dictionary Synchronization Elements
    this.dictSyncMatchBadge = document.getElementById('dictSyncMatchBadge');
    this.btnAuditConsistency = document.getElementById('btnAuditConsistency');
    this.btnSyncDbFromDict = document.getElementById('btnSyncDbFromDict');
    this.btnImportDictJson = document.getElementById('btnImportDictJson');
    this.inputImportDictJson = document.getElementById('inputImportDictJson');
    this.btnExportDictJson = document.getElementById('btnExportDictJson');
    this.dictSyncReportBox = document.getElementById('dictSyncReportBox');
    this.hasImportedCustomDictFile = false;

    // Currency Exchange Rate Elements
    this.settingKhrRate = document.getElementById('settingKhrRate');
    this.btnSaveKhrRate = document.getElementById('btnSaveKhrRate');
    this.khrRateBadge = document.getElementById('khrRateBadge');
    this.settingModalKhrRate = document.getElementById('settingModalKhrRate');

    // Service & Pricing Rules Elements
    this.settingServiceFeePercent = document.getElementById('settingServiceFeePercent');
    this.settingDeliveryFeeZone1 = document.getElementById('settingDeliveryFeeZone1');
    this.settingDeliveryFeeZone2 = document.getElementById('settingDeliveryFeeZone2');
    this.settingDeliveryFeeZone3 = document.getElementById('settingDeliveryFeeZone3');
    this.settingOrderCutoffTime = document.getElementById('settingOrderCutoffTime');
    this.settingOrderReopenTime = document.getElementById('settingOrderReopenTime');
    this.settingDeliveryStartTime = document.getElementById('settingDeliveryStartTime');
    this.settingDeliveryEndTime = document.getElementById('settingDeliveryEndTime');
    this.settingPaymentMethods = document.getElementById('settingPaymentMethods');
    this.serviceRulesBadge = document.getElementById('serviceRulesBadge');

    // Geo-Gate Access Control Elements
    this.settingGeoGateEnabled = document.getElementById('settingGeoGateEnabled');
    this.settingGeoGateRadius = document.getElementById('settingGeoGateRadius');
    this.settingGeoGateLat = document.getElementById('settingGeoGateLat');
    this.settingGeoGateLng = document.getElementById('settingGeoGateLng');
    this.geoGateBadge = document.getElementById('geoGateBadge');
    this.btnSaveGeoGate = document.getElementById('btnSaveGeoGate');
  }

  initEventListeners() {
    // Header Tech Settings (Gear button)
    if (this.btnTechSettings) {
      this.btnTechSettings.addEventListener('click', () => this.openSettingsModal());
    }

    // Bottom Navigation View switching
    if (this.navBtnCatalog) {
      this.navBtnCatalog.addEventListener('click', () => this.switchMainView('viewCatalog'));
    }
    if (this.navBtnOrders) {
      this.navBtnOrders.addEventListener('click', () => this.switchMainView('viewOrders'));
    }
    if (this.navBtnSettings) {
      this.navBtnSettings.addEventListener('click', () => this.switchMainView('viewSettings'));
    }

    // Initialize all Settings values from storage
    this.loadSettingsFormValues();

    // Currency Exchange Rate Controls
    if (this.settingKhrRate) {
      this.settingKhrRate.value = this.khrRate;
    }
    if (this.khrRateBadge) {
      this.khrRateBadge.textContent = `1$ = ${this.khrRate.toLocaleString('en-US')} ៛`;
    }
    if (this.btnSaveKhrRate && this.settingKhrRate) {
      this.btnSaveKhrRate.addEventListener('click', () => {
        const val = parseInt(this.settingKhrRate.value, 10);
        if (!isNaN(val) && val >= 1000 && val <= 10000) {
          this.saveKhrRate(val);
        } else {
          this.showToast('⚠️ Введите корректный курс (от 1000 до 10000 ៛)', 'warning');
        }
      });
    }

    // Geo-Gate Access Control Controls
    if (this.settingGeoGateEnabled) {
      this.settingGeoGateEnabled.addEventListener('change', () => {
        this.updateGeoGateBadgeUi();
      });
    }
    if (this.settingGeoGateRadius) {
      this.settingGeoGateRadius.addEventListener('input', () => {
        this.updateGeoGateBadgeUi();
      });
    }
    if (this.btnSaveGeoGate) {
      this.btnSaveGeoGate.addEventListener('click', () => {
        this.saveGeoGateSettings(true);
      });
    }

    // Catalog Segmented Tabs (Categories vs All Products)
    if (this.adminTabBtnCategories) {
      this.adminTabBtnCategories.addEventListener('click', () => this.setCatalogTab('categories'));
    }
    if (this.adminTabBtnProducts) {
      this.adminTabBtnProducts.addEventListener('click', () => this.setCatalogTab('products'));
    }

    // Product List Layout Switcher (1 Column vs 2 Columns)
    if (this.btnLayoutList) {
      this.btnLayoutList.addEventListener('click', () => this.setAdminLayout('grid-1'));
    }
    if (this.btnLayoutGrid) {
      this.btnLayoutGrid.addEventListener('click', () => this.setAdminLayout('grid-2'));
    }

    // Floating Action Button (FAB) Add Product
    if (this.navBtnFabAdd) {
      this.navBtnFabAdd.addEventListener('click', () => this.openAddModal());
    }
    if (this.btnEmptyGoAdd) {
      this.btnEmptyGoAdd.addEventListener('click', () => this.openAddModal());
    }

    // Legacy fallbacks
    if (this.navBtnAdd) {
      this.navBtnAdd.addEventListener('click', () => this.openAddModal());
    }
    if (this.navBtnList) {
      this.navBtnList.addEventListener('click', () => {
        this.switchMainView('viewCatalog');
        this.setCatalogTab('products');
      });
    }
    if (this.btnViewAllRecent) {
      this.btnViewAllRecent.addEventListener('click', () => {
        this.switchMainView('viewCatalog');
        this.setCatalogTab('products');
      });
    }

    // Draft Dictionary in Settings Events
    if (this.settingsDictSearchInput) {
      this.settingsDictSearchInput.addEventListener('input', (e) => {
        this.dictSearchQuery = e.target.value.trim().toLowerCase();
        if (this.settingsDictSearchClear) {
          this.settingsDictSearchClear.style.display = this.dictSearchQuery ? 'flex' : 'none';
        }
        this.renderSettingsDictionary();
      });
    }
    if (this.settingsDictSearchClear) {
      this.settingsDictSearchClear.addEventListener('click', () => {
        if (this.settingsDictSearchInput) {
          this.settingsDictSearchInput.value = '';
          this.dictSearchQuery = '';
          this.settingsDictSearchClear.style.display = 'none';
          this.renderSettingsDictionary();
        }
      });
    }
    const dictFilterBtns = [this.dictFilterAll, this.dictFilterCore, this.dictFilterDb];
    dictFilterBtns.forEach(btn => {
      if (btn) {
        btn.addEventListener('click', () => {
          dictFilterBtns.forEach(b => b && b.classList.remove('active'));
          btn.classList.add('active');
          this.activeDictFilter = btn.dataset.dictFilter || 'all';
          this.renderSettingsDictionary();
        });
      }
    });
    if (this.btnAuditConsistency) {
      this.btnAuditConsistency.addEventListener('click', () => this.auditDictionaryConsistency());
    }
    if (this.btnSyncDbFromDict) {
      this.btnSyncDbFromDict.addEventListener('click', () => this.syncDatabaseFromDictionary());
    }
    if (this.btnImportDictJson && this.inputImportDictJson) {
      this.btnImportDictJson.addEventListener('click', () => {
        this.inputImportDictJson.value = '';
        this.inputImportDictJson.click();
      });
      this.inputImportDictJson.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (file) {
          this.importDictionaryJson(file);
        }
      });
    }
    if (this.btnExportDictJson) {
      this.btnExportDictJson.addEventListener('click', () => this.exportDictionaryJson());
    }

    // Delete Modal Events
    this.deleteModalCloseBtn.addEventListener('click', () => this.closeDeleteModal());
    this.btnCancelDelete.addEventListener('click', () => this.closeDeleteModal());
    this.deleteModal.addEventListener('click', (e) => {
      if (e.target === this.deleteModal) this.closeDeleteModal();
    });
    this.btnConfirmDelete.addEventListener('click', () => this.executeDelete());

    // Close Add Modal
    this.addModalCloseBtn.addEventListener('click', () => {
      this.resetForm();
      this.closeAddModal();
    });
    if (this.btnCancelAdd) {
      this.btnCancelAdd.addEventListener('click', () => {
        this.resetForm();
        this.closeAddModal();
      });
    }
    this.addModal.addEventListener('click', (e) => {
      if (e.target === this.addModal) this.closeAddModal();
    });

    // Settings Modal Events
    if (this.btnSettings) {
      this.btnSettings.addEventListener('click', () => this.openSettingsModal());
    }
    if (this.settingsModalCloseBtn) {
      this.settingsModalCloseBtn.addEventListener('click', () => this.closeSettingsModal());
    }
    if (this.btnCancelSettings) {
      this.btnCancelSettings.addEventListener('click', () => this.closeSettingsModal());
    }
    if (this.settingsModal) {
      this.settingsModal.addEventListener('click', (e) => {
        if (e.target === this.settingsModal) this.closeSettingsModal();
      });
    }
    if (this.settingModel) {
      this.settingModel.addEventListener('change', () => this.toggleCustomModelInput());
    }
    if (this.btnTestSupabase) {
      this.btnTestSupabase.addEventListener('click', () => this.testSupabaseConnection());
    }
    if (this.btnMigrateToSupabase) {
      this.btnMigrateToSupabase.addEventListener('click', () => this.migrateLocalToSupabase());
    }
    if (this.btnTestCloudinary) {
      this.btnTestCloudinary.addEventListener('click', () => this.testCloudinaryConnection());
    }
    if (this.btnExportSettings) {
      this.btnExportSettings.addEventListener('click', () => this.exportSettings());
    }
    if (this.btnImportSettings) {
      this.btnImportSettings.addEventListener('click', () => this.inputImportSettingsFile?.click());
    }
    if (this.inputImportSettingsFile) {
      this.inputImportSettingsFile.addEventListener('change', (e) => this.handleSettingsFileImport(e));
    }
    if (this.btnCopySettingsClipboard) {
      this.btnCopySettingsClipboard.addEventListener('click', () => this.copySettingsToClipboard());
    }
    if (this.btnPasteSettingsClipboard) {
      this.btnPasteSettingsClipboard.addEventListener('click', () => this.pasteSettingsFromClipboard());
    }
    // Settings Accordion Sections
    const settingsSections = document.querySelectorAll('.settings-section');
    settingsSections.forEach((section) => {
      const header = section.querySelector('.settings-section-header');
      if (header) {
        header.addEventListener('click', () => {
          section.classList.toggle('is-collapsed');
        });
      }
    });
    if (this.settingsForm) {
      this.settingsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.saveSettings();
      });
    }

    // Lookup Button Click
    this.btnLookup.addEventListener('click', () => this.handleLookup());

    // Image picker click & change
    this.imagePickerZone.addEventListener('click', (e) => {
      if (e.target !== this.btnRemovePhoto) {
        this.fieldImageFile.click();
      }
    });

    this.fieldImageFile.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (file) {
        try {
          const base64 = await compressImage(file, 800, 0.75);
          this.setImagePreview(base64);
          // Automatically trigger Gemini Vision analysis
          this.analyzeImageWithGemini(base64);
        } catch (err) {
          this.showToast('Ошибка при загрузке фото');
        }
      }
    });

    this.btnRemovePhoto.addEventListener('click', (e) => {
      e.stopPropagation();
      this.clearImagePreview();
    });

    // Live Price Conversion Hint & Currency Switch in Add Modal
    if (this.fieldCurrency && this.fieldPrice && this.priceHint) {
      this.fieldCurrency.addEventListener('change', () => {
        const cur = this.fieldCurrency.value;
        const val = this.fieldPrice.value.trim();
        if (val !== '' && !isNaN(Number(val))) {
          const num = Number(val);
          if (cur === 'USD') {
            this.fieldPrice.value = (num / this.khrRate).toFixed(2);
            this.fieldPrice.step = '0.01';
            this.fieldPrice.placeholder = 'напр. 1.50';
          } else {
            this.fieldPrice.value = Math.round(num * this.khrRate);
            this.fieldPrice.step = '100';
            this.fieldPrice.placeholder = 'напр. 6000';
          }
        } else {
          if (cur === 'USD') {
            this.fieldPrice.step = '0.01';
            this.fieldPrice.placeholder = 'напр. 1.50';
          } else {
            this.fieldPrice.step = '100';
            this.fieldPrice.placeholder = 'напр. 6000';
          }
        }
        this.updatePriceHint(cur, this.fieldPrice.value.trim(), this.priceHint);
      });

      this.fieldPrice.addEventListener('input', () => {
        this.updatePriceHint(this.fieldCurrency.value, this.fieldPrice.value.trim(), this.priceHint);
      });
    }

    // Form Submit
    this.productForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleSubmit();
    });

    // Search input
    if (this.searchInput) {
      this.searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value.trim().toLowerCase();
        if (this.searchClearBtn) {
          this.searchClearBtn.style.display = this.searchQuery ? 'flex' : 'none';
        }
        if (this.searchQuery) {
          this.setCatalogTab('products');
        }
        this.renderProductsList();
      });
    }

    if (this.searchClearBtn) {
      this.searchClearBtn.addEventListener('click', () => {
        if (this.searchInput) {
          this.searchInput.value = '';
          this.searchQuery = '';
          this.searchClearBtn.style.display = 'none';
          this.searchInput.focus();
          this.renderProductsList();
        }
      });
    }

    // Edit Modal Close
    this.modalCloseBtn.addEventListener('click', () => {
      this.closeEditModal();
    });

    this.editModal.addEventListener('click', (e) => {
      if (e.target === this.editModal) {
        this.closeEditModal();
      }
    });
  }


  // ------------------------------------------------------------------------
  // Navigation & Modals
  // ------------------------------------------------------------------------
  switchMainView(viewId) {
    this.currentMainView = viewId;

    const views = {
      viewCatalog: this.viewCatalog,
      viewOrders: this.viewOrders,
      viewSettings: this.viewSettings
    };

    const navBtns = {
      viewCatalog: this.navBtnCatalog,
      viewOrders: this.navBtnOrders,
      viewSettings: this.navBtnSettings
    };

    Object.entries(views).forEach(([id, el]) => {
      if (el) {
        const isTarget = (id === viewId);
        el.style.display = isTarget ? 'flex' : 'none';
        el.classList.toggle('active', isTarget);
      }
    });

    Object.entries(navBtns).forEach(([id, btn]) => {
      if (btn) {
        btn.classList.toggle('active', id === viewId);
      }
    });

    // FAB Add button is only available within viewCatalog
    if (this.navBtnFabAdd) {
      this.navBtnFabAdd.style.display = (viewId === 'viewCatalog') ? 'flex' : 'none';
    }

    window.scrollTo({ top: 0, behavior: 'instant' });

    if (viewId === 'viewOrders') {
      if (window.adminAuth && typeof window.adminAuth.loadAdminOrders === 'function') {
        window.adminAuth.loadAdminOrders();
      }
    } else if (viewId === 'viewSettings') {
      this.loadSettingsFormValues();
      this.renderSettingsDictionary();
    } else if (viewId === 'viewCatalog') {
      this.renderCategoriesGrid();
      this.renderProductsList();
    }
  }

  setCatalogTab(tabName) {
    this.activeCatalogTab = tabName;
    if (this.adminTabBtnCategories) {
      this.adminTabBtnCategories.classList.toggle('active', tabName === 'categories');
    }
    if (this.adminTabBtnProducts) {
      this.adminTabBtnProducts.classList.toggle('active', tabName === 'products');
    }
    if (this.adminTabViewCategories) {
      this.adminTabViewCategories.style.display = (tabName === 'categories') ? 'block' : 'none';
    }
    if (this.adminTabViewProducts) {
      this.adminTabViewProducts.style.display = (tabName === 'products') ? 'block' : 'none';
    }
    if (tabName === 'categories') {
      this.renderCategoriesGrid();
    } else if (tabName === 'products') {
      this.renderProductsList();
    }
  }

  initLayoutSwitcher() {
    this.adminLayout = localStorage.getItem('freshmarket_admin_products_layout') || 'grid-2';
    this.applyAdminLayout(this.adminLayout);
  }

  setAdminLayout(layout) {
    this.adminLayout = layout;
    localStorage.setItem('freshmarket_admin_products_layout', layout);
    this.closeAllSwipes();
    this.applyAdminLayout(layout);
  }

  applyAdminLayout(layout) {
    if (this.productsGrid) {
      this.productsGrid.classList.remove('layout-grid-1', 'layout-grid-2');
      this.productsGrid.classList.add(layout === 'grid-1' ? 'layout-grid-1' : 'layout-grid-2');
    }
    if (this.btnLayoutGrid && this.btnLayoutList) {
      if (layout === 'grid-2') {
        this.btnLayoutGrid.classList.add('active');
        this.btnLayoutList.classList.remove('active');
      } else {
        this.btnLayoutList.classList.add('active');
        this.btnLayoutGrid.classList.remove('active');
      }
    }
  }

  renderCategoriesGrid() {
    if (!this.adminCategoryGrid) return;

    // Calculate count per category
    const counts = {};
    CATEGORIES.forEach((cat) => {
      counts[cat.name] = this.products.filter(
        (p) => p.category === cat.name || p.category === cat.id
      ).length;
    });

    this.adminCategoryGrid.innerHTML = CATEGORIES.map((cat) => {
      const count = counts[cat.name] || 0;
      const isActive = this.activeFilterCategory === cat.name ? 'active' : '';
      return `
        <div class="category-card ${isActive}" data-category="${cat.name}">
          ${count > 0 ? `<span class="cat-card-count">${count}</span>` : ''}
          <div class="cat-card-icon-wrap">
            ${cat.img ? `
              <img src="../${cat.img}" class="cat-card-brand-img" alt="${this.escapeHtml(cat.name)}" loading="lazy" />
            ` : `
              <span class="cat-card-icon">${cat.icon}</span>
            `}
          </div>
          <span class="cat-card-name">${this.escapeHtml(cat.name)}</span>
        </div>
      `;
    }).join('');

    this.adminCategoryGrid.querySelectorAll('.category-card').forEach((card) => {
      card.addEventListener('click', () => {
        const catName = card.dataset.category;
        this.activeFilterCategory = catName;
        this.updateActiveFilterPills();
        this.setCatalogTab('products');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  }

  // Backward-compatible alias for previous view switches
  switchView(viewId) {
    if (viewId === 'viewAdd') {
      this.openAddModal();
    } else {
      this.switchMainView('viewCatalog');
      this.setCatalogTab('products');
    }
  }

  openAddModal() {
    if (this.activeFilterCategory && this.activeFilterCategory !== 'all') {
      this.selectCategoryByName(this.activeFilterCategory);
    }
    this.addModal.style.display = 'flex';
    document.body.classList.add('modal-open');
  }

  closeAddModal() {
    this.addModal.style.display = 'none';
    this.checkModalOpenState();
  }

  closeEditModal() {
    this.editModal.style.display = 'none';
    if (this.modalBody) this.modalBody.innerHTML = '';
    this.editModalImageBase64 = '';
    this.checkModalOpenState();
  }

  checkModalOpenState() {
    const isAnyModalOpen = (this.addModal && this.addModal.style.display === 'flex') ||
      (this.editModal && this.editModal.style.display === 'flex') ||
      (this.deleteModal && this.deleteModal.style.display === 'flex');
    if (!isAnyModalOpen) {
      document.body.classList.remove('modal-open');
    }
  }

  // ------------------------------------------------------------------------
  // Form Setup & Chip Rendering
  // ------------------------------------------------------------------------
  renderCategoryChips() {
    this.categoryChips.innerHTML = '';
    CATEGORIES.forEach((cat, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `chip-btn ${index === 0 ? 'active' : ''}`;
      btn.dataset.category = cat.name;
      btn.dataset.id = cat.id;
      btn.innerHTML = `${cat.img ? `<img src="../${cat.img}" class="chip-brand-img" alt="${this.escapeHtml(cat.name)}" loading="lazy" />` : cat.icon} <span>${cat.name}</span>`;
      btn.addEventListener('click', () => {
        this.categoryChips.querySelectorAll('.chip-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.selectedCategory = cat.name;
        this.fieldCategory.value = cat.name;
        if (this.createAllowedUnitsCtrl) {
          this.createAllowedUnitsCtrl.syncWithContext({ category: cat.id });
        }
      });
      this.categoryChips.appendChild(btn);
    });
    this.fieldCategory.value = CATEGORIES[0].name;
  }

  renderFormChips() {
    this.formChips.innerHTML = '';
    FORMS.forEach((f, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `chip-btn ${index === 0 ? 'active' : ''}`;
      btn.textContent = f.label;
      btn.addEventListener('click', () => {
        this.formChips.querySelectorAll('.chip-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        if (f.id === 'custom') {
          this.customFormWrap.style.display = 'block';
          this.fieldCustomForm.focus();
          this.selectedForm = this.fieldCustomForm.value || 'Свой вариант';
        } else {
          this.customFormWrap.style.display = 'none';
          this.selectedForm = f.label;
        }
        this.fieldForm.value = this.selectedForm;
        if (this.createAllowedUnitsCtrl) {
          this.createAllowedUnitsCtrl.syncWithContext({ form: this.selectedForm });
        }
      });
      this.formChips.appendChild(btn);
    });

    this.fieldCustomForm.addEventListener('input', (e) => {
      this.selectedForm = e.target.value.trim() || 'Свой вариант';
      this.fieldForm.value = this.selectedForm;
    });

    this.fieldForm.value = FORMS[0].label;
  }

  renderCategoryFilterPills() {
    if (!this.categoryFilterPills) return;
    this.categoryFilterPills.innerHTML = '';

    const countMap = {};
    (this.products || []).forEach(p => {
      const cat = p.category;
      if (cat) {
        countMap[cat] = (countMap[cat] || 0) + 1;
      }
    });

    const totalCount = (this.products || []).length;

    // "All" Pill
    const allPill = document.createElement('button');
    allPill.type = 'button';
    allPill.className = `filter-pill ${this.activeFilterCategory === 'all' ? 'active' : ''}`;
    allPill.dataset.category = 'all';
    allPill.innerHTML = `
      <span class="category-name">Все</span>
      <span class="category-count">${totalCount}</span>
    `;
    allPill.addEventListener('click', () => {
      this.activeFilterCategory = 'all';
      this.updateActiveFilterPills();
      this.renderProductsList();
    });
    this.categoryFilterPills.appendChild(allPill);

    // Specific Category Pills
    CATEGORIES.forEach(cat => {
      const count = (countMap[cat.name] || 0) + (countMap[cat.id] || 0);
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = `filter-pill ${this.activeFilterCategory === cat.name ? 'active' : ''}`;
      pill.dataset.category = cat.name;
      pill.innerHTML = `
        <span class="category-name">${this.escapeHtml(cat.name)}</span>
        <span class="category-count">${count}</span>
      `;
      pill.addEventListener('click', () => {
        this.activeFilterCategory = cat.name;
        this.updateActiveFilterPills();
        this.renderProductsList();
      });
      this.categoryFilterPills.appendChild(pill);
    });
  }

  updateActiveFilterPills() {
    if (!this.categoryFilterPills) return;
    const pills = this.categoryFilterPills.querySelectorAll('.filter-pill');
    pills.forEach(pill => {
      if (pill.dataset.category === this.activeFilterCategory) {
        pill.classList.add('active');
      } else {
        pill.classList.remove('active');
      }
    });
  }

  // ------------------------------------------------------------------------
  // Image handling
  // ------------------------------------------------------------------------
  setImagePreview(base64) {
    this.currentImageBase64 = base64;
    this.fieldImgUrl.value = base64;
    this.imagePreview.src = base64;
    this.imagePlaceholder.style.display = 'none';
    this.imagePreviewContainer.style.display = 'block';
  }

  clearImagePreview() {
    this.currentImageBase64 = '';
    this.fieldImgUrl.value = '';
    this.imagePreview.src = '';
    this.fieldImageFile.value = '';
    this.imagePlaceholder.style.display = 'flex';
    this.imagePreviewContainer.style.display = 'none';
    if (this.aiScanOverlay) {
      this.aiScanOverlay.style.display = 'none';
    }
  }

  // ------------------------------------------------------------------------
  // ------------------------------------------------------------------------
  // Settings (Gemini API, Supabase, Cloudinary, Backup)
  // ------------------------------------------------------------------------
  loadSettingsFormValues() {
    // 1. Initial defaults from memory/cache or fallback
    const aiConfig = this.cachedAdminSettings?.ai || {};
    const storageConfig = this.cachedAdminSettings?.storage || {};
    const cloudinaryConfig = this.cachedAdminSettings?.cloudinary || {};

    const savedModel = aiConfig.model || localStorage.getItem('freshmarket_gemini_model') || 'gemini-2.5-flash';
    const customModel = aiConfig.customModel || localStorage.getItem('freshmarket_gemini_custom_model') || '';

    if (this.settingModel) {
      this.settingModel.value = ALLOWED_GEMINI_MODELS.includes(savedModel) ? savedModel : 'custom';
    }
    if (this.settingCustomModel) {
      this.settingCustomModel.value = customModel || (savedModel === 'custom' ? '' : savedModel);
    }
    this.toggleCustomModelInput();

    const aiBadge = document.getElementById('aiStatusBadge');
    if (aiBadge) {
      aiBadge.textContent = 'Edge Function';
      aiBadge.className = 'badge badge-primary';
    }

    // Storage Provider
    const provider = storageConfig.provider || localStorage.getItem('freshmarket_storage_provider') || 'supabase';
    const supabaseUrl = localStorage.getItem('freshmarket_supabase_url') || '';
    const supabaseKey = localStorage.getItem('freshmarket_supabase_key') || '';

    if (this.providerLocal) this.providerLocal.checked = (provider === 'local');
    if (this.providerSupabase) this.providerSupabase.checked = (provider === 'supabase');
    if (this.settingSupabaseUrl) this.settingSupabaseUrl.value = supabaseUrl;
    if (this.settingSupabaseKey) this.settingSupabaseKey.value = supabaseKey;

    const sbBadge = document.getElementById('supabaseProviderBadge');
    if (sbBadge) {
      sbBadge.textContent = provider === 'supabase' ? 'Supabase' : 'IndexedDB';
      sbBadge.className = `badge ${provider === 'supabase' ? 'badge-primary' : 'badge-gray'}`;
    }

    // Cloudinary
    const cloudName = cloudinaryConfig.cloudName || localStorage.getItem('freshmarket_cloudinary_cloud_name') || '';
    const preset = cloudinaryConfig.preset || cloudinaryConfig.uploadPreset || localStorage.getItem('freshmarket_cloudinary_preset') || '';
    const folder = cloudinaryConfig.folder || localStorage.getItem('freshmarket_cloudinary_folder') || 'freshmarket';
    const cloudApiKey = cloudinaryConfig.apiKey || localStorage.getItem('freshmarket_cloudinary_api_key') || '';

    if (this.settingCloudinaryName) this.settingCloudinaryName.value = cloudName;
    if (this.settingCloudinaryPreset) this.settingCloudinaryPreset.value = preset;
    if (this.settingCloudinaryFolder) this.settingCloudinaryFolder.value = folder;
    if (this.settingCloudinaryApiKey) this.settingCloudinaryApiKey.value = cloudApiKey;

    // Currency Rate
    const rateInput = document.getElementById('settingKhrRate');
    if (rateInput) rateInput.value = this.khrRate;
    if (this.khrRateBadge) this.khrRateBadge.textContent = `1$ = ${this.khrRate.toLocaleString('en-US')} ៛`;

    // 2. Load cloud settings (service_settings and admin_settings via Edge Function)
    this.loadCloudServiceSettings();
  }

  async loadCloudServiceSettings() {
    const sb = window.supabaseClient || this.sb;
    if (!sb) return;
    try {
      // 1. Fetch public service settings (khr_rate, service_rules)
      const { data: serviceData, error: serviceErr } = await sb
        .from('service_settings')
        .select('key, value');

      if (!serviceErr && Array.isArray(serviceData)) {
        for (const row of serviceData) {
          if (row.key === 'khr_rate' && row.value) {
            const rate = typeof row.value === 'object' ? Number(row.value.rate) : Number(row.value);
            if (!isNaN(rate) && rate >= 1000 && rate <= 10000) {
              this.khrRate = rate;
              localStorage.setItem('freshmarket_khr_rate', String(rate));
              const rateInput = document.getElementById('settingKhrRate');
              if (rateInput) rateInput.value = rate;
              if (this.khrRateBadge) this.khrRateBadge.textContent = `1$ = ${rate.toLocaleString('en-US')} ៛`;
              if (this.fieldPrice && this.priceHint) {
                this.updatePriceHint(this.fieldCurrency?.value || 'KHR', this.fieldPrice.value.trim(), this.priceHint);
              }
            }
          } else if (row.key === 'service_rules' && row.value) {
            const rules = row.value;
            if (this.settingServiceFeePercent && rules.service_fee_percent !== undefined) {
              this.settingServiceFeePercent.value = rules.service_fee_percent;
            }
            if (rules.zones) {
              if (this.settingDeliveryFeeZone1 && rules.zones.zone_1 !== undefined) {
                this.settingDeliveryFeeZone1.value = rules.zones.zone_1;
              }
              if (this.settingDeliveryFeeZone2 && rules.zones.zone_2 !== undefined) {
                this.settingDeliveryFeeZone2.value = rules.zones.zone_2;
              }
              if (this.settingDeliveryFeeZone3 && rules.zones.zone_3 !== undefined) {
                this.settingDeliveryFeeZone3.value = rules.zones.zone_3;
              }
            }
            if (this.settingOrderCutoffTime && rules.cutoff_time) {
              this.settingOrderCutoffTime.value = rules.cutoff_time;
            }
            if (this.settingOrderReopenTime && rules.reopen_time) {
              this.settingOrderReopenTime.value = rules.reopen_time;
            }
            window.FreshMarketActiveServiceRules = rules;
            window.dispatchEvent(new CustomEvent('freshmarket:servicerules', { detail: rules }));
            if (rules.delivery_window) {
              if (this.settingDeliveryStartTime && rules.delivery_window.start) {
                this.settingDeliveryStartTime.value = rules.delivery_window.start;
              }
              if (this.settingDeliveryEndTime && rules.delivery_window.end) {
                this.settingDeliveryEndTime.value = rules.delivery_window.end;
              }
            }
            if (this.settingPaymentMethods && rules.payment_methods) {
              this.settingPaymentMethods.value = rules.payment_methods;
            }
            if (this.serviceRulesBadge) {
              this.serviceRulesBadge.textContent = `${rules.service_fee_percent || 10}% / Зоны`;
            }
          } else if (row.key === 'geo_gate' && row.value && typeof row.value === 'object') {
            const g = row.value;
            if (this.settingGeoGateEnabled && typeof g.enabled === 'boolean') {
              this.settingGeoGateEnabled.checked = g.enabled;
            }
            if (this.settingGeoGateRadius && g.radius_km !== undefined) {
              this.settingGeoGateRadius.value = g.radius_km;
            }
            if (this.settingGeoGateLat && g.center_lat !== undefined) {
              this.settingGeoGateLat.value = g.center_lat;
            }
            if (this.settingGeoGateLng && g.center_lng !== undefined) {
              this.settingGeoGateLng.value = g.center_lng;
            }
            this.updateGeoGateBadgeUi();
            if (window.FreshMarketGeoGate && typeof window.FreshMarketGeoGate.applyConfig === 'function') {
              window.FreshMarketGeoGate.applyConfig(g);
            }
          }
        }
      }

      // 2. Fetch private admin settings directly from admin_settings table (protected by RLS is_admin())
      let adminSettings = null;
      try {
        const { data: tableData, error: tableErr } = await sb
          .from('admin_settings')
          .select('key, value');
        if (!tableErr && Array.isArray(tableData) && tableData.length > 0) {
          adminSettings = {};
          for (const r of tableData) {
            adminSettings[r.key] = r.value;
          }
        }
      } catch (err) {
        console.debug('[Admin] Could not fetch admin_settings from database:', err);
      }

      if (adminSettings) {
        this.cachedAdminSettings = adminSettings;
        if (adminSettings.ai) {
          const ai = adminSettings.ai;
          if (this.settingModel && ai.model) {
            this.settingModel.value = ALLOWED_GEMINI_MODELS.includes(ai.model) ? ai.model : 'custom';
          }
          if (this.settingCustomModel && ai.customModel !== undefined) {
            this.settingCustomModel.value = ai.customModel;
          }
          this.toggleCustomModelInput();
        }

        if (adminSettings.storage) {
          const prov = adminSettings.storage.provider || 'supabase';
          if (this.providerLocal) this.providerLocal.checked = (prov === 'local');
          if (this.providerSupabase) this.providerSupabase.checked = (prov === 'supabase');
          const sbBadge = document.getElementById('supabaseProviderBadge');
          if (sbBadge) {
            sbBadge.textContent = prov === 'supabase' ? 'Supabase' : 'IndexedDB';
            sbBadge.className = `badge ${prov === 'supabase' ? 'badge-primary' : 'badge-gray'}`;
          }
        }

        if (adminSettings.cloudinary) {
          const c = adminSettings.cloudinary;
          if (this.settingCloudinaryName && c.cloudName !== undefined) this.settingCloudinaryName.value = c.cloudName;
          if (this.settingCloudinaryPreset && (c.preset !== undefined || c.uploadPreset !== undefined)) {
            this.settingCloudinaryPreset.value = c.preset || c.uploadPreset || '';
          }
          if (this.settingCloudinaryFolder && c.folder !== undefined) this.settingCloudinaryFolder.value = c.folder;
          if (this.settingCloudinaryApiKey && c.apiKey !== undefined) this.settingCloudinaryApiKey.value = c.apiKey;
        }

        // Clean up legacy sensitive keys from localStorage
        this.cleanSensitiveLocalStorage();
      }
    } catch (e) {
      console.debug('[Admin] Could not fetch settings from cloud:', e);
    }
  }

  cleanSensitiveLocalStorage() {
    try {
      localStorage.removeItem('freshmarket_cloudinary_api_key');
      localStorage.removeItem('freshmarket_cloudinary_cloud_name');
      localStorage.removeItem('freshmarket_cloudinary_preset');
      localStorage.removeItem('freshmarket_cloudinary_folder');
      localStorage.removeItem('freshmarket_gemini_model');
      localStorage.removeItem('freshmarket_gemini_custom_model');
      localStorage.removeItem('freshmarket_storage_provider');
    } catch (_) { }
  }

  openSettingsModal(isTriggeredByPhoto = false) {
    this.switchMainView('viewSettings');
    this.loadSettingsFormValues();

    if (isTriggeredByPhoto) {
      const aiSection = document.getElementById('settingsSectionAi');
      if (aiSection && aiSection.classList.contains('is-collapsed')) {
        aiSection.classList.remove('is-collapsed');
      }
      this.showToast('ℹ️ Проверьте настройки модели Gemini Vision');
    }
  }

  closeSettingsModal() {
    this.switchMainView('viewCatalog');
  }

  toggleCustomModelInput() {
    const modelEl = this.settingModel || document.getElementById('settingModel');
    const wrapEl = this.customModelWrap || document.getElementById('customModelWrap');
    if (modelEl && wrapEl) {
      wrapEl.style.display = (modelEl.value === 'custom') ? 'block' : 'none';
    }
  }

  updateGeoGateBadgeUi() {
    if (!this.geoGateBadge) return;
    const enabled = this.settingGeoGateEnabled ? Boolean(this.settingGeoGateEnabled.checked) : true;
    const radiusVal = parseFloat(this.settingGeoGateRadius?.value || '12');
    const radius = Number.isFinite(radiusVal) && radiusVal > 0 ? radiusVal : 12;
    this.geoGateBadge.textContent = enabled ? `Вкл • ${radius} км` : 'Выкл';
    this.geoGateBadge.className = `badge ${enabled ? 'badge-success' : 'badge-gray'}`;
  }

  async saveGeoGateSettings(showFeedback = true) {
    const sb = window.supabaseClient || this.sb;
    const enabled = this.settingGeoGateEnabled ? Boolean(this.settingGeoGateEnabled.checked) : true;
    const radiusKm = parseFloat(this.settingGeoGateRadius?.value || '12');
    const centerLat = parseFloat(this.settingGeoGateLat?.value || '10.6120');
    const centerLng = parseFloat(this.settingGeoGateLng?.value || '104.1780');

    if (!Number.isFinite(radiusKm) || radiusKm < 1 || radiusKm > 500) {
      if (showFeedback) this.showToast('⚠️ Укажите корректный радиус от 1 до 500 км', 'warning');
      return false;
    }
    if (!Number.isFinite(centerLat) || centerLat < -90 || centerLat > 90 || !Number.isFinite(centerLng) || centerLng < -180 || centerLng > 180) {
      if (showFeedback) this.showToast('⚠️ Укажите корректные координаты центра (Lat / Lng)', 'warning');
      return false;
    }

    const payload = {
      enabled,
      center_lat: Number(centerLat.toFixed(6)),
      center_lng: Number(centerLng.toFixed(6)),
      radius_km: Number(radiusKm.toFixed(2)),
      updated_at: new Date().toISOString()
    };

    this.updateGeoGateBadgeUi();
    if (window.FreshMarketGeoGate && typeof window.FreshMarketGeoGate.applyConfig === 'function') {
      window.FreshMarketGeoGate.applyConfig(payload);
    }

    if (!sb) {
      if (showFeedback) this.showToast('⚠️ Supabase не подключен', 'warning');
      return false;
    }

    try {
      const { error } = await sb
        .from('service_settings')
        .upsert({
          key: 'geo_gate',
          value: payload,
          description: 'Ограничение доступа к витрине по геолокации (центр зоны и максимальный радиус в км)',
          updated_at: new Date().toISOString()
        }, { onConflict: 'key' });

      if (error) {
        console.warn('[Admin] Failed to save geo_gate to service_settings:', error);
        if (showFeedback) this.showToast('❌ Не удалось сохранить настройки Geo-Gate', 'error');
        return false;
      }

      if (showFeedback) {
        this.showToast(
          enabled
            ? `✅ Geo-Gate включён (радиус ${payload.radius_km} км)`
            : '✅ Geo-Gate отключён — витрина открыта без гео-ограничения',
          'success'
        );
      }
      return true;
    } catch (err) {
      console.warn('[Admin] geo_gate upsert exception:', err);
      if (showFeedback) this.showToast('❌ Ошибка сохранения настроек Geo-Gate', 'error');
      return false;
    }
  }

  async saveSettings() {
    const sb = window.supabaseClient || this.sb;

    // 1. Currency Exchange Rate (USD -> KHR)
    const rateInput = document.getElementById('settingKhrRate');
    if (rateInput && rateInput.value) {
      const rateVal = parseInt(rateInput.value, 10);
      if (!isNaN(rateVal) && rateVal >= 1000 && rateVal <= 10000) {
        await this.saveKhrRate(rateVal);
      }
    }

    // 1.5. Geo-Gate Access Control (Public -> service_settings)
    await this.saveGeoGateSettings(false);

    // 2. Service & Pricing Rules (Public -> service_settings)
    const serviceFeePercent = Number(parseFloat(this.settingServiceFeePercent?.value || 10).toFixed(2));
    const feeZone1 = Number(parseFloat(this.settingDeliveryFeeZone1?.value || 1.00).toFixed(2));
    const feeZone2 = Number(parseFloat(this.settingDeliveryFeeZone2?.value || 2.00).toFixed(2));
    const feeZone3 = Number(parseFloat(this.settingDeliveryFeeZone3?.value || 3.50).toFixed(2));
    const cutoffTime = this.settingOrderCutoffTime?.value || '23:00';
    const reopenTime = this.settingOrderReopenTime?.value || '05:00';
    const deliveryStart = this.settingDeliveryStartTime?.value || '09:00';
    const deliveryEnd = this.settingDeliveryEndTime?.value || '12:00';
    const paymentMethods = (this.settingPaymentMethods?.value || 'Наличные или перевод по факту доставки').trim();

    const serviceRules = {
      service_fee_percent: serviceFeePercent,
      zones: {
        zone_1: feeZone1,
        zone_2: feeZone2,
        zone_3: feeZone3
      },
      cutoff_time: cutoffTime,
      reopen_time: reopenTime,
      delivery_window: {
        start: deliveryStart,
        end: deliveryEnd
      },
      payment_methods: paymentMethods,
      updated_at: new Date().toISOString()
    };
    window.FreshMarketActiveServiceRules = serviceRules;
    window.dispatchEvent(new CustomEvent('freshmarket:servicerules', { detail: serviceRules }));

    if (sb) {
      try {
        const { error: rulesErr } = await sb
          .from('service_settings')
          .upsert({
            key: 'service_rules',
            value: serviceRules,
            description: 'Глобальные тарифы комиссий, зон доставки и график работы сервиса',
            updated_at: new Date().toISOString()
          }, { onConflict: 'key' });

        if (rulesErr) {
          console.warn('[Admin] Failed to save service_rules to service_settings:', rulesErr);
        } else {
          if (this.serviceRulesBadge) {
            this.serviceRulesBadge.textContent = `${serviceFeePercent}% / Зоны`;
          }
        }
      } catch (err) {
        console.warn('[Admin] service_rules upsert exception:', err);
      }
    }

    // 3. Admin Integration Settings (Private -> Edge Function / admin_settings)
    const model = this.settingModel ? this.settingModel.value : 'gemini-2.5-flash';
    const customModel = this.settingCustomModel ? this.settingCustomModel.value.trim() : '';
    const provider = this.providerSupabase && this.providerSupabase.checked ? 'supabase' : 'local';
    const cloudName = this.settingCloudinaryName ? this.settingCloudinaryName.value.trim() : '';
    const preset = this.settingCloudinaryPreset ? this.settingCloudinaryPreset.value.trim() : '';
    const folder = this.settingCloudinaryFolder ? this.settingCloudinaryFolder.value.trim() : 'freshmarket';
    const cloudApiKey = this.settingCloudinaryApiKey ? this.settingCloudinaryApiKey.value.trim() : '';

    const adminSettings = {
      ai: {
        model,
        customModel: model === 'custom' ? customModel : ''
      },
      storage: {
        provider
      },
      cloudinary: {
        cloudName,
        preset,
        folder,
        apiKey: cloudApiKey
      }
    };
    this.cachedAdminSettings = adminSettings;

    if (sb) {
      try {
        const upsertRows = Object.entries(adminSettings).map(([k, v]) => ({
          key: k,
          value: v,
          updated_at: new Date().toISOString()
        }));
        const { error: adminErr } = await sb.from('admin_settings').upsert(upsertRows, { onConflict: 'key' });
        if (adminErr) {
          console.warn('[Admin] admin_settings direct upsert warning:', adminErr);
        }
      } catch (e) {
        console.warn('[Admin] admin_settings direct upsert exception:', e);
      }
    }

    // 4. Clean up sensitive keys from localStorage
    this.cleanSensitiveLocalStorage();

    // Re-initialize storage adapter
    storage = getActiveStorage();

    this.showToast('✅ Все параметры и правила сервиса сохранены', 'success');

    // Reload catalog with active storage provider
    await this.loadData();
  }

  setSupabaseStatus(type, message) {
    const box = document.getElementById('supabaseStatusBox');
    const dot = document.getElementById('supabaseStatusDot');
    const text = document.getElementById('supabaseStatusText');
    if (!box || !dot || !text) return;

    box.className = `settings-status-box status-${type}`;
    dot.className = `status-dot status-${type}`;
    text.textContent = message;
  }

  setCloudinaryStatus(type, message) {
    const box = document.getElementById('cloudinaryStatusBox');
    const dot = document.getElementById('cloudinaryStatusDot');
    const text = document.getElementById('cloudinaryStatusText');
    if (!box || !dot || !text) return;

    box.className = `settings-status-box status-${type}`;
    dot.className = `status-dot status-${type}`;
    text.textContent = message;
  }

  async testSupabaseConnection() {
    const supabaseUrl = (this.settingSupabaseUrl?.value || localStorage.getItem('freshmarket_supabase_url') || '').trim();
    const supabaseKey = (this.settingSupabaseKey?.value || localStorage.getItem('freshmarket_supabase_key') || '').trim();

    if (!supabaseUrl || !supabaseKey) {
      this.setSupabaseStatus('error', 'Ошибка: заполните поля URL и Anon Key выше');
      this.showToast('⚠️ Введите Supabase URL и Anon Key');
      return;
    }
    if (!isValidSupabaseUrl(supabaseUrl)) {
      this.setSupabaseStatus('error', 'Ошибка: укажите корректный URL проекта (*.supabase.co)');
      this.showToast('⚠️ Некорректный URL Supabase (*.supabase.co)');
      return;
    }

    const btn = document.getElementById('btnTestSupabase');
    if (btn) btn.classList.add('loading');
    this.setSupabaseStatus('loading', 'Проверка соединения с базой данных Supabase...');

    try {
      this.showToast('⏳ Проверяем подключение к Supabase...');
      const sb = new SupabaseAdapter(supabaseUrl, supabaseKey);
      await sb.testConnection();
      this.setSupabaseStatus('success', 'Подключение успешно! Таблица "products" доступна.');
      this.showToast('✅ Успешное подключение к таблице products в Supabase!');
    } catch (e) {
      console.error(e);
      this.setSupabaseStatus('error', `Ошибка: ${e.message}`);
      this.showToast(`❌ Supabase: ${e.message}`);
    } finally {
      if (btn) btn.classList.remove('loading');
    }
  }

  async migrateLocalToSupabase() {
    const supabaseUrl = (this.settingSupabaseUrl?.value || localStorage.getItem('freshmarket_supabase_url') || '').trim();
    const supabaseKey = (this.settingSupabaseKey?.value || localStorage.getItem('freshmarket_supabase_key') || '').trim();

    if (!supabaseUrl || !supabaseKey) {
      this.setSupabaseStatus('error', 'Ошибка: укажите URL и Anon Key перед миграцией');
      this.showToast('⚠️ Укажите URL и Anon Key Supabase');
      return;
    }
    if (!isValidSupabaseUrl(supabaseUrl)) {
      this.setSupabaseStatus('error', 'Ошибка: укажите корректный URL проекта (*.supabase.co)');
      this.showToast('⚠️ Некорректный URL Supabase (*.supabase.co)');
      return;
    }

    const sb = new SupabaseAdapter(supabaseUrl, supabaseKey);
    const btn = document.getElementById('btnMigrateToSupabase');
    if (btn) btn.classList.add('loading');
    this.setSupabaseStatus('loading', 'Миграция локальных продуктов в Supabase...');

    try {
      this.showToast('⏳ Проверяем базу Supabase...');
      const existingInSupabase = await sb.getAll();
      const existingIds = new Set(existingInSupabase.map(p => p.id));
      const existingNames = new Set(existingInSupabase.map(p => (p.name_en || '').toLowerCase().trim()));

      const localProducts = await new LocalStorageAdapter().getAll();
      if (!localProducts || localProducts.length === 0) {
        this.setSupabaseStatus('idle', 'В локальном хранилище нет продуктов для переноса');
        this.showToast('ℹ️ В локальном хранилище нет продуктов для переноса');
        return;
      }

      let insertedCount = 0;
      let skippedCount = 0;

      for (const prod of localProducts) {
        const nameNorm = (prod.name_en || '').toLowerCase().trim();
        // Check for duplicates by ID or English name
        if (existingIds.has(prod.id) || existingNames.has(nameNorm)) {
          skippedCount++;
          continue;
        }

        let finalImgUrl = prod.img_url || '';
        // If image is base64 and Cloudinary is configured, upload to Cloudinary
        if (finalImgUrl && finalImgUrl.startsWith('data:') && CloudinaryService.isConfigured()) {
          try {
            finalImgUrl = await CloudinaryService.upload(finalImgUrl);
          } catch (imgErr) {
            console.warn('Cloudinary upload during migration failed, keeping base64:', imgErr);
          }
        }

        await sb.create({
          id: prod.id,
          category: prod.category || 'Овощи',
          name_en: prod.name_en || '',
          name_ru: prod.name_ru || '',
          name_kh: prod.name_kh || '',
          form: prod.form || 'Целый',
          description: prod.description || '',
          img_url: finalImgUrl,
          created_at: prod.created_at || new Date().toISOString()
        });

        insertedCount++;
      }

      this.setSupabaseStatus('success', `Миграция завершена: ${insertedCount} добавлено, ${skippedCount} пропущено (дубликаты).`);
      this.showToast(`✅ Перенесено: ${insertedCount} продуктов (${skippedCount} пропущено как дубликаты)`);

      if (localStorage.getItem('freshmarket_storage_provider') === 'supabase') {
        await this.loadData();
      }
    } catch (err) {
      console.error('Migration error:', err);
      this.setSupabaseStatus('error', `Ошибка миграции: ${err.message}`);
      this.showToast(`❌ Ошибка миграции: ${err.message}`);
    } finally {
      if (btn) btn.classList.remove('loading');
    }
  }

  async testCloudinaryConnection() {
    const cloudName = (this.settingCloudinaryName?.value || localStorage.getItem('freshmarket_cloudinary_cloud_name') || '').trim();
    const uploadPreset = (this.settingCloudinaryPreset?.value || localStorage.getItem('freshmarket_cloudinary_preset') || '').trim();
    const folder = (this.settingCloudinaryFolder?.value || localStorage.getItem('freshmarket_cloudinary_folder') || 'freshmarket').trim();
    const cloudApiKey = (this.settingCloudinaryApiKey?.value || localStorage.getItem('freshmarket_cloudinary_api_key') || '').trim();

    if (!cloudName || !uploadPreset) {
      this.setCloudinaryStatus('error', 'Ошибка: заполните Cloud Name и Upload Preset выше');
      this.showToast('⚠️ Введите Cloud Name и Upload Preset');
      return;
    }

    const btn = document.getElementById('btnTestCloudinary');
    if (btn) btn.classList.add('loading');
    this.setCloudinaryStatus('loading', 'Тестирование загрузки тестового изображения...');

    try {
      this.showToast('⏳ Тестируем Cloudinary...');
      const testPixel = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

      const formData = new FormData();
      formData.append('file', testPixel);
      formData.append('upload_preset', uploadPreset);
      if (folder) formData.append('folder', folder);

      const res = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`, {
        method: 'POST',
        body: formData
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        let detail = err.error?.message || `Статус ${res.status} ${res.statusText}`;
        if (detail.includes('Signing') || detail.includes('unsigned')) {
          detail += ' (Убедитесь, что пресет переключен в Signing Mode: Unsigned)';
        }
        throw new Error(detail);
      }

      const uploadResult = await res.json();
      const testPublicId = uploadResult.public_id;

      // Test deletion via Supabase Edge Function
      this.setCloudinaryStatus('loading', 'Загрузка успешна! Тестируем удаление через Edge Function...');
      if (cloudApiKey) localStorage.setItem('freshmarket_cloudinary_api_key', cloudApiKey);
      localStorage.setItem('freshmarket_cloudinary_cloud_name', cloudName);

      try {
        await CloudinaryService.delete(testPublicId);
        this.setCloudinaryStatus('success', 'Cloudinary настроен полностью! Загрузка и удаление работают корректно.');
        this.showToast('✅ Cloudinary: загрузка и удаление работают!');
      } catch (delErr) {
        this.setCloudinaryStatus('warning', `Загрузка успешна, но удаление не сработало (${delErr.message}). Убедитесь, что настроена Edge Function cloudinary-destroy.`);
        this.showToast(`⚠️ Cloudinary удаление: ${delErr.message}`);
      }
    } catch (e) {
      console.error(e);
      this.setCloudinaryStatus('error', `Ошибка: ${e.message}`);
      this.showToast(`❌ Ошибка Cloudinary: ${e.message}`);
    } finally {
      if (btn) btn.classList.remove('loading');
    }
  }

  // ------------------------------------------------------------------------
  // Settings Backup: Export, Import, Clipboard Sync
  // ------------------------------------------------------------------------
  setBackupStatus(type, message) {
    const box = document.getElementById('backupStatusBox');
    const dot = document.getElementById('backupStatusDot');
    const text = document.getElementById('backupStatusText');
    if (!box || !dot || !text) return;

    box.style.display = 'flex';
    box.className = `settings-status-box status-${type}`;
    dot.className = `status-dot status-${type}`;
    text.textContent = message;
  }

  collectSettingsPayload() {
    return {
      app: window.FreshMarketBrand?.current?.name || 'Riper',
      version: APP_VERSION,
      exportedAt: new Date().toISOString(),
      settings: {
        gemini: {
          model: this.settingModel?.value || localStorage.getItem('freshmarket_gemini_model') || 'gemini-2.5-flash',
          customModel: (this.settingCustomModel?.value || localStorage.getItem('freshmarket_gemini_custom_model') || '').trim()
        },
        supabase: {
          provider: (this.providerSupabase && this.providerSupabase.checked ? 'supabase' : (localStorage.getItem('freshmarket_storage_provider') || 'supabase')),
          url: (this.settingSupabaseUrl?.value || localStorage.getItem('freshmarket_supabase_url') || '').trim(),
          anonKey: (this.settingSupabaseKey?.value || localStorage.getItem('freshmarket_supabase_key') || '').trim()
        },
        cloudinary: {
          cloudName: (this.settingCloudinaryName?.value || localStorage.getItem('freshmarket_cloudinary_cloud_name') || '').trim(),
          preset: (this.settingCloudinaryPreset?.value || localStorage.getItem('freshmarket_cloudinary_preset') || '').trim(),
          folder: (this.settingCloudinaryFolder?.value || localStorage.getItem('freshmarket_cloudinary_folder') || 'freshmarket').trim(),
          apiKey: (this.settingCloudinaryApiKey?.value || localStorage.getItem('freshmarket_cloudinary_api_key') || '').trim()
        }
      }
    };
  }

  exportSettings() {
    try {
      const payload = this.collectSettingsPayload();
      const jsonStr = JSON.stringify(payload, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const dateStr = new Date().toISOString().split('T')[0];
      a.href = url;
      a.download = `freshmarket-settings-${dateStr}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      this.setBackupStatus('success', 'Настройки успешно экспортированы в файл');
      this.showToast('Настройки экспортированы в файл');
    } catch (err) {
      console.error(err);
      this.setBackupStatus('error', 'Ошибка экспорта: ' + err.message);
      this.showToast('Ошибка экспорта: ' + err.message);
    }
  }

  async copySettingsToClipboard() {
    try {
      const payload = this.collectSettingsPayload();
      const jsonStr = JSON.stringify(payload, null, 2);
      await navigator.clipboard.writeText(jsonStr);
      this.setBackupStatus('success', 'Конфигурация скопирована в буфер обмена');
      this.showToast('Настройки скопированы в буфер обмена');
    } catch (err) {
      console.error(err);
      this.setBackupStatus('error', 'Ошибка копирования: ' + err.message);
      this.showToast('Не удалось скопировать в буфер');
    }
  }

  async pasteSettingsFromClipboard() {
    try {
      const text = await navigator.clipboard.readText();
      if (!text || !text.trim()) {
        this.setBackupStatus('error', 'Буфер обмена пуст');
        this.showToast('Буфер обмена пуст');
        return;
      }
      const parsed = JSON.parse(text);
      await this.applyImportedSettings(parsed);
    } catch (err) {
      console.error(err);
      this.setBackupStatus('error', 'Ошибка импорта из буфера: ' + err.message);
      this.showToast('Неверный формат настроек в буфере');
    }
  }

  handleSettingsFileImport(e) {
    const file = e.target?.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target?.result;
        const parsed = JSON.parse(text);
        await this.applyImportedSettings(parsed);
      } catch (err) {
        console.error(err);
        this.setBackupStatus('error', 'Ошибка чтения файла: ' + err.message);
        this.showToast('Ошибка чтения файла настроек');
      } finally {
        if (this.inputImportSettingsFile) {
          this.inputImportSettingsFile.value = '';
        }
      }
    };
    reader.readAsText(file);
  }

  async applyImportedSettings(parsed) {
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Файл не содержит корректных настроек JSON');
    }
    const s = parsed.settings || parsed;

    // 1. Gemini (Zero-Secret)
    if (s.gemini && typeof s.gemini === 'object') {
      localStorage.removeItem('freshmarket_gemini_api_key');
      if (s.gemini.model) {
        localStorage.setItem('freshmarket_gemini_model', s.gemini.model);
        if (this.settingModel) {
          this.settingModel.value = ALLOWED_GEMINI_MODELS.includes(s.gemini.model) ? s.gemini.model : 'custom';
        }
      }
      if (s.gemini.customModel !== undefined) {
        localStorage.setItem('freshmarket_gemini_custom_model', s.gemini.customModel || '');
        if (this.settingCustomModel) this.settingCustomModel.value = s.gemini.customModel || '';
      }
      this.toggleCustomModelInput();
    }

    // 2. Supabase
    if (s.supabase && typeof s.supabase === 'object') {
      if (s.supabase.provider) {
        localStorage.setItem('freshmarket_storage_provider', s.supabase.provider);
        if (this.providerLocal) this.providerLocal.checked = (s.supabase.provider === 'local');
        if (this.providerSupabase) this.providerSupabase.checked = (s.supabase.provider === 'supabase');
      }
      if (s.supabase.url !== undefined) {
        const importedUrl = (s.supabase.url || '').trim();
        if (importedUrl && !isValidSupabaseUrl(importedUrl)) {
          console.warn('[Admin] Ignored untrusted Supabase URL from import:', importedUrl);
          this.showToast('⚠️ Пропущен некорректный URL Supabase из импорта (*.supabase.co)');
        } else {
          localStorage.setItem('freshmarket_supabase_url', importedUrl);
          if (this.settingSupabaseUrl) this.settingSupabaseUrl.value = importedUrl;
        }
      }
      if (s.supabase.anonKey !== undefined) {
        localStorage.setItem('freshmarket_supabase_key', s.supabase.anonKey || '');
        if (this.settingSupabaseKey) this.settingSupabaseKey.value = s.supabase.anonKey || '';
      }
    }

    // 3. Cloudinary
    if (s.cloudinary && typeof s.cloudinary === 'object') {
      if (s.cloudinary.cloudName !== undefined) {
        localStorage.setItem('freshmarket_cloudinary_cloud_name', s.cloudinary.cloudName || '');
        if (this.settingCloudinaryName) this.settingCloudinaryName.value = s.cloudinary.cloudName || '';
      }
      if (s.cloudinary.preset !== undefined) {
        localStorage.setItem('freshmarket_cloudinary_preset', s.cloudinary.preset || '');
        if (this.settingCloudinaryPreset) this.settingCloudinaryPreset.value = s.cloudinary.preset || '';
      }
      if (s.cloudinary.folder !== undefined) {
        const folder = s.cloudinary.folder || 'freshmarket';
        localStorage.setItem('freshmarket_cloudinary_folder', folder);
        if (this.settingCloudinaryFolder) this.settingCloudinaryFolder.value = folder;
      }
      if (s.cloudinary.apiKey !== undefined) {
        localStorage.setItem('freshmarket_cloudinary_api_key', s.cloudinary.apiKey || '');
        if (this.settingCloudinaryApiKey) this.settingCloudinaryApiKey.value = s.cloudinary.apiKey || '';
      }
    }


    // Re-initialize storage adapter instance
    storage = getActiveStorage();

    this.setBackupStatus('success', 'Настройки успешно применены');
    this.showToast('Настройки успешно применены');

    // Reload catalog with newly applied storage credentials
    await this.loadData();
  }

  // ------------------------------------------------------------------------
  // Gemini Vision Analysis
  // ------------------------------------------------------------------------
  async analyzeImageWithGemini(base64Image, isEdit = false, editCtx = null) {
    const selectedModel = this.cachedAdminSettings?.ai?.model || this.settingModel?.value || localStorage.getItem('freshmarket_gemini_model') || 'gemini-2.5-flash';
    const customModel = this.cachedAdminSettings?.ai?.customModel || this.settingCustomModel?.value || localStorage.getItem('freshmarket_gemini_custom_model');
    const modelToUse = (selectedModel === 'custom' && customModel) ? customModel.trim() : selectedModel;

    const overlay = isEdit ? (editCtx?.editAiScanOverlay || document.getElementById('editAiScanOverlay')) : this.aiScanOverlay;

    if (overlay) {
      overlay.style.display = 'flex';
    }

    try {
      const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, '');
      const mimeTypeMatch = base64Image.match(/^data:(image\/\w+);base64,/);
      const mimeType = mimeTypeMatch ? mimeTypeMatch[1] : 'image/jpeg';

      let parsed = null;

      // Invoke Supabase Edge Function (Zero-Secret client architecture)
      const sb = window.supabaseClient || this.sb;
      if (sb && sb.functions) {
        try {
          const { data, error } = await sb.functions.invoke('gemini-vision', {
            body: {
              imageBase64: base64Data,
              mimeType,
              model: modelToUse
            }
          });
          if (!error && data?.result) {
            console.log('[Admin] Produce recognized via Supabase Edge Function:', data.result);
            parsed = data.result;
          } else if (error) {
            let errorDetail = error.message;
            if (error.context && typeof error.context.json === 'function') {
              try {
                const errBody = await error.context.json();
                if (errBody?.error) errorDetail = errBody.error;
              } catch (_) { }
            } else if (error.context && typeof error.context.text === 'function') {
              try {
                const errText = await error.context.text();
                if (errText) errorDetail = errText;
              } catch (_) { }
            }
            console.warn('[Admin] Edge Function gemini-vision returned error:', errorDetail);
            throw new Error(errorDetail || 'Ошибка Edge Function gemini-vision');
          }
        } catch (efErr) {
          console.warn('[Admin] Edge Function gemini-vision call failed:', efErr);
          throw efErr;
        }
      } else {
        throw new Error('Подключение к Supabase недоступно. Убедитесь, что вы авторизованы как администратор.');
      }

      if (!parsed) {
        throw new Error('Не удалось получить результат от Edge Function gemini-vision');
      }

      // Check against local dictionary for exact authentic names if matching (Dictionary has top priority)
      if (typeof PRODUCE_DICTIONARY !== 'undefined' && PRODUCE_DICTIONARY.length > 0) {
        const matched = this.matchWithLocalDictionary(parsed);
        if (matched) {
          if (matched.kh) parsed.name_kh = matched.kh; // 100% priority for dictionary Khmer
          if (matched.cat) parsed.category = matched.cat;
          parsed.name_en = matched.en || parsed.name_en;
          parsed.name_ru = matched.ru || parsed.name_ru;
          if (matched.form && !parsed.form) parsed.form = matched.form;
          if (matched.desc && !parsed.description) parsed.description = matched.desc;
        }
      }

      this.applyAiRecognitionResults(parsed, isEdit, editCtx);
      this.showToast(`✨ Распознано: ${parsed.name_ru || parsed.name_en}`);
    } catch (err) {
      console.error('Gemini Vision error:', err);
      this.showToast(`⚠️ AI анализ: ${err.message}`);
    } finally {
      if (overlay) {
        overlay.style.display = 'none';
      }
    }
  }

  applyAiRecognitionResults(data, isEdit = false, editCtx = null) {
    if (isEdit && editCtx) {
      if (data.name_en && editCtx.editNameEn) {
        editCtx.editNameEn.value = data.name_en;
        this.highlightField(editCtx.editNameEn);
      }
      if (data.name_ru && editCtx.editNameRu) {
        editCtx.editNameRu.value = data.name_ru;
        this.highlightField(editCtx.editNameRu);
      }
      if (data.name_kh && editCtx.editNameKh) {
        editCtx.editNameKh.value = data.name_kh;
        this.highlightField(editCtx.editNameKh);
      }
      if (data.category && editCtx.editCategory) {
        editCtx.editCategory.value = data.category;
        this.highlightField(editCtx.editCategory);
      }
      if (data.form && editCtx.editFormSelect) {
        let exists = false;
        for (let opt of editCtx.editFormSelect.options) {
          if (opt.value === data.form) {
            opt.selected = true;
            exists = true;
            break;
          }
        }
        if (!exists) {
          const newOpt = new Option(data.form, data.form, true, true);
          editCtx.editFormSelect.add(newOpt);
        }
        this.highlightField(editCtx.editFormSelect);
      }
      if (data.description && editCtx.editDescription) {
        editCtx.editDescription.value = data.description;
        this.highlightField(editCtx.editDescription);
      }
      return;
    }

    if (data.name_en) {
      this.fieldNameEn.value = data.name_en;
      this.highlightField(this.fieldNameEn);
    }
    if (data.name_ru) {
      this.fieldNameRu.value = data.name_ru;
      this.highlightField(this.fieldNameRu);
    }
    if (data.name_kh) {
      this.fieldNameKh.value = data.name_kh;
      this.highlightField(this.fieldNameKh);
    }
    if (data.category) {
      this.selectCategoryByName(data.category);
      if (this.categoryChips) this.highlightField(this.categoryChips);
    }
    if (data.form) {
      this.selectFormByName(data.form);
    }
    if (data.description) {
      this.fieldDescription.value = data.description;
      this.highlightField(this.fieldDescription);
    }

    // Instant duplicate check right after AI autofill
    if (!isEdit) {
      this.checkDuplicateProduct(data.name_en, data.name_ru, data.form);
    }
  }

  highlightField(element) {
    if (!element) return;
    element.classList.remove('field-highlight-ai');
    void element.offsetWidth; // trigger reflow
    element.classList.add('field-highlight-ai');
  }

  matchWithLocalDictionary(parsed) {
    if (!parsed || typeof PRODUCE_DICTIONARY === 'undefined' || PRODUCE_DICTIONARY.length === 0) return null;
    const en = (parsed.name_en || '').trim();
    const ru = (parsed.name_ru || '').trim();

    // 1. Check with LookupService smart dictionary matching (handles aliases, stems, clean terms)
    if (en) {
      const match = LookupService.findInDictionary(en);
      if (match) return match;
    }
    if (ru) {
      const match = LookupService.findInDictionary(ru);
      if (match) return match;
    }

    // 2. Direct partial scan fallback
    const enLow = en.toLowerCase();
    const ruLow = ru.toLowerCase();
    for (const item of PRODUCE_DICTIONARY) {
      const itemEn = (item.en || '').toLowerCase().trim();
      const itemRu = (item.ru || '').toLowerCase().trim();
      if (enLow && (itemEn === enLow || enLow.includes(itemEn) || itemEn.includes(enLow))) {
        return item;
      }
      if (ruLow && (itemRu === ruLow || ruLow.includes(itemRu) || itemRu.includes(ruLow))) {
        return item;
      }
    }
    return null;
  }

  // ------------------------------------------------------------------------
  // Live Autocomplete Suggestions Controller
  // ------------------------------------------------------------------------
  initAutocomplete() {
    this.bindSuggestionsToInput(this.fieldNameEn, this.suggestionsEn, 'en');
    this.bindSuggestionsToInput(this.fieldNameRu, this.suggestionsRu, 'ru');

    // Close popups on click outside
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.has-suggestions')) {
        this.closeAllSuggestions();
      }
    });
  }

  closeAllSuggestions() {
    if (this.suggestionsEn) this.suggestionsEn.style.display = 'none';
    if (this.suggestionsRu) this.suggestionsRu.style.display = 'none';
    const editPopups = document.querySelectorAll('.edit-suggestions-popup');
    editPopups.forEach(p => p.style.display = 'none');
  }

  bindSuggestionsToInput(inputEl, popupEl, lang = 'ru', isEditModal = false, editCtx = null) {
    if (!inputEl || !popupEl) return;

    let selectedIndex = -1;

    const renderSuggestions = () => {
      const term = inputEl.value.trim();
      if (!term || term.length < 1) {
        popupEl.style.display = 'none';
        popupEl.innerHTML = '';
        return;
      }

      const matches = LookupService.findSuggestions(term, 6);
      if (matches.length === 0) {
        popupEl.style.display = 'none';
        popupEl.innerHTML = '';
        return;
      }

      selectedIndex = -1;
      popupEl.innerHTML = '';

      matches.forEach(item => {
        const div = document.createElement('div');
        div.className = 'suggestion-item';
        div.innerHTML = `
          <div class="sug-left">
            <div class="sug-title">${this.escapeHtml(item.en)}</div>
            <div class="sug-kh">${this.escapeHtml(item.kh)}</div>
            <div class="sug-ru">${this.escapeHtml(item.ru)}</div>
          </div>
          <span class="sug-cat">${this.escapeHtml(item.cat)}</span>
        `;

        div.addEventListener('mousedown', (e) => {
          e.preventDefault();
          this.applyProduceSuggestion(item, isEditModal, editCtx);
          popupEl.style.display = 'none';
        });

        popupEl.appendChild(div);
      });

      popupEl.style.display = 'flex';
    };

    inputEl.addEventListener('input', renderSuggestions);
    inputEl.addEventListener('focus', renderSuggestions);

    inputEl.addEventListener('keydown', (e) => {
      const items = popupEl.querySelectorAll('.suggestion-item');
      if (popupEl.style.display !== 'flex' || items.length === 0) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedIndex = (selectedIndex + 1) % items.length;
        this.highlightSuggestion(items, selectedIndex);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedIndex = (selectedIndex - 1 + items.length) % items.length;
        this.highlightSuggestion(items, selectedIndex);
      } else if (e.key === 'Enter') {
        if (selectedIndex >= 0 && selectedIndex < items.length) {
          e.preventDefault();
          items[selectedIndex].dispatchEvent(new MouseEvent('mousedown'));
        }
      } else if (e.key === 'Escape') {
        popupEl.style.display = 'none';
      }
    });

    // Auto-match category and translations when typing finishes / focus leaves input
    const autoMatchCategory = () => {
      const term = inputEl.value.trim();
      if (!term) return;
      const match = LookupService.findInDictionary(term);
      if (match) {
        if (!isEditModal) {
          if (match.kh && !this.fieldNameKh.value.trim()) {
            this.fieldNameKh.value = match.kh;
            this.highlightField(this.fieldNameKh);
          }
          if (match.cat) {
            this.selectCategoryByName(match.cat);
          }
          if (match.form && (!this.selectedForm || this.selectedForm === FORMS[0].label)) {
            this.selectFormByName(match.form);
          }
          if (match.en && !this.fieldNameEn.value.trim()) {
            this.fieldNameEn.value = match.en;
          }
          if (match.ru && !this.fieldNameRu.value.trim()) {
            this.fieldNameRu.value = match.ru;
          }
          if (match.desc && !this.fieldDescription.value.trim()) {
            this.fieldDescription.value = match.desc;
          }
          this.checkDuplicateProduct(this.fieldNameEn.value, this.fieldNameRu.value, this.fieldForm.value || this.selectedForm);
        } else if (editCtx) {
          if (match.kh && editCtx.editNameKh && !editCtx.editNameKh.value.trim()) {
            editCtx.editNameKh.value = match.kh;
            this.highlightField(editCtx.editNameKh);
          }
          if (match.cat && editCtx.editCategory) {
            editCtx.editCategory.value = match.cat;
          }
          if (match.form && editCtx.editFormSelect) {
            editCtx.editFormSelect.value = match.form;
          }
          if (match.desc && editCtx.editDescription && !editCtx.editDescription.value.trim()) {
            editCtx.editDescription.value = match.desc;
          }
        }
      }
    };

    inputEl.addEventListener('blur', autoMatchCategory);
    inputEl.addEventListener('change', autoMatchCategory);
  }

  highlightSuggestion(items, index) {
    items.forEach((item, idx) => {
      if (idx === index) {
        item.classList.add('active');
        item.scrollIntoView({ block: 'nearest' });
      } else {
        item.classList.remove('active');
      }
    });
  }

  applyProduceSuggestion(item, isEditModal = false, editCtx = null) {
    if (!isEditModal) {
      this.fieldNameEn.value = item.en;
      this.fieldNameRu.value = item.ru;
      this.fieldNameKh.value = item.kh;
      this.selectCategoryByName(item.cat);
      if (item.form) this.selectFormByName(item.form);
      if (item.desc && !this.fieldDescription.value.trim()) {
        this.fieldDescription.value = item.desc;
      }
      this.showToast(`✨ Выбран «${item.en}»`);
      this.checkDuplicateProduct(item.en, item.ru, item.form);
    } else if (editCtx) {
      editCtx.editNameEn.value = item.en;
      editCtx.editNameRu.value = item.ru;
      editCtx.editNameKh.value = item.kh;
      if (editCtx.editCategory) editCtx.editCategory.value = item.cat;
      if (editCtx.editFormSelect && item.form) editCtx.editFormSelect.value = item.form;
      if (editCtx.editDescription && item.desc && !editCtx.editDescription.value.trim()) {
        editCtx.editDescription.value = item.desc;
      }
      this.showToast(`✨ Выбран «${item.en}»`);
    }
  }

  // ------------------------------------------------------------------------
  // Smart Lookup
  // ------------------------------------------------------------------------
  async handleLookup(isEdit = false, editCtx = null) {
    const enInput = isEdit ? editCtx?.editNameEn : this.fieldNameEn;
    const ruInput = isEdit ? editCtx?.editNameRu : this.fieldNameRu;
    const khInput = isEdit ? editCtx?.editNameKh : this.fieldNameKh;
    const descInput = isEdit ? editCtx?.editDescription : this.fieldDescription;
    const btn = isEdit ? editCtx?.btnEditLookup : this.btnLookup;

    const enVal = enInput?.value.trim() || '';
    const ruVal = ruInput?.value.trim() || '';
    const khVal = khInput?.value.trim() || '';
    const term = enVal || ruVal || khVal;

    if (!term) {
      this.showToast('Введите название на EN или RU для поиска');
      if (enInput) enInput.focus();
      return;
    }

    if (btn) btn.classList.add('loading');

    try {
      const result = await LookupService.lookup(term);
      if (result) {
        if (!enInput.value.trim() && result.name_en) {
          enInput.value = result.name_en;
          this.highlightField(enInput);
        }
        if (!ruInput.value.trim() && result.name_ru) {
          ruInput.value = result.name_ru;
          this.highlightField(ruInput);
        }
        if (result.name_kh && khInput) {
          khInput.value = result.name_kh;
          this.highlightField(khInput);
        }
        if (result.category) {
          if (isEdit && editCtx?.editCategory) {
            editCtx.editCategory.value = result.category;
            this.highlightField(editCtx.editCategory);
          } else {
            this.selectCategoryByName(result.category);
          }
        }
        if (result.form) {
          if (isEdit && editCtx?.editFormSelect) {
            let exists = false;
            for (let opt of editCtx.editFormSelect.options) {
              if (opt.value === result.form) {
                opt.selected = true;
                exists = true;
                break;
              }
            }
            if (!exists) {
              const newOpt = new Option(result.form, result.form, true, true);
              editCtx.editFormSelect.add(newOpt);
            }
            this.highlightField(editCtx.editFormSelect);
          } else {
            this.selectFormByName(result.form);
          }
        }
        if (result.description && (!descInput.value.trim())) {
          descInput.value = result.description;
          this.highlightField(descInput);
        }
        this.showToast(`✨ Найдено: ${result.name_en || result.name_ru}`);
        if (!isEdit) {
          this.checkDuplicateProduct(enInput.value, ruInput.value, this.fieldForm.value || this.selectedForm);
        }
      } else {
        this.showToast('Не удалось найти перевод, заполните вручную');
      }
    } catch (e) {
      console.error(e);
      this.showToast('Ошибка при поиске');
    } finally {
      if (btn) btn.classList.remove('loading');
    }
  }

  selectCategoryByName(categoryName) {
    if (!categoryName || !this.categoryChips) return;
    const targetName = categoryName.trim();
    const chips = this.categoryChips.querySelectorAll('.chip-btn');
    chips.forEach(chip => {
      const chipText = chip.querySelector('span')?.textContent?.trim() || chip.textContent.trim();
      const chipCat = chip.dataset.category || chipText;
      if (chipCat === targetName || chip.dataset.id === targetName || chipText.includes(targetName) || targetName.includes(chipCat)) {
        chips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        this.selectedCategory = chipCat;
        this.fieldCategory.value = chipCat;
        chip.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        if (this.createAllowedUnitsCtrl) {
          this.createAllowedUnitsCtrl.syncWithContext({ category: normalizeCategoryToSlug(chipCat) });
        }
      }
    });
  }

  // ------------------------------------------------------------------------
  // Instant Duplicate Product Checker
  // ------------------------------------------------------------------------
  checkDuplicateProduct(nameEn, nameRu, form = '', showToastMessage = true, ignoreId = null) {
    if (!nameEn && !nameRu) return null;
    const enNorm = (nameEn || '').trim().toLowerCase();
    const ruNorm = (nameRu || '').trim().toLowerCase();
    const formNorm = (form || 'целый').trim().toLowerCase();

    // Find matches by name in active catalog
    const existingByName = (this.products || []).filter(p => {
      if (ignoreId && p.id === ignoreId) return false;
      const pEn = (p.name_en || '').trim().toLowerCase();
      const pRu = (p.name_ru || '').trim().toLowerCase();
      return (enNorm && pEn === enNorm) || (ruNorm && pRu === ruNorm);
    });

    if (existingByName.length === 0) return null;

    // 1. Exact duplicate check: same name AND same form
    const exactDuplicate = existingByName.find(p => {
      const pForm = (p.form || 'Целый').trim().toLowerCase();
      return pForm === formNorm;
    });

    if (exactDuplicate) {
      if (showToastMessage) {
        this.showToast(`⚠️ «${exactDuplicate.name_en}» (${exactDuplicate.form || 'Целый'}) уже есть в каталоге!`, 'warning');
      }
      return { type: 'exact', product: exactDuplicate };
    }

    // 2. Same name, different form: informative message
    if (showToastMessage && existingByName.length > 0) {
      const existingForms = existingByName.map(p => p.form || 'Целый').join(', ');
      this.showToast(`ℹ️ «${existingByName[0].name_en}» уже есть в форме: ${existingForms}`, 'info');
    }
    return { type: 'different_form', existing: existingByName };
  }

  selectFormByName(formLabel) {
    const chips = this.formChips.querySelectorAll('.chip-btn');
    let matched = false;
    chips.forEach(chip => {
      if (chip.textContent === formLabel) {
        chips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        this.selectedForm = formLabel;
        this.fieldForm.value = formLabel;
        this.customFormWrap.style.display = 'none';
        matched = true;
      }
    });
    if (!matched) {
      const lastChip = chips[chips.length - 1];
      chips.forEach(c => c.classList.remove('active'));
      lastChip.classList.add('active');
      this.customFormWrap.style.display = 'block';
      this.fieldCustomForm.value = formLabel;
      this.selectedForm = formLabel;
      this.fieldForm.value = formLabel;
    }
  }

  // ------------------------------------------------------------------------
  // Data Operations
  // ------------------------------------------------------------------------
  async loadData() {
    if (!this._onlineRetryBound) {
      this._onlineRetryBound = true;
      window.addEventListener('online', () => {
        if (!this.products || this.products.length === 0 || this._usingOfflineCatalogFallback) {
          this.loadData();
        }
      });
    }

    try {
      this.products = await storage.getAll();
      this._usingOfflineCatalogFallback = false;
      this.updateStats();
      this.renderRecentList();
      this.renderProductsList();
      this.loadCloudServiceSettings();
    } catch (e) {
      console.error(e);
      let restoredFromCache = false;
      try {
        const rawCache = localStorage.getItem(STORAGE_KEY);
        if (rawCache) {
          const parsedCache = JSON.parse(rawCache);
          if (Array.isArray(parsedCache) && parsedCache.length > 0) {
            this.products = parsedCache;
            this._usingOfflineCatalogFallback = true;
            restoredFromCache = true;
            this.updateStats();
            this.renderRecentList();
            this.renderProductsList();
          }
        }
      } catch (_) { }

      if (restoredFromCache) {
        this.showToast('⚠️ Сбой сети: показана локальная копия каталога', 'warning');
      } else {
        this.showToast('Ошибка загрузки данных');
      }
    }
  }

  async handleSubmit() {
    const nameEn = this.fieldNameEn.value.trim();
    const nameRu = this.fieldNameRu.value.trim();
    let nameKh = this.fieldNameKh.value.trim();
    let category = this.fieldCategory.value || this.selectedCategory;
    let form = this.fieldForm.value || this.selectedForm;
    let description = this.fieldDescription.value.trim();

    if (!nameEn) {
      this.showToast('Заполните поле Name (EN)');
      this.fieldNameEn.focus();
      return;
    }

    if (!nameRu) {
      this.showToast('Заполните поле Название (RU)');
      this.fieldNameRu.focus();
      return;
    }

    // Prevent saving exact duplicate (same name AND same form)
    const duplicateCheck = this.checkDuplicateProduct(nameEn, nameRu, form, false);
    if (duplicateCheck && duplicateCheck.type === 'exact') {
      this.showToast(`⚠️ «${duplicateCheck.product.name_en}» (${duplicateCheck.product.form || 'Целый'}) уже есть в каталоге!`, 'warning');
      return;
    }

    // Final Dictionary Check: Dictionary data populates empty fields without overwriting
    const dictMatch = LookupService.findInDictionary(nameEn) || LookupService.findInDictionary(nameRu);
    if (dictMatch) {
      if (dictMatch.kh && !nameKh) nameKh = dictMatch.kh;
      if (dictMatch.cat && !category) category = dictMatch.cat;
      if (dictMatch.form && (!form || form === FORMS[0].label)) form = dictMatch.form;
      if (dictMatch.desc && !description) description = dictMatch.desc;
    }

    let imgUrl = this.currentImageBase64;
    if (imgUrl && imgUrl.startsWith('data:') && CloudinaryService.isConfigured()) {
      try {
        this.showToast('☁️ Загружаем фото в Cloudinary...');
        imgUrl = await CloudinaryService.upload(imgUrl);
      } catch (err) {
        console.warn('Cloudinary upload failed, fallback to local base64:', err);
        this.showToast('⚠️ Не удалось загрузить в Cloudinary, сохранено локально');
      }
    }

    const currency = this.fieldCurrency ? this.fieldCurrency.value : 'KHR';
    const priceVal = this.fieldPrice ? this.fieldPrice.value.trim() : '';
    let finalKhrPrice = null;
    if (priceVal !== '' && !isNaN(Number(priceVal))) {
      const num = parseFloat(priceVal);
      finalKhrPrice = currency === 'USD' ? Math.round(num * this.khrRate) : Math.round(num);
    }
    const unit = this.fieldUnit ? this.fieldUnit.value.trim() : '';
    const allowedUnits = this.createAllowedUnitsCtrl ? this.createAllowedUnitsCtrl.getAllowedUnits() : null;
    const isVisible = this.fieldIsVisible ? this.fieldIsVisible.checked : true;

    const newProduct = {
      name_en: nameEn,
      name_ru: nameRu,
      name_kh: nameKh,
      category: normalizeCategoryToSlug(category),
      form: form,
      price: finalKhrPrice,
      unit: unit,
      is_visible: isVisible,
      ...(allowedUnits && allowedUnits.length > 0 ? { allowed_units: allowedUnits } : {}),
      description: description,
      img_url: imgUrl
    };

    try {
      const saved = await storage.create(newProduct);
      saveCustomProduceToDictionary(newProduct);
      this.products.unshift(saved);
      this.updateStats();
      this.renderRecentList();
      this.showToast(`✅ «${nameEn}» добавлен!`);

      this.resetForm();
      this.closeAddModal();
      this.switchView('viewList');
    } catch (e) {
      console.error(e);
      this.showToast(e.message ? `❌ Ошибка: ${e.message}` : 'Не удалось сохранить продукт');
    }
  }

  resetForm() {
    this.productForm.reset();
    this.renderCategoryChips();
    this.renderFormChips();
    this.clearImagePreview();
    this.fieldCustomForm.value = '';
    this.customFormWrap.style.display = 'none';
    if (this.fieldCurrency) this.fieldCurrency.value = 'KHR';
    if (this.fieldPrice) {
      this.fieldPrice.value = '';
      this.fieldPrice.step = '100';
      this.fieldPrice.placeholder = 'напр. 6000';
    }
    if (this.fieldUnit) this.fieldUnit.value = '1_kg';
    if (this.fieldIsVisible) this.fieldIsVisible.checked = true;
    if (this.priceHint) this.priceHint.textContent = `≈ $0.00 (по курсу 1 USD = ${this.khrRate.toLocaleString('en-US')} KHR)`;
    if (this.createAllowedUnitsCtrl) {
      this.createAllowedUnitsCtrl.syncWithContext({
        baseUnit: '1_kg',
        category: normalizeCategoryToSlug(this.selectedCategory || (CATEGORIES[0] && CATEGORIES[0].id) || 'vegetables'),
        form: 'Целый',
        autoReset: true
      });
    }
    if (this.activeFilterCategory && this.activeFilterCategory !== 'all') {
      this.selectCategoryByName(this.activeFilterCategory);
    }
  }

  handleDelete(id, name) {
    this.pendingDeleteId = id;
    this.pendingDeleteName = name;
    this.deleteConfirmMsg.textContent = `Вы действительно хотите удалить «${name}» из каталога?`;
    this.deleteModal.style.display = 'flex';
    document.body.classList.add('modal-open');
  }

  closeDeleteModal() {
    this.deleteModal.style.display = 'none';
    this.pendingDeleteId = null;
    this.pendingDeleteName = '';
    this.checkModalOpenState();
  }

  async isImageShared(imgUrl, excludeProductId) {
    if (!imgUrl || typeof imgUrl !== 'string') return false;
    const cleanUrl = imgUrl.trim();
    if (!cleanUrl) return false;

    // 1. Check in local products list (in-memory)
    const isSharedLocally = (this.products || []).some(
      p => p && p.id !== excludeProductId && p.img_url && p.img_url.trim() === cleanUrl
    );
    if (isSharedLocally) return true;

    // 2. Check in Supabase database if connected
    const sb = window.supabaseClient || window.adminApp?.sb;
    if (sb) {
      try {
        const { count, error } = await sb
          .from('products')
          .select('id', { count: 'exact', head: true })
          .neq('id', excludeProductId)
          .eq('img_url', cleanUrl);

        if (!error && typeof count === 'number' && count > 0) {
          return true;
        }
      } catch (err) {
        console.warn(getBrandLogPrefix(), 'Error checking image references in Supabase:', err);
        return true; // Fail-safe: preserve image if check fails
      }
    }

    return false;
  }

  async deleteProductEverywhere(id, product = null) {
    const errors = [];

    // 1. Delete from Supabase FIRST strictly by primary key ID
    const fallbackUrl = window.FreshMarketConfig?.SUPABASE_URL || '';
    const fallbackKey = window.FreshMarketConfig?.SUPABASE_ANON_KEY || '';
    const sbUrl = localStorage.getItem('freshmarket_supabase_url') || fallbackUrl;
    const sbKey = localStorage.getItem('freshmarket_supabase_key') || fallbackKey;
    if (sbUrl && sbKey) {
      try {
        const sb = new SupabaseAdapter(sbUrl, sbKey);
        await sb.delete(id);
      } catch (sbErr) {
        console.error(getBrandLogPrefix(), 'Error deleting from Supabase:', sbErr);
        errors.push(`База данных (Supabase): ${sbErr.message || sbErr}`);
      }
    }

    // If database deletion failed, abort immediately before deleting locally or from media
    if (errors.length > 0) {
      throw new Error(errors.join('; '));
    }

    // 2. Delete from LocalStorage
    try {
      const localAdapter = new LocalStorageAdapter();
      await localAdapter.delete(id);
    } catch (localErr) {
      console.warn(getBrandLogPrefix(), 'Error deleting from LocalStorage:', localErr);
      errors.push(`LocalStorage: ${localErr.message || localErr}`);
    }

    // 3. If product has an image hosted on Cloudinary, delete it from Cloudinary ONLY if no other product uses it
    if (product && product.img_url && (product.img_url.includes('cloudinary.com') || product.img_url.includes('res.cloudinary'))) {
      const isShared = await this.isImageShared(product.img_url, id);
      if (isShared) {
        console.log(getBrandLogPrefix(), 'Изображение используется в других товарах. Удаление из Cloudinary пропущено во избежание битых ссылок.');
      } else {
        try {
          await CloudinaryService.delete(product.img_url);
        } catch (cloudErr) {
          console.warn(getBrandLogPrefix(), 'Error deleting image from Cloudinary:', cloudErr);
        }
      }
    }
  }

  async executeDelete() {
    if (!this.pendingDeleteId) return;
    const id = this.pendingDeleteId;
    const name = this.pendingDeleteName;
    const targetProduct = this.products.find(p => p.id === id);

    if (this.btnConfirmDelete) this.btnConfirmDelete.disabled = true;

    try {
      await this.deleteProductEverywhere(id, targetProduct);
      this.products = this.products.filter(p => p.id !== id);
      this.updateStats();
      this.renderRecentList();
      this.renderProductsList();
      this.closeDeleteModal();
      this.showToast(`«${name}» удален`);
    } catch (e) {
      console.error(e);
      this.closeDeleteModal();
      this.showToast(e.message ? `❌ Ошибка при удалении: ${e.message}` : 'Ошибка при удалении');
    } finally {
      if (this.btnConfirmDelete) this.btnConfirmDelete.disabled = false;
    }
  }

  // ------------------------------------------------------------------------
  // Stats & Dashboard Rendering
  // ------------------------------------------------------------------------
  updateStats() {
    const categoriesUsed = new Set(this.products.map(p => p.category)).size;
    const totalCategories = CATEGORIES.length;
    const dictTotal = PRODUCE_DICTIONARY.length;
    const userProductsCount = this.products.length;

    const coreCount = (typeof PRODUCE_DICTIONARY_SECTIONS !== 'undefined' && Array.isArray(PRODUCE_DICTIONARY_SECTIONS.core))
      ? PRODUCE_DICTIONARY_SECTIONS.core.length
      : 152;
    const fromDbCount = (typeof PRODUCE_DICTIONARY_SECTIONS !== 'undefined' && Array.isArray(PRODUCE_DICTIONARY_SECTIONS.from_database))
      ? PRODUCE_DICTIONARY_SECTIONS.from_database.length
      : 11;
    const totalDict = coreCount + fromDbCount;

    if (this.statCategoriesRatio) this.statCategoriesRatio.textContent = `${categoriesUsed} / ${totalCategories}`;
    if (this.statDictCount) this.statDictCount.textContent = dictTotal;
    if (this.statProductsCount) this.statProductsCount.textContent = userProductsCount;

    // Main Catalog stats bar (Single row: Total on storefront + Badges for core dictionary vs database)
    const coreSet = new Set();
    const coreItems = (typeof PRODUCE_DICTIONARY_SECTIONS !== 'undefined' && Array.isArray(PRODUCE_DICTIONARY_SECTIONS.core))
      ? PRODUCE_DICTIONARY_SECTIONS.core
      : [];
    coreItems.forEach(c => {
      (c.en || '').split('/').forEach(p => {
        const t = p.trim().toLowerCase();
        if (t) coreSet.add(t);
      });
      (c.ru || '').split('/').forEach(p => {
        const t = p.trim().toLowerCase();
        if (t) coreSet.add(t);
      });
    });

    let countCore = 0;
    let countDb = 0;
    this.products.forEach(p => {
      const enTokens = (p.name_en || '').split('/').map(t => t.trim().toLowerCase());
      const ruTokens = (p.name_ru || '').split('/').map(t => t.trim().toLowerCase());
      const isCore = enTokens.some(t => t && coreSet.has(t)) || ruTokens.some(t => t && coreSet.has(t));
      if (isCore) {
        countCore++;
      } else {
        countDb++;
      }
    });

    if (this.statDbCount) {
      this.statDbCount.textContent = userProductsCount;
    }
    if (this.statBadgeCore) {
      this.statBadgeCore.textContent = `Словарь: ${countCore}`;
    }
    if (this.statBadgeDb) {
      this.statBadgeDb.textContent = `База: ${countDb}`;
    }
    if (this.statBadgeTotal) {
      this.statBadgeTotal.textContent = `Всего: ${totalDict}`;
    }

    this.renderCategoryStatsBreakdown();
    this.renderCategoriesGrid();
    this.renderCategoryFilterPills();
    this.renderSettingsDictionary();
  }

  renderSettingsDictionary() {
    if (!this.settingsDictList) return;
    const core = (typeof PRODUCE_DICTIONARY_SECTIONS !== 'undefined' && PRODUCE_DICTIONARY_SECTIONS.core) ? PRODUCE_DICTIONARY_SECTIONS.core : (PRODUCE_DICTIONARY || []);
    const fromDb = (typeof PRODUCE_DICTIONARY_SECTIONS !== 'undefined' && PRODUCE_DICTIONARY_SECTIONS.from_database) ? PRODUCE_DICTIONARY_SECTIONS.from_database : [];
    const total = core.length + fromDb.length;

    if (this.settingsDictCountBadge) {
      this.settingsDictCountBadge.textContent = `${total} слов (${core.length} баз. + ${fromDb.length} из базы)`;
    }

    if (this.dictSyncMatchBadge && this.products) {
      const totalDb = this.products.length;
      let matchCount = 0;
      this.products.forEach(p => {
        if (this.findDictionaryMatch(p)) matchCount++;
      });
      this.dictSyncMatchBadge.textContent = `${matchCount} / ${totalDb} в базе`;
      this.dictSyncMatchBadge.className = (matchCount === totalDb && totalDb > 0) ? 'badge badge-success' : 'badge badge-primary';
    }

    if (this.dictFilterAll) this.dictFilterAll.textContent = `Все (${total})`;
    if (this.dictFilterCore) this.dictFilterCore.textContent = `Базовые (${core.length})`;
    if (this.dictFilterDb) this.dictFilterDb.textContent = `Из базы (${fromDb.length})`;

    let items = [];
    if (this.activeDictFilter === 'core') {
      items = [...core];
    } else if (this.activeDictFilter === 'database') {
      items = [...fromDb];
    } else {
      items = [...core, ...fromDb];
    }

    if (this.dictSearchQuery) {
      const q = this.dictSearchQuery;
      items = items.filter(item => {
        const catObj = CATEGORIES.find(c => c.id === item.cat || c.name === item.cat);
        const catName = catObj ? catObj.name.toLowerCase() : '';
        return (item.ru && item.ru.toLowerCase().includes(q)) ||
          (item.en && item.en.toLowerCase().includes(q)) ||
          (item.kh && item.kh.toLowerCase().includes(q)) ||
          (item.cat && item.cat.toLowerCase().includes(q)) ||
          catName.includes(q);
      });
    }

    if (items.length === 0) {
      this.settingsDictList.innerHTML = `
        <div style="text-align: center; padding: 20px; color: var(--text-muted); font-size: 13px;">
          Ничего не найдено в словаре
        </div>
      `;
      return;
    }

    const dictCollator = new Intl.Collator('ru', { sensitivity: 'base', numeric: true });
    items = [...items].sort((a, b) => dictCollator.compare((a.ru || a.en || '').trim(), (b.ru || b.en || '').trim()));

    this.settingsDictList.innerHTML = items.map(item => {
      const isDb = item.source === 'database';
      const badgeHtml = isDb
        ? `<span class="badge badge-warning" style="font-size: 10px; padding: 2px 6px;">📦 Из базы</span>`
        : `<span class="badge" style="font-size: 10px; padding: 2px 6px; background: rgba(0,0,0,0.06); color: var(--text-secondary);">Базовый</span>`;

      const catObj = CATEGORIES.find(c => c.id === item.cat || c.name === item.cat);
      const catLabel = catObj ? catObj.name : (item.cat || '');

      return `
        <div class="dict-draft-item">
          <div style="display: flex; flex-direction: column; gap: 2px; min-width: 0;">
            <div class="dict-draft-title-row">
              <span>${this.escapeHtml(item.ru || item.en)}</span>
              <span style="color: var(--text-secondary); font-weight: 400; font-size: 12px;">/ ${this.escapeHtml(item.en || '')}</span>
            </div>
            <div class="dict-draft-kh">${this.escapeHtml(item.kh || '')}</div>
          </div>
          <div class="dict-draft-meta">
            <span class="badge" style="font-size: 10px; background: rgba(16, 185, 129, 0.1); color: var(--accent-emerald);">${this.escapeHtml(catLabel)}</span>
            ${badgeHtml}
          </div>
        </div>
      `;
    }).join('');
  }

  // ==========================================
  // DICTIONARY & DATABASE CONSISTENCY SYNC
  // ==========================================

  findDictionaryMatch(product) {
    if (!product || !Array.isArray(PRODUCE_DICTIONARY)) return null;
    const norm = (s) => (s || '').toLowerCase().trim();
    const genericTokens = new Set(['offal', 'субпродукты']);
    const getTokens = (s) => (s || '').split('/').map(norm).filter(t => t && !genericTokens.has(t));

    const ru = norm(product.name_ru || product.ru);
    const en = norm(product.name_en || product.en);
    const khBase = norm((product.name_kh || product.kh || '').split('(')[0]);

    const enTokens = getTokens(product.name_en || product.en);
    const ruTokens = getTokens(product.name_ru || product.ru);

    // 1. Exact full title match first
    const exact = PRODUCE_DICTIONARY.find(d =>
      (en && norm(d.en) === en) || (ru && norm(d.ru) === ru)
    );
    if (exact) return exact;

    // 2. Synonym token or Khmer script match
    const pKhTokens = khBase.split('/').map(norm).filter(Boolean);
    return PRODUCE_DICTIONARY.find(d => {
      const dEnTokens = getTokens(d.en);
      const dRuTokens = getTokens(d.ru);
      const dKhTokens = norm((d.kh || '').split('(')[0]).split('/').map(norm).filter(Boolean);

      for (const t of enTokens) {
        if (dEnTokens.includes(t)) return true;
      }
      for (const t of ruTokens) {
        if (dRuTokens.includes(t)) return true;
      }
      const pCat = norm(product.category || product.cat);
      const dCat = norm(d.cat);
      if (pKhTokens.length > 0 && dKhTokens.length > 0 && pKhTokens.some(t => dKhTokens.includes(t)) && (!pCat || !dCat || pCat === dCat)) return true;
      return false;
    }) || null;
  }

  findDatabaseMatch(dictItem, productsList = null, excludeIds = null) {
    const products = Array.isArray(productsList) ? productsList : (this.products || []);
    if (!dictItem || products.length === 0) return null;

    const norm = (s) => (s || '').toLowerCase().trim();
    const genericTokens = new Set(['offal', 'субпродукты']);
    const getTokens = (s) => (s || '').split('/').map(norm).filter(t => t && !genericTokens.has(t));

    const dEn = norm(dictItem.en);
    const dRu = norm(dictItem.ru);
    const dCat = norm(dictItem.cat);
    const dKhTokens = norm((dictItem.kh || '').split('(')[0]).split('/').map(norm).filter(Boolean);
    const dEnTokens = getTokens(dictItem.en);
    const dRuTokens = getTokens(dictItem.ru);

    const candidates = products.filter(p => !excludeIds || !excludeIds.has(p.id));

    // 1. Exact full title match first
    const exact = candidates.find(p =>
      (dEn && norm(p.name_en) === dEn) || (dRu && norm(p.name_ru) === dRu)
    );
    if (exact) return exact;

    // 2. Token or exact Khmer token match (within same category)
    return candidates.find(p => {
      const pEnTokens = getTokens(p.name_en);
      const pRuTokens = getTokens(p.name_ru);
      const pKhTokens = norm((p.name_kh || '').split('(')[0]).split('/').map(norm).filter(Boolean);
      const pCat = norm(p.category);

      for (const t of dEnTokens) {
        if (pEnTokens.includes(t)) return true;
      }
      for (const t of dRuTokens) {
        if (pRuTokens.includes(t)) return true;
      }
      if (dKhTokens.length > 0 && pKhTokens.length > 0 && dKhTokens.some(t => pKhTokens.includes(t)) && (!dCat || !pCat || dCat === pCat)) return true;
      return false;
    }) || null;
  }

  detectDatabaseDuplicates(productsList = null) {
    const products = Array.isArray(productsList) ? productsList : (this.products || []);
    const norm = (s) => (s || '').toLowerCase().trim();
    const byEn = new Map();
    const byCatKh = new Map();
    const duplicates = [];

    // Sort so richest record (with photo/price) comes first and is kept
    const sorted = [...products].sort((a, b) => {
      const aHasImg = a.img_url && a.img_url.trim() ? 1 : 0;
      const bHasImg = b.img_url && b.img_url.trim() ? 1 : 0;
      if (bHasImg !== aHasImg) return bHasImg - aHasImg;
      const aHasPrice = a.price != null ? 1 : 0;
      const bHasPrice = b.price != null ? 1 : 0;
      if (bHasPrice !== aHasPrice) return bHasPrice - aHasPrice;
      return String(a.created_at || '').localeCompare(String(b.created_at || ''));
    });

    sorted.forEach(p => {
      const enKey = norm(p.name_en) || norm(p.name_ru);
      const khBase = norm((p.name_kh || '').split('(')[0]);
      const catKhKey = khBase ? `${norm(p.category)}::${khBase}` : '';

      if (enKey && byEn.has(enKey)) {
        duplicates.push({ duplicate: p, primary: byEn.get(enKey) });
      } else if (catKhKey && byCatKh.has(catKhKey)) {
        duplicates.push({ duplicate: p, primary: byCatKh.get(catKhKey) });
      } else {
        if (enKey) byEn.set(enKey, p);
        if (catKhKey) byCatKh.set(catKhKey, p);
      }
    });

    return duplicates;
  }

  async auditDictionaryConsistency(reloadFromDisk = true) {
    if (!this.dictSyncReportBox) return;

    // Reload local dictionary fresh from disk unless a custom file was imported in this session
    if (reloadFromDisk && !this.hasImportedCustomDictFile) {
      await loadProduceDictionary();
    }

    const products = this.products || [];
    const dictItems = Array.isArray(PRODUCE_DICTIONARY) ? PRODUCE_DICTIONARY : [];
    const totalDb = products.length;
    const totalDict = dictItems.length;

    const matchedIds = new Set();
    const missingInDb = [];
    const discrepancies = [];

    dictItems.forEach(d => {
      const dbMatch = this.findDatabaseMatch(d, products, matchedIds);
      if (!dbMatch) {
        missingInDb.push(d);
        return;
      }
      matchedIds.add(dbMatch.id);

      const diffs = [];
      if (d.ru && (!dbMatch.name_ru || dbMatch.name_ru.trim() !== d.ru.trim())) {
        diffs.push(`RU: «${dbMatch.name_ru || 'пусто'}» → «${d.ru}»`);
      }
      if (d.en && (!dbMatch.name_en || dbMatch.name_en.trim() !== d.en.trim())) {
        diffs.push(`EN: «${dbMatch.name_en || 'пусто'}» → «${d.en}»`);
      }
      if (d.cat && dbMatch.category !== d.cat) {
        diffs.push(`Категория: в базе «${dbMatch.category}» → словарь «${d.cat}»`);
      }
      if (d.kh && (!dbMatch.name_kh || dbMatch.name_kh.trim() !== d.kh.trim())) {
        diffs.push(`Кхмерский: в базе «${dbMatch.name_kh || 'пусто'}» → словарь «${d.kh}»`);
      }
      if (d.desc && (!dbMatch.description || !dbMatch.description.trim())) {
        diffs.push(`Описание: отсутствует в базе`);
      }
      if (d.form && (!dbMatch.form || dbMatch.form.trim() !== d.form.trim())) {
        diffs.push(`Форма: в базе «${dbMatch.form || 'пусто'}» → словарь «${d.form}»`);
      }
      if (d.ua && dbMatch.name_ua !== undefined && (!dbMatch.name_ua || dbMatch.name_ua.trim() !== d.ua.trim())) {
        diffs.push(`UA: «${dbMatch.name_ua || 'пусто'}» → «${d.ua}»`);
      }
      if (d.fr && dbMatch.name_fr !== undefined && (!dbMatch.name_fr || dbMatch.name_fr.trim() !== d.fr.trim())) {
        diffs.push(`FR: «${dbMatch.name_fr || 'пусто'}» → «${d.fr}»`);
      }

      if (diffs.length > 0) {
        discrepancies.push({ product: dbMatch, match: d, diffs });
      }
    });

    const dbDuplicates = this.detectDatabaseDuplicates(products);
    const dupIds = new Set(dbDuplicates.map(x => x.duplicate.id));
    const missingInDict = products.filter(p => !matchedIds.has(p.id) && !dupIds.has(p.id) && !this.findDictionaryMatch(p));

    const matchedCount = matchedIds.size;
    const isClean = missingInDb.length === 0 && discrepancies.length === 0 && dbDuplicates.length === 0 && missingInDict.length === 0;

    if (this.dictSyncMatchBadge) {
      this.dictSyncMatchBadge.textContent = `${matchedCount} / ${totalDict} из словаря (в базе: ${totalDb})`;
      this.dictSyncMatchBadge.className = isClean ? 'badge badge-success' : 'badge badge-warning';
    }

    this.dictSyncReportBox.style.display = 'block';

    if (isClean) {
      this.dictSyncReportBox.innerHTML = `
        <div style="color: var(--accent-emerald, #10b981); font-weight: 600; margin-bottom: 4px;">
          База данных (${totalDb}) и эталонный словарь (${totalDict}) синхронизированы на 100%!
        </div>
        <div style="color: var(--text-secondary);">
          Дубликатов нет, все позиции словаря присутствуют в базе, категории и переводы совпадают.
        </div>
      `;
      this.showToast('✅ Сверка завершена: 100% синхронизация', 'success');
      return;
    }

    let reportHtml = `
      <div style="margin-bottom: 8px; display: flex; flex-wrap: wrap; gap: 10px;">
        <span><strong>В словаре:</strong> ${totalDict}</span>
        <span><strong>В базе:</strong> ${totalDb}</span>
        <span><strong>Совпало:</strong> ${matchedCount}</span>
        ${missingInDb.length > 0 ? `<span style="color: var(--accent-emerald, #10b981); font-weight: 600;">Новых из словаря к добавлению в базу: ${missingInDb.length}</span>` : ''}
        ${discrepancies.length > 0 ? `<span style="color: var(--accent-orange, #f59e0b); font-weight: 600;">К обновлению полей: ${discrepancies.length}</span>` : ''}
        ${dbDuplicates.length > 0 ? `<span style="color: var(--accent-coral, #ef4444); font-weight: 600;">Дубликатов в базе: ${dbDuplicates.length}</span>` : ''}
      </div>
    `;

    if (missingInDb.length > 0) {
      const previewList = missingInDb.slice(0, 12).map(d => `${this.escapeHtml(d.ru)} (${this.escapeHtml(d.en)})`).join(', ');
      const moreCount = missingInDb.length > 12 ? ` и ещё ${missingInDb.length - 12}...` : '';
      reportHtml += `
        <div style="margin-bottom: 6px;">
          <strong>Отсутствуют в базе (${missingInDb.length} поз.):</strong>
          <span style="color: var(--text-secondary);">${previewList}${moreCount}</span>
        </div>
      `;
    }

    if (dbDuplicates.length > 0) {
      reportHtml += `<div style="font-weight: 600; margin-bottom: 4px; color: var(--accent-coral, #ef4444);">Дубликаты в базе (будут объединены):</div><ul style="margin: 0 0 8px 18px; padding: 0;">`;
      dbDuplicates.forEach(({ duplicate }) => {
        reportHtml += `<li>${this.escapeHtml(duplicate.name_ru || duplicate.name_en)} (ID: ${this.escapeHtml(duplicate.id)})</li>`;
      });
      reportHtml += `</ul>`;
    }

    if (discrepancies.length > 0) {
      reportHtml += `<div style="font-weight: 600; margin-bottom: 4px;">Расхождения по полям (${discrepancies.length}):</div><ul style="margin: 0 0 8px 18px; padding: 0;">`;
      discrepancies.slice(0, 15).forEach(({ product, diffs }) => {
        reportHtml += `<li style="margin-bottom: 3px;"><strong>${this.escapeHtml(product.name_ru || product.name_en)}</strong>: ${diffs.map(d => this.escapeHtml(d)).join('; ')}</li>`;
      });
      if (discrepancies.length > 15) {
        reportHtml += `<li><em>...и ещё ${discrepancies.length - 15} поз.</em></li>`;
      }
      reportHtml += `</ul>`;
    }

    if (missingInDict.length > 0) {
      reportHtml += `<div style="font-weight: 600; margin-bottom: 4px;">Товары в базе, отсутствующие в локальном словаре (${missingInDict.length}):</div><ul style="margin: 0 0 4px 18px; padding: 0;">`;
      missingInDict.forEach(p => {
        reportHtml += `<li>${this.escapeHtml(p.name_ru || p.name_en)} (${this.escapeHtml(p.category || 'other')})</li>`;
      });
      reportHtml += `</ul>`;
    }

    this.dictSyncReportBox.innerHTML = reportHtml;
    this.showToast(`ℹ️ Готово к синхронизации: +${missingInDb.length} новых, ~${discrepancies.length} обновлений`, 'info');
  }

  async syncDatabaseFromDictionary(reloadFromDisk = true) {
    const fallbackUrl = window.FreshMarketConfig?.SUPABASE_URL || '';
    const fallbackKey = window.FreshMarketConfig?.SUPABASE_ANON_KEY || '';
    const sbUrl = localStorage.getItem('freshmarket_supabase_url') || fallbackUrl;
    const sbKey = localStorage.getItem('freshmarket_supabase_key') || fallbackKey;
    const adapter = (sbUrl && sbKey && isValidSupabaseUrl(sbUrl)) ? new SupabaseAdapter(sbUrl, sbKey) : null;

    if (!adapter) {
      this.showToast('❌ Supabase не настроен для синхронизации', 'error');
      return;
    }

    const btn = this.btnSyncDbFromDict;
    if (btn) btn.classList.add('loading');

    try {
      // 1. Reload fresh dictionary from disk (unless custom file imported) and fresh products from Supabase
      if (reloadFromDisk && !this.hasImportedCustomDictFile) {
        await loadProduceDictionary();
      }
      const liveProducts = await adapter.getAll();
      this.products = liveProducts;

      const dictItems = Array.isArray(PRODUCE_DICTIONARY) ? PRODUCE_DICTIONARY : [];
      if (dictItems.length === 0) {
        this.showToast('❌ Словарь пуст или не загружен', 'error');
        return;
      }

      // 2. Analyze differences and duplicates
      const dbDuplicates = this.detectDatabaseDuplicates(liveProducts);
      const dupIds = new Set(dbDuplicates.map(x => x.duplicate.id));
      const cleanProducts = liveProducts.filter(p => !dupIds.has(p.id));

      const matchedIds = new Set();
      const toInsert = [];
      const toUpdate = [];

      dictItems.forEach(d => {
        const dbMatch = this.findDatabaseMatch(d, cleanProducts, matchedIds);
        if (!dbMatch) {
          toInsert.push(d);
          return;
        }
        matchedIds.add(dbMatch.id);

        const fields = {};
        if (d.ru && (!dbMatch.name_ru || dbMatch.name_ru.trim() !== d.ru.trim())) {
          fields.name_ru = d.ru;
        }
        if (d.en && (!dbMatch.name_en || dbMatch.name_en.trim() !== d.en.trim())) {
          fields.name_en = d.en;
        }
        if (d.cat && dbMatch.category !== d.cat) {
          fields.category = d.cat;
        }
        if (d.kh && (!dbMatch.name_kh || dbMatch.name_kh.trim() !== d.kh.trim())) {
          fields.name_kh = d.kh;
        }
        if (d.desc && (!dbMatch.description || !dbMatch.description.trim())) {
          fields.description = d.desc;
        }
        if (d.form && (!dbMatch.form || dbMatch.form.trim() !== d.form.trim())) {
          fields.form = d.form;
        }
        if (d.ua && dbMatch.name_ua !== undefined && (!dbMatch.name_ua || dbMatch.name_ua.trim() !== d.ua.trim())) {
          fields.name_ua = d.ua;
        }
        if (d.fr && dbMatch.name_fr !== undefined && (!dbMatch.name_fr || dbMatch.name_fr.trim() !== d.fr.trim())) {
          fields.name_fr = d.fr;
        }

        if (Object.keys(fields).length > 0) {
          toUpdate.push({ product: dbMatch, fields });
        }
      });

      if (toInsert.length === 0 && toUpdate.length === 0 && dbDuplicates.length === 0) {
        this.showToast('✅ База уже на 100% синхронизирована со словарём', 'success');
        await this.auditDictionaryConsistency();
        return;
      }

      const confirmParts = [];
      if (toInsert.length > 0) confirmParts.push(`• Добавить новых товаров из словаря: ${toInsert.length}`);
      if (toUpdate.length > 0) confirmParts.push(`• Обновить поля существующих товаров (без потери цен и фото): ${toUpdate.length}`);
      if (dbDuplicates.length > 0) confirmParts.push(`• Очистить дубликаты в базе: ${dbDuplicates.length}`);

      const confirmMsg = `Выполнить синхронизацию базы Supabase со словарём (${dictItems.length} поз.)?\n\n${confirmParts.join('\n')}`;
      if (!confirm(confirmMsg)) return;

      let insertedCount = 0;
      let updatedCount = 0;
      let dedupCount = 0;
      const errors = [];

      // 3. Try atomic server-side RPC first (fastest, 1 transaction)
      let rpcSucceeded = false;
      try {
        const rpcRes = await adapter.syncFromDictionaryRpc(dictItems);
        if (rpcRes && rpcRes.success) {
          rpcSucceeded = true;
          insertedCount = Number(rpcRes.inserted || 0);
          updatedCount = Number(rpcRes.updated || 0);
          dedupCount = Number(rpcRes.deduplicated || 0);
        }
      } catch (rpcErr) {
        console.warn('[Sync] Server RPC fallback to REST batch sync:', rpcErr.message || rpcErr);
      }

      // 4. Fallback to REST API if RPC is not yet installed in DB
      if (!rpcSucceeded) {
        // 4a. Remove duplicate rows
        for (const { duplicate } of dbDuplicates) {
          try {
            await adapter.delete(duplicate.id);
            dedupCount++;
          } catch (err) {
            errors.push(`Удаление дубликата ${duplicate.name_en}: ${err.message || err}`);
          }
        }

        // 4b. Update existing products
        for (const { product, fields } of toUpdate) {
          try {
            await adapter.update(product.id, fields);
            updatedCount++;
          } catch (err) {
            // Retry without name_ua/name_fr if columns were not migrated yet
            const safeFields = { ...fields };
            delete safeFields.name_ua;
            delete safeFields.name_fr;
            if (Object.keys(safeFields).length > 0) {
              try {
                await adapter.update(product.id, safeFields);
                updatedCount++;
              } catch (err2) {
                errors.push(`Обновление ${product.name_ru || product.name_en}: ${err2.message || err2}`);
              }
            }
          }
        }

        // 4c. Batch insert missing products in chunks of 50
        if (toInsert.length > 0) {
          const chunkSize = 50;
          for (let i = 0; i < toInsert.length; i += chunkSize) {
            const chunk = toInsert.slice(i, i + chunkSize).map(d => ({
              id: generateUUID(),
              name_ru: (d.ru || '').trim(),
              name_en: (d.en || '').trim(),
              name_kh: (d.kh || '').trim(),
              category: (d.cat || 'other').trim(),
              form: (d.form || 'Целый').trim(),
              description: (d.desc || '').trim(),
              img_url: d.img_url && d.img_url.trim() ? d.img_url.trim() : null,
              price: null,
              unit: '1 кг',
              price_currency: 'KHR',
              created_at: new Date().toISOString()
            }));
            try {
              const created = await adapter.createBatch(chunk);
              insertedCount += Array.isArray(created) ? created.length : chunk.length;
            } catch (err) {
              errors.push(`Пакетная вставка (${i + 1}..${i + chunk.length}): ${err.message || err}`);
            }
          }
        }
      }

      // 5. Reload updated catalog from Supabase and refresh UI
      this.products = await adapter.getAll();
      this.updateStats();
      this.renderRecentList();
      this.renderProductsList();
      this.renderCategoriesGrid();
      this.renderCategoryStatsBreakdown();
      this.renderCategoryFilterPills();
      this.renderSettingsDictionary();

      if (this.dictSyncMatchBadge) {
        this.dictSyncMatchBadge.textContent = `${this.products.length} / ${dictItems.length} в базе`;
        this.dictSyncMatchBadge.className = errors.length === 0 ? 'badge badge-success' : 'badge badge-warning';
      }

      if (this.dictSyncReportBox) {
        this.dictSyncReportBox.style.display = 'block';
        this.dictSyncReportBox.innerHTML = `
          <div style="color: var(--accent-emerald, #10b981); font-weight: 600; margin-bottom: 4px;">
            Синхронизация завершена! Всего товаров в базе: ${this.products.length}.
          </div>
          <div style="color: var(--text-secondary);">
            Добавлено новых: <strong>${insertedCount}</strong> • Обновлено существующих: <strong>${updatedCount}</strong>${dedupCount > 0 ? ` • Очищено дубликатов: <strong>${dedupCount}</strong>` : ''}
          </div>
          ${errors.length > 0 ? `<div style="color: var(--accent-coral, #ef4444); margin-top: 6px;">Ошибки: ${this.escapeHtml(errors.join('; '))}</div>` : ''}
        `;
      }

      this.showToast(`✅ База синхронизирована (+${insertedCount} новых, ~${updatedCount} обновл.)`, 'success');
    } catch (err) {
      console.error('[Sync] Error syncing database from dictionary:', err);
      this.showToast(`❌ Ошибка синхронизации: ${err.message || err}`, 'error');
    } finally {
      if (btn) btn.classList.remove('loading');
    }
  }

  async importDictionaryJson(file) {
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      let loadedItems = [];

      if (Array.isArray(data)) {
        loadedItems = data;
        PRODUCE_DICTIONARY_SECTIONS = { core: data, from_database: [] };
      } else if (data && typeof data === 'object') {
        const core = Array.isArray(data.core) ? data.core : [];
        const fromDb = Array.isArray(data.from_database) ? data.from_database : [];
        PRODUCE_DICTIONARY_SECTIONS = { core, from_database: fromDb };
        loadedItems = [...core, ...fromDb];
      }

      if (loadedItems.length === 0) {
        this.showToast('❌ Выбранный JSON-файл не содержит записей словаря', 'error');
        return;
      }

      PRODUCE_DICTIONARY = loadedItems;
      window.PRODUCE_DICTIONARY = PRODUCE_DICTIONARY;
      window.PRODUCE_DICTIONARY_SECTIONS = PRODUCE_DICTIONARY_SECTIONS;
      this.hasImportedCustomDictFile = true;

      this.updateStats();
      this.renderSettingsDictionary();
      await this.auditDictionaryConsistency(false);
      this.showToast(`✅ Загружен словарь из файла: ${loadedItems.length} поз.`, 'success');

      await this.syncDatabaseFromDictionary(false);
    } catch (err) {
      console.error('[Sync] Error importing dictionary JSON:', err);
      this.showToast(`❌ Ошибка чтения JSON-файла: ${err.message || err}`, 'error');
    }
  }

  exportDictionaryJson() {
    const core = (typeof PRODUCE_DICTIONARY_SECTIONS !== 'undefined' && PRODUCE_DICTIONARY_SECTIONS.core) ? PRODUCE_DICTIONARY_SECTIONS.core : (PRODUCE_DICTIONARY || []);
    const fromDb = (typeof PRODUCE_DICTIONARY_SECTIONS !== 'undefined' && PRODUCE_DICTIONARY_SECTIONS.from_database) ? PRODUCE_DICTIONARY_SECTIONS.from_database : [];

    const exportData = {
      version: '1.5.4',
      core: core,
      from_database: fromDb
    };

    const jsonStr = JSON.stringify(exportData, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `products_dictionary_v1.5.4.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    this.showToast('✅ Словарь экспортирован в JSON-файл', 'success');
  }

  showNotification(msg, type = 'auto') {
    this.showToast(msg, type);
  }


  renderCategoryStatsBreakdown() {
    if (!this.categoryStatsGrid) return;
    this.categoryStatsGrid.innerHTML = '';

    // Count products per category
    const countMap = {};
    this.products.forEach(p => {
      countMap[p.category] = (countMap[p.category] || 0) + 1;
    });

    CATEGORIES.forEach(cat => {
      const count = (countMap[cat.name] || 0) + (countMap[cat.id] || 0);
      const pill = document.createElement('div');
      pill.className = 'category-stat-pill';
      pill.innerHTML = `
        <div class="cat-pill-left">
          <span class="cat-pill-icon">
            ${cat.img ? `<img src="../${cat.img}" class="cat-pill-brand-img" alt="${this.escapeHtml(cat.name)}" loading="lazy" />` : cat.icon}
          </span>
          <span class="cat-pill-name">${this.escapeHtml(cat.name)}</span>
        </div>
        <span class="cat-pill-count" style="${count === 0 ? 'opacity:0.4;' : ''}">${count}</span>
      `;

      pill.addEventListener('click', () => {
        this.activeFilterCategory = cat.name;
        this.updateActiveFilterPills();
        this.switchView('viewList');
      });

      this.categoryStatsGrid.appendChild(pill);
    });
  }

  renderRecentList() {
    if (!this.recentList) return;
    const recents = this.products.slice(0, 3);
    this.recentList.innerHTML = '';

    if (recents.length === 0) {
      this.recentList.innerHTML = '<div class="recent-empty">Каталог пока пуст</div>';
      return;
    }

    recents.forEach(item => {
      const div = document.createElement('div');
      div.className = 'recent-item';
      div.innerHTML = `
        <div class="recent-info">
          <div class="recent-name-en">${this.escapeHtml(item.name_en)}</div>
          ${item.name_kh ? `<div class="recent-name-kh khmer-font">${this.escapeHtml(item.name_kh)}</div>` : ''}
          ${(() => {
          const catObj = CATEGORIES.find(c => c.name === item.category || c.id === item.category);
          const catDisplayName = catObj ? catObj.name : (item.category || '');
          return `<div class="recent-name-ru">${this.escapeHtml(item.name_ru)} • <span class="recent-cat">${this.escapeHtml(catDisplayName)}</span></div>`;
        })()}
        </div>
        ${item.img_url ? `<img src="${sanitizeUrl(item.img_url)}" class="recent-img" alt="${this.escapeHtml(item.name_en)}" />` : ''}
      `;
      div.addEventListener('click', () => {
        this.switchView('viewList');
      });
      this.recentList.appendChild(div);
    });
  }

  // ------------------------------------------------------------------------
  // List Screen Rendering
  // ------------------------------------------------------------------------
  renderPriceBadge(price, unit = '') {
    if (price !== null && price !== undefined && price !== '' && !isNaN(Number(price))) {
      const khr = Number(price);
      const usd = (khr / this.khrRate).toFixed(2);
      const uInfo = getUnitInfo(unit);
      const unitLabel = uInfo ? uInfo.label : unit;
      const unitKey = uInfo ? uInfo.key : '';
      const unitSuffix = unitLabel ? ` / <span class="badge-unit-text" ${unitKey ? `data-unit-id="${this.escapeHtml(unitKey)}" data-i18n="units.${this.escapeHtml(unitKey)}"` : ''}>${this.escapeHtml(unitLabel)}</span>` : '';
      return `
        <div class="card-price-badge">
          <span class="price-khr">${Math.round(khr).toLocaleString('en-US')} ៛${unitSuffix}</span>
          <span class="price-usd">~$${usd}</span>
        </div>
      `;
    }
    return `
      <div class="card-price-badge price-na">
        <span class="price-na">n/a</span>
      </div>
    `;
  }

  initVisibilityFilter() {
    const filterEl = this.adminVisibilityFilter || document.getElementById('adminVisibilityFilter');
    if (!filterEl) return;
    filterEl.querySelectorAll('.visibility-filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextFilter = btn.dataset.visibility || 'all';
        if (nextFilter === this.visibilityFilter) return;
        this.visibilityFilter = nextFilter;
        filterEl.querySelectorAll('.visibility-filter-btn').forEach((b) => {
          b.classList.toggle('active', b.dataset.visibility === nextFilter);
        });
        this.renderProductsList();
      });
    });
  }

  async toggleProductVisibility(productId) {
    const idx = this.products.findIndex((p) => p.id === productId);
    if (idx === -1) return;
    const item = this.products[idx];
    const prevVisible = item.is_visible !== false;
    const nextVisible = !prevVisible;

    // Optimistic UI update
    this.products[idx] = { ...item, is_visible: nextVisible };
    this.renderProductsList();

    try {
      const storage = getActiveStorage();
      await storage.update(item.id, { is_visible: nextVisible });
      const title = item.name_ru || item.name_en || 'Продукт';
      this.showToast(
        nextVisible
          ? `✅ «${title}» снова показан на витрине`
          : `ℹ️ «${title}» скрыт из витрины`,
        nextVisible ? 'success' : 'info'
      );
    } catch (err) {
      // Rollback on failure
      this.products[idx] = { ...item, is_visible: prevVisible };
      this.renderProductsList();
      console.error('Toggle visibility error:', err);
      this.showToast(`❌ ${err?.message || 'Не удалось изменить видимость товара'}`, 'error');
    }
  }

  renderProductsList() {
    let list = this.products;

    // Filter by Category
    if (this.activeFilterCategory !== 'all') {
      const selectedCatObj = CATEGORIES.find(c => c.name === this.activeFilterCategory || c.id === this.activeFilterCategory);
      if (selectedCatObj) {
        list = list.filter(p => p.category === selectedCatObj.name || p.category === selectedCatObj.id);
      } else {
        list = list.filter(p => p.category === this.activeFilterCategory);
      }
    }

    // Filter by Search Query
    if (this.searchQuery) {
      list = list.filter(p =>
        (p.name_en && p.name_en.toLowerCase().includes(this.searchQuery)) ||
        (p.name_ru && p.name_ru.toLowerCase().includes(this.searchQuery)) ||
        (p.name_kh && p.name_kh.toLowerCase().includes(this.searchQuery)) ||
        (p.description && p.description.toLowerCase().includes(this.searchQuery))
      );
    }

    const isMissingPhoto = (p) => !(p && p.img_url && String(p.img_url).trim());
    const isMissingPrice = (p) => {
      if (!p || p.price === null || p.price === undefined || p.price === '') return true;
      const num = Number(p.price);
      return !Number.isFinite(num) || num <= 0;
    };

    const totalAllInScope = list.length;
    const totalHiddenInScope = list.filter((p) => p.is_visible === false).length;
    const totalVisibleInScope = totalAllInScope - totalHiddenInScope;
    const totalNoPhotoInScope = list.filter(isMissingPhoto).length;
    const totalNoPriceInScope = list.filter(isMissingPrice).length;

    const visCountAllEl = document.getElementById('visCountAll');
    const visCountVisibleEl = document.getElementById('visCountVisible');
    const visCountHiddenEl = document.getElementById('visCountHidden');
    const visCountNoPhotoEl = document.getElementById('visCountNoPhoto');
    const visCountNoPriceEl = document.getElementById('visCountNoPrice');
    if (visCountAllEl) visCountAllEl.textContent = String(totalAllInScope);
    if (visCountVisibleEl) visCountVisibleEl.textContent = String(totalVisibleInScope);
    if (visCountHiddenEl) visCountHiddenEl.textContent = String(totalHiddenInScope);
    if (visCountNoPhotoEl) visCountNoPhotoEl.textContent = String(totalNoPhotoInScope);
    if (visCountNoPriceEl) visCountNoPriceEl.textContent = String(totalNoPriceInScope);

    // Filter by Visibility & Completeness (all / visible / hidden / no_photo / no_price)
    if (this.visibilityFilter === 'visible') {
      list = list.filter((p) => p.is_visible !== false);
    } else if (this.visibilityFilter === 'hidden') {
      list = list.filter((p) => p.is_visible === false);
    } else if (this.visibilityFilter === 'no_photo') {
      list = list.filter(isMissingPhoto);
    } else if (this.visibilityFilter === 'no_price') {
      list = list.filter(isMissingPrice);
    }

    // Sort alphabetically according to the active UI language
    const currentLang = (window.i18n ? window.i18n.currentLang : 'ru').toLowerCase();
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
    const getSortName = (item) => {
      if (currentLang === 'en') return (item.name_en || item.name_ru || '').trim();
      if (currentLang === 'km') return (item.name_kh || item.name_en || '').trim();
      if (currentLang === 'fr') return (item.name_fr || item.name_en || item.name_ru || '').trim();
      if (currentLang === 'ua' || currentLang === 'uk') return (item.name_ua || item.name_ru || '').trim();
      return (item.name_ru || item.name_en || '').trim();
    };
    list = [...list].sort((a, b) => collator.compare(getSortName(a), getSortName(b)));

    this.applyAdminLayout(this.adminLayout);
    this.productsGrid.innerHTML = '';

    if (list.length === 0) {
      this.emptyState.style.display = 'flex';
      if (this.adminProductsToolbar) {
        // Keep toolbar visible when products exist so admin can switch visibility filter back
        this.adminProductsToolbar.style.display = this.products.length > 0 ? 'flex' : 'none';
      }
      return;
    }

    this.emptyState.style.display = 'none';
    if (this.adminProductsToolbar) {
      this.adminProductsToolbar.style.display = 'flex';
    }

    const eyeSvg = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
    const eyeOffSvg = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`;

    list.forEach(item => {
      const catObj = CATEGORIES.find(c => c.name === item.category || c.id === item.category);
      const catIcon = catObj ? catObj.icon : '📦';
      const catImg = catObj && catObj.img ? `../${catObj.img}` : null;
      const catId = catObj ? catObj.id : (item.category || 'other');
      const catName = catObj ? catObj.name : item.category;
      const formInfo = getFormInfo(item.form);
      const isHidden = item.is_visible === false;

      const card = document.createElement('div');
      card.className = `product-card shop-product-card admin-product-card${isHidden ? ' is-hidden-product' : ''}`;
      card.setAttribute('data-id', item.id);

      card.innerHTML = `
        <!-- 1. Photo Container with Price Badge, Visibility & Edit Action Buttons -->
        <div class="card-slider-viewport">
          <div class="card-photo-container" data-id="${item.id}" title="Редактировать">
            ${item.img_url ? `
              <img src="${sanitizeUrl(item.img_url)}" class="card-photo-full" alt="${this.escapeHtml(item.name_en)}" loading="lazy" />
            ` : `
              <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; font-size: 52px;" title="Редактировать">
                ${catImg ? `<img src="${catImg}" class="card-empty-brand-img" alt="${this.escapeHtml(catName)}" loading="lazy" />` : catIcon}
              </div>
            `}
            ${isHidden ? '<span class="card-hidden-badge">Скрыт</span>' : ''}
            ${this.renderPriceBadge(item.price, item.unit)}
            <button type="button" class="card-btn-visibility${isHidden ? ' is-hidden' : ''}" data-id="${item.id}" title="${isHidden ? 'Показать на витрине' : 'Скрыть из витрины'}" aria-label="${isHidden ? 'Показать на витрине' : 'Скрыть из витрины'}">
              ${isHidden ? eyeOffSvg : eyeSvg}
            </button>
            <button type="button" class="card-btn-edit" data-id="${item.id}" title="Редактировать" aria-label="Редактировать">
              ✏️
            </button>
          </div>
        </div>

        <!-- 2. Product Names Block -->
        <div class="card-names-block">
          <div class="card-header-row">
            <div class="card-name-title-wrap">
              <div class="card-name-en card-name-primary">${this.escapeHtml(item.name_en)}</div>
            </div>
          </div>
          ${item.name_kh ? `<div class="card-name-kh khmer-font">${this.escapeHtml(item.name_kh)}</div>` : ''}
          ${item.name_ru ? `<div class="card-name-ru">${this.escapeHtml(item.name_ru)}</div>` : ''}
        </div>

        <!-- 3. Badges Block (Category Icon & Form Badge) -->
        <div class="card-badges">
          <span class="badge badge-category" data-cat-id="${this.escapeHtml(catId)}" title="${this.escapeHtml(catName)}" aria-label="${this.escapeHtml(catName)}">
            ${catImg ? `
              <img src="${catImg}" class="badge-cat-brand-img" alt="${this.escapeHtml(catName)}" loading="lazy" />
            ` : `
              <span class="badge-cat-icon">${catIcon}</span>
            `}
            <span class="badge-cat-name">${this.escapeHtml(catName)}</span>
          </span>
          ${formInfo && formInfo.label ? `
            <span class="badge badge-form" ${formInfo.key ? `data-form-id="${this.escapeHtml(formInfo.key)}"` : ''}>${this.escapeHtml(formInfo.label)}</span>
          ` : ''}
        </div>
      `;

      const visBtn = card.querySelector('.card-btn-visibility');
      if (visBtn) {
        visBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.toggleProductVisibility(item.id);
        });
      }

      card.addEventListener('click', () => {
        this.openEditModal(item);
      });

      this.productsGrid.appendChild(card);
    });
  }

  // ------------------------------------------------------------------------
  // Swipe Actions Controller (Swipe Left to Reveal Edit/Delete)
  // ------------------------------------------------------------------------
  closeAllSwipes(exceptContainer = null) {
    const swipedCards = document.querySelectorAll('.swipe-card-content.swiped-open');
    swipedCards.forEach(card => {
      if (!exceptContainer || !exceptContainer.contains(card)) {
        card.style.transform = 'translateX(0px)';
        card.classList.remove('swiped-open');
      }
    });
  }

  initSwipeGesture(container) {
    const card = container.querySelector('.swipe-card-content');
    let startX = 0;
    let startY = 0;
    let currentX = 0;
    let isSwiping = false;
    let isHorizontal = null;
    const maxRevealWidth = 110; // width of 2 action buttons

    const handleStart = (clientX, clientY) => {
      if (this.adminLayout === 'grid-2') return;
      this.closeAllSwipes(container);
      startX = clientX;
      startY = clientY;
      currentX = card.classList.contains('swiped-open') ? -maxRevealWidth : 0;
      isSwiping = true;
      isHorizontal = null;
      card.style.transition = 'none';
    };

    const handleMove = (clientX, clientY, e) => {
      if (!isSwiping) return;

      const deltaX = clientX - startX;
      const deltaY = clientY - startY;

      // Determine gesture direction on initial move
      if (isHorizontal === null) {
        if (Math.abs(deltaX) > 6 || Math.abs(deltaY) > 6) {
          isHorizontal = Math.abs(deltaX) > Math.abs(deltaY);
        }
      }

      if (!isHorizontal) return;

      if (e && e.cancelable) {
        e.preventDefault();
      }

      let newX = currentX + deltaX;

      // Resistance when dragging right past 0 or left past -maxRevealWidth
      if (newX > 0) {
        newX = newX * 0.2;
      } else if (newX < -maxRevealWidth) {
        newX = -maxRevealWidth + (newX + maxRevealWidth) * 0.2;
      }

      card.style.transform = `translateX(${newX}px)`;
    };

    const handleEnd = (clientX) => {
      if (!isSwiping) return;
      isSwiping = false;
      card.style.transition = 'transform 0.22s cubic-bezier(0.16, 1, 0.3, 1)';

      const deltaX = clientX - startX;
      const finalX = currentX + deltaX;

      // Snap logic
      if (card.classList.contains('swiped-open')) {
        if (deltaX > 25) {
          // Closed by swipe right
          card.style.transform = 'translateX(0px)';
          card.classList.remove('swiped-open');
        } else {
          // Keep open
          card.style.transform = `translateX(-${maxRevealWidth}px)`;
        }
      } else {
        if (finalX < -40) {
          // Open
          card.style.transform = `translateX(-${maxRevealWidth}px)`;
          card.classList.add('swiped-open');
        } else {
          // Snap closed
          card.style.transform = 'translateX(0px)';
          card.classList.remove('swiped-open');
        }
      }
    };

    // Touch Event Listeners (Mobile)
    card.addEventListener('touchstart', (e) => {
      const touch = e.touches[0];
      handleStart(touch.clientX, touch.clientY);
    }, { passive: true });

    card.addEventListener('touchmove', (e) => {
      const touch = e.touches[0];
      handleMove(touch.clientX, touch.clientY, e);
    }, { passive: false });

    card.addEventListener('touchend', (e) => {
      const touch = e.changedTouches[0];
      handleEnd(touch.clientX);
    });

    card.addEventListener('touchcancel', (e) => {
      const touch = e.changedTouches[0];
      handleEnd(touch ? touch.clientX : startX);
    });

    // Pointer Event Listeners (Desktop mouse drag)
    card.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button === 0) {
        handleStart(e.clientX, e.clientY);

        const onPointerMove = (moveEvent) => {
          handleMove(moveEvent.clientX, moveEvent.clientY, moveEvent);
        };

        const onPointerUp = (upEvent) => {
          handleEnd(upEvent.clientX);
          window.removeEventListener('pointermove', onPointerMove);
          window.removeEventListener('pointerup', onPointerUp);
        };

        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('pointerup', onPointerUp);
      }
    });

    // Tap card to close if open
    card.addEventListener('click', (e) => {
      if (card.classList.contains('swiped-open')) {
        e.stopPropagation();
        card.style.transition = 'transform 0.2s ease';
        card.style.transform = 'translateX(0px)';
        card.classList.remove('swiped-open');
      }
    });
  }

  // ------------------------------------------------------------------------
  // Edit Modal (Dropdown for Forms & Full Photo Edit Support)
  // ------------------------------------------------------------------------
  openEditModal(item) {
    this.editModalImageBase64 = item.img_url || '';

    // Collect all available form options + current form if not in list
    const formOptions = FORMS.filter(f => f.id !== 'custom').map(f => f.label);
    if (item.form && !formOptions.includes(item.form)) {
      formOptions.push(item.form);
    }

    this.modalBody.innerHTML = `
      <form id="editForm" class="product-form" novalidate>
        <!-- 1. PHOTO / IMAGE (First - triggers visual AI analysis) -->
        <div class="form-group photo-block">
          <div class="photo-block-header">
            <label class="field-label">1. Фото продукта</label>
            <span class="ai-badge">✨ AI Автозаполнение</span>
          </div>
          <div class="image-picker-zone" id="editImagePickerZone">
            <input type="file" id="editImageFile" accept="image/*" class="file-input-hidden" />
            <div class="image-placeholder" id="editImagePlaceholder" style="display: ${this.editModalImageBase64 ? 'none' : 'flex'};">
              <div class="cam-icon">📷</div>
              <span class="picker-text">Сделайте фото или выберите из галереи</span>
              <span class="picker-subtext">ИИ автоматически определит продукт и заполнит поля</span>
            </div>
            <div class="image-preview-container" id="editImagePreviewContainer" style="display: ${this.editModalImageBase64 ? 'block' : 'none'};">
              <img id="editImagePreview" src="${sanitizeUrl(this.editModalImageBase64)}" alt="Превью" />
              <div class="ai-scan-overlay" id="editAiScanOverlay" style="display: none;">
                <div class="ai-scan-line"></div>
                <div class="ai-scan-status">
                  <span class="spinner ai-spinner"></span>
                  <span class="ai-scan-text">Распознаём продукт...</span>
                </div>
              </div>
              <button type="button" class="btn-remove-photo" id="editBtnRemovePhoto" title="Удалить фото">✕</button>
            </div>
          </div>
        </div>

        <!-- 2. NAMES BLOCK (EN, RU mandatory, KH Khmer with (transcription) + Online Lookup) -->
        <div class="form-group names-block">
          <div class="names-block-header">
            <label class="field-label">2. Названия <span class="req-star">*</span></label>
            <button type="button" class="btn-lookup" id="btnEditLookup"
              title="Автоматически найти перевод и кхмерское название с транскрипцией">
              <span class="lookup-icon">✨</span>
              <span class="lookup-text">Автопоиск (EN/RU/KH)</span>
              <span class="spinner" id="editLookupSpinner"></span>
            </button>
          </div>

          <!-- EN Name (Mandatory) -->
          <div class="input-wrap has-suggestions" style="position:relative;">
            <span class="input-lang-badge">EN *</span>
            <input type="text" id="editNameEn" class="text-input" value="${this.escapeHtml(item.name_en)}"
              placeholder="e.g. Chicken, Lemongrass, Garlic" autocomplete="off" required />
            <div class="suggestions-popup edit-suggestions-popup" id="editSuggestionsEn" style="display:none;"></div>
          </div>

          <!-- RU Name (Mandatory) -->
          <div class="input-wrap has-suggestions" style="position:relative;">
            <span class="input-lang-badge">RU *</span>
            <input type="text" id="editNameRu" class="text-input" value="${this.escapeHtml(item.name_ru)}"
              placeholder="напр. Курица, Лемонграсс, Чеснок" autocomplete="off" required />
            <div class="suggestions-popup edit-suggestions-popup" id="editSuggestionsRu" style="display:none;"></div>
          </div>

          <!-- KH Name (Khmer script + English transcription in brackets) -->
          <div class="input-wrap khmer-wrap">
            <span class="input-lang-badge kh-badge">KH</span>
            <input type="text" id="editNameKh" class="text-input khmer-input"
              placeholder="напр. សាច់មាន់ (Sach Moan), ស្លឹកគ្រៃ (Sloek Krey)"
              value="${this.escapeHtml(item.name_kh || '')}" autocomplete="off" />
          </div>
          <div class="field-hint">Подсказки появляются автоматически при вводе или анализе фото.</div>
        </div>

        <!-- 3. CATEGORY -->
        <div class="form-group">
          <label class="field-label">3. Категория <span class="req-star">*</span></label>
          <select id="editCategory" class="text-input select-input" required>
            ${CATEGORIES.map(c => `<option value="${c.name}" ${c.name === item.category || c.id === item.category ? 'selected' : ''}>${c.icon} ${c.name}</option>`).join('')}
          </select>
        </div>

        <!-- 4. FORM / STATE -->
        <div class="form-group">
          <label class="field-label">4. Форма / Состояние продукта</label>
          <select id="editFormSelect" class="text-input select-input">
            ${formOptions.map(f => `<option value="${f}" ${f === item.form ? 'selected' : ''}>${f}</option>`).join('')}
          </select>
        </div>

        <!-- 5. ESTIMATED MARKET PRICE & UNIT -->
        <div class="form-group price-block">
          <label class="field-label">5. Примерная цена и фасовка / вес</label>
          <div class="price-unit-row">
            <div class="currency-select-wrap">
              <select id="editCurrency" class="text-input select-input currency-select">
                <option value="KHR" selected>៛ KHR</option>
                <option value="USD">$ USD</option>
              </select>
            </div>
            <div class="price-input-wrap">
              <input type="number" step="100" min="0" id="editPrice" class="text-input"
                value="${item.price !== null && item.price !== undefined && item.price !== '' ? item.price : ''}"
                placeholder="напр. 6000" />
            </div>
            <div class="unit-input-wrap">
              <select id="editUnit" class="text-input select-input unit-select">
                ${UNITS.map(u => {
      const currentUnitKey = (getUnitInfo(item.unit) || {}).key;
      const isSel = (currentUnitKey === u.id || item.unit === u.id || item.unit === u.label);
      return `<option value="${u.id}" ${isSel ? 'selected' : ''}>${u.label}</option>`;
    }).join('')}
              </select>
            </div>
          </div>
          <div class="form-field-hint" id="editPriceHint" style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">
            ${item.price !== null && item.price !== undefined && item.price !== '' && !isNaN(Number(item.price)) ? `≈ $${(Number(item.price) / this.khrRate).toFixed(2)} (по курсу 1 USD = ${this.khrRate.toLocaleString('en-US')} KHR)` : `≈ $0.00 (по курсу 1 USD = ${this.khrRate.toLocaleString('en-US')} KHR)`}
          </div>
          <div id="editAllowedUnitsContainer"></div>
        </div>

        <!-- 6. DESCRIPTION / NOTES -->
        <div class="form-group">
          <label class="field-label">6. Описание / Заметки</label>
          <textarea id="editDescription" class="text-input textarea-input" rows="3"
            placeholder="Вкус, как выбирать на рынке, в какие блюда добавлять...">${this.escapeHtml(item.description || '')}</textarea>
        </div>

        <!-- 7. STOREFRONT VISIBILITY -->
        <div class="form-group">
          <label class="visibility-toggle-row" for="editIsVisible">
            <span class="visibility-toggle-info">
              <span class="visibility-toggle-title">Показывать на витрине</span>
              <span class="visibility-toggle-desc">Скрытые товары не видны покупателям в магазине</span>
            </span>
            <input type="checkbox" id="editIsVisible" class="visibility-toggle-checkbox" ${item.is_visible !== false ? 'checked' : ''} />
          </label>
        </div>

        <!-- FORM ACTIONS (Delete | Cancel | Save) -->
        <div class="form-actions" style="margin-top:14px; display:flex; gap:8px;">
          <button type="button" class="btn btn-danger" id="btnDeleteFromEdit" style="margin-right:auto;">🗑️ Удалить</button>
          <button type="button" class="btn btn-secondary" id="btnCancelEdit">Отмена</button>
          <button type="submit" class="btn btn-primary" id="btnSaveEdit">Сохранить</button>
        </div>
      </form>
    `;

    // Elements inside edit modal
    const editImagePickerZone = document.getElementById('editImagePickerZone');
    const editImageFile = document.getElementById('editImageFile');
    const editImagePlaceholder = document.getElementById('editImagePlaceholder');
    const editImagePreviewContainer = document.getElementById('editImagePreviewContainer');
    const editImagePreview = document.getElementById('editImagePreview');
    const editAiScanOverlay = document.getElementById('editAiScanOverlay');
    const editBtnRemovePhoto = document.getElementById('editBtnRemovePhoto');

    const editNameEn = document.getElementById('editNameEn');
    const editNameRu = document.getElementById('editNameRu');
    const editNameKh = document.getElementById('editNameKh');
    const editSuggestionsEn = document.getElementById('editSuggestionsEn');
    const editSuggestionsRu = document.getElementById('editSuggestionsRu');
    const btnEditLookup = document.getElementById('btnEditLookup');
    const editCategory = document.getElementById('editCategory');
    const editFormSelect = document.getElementById('editFormSelect');
    const editCurrency = document.getElementById('editCurrency');
    const editPrice = document.getElementById('editPrice');
    const editUnit = document.getElementById('editUnit');
    const editAllowedUnitsContainer = document.getElementById('editAllowedUnitsContainer');
    const editPriceHint = document.getElementById('editPriceHint');
    const editDescription = document.getElementById('editDescription');
    const btnCancelEdit = document.getElementById('btnCancelEdit');
    const btnDeleteFromEdit = document.getElementById('btnDeleteFromEdit');

    let editAllowedUnitsCtrl = null;
    if (editAllowedUnitsContainer && window.FreshMarketQtySelector && typeof window.FreshMarketQtySelector.renderConfig === 'function') {
      editAllowedUnitsCtrl = window.FreshMarketQtySelector.renderConfig(editAllowedUnitsContainer, {
        baseUnit: editUnit ? editUnit.value : (item.unit || '1_kg'),
        allowedUnits: item.allowed_units,
        category: normalizeCategoryToSlug(item.category || ''),
        form: item.form || 'Целый'
      });
      if (editUnit) {
        editUnit.addEventListener('change', () => {
          editAllowedUnitsCtrl.syncWithContext({ baseUnit: editUnit.value });
        });
      }
      if (editCategory) {
        editCategory.addEventListener('change', () => {
          editAllowedUnitsCtrl.syncWithContext({ category: normalizeCategoryToSlug(editCategory.value) });
        });
      }
      if (editFormSelect) {
        editFormSelect.addEventListener('change', () => {
          editAllowedUnitsCtrl.syncWithContext({ form: editFormSelect.value });
        });
      }
    }

    if (btnCancelEdit) {
      btnCancelEdit.addEventListener('click', () => {
        this.closeEditModal();
      });
    }

    if (btnDeleteFromEdit) {
      btnDeleteFromEdit.addEventListener('click', () => {
        this.closeEditModal();
        this.handleDelete(item.id, item.name_en);
      });
    }

    // Live Price Conversion & Currency Switch in Edit Modal
    if (editCurrency && editPrice && editPriceHint) {
      editCurrency.addEventListener('change', () => {
        const cur = editCurrency.value;
        const val = editPrice.value.trim();
        if (val !== '' && !isNaN(Number(val))) {
          const num = Number(val);
          if (cur === 'USD') {
            editPrice.value = (num / this.khrRate).toFixed(2);
            editPrice.step = '0.01';
            editPrice.placeholder = 'напр. 1.50';
          } else {
            editPrice.value = Math.round(num * this.khrRate);
            editPrice.step = '100';
            editPrice.placeholder = 'напр. 6000';
          }
        } else {
          if (cur === 'USD') {
            editPrice.step = '0.01';
            editPrice.placeholder = 'напр. 1.50';
          } else {
            editPrice.step = '100';
            editPrice.placeholder = 'напр. 6000';
          }
        }
        this.updatePriceHint(cur, editPrice.value.trim(), editPriceHint);
      });

      editPrice.addEventListener('input', () => {
        this.updatePriceHint(editCurrency.value, editPrice.value.trim(), editPriceHint);
      });
    }

    const editCtx = {
      editNameEn,
      editNameRu,
      editNameKh,
      editCategory,
      editFormSelect,
      editDescription,
      editAiScanOverlay,
      btnEditLookup
    };

    // Hook photo events inside edit modal
    editImagePickerZone.addEventListener('click', (e) => {
      if (e.target !== editBtnRemovePhoto) {
        editImageFile.click();
      }
    });

    editImageFile.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (file) {
        try {
          const base64 = await compressImage(file, 800, 0.75);
          this.editModalImageBase64 = base64;
          editImagePreview.src = base64;
          editImagePlaceholder.style.display = 'none';
          editImagePreviewContainer.style.display = 'block';

          // Trigger Gemini Vision AI analysis for edit modal
          this.analyzeImageWithGemini(base64, true, editCtx);
        } catch (err) {
          this.showToast('Ошибка при загрузке фото');
        }
      }
    });

    editBtnRemovePhoto.addEventListener('click', (e) => {
      e.stopPropagation();
      this.editModalImageBase64 = '';
      editImagePreview.src = '';
      editImageFile.value = '';
      editImagePlaceholder.style.display = 'flex';
      editImagePreviewContainer.style.display = 'none';
      if (editAiScanOverlay) editAiScanOverlay.style.display = 'none';
    });

    // Hook autocomplete suggestions for edit modal inputs
    this.bindSuggestionsToInput(editNameEn, editSuggestionsEn, 'en', true, editCtx);
    this.bindSuggestionsToInput(editNameRu, editSuggestionsRu, 'ru', true, editCtx);

    // Hook smart lookup button in edit modal
    if (btnEditLookup) {
      btnEditLookup.addEventListener('click', () => this.handleLookup(true, editCtx));
    }

    // Handle Edit Form Submission
    const editForm = document.getElementById('editForm');
    editForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const nameEn = document.getElementById('editNameEn').value.trim();
      const nameRu = document.getElementById('editNameRu').value.trim();

      if (!nameEn) {
        this.showToast('Заполните поле Name (EN)');
        return;
      }
      if (!nameRu) {
        this.showToast('Заполните поле Название (RU)');
        return;
      }

      let finalImgUrl = this.editModalImageBase64;
      if (finalImgUrl && finalImgUrl.startsWith('data:') && CloudinaryService.isConfigured()) {
        try {
          this.showToast('☁️ Загружаем фото в Cloudinary...');
          finalImgUrl = await CloudinaryService.upload(finalImgUrl);
          this.editModalImageBase64 = finalImgUrl;
        } catch (err) {
          console.warn('Cloudinary upload failed, keeping base64:', err);
          this.showToast('⚠️ Не удалось загрузить в Cloudinary, сохранено локально');
        }
      }

      // Final Dictionary Check on edit save: only populate missing fields
      let finalNameKh = document.getElementById('editNameKh').value.trim();
      let finalCat = document.getElementById('editCategory').value;
      let finalForm = document.getElementById('editFormSelect').value.trim();
      let finalDesc = document.getElementById('editDescription').value.trim();

      const dictMatch = LookupService.findInDictionary(nameEn) || LookupService.findInDictionary(nameRu);
      if (dictMatch) {
        if (dictMatch.kh && !finalNameKh) finalNameKh = dictMatch.kh;
        if (dictMatch.cat && !finalCat) finalCat = dictMatch.cat;
        if (dictMatch.desc && !finalDesc) finalDesc = dictMatch.desc;
      }

      const editCurrencyInput = document.getElementById('editCurrency');
      const editCurrencyVal = editCurrencyInput ? editCurrencyInput.value : 'KHR';
      const editPriceInput = document.getElementById('editPrice');
      const editPriceVal = editPriceInput ? editPriceInput.value.trim() : '';
      let finalPrice = null;
      if (editPriceVal !== '' && !isNaN(Number(editPriceVal))) {
        const num = parseFloat(editPriceVal);
        finalPrice = editCurrencyVal === 'USD' ? Math.round(num * this.khrRate) : Math.round(num);
      }
      const editUnitInput = document.getElementById('editUnit');
      const finalUnit = editUnitInput ? editUnitInput.value.trim() : '';
      const finalAllowedUnits = editAllowedUnitsCtrl ? editAllowedUnitsCtrl.getAllowedUnits() : item.allowed_units;
      const editIsVisibleInput = document.getElementById('editIsVisible');
      const finalIsVisible = editIsVisibleInput ? editIsVisibleInput.checked : (item.is_visible !== false);

      const updatedData = {
        category: normalizeCategoryToSlug(finalCat),
        name_en: nameEn,
        name_ru: nameRu,
        name_kh: finalNameKh,
        form: finalForm,
        price: finalPrice,
        unit: finalUnit,
        is_visible: finalIsVisible,
        ...(Array.isArray(finalAllowedUnits) && finalAllowedUnits.length > 0 ? { allowed_units: finalAllowedUnits } : {}),
        description: finalDesc,
        img_url: this.editModalImageBase64
      };

      try {
        await storage.update(item.id, updatedData);
        saveCustomProduceToDictionary(updatedData);
        const idx = this.products.findIndex(p => p.id === item.id);
        if (idx !== -1) {
          this.products[idx] = { ...this.products[idx], ...updatedData };
        }
        this.renderProductsList();
        this.renderRecentList();
        this.closeEditModal();
        this.showToast('✅ Продукт обновлен');
      } catch (err) {
        this.showToast('Ошибка при обновлении');
      }
    });

    this.editModal.style.display = 'flex';
    document.body.classList.add('modal-open');
  }

  // ------------------------------------------------------------------------
  // Utilities & Toast Notifications (Grouped via FreshMarketToast)
  // ------------------------------------------------------------------------
  showToast(msg, type = 'auto', duration = null) {
    if (!this.toastContainer) {
      this.toastContainer = document.getElementById('toastContainer');
    }
    if (window.FreshMarketToast && typeof window.FreshMarketToast.show === 'function') {
      return window.FreshMarketToast.show(msg, type, duration, {
        container: this.toastContainer,
        closeTitle: 'Закрыть'
      });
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
      toastEl._toastTimer = null;
    }
    toastEl.classList.add('toast-hiding');
    setTimeout(() => {
      if (toastEl.parentNode) {
        toastEl.parentNode.removeChild(toastEl);
      }
    }, 240);
  }

  escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  initServiceWorker() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw-admin.js', { scope: './' })
          .then((reg) => {
            console.log(getBrandLogPrefix('Admin'), 'Service Worker active with scope:', reg.scope);
          })
          .catch((err) => {
            console.warn(getBrandLogPrefix('Admin'), 'Service Worker registration failed:', err);
          });
      });
    }
  }
}

// Global initialization helper for Admin Auth gate
window.initAdminCatalog = function () {
  if (!window.app) {
    window.app = new App();
    window.showToast = (msg, type, duration) => window.app?.showToast(msg, type, duration);
  }
};

// Instantiate on DOM load
document.addEventListener('DOMContentLoaded', () => {
  window.initAdminCatalog();
});
