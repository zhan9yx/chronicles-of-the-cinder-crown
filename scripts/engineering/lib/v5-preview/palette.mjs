/**
 * @file scripts/engineering/lib/v5-preview/palette.mjs
 * Deterministic false-color diagnostic palettes for `kit_id` (24 surface kit
 * base layers 0..23) and `owner_id` (per-mesh ownership hash).
 *
 * Exact RGB values are mirrored 1:1 in `scripts/engineering/lib/round4-cpu.cpp`.
 */

export const KIT_NAMES_24 = Object.freeze([
  'natural_meadow',         // 0
  'natural_soil',           // 1
  'natural_scree',          // 2
  'natural_rock',           // 3
  'natural_forest_duff',    // 4
  'natural_sand',           // 5
  'ashlar_ceremonial',      // 6
  'cobble_commercial',      // 7
  'cobble_residential',     // 8
  'cobble_post_road',       // 9
  'gutter_channel_stone',   // 10
  'gutter_iron_grate',      // 11
  'curb_dressed_stone',     // 12
  'sidewalk_flagstone',     // 13
  'frontage_apron_tile',    // 14
  'plaza_mosaic_ashlar',    // 15
  'quay_harbor_slab',       // 16
  'crossing_sett',          // 17
  'stair_tread_stone',      // 18
  'bridge_deck_masonry',    // 19
  'rutted_earth_track',     // 20
  'gravel_shoulder',        // 21
  'trail_compacted_duff',   // 22
  'tree_pit_mulch_soil',    // 23
]);

// 24 visually distinct, high-contrast diagnostic colors (locked 1:1 with C++ KIT_PALETTE).
export const KIT_PALETTE_RGB = Object.freeze([
  [76, 175, 80],    // 0  natural_meadow (meadow green)
  [141, 110, 99],   // 1  natural_soil (warm loam)
  [158, 158, 158],  // 2  natural_scree (talus gray)
  [96, 125, 139],   // 3  natural_rock (slate blue-gray)
  [56, 118, 29],    // 4  natural_forest_duff (deep forest)
  [244, 211, 94],   // 5  natural_sand (coastal sand)
  [236, 226, 198],  // 6  ashlar_ceremonial (ivory ashlar)
  [230, 126, 34],   // 7  cobble_commercial (amber orange)
  [192, 132, 87],   // 8  cobble_residential (ochre brown)
  [184, 150, 96],   // 9  cobble_post_road (dusty tan)
  [41, 128, 185],   // 10 gutter_channel_stone (channel blue)
  [231, 76, 60],    // 11 gutter_iron_grate (alert crimson-iron)
  [241, 196, 15],   // 12 curb_dressed_stone (bright gold curb)
  [155, 89, 182],   // 13 sidewalk_flagstone (royal violet)
  [211, 84, 0],     // 14 frontage_apron_tile (terracotta)
  [26, 188, 156],   // 15 plaza_mosaic_ashlar (turquoise medallion)
  [52, 73, 94],     // 16 quay_harbor_slab (deep harbor navy)
  [232, 67, 147],   // 17 crossing_sett (magenta crosswalk)
  [108, 92, 231],   // 18 stair_tread_stone (indigo stairs)
  [0, 184, 148],    // 19 bridge_deck_masonry (jade bridge)
  [121, 85, 72],    // 20 rutted_earth_track (dark rut earth)
  [189, 195, 199],  // 21 gravel_shoulder (pale gravel)
  [106, 137, 62],   // 22 trail_compacted_duff (olive duff)
  [160, 82, 45],    // 23 tree_pit_mulch_soil (sienna mulch)
]);

export const NON_SURFACE_KIT_RGB = Object.freeze([44, 48, 56]);
export const SKY_RGB = Object.freeze([0, 0, 0]);

export function kitIdToRgb(kitId) {
  if (!Number.isInteger(kitId) || kitId < 0 || kitId >= KIT_PALETTE_RGB.length) {
    return [...NON_SURFACE_KIT_RGB];
  }
  return [...KIT_PALETTE_RGB[kitId]];
}

/**
 * Deterministic 32-bit FNV-1a / Murmur-finalized hash for string owner_id -> uint32 > 0.
 * Mirrors Godot's numeric owner derivation when numeric ID is absent.
 */
export function deriveOwnerNumericId(ownerId, explicitNumericId = 0) {
  if (Number.isInteger(explicitNumericId) && explicitNumericId > 0) {
    return explicitNumericId >>> 0;
  }
  if (typeof ownerId === 'number' && Number.isFinite(ownerId) && ownerId > 0) {
    return (Math.floor(ownerId) >>> 0) || 1;
  }
  const text = String(ownerId ?? '').trim();
  if (!text) return 0;
  if (/^\d+$/.test(text)) {
    const parsed = Number(text);
    if (Number.isSafeInteger(parsed) && parsed > 0) return parsed >>> 0;
  }
  let h = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i) & 0xff;
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h === 0 ? 1 : h;
}

/**
 * Deterministic uint32 owner_numeric_id -> vivid RGB color (locked 1:1 with C++ ownerColor()).
 */
export function ownerNumericIdToRgb(ownerNumericId) {
  const id = (Number(ownerNumericId) >>> 0);
  if (id === 0) return [56, 60, 68];
  let x = id;
  x = (Math.imul(x ^ (x >>> 16), 0x85ebca6b) >>> 0);
  x = (Math.imul(x ^ (x >>> 13), 0xc2b2ae35) >>> 0);
  x = ((x ^ (x >>> 16)) >>> 0);
  const hue = (x & 0xffff) / 65536.0;
  const sat = 0.62 + (((x >>> 16) & 0xff) / 255.0) * 0.28;
  const val = 0.68 + (((x >>> 24) & 0xff) / 255.0) * 0.28;
  const h6 = hue * 6.0;
  const sector = Math.floor(h6) % 6;
  const f = h6 - Math.floor(h6);
  const p = val * (1.0 - sat);
  const q = val * (1.0 - f * sat);
  const t = val * (1.0 - (1.0 - f) * sat);
  let r = 0;
  let g = 0;
  let b = 0;
  if (sector === 0) { r = val; g = t; b = p; }
  else if (sector === 1) { r = q; g = val; b = p; }
  else if (sector === 2) { r = p; g = val; b = t; }
  else if (sector === 3) { r = p; g = q; b = val; }
  else if (sector === 4) { r = t; g = p; b = val; }
  else { r = val; g = p; b = q; }
  return [
    Math.min(255, Math.max(0, Math.round(r * 255))),
    Math.min(255, Math.max(0, Math.round(g * 255))),
    Math.min(255, Math.max(0, Math.round(b * 255))),
  ];
}

export function buildKitPaletteLegend() {
  return KIT_NAMES_24.map((kitId, layerIndex) => ({
    layer_index: layerIndex,
    kit_id: kitId,
    rgb: [...KIT_PALETTE_RGB[layerIndex]],
  }));
}
