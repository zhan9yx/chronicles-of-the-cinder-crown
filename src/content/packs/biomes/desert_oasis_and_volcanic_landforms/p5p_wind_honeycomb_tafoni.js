/**
 * @file src/content/packs/biomes/desert_oasis_and_volcanic_landforms/p5p_wind_honeycomb_tafoni.js
 * Phase 5 Wave P5A30 Craft - c10_dsv_wind_honeycomb_tafoni (风蚀蜂窝石墙 / Wind Honeycomb Tafoni).
 * High-precision hard-surface micro-voxel desert geological landform sculpted at 0.04m grain:
 * wind-rippled drifted sand apron and fractured sandstone base supporting an asymmetric arched
 * ochre-and-terracotta stratified sandstone wall pierced by a central wind-tunnel arch and
 * dozens of staggered deep and through-carved honeycomb tafoni cavities (`g.clear()`) separated
 * by slender wind-thinned stone ribs, with exposed desert gypsum and amber-quartz crystal seams
 * (`translucent_crystal` + subtle `emissive_rune` mineral glint) tucked into sheltered hollows,
 * grounded stably at y = 0, groundOffsetY = 0.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_dsv_wind_honeycomb_tafoni';
export const id = entryId;

const VS = 0.04; // 4cm per voxel
const DIM_X = 76;
const DIM_Y = 66;
const DIM_Z = 44;

const CX = 38;
const CZ = 22;

const SIZE_M = Object.freeze([2.72, 2.36, 1.48]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'tafoni_strata_inspect',
      kind: 'clue',
      socket: 'inspect_front_arch',
      at: Object.freeze([0, 1.15, 0.45]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'gypsum_seam_gather',
      kind: 'resource',
      socket: 'gather_alcove_crystals',
      at: Object.freeze([-0.55, 0.85, 0.38]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const furnishingMeta = Object.freeze({
  category: 'biome_landform',
  style: 'desert_tafoni_rock',
  portable: false,
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_front_arch',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.25 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.92 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.35 }) }),
    }),
    Object.freeze({
      id: 'gather_alcove_crystals',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.6, y: 0, z: 1.15 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.55, y: 0, z: 0.82 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.6, y: 0, z: 1.25 }) }),
    }),
  ]),
});

const PAL = Object.freeze({
  // Wind-rippled drifted desert sand base (matte_voxel)
  sandShadow: 0xa88254,
  sandOchre: 0xc99f67,
  sandWarm: 0xdfb982,
  sandPale: 0xf0d5a8,

  // Stratified ochre, terracotta & desert-varnish sandstone layers (matte_voxel)
  varnishDark: 0x4a291f,
  rustDeep: 0x6b3222,
  terracottaDark: 0x8c4227,
  terracottaMid: 0xad5832,
  siennaWarm: 0xc46d3b,
  ochreMid: 0xd48948,
  ochreLight: 0xe0a35e,
  sandstoneBuff: 0xd6ae76,
  sandstoneCream: 0xe8c997,
  limestoneRim: 0xf2dfc0,

  // Sheltered desert gypsum / amber-quartz mineral seams (translucent_crystal)
  gypsumAmber: 0xd97706,
  quartzHoney: 0xfbbf24,
  quartzPale: 0xfef08a,

  // Subtle sunlit crystalline fleck (emissive_rune)
  mineralGlint: 0xfffbeb,
});

const STRATA_BANDS = [
  PAL.terracottaDark,
  PAL.siennaWarm,
  PAL.ochreMid,
  PAL.sandstoneBuff,
  PAL.terracottaMid,
  PAL.rustDeep,
  PAL.ochreLight,
  PAL.sandstoneCream,
  PAL.siennaWarm,
  PAL.ochreMid,
  PAL.terracottaDark,
  PAL.sandstoneBuff,
  PAL.ochreLight,
  PAL.limestoneRim,
];

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function setMat(g, x, y, z, color, mat = 'matte_voxel') {
  const xi = Math.round(x);
  const yi = Math.round(y);
  const zi = Math.round(z);
  if (xi < 0 || xi >= DIM_X || yi < 0 || yi >= DIM_Y || zi < 0 || zi >= DIM_Z) return;
  g.set(xi, yi, zi, color, mat);
}

function clearAt(g, x, y, z) {
  const xi = Math.round(x);
  const yi = Math.round(y);
  const zi = Math.round(z);
  if (xi < 0 || xi >= DIM_X || yi < 0 || yi >= DIM_Y || zi < 0 || zi >= DIM_Z) return;
  g.clear(xi, yi, zi);
}

function strataColor(x, y, z, isCavityWall, isSunRim) {
  // Gently dipping sedimentary bedding plane with subtle cross-bedding ripple
  const dip = (x - CX) * 0.11 + Math.sin(x * 0.14 + z * 0.12) * 1.4;
  const bandIdx = Math.abs(Math.floor((y + dip) * 0.42)) % STRATA_BANDS.length;
  const n = hash3(x, y, z);
  if (isCavityWall) {
    return n > 0.55 ? PAL.rustDeep : n > 0.2 ? PAL.varnishDark : PAL.terracottaDark;
  }
  if (isSunRim) {
    return n > 0.5 ? PAL.limestoneRim : PAL.sandstoneCream;
  }
  return STRATA_BANDS[bandIdx];
}

/**
 * Wind-rippled drifted sand apron & fractured sandstone talus base (y = 0..10).
 */
