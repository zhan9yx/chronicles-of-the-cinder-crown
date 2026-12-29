/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/p5r_redscale_wyvern.js
 * Phase 5 Wave P5A06 Craft - c6_mhe_part_redscale_wyvern (红鳞飞龙赤炎逆鳞甲片素材 / Redscale Wyvern Part).
 * High-precision hard-surface micro-voxel wyvern chest/neck reverse-scale cluster sculpted at 1/80m
 * (0.0125m) grain: multi-layered overlapping crimson wyvern scales crowned by a towering shield-like
 * central reverse scale (gekirin) veined with incandescent gold-red ember channels (`emissive_rune`)
 * and beveled scorched-gold rims (`forged_metal`), backed by an exposed curved dark-bone attachment
 * plate cinched with hunter's oiled-leather straps and a riveted black-iron binding ring resting
 * stably on y = 0 (minY = 0, groundOffsetY = 0, zero pedestal).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_mhe_part_redscale_wyvern';
export const id = entryId;

const VS = 1 / 80; // 0.0125m per voxel
const DIM_X = 50;
const DIM_Y = 54;
const DIM_Z = 32;

const CX = 25;
const CZ = 16;

const SIZE_M = Object.freeze([0.5375, 0.6375, 0.2374]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['monster_part', 'carvable_trophy', 'redscale_wyvern', 'reverse_scale', 'portable']),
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

export const furnishingMeta = Object.freeze({
  category: 'monster_part',
  style: 'mh_ecology_specimen',
  portable: true,
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  // Layered crimson & vermilion wyvern scales
  crimsonDeep: 0x450a0a,
  crimsonDark: 0x7a1212,
  crimsonMid: 0xad1f1c,
  vermilionBright: 0xd93829,

  // Incandescent gold-red reverse-scale flame veins (emissive_rune)
  emberRed: 0xf04826,
  flameOrange: 0xf97316,
  flameGold: 0xfbbf24,
  emberCore: 0xfef08a,

  // Scorched-gold metallic scale rims (forged_metal)
  bronzeScorch: 0x6e471a,
  giltEdge: 0xc48b2d,
  goldBright: 0xf0c254,

  // Exposed rear dark-bone & sinew attachment plate
  boneDark: 0x292320,
  boneUmber: 0x473c36,
  boneAsh: 0x75675e,
  sinewDeep: 0x5c2420,

  // Hunter's black-iron binding ring, rivets & oiled leather straps
  ironDark: 0x1e2229,
  ironMid: 0x3a414d,
  ironBright: 0x687385,
  leatherDark: 0x241710,
  leatherMid: 0x472d1f,
});

