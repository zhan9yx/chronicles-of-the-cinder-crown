/**
 * @file src/content/packs/flora/fw_01_autumn_crimson_maple.js
 * Skill 15 Mastercraft standalone flora module for FW-01 Seat 5:
 * `c1_flora_autumn_crimson_maple_tree`
 * (深秋丹枫层冠树 / Deep-Autumn Layered Crimson Maple).
 *
 * Graceful sculptural highland autumn crimson maple:
 * - Grounded at y = 0 on an undulating mossy forest-floor mound with weathered highland
 *   mossy boulders and scattered fallen crimson, scarlet, and golden-amber maple leaves.
 * - Gnarled mossy flared surface roots gripping over the boulders into a twisting dark-ash
 *   bark trunk with subtle highland lichen flecks.
 * - Sweeping asymmetric primary and secondary boughs supporting 14 distinct terraced
 *   horizontal foliage cloud-pads graded from deep burgundy-crimson undersides through
 *   fiery scarlet and burnt-orange to sunlit golden-amber leaf tips.
 */

import { finish, grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c1_flora_autumn_crimson_maple_tree';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.045; // <= 0.05m flora_and_landforms standard
const DIM_X = 148; // 6.66m
const DIM_Y = 148; // 6.66m
const DIM_Z = 140; // 6.30m

const CX = 74;
const CZ = 70;

const r3 = (n) => Number(n.toFixed(3));

export const facadePlan = Object.freeze({
  a: 12,
  b: 136,
  c: 12,
  d: 128,
  grade: 0,
  plate: 140,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3(142 * VOXEL_SIZE)]),
  rooms: Object.freeze([]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '苔石层云古丹枫',
  nameZh: '苔石层云古丹枫',
  nameEn: 'Moss-Mound Tiered Ancient Crimson Maple',
  lore: '生于高坡苔石之间的深秋丹枫古树，苍灰虬曲树干盘根紧抓青苔顽石，主枝与侧枝横向优雅舒展，托起层叠错落的云片状枫叶冠层，叶色由深绛紫红、朱丹猩红渐变为橘红与金琥珀梢尖，林下苔石间散落点点红枫落叶。',
  category: 'flora',
  archetype: 'BiomeAndLandformBase',
  baseClass: 'BiomeAndLandformBase',
  polityId: 'kingdom_morningstar',
  grade: 0,
  footprintW: r3(136 * VOXEL_SIZE),
  footprintD: r3(128 * VOXEL_SIZE),
  totalHeightM: r3(142 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['flora', 'tree', 'autumn', 'crimson_maple', 'layered_canopy', 'landform']),
});

function clampBox(g, x0, y0, z0, x1, y1, z1, color, mat = 1) {
  const ax = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.min(x0, x1))));
  const bx = Math.max(0, Math.min(g.dimX - 1, Math.round(Math.max(x0, x1))));
  const ay = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.min(y0, y1))));
  const by = Math.max(0, Math.min(g.dimY - 1, Math.round(Math.max(y0, y1))));
  const az = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.min(z0, z1))));
  const bz = Math.max(0, Math.min(g.dimZ - 1, Math.round(Math.max(z0, z1))));
  g.box(ax, ay, az, bx, by, bz, color, mat);
}

function coarsePaint(kind, base, step = 4) {
  const fn = paint(kind, base);
  return (x, y, z) =>
    fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function addTaperedLimb(g, points, rStart, rEnd, P, mossTop = false) {
  // Smooth piecewise-quadratic/linear swept limb with organic cross-section
  for (let s = 0; s < points.length - 1; s += 1) {
    const [x0, y0, z0] = points[s];
    const [x1, y1, z1] = points[s + 1];
    const segLen = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.4));
    const t0 = s / (points.length - 1);
    const t1 = (s + 1) / (points.length - 1);
    for (let i = 0; i <= segLen; i += 1) {
      const f = i / segLen;
      const t = t0 + (t1 - t0) * f;
      const cx = x0 + (x1 - x0) * f;
      const cy = y0 + (y1 - y0) * f;
      const cz = z0 + (z1 - z0) * f;
      const r = rStart + (rEnd - rStart) * t;
      const ri = Math.max(1, Math.ceil(r));
      for (let dy = -ri; dy <= ri; dy += 1) {
        for (let dz = -ri; dz <= ri; dz += 1) {
          for (let dx = -ri; dx <= ri; dx += 1) {
            if (dx * dx + dy * dy + dz * dz <= r * r + 0.35) {
              const vx = Math.round(cx + dx);
              const vy = Math.round(cy + dy);
              const vz = Math.round(cz + dz);
              let col = P.barkDark;
              if (mossTop && dy >= Math.floor(r * 0.55) && (vx + vz) % 3 !== 0) {
                col = P.mossMid;
              } else if ((vx * 3 + vy * 2 + vz * 5) % 19 === 0) {
                col = P.barkLichen;
              } else if (dx + dz > 0) {
                col = P.barkAsh;
              }
              clampBox(g, vx, vy, vz, vx, vy, vz, col);
            }
          }
        }
      }
    }
  }
}

