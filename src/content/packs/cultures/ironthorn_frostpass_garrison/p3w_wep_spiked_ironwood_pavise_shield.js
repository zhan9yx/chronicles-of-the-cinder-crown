/**
 * @file src/content/packs/cultures/ironthorn_frostpass_garrison/p3w_wep_spiked_ironwood_pavise_shield.js
 * Phase 3 Wave P3A34 (Part B Garrison Portable Shield - AtomicSpec v1 item):
 * `c4_it_wep_spiked_ironwood_pavise_shield` (钉刺铁木大盾 / Spiked Ironwood Pavise Shield).
 *
 * High-detail Skill 06 & 13 craft (0.009m voxel scale, <= 0.009m garrison shield standard):
 * - Gently arched tall tower pavise built from weathered dark ironwood planks with an upper
 *   iron-rimmed observation / crossbow sighting notch (`g.clear`).
 * - Heavy black-iron riveted perimeter banding, corner defensive spikes, and a protruding
 *   diamond-ridged central ironthorn spike boss (`forged_metal`).
 * - Twin forged-iron ground-anchoring spikes resting cleanly at y = 0 (groundOffsetY = 0).
 * - Detailed concave rear face with oak/iron battens, padded forearm cushion, dual 3D buckled
 *   leather arm straps, and a forged-iron fist grip handle.
 * - Zero heavy pedestal or stand; bufMinY = 0.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c4_it_wep_spiked_ironwood_pavise_shield';
export const ITEM_ID = id;
export const entryId = id;

const VOXEL_SIZE = 0.009; // <= 0.009m garrison tower pavise detail scale
const DIM_X = 66;
const DIM_Y = 148;
const DIM_Z = 30;
const CX = 33;
const CZ = 14;

const TOP_Y = 139;
const SHIELD_BOT_Y = 10;

// Positive bounding box matching built LOD0 geometry (w, h, d in meters)
const SIZE_M = Object.freeze([0.513, 1.26, 0.18]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'shield',
      'pavise',
      'ironthorn',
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
  ironwoodDeep: 0x2b211c,
  ironwoodMid: 0x45352d,
  ironwoodGrain: 0x5c483d,
  ironwoodFrost: 0x7a7673,
  heraldicCrimson: 0x7a1c1e,
  heraldicDark: 0x521215,
  ironBlack: 0x202329,
  ironMid: 0x424854,
  steelBright: 0x8590a1,
  steelEdge: 0xc2ccd9,
  rivetSilver: 0xdce5f0,
  brassBuckle: 0xc79a3e,
  leatherDeep: 0x3b2214,
  leatherMid: 0x633a22,
  leatherTan: 0x8c5735,
  padFelt: 0x3a3638,
});

function setSafe(g, x, y, z, col, mat = 'timber') {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
  g.set(ix, iy, iz, col, mat);
}

function boxSafe(g, x0, y0, z0, x1, y1, z1, col, mat = 'timber') {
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

/**
 * Pavise half-width at height y: broad upper tower shoulders (halfW = 28) tapering cleanly
 * toward the reinforced base (halfW = 22), with slight chamfered top corners.
 */
function paviseHalfWidth(y) {
  const t = (y - SHIELD_BOT_Y) / (TOP_Y - SHIELD_BOT_Y);
  let hw = 22 + t * 6.5;
  if (y > TOP_Y - 6) hw -= (y - (TOP_Y - 6)) * 0.7;
  if (y < SHIELD_BOT_Y + 4) hw -= (SHIELD_BOT_Y + 4 - y) * 0.5;
  return Math.round(hw);
}

/**
 * Front arch Z coordinate for lateral offset dx: gentle protective cylindrical curve toward +Z
 * with a raised central pavise vertical ridge.
 */
function archFrontZ(dx) {
  const norm = dx / 28;
  const curve = (1 - norm * norm) * 5.2;
  const centerRidge = Math.max(0, 1 - Math.abs(dx) / 6.5) * 1.4;
  return Math.round(CZ + 2 + curve + centerRidge);
}

