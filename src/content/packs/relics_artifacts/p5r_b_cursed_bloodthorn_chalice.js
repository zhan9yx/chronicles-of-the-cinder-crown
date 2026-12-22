/**
 * @file src/content/packs/relics_artifacts/p5r_b_cursed_bloodthorn_chalice.js
 * Session 5 Phase 5 - Wave P5F29 Seat 4 (Cursed Bloodthorn Soul-Drinking Chalice).
 * Wave-10C P0 Scale Polish: rescaled from 0.345m down to handheld 0.190m chalice
 * at engine VS = 0.005m (38 voxels tall), 100% dry hollow bowl, zero static blood/water, zero matte_voxel.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c2_relic_b_cursed_bloodthorn_chalice';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_relics_artifacts_curios';
export const VOXEL_SIZE = 0.005;

const VS = VOXEL_SIZE;
const GRID_W = 26;
const GRID_H = 40;
const GRID_D = 26;
const CX = 13;
const CZ = 13;
const SIZE_M = Object.freeze([0.105, 0.19, 0.105]);

export const spec = Object.freeze({
  id: ASSET_ID,
  name: 'Bloodthorn Soul Chalice',
  nameEn: 'Cursed Bloodthorn Soul-Drinking Chalice',
  category: 'relic',
  subCategory: 'cursed_gothic_chalice_relic',
  voxelSizeMeters: VOXEL_SIZE,
  clue: Object.freeze({ role: 'cursed_bloodthorn_soul_chalice_artifact' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['cursed_relic', 'chalice', 'bloodthorn', 'obsidian', 'dark_silver', 'relic']),
    mounts: Object.freeze([
      Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), rotation: Object.freeze([0, 0, 0, 1]), sizeM: SIZE_M }),
      Object.freeze({ kind: 'display', at: Object.freeze([0, 0, 0]), rotation: Object.freeze([0, 0, 0, 1]), sizeM: SIZE_M }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({ id: 'read_cursed_chalice_warning_runes', kind: 'inspect', offset: Object.freeze([0, 0.11, 0.095]) }),
  ]),
});

export const kineticParts = Object.freeze([]);

function setV(g, x, y, z, col, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 1 || ix >= GRID_W - 1 || iy < 0 || iy >= GRID_H - 1 || iz < 1 || iz >= GRID_D - 1) return;
  const hex = typeof col === 'function' ? col(ix, iy, iz) : col;
  if (hex) g.set(ix, iy, iz, hex, mat);
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const g = grid(GRID_W, GRID_H, GRID_D, VS, { lodStep: lodLevel >= 1 ? 2 : 1 });

  const pal = {
    obsidianDeep: paint('ashlar', 0x14131a),
    obsidianMid: paint('ashlar', 0x24222e),
    obsidianHighlight: paint('ashlar', 0x3b384a),
    velvetShadow: paint('silk', 0x230d2e),
    velvetMid: paint('silk', 0x411856),
    velvetLight: paint('silk', 0x62287e),
    silverTarnish: paint('metal', 0x484d58),
    silverDark: paint('metal', 0x666d7a),
    silverMid: paint('metal', 0x8c94a2),
    silverBright: paint('metal', 0xbcc4d2),
    ironBlack: paint('metal', 0x16181e),
    ironMid: paint('metal', 0x2b2f38),
    ironHighlight: paint('metal', 0x454b58),
    ironTipBright: paint('metal', 0x6c7382),
    bloodCrystalDeep: paint('glaze', 0x6e0814),
    bloodCrystalMid: paint('glaze', 0xb41024),
    bloodCrystalBright: paint('glaze', 0xe8243c),
    runeVioletGlow: paint('glaze', 0xa62cf0),
    runeCrimsonBright: paint('glaze', 0xff2854),
  };

  // 1. Octagonal obsidian altar plinth grounded at y = 0..4 with rune groove + velvet pad (y = 4..5)
  for (let y = 0; y <= 4; y++) {
    const rad = y === 0 ? 9.4 : y === 2 ? 8.3 : y === 4 ? 9.0 : 8.7;
    for (let dx = -10; dx <= 10; dx++) {
      for (let dz = -10; dz <= 10; dz++) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.715);
        if (oct > rad) continue;
        const ang = Math.atan2(dz, dx);
        const onOuter = oct >= rad - 1.05;
        if (y === 2 && onOuter && Math.cos(ang * 8) > -0.1) {
          setV(g, CX + dx, y, CZ + dz, Math.cos(ang * 8) > 0.5 ? pal.runeCrimsonBright : pal.runeVioletGlow, 'emissive_rune');
        } else {
          setV(g, CX + dx, y, CZ + dz, y === 0 ? pal.obsidianDeep : y === 4 ? pal.obsidianHighlight : pal.obsidianMid, 'glaze');
        }
      }
    }
  }
  for (let y = 4; y <= 5; y++) {
    const rPad = y === 5 ? 6.8 : 7.4;
    for (let dx = -8; dx <= 8; dx++) {
      for (let dz = -8; dz <= 8; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > rPad) continue;
        const ang = Math.atan2(dz, dx);
        if (y === 5 && Math.abs(d - 6.0) < 0.65 && Math.abs(Math.cos(ang * 2)) > 0.85) {
          setV(g, CX + dx, y, CZ + dz, pal.runeVioletGlow, 'emissive_rune');
        } else {
          setV(g, CX + dx, y, CZ + dz, d > rPad - 1.0 ? pal.velvetShadow : pal.velvetMid, 'fabric');
        }
      }
    }
  }

  // 2. Dark-silver Gothic chalice (y = 5..37 => 38 voxels tall = 0.190m)
  for (let y = 5; y <= 37; y++) {
    let rBase;
    let lobeAmp = 0;
    let lobeCount = 6;
    let isHollow = false;

    if (y <= 9) {
      const t = (y - 5) / 4;
      rBase = 5.8 - 3.6 * Math.pow(t, 0.78);
      lobeAmp = 0.55 * (1 - t * 0.6);
    } else if (y <= 14) {
      rBase = 1.95;
      lobeAmp = 0.2;
    } else if (y <= 18) {
      const t = (y - 14) / 4;
      rBase = 1.9 + 1.65 * Math.sin(t * Math.PI);
      lobeAmp = 0.4;
    } else if (y <= 22) {
      rBase = 1.95;
      lobeAmp = 0.2;
    } else {
      const t = (y - 22) / 15;
      rBase = 2.6 + 4.9 * Math.pow(t, 0.64) + (y >= 36 ? 0.45 : 0);
      lobeAmp = y >= 36 ? 0.35 : 0.25;
      lobeCount = 8;
      isHollow = y >= 25;
    }

    const rScan = Math.ceil(rBase + lobeAmp) + 1;
    for (let dx = -rScan; dx <= rScan; dx++) {
      for (let dz = -rScan; dz <= rScan; dz++) {
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const rOut = rBase + lobeAmp * Math.cos(ang * lobeCount);
        if (d > rOut) continue;

        if (isHollow && d < rOut - 1.55) {
          g.clear(CX + dx, y, CZ + dz);
          continue;
        }
        const isOuter = d >= rOut - 1.05;
        const onKnopRune = y === 16 && isOuter && Math.cos(ang * 6) > 0.25;
        const onCupRune = y === 31 && isOuter && Math.sin(ang * 8) > 0.1;
        if (onKnopRune || onCupRune) {
          setV(g, CX + dx, y, CZ + dz, onCupRune ? pal.runeCrimsonBright : pal.runeVioletGlow, 'emissive_rune');
        } else {
          const col = y === 37 ? pal.silverBright : y === 22 || y === 30 ? pal.silverDark : pal.silverMid;
          setV(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        }
      }
    }
  }

  // 3. Twin braided black-iron briar coils with sharp thorns (y = 8..31)
  for (const phase of [0, Math.PI]) {
    for (let i = 0; i <= 64; i++) {
      const t = i / 64;
      const y = 8 + t * 23;
      const ang = phase + t * Math.PI * 4.5;
      let hugR;
      if (y <= 10) hugR = 4.4 - (y - 8) * 0.9;
      else if (y <= 14) hugR = 2.4;
      else if (y <= 18) hugR = 2.4 + 1.5 * Math.sin(((y - 14) / 4) * Math.PI);
      else if (y <= 22) hugR = 2.4;
      else hugR = 2.8 + 3.6 * Math.pow((y - 22) / 9, 0.72);
      const vx = Math.round(CX + Math.cos(ang) * hugR);
      const vz = Math.round(CZ + Math.sin(ang) * hugR);
      setV(g, vx, Math.round(y), vz, i % 2 === 0 ? pal.ironBlack : pal.ironHighlight, 'forged_metal');
      if (i % 8 === 4 && i > 4 && i < 60) {
        const tx = Math.round(CX + Math.cos(ang) * (hugR + 1.3));
        const tz = Math.round(CZ + Math.sin(ang) * (hugR + 1.3));
        setV(g, tx, Math.round(y), tz, pal.ironTipBright, 'forged_metal');
      }
    }
  }

  // 4. Faceted crimson gem inlays around the rim (dry, no liquid)
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const gx = Math.round(CX + Math.cos(ang) * 7.7);
    const gz = Math.round(CZ + Math.sin(ang) * 7.7);
    setV(g, gx, 35, gz, i % 2 === 0 ? pal.bloodCrystalBright : pal.bloodCrystalMid, 'glass');
    if (i % 2 === 0) setV(g, gx, 36, gz, pal.runeCrimsonBright, 'emissive_rune');
  }

  g.pruneFloatingVoxels({ policy: 'ground' });

  const handle = finish(id, g, { ...ctx, lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = [];
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.053, y: 0, z: -0.053 }),
  max: Object.freeze({ x: 0.053, y: 0.19, z: 0.053 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 2,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'prop_relic',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: 'Bloodthorn Soul Chalice',
  nameEn: 'Cursed Bloodthorn Soul-Drinking Chalice',
  lore: 'A tarnished dark-silver Gothic chalice bound in thorny black-iron briars atop an octagonal obsidian seal plinth.',
  category: 'relic',
  domain: 'relics_artifacts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'cursed_relic', 'chalice', 'bloodthorn', 'obsidian', 'dark_silver']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'small_prop',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 4,
    maxVertices: 60000,
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['glaze', 'fabric', 'forged_metal', 'glass', 'emissive_rune']),
    instanced: true,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads']),
  }),
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