function addMossyBoulder(g, cx, cy, cz, rx, ry, rz, P) {
  for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy += 1) {
    for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
        const vx = Math.round(cx + dx);
        const vy = Math.round(cy + dy);
        const vz = Math.round(cz + dz);
        if (vy < 0) continue;
        const warp = Math.sin(vx * 0.24 + vz * 0.19) * 0.12;
        const norm = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz);
        if (norm <= 1 + warp) {
          const isTopMoss = dy >= ry * 0.45 && (vx + vz) % 4 !== 0;
          const col = isTopMoss
            ? (vx + vz) % 3 === 0
              ? P.mossBright
              : P.mossMid
            : dy < 0
            ? P.rockDark
            : P.rockMid;
          clampBox(g, vx, vy, vz, vx, vy, vz, col);
        }
      }
    }
  }
}

function addMapleCloudPad(g, cx, cy, cz, rx, ry, rz, P, seed = 0) {
  // Wave-25E1 visual polish: irregular layered maple leaf sprays with ragged drooping edges,
  // varied vertical depth, and inner twig/sky gaps (zero flat stacked-disc pancakes).
  const subClusters = [
    [0, ry * 0.15, 0, 0.78, 1.38, 0.78],
    [rx * 0.42, -ry * 0.28, rz * 0.18, 0.56, 1.15, 0.54],
    [-rx * 0.40, -ry * 0.18, -rz * 0.20, 0.54, 1.10, 0.56],
    [rx * 0.10, ry * 0.48, -rz * 0.34, 0.48, 1.25, 0.48],
    [-rx * 0.18, -ry * 0.45, rz * 0.36, 0.46, 0.96, 0.46],
  ];

  for (let s = 0; s < subClusters.length; s += 1) {
    const [ox, oy, oz, sx, sy, sz] = subClusters[s];
    const rot = seed * 0.9 + s * 0.35;
    const scx = cx + ox * Math.cos(rot) - oz * Math.sin(rot);
    const scy = cy + oy;
    const scz = cz + ox * Math.sin(rot) + oz * Math.cos(rot);
    const srx = rx * sx;
    const sry = ry * sy;
    const srz = rz * sz;
    const rxi = Math.ceil(srx + 3);
    const ryi = Math.ceil(sry + 4);
    const rzi = Math.ceil(srz + 3);

    for (let dy = -ryi; dy <= ryi; dy += 1) {
      for (let dz = -rzi; dz <= rzi; dz += 1) {
        for (let dx = -rxi; dx <= rxi; dx += 1) {
          const ang = Math.atan2(dz, dx);
          // Irregular scalloped leaf-cluster lobes
          const lobe =
            1 +
            0.22 * Math.sin(ang * 3 + seed + s * 1.4) +
            0.14 * Math.cos(ang * 5 - seed * 1.7 + s * 0.9) +
            0.09 * Math.sin((dx - dz) * 0.34 + seed + s);
          const nx = dx / (srx * lobe);
          const nz = dz / (srz * lobe);
          const horiz = Math.hypot(nx, nz);

          // Ragged drooping underside skirt & arched irregular crown peak (breaks flat saucer lines)
          const droopWave =
            Math.max(0, Math.sin(ang * 4 + seed * 1.3 + s) * 0.55 + Math.cos(dx * 0.38 + dz * 0.31 + seed) * 0.45);
          const bottomScale = horiz > 0.35 ? 0.72 + droopWave * 0.68 : 0.65 + droopWave * 0.32;
          const topScale = 1.0 + 0.24 * Math.sin(ang * 2 - seed + s) * (1 - horiz * 0.4);
          const ny = dy < 0 ? dy / (sry * bottomScale) : dy / (sry * topScale);
          const d2 = nx * nx + nz * nz + ny * ny;

          if (d2 <= 1.0) {
            const vx = Math.round(scx + dx);
            const vy = Math.round(scy + dy);
            const vz = Math.round(scz + dz);

            // Clean outer lacy fringe & sparse organic gaps (keeps canopy airy & LOD0 safely < 350K)
            const gapWave =
              Math.sin((vx >> 1) * 0.58 + (vz >> 1) * 0.51 + seed) *
              Math.cos((vy >> 1) * 0.62 - (vx >> 1) * 0.39 + s * 1.3);
            if (d2 > 0.78 && gapWave > 0.42) continue;
            if (d2 > 0.90 && (((vx >> 1) * 7 + (vy >> 1) * 13 + (vz >> 1) * 11) & 3) === 0) continue;

            // Vertical + sunlit radial gradient with 2-voxel cluster quantization for crisp painterly faces
            const sunBias = ny * 0.62 + horiz * 0.24 + (dx * 0.015 - dz * 0.010);
            const quantJitter =
              Math.sin((vx >> 1) * 0.62 + (vy >> 1) * 0.54 + (vz >> 1) * 0.70 + seed) * 0.14;
            const score = sunBias + quantJitter;

            let col = P.crimsonDeep;
            if (score < -0.26) col = P.burgundyShadow;
            else if (score < 0.04) col = P.crimsonDeep;
            else if (score < 0.32) col = P.scarletMid;
            else if (score < 0.56) col = P.vermilion;
            else if (score < 0.76) col = P.burntOrange;
            else col = P.goldenAmber;

            clampBox(g, vx, vy, vz, vx, vy, vz, col);
          }
        }
      }
    }
  }
}

