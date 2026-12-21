/**
 * @file src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/p3w_flamethroat_salamander_lance.js
 * Phase 3 Wave P3A19 (Part B Monster-Forged Weapon - AtomicSpec v1 item):
 * `c11_mhg_flamethroat_salamander_lance` (焰喉火蜥骑枪 / Flamethroat Salamander Lance).
 *
 * High-detail Skill 06 & 13 craft (0.010m voxel scale, 1.75m character proportion):
 * - Spiral-fluted forged-steel and volcanic-obsidian conical warhead (`forged_metal`,
 *   >= 2x2 tip for LOD1 continuity) inlaid with glowing molten-orange fire-gland magma
 *   seams (`emissive_rune`, thick enough for vivid LOD0 & LOD1 glow).
 * - Conical salamander red-scale vamplate handguard with hollow inner bell skirt (`g.clear`),
 *   forged steel ribs, bronze rivets, and magma vent ports.
 * - Fireproof charred-leather wrapped heavy shaft and fluted iron counterweight butt cone.
 * - Zero heavy pedestal or stand; counterweight base rests cleanly at y = 0 (groundOffsetY = 0).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c11_mhg_flamethroat_salamander_lance';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.010; // <= 0.010m heavy monster-forged weapon detail scale
const DIM_X = 36;
const DIM_Y = 204;
const DIM_Z = 36;
const CX = 18;
const CZ = 18;

const TIP_Y = 197;

// Positive bounding box matching built LOD0 geometry (w, h, d in meters)
const SIZE_M = Object.freeze([0.27, 1.98, 0.27]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'lance',
      'jousting_lance',
      'polearm',
      'monster_forged',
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
  obsidianDeep: 0x1b1a21,
  obsidianMid: 0x2c2b36,
  steelDark: 0x454a57,
  steelMid: 0x768091,
  steelBright: 0xb5c0cf,
  steelEdge: 0xdde6f2,
  bronzeDeep: 0x7a4e1e,
  bronzeBright: 0xd49a42,
  scaleDeep: 0x6b1414,
  scaleCrimson: 0xa61f1c,
  scaleScarlet: 0xd63624,
  scaleRidge: 0x451214,
  leatherCharred: 0x2b1d17,
  leatherRusset: 0x4f3022,
  leatherAmber: 0x73462c,
  lavaDeep: 0xd9340a,
  lavaOrange: 0xff6a14,
  lavaGold: 0xffb833,
});

function setSafe(g, x, y, z, col, mat = 'matte') {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
  g.set(ix, iy, iz, col, mat);
}

function buildCounterweightAndLeatherGrip(g) {
  // Fluted obsidian-iron counterweight butt cone resting cleanly at y = 0 (bufMinY === 0)
  for (let y = 0; y <= 24; y++) {
    let r;
    if (y <= 1) r = 2.6;
    else if (y <= 12) r = 2.6 + ((y - 1) / 11) * 2.8; // swells to 5.4
    else if (y <= 16) r = 5.4;
    else r = 5.4 - ((y - 16) / 8) * 2.3; // tapers to 3.1

    const rad = Math.ceil(r);
    for (let dz = -rad; dz <= rad; dz++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const dist = Math.hypot(dx, dz);
        if (dist > r) continue;
        const ang = Math.atan2(dz, dx);
        const isRib = dist > r - 1.2 && Math.abs(Math.sin(ang * 2)) < 0.25;
        let col = PAL.obsidianMid;
        if (y === 0 || y === 1) col = PAL.steelDark;
        else if (y === 14 || y === 15) col = PAL.bronzeBright;
        else if (isRib) col = PAL.steelBright;
        else if (dist > r - 1.1) col = PAL.steelDark;
        setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
      }
    }
  }

  // Fireproof charred-leather wrapped heavy lance grip & bolster (y = 25..62)
  for (let y = 25; y <= 62; y++) {
    const isGripCollar = y === 25 || y === 26 || y === 45 || y === 46;
    let r = 2.95;
    if (y >= 47) r = 3.1 + ((y - 47) / 15) * 1.9; // bolster swells up to 5.0 inside vamplate
    if (isGripCollar) r = 3.35;

    const rad = Math.ceil(r);
    for (let dz = -rad; dz <= rad; dz++) {
      for (let dx = -rad; dx <= rad; dx++) {
        if (Math.hypot(dx, dz) > r) continue;
        if (isGripCollar) {
          const col = y === 26 || y === 45 ? PAL.bronzeBright : PAL.bronzeDeep;
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        } else {
          // Criss-cross fireproof leather wrap with charred seam shading
          const wrapA = ((y + dx + dz) % 5 + 5) % 5;
          const wrapB = ((y - dx + dz) % 5 + 5) % 5;
          let col = PAL.leatherRusset;
          if (wrapA === 0 || wrapB === 0) col = PAL.leatherCharred;
          else if (wrapA === 2) col = PAL.leatherAmber;
          setSafe(g, CX + dx, y, CZ + dz, col, 'matte');
        }
      }
    }
  }
}

function buildSalamanderScaleVamplate(g) {
  // Flared conical salamander red-scale handguard (y = 56..88)
  for (let y = 56; y <= 88; y++) {
    const t = (y - 56) / 32; // 0 at wide lower skirt -> 1 at upper throat
    const outerR = 13.0 - t * 6.0; // 13.0 -> 7.0
    const innerR = y <= 68 ? outerR - 2.4 : 0; // hollow protective bell skirt over knight's hand

    const rad = Math.ceil(outerR);
    for (let dz = -rad; dz <= rad; dz++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const dist = Math.hypot(dx, dz);
        if (dist > outerR) continue;
        if (innerR > 0 && dist < innerR) {
          // Keep inner hollow cavity around grip clear above grip bolster
          if (dist > 4.6) g.clear(CX + dx, y, CZ + dz);
          continue;
        }

        const ang = Math.atan2(dz, dx);
        const isLowerRim = y <= 58;
        const isUpperCollar = y >= 86;
        const isSteelRib = Math.abs(Math.sin(ang * 2)) < 0.14 && dist >= outerR - 1.6;
        const isMagmaVent = (y >= 82 && y <= 84) && Math.abs(Math.cos(ang * 2)) < 0.32 && dist >= outerR - 2.0;

        if (isMagmaVent) {
          const col = y === 83 ? PAL.lavaGold : PAL.lavaOrange;
          setSafe(g, CX + dx, y, CZ + dz, col, 'emissive_rune');
        } else if (isLowerRim || isUpperCollar) {
          const isRivet = Math.abs(Math.sin(ang * 4)) < 0.18 && (y === 57 || y === 87);
          const col = isRivet ? PAL.bronzeBright : (y === 56 || y === 88 ? PAL.steelBright : PAL.obsidianMid);
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        } else if (isSteelRib) {
          const col = (y % 4 === 0) ? PAL.bronzeBright : PAL.steelMid;
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        } else {
          // Overlapping salamander crimson dorsal scales
          const angSeg = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 12);
          const row = Math.floor(y / 3);
          const stagger = (row % 2) * 0.5;
          const localY = (y % 3);
          const scaleEdge = localY === 0 || ((angSeg + Math.floor(stagger * 2)) % 3 === 0 && localY === 1);
          let col = PAL.scaleCrimson;
          if (scaleEdge) col = PAL.scaleDeep;
          else if (localY === 2 && dist > outerR - 1.4) col = PAL.scaleScarlet;
          else if (dist <= innerR + 1.2) col = PAL.scaleRidge;
          setSafe(g, CX + dx, y, CZ + dz, col, 'matte');
        }
      }
    }
  }
}

function buildSpiralObsidianLavaLanceHead(g) {
  // Four armored salamander throat-fins flaring at lance head base (y = 88..105)
  const finDirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  for (let y = 88; y <= 105; y++) {
    const t = (y - 88) / 17;
    const finReach = Math.round(9.5 - t * 3.5);
    for (const [fx, fz] of finDirs) {
      for (let step = 5; step <= finReach; step++) {
        for (let perp = -1; perp <= 1; perp++) {
          const gx = CX + fx * step + fz * perp;
          const gz = CZ + fz * step + fx * perp;
          const isEdge = step >= finReach - 1;
          const isRootScale = step <= 6 && y <= 94;
          if (isRootScale) {
            setSafe(g, gx, y, gz, PAL.scaleCrimson, 'matte');
          } else {
            const col = isEdge ? PAL.steelBright : (perp === 0 ? PAL.obsidianMid : PAL.obsidianDeep);
            setSafe(g, gx, y, gz, col, 'forged_metal');
          }
        }
      }
    }
  }

  // Spiral forged-steel & obsidian conical warhead with inlaid molten fire-gland seams (y = 89..TIP_Y)
  for (let y = 89; y <= TIP_Y; y++) {
    const t = (y - 89) / (TIP_Y - 89); // 0 -> 1

    if (y >= TIP_Y - 8) {
      // Piercing reinforced steel-obsidian tip: strictly >= 2x2 so LOD1 never drops the tip
      const col = y >= TIP_Y - 3 ? PAL.steelEdge : PAL.steelBright;
      for (let dz = -1; dz <= 0; dz++) {
        for (let dx = -1; dx <= 0; dx++) {
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        }
      }
      continue;
    }

    const baseR = 7.4 * Math.pow(1 - t, 0.86) + 1.1;
    const twist = (y - 89) * 0.145;
    const rad = Math.ceil(baseR + 0.8);

    for (let dz = -rad; dz <= rad; dz++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const dist = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        // 4 helical fluted steel ridges & deep magma-gland channels
        const helix = Math.cos(ang * 4 + twist);
        const effectiveR = baseR + helix * (0.75 * (1 - t * 0.65));

        if (dist > effectiveR) continue;

        const isOuterShell = dist >= effectiveR - 1.55;
        const isLavaChannel = y <= 174 && helix < -0.42 && dist >= effectiveR - 2.1;

        if (isLavaChannel) {
          // Vivid molten orange-gold fire-gland magma seam (`emissive_rune`)
          const coreCol = helix < -0.78
            ? PAL.lavaGold
            : (helix < -0.58 ? PAL.lavaOrange : PAL.lavaDeep);
          setSafe(g, CX + dx, y, CZ + dz, coreCol, 'emissive_rune');
        } else if (isOuterShell && helix > 0.62) {
          // Razor-bright forged steel helical ridge crest
          const col = helix > 0.85 ? PAL.steelEdge : PAL.steelBright;
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        } else if (isOuterShell && helix > 0.15) {
          setSafe(g, CX + dx, y, CZ + dz, PAL.steelMid, 'forged_metal');
        } else {
          // Forged volcanic obsidian body
          const col = (y + dx + dz) % 3 === 0 ? PAL.obsidianDeep : PAL.obsidianMid;
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : ITEM_ID;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  }));

  buildCounterweightAndLeatherGrip(g);
  buildSalamanderScaleVamplate(g);
  buildSpiralObsidianLavaLanceHead(g);

  return finish(id, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '焰喉火蜥骑枪',
  nameZh: '焰喉火蜥骑枪',
  nameEn: 'Flamethroat Salamander Lance',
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
