/**
 * @file src/content/packs/flora/temperate_and_birch_forests/birchForestMesher.js
 * Pure-JS lazy greedy micro-voxel botanical sculptor, 3D 6-BFS zero-floating-voxel
 * verifier, exposed outer-quad pigment auditor, and single-draw-call instanced
 * transform template builder for Wave 8 Round C10 `pack_c10_temperate_and_birch_forests`.
 *
 * Guarantees:
 * - Zero top-level Three.js geometry allocation and zero core/engine imports.
 * - 100% stepped micro-voxel box primitives and 6-axis 2D greedy quad merging.
 * - Feet / bottom-center pivot at (0, 0, 0) with grounded bounds.min.y === 0.
 * - Authentic buttress roots, bark fissures / whitebirch dark eye-spots, forked boughs,
 *   3-4 staggered fluffy canopy tiers, multi-stem shrubs, and anti-checkerboard groundcover.
 */

export const FLORA_SHARED_MATERIAL_KEY = 'voxel_flora_foliage_instanced';

export const TINT_CHANNEL_MAP = Object.freeze({
  fixed: 0,
  primary: 1,
  secondary: 2,
});

let _visualHandleSeq = 0;

function cleanZero(n) {
  const rounded = Math.round(n * 1e6) / 1e6;
  return rounded === 0 ? 0 : rounded;
}