export function build(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    loamDark: coarsePaint('ashlar', 0x3b2f26, 4),
    rockDark: coarsePaint('ashlar', 0x52575b, 4),
    rockMid: coarsePaint('ashlar', 0x6f7578, 4),
    mossDark: 0x3a5933,
    mossMid: 0x4f7841,
    mossBright: 0x6c9652,
    barkDark: coarsePaint('timber', 0x383230, 4),
    barkAsh: coarsePaint('timber', 0x524b47, 4),
    barkLichen: 0x7c8a79,
    burgundyShadow: 0x58131d,
    crimsonDeep: 0x871b22,
    scarletMid: 0xb92923,
    vermilion: 0xd74627,
    burntOrange: 0xe36e2c,
    goldenAmber: 0xf0ad3c,
    leafFallenGold: 0xe69732,
  };

  // =========================================================================
  // 1. GROUNDED MOSSY FOREST FLOOR, HIGHLAND BOULDERS & FALLEN LEAVES (y=0..16)
  // =========================================================================
  // Undulating grounded forest-floor mound (strictly y = 0 at base for zero LOD0/LOD1 drift)
  for (let z = 30; z <= 110; z += 1) {
    for (let x = 32; x <= 116; x += 1) {
      const dx = (x - CX) / 38;
      const dz = (z - CZ) / 36;
      const ang = Math.atan2(dz, dx);
      const rEdge = 1 + 0.12 * Math.sin(ang * 3 + 0.6) + 0.08 * Math.cos(ang * 5);
      const d = Math.hypot(dx, dz) / rEdge;
      if (d <= 1.0) {
        const topY = Math.max(2, Math.round(7 * (1 - d * d) + Math.sin(x * 0.15) * Math.cos(z * 0.15) * 1.1));
        clampBox(g, x, 0, z, x, Math.max(1, topY - 2), z, P.loamDark);
        const mossCol = (x + z) % 5 === 0 ? P.mossBright : d > 0.72 ? P.mossDark : P.mossMid;
        clampBox(g, x, Math.max(2, topY - 1), z, x, topY, z, mossCol);
      }
    }
  }

  // Three weathered mossy highland boulders gripped by the maple roots
  addMossyBoulder(g, 56, 6, 78, 12, 8.5, 10, P);
  addMossyBoulder(g, 89, 5, 62, 11, 7.5, 9.5, P);
  addMossyBoulder(g, 70, 4, 52, 9.5, 6.5, 8.5, P);

  // =========================================================================
  // 2. GNARLED MOSSY FLARED ROOTS & TWISTING DARK-ASH BARK TRUNK (y = 2..68)
  // =========================================================================
  // Five sinuous gnarled roots gripping down over the mossy boulders
  addTaperedLimb(g, [[CX, 16, CZ], [65, 13, 74], [56, 13, 78], [46, 7, 84], [40, 3, 88]], 5.5, 1.8, P, true);
  addTaperedLimb(g, [[CX, 16, CZ], [82, 12, 66], [90, 11, 61], [98, 6, 56], [104, 3, 52]], 5.2, 1.8, P, true);
  addTaperedLimb(g, [[CX, 15, CZ], [71, 11, 59], [69, 9, 51], [66, 5, 42]], 4.8, 1.6, P, true);
  addTaperedLimb(g, [[CX, 14, CZ], [80, 10, 81], [86, 6, 90], [92, 3, 96]], 4.5, 1.6, P, true);
  addTaperedLimb(g, [[CX, 14, CZ], [61, 10, 66], [51, 6, 60], [44, 3, 56]], 4.2, 1.5, P, true);

  // Graceful S-curved twisting dark-ash trunk rising from root flare (y = 8) to main crown fork (y = 66)
  addTaperedLimb(
    g,
    [
      [CX, 8, CZ],
      [76, 22, 72],
      [79, 38, 69],
      [75, 54, 67],
      [71, 68, 68],
    ],
    8.2,
    4.6,
    P,
    false
  );

  // =========================================================================
  // 3. SWEEPING PRIMARY & SECONDARY BOUGHS (y = 44..128)
  // =========================================================================
  // Bough 1 (Low dramatic west-southwest sweeping bough)
  addTaperedLimb(
    g,
    [
      [77, 44, 70],
      [60, 50, 76],
      [40, 56, 82],
      [25, 62, 85],
    ],
    4.0,
    1.6,
    P,
    true
  );
  addTaperedLimb(g, [[48, 54, 79], [38, 65, 64], [28, 72, 54]], 2.6, 1.3, P, false);

  // Bough 2 (Broad low-mid east sweeping bough)
  addTaperedLimb(
    g,
    [
      [77, 50, 68],
      [95, 56, 66],
      [112, 64, 65],
      [124, 72, 66],
    ],
    3.9,
    1.5,
    P,
    true
  );
  addTaperedLimb(g, [[98, 58, 66], [108, 68, 84], [116, 76, 94]], 2.5, 1.3, P, false);

  // Bough 3 (Mid-north sweeping bough)
  addTaperedLimb(
    g,
    [
      [75, 56, 67],
      [68, 68, 50],
      [61, 80, 34],
      [56, 86, 26],
    ],
    3.6,
    1.5,
    P,
    false
  );
  addTaperedLimb(g, [[66, 72, 46], [84, 82, 34], [96, 88, 30]], 2.4, 1.3, P, false);

  // Bough 4 (Mid-south arching bough)
  addTaperedLimb(
    g,
    [
      [74, 62, 68],
      [80, 74, 84],
      [86, 86, 100],
      [88, 92, 110],
    ],
    3.5,
    1.5,
    P,
    false
  );
  addTaperedLimb(g, [[81, 76, 86], [62, 86, 98], [52, 92, 106]], 2.3, 1.2, P, false);

  // Bough 5 (Upper sculptural crown leader dividing into terraced summit boughs)
  addTaperedLimb(
    g,
    [
      [71, 66, 68],
      [66, 86, 66],
      [68, 106, 68],
      [74, 124, 70],
    ],
    4.2,
    1.8,
    P,
    false
  );
  // Upper-west high bough
  addTaperedLimb(g, [[66, 90, 66], [48, 100, 64], [34, 108, 62]], 2.8, 1.3, P, false);
  // Upper-east high bough
  addTaperedLimb(g, [[69, 98, 68], [90, 106, 68], [108, 112, 66]], 2.7, 1.3, P, false);
  // Crown apex forks
  addTaperedLimb(g, [[70, 112, 68], [58, 124, 58]], 2.2, 1.2, P, false);
  addTaperedLimb(g, [[72, 114, 70], [88, 126, 78]], 2.2, 1.2, P, false);

  // =========================================================================
  // 4. TERRACED HORIZONTAL CRIMSON MAPLE FOLIAGE CLOUD-PADS (y = 56..140)
  // =========================================================================
  // Lower cascading tier (y = 60..80)
  addMapleCloudPad(g, 28, 66, 84, 21, 7.2, 18, P, 0.4);
  addMapleCloudPad(g, 32, 76, 54, 18, 6.5, 16, P, 1.3);
  addMapleCloudPad(g, 120, 74, 64, 21, 7.0, 18, P, 2.1);
  addMapleCloudPad(g, 112, 80, 92, 18, 6.5, 16, P, 3.0);

  // Mid airy terraced tier (y = 84..108)
  addMapleCloudPad(g, 58, 89, 28, 22, 7.5, 17, P, 0.9);
  addMapleCloudPad(g, 96, 91, 34, 20, 7.0, 17, P, 1.8);
  addMapleCloudPad(g, 88, 95, 108, 22, 7.5, 17, P, 2.7);
  addMapleCloudPad(g, 52, 95, 102, 19, 6.8, 16, P, 3.6);

  // Upper sweeping tier (y = 106..126)
  addMapleCloudPad(g, 38, 110, 62, 22, 7.6, 19, P, 1.1);
  addMapleCloudPad(g, 106, 114, 66, 22, 7.6, 19, P, 2.4);
  addMapleCloudPad(g, 74, 112, 46, 20, 7.0, 17, P, 3.2);
  addMapleCloudPad(g, 74, 114, 92, 20, 7.0, 17, P, 4.1);

  // Sculptural layered crown apex (y = 124..140)
  addMapleCloudPad(g, 60, 127, 60, 19, 7.2, 17, P, 0.5);
  addMapleCloudPad(g, 86, 130, 76, 21, 7.8, 18, P, 1.9);

  // =========================================================================
  // 5. SCATTERED FALLEN CRIMSON & GOLD MAPLE LEAVES ON MOSSY GROUND PAD
  // =========================================================================
  for (let z = 34; z <= 106; z += 4) {
    for (let x = 36; x <= 112; x += 4) {
      const hash = (x * 37 + z * 53) % 23;
      if (hash > 4) continue;
      // Drop leaf onto top exposed ground/boulder surface (y = 2..16)
      for (let y = 17; y >= 2; y -= 1) {
        if (g.get(x, y, z) && !g.get(x, y + 1, z)) {
          const leafCol =
            hash === 0
              ? P.crimsonDeep
              : hash === 1 || hash === 2
              ? P.scarletMid
              : hash === 3
              ? P.burntOrange
              : P.leafFallenGold;
          clampBox(g, x, y + 1, z, x + 1, y + 1, z + (hash % 2), leafCol);
          break;
        }
      }
    }
  }

  _w22aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (gr > r + 4 && gr > b + 4) return y <= 10 ? 'moss' : 'foliage';
    if (r > gr * 1.35 && r > b * 1.25 && r > 30 && y > 14) return 'foliage';
    if (r > gr + 22 && r > 115) return 'foliage';
    if (y <= 8 && r < 110 && gr < 105 && b < 95 && Math.abs(r - b) < 28) return 'stone';
    if (y <= 5 && r < 95 && gr < 80) return 'soil';
    return 'bark';
  });
  return finish(ITEM_ID, g, options, {
    spec,
    facadePlan,
    interiorMeta,
    kineticParts: Object.freeze([]),
    groundOffsetY: 0,
  });
}

