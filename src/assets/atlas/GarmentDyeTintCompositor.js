/**
 * @file src/assets/atlas/GarmentDyeTintCompositor.js
 * WP-04-05 Lightweight Linear-Space Dual-Channel Garment Icon Dye Compositor.
 *
 * Composites any (primary, secondary) dye combination on demand for a single 128x128
 * (or resampled 36x36 / 64x64) garment icon tile from:
 * - `baseTileRgba`: Neutral lit fabric reflectance (linear ref = 0.50) + fixed hardware colors + 1px outline
 * - `maskTileRgba`: R = primary fabric weight, G = secondary trim weight, B = fixed hardware/outline weight, A = alpha
 *
 * Architectural Redlines Enforced:
 * - Zero pre-baked 181,440 (140 x 36 x 36) texture combinations.
 * - Zero `THREE.WebGLRenderer` instances created per inventory/wardrobe item.
 * - Fixed hardware pixels (Mask.R === 0 && Mask.G === 0, Mask.B > 0) are preserved bit-for-bit (0 color drift).
 * - Bounded LRU cache prevents unbounded DataURL / buffer retention during rapid dye swatch previews.
 */

export const DEFAULT_NEUTRAL_FABRIC_LINEAR_REF = 0.50;
export const DEFAULT_DYE_CACHE_CAPACITY = 256;

// Canonical 36 natural botanical & mineral dyes (mirrors WardrobeFashionAndDyeSystem3D without pulling Three.js)
export const CANONICAL_DYE_HEX_36 = Object.freeze({
  dye_madder_crimson: '#b8292f',
  dye_cochineal_scarlet: '#d63a2f',
  dye_pomegranate_ruby: '#7c1d2b',
  dye_camellia_blush: '#e5989b',
  dye_wild_rose_coral: '#d86c70',
  dye_safflower_peach: '#ec8f6a',
  dye_marigold_warm_yellow: '#eab308',
  dye_turmeric_dark_gold: '#c88a1e',
  dye_ochre_terracotta: '#c2592b',
  dye_amber_beeswax: '#d99b38',
  dye_autumn_maple_rust: '#9e3f24',
  dye_sunflower_lemon: '#f3cf55',
  dye_malachite_emerald: '#1f8a5b',
  dye_mugwort_sage: '#6d8b6a',
  dye_bamboo_celadon: '#8ab07c',
  dye_pine_needle_forest: '#234832',
  dye_moss_olive: '#616f39',
  dye_verdigris_mint: '#48a999',
  dye_woad_indigo: '#264b77',
  dye_lapis_royal_blue: '#1d3f8a',
  dye_gentian_sky_azure: '#4a8ec2',
  dye_hydrangea_mist_blue: '#7b9bb8',
  dye_deep_sea_navy: '#16263d',
  dye_glacier_ice_cyan: '#a8d0db',
  dye_violet_amethyst: '#6c3d8e',
  dye_lavender_lilac: '#9d84b7',
  dye_mulberry_plum: '#4a2346',
  dye_iris_twilight: '#54457f',
  dye_walnut_deep_brown: '#4d3323',
  dye_oak_bark_tan: '#8c623f',
  dye_chestnut_umber: '#633d28',
  dye_raw_flax_oat: '#cbb799',
  dye_bone_porcelain_ivory: '#efeae0',
  dye_pearl_silver_grey: '#aeb5be',
  dye_slate_ash_charcoal: '#4c525a',
  dye_obsidian_pitch_black: '#1c1e24',
});