function buildArchedPaviseBodyAndRim(g) {
  // 1. Twin forged-iron ground-planting spikes resting cleanly at y = 0 (bufMinY === 0, >= 2x2 LOD1 safe)
  for (const dir of [-1, 1]) {
    const sx = CX + dir * 14;
    const sz = archFrontZ(dir * 14) - 2;
    for (let y = 0; y <= SHIELD_BOT_Y + 2; y++) {
      const t = y / (SHIELD_BOT_Y + 2);
      const half = y <= 2 ? 1 : (y <= 7 ? 1 : 2);
      for (let dz = -half; dz <= half; dz++) {
        for (let dx = -half; dx <= half; dx++) {
          if (half === 2 && Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
          const col = y <= 2 ? PAL.steelEdge : (dz > 0 ? PAL.ironMid : PAL.ironBlack);
          setSafe(g, sx + dx, y, sz + dz, col, 'forged_metal');
        }
      }
    }
  }

  // 2. Arched ironwood plank pavise body + black-iron riveted perimeter banding (y = 10..TOP_Y)
  for (let y = SHIELD_BOT_Y; y <= TOP_Y; y++) {
    const hw = paviseHalfWidth(y);
    for (let dx = -hw; dx <= hw; dx++) {
      // Upper observation & crossbow sighting notch cutout (y >= 129, |dx| <= 5)
      if (y >= TOP_Y - 10 && Math.abs(dx) <= 5) {
        continue;
      }

      const fz = archFrontZ(dx);
      const thick = 4; // sturdy 4-voxel thick layered ironwood shield wall
      const isOuterEdge = Math.abs(dx) >= hw - 2 || y <= SHIELD_BOT_Y + 2 || y >= TOP_Y - 2;
      const isNotchRim = (y >= TOP_Y - 12 && Math.abs(dx) <= 7 && (y <= TOP_Y - 10 || Math.abs(dx) >= 5));
      const isIronRim = isOuterEdge || isNotchRim;
      const isCrossStrap = (y >= 34 && y <= 37) || (y >= 112 && y <= 115) || Math.abs(dx) <= 1;

      for (let t = 0; t < thick; t++) {
        const z = fz - t;
        const isFrontFace = t === 0;

        if (isIronRim) {
          const isRivet = isFrontFace && (
            (Math.abs(dx) === hw - 1 && (y % 9 === 0)) ||
            ((y === SHIELD_BOT_Y + 1 || y === TOP_Y - 1) && (Math.abs(dx) % 8 === 0))
          );
          const col = isRivet
            ? PAL.rivetSilver
            : (isFrontFace ? (Math.abs(dx) === hw || y === TOP_Y ? PAL.steelBright : PAL.ironMid) : PAL.ironBlack);
          setSafe(g, CX + dx, y, z, col, 'forged_metal');
        } else if (isFrontFace && isCrossStrap) {
          const isRivet = (Math.abs(dx) % 7 === 0 && (y === 35 || y === 113)) || (dx === 0 && y % 11 === 0);
          const col = isRivet ? PAL.rivetSilver : (dx === 0 ? PAL.steelBright : PAL.ironBlack);
          setSafe(g, CX + dx, y, z, col, 'forged_metal');
        } else {
          // Vertical weathered ironwood planks with frostpass heraldic crimson chevron stripe
          const isPlankSeam = Math.abs(dx) % 8 === 0;
          const chevronY = 74 + Math.abs(dx) * 1.15;
          const isHeraldic = isFrontFace && Math.abs(y - chevronY) <= 4.5 && Math.abs(dx) >= 5 && Math.abs(dx) <= hw - 4;
          if (isHeraldic) {
            const col = Math.abs(y - chevronY) > 3.2 ? PAL.heraldicDark : PAL.heraldicCrimson;
            setSafe(g, CX + dx, y, z, col, 'timber');
          } else if (isPlankSeam) {
            setSafe(g, CX + dx, y, z, PAL.ironwoodDeep, 'timber');
          } else {
            const grain = (y * 3 + Math.abs(dx) * 7 + t) % 7;
            let col = PAL.ironwoodMid;
            if (isFrontFace && y > 116 && grain === 0) col = PAL.ironwoodFrost;
            else if (grain === 1 || grain === 2) col = PAL.ironwoodGrain;
            else if (grain >= 5) col = PAL.ironwoodDeep;
            setSafe(g, CX + dx, y, z, col, 'timber');
          }
        }
      }
    }
  }
}

function buildSpikedIronthornBossAndCornerSpikes(g) {
  // 1. Central protruding diamond-ridged spiked ironthorn shield boss (CX, 74, +Z)
  const bossY = 74;
  const baseZ = archFrontZ(0);

  for (let dy = -11; dy <= 11; dy++) {
    for (let dx = -9; dx <= 9; dx++) {
      const dist = Math.hypot(dx * 1.1, dy * 0.9);
      if (dist > 9.5) continue;
      const domeZ = Math.round((1 - dist / 9.5) * 4.5);
      for (let dz = 1; dz <= domeZ; dz++) {
        const isRidge = Math.abs(dx) <= 1 || Math.abs(dy) <= 1;
        const isRingRivet = dist >= 7.6 && dist <= 8.8 && (Math.abs(Math.sin(Math.atan2(dy, dx) * 4)) < 0.25);
        let col = PAL.ironBlack;
        if (isRingRivet) col = PAL.rivetSilver;
        else if (isRidge && dz === domeZ) col = PAL.steelEdge;
        else if (dz === domeZ) col = PAL.ironMid;
        setSafe(g, CX + dx, bossY + dy, baseZ + dz, col, 'forged_metal');
      }
    }
  }

  // Central protruding 4-sided ironthorn boss spike projecting boldly forward (+Z)
  for (let s = 4; s <= 9; s++) {
    const half = s <= 6 ? 2 : 1;
    for (let dy = -half; dy <= half; dy++) {
      for (let dx = -half; dx <= half; dx++) {
        if (half === 2 && Math.abs(dx) === 2 && Math.abs(dy) === 2) continue;
        const col = s >= 8 ? PAL.steelEdge : (Math.abs(dx) === 0 || Math.abs(dy) === 0 ? PAL.steelBright : PAL.ironMid);
        setSafe(g, CX + dx, bossY + dy, baseZ + s, col, 'forged_metal');
      }
    }
  }

  // 2. Four perimeter defensive iron spikes bolted at upper & lower shield corners
  const cornerSpikes = [
    [-19, 122],
    [19, 122],
    [-17, 24],
    [17, 24],
  ];
  for (const [cdx, cy] of cornerSpikes) {
    const cz = archFrontZ(cdx);
    boxSafe(g, CX + cdx - 2, cy - 2, cz, CX + cdx + 2, cy + 2, cz + 1, PAL.ironBlack, 'forged_metal');
    boxSafe(g, CX + cdx - 1, cy - 1, cz + 2, CX + cdx + 1, cy + 1, cz + 3, PAL.ironMid, 'forged_metal');
    boxSafe(g, CX + cdx - 1, cy - 1, cz + 4, CX + cdx, cy, cz + 5, PAL.steelEdge, 'forged_metal');
  }
}

function buildRearStrapsCushionAndGrip(g) {
  // 1. Three horizontal forged-iron reinforcing battens across the concave rear (-Z)
  const battenYs = [32, 74, 114];
  for (const by of battenYs) {
    const hw = paviseHalfWidth(by) - 3;
    for (let dx = -hw; dx <= hw; dx++) {
      const bz = archFrontZ(dx) - 4;
      const isBolt = Math.abs(dx) % 9 === 0;
      setSafe(g, CX + dx, by, bz, isBolt ? PAL.rivetSilver : PAL.ironBlack, 'forged_metal');
      setSafe(g, CX + dx, by + 1, bz, PAL.ironMid, 'forged_metal');
    }
  }

  // 2. Padded dark-felt forearm cushion pad bolted to rear center (y = 58..90, x = CX-7..CX+5)
  for (let y = 58; y <= 90; y++) {
    for (let dx = -7; dx <= 5; dx++) {
      const bz = archFrontZ(dx) - 4;
      const isStitch = y === 58 || y === 90 || dx === -7 || dx === 5;
      setSafe(g, CX + dx, y, bz - 1, isStitch ? PAL.leatherDeep : PAL.padFelt, isStitch ? 'fur' : 'fabric');
      if (!isStitch) {
        setSafe(g, CX + dx, y, bz - 2, PAL.padFelt, 'fabric');
      }
    }
  }

  // 3. Dual 3D buckled leather arm straps (enarmes) arching cleanly out toward -Z (y = 63..67 & 81..85)
  const strapYs = [64, 82];
  for (const sy of strapYs) {
    for (let dx = -9; dx <= 3; dx++) {
      const u = (dx + 9) / 12; // 0..1
      const bz = archFrontZ(dx) - 5;
      // Arches 5 voxels backward toward -Z so a soldier's forearm clearly fits through!
      const loopOut = Math.round(Math.sin(u * Math.PI) * 5.2);
      const sz = bz - loopOut;
      const isBuckle = dx === -3 || dx === -2;
      for (let dy = 0; dy <= 3; dy++) {
        if (isBuckle) {
          const col = (dy === 0 || dy === 3) ? PAL.brassBuckle : PAL.ironMid;
          setSafe(g, CX + dx, sy + dy, sz, col, 'forged_metal');
          setSafe(g, CX + dx, sy + dy, sz - 1, col, 'forged_metal');
        } else {
          const col = (dy === 0 || dy === 3) ? PAL.leatherDeep : (dy === 1 ? PAL.leatherTan : PAL.leatherMid);
          setSafe(g, CX + dx, sy + dy, sz, col, 'fur');
          setSafe(g, CX + dx, sy + dy, sz - 1, PAL.leatherDeep, 'fur');
        }
      }
    }
  }

  // 4. Vertical Forged-Iron & Leather-Wrapped Fist Grip Handle on right rear (+X = CX+9..CX+11, y = 65..85)
  const gx = CX + 10;
  const gBaseZ = archFrontZ(10) - 4;
  // Upper & lower forged-iron handle mounting brackets projecting backward to gBaseZ - 6
  boxSafe(g, gx - 1, 65, gBaseZ - 6, gx + 1, 67, gBaseZ, PAL.ironMid, 'forged_metal');
  boxSafe(g, gx - 1, 83, gBaseZ - 6, gx + 1, 85, gBaseZ, PAL.ironMid, 'forged_metal');
  // Vertical iron & leather-wrapped fist grip bar (y = 67..83, z = gBaseZ - 7 .. gBaseZ - 5)
  for (let y = 67; y <= 83; y++) {
    const isWrap = y >= 69 && y <= 81;
    const col = isWrap ? ((y % 3 === 0) ? PAL.leatherDeep : PAL.leatherMid) : PAL.steelBright;
    const mat = isWrap ? 'fur' : 'forged_metal';
    boxSafe(g, gx - 1, y, gBaseZ - 7, gx + 1, y, gBaseZ - 5, col, mat);
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  });

  buildArchedPaviseBodyAndRim(g);
  buildSpikedIronthornBossAndCornerSpikes(g);
  buildRearStrapsCushionAndGrip(g);

  return finish(assetId, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export const spec = Object.freeze({
  id,
  name: '钉刺铁木大盾',
  nameZh: '钉刺铁木大盾',
  nameEn: 'Spiked Ironwood Pavise Shield',
  category: 'weapon',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