function paintDragonScale(g, cx, y0, y1, zFrontBase, halfWMax, tiltZ, isMaster) {
  const height = Math.max(1, y1 - y0);
  for (let y = y0; y <= y1; y += 1) {
    const t = (y - y0) / height; // 0 = bottom base, 1 = pointed apex
    // Pointed kite-shield silhouette: flares swiftly near bottom, broad middle, sharp dragon-crest apex
    let wFactor;
    if (t < 0.28) {
      wFactor = 0.52 + (t / 0.28) * 0.48;
    } else {
      const u = (t - 0.28) / 0.72;
      wFactor = Math.max(0.05, Math.pow(1 - u, 0.85));
    }
    const halfW = Math.max(1, Math.round(halfWMax * wFactor));
    const zShift = Math.round(tiltZ * t);

    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const adx = Math.abs(dx);
      const nx = adx / Math.max(1, halfW);
      // Pronounced central keel ridge & convex cross-section
      const keelBoost = Math.round((1 - nx) * (isMaster ? 4.2 : 2.6));
      const thick = isMaster ? 4 : 3;
      const zF = zFrontBase + zShift + keelBoost;
      const zB = zF - thick;
      const px = cx + dx;
      if (px < 0 || px >= DIM_X || y < 0 || y >= DIM_Y) continue;

      const isRim = adx >= halfW - 1 || y === y1 || y === y0;
      // Branching chevron flame veins on the towering central master reverse scale
      const chevronDist = Math.abs(((y - y0) - adx * 1.45) % 9);
      const isKeelVein = isMaster && adx <= 1 && t >= 0.14 && t <= 0.86;
      const isBranchVein = isMaster && t >= 0.16 && t <= 0.78 && adx >= 2 && adx <= halfW - 2 && chevronDist < 1.1;

      for (let z = zB; z <= zF; z += 1) {
        if (z < 0 || z >= DIM_Z) continue;
        const isFrontFace = z === zF;

        if (isRim) {
          // Scorched-gold metallic beveled scale rim
          const col = (isFrontFace && (t > 0.65 || adx === halfW))
            ? PAL.goldBright
            : (isFrontFace ? PAL.giltEdge : PAL.bronzeScorch);
          g.set(px, y, z, col, 'brass');
        } else if (isFrontFace && (isKeelVein || isBranchVein)) {
          // Incandescent gold-red ember vein glowing along the master reverse scale
          let eCol = PAL.flameOrange;
          if (adx === 0 && t >= 0.25 && t <= 0.65) eCol = PAL.emberCore;
          else if (adx <= 1) eCol = PAL.flameGold;
          else if (nx > 0.65) eCol = PAL.emberRed;
          g.set(px, y, z, eCol, 'emissive_rune');
        } else if (z === zB) {
          g.set(px, y, z, PAL.crimsonDeep, 1);
        } else {
          // Concentric dragon-scale growth striations
          const rib = ((Math.floor((y - y0) / 3) + Math.floor(adx / 3)) & 1) === 0;
          let sCol = PAL.crimsonMid;
          if (isFrontFace && adx <= 2) sCol = PAL.vermilionBright;
          else if (nx > 0.72) sCol = PAL.crimsonDark;
          else if (rib) sCol = isMaster ? PAL.vermilionBright : PAL.crimsonMid;
          else sCol = PAL.crimsonDark;
          g.set(px, y, z, sCol, 1);
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['scale'];
  g._matIndexByKey = new Map([['scale', 1]]);
  _w7CraftPaint(g, 'scale');

  // =========================================================================
  // 1. GROUNDED CURVED DARK-BONE & SINEW DORSAL ATTACHMENT PLATE (y = 0..40, minY = 0)
  // =========================================================================
  for (let y = 0; y <= 40; y += 1) {
    const t = y / 40;
    const halfW = Math.max(4, Math.round((1 - Math.pow(Math.max(0, t - 0.25) / 0.75, 1.5)) * 17.5));
    const zBack = CZ - 5 - Math.round(t * 3.5);
    const zFront = zBack + (y <= 5 ? 8 : 5);

    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const nx = Math.abs(dx) / Math.max(1, halfW);
      const curveZ = Math.round(nx * nx * 2.5);
      for (let z = zBack + curveZ; z <= zFront + curveZ; z += 1) {
        if (z < 0 || z >= DIM_Z) continue;
        // Exposed rear bone surface with anatomical sinew/rib grooves
        const isRear = z === zBack + curveZ;
        const isRib = isRear && ((y % 6 === 0) || Math.abs(dx) <= 1);
        const isSinewEdge = Math.abs(dx) >= halfW - 1 && y >= 4;
        let col = PAL.boneUmber;
        if (isSinewEdge) col = PAL.sinewDeep;
        else if (isRib) col = PAL.boneAsh;
        else if (isRear || y <= 2) col = PAL.boneDark;
        g.set(CX + dx, y, z, col, 'plaster');
      }
    }
  }

  // =========================================================================
  // 2. MULTI-LAYER OVERLAPPING CRIMSON WYVERN SCALE CLUSTER (y = 0..50)
  // =========================================================================
  // Tier 1: Flanking lower-outer crimson skirt scales grounded cleanly on y = 0
  paintDragonScale(g, CX - 11, 0, 22, CZ - 1, 9, -2.5, false);
  paintDragonScale(g, CX + 11, 0, 22, CZ - 1, 9, -2.5, false);
  // Lower central foundation scale grounded on y = 0
  paintDragonScale(g, CX, 0, 17, CZ + 1, 10, -1.8, false);

  // Tier 2: Broad mid-upper flanking wyvern collar scales flaring left & right
  paintDragonScale(g, CX - 10, 12, 39, CZ + 1, 11, -3.5, false);
  paintDragonScale(g, CX + 10, 12, 39, CZ + 1, 11, -3.5, false);

  // Tier 3: Towering central shield-like master reverse scale (gekirin, y = 7..50)
  paintDragonScale(g, CX, 7, 50, CZ + 4, 12, -4.5, true);

  // =========================================================================
  // 3. HUNTER'S BLACK-IRON STRAPS & REAR FORGED BINDING RING (z = 5..16)
  // =========================================================================
  // Two taut leather & black-iron straps cinching across the rear bone plate & clasping the side notches
  for (const sy of [13, 27]) {
    const t = sy / 40;
    const halfW = Math.max(6, Math.round((1 - Math.pow(Math.max(0, t - 0.25) / 0.75, 1.5)) * 17.5));
    const zBack = CZ - 5 - Math.round(t * 3.5);

    for (let dx = -halfW - 1; dx <= halfW + 1; dx += 1) {
      const clampedDx = Math.max(-halfW, Math.min(halfW, dx));
      const nx = Math.abs(clampedDx) / Math.max(1, halfW);
      const curveZ = Math.round(nx * nx * 2.5);
      const pz = zBack + curveZ - 1;
      if (pz < 0 || pz >= DIM_Z) continue;

      for (let dy = -1; dy <= 1; dy += 1) {
        const isIronRim = Math.abs(dy) === 1 || Math.abs(dx) >= halfW - 1 || Math.abs(dx) <= 2;
        const isRivet = dy === 0 && (Math.abs(dx) === 6 || Math.abs(dx) === 12 || dx === 0);
        if (isRivet) {
          g.set(CX + dx, sy + dy, pz, PAL.ironBright, 'forged_metal');
        } else if (isIronRim) {
          g.set(CX + dx, sy + dy, pz, Math.abs(dx) <= 2 ? PAL.ironMid : PAL.ironDark, 'forged_metal');
        } else {
          g.set(CX + dx, sy + dy, pz, (dx & 1) === 0 ? PAL.leatherMid : PAL.leatherDark, 'fur');
        }
      }
      // Side iron hook clamping around flank bone edges
      if (Math.abs(dx) >= halfW) {
        g.box(CX + dx, sy - 1, pz, CX + dx, sy + 1, pz + 5, PAL.ironMid, 'forged_metal');
      }
    }
  }

  // Central riveted black-iron boss & hollow hanging/tethering ring on the rear backing (y = 18..28)
  const ringZ = CZ - 8;
  const ringY = 20;
  // Riveted iron anchor plate bridging the two horizontal straps
  g.box(CX - 2, 13, ringZ + 1, CX + 2, 27, ringZ + 2, PAL.ironDark, 'forged_metal');
  g.box(CX - 2, 23, ringZ - 1, CX + 2, 26, ringZ + 1, PAL.ironMid, 'forged_metal');
  g.set(CX, 25, ringZ - 1, PAL.ironBright, 'forged_metal');

  // Forged black-iron circular ring (r = 3.8) with hollow center cleanly carved via g.clear()
  for (let dy = -4; dy <= 4; dy += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r >= 2.3 && r <= 4.1) {
        const col = r > 3.5 ? PAL.ironBright : ((dx + dy) & 1) === 0 ? PAL.ironMid : PAL.ironDark;
        g.box(CX + dx, ringY + dy, ringZ - 2, CX + dx, ringY + dy, ringZ - 1, col, 'forged_metal');
      } else if (r < 2.3) {
        g.clear(CX + dx, ringY + dy, ringZ - 2);
        g.clear(CX + dx, ringY + dy, ringZ - 1);
      }
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  typeof ctx.inspectGrid === "function" && ctx.inspectGrid(g, 'root');
  return finish(resolvedId, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  name: '红鳞飞龙赤炎逆鳞甲片素材',
  nameEn: 'Redscale Wyvern Part',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
});

function _w7CraftPaint(g, defaultPreset = 'scale') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === '1') return defaultPreset;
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
