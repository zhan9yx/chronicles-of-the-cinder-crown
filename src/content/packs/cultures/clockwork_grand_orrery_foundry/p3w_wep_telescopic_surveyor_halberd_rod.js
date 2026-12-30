/**
 * @file src/content/packs/cultures/clockwork_grand_orrery_foundry/p3w_wep_telescopic_surveyor_halberd_rod.js
 * Phase 3 Wave P3A32 (Part B Clockwork Surveyor Polearm - AtomicSpec v1 item):
 * `c4_cw_wep_telescopic_surveyor_halberd_rod` (伸缩测绘战戟杆 / Telescopic Surveyor Halberd Rod).
 *
 * High-detail Skill 06 & 13 craft (0.008m voxel scale, <= 0.008m clockwork polearm standard):
 * - Multi-stage telescopic graduated brass & blued-steel surveyor shaft with vernier scale
 *   markings, stitched leather mid-grip, and knurled ratchet locking collars (`forged_metal`, `glaze`, `fur`).
 * - Deployable crescent protractor halberd axe-blade with hollow sighting window (`g.clear`)
 *   and graduated brass degree arc, paired with a rear alidade sight-hook fluke and top spike.
 * - Meridian compass theodolite hub with exposed brass ratchet latch and faceted amber optical
 *   crystal lenses (`translucent_crystal`).
 * - Zero heavy pedestal or stand; surveyor shoe rests cleanly at y = 0 (groundOffsetY = 0, bufMinY = 0).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c4_cw_wep_telescopic_surveyor_halberd_rod';
export const ITEM_ID = id;
export const entryId = id;

const VOXEL_SIZE = 0.008; // <= 0.008m clockwork surveyor halberd precision scale
const DIM_X = 64;
const DIM_Y = 236;
const DIM_Z = 24;
const CX = 32;
const CZ = 12;

const TIP_Y = 227;

// Positive bounding box matching built LOD0 geometry (w, h, d in meters)
const SIZE_M = Object.freeze([0.392, 1.824, 0.072]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'halberd',
      'surveyor_rod',
      'clockwork',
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
  bluedDark: 0x222e40,
  bluedMid: 0x3b506e,
  bluedBright: 0x6785ad,
  steelBright: 0xbcc8d6,
  steelEdge: 0xebf3fc,
  brassDeep: 0x7d591c,
  brassMid: 0xba8b30,
  brassBright: 0xe3ba56,
  goldHighlight: 0xf7dc86,
  enamelCream: 0xeae4d3,
  leatherDeep: 0x3b2114,
  leatherMid: 0x633922,
  leatherTan: 0x8c5534,
  amberDeep: 0xc2630c,
  amberMid: 0xeb921e,
  amberBright: 0xffc94d,
});

function setSafe(g, x, y, z, col, mat = 'forged_metal') {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
  g.set(ix, iy, iz, col, mat);
}

function boxSafe(g, x0, y0, z0, x1, y1, z1, col, mat = 'forged_metal') {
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

function buildTelescopicGraduatedShaft(g) {
  // 1. Blued-steel surveyor's plumb-shoe resting cleanly at y = 0 (bufMinY === 0, >= 2x2 LOD1 safe)
  for (let y = 0; y <= 6; y++) {
    const r = y <= 1 ? 1.8 : 2.1 + (y - 1) * 0.2;
    for (let dz = -3; dz <= 3; dz++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dz * dz > r * r) continue;
        const col = y === 6 ? PAL.brassBright : (y <= 1 ? PAL.steelBright : PAL.bluedMid);
        setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
      }
    }
  }

  // 2. Stage 1: Lower outer graduated brass surveyor tube (y = 7..62, r = 2.85)
  for (let y = 7; y <= 62; y++) {
    const isLockCollar = y >= 60;
    const isScaleTick = (y % 6 === 0) && !isLockCollar;
    const r = isLockCollar ? 3.25 : 2.8;
    const rad = Math.ceil(r);
    for (let dz = -rad; dz <= rad; dz++) {
      for (let dx = -rad; dx <= rad; dx++) {
        if (dx * dx + dz * dz > r * r) continue;
        if (isLockCollar) {
          const knurl = (dx + dz + y) % 2 === 0;
          setSafe(g, CX + dx, y, CZ + dz, knurl ? PAL.goldHighlight : PAL.brassDeep, 'forged_metal');
        } else if (isScaleTick && dz >= 2) {
          setSafe(g, CX + dx, y, CZ + dz, PAL.enamelCream, 'glaze');
        } else if (isScaleTick && dz <= -2) {
          setSafe(g, CX + dx, y, CZ + dz, PAL.bluedDark, 'forged_metal');
        } else {
          const col = dx < 0 ? PAL.brassBright : (dz > 0 ? PAL.brassMid : PAL.brassDeep);
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        }
      }
    }
  }

  // 3. Stitched chestnut-leather ergonomic grip section (y = 63..102, r = 2.75)
  for (let y = 63; y <= 102; y++) {
    const isCollar = y === 101 || y === 102;
    const r = isCollar ? 3.1 : 2.7;
    const rad = Math.ceil(r);
    for (let dz = -rad; dz <= rad; dz++) {
      for (let dx = -rad; dx <= rad; dx++) {
        if (dx * dx + dz * dz > r * r) continue;
        if (isCollar) {
          const col = y === 102 ? PAL.goldHighlight : PAL.brassMid;
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        } else {
          const wrapA = ((y + dx + dz) % 5 + 5) % 5;
          const wrapB = ((y - dx + dz) % 5 + 5) % 5;
          let col = PAL.leatherMid;
          if (wrapA === 0 || wrapB === 0) col = PAL.leatherDeep;
          else if (wrapA === 2) col = PAL.leatherTan;
          setSafe(g, CX + dx, y, CZ + dz, col, 'fur');
        }
      }
    }
  }

  // 4. Stage 2: Mid telescoping blued-steel graduated tube (y = 103..143, r = 2.35)
  for (let y = 103; y <= 143; y++) {
    const isLockCollar = y >= 140;
    const isScaleBand = (y % 5 === 0) && !isLockCollar;
    const r = isLockCollar ? 2.85 : 2.35;
    const rad = Math.ceil(r);
    for (let dz = -rad; dz <= rad; dz++) {
      for (let dx = -rad; dx <= rad; dx++) {
        if (dx * dx + dz * dz > r * r) continue;
        if (isLockCollar) {
          const col = y === 142 ? PAL.goldHighlight : PAL.brassMid;
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        } else if (isScaleBand && Math.abs(dz) >= 2) {
          setSafe(g, CX + dx, y, CZ + dz, PAL.brassBright, 'forged_metal');
        } else {
          const col = dx < 0 ? PAL.bluedBright : (dz > 0 ? PAL.bluedMid : PAL.bluedDark);
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        }
      }
    }
  }

  // 5. Stage 3: Upper telescoping brass neck (y = 144..173, r = 2.0) + ratchet lock lever at y = 141..146
  boxSafe(g, CX - 5, 141, CZ - 1, CX - 2, 145, CZ + 1, PAL.brassBright, 'forged_metal');
  boxSafe(g, CX - 6, 143, CZ - 1, CX - 5, 147, CZ + 1, PAL.goldHighlight, 'forged_metal');

  for (let y = 144; y <= 173; y++) {
    const isGrad = (y % 4 === 0);
    const r = y >= 170 ? 2.5 : 2.0;
    const rad = Math.ceil(r);
    for (let dz = -rad; dz <= rad; dz++) {
      for (let dx = -rad; dx <= rad; dx++) {
        if (dx * dx + dz * dz > r * r) continue;
        const col = isGrad && dz >= 1
          ? PAL.bluedDark
          : (dx < 0 ? PAL.goldHighlight : PAL.brassMid);
        setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
      }
    }
  }
}

function buildMeridianCompassHubAndRatchet(g) {
  // 1. Meridian Compass Theodolite Hub with Amber Optical Lens (centered at CX, 182, CZ)
  const hubY = 182;
  for (let dy = -7; dy <= 7; dy++) {
    for (let dx = -7; dx <= 7; dx++) {
      const dist = Math.hypot(dx, dy);
      if (dist > 6.6) continue;
      const ang = Math.atan2(dy, dx);
      const isBezelNotch = dist >= 5.2 && Math.sin(ang * 12) > 0.3;
      const halfZ = dist <= 4.2 ? 4 : (dist <= 5.6 ? 3 : 2);

      for (let dz = -halfZ; dz <= halfZ; dz++) {
        // Faceted amber optical crystal lens inside the theodolite ring (`translucent_crystal`)
        if (dist <= 3.7 && Math.abs(dz) >= 2) {
          const isCrosshair = (dx === 0 || dy === 0) && Math.abs(dz) === 2;
          if (isCrosshair) {
            setSafe(g, CX + dx, hubY + dy, CZ + dz, PAL.brassDeep, 'forged_metal');
          } else {
            const col = dist <= 1.6 ? PAL.amberBright : (dist <= 2.8 ? PAL.amberMid : PAL.amberDeep);
            setSafe(g, CX + dx, hubY + dy, CZ + dz, col, 'translucent_crystal');
          }
        } else {
          const col = isBezelNotch || dist >= 5.6
            ? PAL.goldHighlight
            : (Math.abs(dz) === halfZ ? PAL.brassBright : PAL.brassDeep);
          setSafe(g, CX + dx, hubY + dy, CZ + dz, col, 'forged_metal');
        }
      }
    }
  }

  // 2. Exposed Brass Ratchet Lock Gear & Pawl Catch at lower throat (CX-6, 173, CZ)
  const gx = CX - 5;
  const gy = 173;
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      const dist = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const tooth = Math.sin(ang * 8) > 0.25 ? 0.65 : 0;
      if (dist > 2.7 + tooth) continue;
      const col = dist <= 1.1 ? PAL.steelBright : (dist > 2.4 ? PAL.goldHighlight : PAL.brassMid);
      setSafe(g, gx + dx, gy + dy, CZ - 1, col, 'forged_metal');
      setSafe(g, gx + dx, gy + dy, CZ, col, 'forged_metal');
      setSafe(g, gx + dx, gy + dy, CZ + 1, col, 'forged_metal');
    }
  }
}

function buildCrescentProtractorBladeFlukeAndSpike(g) {
  const hubY = 182;

  // 1. Deployable Crescent Protractor Halberd Axe-Blade on +X side (x = CX+5..CX+26, y = 162..204)
  // Upper & lower brass mounting arms connecting the theodolite hub to the crescent axe-blade
  boxSafe(g, CX + 4, hubY + 3, CZ - 1, CX + 14, hubY + 5, CZ + 1, PAL.brassBright, 'forged_metal');
  boxSafe(g, CX + 4, hubY - 5, CZ - 1, CX + 14, hubY - 3, CZ + 1, PAL.brassBright, 'forged_metal');

  // Sweeping crescent axe-blade with hollow protractor sighting window & graduated brass arc
  for (let dy = -20; dy <= 22; dy++) {
    for (let dx = 6; dx <= 26; dx++) {
      // Crescent defined between outer circle centered at (CX+5, hubY+1, r=21) and inner cutout at (CX+1, hubY+1, r=14.5)
      const dOuter = Math.hypot(dx - 5, dy - 1);
      const dInner = Math.hypot(dx - 1, dy - 1);
      if (dOuter > 21.0 || dInner < 13.5) continue;
      // Keep crescent horns crisp & sweeping
      if (dx < 11 && Math.abs(dy) > 17) continue;

      const distToOuterEdge = 21.0 - dOuter;
      const distToInnerArc = dInner - 13.5;
      const isProtractorArc = distToInnerArc <= 2.3;
      const isCuttingEdge = distToOuterEdge <= 1.8;
      const halfZ = isCuttingEdge ? 0 : (distToOuterEdge <= 3.4 ? 1 : 2);

      for (let dz = -halfZ; dz <= halfZ; dz++) {
        if (isProtractorArc) {
          // Graduated brass protractor degree arc with fine cream/dark ticks
          const ang = Math.atan2(dy - 1, dx - 1);
          const isTick = Math.abs(Math.sin(ang * 18)) < 0.16 && Math.abs(dz) === halfZ;
          if (isTick) {
            setSafe(g, CX + dx, hubY + dy, CZ + dz, PAL.enamelCream, 'glaze');
          } else {
            const col = distToInnerArc < 1.0 ? PAL.goldHighlight : PAL.brassMid;
            setSafe(g, CX + dx, hubY + dy, CZ + dz, col, 'forged_metal');
          }
        } else if (isCuttingEdge) {
          setSafe(g, CX + dx, hubY + dy, CZ + dz, PAL.steelEdge, 'forged_metal');
        } else if (distToOuterEdge <= 3.6) {
          setSafe(g, CX + dx, hubY + dy, CZ + dz, PAL.steelBright, 'forged_metal');
        } else {
          const col = Math.abs(dz) === halfZ ? PAL.bluedBright : PAL.bluedMid;
          setSafe(g, CX + dx, hubY + dy, CZ + dz, col, 'forged_metal');
        }
      }
      // Guarantee >= 2-voxel thickness on thin outer cutting edge for LOD1 stability
      if (halfZ === 0) {
        setSafe(g, CX + dx, hubY + dy, CZ - 1, PAL.steelEdge, 'forged_metal');
      }
    }
  }

  // 2. Rear Folding Alidade Sight-Hook Fluke on -X side (x = CX-22..CX-6, y = 175..191)
  for (let s = 6; s <= 22; s++) {
    const t = (s - 6) / 16; // 0 -> 1
    const fx = CX - s;
    const fy = Math.round(hubY + 2 - Math.pow(t, 1.55) * 8.5);
    const thickY = Math.max(2, Math.round(4.2 - t * 2.2));
    const col = t > 0.72
      ? PAL.steelEdge
      : (s % 4 === 0 ? PAL.brassBright : PAL.bluedMid);
    boxSafe(g, fx, fy, CZ - 1, fx, fy + thickY - 1, CZ + 1, col, 'forged_metal');
  }
  // Miniature vertical brass alidade sighting vane with amber peep-lens atop rear fluke (x = CX-13, y = 185..192)
  boxSafe(g, CX - 14, 185, CZ - 1, CX - 12, 191, CZ + 1, PAL.brassBright, 'forged_metal');
  boxSafe(g, CX - 14, 187, CZ - 1, CX - 12, 189, CZ + 1, PAL.amberBright, 'translucent_crystal');

  // 3. Tall Diamond-Section Graduated Blued-Steel & Brass Surveying Top Spear-Spike (y = 188..TIP_Y)
  for (let y = 188; y <= TIP_Y; y++) {
    const t = (y - 188) / (TIP_Y - 188);
    if (y >= TIP_Y - 6) {
      // Piercing top spike apex: strictly >= 2x2 solid core for LOD1 continuity
      const col = y >= TIP_Y - 2 ? PAL.steelEdge : PAL.steelBright;
      boxSafe(g, CX - 1, y, CZ - 1, CX, y, CZ, col, 'forged_metal');
      continue;
    }
    const halfX = t < 0.25 ? 3 : (t < 0.65 ? 2 : 1);
    const halfZ = t < 0.35 ? 2 : 1;
    const isCalRing = y === 190 || y === 198 || y === 206;
    for (let dz = -halfZ; dz <= halfZ; dz++) {
      for (let dx = -halfX; dx <= halfX; dx++) {
        if (Math.abs(dx) === halfX && Math.abs(dz) === halfZ && halfX > 1) continue;
        let col;
        if (isCalRing) col = PAL.goldHighlight;
        else if (Math.abs(dx) === halfX) col = PAL.steelEdge;
        else if (dx === 0) col = PAL.bluedBright;
        else col = PAL.bluedMid;
        setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
      }
    }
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

  buildTelescopicGraduatedShaft(g);
  buildMeridianCompassHubAndRatchet(g);
  buildCrescentProtractorBladeFlukeAndSpike(g);

  return finish(assetId, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export const spec = Object.freeze({
  id,
  name: '伸缩测绘战戟杆',
  nameZh: '伸缩测绘战戟杆',
  nameEn: 'Telescopic Surveyor Halberd Rod',
  category: 'weapon',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