function hashSeed(seed) {
  let h = (Number(seed) | 0) ^ 0x9e3779b9;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

function createMulberry32(seed) {
  let state = hashSeed(seed) || 1;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function modulateHexForProsperity(hex, prosperityState) {
  if (prosperityState !== 'ruined' && prosperityState !== 'weathered') {
    return hex >>> 0;
  }
  const factor = prosperityState === 'ruined' ? 0.74 : 0.89;
  const r = Math.max(4, Math.min(255, Math.round(((hex >>> 16) & 0xff) * factor)));
  const g = Math.max(4, Math.min(255, Math.round(((hex >>> 8) & 0xff) * factor)));
  const b = Math.max(4, Math.min(255, Math.round((hex & 0xff) * factor)));
  return ((r << 16) | (g << 8) | b) >>> 0;
}

/**
 * Sculpts a 12-species Tall Broadleaf / Whitebirch Canopy Tree (`7.5m - 16.0m`).
 * Produces 38..42 stepped micro-voxel boxes (<= 48 flora cap), 20 exposed colors,
 * 0 floating voxels under 3D 6-BFS, and <= 2400 greedy-merged vertices.
 */
export function sculptTallCanopyTreeBoxes(spec) {
  const p = spec.palette;
  const boxes = [];
  const push = (gx, gy, gz, sx, sy, sz, hex, tint = 'primary', lod1Keep = true) => {
    boxes.push([gx, gy, gz, sx, sy, sz, hex, tint, lod1Keep]);
  };

  const totalH = spec.totalGridH;
  const leanX = spec.leanX || 0;
  const leanZ = spec.leanZ || 0;
  const twinTrunk = Boolean(spec.twinTrunk);
  const weeping = Boolean(spec.weeping);
  const vineWrapped = Boolean(spec.vineWrapped);

  // 1. Grounded root collar + 4 asymmetric buttress roots + 2 gnarled root burls (gy = 0..4)
  push(-3, 0, -3, 6, 2, 6, p.rootSoil, 'fixed', true);
  push(-6, 0, -1, 3, 2, 2, p.rootButtress, 'secondary', true);
  push(3, 0, -1, 3, 2, 3, p.rootButtress, 'secondary', true);
  push(-1, 0, -6, 3, 2, 3, p.rootDark, 'secondary', true);
  push(-2, 0, 3, 3, 2, 3, p.rootDark, 'secondary', true);
  push(-4, 2, -2, 2, 2, 3, p.rootMoss, 'fixed', false);
  push(2, 2, 1, 2, 2, 3, p.rootBurl, 'secondary', false);

  const trunkMidY = Math.floor(totalH * 0.24);
  const trunkForkY = Math.floor(totalH * 0.44);
  const crownCoreY = Math.floor(totalH * 0.56);
  const tier4Y = totalH - 6;

  if (twinTrunk) {
    // Bifurcating twin whitebirch trunks from gnarled mossy base
    push(-2, 2, -2, 4, 4, 4, p.barkDark, 'secondary', true);
    // West-leaning trunk A
    push(-4, 6, -2, 3, trunkMidY - 4, 3, p.barkMain, 'secondary', true);
    push(-5, trunkMidY + 2, -1, 3, trunkForkY - trunkMidY, 3, p.barkLight, 'secondary', true);
    // East-leaning trunk B
    push(1, 6, -1, 3, trunkMidY - 5, 3, p.barkLight, 'secondary', true);
    push(2, trunkMidY + 1, 0, 3, trunkForkY - trunkMidY + 1, 3, p.barkMain, 'secondary', true);
    // Exposed birch lenticel dark eye-spots & curling bark plaques
    push(-5, 9, 1, 2, 1, 1, p.barkEye, 'fixed', false);
    push(-6, trunkMidY + 5, 0, 1, 2, 2, p.barkEye, 'fixed', false);
    push(4, 10, 0, 1, 2, 2, p.barkEye, 'fixed', false);
    push(3, trunkMidY + 6, 3, 2, 1, 1, p.barkPeel, 'fixed', false);
  } else {
    // Sculpted single / crooked trunk with flare, bark fissures, and eye-knots
    push(-2, 2, -2, 4, 5, 4, p.barkDark, 'secondary', true);
    push(-2, 7, -2, 4, trunkMidY - 5, 4, p.barkMain, 'secondary', true);
    push(-2 + leanX, trunkMidY + 2, -2 + leanZ, 3, trunkForkY - trunkMidY, 3, p.barkLight, 'secondary', true);
    // Exterior bark fissure ribs & lenticel dark eye-spots
    push(-3, 5, -1, 1, Math.max(4, trunkMidY - 4), 2, p.barkDark, 'secondary', false);
    push(2, 8, 0, 1, 2, 2, p.barkEye, 'fixed', false);
    push(-2 + leanX, trunkMidY + 4, 1 + leanZ, 2, 2, 1, p.barkEye, 'fixed', false);
    push(1 + leanX, trunkMidY + 7, -2 + leanZ, 1, 2, 2, p.barkPeel, 'fixed', false);
  }

  if (vineWrapped) {
    // Climbing woody ivy vine wrapping visibly up the trunk exterior
    push(2, 3, -2, 1, 5, 2, p.rootMoss, 'fixed', false);
    push(0, 8, 2, 2, 6, 1, p.leafMid, 'primary', false);
    push(-3, 13, 0, 1, 6, 2, p.rootMoss, 'fixed', false);
  }

  // 3. Forked primary & secondary structural boughs + full-height central spire leader
  const bx = twinTrunk ? 0 : leanX;
  const bz = twinTrunk ? 0 : leanZ;
  const boughY = trunkForkY;

  push(-7 + bx, boughY - 2, -1 + bz, 6, 2, 2, p.boughDark, 'secondary', true);
  push(1 + bx, boughY, 0 + bz, 7, 2, 2, p.boughDark, 'secondary', true);
  push(-3 + bx, boughY + 3, -6 + bz, 3, 2, 6, p.boughLight, 'secondary', true);
  push(0 + bx, boughY + 4, 1 + bz, 3, 2, 6, p.boughLight, 'secondary', true);
  // Central vertical spire leader reaching continuously from boughY into tier4Y
  push(-1 + bx, boughY, -1 + bz, 3, tier4Y - boughY + 2, 3, p.boughDark, 'secondary', true);

  // 4. Four staggered fluffy micro-voxel canopy tiers (zero single-box lollipop!)
  const wSpan = spec.crownRadiusVox;
  const tier1Y = boughY - 1;
  const tier2Y = boughY + 3;
  const tier3Y = crownCoreY + 2;
  const eastStart = Math.min(3, wSpan - 7);

  // Tier 1: Lower west & south-west overhanging canopy cluster
  push(-wSpan + bx, tier1Y, -4 + bz, 7, 3, 8, p.leafShadow, 'primary', true);
  push(-wSpan - 1 + bx, tier1Y + 2, -3 + bz, 8, 3, 7, p.leafDeep, 'primary', true);
  push(-wSpan + 1 + bx, tier1Y + 5, -2 + bz, 6, 2, 5, p.leafMid, 'primary', false);

  // Tier 2: Mid-lower east & north-east broad foliage shelf
  push(eastStart + bx, tier2Y - 1, -5 + bz, wSpan - eastStart, 3, 9, p.leafShadow, 'primary', true);
  push(eastStart + 1 + bx, tier2Y + 2, -4 + bz, wSpan - eastStart, 4, 8, p.leafCore, 'primary', true);
  push(eastStart + 2 + bx, tier2Y + 6, -2 + bz, 6, 2, 5, p.leafBright, 'primary', false);

  // Tier 3: Main broad asymmetrical mid-upper crown + bridging upper-mid shoulder
  const bridgeH = Math.max(4, tier4Y - (tier3Y + 3));
  push(-6 + bx, tier2Y + 2, -wSpan + bz, 11, 4, 7, p.leafDeep, 'primary', true);
  push(-5 + bx, tier2Y + 4, 2 + bz, 11, 4, 8, p.leafCore, 'primary', true);
  push(-7 + bx, tier3Y, -6 + bz, 14, 5, 12, p.leafMid, 'primary', true);
  push(-5 + bx, tier3Y + 4, -5 + bz, 11, bridgeH, 10, p.leafBright, 'primary', true);

  // Tier 4: Sunlit upper crown crest & irregular pinnacle tufts reaching exact totalH
  push(-4 + bx, tier4Y - 1, -4 + bz, 8, 4, 8, p.leafBright, 'primary', true);
  push(-3 + bx, tier4Y + 3, -2 + bz, 6, 2, 5, p.leafSun, 'primary', true);
  push(-1 + bx, totalH - 2, -1 + bz, 3, 2, 3, p.leafSun, 'primary', false);

  // 5. Species-specific outer botanical details (weeping willow curtains, blossoms, samaras, catkins)
  if (weeping) {
    const dropBase = Math.max(5, tier1Y - 8);
    push(-wSpan + bx, dropBase, -2 + bz, 1, tier1Y - dropBase + 1, 2, p.accentA, 'primary', false);
    push(-wSpan + 2 + bx, dropBase + 2, 2 + bz, 2, tier1Y - dropBase, 1, p.leafBright, 'primary', false);
    push(wSpan - 1 + bx, dropBase + 1, -1 + bz, 1, tier2Y - dropBase, 2, p.accentA, 'primary', false);
    push(2 + bx, dropBase + 2, 6 + bz, 2, tier2Y - dropBase + 3, 1, p.accentB, 'fixed', false);
    push(-3 + bx, dropBase + 3, -wSpan + 1 + bz, 2, tier2Y - dropBase + 1, 1, p.accentB, 'fixed', false);
  } else {
    push(-wSpan - 1 + bx, tier1Y + 3, 4 + bz, 2, 2, 2, p.accentA, 'fixed', false);
    push(wSpan + bx, tier2Y + 3, 1 + bz, 2, 2, 2, p.accentA, 'fixed', false);
    push(-2 + bx, tier2Y + 6, 9 + bz, 3, 2, 2, p.accentB, 'fixed', false);
    push(1 + bx, tier3Y + 5, -6 + bz, 3, 2, 2, p.accentA, 'fixed', false);
    push(2 + bx, totalH - 3, 1 + bz, 2, 2, 2, p.accentB, 'fixed', false);
  }

  return boxes;
}

/**
 * Sculpts a 12-species Mid-Story Shrub, Young Whitebirch Sapling Thicket, or Ivy Stump (`1.4m - 4.2m`).
 * Produces 22..26 stepped micro-voxel boxes (<= 48), 14 exposed colors, and 0 floating voxels.
 */
export function sculptMidstoryShrubBoxes(spec) {
  const p = spec.palette;
  const boxes = [];
  const push = (gx, gy, gz, sx, sy, sz, hex, tint = 'primary', lod1Keep = true) => {
    boxes.push([gx, gy, gz, sx, sy, sz, hex, tint, lod1Keep]);
  };

  const h = spec.totalGridH;
  const w = spec.crownRadiusVox;

  // Grounded broad forest humus + mossy root pad covering [-5..5, 0..2, -4..4]
  push(-4, 0, -4, 8, 2, 8, p.soilBase, 'fixed', true);
  push(-6, 0, -3, 2, 2, 6, p.mossDark, 'fixed', true);
  push(4, 0, -3, 2, 2, 6, p.mossLight, 'fixed', true);
  push(-2, 0, 4, 5, 1, 2, p.mossDark, 'fixed', false);
  push(-3, 0, -6, 5, 1, 2, p.mossLight, 'fixed', false);

  if (spec.shrubStyle === 'sapling_thicket') {
    // 4 clustered young whitebirch saplings grounded directly on the [-4..4, 0..2, -4..4] humus pad
    const h1 = h;
    const h2 = Math.floor(h * 0.82);
    const h3 = Math.floor(h * 0.68);
    const h4 = Math.floor(h * 0.56);

    // Full-reach stems connecting root pad continuously into each sapling crown
    push(-2, 2, -1, 2, h1 - 5, 2, p.stemMain, 'secondary', true);
    push(2, 2, 1, 2, h2 - 4, 2, p.stemLight, 'secondary', true);
    push(-3, 2, 2, 1, h3 - 4, 2, p.stemDark, 'secondary', true);
    push(1, 2, -3, 2, h4 - 4, 1, p.stemMain, 'secondary', false);

    // Birch lenticel dark nodes on young bark
    push(-2, 6, 1, 1, 2, 1, p.stemEye, 'fixed', false);
    push(-1, 10, -2, 1, 2, 1, p.stemEye, 'fixed', false);
    push(4, 7, 1, 1, 2, 1, p.stemEye, 'fixed', false);

    // Layered airy sapling foliage tufts overlapping stems
    const c1 = Math.floor(h1 * 0.5);
    push(-5, c1, -4, 6, 5, 6, p.leafShadow, 'primary', true);
    push(-6, c1 + 4, -3, 7, Math.max(5, h1 - 4 - (c1 + 4) + 1), 6, p.leafMid, 'primary', true);
    push(-4, h1 - 5, -2, 5, 3, 4, p.leafBright, 'primary', true);
    push(-2, h1 - 2, -1, 3, 2, 3, p.leafSun, 'primary', false);

    const c2 = Math.floor(h2 * 0.48);
    push(0, c2, -1, 6, 5, 6, p.leafDeep, 'primary', true);
    push(1, c2 + 4, 0, 6, Math.max(4, h2 - 2 - (c2 + 4)), 5, p.leafMid, 'primary', true);
    push(2, h2 - 3, 1, 4, 3, 3, p.leafSun, 'primary', false);

    const c3 = Math.floor(h3 * 0.48);
    push(-5, c3, 1, 4, 4, 4, p.leafDeep, 'primary', true);
    push(-4, c3 + 3, 2, 3, 3, 3, p.accentA, 'fixed', false);

    const c4 = Math.floor(h4 * 0.48);
    push(0, c4, -5, 4, 4, 4, p.leafBright, 'primary', false);
    push(1, c4 + 3, -4, 2, 2, 2, p.accentB, 'fixed', false);
  } else if (spec.shrubStyle === 'ivy_stump') {
    // Weathered split whitebirch stump draped in climbing variegated ivy & shoots
    const stumpH = Math.floor(h * 0.82);
    push(-4, 2, -4, 8, Math.floor(stumpH * 0.5), 8, p.stemDark, 'secondary', true);
    push(-3, 2 + Math.floor(stumpH * 0.5), -3, 6, stumpH - 2 - Math.floor(stumpH * 0.5), 6, p.stemMain, 'secondary', true);
    push(-2, stumpH, -2, 4, 2, 4, p.stemLight, 'secondary', true);
    push(-3, stumpH, -3, 2, 3, 3, p.stemMain, 'secondary', true);
    push(2, 5, -4, 2, 4, 1, p.stemEye, 'fixed', false);
    push(-4, 6, 1, 1, 3, 2, p.stemEye, 'fixed', false);
    push(-5, 2, -3, 1, 3, 2, p.stemDark, 'secondary', false);
    push(4, 2, 1, 1, 3, 2, p.stemDark, 'secondary', false);

    // Climbing ivy garlands & top sprout tuft reaching totalGridH
    push(-5, 2, -1, 2, 6, 4, p.leafShadow, 'primary', true);
    push(-4, 8, 0, 2, 5, 4, p.leafDeep, 'primary', true);
    push(-2, 4, 3, 4, 6, 2, p.leafMid, 'primary', true);
    push(0, 9, 2, 3, 5, 2, p.leafBright, 'primary', false);
    push(2, 3, -2, 3, 6, 4, p.leafDeep, 'primary', true);
    push(-1, stumpH + 2, -1, 3, h - stumpH - 2, 3, p.leafSun, 'primary', false);
    push(-4, stumpH + 1, -2, 2, 2, 2, p.accentA, 'fixed', false);
    push(2, 9, 1, 2, 2, 2, p.accentB, 'fixed', false);
    push(-2, 2, -5, 3, 3, 1, p.leafMid, 'primary', false);
  } else {
    // Multi-cane splayed flowering / fruiting broadleaf shrub with full-height core cane
    const sideCaneH = Math.floor(h * 0.55);
    push(-1, 2, -1, 3, h - 4, 3, p.stemDark, 'secondary', true);
    push(-4, 2, -1, 3, sideCaneH, 2, p.stemMain, 'secondary', true);
    push(2, 2, 0, 3, sideCaneH, 2, p.stemLight, 'secondary', true);
    push(-1, 2, -4, 2, sideCaneH - 1, 3, p.stemMain, 'secondary', false);
    push(0, 2, 2, 2, sideCaneH, 2, p.stemEye, 'fixed', false);

    // Continuous overlapping mounded foliage billows from lowY up to h
    const lowY = Math.max(3, Math.floor(h * 0.22));
    const midY = Math.floor(h * 0.42);
    const highY = Math.floor(h * 0.66);
    const lowSy = Math.max(5, midY - lowY + 2);
    const midSy = Math.max(5, highY - midY + 2);
    const highSy = Math.max(4, h - 2 - (highY - 1));

    push(-w, lowY, -4, 7, lowSy, 8, p.leafShadow, 'primary', true);
    push(w - 6, lowY, -3, 7, lowSy, 7, p.leafDeep, 'primary', true);
    push(-4, lowY + 1, -w, 8, lowSy, 7, p.leafShadow, 'primary', true);
    push(-4, lowY + 1, w - 6, 8, lowSy, 7, p.leafDeep, 'primary', true);

    push(-w + 1, midY, -w + 2, w * 2 - 2, midSy, w * 2 - 4, p.leafMid, 'primary', true);
    push(-w + 3, highY - 1, -w + 3, w * 2 - 6, highSy, w * 2 - 6, p.leafBright, 'primary', true);
    push(-2, h - 3, -2, 5, 3, 4, p.leafSun, 'primary', true);

    // Exposed blossoms, panicles, or berry clusters anchored into mid/high billows
    push(-w - 1, lowY + 2, -1, 2, 2, 3, p.accentA, 'fixed', false);
    push(w - 1, midY + 1, 0, 2, 2, 3, p.accentA, 'fixed', false);
    push(-1, midY + 2, w - 2, 3, 2, 2, p.accentB, 'fixed', false);
    push(-2, highY, -w + 2, 3, 2, 2, p.accentA, 'fixed', false);
    push(1, h - 2, 0, 2, 2, 2, p.accentB, 'fixed', false);
  }

  return boxes;
}

/**
 * Sculpts a 12-species Low Forest-Floor Groundcover, Fern, Wildflower Sward, or Fallen-Log Moss (`0.35m - 1.3m`).
 * Specifically engineered with wide irregular ground-hugging mats to eliminate bare checkerboard ground.
 * Produces 21..25 stepped micro-voxel boxes (<= 48), 13..14 exposed colors, and 0 floating voxels.
 */
export function sculptForestGroundcoverBoxes(spec) {
  const p = spec.palette;
  const boxes = [];
  const push = (gx, gy, gz, sx, sy, sz, hex, tint = 'primary', lod1Keep = true) => {
    boxes.push([gx, gy, gz, sx, sy, sz, hex, tint, lod1Keep]);
  };

  const h = spec.totalGridH;
  const r = spec.crownRadiusVox;

  if (spec.groundStyle === 'fern_clump') {
    // Scaly rhizome mound & damp humus mat
    push(-5, 0, -5, 10, 2, 10, p.soilBase, 'fixed', true);
    push(-8, 0, -3, 3, 1, 6, p.mossDark, 'fixed', true);
    push(5, 0, -3, 3, 1, 6, p.mossLight, 'fixed', false);
    push(-3, 0, 5, 6, 1, 3, p.mossDark, 'fixed', false);
    push(-3, 0, -8, 6, 1, 3, p.mossLight, 'fixed', false);
    push(-2, 2, -2, 4, 3, 4, p.stemDark, 'secondary', true);

    const midY = Math.max(4, Math.floor(h * 0.42));
    const tipY = Math.max(3, Math.floor(h * 0.3));
    const archSy = Math.max(3, midY - 2);

    // Central upright coiled fiddlehead / spadix core column anchored at gy = 2
    push(-1, 3, -1, 3, h - 3, 3, p.stemLight, 'secondary', true);
    push(1, 3, 1, 2, Math.max(3, h - 5), 2, p.stemMain, 'secondary', false);
    push(-2, 2, 2, 2, 2, 1, p.stemEye, 'fixed', false);

    // 4 cardinal arching fern fronds overlapping central rhizome & drooping outward
    push(-8, 3, -2, 7, archSy, 4, p.leafDeep, 'primary', true);
    push(-r, tipY, -3, r - 7, 2, 5, p.leafMid, 'primary', true);

    push(1, 3, -2, 7, archSy, 4, p.leafShadow, 'primary', true);
    push(7, tipY, -2, r - 6, 2, 5, p.leafBright, 'primary', true);

    push(-2, 3, -8, 4, archSy, 7, p.leafDeep, 'primary', true);
    push(-3, tipY, -r, 5, 2, r - 7, p.leafMid, 'primary', true);

    push(-2, 3, 1, 4, archSy, 7, p.leafShadow, 'primary', true);
    push(-2, tipY, 7, 5, 2, r - 6, p.leafBright, 'primary', true);

    // 4 diagonal upper fronds overlapping central shoot [-1..2, 3..h, -1..2] on 2D faces
    push(-6, midY, -6, 6, 3, 6, p.leafMid, 'primary', true);
    push(1, midY, 1, 6, 3, 6, p.leafBright, 'primary', true);
    push(-5, midY + 1, 1, 5, 3, 5, p.leafSun, 'primary', false);
    push(1, midY + 1, -5, 5, 3, 5, p.leafSun, 'primary', false);

    // Coiled fiddlehead tips / sweetflag spadix spikes at crown apex
    push(-2, h - 3, -1, 2, 3, 2, p.accentA, 'fixed', false);
    push(1, Math.max(4, h - 4), 1, 2, 2, 2, p.accentB, 'fixed', false);
  } else if (spec.groundStyle === 'fallen_log_moss') {
    // Wide forest-floor leaf-litter & humus cushion breaking bare terrain grid
    push(-r, 0, -6, r * 2, 1, 12, p.soilBase, 'fixed', true);
    push(-r + 2, 0, -8, r - 1, 2, 3, p.mossDark, 'fixed', true);
    push(1, 0, 5, r - 2, 2, 3, p.mossLight, 'fixed', true);
    push(-r + 1, 0, 5, 5, 1, 3, p.mossDark, 'fixed', false);
    push(3, 0, -8, 5, 1, 3, p.mossLight, 'fixed', false);

    // Main horizontal whitebirch fallen trunk / mossy boulder / decaying wood mass
    const bodyH = Math.max(4, Math.floor(h * 0.68));
    push(-r + 2, 1, -4, r * 2 - 4, bodyH, 8, p.stemMain, 'secondary', true);
    push(-r + 1, 1, -3, 2, Math.max(3, bodyH - 1), 6, p.stemDark, 'secondary', true);
    push(r - 3, 1, -3, 2, Math.max(3, bodyH - 1), 6, p.stemLight, 'secondary', true);
    push(-3, 1, -5, 5, Math.max(2, bodyH - 2), 1, p.stemDark, 'secondary', false);

    // Peeling bark scars / dark lenticel marks / shelf-fungi brackets
    push(-6, 2, 4, 3, 2, 1, p.stemEye, 'fixed', false);
    push(3, 3, 4, 3, 2, 1, p.stemEye, 'fixed', false);
    push(-8, 3, -5, 4, 1, 1, p.accentA, 'fixed', false);
    push(2, 4, -5, 4, 1, 2, p.accentB, 'fixed', false);
    push(-1, 2, 4, 2, 1, 2, p.accentA, 'fixed', false);

    // Thick multi-shade velvet moss saddle & sprouting woodland shoots reaching exact h
    push(-r + 4, bodyH + 1, -3, r - 2, 2, 6, p.leafShadow, 'primary', true);
    push(0, bodyH + 1, -4, r - 4, 2, 6, p.leafDeep, 'primary', true);
    push(-4, bodyH + 3, -2, 7, Math.max(1, h - bodyH - 3), 4, p.leafMid, 'primary', true);
    push(-1, h - 2, -1, 3, 2, 3, p.leafBright, 'primary', false);
    push(3, bodyH + 2, 0, 3, 2, 3, p.leafSun, 'primary', false);
    push(-6, bodyH + 2, -1, 2, 2, 3, p.leafBright, 'primary', false);
    push(1, h - 1, 1, 1, 1, 1, p.accentB, 'fixed', false);
  } else {
    // Anti-checkerboard wildflower / clover / rosette sward mat
    push(-r + 2, 0, -r + 3, r * 2 - 4, 1, r * 2 - 6, p.soilBase, 'fixed', true);
    push(-r, 0, -4, 5, 2, 8, p.mossDark, 'fixed', true);
    push(r - 5, 0, -3, 5, 2, 7, p.mossLight, 'fixed', true);
    push(-5, 0, -r + 1, 9, 2, 4, p.leafShadow, 'primary', true);
    push(-4, 0, r - 4, 9, 2, 4, p.leafDeep, 'primary', true);
    push(-r + 3, 0, r - 5, 4, 1, 3, p.mossLight, 'fixed', false);
    push(r - 7, 0, -r + 2, 4, 1, 3, p.mossDark, 'fixed', false);

    // Multi-height basal rosette & clover foliage pads
    push(-7, 1, -5, 6, 2, 6, p.leafDeep, 'primary', true);
    push(1, 1, -6, 6, 2, 6, p.leafMid, 'primary', true);
    push(-6, 1, 1, 6, 2, 5, p.leafBright, 'primary', true);
    push(1, 1, 1, 6, 3, 5, p.leafMid, 'primary', true);
    push(-2, 2, -2, 5, 2, 5, p.leafSun, 'primary', false);

    // Erect flower stalks + two-tone petals & stamen centers reaching exact h
    const s1 = h - 2;
    const s2 = Math.max(4, Math.floor(h * 0.78));
    const s3 = Math.max(3, Math.floor(h * 0.62));

    push(-1, 3, -1, 1, Math.max(2, s1 - 2), 1, p.stemMain, 'secondary', true);
    push(-2, s1, -2, 3, 2, 3, p.accentA, 'fixed', true);
    push(-1, h - 1, -1, 1, 1, 1, p.accentB, 'fixed', false);

    push(4, 2, 2, 1, Math.max(2, s2 - 2), 1, p.stemLight, 'secondary', false);
    push(3, s2, 1, 3, 2, 3, p.accentA, 'fixed', false);

    push(-5, 2, -2, 1, Math.max(2, s2 - 3), 1, p.stemDark, 'secondary', false);
    push(-6, s2 - 1, -3, 3, 2, 3, p.accentB, 'fixed', false);

    push(2, 2, -4, 1, Math.max(1, s3 - 2), 1, p.stemEye, 'secondary', false);
    push(1, s3, -5, 2, 2, 2, p.accentA, 'fixed', false);
  }

  return boxes;
}

/**
 * Dispatches lazy stepped-box construction for any of the 36 temperate & birch flora specs.
 */
export function buildBotanicalSteppedBoxes(spec) {
  if (spec.floraStratum === 'tall_canopy_tree') {
    return sculptTallCanopyTreeBoxes(spec);
  }
  if (spec.floraStratum === 'midstory_shrub') {
    return sculptMidstoryShrubBoxes(spec);
  }
  return sculptForestGroundcoverBoxes(spec);
}

/**
 * Computes exact AABB bounds in meters from integer stepped micro-voxel boxes.
 */
export function computeSteppedBoxBounds(boxes, voxelSizeMeters) {
  if (!Array.isArray(boxes) || boxes.length === 0) {
    return {
      min: { x: 0, y: 0, z: 0 },
      max: { x: 0, y: 0, z: 0 },
    };
  }

  let minGx = Infinity;
  let minGy = Infinity;
  let minGz = Infinity;
  let maxGx = -Infinity;
  let maxGy = -Infinity;
  let maxGz = -Infinity;

  for (let i = 0; i < boxes.length; i += 1) {
    const [gx, gy, gz, sx, sy, sz] = boxes[i];
    if (gx < minGx) minGx = gx;
    if (gy < minGy) minGy = gy;
    if (gz < minGz) minGz = gz;
    if (gx + sx > maxGx) maxGx = gx + sx;
    if (gy + sy > maxGy) maxGy = gy + sy;
    if (gz + sz > maxGz) maxGz = gz + sz;
  }

  return {
    min: {
      x: cleanZero(minGx * voxelSizeMeters),
      y: cleanZero(minGy * voxelSizeMeters),
      z: cleanZero(minGz * voxelSizeMeters),
    },
    max: {
      x: cleanZero(maxGx * voxelSizeMeters),
      y: cleanZero(maxGy * voxelSizeMeters),
      z: cleanZero(maxGz * voxelSizeMeters),
    },
  };
}

/**
 * Verifies via 3D 6-connected Breadth-First Search (+X, -X, +Y, -Y, +Z, -Z) that
 * 100% of occupied micro-voxels connect continuously to the ground plane (gy === 0).
 */
export function verifyZeroFloatingVoxels6Bfs(boxes) {
  if (!Array.isArray(boxes) || boxes.length === 0) {
    return { ok: false, totalOccupiedVoxels: 0, floatingVoxelCount: 0, distinctColorCount: 0 };
  }

  let minGx = Infinity;
  let minGy = Infinity;
  let minGz = Infinity;
  let maxGx = -Infinity;
  let maxGy = -Infinity;
  let maxGz = -Infinity;
  const colorSet = new Set();

  for (let i = 0; i < boxes.length; i += 1) {
    const [gx, gy, gz, sx, sy, sz, colorHex] = boxes[i];
    if (gx < minGx) minGx = gx;
    if (gy < minGy) minGy = gy;
    if (gz < minGz) minGz = gz;
    if (gx + sx > maxGx) maxGx = gx + sx;
    if (gy + sy > maxGy) maxGy = gy + sy;
    if (gz + sz > maxGz) maxGz = gz + sz;
    colorSet.add(colorHex >>> 0);
  }

  const dimX = maxGx - minGx;
  const dimY = maxGy - minGy;
  const dimZ = maxGz - minGz;
  const strideY = dimX;
  const strideZ = dimX * dimY;
  const totalCells = dimX * dimY * dimZ;

  const occupied = new Uint8Array(totalCells);
  for (let i = 0; i < boxes.length; i += 1) {
    const [gx, gy, gz, sx, sy, sz] = boxes[i];
    const x0 = gx - minGx;
    const y0 = gy - minGy;
    const z0 = gz - minGz;
    for (let dz = 0; dz < sz; dz += 1) {
      const zOff = (z0 + dz) * strideZ;
      for (let dy = 0; dy < sy; dy += 1) {
        const yOff = zOff + (y0 + dy) * strideY;
        for (let dx = 0; dx < sx; dx += 1) {
          occupied[yOff + x0 + dx] = 1;
        }
      }
    }
  }

  let totalOccupiedVoxels = 0;
  const visited = new Uint8Array(totalCells);
  const queue = new Int32Array(totalCells);
  let head = 0;
  let tail = 0;

  for (let iz = 0; iz < dimZ; iz += 1) {
    for (let iy = 0; iy < dimY; iy += 1) {
      const worldGy = minGy + iy;
      for (let ix = 0; ix < dimX; ix += 1) {
        const idx = iz * strideZ + iy * strideY + ix;
        if (occupied[idx] === 1) {
          totalOccupiedVoxels += 1;
          if (worldGy <= 0) {
            visited[idx] = 1;
            queue[tail++] = idx;
          }
        }
      }
    }
  }

  while (head < tail) {
    const cur = queue[head++];
    const iz = Math.floor(cur / strideZ);
    const rem = cur - iz * strideZ;
    const iy = Math.floor(rem / strideY);
    const ix = rem - iy * strideY;

    if (ix + 1 < dimX) {
      const n = cur + 1;
      if (occupied[n] === 1 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (ix - 1 >= 0) {
      const n = cur - 1;
      if (occupied[n] === 1 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iy + 1 < dimY) {
      const n = cur + strideY;
      if (occupied[n] === 1 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iy - 1 >= 0) {
      const n = cur - strideY;
      if (occupied[n] === 1 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iz + 1 < dimZ) {
      const n = cur + strideZ;
      if (occupied[n] === 1 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
    if (iz - 1 >= 0) {
      const n = cur - strideZ;
      if (occupied[n] === 1 && visited[n] === 0) {
        visited[n] = 1;
        queue[tail++] = n;
      }
    }
  }

  const floatingVoxelCount = totalOccupiedVoxels - tail;
  return {
    ok: minGy === 0 && totalOccupiedVoxels > 0 && floatingVoxelCount === 0,
    totalOccupiedVoxels,
    reachableCount: tail,
    floatingVoxelCount,
    distinctColorCount: colorSet.size,
  };
}

/**
 * Filters a LOD0 stepped box list into a simplified grounded LOD1 box list.
 */
export function deriveLod1SteppedBoxes(boxes) {
  const filtered = [];
  for (let i = 0; i < boxes.length; i += 1) {
    const box = boxes[i];
    const keepInLod1 = box[8] !== false;
    if (keepInLod1 || box[1] === 0) {
      filtered.push(box);
    }
  }
  if (filtered.length >= boxes.length && boxes.length > 4) {
    return boxes.slice(0, Math.max(4, Math.floor(boxes.length * 0.68)));
  }
  return filtered;
}

/**
 * Builds 6-axis 2D greedy-merged micro-voxel quad buffers and audits true
 * exposed exterior pigment count across emitted visible quads.
 */
export function buildGreedyMicroVoxelMesh(boxes, voxelSizeMeters, options = {}) {
  const prosperityState = options.prosperityState || 'flourishing';
  let minGx = Infinity;
  let minGy = Infinity;
  let minGz = Infinity;
  let maxGx = -Infinity;
  let maxGy = -Infinity;
  let maxGz = -Infinity;

  for (let i = 0; i < boxes.length; i += 1) {
    const [gx, gy, gz, sx, sy, sz] = boxes[i];
    if (gx < minGx) minGx = gx;
    if (gy < minGy) minGy = gy;
    if (gz < minGz) minGz = gz;
    if (gx + sx > maxGx) maxGx = gx + sx;
    if (gy + sy > maxGy) maxGy = gy + sy;
    if (gz + sz > maxGz) maxGz = gz + sz;
  }

  const dimX = maxGx - minGx;
  const dimY = maxGy - minGy;
  const dimZ = maxGz - minGz;
  const strideY = dimX;
  const strideZ = dimX * dimY;
  const grid = new Int32Array(dimX * dimY * dimZ);

  const paletteColors = [0];
  const paletteTints = [0];
  const paletteLookup = new Map();

  function getPaletteToken(rawHex, tintName) {
    const modHex = modulateHexForProsperity(rawHex, prosperityState);
    const tintCode = TINT_CHANNEL_MAP[tintName] ?? 0;
    const key = `${modHex}:${tintCode}`;
    let token = paletteLookup.get(key);
    if (!token) {
      token = paletteColors.length;
      paletteColors.push(modHex);
      paletteTints.push(tintCode);
      paletteLookup.set(key, token);
    }
    return token;
  }

  for (let i = 0; i < boxes.length; i += 1) {
    const [gx, gy, gz, sx, sy, sz, rawHex, tintName = 'primary'] = boxes[i];
    const token = getPaletteToken(rawHex, tintName);
    const x0 = gx - minGx;
    const y0 = gy - minGy;
    const z0 = gz - minGz;
    for (let dz = 0; dz < sz; dz += 1) {
      const zOff = (z0 + dz) * strideZ;
      for (let dy = 0; dy < sy; dy += 1) {
        const yOff = zOff + (y0 + dy) * strideY;
        for (let dx = 0; dx < sx; dx += 1) {
          grid[yOff + x0 + dx] = token;
        }
      }
    }
  }

  function sampleCell(ix, iy, iz) {
    if (ix < 0 || ix >= dimX || iy < 0 || iy >= dimY || iz < 0 || iz >= dimZ) {
      return 0;
    }
    return grid[iz * strideZ + iy * strideY + ix];
  }

  const posList = [];
  const normList = [];
  const colList = [];
  const uvList = [];
  const tintList = [];
  const idxList = [];
  const exposedHexSet = new Set();
  let quadCount = 0;

  function emitQuad(v0, v1, v2, v3, normal, spanU, spanV, token) {
    const baseVertex = posList.length / 3;
    const hex = paletteColors[token];
    const tintCode = paletteTints[token];
    exposedHexSet.add(hex);

    const r = ((hex >>> 16) & 0xff) / 255;
    const g = ((hex >>> 8) & 0xff) / 255;
    const b = (hex & 0xff) / 255;

    const verts = [v0, v1, v2, v3];
    const uvs = [
      [0, 0],
      [spanU * voxelSizeMeters, 0],
      [spanU * voxelSizeMeters, spanV * voxelSizeMeters],
      [0, spanV * voxelSizeMeters],
    ];

    for (let k = 0; k < 4; k += 1) {
      posList.push(
        cleanZero(verts[k][0] * voxelSizeMeters),
        cleanZero(verts[k][1] * voxelSizeMeters),
        cleanZero(verts[k][2] * voxelSizeMeters)
      );
      normList.push(normal[0], normal[1], normal[2]);
      colList.push(r, g, b);
      uvList.push(cleanZero(uvs[k][0]), cleanZero(uvs[k][1]));
      tintList.push(tintCode);
    }

    idxList.push(
      baseVertex,
      baseVertex + 1,
      baseVertex + 2,
      baseVertex,
      baseVertex + 2,
      baseVertex + 3
    );
    quadCount += 1;
  }

  function sweepGreedyMask(mask, width, height, emitRect) {
    for (let v = 0; v < height; v += 1) {
      for (let u = 0; u < width; ) {
        const token = mask[v * width + u];
        if (token === 0) {
          u += 1;
          continue;
        }
        let w = 1;
        while (u + w < width && mask[v * width + u + w] === token) {
          w += 1;
        }
        let h = 1;
        let canGrow = true;
        while (v + h < height && canGrow) {
          const rowOffset = (v + h) * width;
          for (let k = 0; k < w; k += 1) {
            if (mask[rowOffset + u + k] !== token) {
              canGrow = false;
              break;
            }
          }
          if (canGrow) h += 1;
        }
        emitRect(u, v, w, h, token);
        for (let dv = 0; dv < h; dv += 1) {
          const rowOffset = (v + dv) * width;
          for (let du = 0; du < w; du += 1) {
            mask[rowOffset + u + du] = 0;
          }
        }
        u += w;
      }
    }
  }

  // +Y and -Y faces
  {
    const maskPos = new Int32Array(dimX * dimZ);
    const maskNeg = new Int32Array(dimX * dimZ);
    for (let iy = 0; iy < dimY; iy += 1) {
      maskPos.fill(0);
      maskNeg.fill(0);
      for (let iz = 0; iz < dimZ; iz += 1) {
        for (let ix = 0; ix < dimX; ix += 1) {
          const cur = sampleCell(ix, iy, iz);
          if (cur === 0) continue;
          if (sampleCell(ix, iy + 1, iz) === 0) maskPos[iz * dimX + ix] = cur;
          if (sampleCell(ix, iy - 1, iz) === 0) maskNeg[iz * dimX + ix] = cur;
        }
      }
      const wyTop = minGy + iy + 1;
      const wyBot = minGy + iy;
      sweepGreedyMask(maskPos, dimX, dimZ, (u, v, w, h, token) => {
        const x0 = minGx + u;
        const x1 = x0 + w;
        const z0 = minGz + v;
        const z1 = z0 + h;
        emitQuad([x0, wyTop, z1], [x1, wyTop, z1], [x1, wyTop, z0], [x0, wyTop, z0], [0, 1, 0], w, h, token);
      });
      sweepGreedyMask(maskNeg, dimX, dimZ, (u, v, w, h, token) => {
        const x0 = minGx + u;
        const x1 = x0 + w;
        const z0 = minGz + v;
        const z1 = z0 + h;
        emitQuad([x0, wyBot, z0], [x1, wyBot, z0], [x1, wyBot, z1], [x0, wyBot, z1], [0, -1, 0], w, h, token);
      });
    }
  }

  // +Z and -Z faces
  {
    const maskPos = new Int32Array(dimX * dimY);
    const maskNeg = new Int32Array(dimX * dimY);
    for (let iz = 0; iz < dimZ; iz += 1) {
      maskPos.fill(0);
      maskNeg.fill(0);
      for (let iy = 0; iy < dimY; iy += 1) {
        for (let ix = 0; ix < dimX; ix += 1) {
          const cur = sampleCell(ix, iy, iz);
          if (cur === 0) continue;
          if (sampleCell(ix, iy, iz + 1) === 0) maskPos[iy * dimX + ix] = cur;
          if (sampleCell(ix, iy, iz - 1) === 0) maskNeg[iy * dimX + ix] = cur;
        }
      }
      const wzFront = minGz + iz + 1;
      const wzBack = minGz + iz;
      sweepGreedyMask(maskPos, dimX, dimY, (u, v, w, h, token) => {
        const x0 = minGx + u;
        const x1 = x0 + w;
        const y0 = minGy + v;
        const y1 = y0 + h;
        emitQuad([x0, y0, wzFront], [x1, y0, wzFront], [x1, y1, wzFront], [x0, y1, wzFront], [0, 0, 1], w, h, token);
      });
      sweepGreedyMask(maskNeg, dimX, dimY, (u, v, w, h, token) => {
        const x0 = minGx + u;
        const x1 = x0 + w;
        const y0 = minGy + v;
        const y1 = y0 + h;
        emitQuad([x1, y0, wzBack], [x0, y0, wzBack], [x0, y1, wzBack], [x1, y1, wzBack], [0, 0, -1], w, h, token);
      });
    }
  }

  // +X and -X faces
  {
    const maskPos = new Int32Array(dimZ * dimY);
    const maskNeg = new Int32Array(dimZ * dimY);
    for (let ix = 0; ix < dimX; ix += 1) {
      maskPos.fill(0);
      maskNeg.fill(0);
      for (let iy = 0; iy < dimY; iy += 1) {
        for (let iz = 0; iz < dimZ; iz += 1) {
          const cur = sampleCell(ix, iy, iz);
          if (cur === 0) continue;
          if (sampleCell(ix + 1, iy, iz) === 0) maskPos[iy * dimZ + iz] = cur;
          if (sampleCell(ix - 1, iy, iz) === 0) maskNeg[iy * dimZ + iz] = cur;
        }
      }
      const wxRight = minGx + ix + 1;
      const wxLeft = minGx + ix;
      sweepGreedyMask(maskPos, dimZ, dimY, (u, v, w, h, token) => {
        const z0 = minGz + u;
        const z1 = z0 + w;
        const y0 = minGy + v;
        const y1 = y0 + h;
        emitQuad([wxRight, y0, z1], [wxRight, y0, z0], [wxRight, y1, z0], [wxRight, y1, z1], [1, 0, 0], w, h, token);
      });
      sweepGreedyMask(maskNeg, dimZ, dimY, (u, v, w, h, token) => {
        const z0 = minGz + u;
        const z1 = z0 + w;
        const y0 = minGy + v;
        const y1 = y0 + h;
        emitQuad([wxLeft, y0, z0], [wxLeft, y0, z1], [wxLeft, y1, z1], [wxLeft, y1, z0], [-1, 0, 0], w, h, token);
      });
    }
  }

  const positions = new Float32Array(posList);
  const normals = new Float32Array(normList);
  const colors = new Float32Array(colList);
  const uvs = new Float32Array(uvList);
  const tintChannel = new Uint8Array(tintList);
  const indices = new Uint32Array(idxList);

  let bMinX = Infinity;
  let bMinY = Infinity;
  let bMinZ = Infinity;
  let bMaxX = -Infinity;
  let bMaxY = -Infinity;
  let bMaxZ = -Infinity;

  for (let i = 0; i < positions.length; i += 3) {
    const px = positions[i];
    const py = positions[i + 1];
    const pz = positions[i + 2];
    if (px < bMinX) bMinX = px;
    if (py < bMinY) bMinY = py;
    if (pz < bMinZ) bMinZ = pz;
    if (px > bMaxX) bMaxX = px;
    if (py > bMaxY) bMaxY = py;
    if (pz > bMaxZ) bMaxZ = pz;
  }

  const bounds = {
    min: {
      x: cleanZero(bMinX),
      y: cleanZero(bMinY),
      z: cleanZero(bMinZ),
    },
    max: {
      x: cleanZero(bMaxX),
      y: cleanZero(bMaxY),
      z: cleanZero(bMaxZ),
    },
  };

  return {
    voxelSizeMeters,
    primitiveCount: boxes.length,
    quadCount,
    vertexCount: positions.length / 3,
    triangleCount: indices.length / 3,
    indexCount: indices.length,
    distinctColorCount: exposedHexSet.size,
    exposedColorCount: exposedHexSet.size,
    bounds,
    attributes: {
      position: positions,
      normal: normals,
      color: colors,
      uv: uvs,
      tintChannel,
    },
    indices,
  };
}

/**
 * Generates column-major 4x4 affine transform matrices grounded at y = 0 for
 * single-draw-call GPU instancing of a woodland grove or undergrowth colony.
 */
export function buildInstancedMatrixTemplate(scatterSpec, variantSeed = 0) {
  const count = Math.max(1, Number(scatterSpec.defaultInstanceCount ?? 8));
  const spreadRadiusM = Math.max(0.5, Number(scatterSpec.colonyRadiusM ?? 5.5));
  const minScale = Number(scatterSpec.minScale ?? 0.9);
  const maxScale = Number(scatterSpec.maxScale ?? 1.12);
  const rng = createMulberry32(variantSeed ^ 0x7c10f10a);

  const instanceMatrices = new Float32Array(count * 16);
  const instanceSeeds = new Uint32Array(count);

  for (let i = 0; i < count; i += 1) {
    const angle = i === 0 ? 0 : rng() * Math.PI * 2;
    const dist = i === 0 ? 0 : (0.24 + 0.76 * Math.sqrt(rng())) * spreadRadiusM;
    const tx = i === 0 ? 0 : cleanZero(Math.cos(angle) * dist);
    const tz = i === 0 ? 0 : cleanZero(Math.sin(angle) * dist);
    const ty = 0;

    const yaw = i === 0 ? 0 : rng() * Math.PI * 2;
    const scale = i === 0 ? 1 : minScale + rng() * (maxScale - minScale);
    const c = Math.cos(yaw) * scale;
    const s = Math.sin(yaw) * scale;

    const base = i * 16;
    instanceMatrices[base + 0] = cleanZero(c);
    instanceMatrices[base + 1] = 0;
    instanceMatrices[base + 2] = cleanZero(-s);
    instanceMatrices[base + 3] = 0;

    instanceMatrices[base + 4] = 0;
    instanceMatrices[base + 5] = cleanZero(scale);
    instanceMatrices[base + 6] = 0;
    instanceMatrices[base + 7] = 0;

    instanceMatrices[base + 8] = cleanZero(s);
    instanceMatrices[base + 9] = 0;
    instanceMatrices[base + 10] = cleanZero(c);
    instanceMatrices[base + 11] = 0;

    instanceMatrices[base + 12] = tx;
    instanceMatrices[base + 13] = ty;
    instanceMatrices[base + 14] = tz;
    instanceMatrices[base + 15] = 1;

    instanceSeeds[i] = hashSeed(variantSeed + i * 7919);
  }

  return {
    maxBatchCount: Number(scatterSpec.maxBatchCount ?? 256),
    defaultScatterCount: count,
    matrixStride: 16,
    windSwayAmplitudeM: Number(scatterSpec.windSwayAmplitudeM ?? 0.05),
    windPhaseSpeed: Number(scatterSpec.windPhaseSpeed ?? 1.35),
    instanceMatrices,
    instanceSeeds,
  };
}

/**
 * Lazily constructs a pure-JS BuiltAssetHandle with LOD0 + LOD1 greedy micro-voxel
 * geometry buffers, single-draw-call instancing matrices, 6-BFS audit, and
 * deterministic two-way ResourceScope disposal.
 */
export function buildLazyBirchFloraVisualHandle(entry, spec, lod0Boxes, ctx = {}) {
  const variantSeed = Number.isFinite(ctx?.variantSeed) ? Math.trunc(ctx.variantSeed) : 0;
  const polityId = typeof ctx?.polityId === 'string' ? ctx.polityId : 'concord_emerald_bough';
  const prosperityState =
    typeof ctx?.prosperityState === 'string' ? ctx.prosperityState : 'flourishing';

  const lod1Boxes = deriveLod1SteppedBoxes(lod0Boxes);
  const lod0 = buildGreedyMicroVoxelMesh(lod0Boxes, entry.budget.voxelSizeMeters, {
    prosperityState,
  });
  const lod1 = buildGreedyMicroVoxelMesh(lod1Boxes, entry.budget.voxelSizeMeters, {
    prosperityState,
  });
  const instanceTemplate = buildInstancedMatrixTemplate(spec.scatter, variantSeed);
  const floatingVoxelAudit = verifyZeroFloatingVoxels6Bfs(lod0Boxes);

  const sharedMaterial =
    (ctx?.sharedMaterials && ctx.sharedMaterials[FLORA_SHARED_MATERIAL_KEY]) ||
    Object.freeze({
      key: FLORA_SHARED_MATERIAL_KEY,
      vertexColors: true,
      flatShading: true,
      instanced: true,
      roughness: 0.87,
      metalness: 0.03,
      emissiveIntensity: 0,
    });

  const castShadow = spec.floraStratum === 'tall_canopy_tree';

  let isDisposed = false;
  let scopedResourceHandle = null;

  const object3D = {
    name: entry.id,
    assetId: entry.id,
    kind: 'InstancedMicroVoxelFloraMesh',
    isInstancedMicroVoxel: true,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: { x: 0, y: 0, z: 0 },
    castShadow,
    receiveShadow: true,
    drawCalls: 1,
    materialKey: FLORA_SHARED_MATERIAL_KEY,
    material: sharedMaterial,
    bounds: lod0.bounds,
    primitiveCount: lod0.primitiveCount,
    quadCount: lod0.quadCount,
    vertexCount: lod0.vertexCount,
    indexCount: lod0.indexCount,
    distinctColorCount: lod0.distinctColorCount,
    exposedColorCount: lod0.exposedColorCount,
    floatingVoxelAudit,
    lod0: {
      level: 0,
      switchDistanceM: 0,
      ...lod0,
    },
    lod1: {
      level: 1,
      switchDistanceM: spec.floraStratum === 'tall_canopy_tree' ? 42 : 24,
      ...lod1,
    },
    instanceTemplate,
    userData: {
      assetId: entry.id,
      category: entry.category,
      domain: entry.domain,
      floraStratum: spec.floraStratum,
      polityId,
      prosperityState,
      variantSeed,
    },
    dispose() {
      if (isDisposed) return;
      isDisposed = true;
      if (object3D.lod0) {
        object3D.lod0.attributes = null;
        object3D.lod0.indices = null;
      }
      if (object3D.lod1) {
        object3D.lod1.attributes = null;
        object3D.lod1.indices = null;
      }
      if (object3D.instanceTemplate) {
        object3D.instanceTemplate.instanceMatrices = null;
        object3D.instanceTemplate.instanceSeeds = null;
      }
    },
  };

  if (ctx?.scope && !ctx.scope.disposed) {
    _visualHandleSeq += 1;
    const handleId = `flora_c10_${entry.id}_${variantSeed}_${_visualHandleSeq}`;
    if (typeof ctx.scope.trackDisposable === 'function') {
      scopedResourceHandle = ctx.scope.trackDisposable(object3D, {
        id: handleId,
        kind: 'mesh',
        category: 'mesh',
      });
    } else if (typeof ctx.scope.onDispose === 'function') {
      const unsub = ctx.scope.onDispose(() => object3D.dispose());
      scopedResourceHandle = {
        disposed: false,
        dispose() {
          this.disposed = true;
          if (typeof unsub === 'function') unsub();
        },
      };
    }
  }

  return {
    get assetId() {
      return entry.id;
    },
    get object3D() {
      return object3D;
    },
    get disposed() {
      return isDisposed;
    },
    get bounds() {
      return object3D.bounds;
    },
    get stats() {
      return {
        primitiveCount: lod0.primitiveCount,
        quadCount: lod0.quadCount,
        vertexCount: lod0.vertexCount,
        distinctColorCount: lod0.distinctColorCount,
        exposedColorCount: lod0.exposedColorCount,
        floatingVoxelCount: floatingVoxelAudit.floatingVoxelCount,
        lod1PrimitiveCount: lod1.primitiveCount,
        lod1VertexCount: lod1.vertexCount,
        drawCalls: 1,
        castShadow,
      };
    },
    dispose() {
      object3D.dispose();
      if (scopedResourceHandle && !scopedResourceHandle.disposed) {
        scopedResourceHandle.dispose();
      }
    },
  };
}

/**
 * Stamps stepped micro-voxel botanical boxes into an abstract chunk voxel painter.
 */
export function stampFloraBoxesIntoPainter(painter, boxes, voxelSizeMeters, wx, wy, wz) {
  if (!painter || typeof painter !== 'object') return 0;
  let stamped = 0;
  const setVoxelFn =
    typeof painter.setVoxel === 'function'
      ? painter.setVoxel.bind(painter)
      : typeof painter.putVoxel === 'function'
        ? painter.putVoxel.bind(painter)
        : null;
  const addBoxFn = typeof painter.addBox === 'function' ? painter.addBox.bind(painter) : null;

  for (let i = 0; i < boxes.length; i += 1) {
    const [gx, gy, gz, sx, sy, sz, colorHex] = boxes[i];
    if (addBoxFn) {
      addBoxFn(
        wx + gx * voxelSizeMeters,
        wy + gy * voxelSizeMeters,
        wz + gz * voxelSizeMeters,
        sx * voxelSizeMeters,
        sy * voxelSizeMeters,
        sz * voxelSizeMeters,
        colorHex
      );
      stamped += 1;
    } else if (setVoxelFn) {
      for (let dz = 0; dz < sz; dz += 1) {
        for (let dy = 0; dy < sy; dy += 1) {
          for (let dx = 0; dx < sx; dx += 1) {
            setVoxelFn(
              wx + (gx + dx) * voxelSizeMeters,
              wy + (gy + dy) * voxelSizeMeters,
              wz + (gz + dz) * voxelSizeMeters,
              colorHex
            );
            stamped += 1;
          }
        }
      }
    }
  }
  return stamped;
}
