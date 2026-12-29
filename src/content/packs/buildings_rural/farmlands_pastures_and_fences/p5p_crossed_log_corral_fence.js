/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/p5p_crossed_log_corral_fence.js
 * Phase 5 Wave P5A31 - c10_frm_crossed_log_corral_fence (交叉原木畜栏围栏 / Crossed Log Corral Fence).
 * Hard-surface micro-voxel rural pasture fence prop sculpted at VS = 0.025m:
 * three X-shaped crossed peeled-pine timber trestle frames seated on dry-laid fieldstone
 * footing pads grounded flat at y = 0, carrying double-tier stout horizontal log rails
 * with peeled bark grain and concentric growth-ring saw-cut ends, bound with braided
 * hemp-rope lashing knots and reinforced with forged-iron large-headed spike nails and
 * iron saddle straps (metallic_forged).
 * Pure hard-surface sculpture: zero fluids, cloth, or vegetation.
 */

import {
  MASTER,
  finish,
  grid,
  paint,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

export const entryId = 'c10_frm_crossed_log_corral_fence';
export const id = entryId;

const VS = 0.025;
const DIM_X = 104;
const DIM_Y = 50;
const DIM_Z = 38;

const CX = 52;
const CZ = 19;

const SIZE_M = Object.freeze([2.56, 1.22, 0.90]);

export const spec = Object.freeze({
  id: entryId,
  name: '交叉原木畜栏围栏',
  nameEn: 'Crossed Log Corral Fence',
  category: 'prop',
  subCategory: 'rural_fence_prop',
  voxelSizeMeters: VS,
  sizeM: SIZE_M,
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'rural_fence',
      'corral_fence',
      'crossed_log_fence',
      'farmland_prop',
      'prop',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'rural_fence_prop',
  subcategory: 'crossed_log_corral_fence',
  functionalSlotType: 'pasture_boundary_fence',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_corral_fence_inspect',
      kind: 'inspect',
      role: 'inspect_or_vault_fence',
      actionId: 'inspect_corral_fence',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.78 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.82, z: 0.20 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.86 }),
        yawRad: Math.PI,
      }),
    }),
  ]),
});

const MAT_STONE = 'stone';
const MAT_ASHLAR = 'ashlar';
const MAT_TIMBER = 'timber';
const MAT_ENDGRAIN = 'endgrain';
const MAT_FABRIC = 'fabric';
const MAT_FORGED = 'forged_metal';

const PAL = Object.freeze({
  // Fieldstone footing pads & cobble wedges (matte solid)
  stoneAbyss: 0x454952,
  stoneDeep: 0x5c616b,
  stoneMid: 0x777d87,
  stonePale: 0x99a0ab,
  stoneWarm: 0x857865,

  // Peeled-pine sapwood logs, residual rough bark strips & growth-ring cut ends (matte solid)
  barkDark: 0x422a18,
  barkMid: 0x5e3c23,
  woodDeep: 0x7a502d,
  woodMid: 0x9e6c3d,
  woodWarm: 0xba8550,
  woodSap: 0xd4a974,
  ringCore: 0x6b4320,
  ringMid: 0xb88954,
  ringLight: 0xe0c496,

  // Braided hemp-rope lashing knots (matte solid)
  ropeShadow: 0x6e5833,
  ropeMid: 0x9e8251,
  ropeBright: 0xc4a974,
  ropeHighlight: 0xdcc495,

  // Forged-iron large-headed spike nails & reinforcement straps (metallic_forged)
  ironAbyss: 0x1f2229,
  ironMid: 0x3b404c,
  ironBright: 0x677082,
  ironRust: 0x7a4224,
});

function setV(g, x, y, z, colorHex, mat = MAT_STONE) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const rgb = (Number(colorHex) >>> 0) & 0xffffff;
  if (rgb === 0) return;
  g.set(ix, iy, iz, rgb, mat);
}

/**
 * Stamps a rounded cylindrical timber log between two 3D endpoints with peeled
 * bark grain along its shaft and authentic concentric growth rings at both cut ends.
 */
