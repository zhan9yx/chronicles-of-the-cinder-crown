/**
 * @file src/content/packs/cultures/neutral_steppe_nomad_khanate/p3w_wep_turkic_inlaid_cavalry_sabre.js
 * Phase 3 Wave P3A31 (Part B Steppe Portable Weapon - AtomicSpec v1 item):
 * `c3_sk_wep_turkic_inlaid_cavalry_sabre` (草原错金马刀 / Turkic Inlaid Cavalry Sabre).
 *
 * High-detail Skill 06 & 13 craft (0.007m voxel scale, <= 0.007m cavalry sabre standard):
 * - Gracefully curved single-edged watered Damascus steel cavalry sabre blade with raised
 *   yelman false-edge swell (`forged_metal`, >= 2x2 tip for LOD1 continuity).
 * - Gold-inlaid (koftgari) crescent-moon, star, and stylized wolf scrollwork along the spine.
 * - Gilded cruciform crossguard with blade langets and inlaid turquoise cabochons
 *   (`translucent_crystal`).
 * - Forward-canted sculpted black oxhorn grip riveted in gold with a gilded counterweight
 *   pommel cap resting cleanly at y = 0 (groundOffsetY = 0, bufMinY = 0).
 * - Zero heavy pedestal or stand.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c3_sk_wep_turkic_inlaid_cavalry_sabre';
export const ITEM_ID = id;
export const entryId = id;

const VOXEL_SIZE = 0.007; // <= 0.007m fine sabre craft scale
const DIM_X = 48;
const DIM_Y = 152;
const DIM_Z = 20;
const CX = 24;
const CZ = 10;

const TIP_Y = 143;

// Positive bounding box matching built LOD0 geometry (w, h, d in meters)
const SIZE_M = Object.freeze([0.217, 1.008, 0.049]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'sabre',
      'sword',
      'steppe_khanate',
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
  damascusDark: 0x3b434f,
  damascusMid: 0x677282,
  damascusLight: 0xa2b0c2,
  bladeBright: 0xd2dde8,
  bladeEdge: 0xf2f7fc,
  goldDeep: 0x8a621c,
  goldMid: 0xc79532,
  goldBright: 0xebbf50,
  goldHighlight: 0xfce084,
  hornBlack: 0x17161a,
  hornCharcoal: 0x2a2830,
  hornSheen: 0x43404a,
  turquoiseDeep: 0x108c85,
  turquoiseMid: 0x26c7bd,
  turquoiseBright: 0x6ef0e7,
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

function buildOxhornGripAndGoldPommel(g) {
  // Forward-canted black oxhorn grip & bulbous gilded counterweight pommel resting at y = 0
  // Authentic steppe sabre cant: pommel hooks slightly toward +X (cutting edge side)
  for (let y = 0; y <= 29; y++) {
    const t = y / 29; // 0 at pommel bottom -> 1 at guard collar
    // Smooth forward cant near bottom of grip
    const cantX = y <= 14 ? 3.2 * Math.pow(1 - y / 14, 1.4) : 0;
    const gx = CX + cantX;

    if (y <= 7) {
      // Bulbous gilded-gold counterweight pommel cap resting flat on y = 0 (bufMinY === 0)
      const rx = y === 0 ? 3.2 : (y <= 4 ? 4.0 : 3.5);
      const rz = y === 0 ? 2.4 : (y <= 4 ? 2.9 : 2.6);
      for (let dz = -3; dz <= 3; dz++) {
        for (let dx = -4; dx <= 4; dx++) {
          if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) > 1.0) continue;
          const isTurquoiseStud = (y === 3 || y === 4) && Math.abs(dx) <= 1 && Math.abs(dz) >= 2;
          if (isTurquoiseStud) {
            setSafe(g, gx + dx, y, CZ + dz, PAL.turquoiseMid, 'translucent_crystal');
          } else {
            const col = y === 7 || y === 4 ? PAL.goldHighlight : (y <= 1 ? PAL.goldDeep : PAL.goldMid);
            setSafe(g, gx + dx, y, CZ + dz, col, 'forged_metal');
          }
        }
      }
    } else {
      // Sculpted black oxhorn grip scales with scalloped finger swells on +X edge & golden tang rivets
      const fingerSwell = Math.sin(((y - 8) / 21) * Math.PI * 3) * 0.35;
      const rx = 2.6 + fingerSwell;
      const rz = 2.1;
      const isCollar = y === 8 || y === 28 || y === 29;
      for (let dz = -3; dz <= 3; dz++) {
        for (let dx = -3; dx <= 3; dx++) {
          if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) > 1.0) continue;
          if (isCollar) {
            const col = y === 29 ? PAL.goldHighlight : PAL.goldBright;
            setSafe(g, gx + dx, y, CZ + dz, col, 'forged_metal');
          } else {
            const isGoldRivet = (y === 13 || y === 19 || y === 24) && dx === 0 && Math.abs(dz) >= 1;
            const isBackStrap = dx <= -2;
            if (isGoldRivet) {
              setSafe(g, gx + dx, y, CZ + dz, PAL.goldHighlight, 'forged_metal');
            } else if (isBackStrap) {
              setSafe(g, gx + dx, y, CZ + dz, PAL.goldMid, 'forged_metal');
            } else {
              const col = dx > 0 ? PAL.hornSheen : (dz === 0 ? PAL.hornCharcoal : PAL.hornBlack);
              setSafe(g, gx + dx, y, CZ + dz, col, 'scale');
            }
          }
        }
      }
    }
  }
}

function buildGildedTurquoiseCrossguard(g) {
  // Cruciform gilded Turkic crossguard (x = CX-13..CX+15, y = 29..34, z = CZ-3..CZ+3)
  for (let dx = -13; dx <= 15; dx++) {
    const absX = Math.abs(dx);
    const isTipBulb = absX >= 11;
    const yBot = isTipBulb ? 29 : 30;
    const yTop = isTipBulb ? 34 : 33;
    const halfZ = absX <= 4 ? 3 : (isTipBulb ? 2 : 2);

    for (let y = yBot; y <= yTop; y++) {
      for (let dz = -halfZ; dz <= halfZ; dz++) {
        if (Math.abs(dz) === halfZ && (y === yBot || y === yTop) && absX > 3) continue;
        // Central & quillon-tip turquoise cabochon inlays (`translucent_crystal`)
        const isCenterGem = absX <= 2 && y >= 30 && y <= 33 && Math.abs(dz) === halfZ;
        const isSideGem = (absX === 8 || absX === 9) && (y === 31 || y === 32) && Math.abs(dz) === halfZ;
        if (isCenterGem || isSideGem) {
          const col = (dx === 0 || absX === 8) ? PAL.turquoiseBright : PAL.turquoiseDeep;
          setSafe(g, CX + dx, y, CZ + dz, col, 'translucent_crystal');
        } else {
          const col = y === yTop || isTipBulb ? PAL.goldHighlight : (Math.abs(dz) === halfZ ? PAL.goldBright : PAL.goldMid);
          setSafe(g, CX + dx, y, CZ + dz, col, 'forged_metal');
        }
      }
    }
  }

  // Sculpted upper & lower gilded langets hugging the ricasso & grip neck (y = 25..41)
  for (let y = 25; y <= 41; y++) {
    const dist = Math.abs(y - 32);
    const halfX = Math.max(1, Math.round(3.0 - dist * 0.22));
    for (let dx = -halfX; dx <= halfX; dx++) {
      const col = dist >= 7 ? PAL.goldHighlight : PAL.goldBright;
      setSafe(g, CX + dx, y, CZ + 3, col, 'forged_metal');
      setSafe(g, CX + dx, y, CZ - 3, col, 'forged_metal');
    }
  }
}

function buildCurvedDamascusInlaidBlade(g) {
  // Gracefully curved Turkic cavalry sabre blade (y = 34..TIP_Y)
  // Curves smoothly backward toward -X; +X is the convex razor cutting edge, -X is the gold-inlaid spine
  for (let y = 34; y <= TIP_Y; y++) {
    const t = (y - 34) / (TIP_Y - 34); // 0 -> 1

    // Smooth sabre spine curvature sweeping backward toward -X
    const curveShift = -Math.pow(t, 1.85) * 12.5;
    const spineX = Math.round(CX - 3 + curveShift);

    if (y >= TIP_Y - 6) {
      // Piercing sabre tip: strictly >= 2x2 solid core so LOD1 never breaks the tip
      const col = y >= TIP_Y - 2 ? PAL.bladeEdge : PAL.bladeBright;
      boxSafe(g, spineX, y, CZ - 1, spineX + 1, y, CZ, col, 'forged_metal');
      continue;
    }

    // Authentic kilij yelman (slight width flare along upper blade t = 0.64..0.84) before acute point
    let bladeWidth = 6.6 - t * 1.4;
    if (t >= 0.64 && t <= 0.84) {
      const yt = (t - 0.64) / 0.20;
      bladeWidth += Math.sin(yt * Math.PI) * 1.6;
    } else if (t > 0.84) {
      const kt = (t - 0.84) / 0.16;
      bladeWidth = Math.max(2.0, 5.4 * (1 - kt * 0.68));
    }

    const edgeX = Math.round(spineX + bladeWidth);

    for (let x = spineX; x <= edgeX; x++) {
      const distFromSpine = x - spineX;
      const distFromEdge = edgeX - x;
      const halfZ = distFromEdge <= 0 ? 0 : (distFromEdge <= 2 ? 1 : 2);

      for (let dz = -halfZ; dz <= halfZ; dz++) {
        // Gold-inlaid (koftgari) crescent-moon, star, and wolf-track scrollwork along spine (y = 40..98)
        const isInlayZone = y >= 40 && y <= 98 && distFromSpine <= 2 && Math.abs(dz) === halfZ;
        const motifWave = Math.sin(y * 0.55 + distFromSpine * 1.6);
        const isCrescentStar = isInlayZone && (
          distFromSpine === 0 ||
          (distFromSpine === 1 && motifWave > 0.2) ||
          (distFromSpine === 2 && ((y % 14 === 0) || (y % 14 === 1) || (y % 14 === 7)))
        );

        if (isCrescentStar) {
          const col = (y % 7 === 0) ? PAL.goldHighlight : PAL.goldBright;
          setSafe(g, x, y, CZ + dz, col, 'forged_metal');
        } else if (distFromEdge === 0 || (t > 0.66 && distFromSpine === 0 && t < 0.88)) {
          // Razor-bright cutting edge & yelman upper false edge
          setSafe(g, x, y, CZ + dz, PAL.bladeEdge, 'forged_metal');
        } else if (distFromEdge === 1) {
          setSafe(g, x, y, CZ + dz, PAL.bladeBright, 'forged_metal');
        } else {
          // Watered Damascus steel ripple grain
          const ripple = Math.sin(y * 0.42 + distFromSpine * 1.25 + Math.sin(y * 0.15) * 2.0);
          let col = PAL.damascusMid;
          if (ripple > 0.48) col = PAL.damascusLight;
          else if (ripple < -0.35) col = PAL.damascusDark;
          setSafe(g, x, y, CZ + dz, col, 'forged_metal');
        }
      }
      // Guarantee >= 2-voxel thickness on thin razor edge for LOD1 stability
      if (halfZ === 0) {
        setSafe(g, x, y, CZ - 1, PAL.bladeEdge, 'forged_metal');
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

  buildOxhornGripAndGoldPommel(g);
  buildGildedTurquoiseCrossguard(g);
  buildCurvedDamascusInlaidBlade(g);

  return finish(assetId, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export const spec = Object.freeze({
  id,
  name: '草原错金马刀',
  nameZh: '草原错金马刀',
  nameEn: 'Turkic Inlaid Cavalry Sabre',
  category: 'weapon',
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
