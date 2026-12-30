/**
 * @file src/content/packs/cultures/neutral_clockwork_relic_expedition/p3w_wep_ratchet_repeating_heavy_crossbow.js
 * Phase 3 Wave P3A27 (Part B Clockwork Portable Weapon - AtomicSpec v1 item):
 * `c3_cw_wep_ratchet_repeating_heavy_crossbow` (棘轮连发重弩 / Ratchet Repeating Heavy Crossbow).
 *
 * High-detail Skill 06 & 13 craft (0.008m voxel scale, <= 0.008m clockwork weapon standard):
 * - Compound dual-layer forged-steel bow prods with eccentric brass pulley cams and taut
 *   2x2 braided steel bowstring & cables (`forged_metal`, LOD1 continuous).
 * - Exposed clockwork brass ratchet gear wheel, pawl catch, and articulated walnut-knobbed crank.
 * - Top-mounted 6-bolt repeating magazine hopper with open side slots showing 6 stacked bolts.
 * - Carved walnut stock, hollow trigger guard, blued-steel bolt guide rail, forged foot stirrup,
 *   and rear optical brass telescopic sight with luminous cyan crystal lenses (`emissive_rune`).
 * - Zero heavy pedestal or stand; stock heel & stirrup rest cleanly at y = 0 (groundOffsetY = 0).
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c3_cw_wep_ratchet_repeating_heavy_crossbow';
export const ITEM_ID = id;
export const entryId = id;

const VOXEL_SIZE = 0.008; // <= 0.008m clockwork weapon precision scale
const DIM_X = 88;
const DIM_Y = 44;
const DIM_Z = 104;
const CX = 44;
const CZ = 52;

// Positive bounding box matching built LOD0 geometry (w, h, d in meters)
const SIZE_M = Object.freeze([0.664, 0.272, 0.72]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'crossbow',
      'clockwork',
      'ranged',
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
  walnutDeep: 0x3b2114,
  walnutMid: 0x5e3621,
  walnutWarm: 0x824d2e,
  bluedSteelDark: 0x243042,
  bluedSteelMid: 0x3d5270,
  bluedSteelBright: 0x6c88ad,
  steelDark: 0x3b404a,
  steelMid: 0x737d8c,
  steelBright: 0xbcc7d6,
  brassDeep: 0x7d581b,
  brassMid: 0xba8b30,
  brassBright: 0xe3ba56,
  goldHighlight: 0xf5da84,
  boltShaft: 0xb88b54,
  fletchCrimson: 0xb52424,
  fletchIvory: 0xede6d5,
  lensCyanDeep: 0x1680b8,
  lensCyanBright: 0x6be8ff,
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

function drawLine2x2(g, x0, y0, z0, x1, y1, z1, col, mat = 'forged_metal') {
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 2));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const fx = Math.round(x0 + (x1 - x0) * t);
    const fy = Math.round(y0 + (y1 - y0) * t);
    const fz = Math.round(z0 + (z1 - z0) * t);
    boxSafe(g, fx, fy, fz, fx + 1, fy + 1, fz, col, mat);
  }
}

function buildWalnutStockRailAndStirrup(g) {
  // 1. Sculpted walnut buttstock & cheek-rest comb (z = 6..30, resting cleanly at y = 0)
  for (let z = 6; z <= 30; z++) {
    const t = (z - 6) / 24;
    // Lower edge sits flat at y = 0 near heel (z = 6..18), rises smoothly into grip neck
    const yBot = z <= 18 ? 0 : Math.round(((z - 18) / 12) * 8);
    const yTop = Math.round(16 - t * 2);
    const halfX = z <= 10 ? 3 : (z <= 22 ? 3 : 2);
    for (let y = yBot; y <= yTop; y++) {
      for (let dx = -halfX; dx <= halfX; dx++) {
        if (Math.abs(dx) === halfX && (y === yBot || y === yTop)) continue;
        if (z <= 7) {
          // Brass buttplate cap at rear of stock
          const col = y === yTop || y === yBot ? PAL.brassBright : PAL.brassMid;
          setSafe(g, CX + dx, y, z, col, 'forged_metal');
        } else {
          const grain = (z * 3 + y * 5 + dx * 7) % 6;
          const col = grain === 0 ? PAL.walnutWarm : (grain >= 4 ? PAL.walnutDeep : PAL.walnutMid);
          setSafe(g, CX + dx, y, z, col, 'timber');
        }
      }
    }
  }

  // 2. Pistol-grip & hollow brass trigger guard (z = 26..40, y = 2..10)
  boxSafe(g, CX - 2, 2, 26, CX + 2, 10, 30, PAL.walnutDeep, 'timber');
  // Hollow brass trigger guard loop
  boxSafe(g, CX - 1, 2, 30, CX + 1, 3, 39, PAL.brassMid, 'forged_metal');
  boxSafe(g, CX - 1, 3, 38, CX + 1, 8, 39, PAL.brassMid, 'forged_metal');
  // Curved brass trigger lever inside the guard
  boxSafe(g, CX, 5, 33, CX, 8, 34, PAL.brassBright, 'forged_metal');
  setSafe(g, CX, 4, 34, PAL.goldHighlight, 'forged_metal');

  // 3. Heavy forearm walnut stock & receiver chassis (z = 30..84, y = 7..14)
  for (let z = 30; z <= 84; z++) {
    const halfX = z >= 74 ? 4 : 3;
    const yBot = z >= 62 && z <= 78 ? 6 : 7;
    for (let y = yBot; y <= 14; y++) {
      for (let dx = -halfX; dx <= halfX; dx++) {
        if (Math.abs(dx) === halfX && y === yBot) continue;
        const isBrassStrap = (z === 42 || z === 58 || z === 74) && Math.abs(dx) === halfX;
        if (isBrassStrap) {
          setSafe(g, CX + dx, y, z, PAL.brassBright, 'forged_metal');
        } else {
          const checker = (z >= 56 && z <= 72 && Math.abs(dx) === halfX) ? ((z + y) % 2 === 0) : false;
          const col = checker ? PAL.walnutDeep : ((z + y) % 4 === 0 ? PAL.walnutWarm : PAL.walnutMid);
          setSafe(g, CX + dx, y, z, col, 'timber');
        }
      }
    }
  }

  // 4. Blued-steel bolt guide rail along top of forearm (z = 32..86, y = 14..17)
  for (let z = 32; z <= 86; z++) {
    for (let dx = -3; dx <= 3; dx++) {
      const isGroove = dx === 0 && z >= 40;
      setSafe(g, CX + dx, 14, z, PAL.bluedSteelDark, 'forged_metal');
      setSafe(g, CX + dx, 15, z, Math.abs(dx) === 3 ? PAL.bluedSteelBright : PAL.bluedSteelMid, 'forged_metal');
      if (!isGroove && Math.abs(dx) <= 2) {
        setSafe(g, CX + dx, 16, z, Math.abs(dx) === 2 ? PAL.bluedSteelBright : PAL.bluedSteelMid, 'forged_metal');
      } else if (isGroove) {
        g.clear(CX, 16, z);
      }
    }
  }

  // Loaded steel-tipped bolt resting inside the forward blued-steel guide groove (z = 66..92)
  for (let z = 66; z <= 88; z++) {
    setSafe(g, CX, 16, z, PAL.boltShaft, 'timber');
    setSafe(g, CX, 17, z, PAL.boltShaft, 'timber');
  }
  // Broadhead steel bolt tip projecting cleanly past the nose (z = 88..94)
  boxSafe(g, CX - 1, 16, 88, CX + 1, 17, 91, PAL.steelBright, 'forged_metal');
  boxSafe(g, CX, 16, 91, CX, 17, 94, PAL.steelBright, 'forged_metal');

  // 5. Forged-steel front foot-stirrup resting cleanly on y = 0 (z = 83..96, y = 0..12)
  // Side arms angling down from nose block to the flat ground stirrup bar
  drawLine2x2(g, CX - 4, 11, 84, CX - 6, 0, 94, PAL.steelDark, 'forged_metal');
  drawLine2x2(g, CX + 3, 11, 84, CX + 5, 0, 94, PAL.steelDark, 'forged_metal');
  // Flat horizontal foot-stirrup bar resting cleanly at y = 0..1 (bufMinY === 0)
  boxSafe(g, CX - 6, 0, 93, CX + 6, 1, 95, PAL.steelMid, 'forged_metal');
  boxSafe(g, CX - 4, 1, 94, CX + 4, 1, 95, PAL.steelBright, 'forged_metal');
}

function buildCompoundDualProdsAndPulleys(g) {
  // Heavy brass-and-steel bow riser block clamping the dual compound prods (z = 77..85, y = 8..18)
  boxSafe(g, CX - 6, 8, 77, CX + 6, 18, 84, PAL.brassDeep, 'forged_metal');
  boxSafe(g, CX - 5, 9, 78, CX + 5, 17, 85, PAL.brassMid, 'forged_metal');
  boxSafe(g, CX - 3, 14, 77, CX + 3, 17, 85, PAL.bluedSteelMid, 'forged_metal');
  // Clear bolt pass-through slot in top center of riser
  for (let z = 77; z <= 85; z++) {
    g.clear(CX, 16, z);
    g.clear(CX, 17, z);
  }

  // Dual-layer compound forged-steel bow limbs sweeping symmetrically left (-X) and right (+X)
  const limbYs = [10, 15]; // lower primary prod leaf & upper secondary prod leaf
  const camAnchors = [];

  for (const side of [-1, 1]) {
    let tipX = CX;
    let tipZ = 81;

    for (const ly of limbYs) {
      const steps = 42;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const lx = CX + side * (5 + t * 32);
        // Sweeping recurved compound prod arc curving back toward -Z
        const lz = 82 - Math.pow(t, 1.55) * 19;
        const thickZ = Math.max(2, Math.round(3.2 - t * 1.1));
        const col = t > 0.72
          ? PAL.steelBright
          : (i % 6 === 0 ? PAL.brassBright : (ly === 15 ? PAL.bluedSteelBright : PAL.steelMid));

        boxSafe(g, lx, ly, lz - thickZ + 1, lx + 1, ly + 1, lz, col, 'forged_metal');
        if (i === steps && ly === 15) {
          tipX = Math.round(lx);
          tipZ = Math.round(lz);
        }
      }
    }

    // Vertical brass spacer strut joining upper & lower dual prod leaves at mid-limb
    const midX = CX + side * 21;
    const midZ = 75;
    boxSafe(g, midX - 1, 10, midZ - 1, midX + 1, 16, midZ + 1, PAL.brassBright, 'forged_metal');

    // Eccentric toothed brass pulley cam wheel mounted between dual limb tips (y = 9..17)
    const camX = tipX + side * 1;
    const camZ = tipZ - 1;
    camAnchors.push([camX, 13, camZ]);
    for (let dz = -3; dz <= 3; dz++) {
      for (let dx = -3; dx <= 3; dx++) {
        const dist = Math.hypot(dx, dz);
        if (dist > 3.4) continue;
        const isAxle = dist <= 1.2;
        const isRim = dist >= 2.4;
        const col = isAxle ? PAL.steelBright : (isRim ? PAL.goldHighlight : PAL.brassMid);
        setSafe(g, camX + dx, 11, camZ + dz, col, 'forged_metal');
        setSafe(g, camX + dx, 12, camZ + dz, col, 'forged_metal');
        setSafe(g, camX + dx, 14, camZ + dz, col, 'forged_metal');
        setSafe(g, camX + dx, 15, camZ + dz, col, 'forged_metal');
      }
    }
    // Central steel pulley axle pin spanning upper & lower prod tips
    boxSafe(g, camX, 9, camZ, camX + 1, 17, camZ + 1, PAL.steelBright, 'forged_metal');
  }

  // Taut braided steel bowstring pulled back from both pulley cams to the cocked brass nut (z = 42)
  const [leftCam, rightCam] = camAnchors;
  drawLine2x2(g, leftCam[0], 15, leftCam[2], CX - 1, 15, 42, PAL.steelBright, 'forged_metal');
  drawLine2x2(g, rightCam[0], 15, rightCam[2], CX, 15, 42, PAL.steelBright, 'forged_metal');

  // Secondary compound tension cables crossing smoothly underneath the stock rail (y = 11)
  drawLine2x2(g, leftCam[0], 11, leftCam[2], CX + 12, 11, 74, PAL.steelMid, 'forged_metal');
  drawLine2x2(g, rightCam[0], 11, rightCam[2], CX - 12, 11, 74, PAL.steelMid, 'forged_metal');
}

function buildClockworkRatchetAndMagazine(g) {
  // 1. Exposed Clockwork Brass Ratchet Gear & Winding Crank on right (+X) flank (z = 30..44, y = 8..18)
  const gearX = CX + 4;
  const gearY = 13;
  const gearZ = 37;
  for (let dy = -5; dy <= 5; dy++) {
    for (let dz = -5; dz <= 5; dz++) {
      const dist = Math.hypot(dy, dz);
      const ang = Math.atan2(dy, dz);
      const tooth = Math.sin(ang * 10) > 0.25 ? 0.85 : 0;
      if (dist > 4.2 + tooth) continue;
      const isSpoke = dist < 2.8 && dist > 1.3 && Math.abs(Math.sin(ang * 2)) > 0.45;
      if (isSpoke) continue;
      const col = dist <= 1.4
        ? PAL.steelBright
        : (dist > 3.8 ? PAL.goldHighlight : PAL.brassMid);
      setSafe(g, gearX, gearY + dy, gearZ + dz, col, 'forged_metal');
      setSafe(g, gearX + 1, gearY + dy, gearZ + dz, col, 'forged_metal');
    }
  }
  // Blued-steel ratchet pawl lever engaging top of gear wheel
  boxSafe(g, gearX, gearY + 4, gearZ - 4, gearX + 1, gearY + 6, gearZ, PAL.bluedSteelBright, 'forged_metal');

  // Articulated brass winding crank arm & turned walnut handle knob protruding along +X
  boxSafe(g, gearX + 1, gearY - 1, gearZ - 1, gearX + 4, gearY + 1, gearZ + 1, PAL.brassBright, 'forged_metal');
  boxSafe(g, gearX + 3, gearY, gearZ - 1, gearX + 5, gearY + 7, gearZ + 1, PAL.brassMid, 'forged_metal');
  boxSafe(g, gearX + 5, gearY + 5, gearZ - 1, gearX + 9, gearY + 7, gearZ + 1, PAL.walnutWarm, 'timber');
  boxSafe(g, gearX + 9, gearY + 5, gearZ - 1, gearX + 9, gearY + 7, gearZ + 1, PAL.goldHighlight, 'forged_metal');

  // 2. Top-mounted 6-Bolt Gravity Repeating Magazine Hopper (x = CX-4..CX+4, y = 17..31, z = 44..72)
  for (let y = 17; y <= 31; y++) {
    for (let z = 44; z <= 72; z++) {
      for (let dx = -4; dx <= 4; dx++) {
        const isEndWall = z <= 45 || z >= 71;
        const isSideWall = Math.abs(dx) === 4;
        const isTopRim = y === 31;
        // Open side viewing window showing the 6 stacked bolts inside (`z = 48..68, y = 19..29`)
        const isViewingSlot = isSideWall && z >= 49 && z <= 67 && y >= 19 && y <= 29;
        const isTopFeedSlot = isTopRim && Math.abs(dx) <= 2 && z >= 47 && z <= 69;

        if (isViewingSlot || isTopFeedSlot) {
          continue;
        }

        if (isEndWall || isSideWall || isTopRim) {
          const isBrassFrame = y === 17 || y === 30 || y === 31 || z === 44 || z === 72 || z === 58;
          if (isBrassFrame) {
            const col = (y === 31 || z === 58) ? PAL.brassBright : PAL.brassMid;
            setSafe(g, CX + dx, y, z, col, 'forged_metal');
          } else {
            const col = (z + y) % 3 === 0 ? PAL.walnutDeep : PAL.walnutMid;
            setSafe(g, CX + dx, y, z, col, 'timber');
          }
        }
      }
    }
  }

  // 6 distinct stacked crossbow bolts visible inside the repeating magazine hopper (y = 19, 21, 23, 25, 27, 29)
  for (let b = 0; b < 6; b++) {
    const by = 19 + b * 2;
    const fletchCol = b % 2 === 0 ? PAL.fletchCrimson : PAL.fletchIvory;
    // Wooden bolt shaft spanning inside the magazine
    boxSafe(g, CX - 1, by, 48, CX + 1, by, 66, PAL.boltShaft, 'timber');
    // Fletched tail feathers at rear of hopper
    boxSafe(g, CX - 2, by, 46, CX + 2, by, 50, fletchCol, 'feather');
    // Gleaming forged-steel bolt broadhead at front of hopper
    boxSafe(g, CX - 2, by, 66, CX + 2, by, 70, PAL.steelBright, 'forged_metal');
  }

  // Spring-loaded brass follower cap pressing down atop the 6-bolt stack
  boxSafe(g, CX - 2, 31, 53, CX + 2, 32, 63, PAL.goldHighlight, 'forged_metal');
}

function buildOpticalBrassSightScope(g) {
  // Twin stepped brass mounting brackets behind the magazine (z = 24..41, y = 16..24)
  boxSafe(g, CX - 2, 15, 25, CX + 2, 24, 27, PAL.brassDeep, 'forged_metal');
  boxSafe(g, CX - 2, 15, 38, CX + 2, 24, 40, PAL.brassDeep, 'forged_metal');
  boxSafe(g, CX - 1, 20, 27, CX + 1, 22, 38, PAL.brassMid, 'forged_metal');

  // Cylindrical optical brass telescopic sight tube (z = 19..43, centered at y = 27)
  const scopeY = 27;
  for (let z = 19; z <= 43; z++) {
    let r = 2.4;
    if (z <= 22) r = 2.9; // rear ocular bell
    else if (z >= 39) r = 3.2; // front objective bell
    else if (z === 26 || z === 32 || z === 38) r = 2.8; // knurled focus/mount rings

    const rad = Math.ceil(r);
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const dist = Math.hypot(dx, dy);
        if (dist > r) continue;

        const isLensEnd = (z === 19 || z === 20 || z === 42 || z === 43) && dist <= r - 1.0;
        if (isLensEnd) {
          // Luminous optical cyan-blue crystal lens (`emissive_rune`, >= 2x2 for LOD0 & LOD1)
          const col = dist <= 1.1 ? PAL.lensCyanBright : PAL.lensCyanDeep;
          setSafe(g, CX + dx, scopeY + dy, z, col, 'emissive_rune');
        } else {
          const isRing = z === 26 || z === 32 || z === 38 || z === 21 || z === 41;
          const col = isRing
            ? PAL.goldHighlight
            : (dy > 0 ? PAL.brassBright : (dx < 0 ? PAL.brassMid : PAL.brassDeep));
          setSafe(g, CX + dx, scopeY + dy, z, col, 'forged_metal');
        }
      }
    }
  }

  // Elevation & windage brass turret dials atop the optical scope (y = 30..33, z = 31..33)
  boxSafe(g, CX - 1, 30, 31, CX + 1, 33, 33, PAL.goldHighlight, 'forged_metal');
  boxSafe(g, CX + 2, 26, 31, CX + 4, 28, 33, PAL.brassBright, 'forged_metal');
}

export function build(idOrCtx = {}, maybeCtx) {
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  });

  buildWalnutStockRailAndStirrup(g);
  buildCompoundDualProdsAndPulleys(g);
  buildClockworkRatchetAndMagazine(g);
  buildOpticalBrassSightScope(g);

  return finish(assetId, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export const spec = Object.freeze({
  id,
  name: '棘轮连发重弩',
  nameZh: '棘轮连发重弩',
  nameEn: 'Ratchet Repeating Heavy Crossbow',
  category: 'weapon',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