function stampTimberLog(g, p0, p1, radius, timberPaint, endgrainPaint, isLod1) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const len = Math.hypot(dx, dy, dz) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const uz = dz / len;

  // Orthonormal frame (v, w) perpendicular to log axis u
  const refX = Math.abs(uy) < 0.85 ? 0 : 1;
  const refY = Math.abs(uy) < 0.85 ? 1 : 0;
  const refZ = 0;
  let vx = uy * refZ - uz * refY;
  let vy = uz * refX - ux * refZ;
  let vz = ux * refY - uy * refX;
  const vLen = Math.hypot(vx, vy, vz) || 1;
  vx /= vLen;
  vy /= vLen;
  vz /= vLen;
  const wx = uy * vz - uz * vy;
  const wy = uz * vx - ux * vz;
  const wz = ux * vy - uy * vx;

  const steps = Math.ceil(len * (isLod1 ? 1.05 : 1.35));
  const rSpan = Math.ceil(radius) + 1;

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const isCutEnd = i <= 1 || i >= steps - 1;
    // Slight organic rustic bow along long horizontal rails
    const bow = len > 45 ? Math.sin(t * Math.PI) * 0.55 : 0;
    const cx = p0[0] + dx * t;
    const cy = p0[1] + dy * t + bow;
    const cz = p0[2] + dz * t;

    for (let lv = -rSpan; lv <= rSpan; lv += 1) {
      for (let lw = -rSpan; lw <= rSpan; lw += 1) {
        const rr = Math.hypot(lv, lw);
        const barkRipple = isCutEnd ? 0 : 0.18 * Math.sin(Math.atan2(lw, lv) * 5 + t * 8);
        if (rr > radius + barkRipple) continue;

        const px = cx + vx * lv + wx * lw;
        const py = cy + vy * lv + wy * lw;
        const pz = cz + vz * lv + wz * lw;

        if (isCutEnd) {
          // Concentric annual growth rings on saw-cut log end face
          const ringIdx = Math.floor(rr * 1.45);
          let rCol = endgrainPaint(Math.round(px), Math.round(py), Math.round(pz));
          let rMat = MAT_ENDGRAIN;
          if (rr < 0.75) {
            rCol = PAL.ringCore;
          } else if (rr > radius - 0.65) {
            rCol = PAL.barkDark;
            rMat = MAT_TIMBER;
          } else if ((ringIdx & 1) === 0) {
            rCol = PAL.ringLight;
          } else {
            rCol = PAL.ringMid;
          }
          setV(g, px, py, pz, rCol, rMat);
        } else {
          // Longitudinal peeled-pine wood grain with occasional clinging dark bark strips
          const barkPatch = Math.sin(t * 9.0 + Math.atan2(lw, lv) * 2.2);
          const isBarkStrip = rr > radius - 0.65 && barkPatch > 0.68;
          let wCol = timberPaint(Math.round(px), Math.round(py), Math.round(pz));
          if (isBarkStrip) {
            wCol = barkPatch > 0.85 ? PAL.barkDark : PAL.barkMid;
          } else if (rr > radius - 0.8 && barkPatch < -0.55) {
            wCol = PAL.woodSap;
          }
          setV(g, px, py, pz, wCol, MAT_TIMBER);
        }
      }
    }
  }
}

/**
 * Builds stacked dry-laid fieldstone footing pads grounded flat at y = 0 beneath
 * each X-frame stake foot and low cobble wedge stones linking each trestle pair.
 */