const SRGB_TO_LINEAR_LUT = new Float32Array(256);
for (let i = 0; i < 256; i += 1) {
  const c = i / 255;
  SRGB_TO_LINEAR_LUT[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

const LINEAR_LUT_MAX = 4096;
const LINEAR_TO_SRGB_LUT = new Uint8Array(LINEAR_LUT_MAX + 1);
for (let i = 0; i <= LINEAR_LUT_MAX; i += 1) {
  const lin = i / LINEAR_LUT_MAX;
  const s = lin <= 0.0031308 ? lin * 12.92 : 1.055 * Math.pow(lin, 1 / 2.4) - 0.055;
  LINEAR_TO_SRGB_LUT[i] = Math.max(0, Math.min(255, Math.round(s * 255)));
}

function linearToSrgbU8(lin) {
  if (!(lin > 0)) return 0;
  if (lin >= 1) return 255;
  return LINEAR_TO_SRGB_LUT[Math.round(lin * LINEAR_LUT_MAX)];
}

/**
 * Normalizes a dye ID (e.g. 'dye_madder_crimson') or hex string ('#b8292f' / 'b8292f' / '#f00')
 * into a canonical lowercase `#rrggbb` string.
 */
export function normalizeDyeHex(dyeIdOrHex, fallbackHex = '#cbb799') {
  if (typeof dyeIdOrHex === 'string') {
    const trimmed = dyeIdOrHex.trim();
    if (CANONICAL_DYE_HEX_36[trimmed]) {
      return CANONICAL_DYE_HEX_36[trimmed];
    }
    const raw = trimmed.startsWith('#') ? trimmed.slice(1) : trimmed;
    if (/^[0-9a-fA-F]{6}$/.test(raw)) {
      return `#${raw.toLowerCase()}`;
    }
    if (/^[0-9a-fA-F]{3}$/.test(raw)) {
      const r = raw[0];
      const g = raw[1];
      const b = raw[2];
      return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
    }
  }
  return normalizeDyeHex(fallbackHex, '#cbb799');
}

export function parseHexToLinearRgb(hexStr) {
  const norm = normalizeDyeHex(hexStr);
  const n = parseInt(norm.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return [SRGB_TO_LINEAR_LUT[r], SRGB_TO_LINEAR_LUT[g], SRGB_TO_LINEAR_LUT[b]];
}

/**
 * Slices a `[x, y, w, h]` sub-rectangle from a full atlas page RGBA8 buffer.
 */
export function sliceAtlasTileRgba(pageRgba, pageWidth, rect) {
  const [rx, ry, rw, rh] = rect;
  const out = new Uint8Array(rw * rh * 4);
  for (let dy = 0; dy < rh; dy += 1) {
    const srcOff = ((ry + dy) * pageWidth + rx) * 4;
    const dstOff = dy * rw * 4;
    out.set(pageRgba.subarray(srcOff, srcOff + rw * 4), dstOff);
  }
  return out;
}

/**
 * Area-box resamples an RGBA8 tile to `targetSize x targetSize` (e.g. 128 -> 64 or 128 -> 36).
 */
export function resampleTileRgba(srcRgba, srcW, srcH, targetSize) {
  const dstW = Math.max(8, Math.round(Number(targetSize) || srcW));
  const dstH = dstW;
  if (dstW === srcW && dstH === srcH) {
    return srcRgba;
  }

  const out = new Uint8Array(dstW * dstH * 4);
  const scaleX = srcW / dstW;
  const scaleY = srcH / dstH;

  for (let dy = 0; dy < dstH; dy += 1) {
    const sy0 = dy * scaleY;
    const sy1 = Math.min(srcH, (dy + 1) * scaleY);
    const iy0 = Math.floor(sy0);
    const iy1 = Math.min(srcH - 1, Math.ceil(sy1) - 1);

    for (let dx = 0; dx < dstW; dx += 1) {
      const sx0 = dx * scaleX;
      const sx1 = Math.min(srcW, (dx + 1) * scaleX);
      const ix0 = Math.floor(sx0);
      const ix1 = Math.min(srcW - 1, Math.ceil(sx1) - 1);

      let sumW = 0;
      let sumA = 0;
      let sumR = 0;
      let sumG = 0;
      let sumB = 0;

      for (let sy = iy0; sy <= iy1; sy += 1) {
        const wy = Math.min(sy + 1, sy1) - Math.max(sy, sy0);
        if (wy <= 0) continue;
        for (let sx = ix0; sx <= ix1; sx += 1) {
          const wx = Math.min(sx + 1, sx1) - Math.max(sx, sx0);
          if (wx <= 0) continue;
          const w = wx * wy;
          const sOff = (sy * srcW + sx) * 4;
          const a = srcRgba[sOff + 3] / 255;
          sumW += w;
          sumA += a * w;
          if (a > 0) {
            const aw = a * w;
            sumR += srcRgba[sOff] * aw;
            sumG += srcRgba[sOff + 1] * aw;
            sumB += srcRgba[sOff + 2] * aw;
          }
        }
      }

      const dOff = (dy * dstW + dx) * 4;
      if (sumA > 1e-5 && sumW > 0) {
        out[dOff] = Math.min(255, Math.round(sumR / sumA));
        out[dOff + 1] = Math.min(255, Math.round(sumG / sumA));
        out[dOff + 2] = Math.min(255, Math.round(sumB / sumA));
        out[dOff + 3] = Math.min(255, Math.round((sumA / sumW) * 255));
      }
    }
  }
  return out;
}

/**
 * Pure linear-color-space dual-channel garment dye compositor on a single tile.
 * Preserves fixed hardware (Mask.R === 0 && Mask.G === 0) bit-for-bit.
 */
export function compositeGarmentDualDyeTileRGBA(
  baseTileRgba,
  maskTileRgba,
  width,
  height,
  options = {}
) {
  const primaryHex = normalizeDyeHex(options.primaryHex || options.primaryDyeId, '#cbb799');
  const secondaryHex = normalizeDyeHex(options.secondaryHex || options.secondaryDyeId, '#c88a1e');
  const neutralRef = Number(options.neutralFabricLinearRef || DEFAULT_NEUTRAL_FABRIC_LINEAR_REF);
  const invNeutral = 1 / Math.max(0.05, neutralRef);

  const [pLinR, pLinG, pLinB] = parseHexToLinearRgb(primaryHex);
  const [sLinR, sLinG, sLinB] = parseHexToLinearRgb(secondaryHex);

  const totalBytes = width * height * 4;
  const out = new Uint8Array(totalBytes);

  for (let i = 0; i < totalBytes; i += 4) {
    const alpha = baseTileRgba[i + 3];
    if (alpha === 0) continue;

    const mR = maskTileRgba[i];
    const mG = maskTileRgba[i + 1];

    // Hardware buckles, clasps, crystal lenses, wooden frames, boot soles, and 1px dark-ink outline
    if (mR === 0 && mG === 0) {
      out[i] = baseTileRgba[i];
      out[i + 1] = baseTileRgba[i + 1];
      out[i + 2] = baseTileRgba[i + 2];
      out[i + 3] = alpha;
      continue;
    }

    const bLinR = SRGB_TO_LINEAR_LUT[baseTileRgba[i]];
    const bLinG = SRGB_TO_LINEAR_LUT[baseTileRgba[i + 1]];
    const bLinB = SRGB_TO_LINEAR_LUT[baseTileRgba[i + 2]];

    const shadeR = bLinR * invNeutral;
    const shadeG = bLinG * invNeutral;
    const shadeB = bLinB * invNeutral;

    let wP = mR / 255;
    let wS = mG / 255;
    let wSum = wP + wS;
    if (wSum > 1) {
      const inv = 1 / wSum;
      wP *= inv;
      wS *= inv;
      wSum = 1;
    }
    const wKeep = 1 - wSum;

    const dyedLinR = bLinR * wKeep + shadeR * (pLinR * wP + sLinR * wS);
    const dyedLinG = bLinG * wKeep + shadeG * (pLinG * wP + sLinG * wS);
    const dyedLinB = bLinB * wKeep + shadeB * (pLinB * wP + sLinB * wS);

    out[i] = linearToSrgbU8(dyedLinR);
    out[i + 1] = linearToSrgbU8(dyedLinG);
    out[i + 2] = linearToSrgbU8(dyedLinB);
    out[i + 3] = alpha;
  }

  return out;
}

// Pure-JS minimal PNG DataURL encoder for small single tiles (36x36 .. 128x128) in Node/headless environments
const CRC_TABLE = (() => {
  const tbl = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    tbl[n] = c >>> 0;
  }
  return tbl;
})();

function crc32Slice(arr, start, end) {
  let c = 0xffffffff;
  for (let i = start; i < end; i += 1) {
    c = CRC_TABLE[(c ^ arr[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function writeU32(arr, off, val) {
  arr[off] = (val >>> 24) & 0xff;
  arr[off + 1] = (val >>> 16) & 0xff;
  arr[off + 2] = (val >>> 8) & 0xff;
  arr[off + 3] = val & 0xff;
}

function bytesToBase64(bytes) {
  if (typeof Buffer !== 'undefined' && typeof Buffer.from === 'function') {
    return Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).toString('base64');
  }
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

let _shared2dTileCanvas = null;

/**
 * Encodes a small RGBA8 icon tile (36..128px) to `data:image/png;base64,...` using a single
 * reusable 2D `<canvas>` in browsers (0 WebGLRenderer!) or pure-JS PNG encoding in Node.
 */
export function encodeTileRgbaToPngDataUrl(rgba, width, height) {
  if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
    try {
      if (!_shared2dTileCanvas) {
        _shared2dTileCanvas = document.createElement('canvas');
      }
      _shared2dTileCanvas.width = width;
      _shared2dTileCanvas.height = height;
      const ctx = _shared2dTileCanvas.getContext('2d');
      if (ctx && typeof ctx.createImageData === 'function') {
        const img = ctx.createImageData(width, height);
        img.data.set(rgba);
        ctx.putImageData(img, 0, 0);
        const url = _shared2dTileCanvas.toDataURL('image/png');
        if (typeof url === 'string' && url.startsWith('data:image/png;base64,')) {
          return url;
        }
      }
    } catch (_err) {
      // Fall through to pure-JS PNG encoder
    }
  }

  const rowStride = width * 4 + 1;
  const rawLen = rowStride * height;
  const raw = new Uint8Array(rawLen);
  let s1 = 1;
  let s2 = 0;
  let ptr = 0;

  for (let y = 0; y < height; y += 1) {
    raw[ptr] = 0;
    ptr += 1;
    s2 = (s2 + s1) % 65521;
    const rowOff = y * width * 4;
    for (let x = 0; x < width * 4; x += 1) {
      const b = rgba[rowOff + x];
      raw[ptr] = b;
      ptr += 1;
      s1 = (s1 + b) % 65521;
      s2 = (s2 + s1) % 65521;
    }
  }
  const adler = ((s2 << 16) | s1) >>> 0;
  const maxBlock = 65535;
  const numBlocks = Math.max(1, Math.ceil(rawLen / maxBlock));
  const zlibLen = 2 + numBlocks * 5 + rawLen + 4;
  const png = new Uint8Array(8 + 25 + 12 + zlibLen + 12);

  png.set([137, 80, 78, 71, 13, 10, 26, 10], 0);
  let p = 8;

  writeU32(png, p, 13);
  png.set([73, 72, 68, 82], p + 4);
  writeU32(png, p + 8, width);
  writeU32(png, p + 12, height);
  png[p + 16] = 8;
  png[p + 17] = 6;
  png[p + 18] = 0;
  png[p + 19] = 0;
  png[p + 20] = 0;
  writeU32(png, p + 21, crc32Slice(png, p + 4, p + 21));
  p += 25;

  writeU32(png, p, zlibLen);
  const idatStart = p + 4;
  png.set([73, 68, 65, 84], idatStart);
  let zp = idatStart + 4;
  png[zp] = 0x78;
  png[zp + 1] = 0x01;
  zp += 2;

  let rem = rawLen;
  let roff = 0;
  for (let bi = 0; bi < numBlocks; bi += 1) {
    const blkLen = Math.min(maxBlock, rem);
    png[zp] = bi === numBlocks - 1 ? 1 : 0;
    png[zp + 1] = blkLen & 0xff;
    png[zp + 2] = (blkLen >>> 8) & 0xff;
    const nlen = ~blkLen & 0xffff;
    png[zp + 3] = nlen & 0xff;
    png[zp + 4] = (nlen >>> 8) & 0xff;
    zp += 5;
    png.set(raw.subarray(roff, roff + blkLen), zp);
    zp += blkLen;
    roff += blkLen;
    rem -= blkLen;
  }

  writeU32(png, zp, adler);
  zp += 4;
  writeU32(png, zp, crc32Slice(png, idatStart, zp));
  p = zp + 4;

  writeU32(png, p, 0);
  png.set([73, 69, 78, 68], p + 4);
  writeU32(png, p + 8, crc32Slice(png, p + 4, p + 8));

  return `data:image/png;base64,${bytesToBase64(png)}`;
}

/**
 * Bounded-LRU dual-channel garment icon compositor.
 */
export class GarmentDyeTintCompositor {
  /**
   * @param {object} [options]
   * @param {number} [options.maxEntries=256]
   * @param {number} [options.neutralFabricLinearRef=0.50]
   */
  constructor(options = {}) {
    this._maxEntries = Math.max(1, Math.floor(Number(options.maxEntries || DEFAULT_DYE_CACHE_CAPACITY)));
    this._neutralRef = Number(options.neutralFabricLinearRef || DEFAULT_NEUTRAL_FABRIC_LINEAR_REF);
    this._cache = new Map();
    this._stats = {
      compositedTiles: 0,
      cacheHits: 0,
      evictions: 0,
      webglRenderersCreated: 0,
    };
  }

  buildCacheKey(garmentId, primaryHexOrId, secondaryHexOrId, outputSizePx = 128) {
    const pHex = normalizeDyeHex(primaryHexOrId, '#cbb799');
    const sHex = normalizeDyeHex(secondaryHexOrId, '#c88a1e');
    const sz = Math.max(16, Math.round(Number(outputSizePx) || 128));
    return `${garmentId}|${pHex}|${sHex}@${sz}`;
  }

  compositeTile({
    garmentId,
    baseTileRgba,
    maskTileRgba,
    tileWidth = 128,
    tileHeight = 128,
    primaryHex,
    secondaryHex,
    outputSizePx = 128,
    encodeDataUrl = true,
  }) {
    const pHex = normalizeDyeHex(primaryHex, '#cbb799');
    const sHex = normalizeDyeHex(secondaryHex, '#c88a1e');
    const targetSize = Math.max(16, Math.round(Number(outputSizePx) || tileWidth));
    const key = this.buildCacheKey(garmentId, pHex, sHex, targetSize);

    if (this._cache.has(key)) {
      const hit = this._cache.get(key);
      this._cache.delete(key);
      this._cache.set(key, hit);
      this._stats.cacheHits += 1;
      if (encodeDataUrl && !hit.dataUrl) {
        hit.dataUrl = encodeTileRgbaToPngDataUrl(hit.rgba, hit.width, hit.height);
      }
      return hit;
    }

    const fullDyed = compositeGarmentDualDyeTileRGBA(
      baseTileRgba,
      maskTileRgba,
      tileWidth,
      tileHeight,
      {
        primaryHex: pHex,
        secondaryHex: sHex,
        neutralFabricLinearRef: this._neutralRef,
      }
    );

    const finalRgba =
      targetSize === tileWidth && targetSize === tileHeight
        ? fullDyed
        : resampleTileRgba(fullDyed, tileWidth, tileHeight, targetSize);

    const record = {
      cacheKey: key,
      garmentId,
      primaryHex: pHex,
      secondaryHex: sHex,
      width: targetSize,
      height: targetSize,
      rgba: finalRgba,
      dataUrl: encodeDataUrl ? encodeTileRgbaToPngDataUrl(finalRgba, targetSize, targetSize) : null,
    };

    if (this._cache.size >= this._maxEntries) {
      const oldestKey = this._cache.keys().next().value;
      if (oldestKey !== undefined) {
        this._cache.delete(oldestKey);
        this._stats.evictions += 1;
      }
    }
    this._cache.set(key, record);
    this._stats.compositedTiles += 1;
    return record;
  }

  getCachedCount() {
    return this._cache.size;
  }

  getStats() {
    return {
      ...this._stats,
      cachedEntries: this._cache.size,
      maxEntries: this._maxEntries,
    };
  }

  clear() {
    this._cache.clear();
  }
}
