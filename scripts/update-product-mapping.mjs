#!/usr/bin/env node

/**
 * Scraper de iFuxion para actualizar el mapping de productos
 *
 * Requiere:
 *   - IUXION_USER: usuario/email de iFuxion
 *   - IUXION_PASS: contraseña de iFuxion
 *   - Opcional: IUXION_WEB_ALIAS (default: MAYERLYPARDO)
 *
 * Uso:
 *   IUXION_USER="..." IUXION_PASS="..." node scripts/update-product-mapping.mjs
 *
 * Este script:
 *   1. Abre un navegador headless
 *   2. Navega a iFuxion
 *   3. Inicia sesión con las credenciales del distribuidor
 *   4. Obtiene el listado de productos
 *   5. Extrae URLs de imágenes de cada producto
 *   6. Parsea IDs y timestamps de las URLs
 *   7. Actualiza src/data/imageMapping.js
 */

import { chromium } from 'playwright';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ============================================================
// Configuración
// ============================================================

const WEB_ALIAS = process.env.IUXION_WEB_ALIAS || 'MAYERLYPARDO';
const IUXION_USER = process.env.IUXION_USER;
const IUXION_PASS = process.env.IUXION_PASS;
const HEADLESS = process.env.IUXION_HEADLESS !== 'false';

const STORAGE_BASE = 'https://fuxionstorage.blob.core.windows.net/vhdfuxionoffix/newOffix';

const MAPPING_FILE = path.resolve(__dirname, '..', 'src', 'data', 'imageMapping.js');
const CATALOG_FILE = path.resolve(__dirname, '..', 'src', 'data', 'catalog.json');

// ============================================================
// Funciones
// ============================================================