export default build;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['flora', 'opt1']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([6.255,6.21,5.31]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([6.255,6.21,5.31]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt1',
  stiffness: 0.65,
  amplitudeM: 0.08,
  freqHz: 0.9,
  gustResponse: 0.85,
  phaseSeed: 948,
});


function _w22aRetagMatte(g, classify) {
  const matteIdx = g.materialKeys.indexOf('matte_voxel');
  if (matteIdx === -1) return;
  const matteId = matteIdx + 1;
  const oldKeys = g.materialKeys;
  const newKeys = [];
  const newIndex = new Map();
  const getNewId = (key) => {
    let id = newIndex.get(key);
    if (!id) {
      newKeys.push(key);
      id = newKeys.length;
      newIndex.set(key, id);
    }
    return id;
  };
  const { _strideY, _strideZ, cells } = g;
  for (let idx = 0; idx < cells.length; idx += 1) {
    const v = cells[idx];
    if (v === 0) continue;
    const oldId = (v >>> 24) & 0xff;
    const rgb = v & 0xffffff;
    let key;
    if (oldId === matteId) {
      const y = (idx / _strideY) | 0;
      const rem = idx - y * _strideY;
      const z = (rem / _strideZ) | 0;
      const x = rem - z * _strideZ;
      key = classify(x, y, z, (rgb >>> 16) & 255, (rgb >>> 8) & 255, rgb & 255);
    } else {
      key = oldKeys[oldId - 1] || 'stone';
    }
    cells[idx] = ((getNewId(key) << 24) | rgb) >>> 0;
  }
  g.materialKeys = newKeys.length > 0 ? newKeys : ['stone'];
  g._matIndexByKey = new Map(g.materialKeys.map((k, i) => [k, i + 1]));
}