function buildFieldstoneFootings(g, stonePaint, isLod1) {
  const bayXs = [20, CX, 84];

  for (let bIdx = 0; bIdx < bayXs.length; bIdx += 1) {
    const bx = bayXs[bIdx];

    // Low fieldstone sill curb connecting the two feet of each X-frame at y = 0..1
    for (let dz = -11; dz <= 11; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.abs(dx) === 3 && ((dz + bIdx) & 1) === 0) continue;
        const px = bx + dx;
        const pz = CZ + dz;
        setV(g, px, 0, pz, stonePaint(px, 0, pz), MAT_STONE);
        if (Math.abs(dx) <= 2 && Math.abs(dz) <= 9 && ((dx + dz) & 3) !== 0) {
          setV(g, px, 1, pz, ((dz & 3) === 0) ? PAL.stoneWarm : stonePaint(px, 1, pz), MAT_ASHLAR);
        }
      }
    }

    // Heavy wedged footing boulder clusters anchoring each slanted stake heel (y = 0..4)
    for (const zSide of [-1, 1]) {
      const fz = CZ + zSide * 10.5;
      for (let dz = -5; dz <= 5; dz += 1) {
        for (let dx = -5; dx <= 5; dx += 1) {
          const r = Math.hypot(dx, dz);
          const ang = Math.atan2(dz, dx);
          const edge = 4.6 + 0.7 * Math.cos(ang * 3 + bIdx);
          if (r > edge) continue;
          const h = Math.max(1, Math.round(4.2 - (r / edge) * 2.8));
          const px = bx + dx;
          const pz = Math.round(fz + dz);
          for (let py = 0; py <= h; py += 1) {
            let col = stonePaint(px, py, pz);
            let mat = MAT_ASHLAR;
            if (py === 0) {
              col = PAL.stoneAbyss;
              mat = MAT_STONE;
            } else if (py === h && r < 2.2) {
              col = PAL.stonePale;
            } else if (((px + pz) & 5) === 0) {
              col = PAL.stoneWarm;
            }
            setV(g, px, py, pz, col, mat);
          }
        }
      }
      // Extra angular wedge cobbles tucked beside each stake heel (LOD0 only)
      if (!isLod1) {
        for (const ox of [-5, 5]) {
          setV(g, bx + ox, 0, fz + zSide * 2, PAL.stoneDeep, MAT_STONE);
          setV(g, bx + ox, 1, fz + zSide * 2, PAL.stonePale, MAT_ASHLAR);
        }
      }
    }
  }
}

/**
 * Stamps a braided hemp-rope lashing wrap around a timber joint and drives a
 * large-headed forged-iron corral spike nail into the crossing.
 */
function buildRopeLashingAndSpike(g, cx, cy, cz, rx, ry, rz, isLod1) {
  const x0 = Math.floor(cx - rx);
  const x1 = Math.ceil(cx + rx);
  const y0 = Math.floor(cy - ry);
  const y1 = Math.ceil(cy + ry);
  const z0 = Math.floor(cz - rz);
  const z1 = Math.ceil(cz + rz);

  for (let y = y0; y <= y1; y += 1) {
    for (let z = z0; z <= z1; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const dz = (z - cz) / rz;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 > 1 || d2 < 0.42) continue;
        // Diagonal crisscross braided hemp-rope strand pattern
        const bandA = Math.sin((x + y + z) * 1.65);
        const bandB = Math.sin((x - y + z) * 1.65);
        const ridge = Math.max(bandA, bandB);
        if (ridge < -0.15 && !isLod1) continue;
        let col = PAL.ropeMid;
        if (ridge > 0.65) col = PAL.ropeHighlight;
        else if (ridge > 0.20) col = PAL.ropeBright;
        else col = PAL.ropeShadow;
        setV(g, x, y, z, col, MAT_FABRIC);
      }
    }
  }

  // Dangling knotted hemp-rope tail stubs below the lashing (LOD0 only)
  if (!isLod1) {
    for (let dy = 1; dy <= 4; dy += 1) {
      setV(g, cx + 1, cy - ry - dy + 1, cz + rz, dy === 4 ? PAL.ropeShadow : PAL.ropeBright, MAT_FABRIC);
      setV(g, cx - 1, cy - ry - dy + 2, cz + rz - 1, PAL.ropeMid, MAT_FABRIC);
    }
  }

  // Large square-headed forged-iron corral spike nail driven through the joint (+Z & -Z)
  for (const zDir of [-1, 1]) {
    const nz = Math.round(cz + zDir * (rz + 0.6));
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (Math.abs(dx) === 1 && Math.abs(dy) === 1) continue;
        const col = dx === 0 && dy === 0 ? PAL.ironBright : PAL.ironMid;
        setV(g, cx + dx, cy + dy, nz, col, MAT_FORGED);
      }
    }
    if (!isLod1) {
      setV(g, cx, cy, nz + zDir, PAL.ironAbyss, MAT_FORGED);
      setV(g, cx + 1, cy - 1, nz, PAL.ironRust, MAT_FORGED);
    }
  }
}