function parseImageUrl(url) {
  // Patrón: CO/CO_{ID}_EXT_{TIMESTAMP}_MAIN.jpg
  // o: CO_{ID}_EXT_{TIMESTAMP}_MAIN.jpg
  const match = url.match(/CO_(\d+)_EXT_(\d{8}_\d{6})_MAIN\.jpg$/);
  if (!match) return null;
  return {
    iFuxionId: parseInt(match[1], 10),
    timestamp: match[2],
    type: url.includes('/productDetails/') ? 'large' : 'small',
  };
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ============================================================
// Scraper principal
// ============================================================

async function scrape() {
  if (!IUXION_USER || !IUXION_PASS) {
    console.error('❌ ERROR: Debes definir IUXION_USER y IUXION_PASS');
    console.error('   IUXION_USER="..." IUXION_PASS="..." node scripts/update-product-mapping.mjs');
    process.exit(1);
  }

  console.log(`🔐 Iniciando sesión en iFuxion como ${IUXION_USER}...`);
  console.log(`🌐 WebAlias: ${WEB_ALIAS}`);
  console.log(`🖥️  Headless: ${HEADLESS}`);

  const browser = await chromium.launch({
    headless: HEADLESS,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    locale: 'es-CO',
  });

  const page = await context.newPage();

  try {
    // ----------------------------------------
    // Paso 1: Ir a la tienda del distribuidor
    // ----------------------------------------
    const productsUrl = `https://ifuxion.com/${WEB_ALIAS}/enrollment/products`;
    console.log(`\n📡 Navegando a: ${productsUrl}`);
    await page.goto(productsUrl, { waitUntil: 'networkidle', timeout: 30000 });

    // ----------------------------------------
    // Paso 2: Cookie consent (si aparece)
    // ----------------------------------------
    try {
      const cookieBtn = await page.locator('text=Aceptar').first();
      if (await cookieBtn.isVisible({ timeout: 3000 })) {
        await cookieBtn.click();
        console.log('🍪 Cookie consent aceptado');
        await sleep(1000);
      }
    } catch {
      // no cookie banner
    }

    // ----------------------------------------
    // Paso 3: Country selection
    // ----------------------------------------
    // A veces pide seleccionar país. Buscamos Colombia en la lista
    try {
      const countryLabel = page.locator('text=Colombia').first();
      if (await countryLabel.isVisible({ timeout: 3000 })) {
        await countryLabel.click();
        console.log('🌎 País seleccionado: Colombia');
        await sleep(1500);
      }
    } catch {
      // no country selection needed, already logged in
    }

    // ----------------------------------------
    // Paso 4: Login
    // ----------------------------------------
    let currentUrl = page.url();
    console.log(`📍 URL actual: ${currentUrl}`);

    // Si estamos en una página de login
    if (currentUrl.includes('/Login') || currentUrl.includes('/login')) {
      console.log('🔑 Página de login detectada');

      // Esperar a que cargue el formulario de login (puede ser dinámico)
      await sleep(2000);

      // Intentar diferentes selectores para el campo de usuario
      let usernameInput = null;
      for (const selector of [
        'input[name="loginName"]',
        'input[name="UserName"]',
        'input[name="username"]',
        'input[type="text"]',
        'input[type="email"]',
      ]) {
        usernameInput = page.locator(selector).first();
        if (await usernameInput.isVisible({ timeout: 1000 }).catch(() => false)) {
          break;
        }
      }

      if (!usernameInput) {
        // Si no encontramos el input, dump HTML para debug
        const html = await page.content();
        fs.writeFileSync('debug-login.html', html);
        console.log('⚠️  No se encontró el campo de usuario. HTML guardado en debug-login.html');
        console.log('   Revisa el HTML y ajusta los selectores.');
        throw new Error('No se pudo encontrar el formulario de login');
      }

      let passwordInput = null;
      for (const selector of [
        'input[name="password"]',
        'input[name="Password"]',
        'input[type="password"]',
      ]) {
        passwordInput = page.locator(selector).first();
        if (await passwordInput.isVisible({ timeout: 1000 }).catch(() => false)) {
          break;
        }
      }

      if (!passwordInput) {
        throw new Error('No se pudo encontrar el campo de contraseña');
      }

      // Llenar credenciales
      await usernameInput.fill(IUXION_USER);
      await passwordInput.fill(IUXION_PASS);
      console.log('✍️  Credenciales ingresadas');

      // Buscar y clickear botón de login
      let loginButton = null;
      for (const selector of [
        'button:has-text("ACEPTAR")',
        'button:has-text("Ingresar")',
        'button:has-text("Iniciar")',
        'button:has-text("Sign in")',
        'button:has-text("Login")',
        'input[type="submit"]',
        'button[type="submit"]',
      ]) {
        loginButton = page.locator(selector).first();
        if (await loginButton.isVisible({ timeout: 1000 }).catch(() => false)) {
          break;
        }
      }

      if (!loginButton) {
        // Maybe it's a div acting as button
        loginButton = page.locator('text=ACEPTAR').first();
      }

      await loginButton.click();
      console.log('🔑 Click en login...');

      // Esperar redirección
      await page.waitForLoadState('networkidle', { timeout: 15000 });
      await sleep(2000);
      console.log(`📍 Post-login URL: ${page.url()}`);

      // Verificar que el login fue exitoso
      if (page.url().includes('/Login') || page.url().includes('/login')) {
        console.log('⚠️  Login falló - seguimos en la página de login');
        const html = await page.content();
        fs.writeFileSync('debug-login-failed.html', html);
        throw new Error('Login falló - revisa credenciales');
      }

      console.log('✅ Login exitoso!');
    } else {
      console.log('✅ Ya estamos logueados o no se requiere login');
    }

    // ----------------------------------------
    // Paso 5: Navegar categorías de productos
    // ----------------------------------------
    console.log('\n📦 Obteniendo listado de productos...');
    await page.goto(productsUrl, { waitUntil: 'networkidle', timeout: 30000 });
    await sleep(3000);

    // Guardar HTML de la página de productos para debug
    const productsHtml = await page.content();
    fs.writeFileSync('debug-products.html', productsHtml);

    // ----------------------------------------
    // Paso 6: Extraer URLs de imágenes de productos
    // ----------------------------------------
    console.log('🔍 Extrayendo URLs de imágenes...');

    const imageUrls = await page.evaluate(() => {
      const urls = new Set();
      // Buscar todas las imágenes cuyo src contenga "fuxionstorage"
      document.querySelectorAll('img').forEach(img => {
        const src = img.src || img.getAttribute('data-src') || '';
        if (src.includes('fuxionstorage') && src.match(/CO_\d+_EXT_\d{8}_\d{6}_MAIN/)) {
          urls.add(src);
        }
      });
      return Array.from(urls);
    });

    console.log(`📸 Encontradas ${imageUrls.length} URLs de imágenes:`);
    imageUrls.forEach(url => console.log(`   ${url}`));

    if (imageUrls.length === 0) {
      console.log('⚠️  No se encontraron imágenes de Fuxion en la página.');
      console.log('   Posibles causas:');
      console.log('   - La página no ha cargado completamente');
      console.log('   - Las imágenes usan lazy loading (data-src)');
      console.log('   - La estructura HTML es diferente a lo esperado');
      console.log('   HTML guardado en debug-products.html');
    }

    // ----------------------------------------
    // Paso 7: Extraer nombres de productos
    // ----------------------------------------
    console.log('\n🏷️  Extrayendo nombres de productos...');

    const productNames = await page.evaluate(() => {
      const products = [];
      // Buscar elementos que contengan nombres de productos
      // Esto varía según la estructura de iFuxion
      const selectors = [
        '.product-name',
        '.product-title',
        '.item-name',
        '.nombre-producto',
        'h2',
        'h3',
        '.card-title',
        '[class*="product"]',
        '[class*="Product"]',
        '[class*="item"]',
        '[class*="Item"]',
        'a[href*="/product/"]',
        'a[href*="/detalle"]',
      ];

      for (const sel of selectors) {
        const elements = document.querySelectorAll(sel);
        elements.forEach(el => {
          const text = (el.textContent || '').trim();
          if (text && text.length > 5 && text.includes('FUXION')) {
            products.push(text);
          }
        });
      }

      return products;
    });

    // También intentar extraer nombres de otras formas
    const allText = productsHtml;
    const productNameRegex = /FUXION\s+([A-ZÁÉÍÓÚÑ\s&+\-]+?(?:BOX|PACK|Doypack|Caja|Pote|Stick))/gi;
    let match;
    const regexNames = new Set();
    while ((match = productNameRegex.exec(allText)) !== null) {
      regexNames.add(match[0].trim());
    }

    console.log(`📋 Nombres encontrados (${productNames.length} por selectors, ${regexNames.size} por regex):`);
    regexNames.forEach(n => console.log(`   - ${n}`));

    // ----------------------------------------
    // Paso 8: Construir mapping
    // ----------------------------------------
    const newMapping = {};

    imageUrls.forEach(url => {
      const parsed = parseImageUrl(url);
      if (!parsed) return;

      // Intentar determinar el nombre del producto desde la página
      // Por ahora usamos el ID como key
      const key = `iFuxion_${parsed.iFuxionId}`;

      if (!newMapping[key] || newMapping[key].type !== 'large') {
        newMapping[key] = {
          iFuxionId: parsed.iFuxionId,
          timestamp: parsed.timestamp,
          name: '', // se rellena manualmente
          imageUrl: url,
        };
      }
    });

    console.log(`\n📊 Mapping construido con ${Object.keys(newMapping).length} productos`);

    // ----------------------------------------
    // Paso 9: Actualizar imageMapping.js (merge)
    // ----------------------------------------
    console.log('\n💾 Actualizando imageMapping.js...');

    // Leer mapping existente
    let existingContent = '';
    try {
      existingContent = fs.readFileSync(MAPPING_FILE, 'utf-8');
    } catch {
      console.log('⚠️  No se encontró imageMapping.js existente. Se creará uno nuevo.');
    }

    // Extraer los mappings existentes del archivo
    const existingEntries = {};
    const existingRegex = /'([^']+)':\s*\{[^}]*iFuxionId:\s*(\d+)[^}]*timestamp:\s*'([^']+)'/g;
    while ((match = existingRegex.exec(existingContent)) !== null) {
      existingEntries[match[1]] = {
        iFuxionId: parseInt(match[2], 10),
        timestamp: match[3],
      };
    }

    // Hacer merge: los nuevos datos reemplazan los existentes
    for (const [, info] of Object.entries(newMapping)) {
      // Buscar si este iFuxionId ya está en los entries existentes
      const existingKey = Object.entries(existingEntries).find(
        ([, v]) => v.iFuxionId === info.iFuxionId
      )?.[0];

      if (existingKey) {
        // Actualizar timestamp si cambió
        if (existingEntries[existingKey].timestamp !== info.timestamp) {
          console.log(`   🔄 ${existingKey}: timestamp actualizado ${existingEntries[existingKey].timestamp} → ${info.timestamp}`);
          existingEntries[existingKey].timestamp = info.timestamp;
        }
      } else {
        // Es un producto nuevo (sin nombre conocido)
        const tempKey = `ID_${info.iFuxionId}`;
        existingEntries[tempKey] = {
          iFuxionId: info.iFuxionId,
          timestamp: info.timestamp,
        };
        console.log(`   🆕 Nuevo producto ID ${info.iFuxionId} agregado como "${tempKey}"`);
      }
    }

    // Generar el nuevo contenido del archivo
    const newMappingContent = `// ============================================================
// Mapeo de productos Fuxion → IDs de iFuxion + timestamps
// ACTUALIZADO AUTOMÁTICAMENTE por scripts/update-product-mapping.mjs
// ============================================================

const STORAGE_BASE = '${STORAGE_BASE}';

const PRODUCT_IMAGE_MAP = {
${Object.entries(existingEntries)
  .sort(([, a], [, b]) => a.iFuxionId - b.iFuxionId)
  .map(([key, val]) => `  '${key}':   { iFuxionId: ${val.iFuxionId}, timestamp: '${val.timestamp}' },`)
  .join('\n')}
};

// ============================================================
// Funciones para construir URLs de imágenes
// ============================================================

export function getProductImageUrl(itemCode) {
  const info = PRODUCT_IMAGE_MAP[itemCode];
  if (!info) return null;
  return \`\${STORAGE_BASE}/productDetails/CO/CO_\${info.iFuxionId}_EXT_\${info.timestamp}_MAIN.jpg\`;
}

export function getProductThumbnailUrl(itemCode) {
  const info = PRODUCT_IMAGE_MAP[itemCode];
  if (!info) return null;
  return \`\${STORAGE_BASE}/imageProducts/CO/CO_\${info.iFuxionId}_EXT_\${info.timestamp}_MAIN.jpg\`;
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

// Placeholder por categoría
const PLACEHOLDER_IMAGES = {};

export function getPlaceholderImage(category) {
  return PLACEHOLDER_IMAGES[category] || null;
}

export default PRODUCT_IMAGE_MAP;
`;

    fs.writeFileSync(MAPPING_FILE, newMappingContent);
    console.log('✅ imageMapping.js actualizado!');

    // ----------------------------------------
    // Paso 10: Guardar catálogo completo como JSON
    // ----------------------------------------
    const catalogData = {
      updatedAt: new Date().toISOString(),
      source: 'ifuxion.com',
      webAlias: WEB_ALIAS,
      products: Array.from(regexNames).map(name => ({ name })),
      imageMapping: existingEntries,
    };

    fs.writeFileSync(CATALOG_FILE, JSON.stringify(catalogData, null, 2));
    console.log('✅ catalog.json guardado!');

  } catch (error) {
    console.error(`\n❌ Error: ${error.message}`);
    // Guardar screenshot para debug
    try {
      await page.screenshot({ path: 'debug-error.png', fullPage: true });
      console.log('📸 Screenshot guardado en debug-error.png');
    } catch {}
    process.exit(1);
  } finally {
    await browser.close();
    console.log('\n🔒 Navegador cerrado.');
  }
}

scrape();
