// ============================================================
// Mapeo de productos Fuxion → IDs de iFuxion + timestamps
// EXTRAÍDO de iFuxion Colombia el 02/06/2026
// Las URLs de imágenes se construyen DINÁMICAMENTE desde aquí
// ============================================================

const STORAGE_BASE = 'https://fuxionstorage.blob.core.windows.net/vhdfuxionoffix/newOffix';

// Mapeo: itemCode (en products.js) → datos de iFuxion
// timestamp formato: DDMMYYYY_HHMMSS
// Actualizado: 02/06/2026 desde ifuxion.com/MAYERLYPARDO/enrollment/products
const PRODUCT_IMAGE_MAP = {
  // ---- 1. LIMPIA ----
  'PRUNEX1-28':    { iFuxionId: 147322, timestamp: '12082024_165510' },  // PRUNEX1 DOYPACK 28 x 5gr
  'PRUNEX1-7':     { iFuxionId: 149137, timestamp: '28082025_205810' },  // PRUNEX1 DOYPACK 7 x 5 gr
  'DETOX-5':       { iFuxionId: 144168, timestamp: '02012024_184043' },  // PACK 5/14 CAJA PACK

  // ---- 2. REGENERA ----
  'FLORA-LIV':     { iFuxionId: 147559, timestamp: '05072024_224159' },  // FLORA LIV DOYPACK 28x5gr
  'BERRY-BALANCE': { iFuxionId: 147640, timestamp: '08072025_161851' },  // BERRY BALANCE DOYPACK 28 x 5 gr
  'ALPHA-BALANCE': { iFuxionId: 147646, timestamp: '24012025_222538' },  // ALPHA BALANCE CAJA 28 x 5 gr
  'PROBAL':        { iFuxionId: 147641, timestamp: '24012025_223335' },  // PROBAL CAJA 28 x 5 gr

  // ---- 3. REVITALIZA ----
  'NUTRADAY-28':   { iFuxionId: 147565, timestamp: '18072024_153552' },  // NUTRADAY DOYPACK 28 x 5gr
  'VITA-XTRAT':    { iFuxionId: 147320, timestamp: '08072024_171559' },  // VITA XTRA T+ DOYPACK 28 x 5gr
  'VITA-XTRAT-7':  { iFuxionId: 143964, timestamp: '08072024_171344' },  // VITA XTRA T+ CAJA 7 x 5 gr
  'LIQUID-FIBER':  { iFuxionId: 147562, timestamp: '24012025_222738' },  // LIQUID FIBER CAJA 28 x 5 gr
  'YOUTH-ELIXIR':  { iFuxionId: 147560, timestamp: '08072024_213313' },  // COOL AGE DOYPACK 28 x 5gr

  // ---- CONTROL DE PESO ----
  'THERMO-T3':     { iFuxionId: 147318, timestamp: '10102025_195117' },  // T T3 DOYPACK 28 x 5gr
  'NOCARB-T':      { iFuxionId: 147316, timestamp: '08072024_211909' },  // NOCARB-T DOYPACK 28 x 5gr
  'BIOPRO-FIT':    { iFuxionId: 143218, timestamp: '11092025_152757' },  // BIOPRO+ FIT CAJA 14 x 25 gr
  'BIOPRO-TECT-POTE': { iFuxionId: 143219, timestamp: '11092025_152616' },  // BIOPRO+ CAJA 14 x 25 gr
  'CAFE-FIT':      { iFuxionId: 141906, timestamp: '05052025_214106' },  // CAFÉ & CAFÉ FIT CAJA x 28 x 5 gr
  'CHOCOLATE-FIT': { iFuxionId: 147079, timestamp: '11122023_214953' },  // CHOCOLATE FIT CAJA 14 x 15gr
  'PACK-514-KETO': { iFuxionId: 144168, timestamp: '02012024_184043' },  // PACK 5/14 CAJA PACK

  // ---- LÍNEA SPORT ----
  'BIOPRO-SPORT-POTE': { iFuxionId: 143968, timestamp: '11092025_153132' },  // BIOPRO+ SPORT - PRO EDITION
  'PROTEIN-ACTIVE-CHOCOLATE': { iFuxionId: 146663, timestamp: '12082024_164523' },  // PROTEIN ACTIVE - CHOCOLATE

  // ---- LÍNEA ANTI-EDAD ----
  'BEAUTY-IN':     { iFuxionId: 147560, timestamp: '08072024_213313' },  // COOL AGE DOYPACK 28 x 5gr
  'REXET':         { iFuxionId: 147564, timestamp: '24012025_234351' },  // REXET CAJA 28 x 5 gr
  'NO-STRESS':     { iFuxionId: 147562, timestamp: '24012025_222738' },  // LIQUID FIBER (placeholder)

  // ---- LÍNEA VIGOR MENTAL ----
  'GOLDEN-FLX':    { iFuxionId: 147642, timestamp: '08072025_165450' },  // GOLDEN FLX DOYPACK 28 x 5 gr
  'ON-28':         { iFuxionId: 147563, timestamp: '27052024_013351' },  // ON DOYPACK 28 x 5gr

  // ---- LÍNEA INMUNOLÓGICA ----
  'PROBIX':        { iFuxionId: 147570, timestamp: '12082024_171419' },  // PROBIX CAJA 28 x 0.5gr
  'PASSION':       { iFuxionId: 147643, timestamp: '08112024_202806' },  // PASSION DOYPACK 28 x 5gr

  // ---- Productos adicionales de iFuxion (por si se agregan) ----
  'FLORA-LIV-7':   { iFuxionId: 149132, timestamp: '28082025_205704' },  // FLORA LIV DOYPACK 7 x 5 gr
  'NOCARB-T-7':    { iFuxionId: 149134, timestamp: '23032026_223532' },  // NOCARB-T DOYPACK 7 x 5gr
  'ON-7':          { iFuxionId: 149133, timestamp: '17112025_203249' },  // ON DOYPACK 7 x 5 gr
  'VERAMAS':       { iFuxionId: 149136, timestamp: '03022026_011059' },  // VERA+ DOYPACK 7 x 5gr
};