/**
 * Builds the three X-shaped crossed diagonal timber trestle frames, double-tier
 * stout horizontal log rails, hemp-rope lashings, and forged-iron spikes/straps.
 */
function buildCrossedLogFramesAndRails(g, timberPaint, endgrainPaint, isLod1) {
  const bayXs = [20, CX, 84];

  // 1. Three X-shaped crossed diagonal log trestle frames
  for (let i = 0; i < bayXs.length; i += 1) {
    const bx = bayXs[i];
    // Diagonal stake A: leans from -Z base to +Z crown
    stampTimberLog(
      g,
      [bx - 1.2, 1, CZ - 10.5],
      [bx - 1.2, 44, CZ + 8.5],
      2.55,
      timberPaint,
      endgrainPaint,
      isLod1
    );
    // Diagonal stake B: leans from +Z base to -Z crown
    stampTimberLog(
      g,
      [bx + 1.2, 1, CZ + 10.5],
      [bx + 1.2, 44, CZ - 8.5],
      2.55,
      timberPaint,
      endgrainPaint,
      isLod1
    );
  }

  // 2. Double-tier stout horizontal cross-log rails spanning the full corral bay
  // Upper stout horizontal rail seated inside the X-frame V-cradles (y = 33)
  stampTimberLog(
    g,
    [4, 33, CZ],
    [99, 33, CZ],
    2.95,
    timberPaint,
    endgrainPaint,
    isLod1
  );

  // Lower front stout horizontal rail braced along the front X-frame legs (y = 16)
  stampTimberLog(
    g,
    [6, 16, CZ + 4.8],
    [97, 16, CZ + 4.8],
    2.65,
    timberPaint,
    endgrainPaint,
    isLod1
  );

  // Lower rear horizontal ledger rail braced along the rear X-frame legs (y = 15)
  stampTimberLog(
    g,
    [9, 15, CZ - 4.8],
    [94, 15, CZ - 4.8],
    2.35,
    timberPaint,
    endgrainPaint,
    isLod1
  );

  // 3. Hemp-rope lashing knots & forged-iron large-headed spikes at every crossing & rail seat
  for (let i = 0; i < bayXs.length; i += 1) {
    const bx = bayXs[i];
    // Main X-crossing lashing & iron spike (y = 25)
    buildRopeLashingAndSpike(g, bx, 25, CZ, 4.0, 3.6, 3.8, isLod1);
    // Upper rail cradle lashing (y = 33)
    buildRopeLashingAndSpike(g, bx, 33, CZ, 3.8, 3.8, 4.0, isLod1);
    // Lower front rail lashing & spike (y = 16)
    buildRopeLashingAndSpike(g, bx, 16, CZ + 4.8, 3.5, 3.5, 3.5, isLod1);

    // Heavy forged-iron U-strap collar clamping the upper rail at the center trestle
    if (i === 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        for (let dy = -3; dy <= 3; dy += 1) {
          const r = Math.hypot(dy, dz);
          if (r < 2.9 || r > 4.2) continue;
          const col = ((dy + dz) & 1) === 0 ? PAL.ironMid : PAL.ironBright;
          setV(g, bx - 4, 33 + dy, CZ + dz, col, MAT_FORGED);
          setV(g, bx + 4, 33 + dy, CZ + dz, col, MAT_FORGED);
        }
      }
      if (!isLod1) {
        setV(g, bx - 4, 36, CZ + 2, PAL.ironRust, MAT_FORGED);
        setV(g, bx + 4, 36, CZ - 2, PAL.ironRust, MAT_FORGED);
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx || {};
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const stonePaint = paint('ashlar', PAL.stoneMid);
  const timberPaint = paint('timber', PAL.woodMid);
  const endgrainPaint = paint('endgrain', PAL.ringMid);

  buildFieldstoneFootings(g, stonePaint, isLod1);
  buildCrossedLogFramesAndRails(g, timberPaint, endgrainPaint, isLod1);

  g.pruneFloatingVoxels({ policy: 'ground' });

  return finish(resolvedId, g, ctx, {
    spec,
    atomicSpec,
    furnishingMeta,
    kineticParts,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
});
