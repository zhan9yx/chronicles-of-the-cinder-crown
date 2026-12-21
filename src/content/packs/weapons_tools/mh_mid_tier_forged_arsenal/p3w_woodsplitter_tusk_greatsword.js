/**
 * @file src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/p3w_woodsplitter_tusk_greatsword.js
 * Phase 3 Wave P3A23 (Part B Monster-Forged Weapon - AtomicSpec v1 item):
 * `c11_mhg_woodsplitter_tusk_greatsword` (裂木獠牙巨剑 / Woodsplitter Tusk Greatsword).
 *
 * High-detail Skill 06 & 13 craft (0.009m voxel scale, <= 0.010m monster-forged standard):
 * - Composite greatsword pairing a massive curved ivory beast tusk spine with a broad
 *   forged-steel woodsplitter cleaver blade (`forged_metal`, >= 2x2 tip for LOD1 continuity).
 * - Heavy bronze clamping bands and raised bronze rivets binding the tusk to the steel blade.
 * - Ancient forest-timber growth-ring crossguard framed in gnarled bark, bronze brackets,
 *   and twin ivory side-tusk spurs.
 * - Russet beast-hide two-handed long grip and bronze-capped tusk pommel resting cleanly at y = 0.
 * - Zero heavy pedestal or stand; groundOffsetY = 0, bufMinY = 0.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c11_mhg_woodsplitter_tusk_greatsword';
export const ITEM_ID = id;
export const entryId = id;

const VOXEL_SIZE = 0.009; // <= 0.010m monster-forged greatsword detail scale
const DIM_X = 48;
const DIM_Y = 192;
const DIM_Z = 24;
const CX = 24;
const CZ = 12;

const TIP_Y = 183;

// Positive bounding box matching built LOD0 geometry (w, h, d in meters)
const SIZE_M = Object.freeze([0.351, 1.656, 0.081]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'greatsword',
      'sword',
      'mh_forged',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

const PAL = Object.freeze({
  steelDeep: 0x363b45,
  steelMid: 0x626b7a,
  steelBright: 0xa4b0c2,
  steelEdge: 0xdfe8f2,
  bronzeDeep: 0x734d1d,
  bronzeMid: 0xad7a32,
  bronzeBright: 0xdca74c,
  ivoryCrease: 0xada38e,
  ivoryMid: 0xd9d1be,
  ivoryCream: 0xebe4d3,
  ivoryBright: 0xf7f3e6,
  woodRingLight: 0xc2935b,
  woodRingMid: 0x916336,
  woodRingDark: 0x634020,
  barkDeep: 0x3b2717,
  hideDark: 0x452216,
  hideRusset: 0x753924,
  hideAmber: 0x995232,
});

function setSafe(g, x, y, z, col, mat = 'matte') {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
  g.set(ix, iy, iz, col, mat);
}

function boxSafe(g, x0, y0, z0, x1, y1, z1, col, mat = 'matte') {
  const ax = Math.max(0, Math.min(Math.round(x0), Math.round(x1)));
  const bx = Math.min(DIM_X - 1, Math.max(Math.round(x0), Math.round(x1)));
  const ay = Math.max(0, Math.min(Math.round(y0), Math.round(y1)));
  const by = Math.min(DIM_Y - 1, Math.max(Math.round(y0), Math.round(y1)));
  const az = Math.max(0, Math.min(Math.round(z0), Math.round(z1)));
  const bz = Math.min(DIM_Z - 1, Math.max(Math.round(z0), Math.round(z1)));
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        g.set(x, y, z, col, mat);
      }
    }
  }
}

function buildPommelAndRussetHideGrip(g) {
  // Heavy bronze-capped beast-tusk pommel resting cleanly flat at y = 0 (bufMinY === 0)
  for (let y = 0; y <= 9; y++) {
    const r = y <= 1 ? 3.4 : (y <= 6 ? 4.4 : 4.2 - (y - 6) * 0.55);
    for (let dz = -4; dz <= 4; dz++) {
      for (let dx = -5; dx <= 5; dx++) {
        const dist = Math.hypot(dx * 0.92, dz * 1.08);
        if (dist > r) continue;
        const isBronzeCap = y <= 2 || y >= 8 || Math.abs(dx) <= 1;
        if (isBronzeCap) {
          const isRivet = (y === 4 || y === 5) && Math.abs(dx) <= 1 && Math.abs(dz) >= 3;
          const col = isRivet || y === 8 ? PAL.bronzeBright : (y <= 1 ? PAL.bronzeDeep : PAL.bronzeMid);
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        } else {
          const col = y >= 5 ? PAL.ivoryCream : PAL.ivoryMid;
          setSafe(g, CX + dx, y, CZ + dz, col, 'matte');
        }
      }
    }
  }

  // Two-handed russet beast-hide wrapped long grip (y = 10..41)
  for (let y = 10; y <= 41; y++) {
    const isBronzeBand = y === 10 || y === 11 || y === 25 || y === 26 || y === 40 || y === 41;
    const rx = isBronzeBand ? 3.1 : 2.7;
    const rz = isBronzeBand ? 2.8 : 2.4;
    for (let dz = -3; dz <= 3; dz++) {
      for (let dx = -3; dx <= 3; dx++) {
        if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) > 1.0) continue;
        if (isBronzeBand) {
          const col = y === 11 || y === 25 || y === 40 ? PAL.bronzeBright : PAL.bronzeDeep;
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        } else {
          // Criss-cross thick russet hide leather wrap with bronze studs on sides
          const wrapA = ((y + dx + dz) % 5 + 5) % 5;
          const wrapB = ((y - dx + dz) % 5 + 5) % 5;
          const isStud = (y === 18 || y === 33) && Math.abs(dx) >= 2 && dz === 0;
          if (isStud) {
            setSafe(g, CX + dx, y, CZ + dz, PAL.bronzeBright, 'forged_metal');
          } else {
            let col = PAL.hideRusset;
            if (wrapA === 0 || wrapB === 0) col = PAL.hideDark;
            else if (wrapA === 2) col = PAL.hideAmber;
            setSafe(g, CX + dx, y, CZ + dz, col, 'matte');
          }
        }
      }
    }
  }
}

function buildTimberGrowthRingCrossguard(g) {
  // Ancient forest-timber crossguard with visible concentric growth rings on front/back faces (y = 42..53)
  const guardCy = 47.5;
  for (let y = 42; y <= 53; y++) {
    const dy = y - guardCy;
    const spanX = Math.round(16 - Math.abs(dy) * 0.55);
    const halfZ = Math.abs(dy) >= 4.5 ? 3 : 4;

    for (let dz = -halfZ; dz <= halfZ; dz++) {
      for (let dx = -spanX; dx <= spanX; dx++) {
        // Organic chamfered log slab crossguard profile
        if (Math.abs(dx) >= spanX - 1 && Math.abs(dz) === halfZ) continue;
        const isBarkRim = y === 42 || y === 53 || Math.abs(dx) >= spanX - 1;
        const isBronzeBracket = (Math.abs(dx) <= 2 || Math.abs(Math.abs(dx) - 9) <= 1) && (Math.abs(dz) >= halfZ - 1 || y <= 43 || y >= 52);

        if (isBronzeBracket) {
          const isRivet = (y === 45 || y === 50) && (dx === 0 || Math.abs(dx) === 9) && Math.abs(dz) === halfZ;
          const col = isRivet ? PAL.bronzeBright : (y === 42 || y === 53 ? PAL.bronzeDeep : PAL.bronzeMid);
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        } else if (isBarkRim) {
          const col = (dx + y + dz) % 3 === 0 ? PAL.woodRingDark : PAL.barkDeep;
          setSafe(g, CX + dx, y, CZ + dz, col, 'matte');
        } else {
          // Concentric wood growth rings radiating from the heartwood core on Z faces
          const ringDist = Math.hypot(dx * 0.42, dy * 1.15);
          const ringBand = Math.floor(ringDist) % 3;
          let col = PAL.woodRingLight;
          if (ringBand === 1) col = PAL.woodRingMid;
          else if (ringBand === 2) col = PAL.woodRingDark;
          setSafe(g, CX + dx, y, CZ + dz, col, 'matte');
        }
      }
    }
  }

  // Twin protruding ivory side-tusk spurs curving upward from crossguard tips
  for (const dir of [-1, 1]) {
    for (let t = 0; t <= 1; t += 0.08) {
      const tx = CX + dir * (14.5 + t * 4.2);
      const ty = 48.0 + Math.pow(t, 1.45) * 7.5;
      const rad = Math.max(1.0, 2.0 * (1 - t * 0.5));
      const rCeil = Math.ceil(rad);
      for (let dy = -rCeil; dy <= rCeil; dy++) {
        for (let dz = -rCeil; dz <= rCeil; dz++) {
          if (Math.hypot(dy, dz) > rad) continue;
          const col = t > 0.65 ? PAL.ivoryBright : (dy >= 0 ? PAL.ivoryCream : PAL.ivoryMid);
          setSafe(g, tx, ty + dy, CZ + dz, col, 'matte');
        }
      }
    }
  }
}

function buildCompositeTuskAndSteelCleaverBlade(g) {
  const clampBands = [
    [68, 73],
    [104, 109],
    [138, 143],
  ];

  for (let y = 53; y <= TIP_Y; y++) {
    const t = (y - 53) / (TIP_Y - 53); // 0 -> 1

    if (y >= TIP_Y - 7) {
      // Converged piercing tusk-steel apex: strictly >= 2x2 solid core for LOD1 safety
      const shiftX = Math.round(-1 - (y - (TIP_Y - 7)) * 0.25);
      const col = y >= TIP_Y - 2 ? PAL.steelEdge : PAL.steelBright;
      boxSafe(g, CX + shiftX - 1, y, CZ - 1, CX + shiftX, y, CZ, col, 'forged_metal');
      continue;
    }

    const tipTaper = t > 0.78 ? Math.pow((t - 0.78) / 0.22, 1.35) : 0;

    // 1. Massive Curved Ivory Giant Beast Tusk Spine on -X side (y = 53..175)
    // Curves gently outward toward -X in mid-blade then sweeps inward cleanly to the tip
    const tuskArch = Math.sin(t * Math.PI) * 2.2;
    const tuskBackX = Math.round(CX - 7 - tuskArch * (1 - tipTaper) + tipTaper * 5.0);
    const seamX = Math.round(CX - tipTaper * 1.5);

    // 2. Broad Forged-Steel Woodsplitter Cleaver Edge on +X side (y = 53..176)
    // Classic heavy cleaver belly swelling slightly outward around t = 0.55..0.75
    const cleaverBelly = Math.sin(Math.min(1, t * 1.15) * Math.PI) * 3.0;
    const woodNotch = (y === 92 || y === 93 || y === 126 || y === 127) ? -1 : 0;
    const edgeX = Math.round(CX + 7.5 + cleaverBelly * (1 - tipTaper) - tipTaper * 8.2 + woodNotch);

    const inClamp = clampBands.some(([y0, y1]) => y >= y0 && y <= y1);

    // Stamp the giant ivory beast tusk half (tuskBackX .. seamX)
    if (y <= 174) {
      for (let x = tuskBackX; x <= seamX; x++) {
        const u = (x - tuskBackX) / Math.max(1, seamX - tuskBackX); // 0 at outer tusk back -> 1 at seam
        const halfZ = u < 0.2 ? 1 : 2;
        for (let dz = -halfZ; dz <= halfZ; dz++) {
          if (Math.abs(dz) === 2 && x === tuskBackX) continue;
          if (inClamp) {
            const isRivet = (y === 70 || y === 106 || y === 140) && (x === tuskBackX + 2 || x === seamX - 1) && Math.abs(dz) === halfZ;
            const col = isRivet ? PAL.bronzeBright : (Math.abs(dz) === halfZ ? PAL.bronzeMid : PAL.bronzeDeep);
            setSafe(g, x, y, CZ + dz, col, 'forged_metal');
          } else {
            // Enamel longitudinal ridges & subtle growth striations on ivory tusk
            const isCrease = (y % 11 === 0 && y < 110) || (x === tuskBackX + 2 && y % 4 === 0);
            let col = PAL.ivoryCream;
            if (isCrease) col = PAL.ivoryCrease;
            else if (x <= tuskBackX + 1 || Math.abs(dz) === halfZ) col = PAL.ivoryBright;
            else col = PAL.ivoryMid;
            setSafe(g, x, y, CZ + dz, col, 'matte');
          }
        }
      }
    }

    // Stamp the broad forged-steel woodsplitter cleaver half (seamX .. edgeX)
    for (let x = seamX; x <= edgeX; x++) {
      const distFromEdge = edgeX - x;
      const halfZ = distFromEdge <= 1 ? 0 : (distFromEdge <= 3 ? 1 : 2);
      const isSeamStrip = x === seamX || x === seamX + 1;

      for (let dz = -halfZ; dz <= halfZ; dz++) {
        if (inClamp && distFromEdge >= 4) {
          const isRivet = (y === 70 || y === 106 || y === 140) && x === seamX + 2 && Math.abs(dz) === halfZ;
          const col = isRivet ? PAL.bronzeBright : PAL.bronzeMid;
          setSafe(g, x, y, CZ + dz, col, 'forged_metal');
        } else if (isSeamStrip && Math.abs(dz) === halfZ) {
          const isRivet = (y % 12 === 0);
          const col = isRivet ? PAL.bronzeBright : PAL.bronzeDeep;
          setSafe(g, x, y, CZ + dz, col, 'forged_metal');
        } else if (distFromEdge === 0) {
          setSafe(g, x, y, CZ + dz, PAL.steelEdge, 'forged_metal');
        } else if (distFromEdge <= 2) {
          setSafe(g, x, y, CZ + dz, PAL.steelBright, 'forged_metal');
        } else if (Math.abs(dz) === halfZ) {
          setSafe(g, x, y, CZ + dz, PAL.steelMid, 'forged_metal');
        } else {
          setSafe(g, x, y, CZ + dz, PAL.steelDeep, 'forged_metal');
        }
      }
      // Guarantee >= 2-voxel thickness along thin razor edge for LOD1 stability
      if (halfZ === 0) {
        setSafe(g, x, y, CZ - 1, PAL.steelEdge, 'forged_metal');
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  }));

  buildPommelAndRussetHideGrip(g);
  buildTimberGrowthRingCrossguard(g);
  buildCompositeTuskAndSteelCleaverBlade(g);

  return finish(assetId, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export const spec = Object.freeze({
  id,
  name: '裂木獠牙巨剑',
  nameZh: '裂木獠牙巨剑',
  nameEn: 'Woodsplitter Tusk Greatsword',
  category: 'weapon',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;

function _w7CraftPaint(g, defaultPreset = 'metal') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === 'matte_voxel' || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