// ============================================================
// Funciones para construir URLs de imágenes
// ============================================================

export function getProductImageUrl(itemCode) {
  const info = PRODUCT_IMAGE_MAP[itemCode];
  if (!info) return null;
  return `${STORAGE_BASE}/productDetails/CO/CO_${info.iFuxionId}_EXT_${info.timestamp}_MAIN.jpg`;
}

export function getProductThumbnailUrl(itemCode) {
  const info = PRODUCT_IMAGE_MAP[itemCode];
  if (!info) return null;
  return `${STORAGE_BASE}/imageProducts/CO/CO_${info.iFuxionId}_EXT_${info.timestamp}_MAIN.jpg`;
}

export function getProductImages(itemCode) {
  const info = PRODUCT_IMAGE_MAP[itemCode];
  if (!info) return null;
  return {
    large: getProductImageUrl(itemCode),
    small: getProductThumbnailUrl(itemCode),
  };
}

export function hasRealImage(itemCode) {
  return itemCode in PRODUCT_IMAGE_MAP;
}

export function addProductImage(itemCode, iFuxionId, timestamp) {
  PRODUCT_IMAGE_MAP[itemCode] = { iFuxionId, timestamp };
}

const PLACEHOLDER_IMAGES = {
  'LIMPIA':        'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=600',
  'REGENERA':      'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=600',
  'REVITALIZA':    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600',
  'CONTROL_DE_PESO': 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=600',
  'SPORT':         'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=600',
  'ANTI_EDAD':     'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=600',
  'VIGOR_MENTAL':  'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600',
  'INMUNOLOGICA':  'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600',
};

export function getPlaceholderImage(category) {
  return PLACEHOLDER_IMAGES[category] || PLACEHOLDER_IMAGES['REVITALIZA'];
}

export default PRODUCT_IMAGE_MAP;