function buildRippledSandPlinth(g) {
  for (let x = 3; x <= DIM_X - 4; x++) {
    for (let z = 3; z <= DIM_Z - 4; z++) {
      const dx = (x - CX) / 34;
      const dz = (z - CZ) / 18.5;
      const ang = Math.atan2(dz, dx);
      const lobe = 1.0 + 0.09 * Math.sin(ang * 3 + 0.6) + 0.06 * Math.cos(ang * 5);
      const r2 = (dx * dx + dz * dz) / (lobe * lobe);
      if (r2 > 1.0) continue;

      // Aeolian wind-ripple wave crests running obliquely across the sand apron
      const ripple = Math.sin(x * 0.48 + z * 0.62 + Math.sin(x * 0.15) * 1.2);
      const moundH = (1 - r2) * 6.5 + (r2 < 0.65 ? (1 - r2 / 0.65) * 3.0 : 0);
      const topY = Math.max(1, Math.round(moundH + ripple * 0.85));

      for (let y = 0; y <= topY; y++) {
        let col;
        if (y === topY) {
          col = ripple > 0.35
            ? PAL.sandPale
            : ripple > -0.25
              ? PAL.sandWarm
              : PAL.sandOchre;
        } else if (y === 0) {
          col = PAL.sandShadow;
        } else {
          col = (x + y + z) % 3 === 0 ? PAL.sandOchre : PAL.sandShadow;
        }
        setMat(g, x, y, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Main asymmetric wind-carved sandstone arch & buttressed fin wall (y = 3..62).
 */
function buildStratifiedSandstoneWall(g) {
  for (let x = 7; x <= DIM_X - 8; x++) {
    const nx = (x - CX) / 30; // -1 .. +1 across width

    // Asymmetric eroded skyline: tall left hoodoo spire, sculpted central arch saddle, medium right buttress
    const leftSpire = 56 * Math.exp(-Math.pow((x - 22) / 15.5, 2));
    const rightSpire = 45 * Math.exp(-Math.pow((x - 55) / 13.5, 2));
    const archBridge = 47 * Math.exp(-Math.pow((x - 39) / 16.0, 2));
    const maxY = Math.min(62, Math.round(Math.max(leftSpire, rightSpire, archBridge) + Math.sin(x * 0.35) * 2.2));
    if (maxY < 8) continue;

    for (let y = 3; y <= maxY; y++) {
      const hFrac = y / Math.max(1, maxY);
      // Wind-undercut base & thinner fin near the upper crest, with a gentle sinusoidal S-curve in Z
      const zCurve = CZ + Math.sin(nx * 2.1) * 3.2 + Math.cos(y * 0.08) * 1.1;
      const undercut = y < 14 ? 0.85 + (y / 14) * 0.25 : 1.0;
      const topTaper = hFrac > 0.72 ? 1.0 - ((hFrac - 0.72) / 0.28) * 0.58 : 1.0;
      // Wider at the two flanking pillars, narrower fin across the central arch span
      const pillarBulge = 1.0 + 0.35 * Math.exp(-Math.pow((x - 21) / 10, 2)) + 0.28 * Math.exp(-Math.pow((x - 54) / 9, 2));
      const halfThick = Math.max(2.6, 6.2 * undercut * topTaper * pillarBulge + Math.sin(y * 0.28 + x * 0.12) * 0.9);

      const zMin = Math.floor(zCurve - halfThick);
      const zMax = Math.ceil(zCurve + halfThick);
      for (let z = zMin; z <= zMax; z++) {
        const dz = Math.abs(z - zCurve);
        if (dz > halfThick) continue;

        // Subtle wind-scoured edge roughness
        const n = hash3(x, y, z);
        if (dz > halfThick - 0.8 && n < 0.16) continue;

        const isSunRim = y >= maxY - 2 || (dz >= halfThick - 1.1 && n > 0.68);
        const col = strataColor(x, y, z, false, isSunRim);
        setMat(g, x, y, z, col, 'matte_voxel');
      }
    }
  }
}

/**
 * Carves the central wind-tunnel arch opening and 28 staggered deep & through-pierced
 * honeycomb tafoni cavities via g.clear(), darkening cavity interior varnish rims and
 * preserving slender wind-carved stone ribs.
 */
function carveHoneycombTafoni(g) {
  // 1. Primary central wind-tunnel arch opening (x = 28..48, y = 7..31)
  const archCx = 38.5;
  const archCy = 17.5;
  const archRx = 9.2;
  const archRy = 12.8;
  for (let x = 27; x <= 50; x++) {
    for (let y = 7; y <= 33; y++) {
      const dx = (x - archCx) / archRx;
      const dy = (y - archCy) / archRy;
      const warp = Math.sin(y * 0.25) * 0.08 + Math.cos(x * 0.3) * 0.06;
      const d2 = dx * dx + dy * dy + warp;
      if (d2 < 1.0) {
        for (let z = 6; z <= DIM_Z - 7; z++) {
          clearAt(g, x, y, z);
        }
      } else if (d2 < 1.24) {
        // Dark desert-varnish shadow rim around the arch tunnel interior
        for (let z = 14; z <= DIM_Z - 15; z++) {
          if (hash3(x, y, z) > 0.35) {
            setMat(g, x, y, z, strataColor(x, y, z, true, false), 'matte_voxel');
          }
        }
      }
    }
  }

  // 2. Staggered honeycomb tafoni cells: mix of through-pierced sky holes and deep front/back alcoves
  const cells = [
    // Left tall hoodoo pillar honeycomb cluster
    { x: 18, y: 17, rx: 3.6, ry: 3.8, thru: true, side: 0 },
    { x: 24, y: 24, rx: 3.2, ry: 3.4, thru: true, side: 0 },
    { x: 16, y: 29, rx: 4.1, ry: 4.0, thru: true, side: 0 },
    { x: 24, y: 35, rx: 3.8, ry: 3.5, thru: true, side: 0 },
    { x: 17, y: 41, rx: 3.4, ry: 3.6, thru: true, side: 0 },
    { x: 25, y: 46, rx: 3.2, ry: 3.0, thru: true, side: 0 },
    { x: 19, y: 50, rx: 2.6, ry: 2.8, thru: true, side: 0 },
    { x: 13, y: 21, rx: 2.8, ry: 3.0, thru: false, side: 1 },
    { x: 21, y: 12, rx: 3.0, ry: 2.6, thru: false, side: 1 },
    { x: 21, y: 31, rx: 2.6, ry: 2.5, thru: false, side: -1 },

    // Upper central arch bridge honeycomb lacework
    { x: 32, y: 38, rx: 3.5, ry: 3.2, thru: true, side: 0 },
    { x: 40, y: 36, rx: 3.8, ry: 3.1, thru: true, side: 0 },
    { x: 47, y: 38, rx: 3.3, ry: 3.0, thru: true, side: 0 },
    { x: 36, y: 44, rx: 3.0, ry: 2.6, thru: true, side: 0 },
    { x: 43, y: 43, rx: 2.8, ry: 2.5, thru: true, side: 0 },
    { x: 30, y: 44, rx: 2.4, ry: 2.4, thru: false, side: 1 },

    // Right wind-carved buttress honeycomb cluster
    { x: 54, y: 15, rx: 3.5, ry: 3.6, thru: true, side: 0 },
    { x: 60, y: 22, rx: 3.2, ry: 3.4, thru: true, side: 0 },
    { x: 52, y: 26, rx: 3.6, ry: 3.3, thru: true, side: 0 },
    { x: 58, y: 33, rx: 3.4, ry: 3.2, thru: true, side: 0 },
    { x: 52, y: 37, rx: 2.8, ry: 2.7, thru: true, side: 0 },
    { x: 62, y: 14, rx: 2.6, ry: 2.8, thru: false, side: 1 },
    { x: 56, y: 21, rx: 2.5, ry: 2.4, thru: false, side: -1 },
    { x: 56, y: 41, rx: 2.4, ry: 2.3, thru: true, side: 0 },
  ];

  for (const c of cells) {
    const x0 = Math.floor(c.x - c.rx - 1);
    const x1 = Math.ceil(c.x + c.rx + 1);
    const y0 = Math.floor(c.y - c.ry - 1);
    const y1 = Math.ceil(c.y + c.ry + 1);

    for (let x = x0; x <= x1; x++) {
      for (let y = y0; y <= y1; y++) {
        const dx = (x - c.x) / c.rx;
        const dy = (y - c.y) / c.ry;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.22) continue;

        if (d2 < 0.96) {
          if (c.thru) {
            // Pierce right through the rock fin via g.clear()
            for (let z = 6; z <= DIM_Z - 7; z++) {
              clearAt(g, x, y, z);
            }
          } else {
            // Deep alveolar pocket carved into front (+Z) or rear (-Z) face via g.clear()
            const zStart = c.side > 0 ? CZ - 1 : 6;
            const zEnd = c.side > 0 ? DIM_Z - 7 : CZ + 1;
            for (let z = zStart; z <= zEnd; z++) {
              clearAt(g, x, y, z);
            }
          }
        }
      }
    }
  }
}

/**
 * Adds subtle exposed desert gypsum & amber-quartz crystal rosettes tucked into
 * sheltered tafoni alcoves and bedding seams.
 */
function buildGypsumCrystalSeams(g) {
  const seams = [
    { x: 22, y: 10, z: CZ + 4 },
    { x: 18, y: 25, z: CZ + 2 },
    { x: 53, y: 12, z: CZ + 3 },
    { x: 40, y: 32, z: CZ + 1 },
  ];
  for (const s of seams) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dy = 0; dy <= 3; dy++) {
        for (let dz = -1; dz <= 1; dz++) {
          const m = Math.abs(dx) + dy + Math.abs(dz);
          if (m > 3) continue;
          const isGlint = dx === 0 && dy === 2 && dz === 0;
          const col = isGlint
            ? PAL.mineralGlint
            : dy >= 2
              ? PAL.quartzPale
              : dy === 1
                ? PAL.quartzHoney
                : PAL.gypsumAmber;
          const mat = isGlint ? 'emissive_rune' : 'translucent_crystal';
          setMat(g, s.x + dx, s.y + dy, s.z + dz, col, mat);
        }
      }
    }
  }
}

/**
 * Dual-signature build entry point.
 */
export function build(idOrCtx = {}, maybeCtx) {
  const isStr = typeof idOrCtx === 'string';
  const resolvedId = isStr && idOrCtx.trim() ? idOrCtx : entryId;
  const ctx = (isStr ? maybeCtx : idOrCtx) || {};
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  buildRippledSandPlinth(g);
  buildStratifiedSandstoneWall(g);
  carveHoneycombTafoni(g);
  buildGypsumCrystalSeams(g);

  // Enforce single ground-connected geological formation (removes any stray floating crumbs)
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
  name: '风蚀蜂窝石墙',
  nameEn: 'Wind Honeycomb Tafoni',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
});
