/**
 * @file src/content/packs/flora/wilderness_botanical_patches_and_hedges/botanicalsCanyonAndMire.js
 * Two museum-grade ecological botanical ground-cover clusters:
 *   4. `bot_canyon_pricklypear_agave_patch` (`amber_canyon_badlands`)
 *   5. `bot_mistfen_pitcherplant_firefly_hummock` (`mistfen_willow_mire`)
 *
 * Pure data only: zero Three.js imports, zero static fluids, zero fallback solids,
 * strict 6-connectivity (`rawPruned === 0`), grounded at y = 0 on LOD0 & LOD1,
 * dry hollowed pitcher cavities, even-aligned 2x2x2 emissive_rune spore-buds.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  bridgeLine,
  clamp,
  drawTube,
  evalCatmullRom,
  finalizeBotanicalGrid,
  findSurfaceY,
  hash2,
  hash3,
  lerp,
  pick,
  safeSet,
  stampEllipsoid,
  stampEvenBlock2,
  stampFlowerHead,
  stampMossTuft,
  stampNaturalRock,
} from './botanicalHelpers.js';

export const PRICKLYPEAR_AGAVE_ID = 'bot_canyon_pricklypear_agave_patch';
export const PITCHERPLANT_HUMMOCK_ID = 'bot_mistfen_pitcherplant_firefly_hummock';

// ============================================================================
// 4. Canyon Prickly-Pear & Agave Patch (`amber_canyon_badlands`)
//    Warm ochre terracotta sandstone slab blooming with radiating blue-green
//    sculpted agave rosettes, segmented prickly-pear cactus pads tipped with
//    bright crimson-gold desert blossoms, ruby prickly fruits, and desert sage.
// ============================================================================

const CP_DIM_X = 70;
const CP_DIM_Y = 44;
const CP_DIM_Z = 66;
const CP_CX = 35;
const CP_CZ = 33;
const CP_MATS = ['ashlar', 'stone', 'sand', 'soil', 'timber', 'foliage', 'glaze', 'silk'];

const CP_SANDSTONE = [0x8b4628, 0xa85a32, 0xc4733e, 0xd98f54, 0xe8ab70];
const CP_IRONSTONE = [0x5c301e, 0x743e25, 0x8e4f2f];
const CP_SAND = [0xcf9b63, 0xdfad72, 0xebb980];
const CP_CLAY = [0x704229, 0x855033];
const CP_SAGE_WOOD = [0x6e6456, 0x847a6a, 0x9b9180];
const CP_SAGE_LEAF = [0x6b7f70, 0x7f9584, 0x96ab99, 0xaec1b0];
const CP_AGAVE = [0x24535a, 0x2f6a70, 0x3d8285, 0x529b9c, 0x6db3b0];
const CP_AGAVE_MARGIN = [0xc8d2bc, 0x7a3b2a];
const CP_PAD = [0x2c6138, 0x3a7a44, 0x4b9452, 0x62ac63];
const CP_TUNA_GLAZE = [0x8e1938, 0xb8244b, 0xd93a5e];
const CP_BLOSSOM_PETAL = [0xb31d32, 0xdd333c, 0xf25b3a, 0xf9a438, 0xfdd256];
const CP_BLOSSOM_CORE = [0xd48e20, 0xf4c63c, 0xfae67c];

const paintTerracottaStrata = paint('ashlar', 0xc2713c, { blockW: 9, courseH: 4, mortar: false, variance: 0.08 });
const paintSageBranch = paint('timber', 0x7c7262, { plane: 'xy', plankW: 3, plankLen: 12, variance: 0.08 });

function stampAgaveSword(g, cx, cy, cz, yaw, pitchStart, pitchEnd, length, maxW, maxT) {
  const steps = Math.max(16, Math.ceil(length * 2.0));
  const ca = Math.cos(yaw);
  const sa = Math.sin(yaw);
  const sideX = -sa;
  const sideZ = ca;
  let px = cx;
  let py = cy;
  let pz = cz;
  const stepLen = length / steps;
  let prev = [px, py, pz];

  for (let s = 0; s <= steps; s += 1) {
    const t = s / steps;
    const pitch = lerp(pitchStart, pitchEnd, Math.pow(t, 0.85));
    if (s > 0) {
      px += ca * Math.cos(pitch) * stepLen;
      py += Math.sin(pitch) * stepLen;
      pz += sa * Math.cos(pitch) * stepLen;
    }
    // Lanceolate thick succulent base tapering to a sharp mahogany terminal spine
    const wEnv = t < 0.25 ? lerp(0.85, 1.0, t / 0.25) : lerp(1.0, 0.14, Math.pow((t - 0.25) / 0.75, 1.05));
    const halfW = Math.max(0.75, maxW * wEnv);
    const thick = maxT * lerp(1.0, 0.45, t);
    const nx = -ca * Math.sin(pitch);
    const ny = Math.cos(pitch);
    const nz = -sa * Math.sin(pitch);
    const span = Math.ceil(halfW);

    for (let w = 0; w <= span; w += 1) {
      const wn = w / Math.max(1, halfW);
      if (wn > 1.05) continue;
      for (const side of (w === 0 ? [1] : [-1, 1])) {
        const sw = w * side;
        // Gentle V-channel spoon concavity across succulent blade width
        const cup = wn * wn * 0.72;
        const isSpineTip = t > 0.90 && w === 0;
        const isToothMargin = wn > 0.78 && (s % 4 === 0);
        const isInnerHeart = t < 0.28 && wn < 0.45 && s > 2;
        const dCount = Math.max(0, Math.round(thick * (1 - wn * 0.55)));
        for (let d = -dCount; d <= dCount; d += 1) {
          const vx = Math.round(px + sideX * sw + nx * (d + cup));
          const vy = Math.round(py + ny * (d + cup));
          const vz = Math.round(pz + sideZ * sw + nz * (d + cup));
          if (!g.inBounds(vx, vy, vz)) continue;
          let col;
          let mat = 'foliage';
          if (isSpineTip) {
            col = CP_AGAVE_MARGIN[1];
            mat = 'timber';
          } else if (isToothMargin) {
            col = CP_AGAVE_MARGIN[0];
          } else if (isInnerHeart && d > 0) {
            col = pick(CP_AGAVE, 0.85);
            mat = 'glaze';
          } else {
            const band = clamp(0.18 + t * 0.56 + (d > 0 ? 0.14 : -0.10) + wn * 0.16, 0, 0.99);
            col = pick(CP_AGAVE, band);
          }
          g.set(vx, vy, vz, col, mat);
          if (w > 0) {
            const psw = sw - side;
            const pwn = Math.abs(psw) / Math.max(1, halfW);
            const pcup = pwn * pwn * 0.72;
            const ivx = Math.round(px + sideX * psw + nx * (d + pcup));
            const ivy = Math.round(py + ny * (d + pcup));
            const ivz = Math.round(pz + sideZ * psw + nz * (d + pcup));
            bridgeLine(g, [ivx, ivy, ivz], [vx, vy, vz], () => ({ color: col, mat }));
          }
        }
      }
    }
    bridgeLine(g, prev, [px, py, pz], () => ({
      color: t > 0.90 ? CP_AGAVE_MARGIN[1] : pick(CP_AGAVE, clamp(0.28 + t * 0.54, 0, 0.99)),
      mat: t > 0.90 ? 'timber' : 'foliage',
    }));
    prev = [px, py, pz];
  }
}

function stampCactusPad(g, cx, cy, cz, yaw, tilt, rx, ry, rz, seed) {
  const ca = Math.cos(yaw);
  const sa = Math.sin(yaw);
  const ct = Math.cos(tilt);
  const st = Math.sin(tilt);
  const span = Math.ceil(Math.max(rx, ry, rz) + 2);

  // Inverse world -> local rotation prevents diagonal holes and floating pad voxels!
  for (let wy = Math.round(cy - span); wy <= Math.round(cy + span); wy += 1) {
    if (wy < 0 || wy >= g.dimY) continue;
    const dy = wy - cy;
    for (let wz = Math.round(cz - span); wz <= Math.round(cz + span); wz += 1) {
      if (wz < 0 || wz >= g.dimZ) continue;
      const dz = wz - cz;
      for (let wx = Math.round(cx - span); wx <= Math.round(cx + span); wx += 1) {
        if (wx < 0 || wx >= g.dimX) continue;
        const dx = wx - cx;
        // Undo yaw around Y
        const tx = dx * ca + dz * sa;
        const lz = -dx * sa + dz * ca;
        // Undo tilt in X-Y plane
        const lx = tx * ct + dy * st;
        const ly = -tx * st + dy * ct;

        // Taper narrower at the base (-ly) for authentic obovate prickly-pear paddle shape
        const nyRaw = ly / ry;
        const baseNarrow = nyRaw < 0 ? lerp(0.56, 1.0, clamp(1 + nyRaw, 0, 1)) : 1.0;
        const nx = lx / (rx * baseNarrow);
        const nz = lz / rz;
        const d2 = nx * nx + nyRaw * nyRaw + nz * nz;
        if (d2 > 1.0) continue;

        const isSurface = Math.abs(nz) > 0.65 && d2 > 0.62;
        const isAreole = isSurface && Math.abs((Math.round(lx) + seed) % 3) === 0 && Math.abs((Math.round(ly) + 1) % 3) === 0;
        if (isAreole) {
          g.set(wx, wy, wz, CP_SAND[1], 'sand');
        } else {
          const shade = clamp(0.24 + (nyRaw + 0.6) * 0.42 + (hash3(wx, wy, wz, seed) - 0.5) * 0.16, 0, 0.99);
          g.set(wx, wy, wz, pick(CP_PAD, shade), 'foliage');
        }
      }
    }
  }
  const topTx = -ry * 0.85 * st;
  const topTy = ry * 0.85 * ct;
  return [cx + topTx * ca, cy + topTy, cz + topTx * sa];
}

export function buildCanyonPricklypearAgavePatch(opts = {}) {
  const g = new VoxelCraftGrid(CP_DIM_X, CP_DIM_Y, CP_DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: CP_MATS,
  });

  // 1) Stratified warm ochre terracotta sandstone mesa slab grounded cleanly at y = 0 (even minZ=8)
  for (let z = 8; z < CP_DIM_Z - 6; z += 1) {
    for (let x = 6; x < CP_DIM_X - 6; x += 1) {
      const dx = (x - CP_CX) / 27;
      const dz = (z - CP_CZ) / 25;
      const ang = Math.atan2(dz, dx);
      const mesaEdge = 1.0 + Math.sin(ang * 4 + 0.2) * 0.08 + Math.cos(ang * 3 - 0.7) * 0.07;
      const r = Math.hypot(dx, dz) / mesaEdge;
      if (r > 1.0) continue;

      // Stepped sedimentary sandstone terraces on rear-left (zero vertical cylinder wall!)
      const upperD = Math.hypot((x - (CP_CX - 6)) / 18, (z - (CP_CZ - 6)) / 16);
      const isUpper = upperD < 0.72;
      const isMid = upperD < 0.94;
      const slabH = isUpper ? 9 : (isMid ? 7 : (r < 0.82 ? 5 : (r < 0.92 ? 3 : 1)));
      const strataDrop = Math.floor(Math.sin(x * 0.19 + z * 0.15) * 0.65);
      const h = Math.max(1, slabH + strataDrop);

      for (let y = 0; y <= h; y += 1) {
        if (y === h && r > 0.74 && !isMid && hash2(Math.floor(x / 2), Math.floor(z / 2), 61) > 0.42) {
          g.set(x, y, z, pick(CP_SAND, hash3(x, y, z, 23)), 'sand');
        } else if (y === h && isUpper && upperD < 0.52 && hash2(Math.floor(x / 2), Math.floor(z / 2), 73) > 0.60) {
          g.set(x, y, z, pick(CP_CLAY, hash3(x, y, z, 37)), 'soil');
        } else if (y === 0 || (y === h && isMid && !isUpper && upperD > 0.86)) {
          g.set(x, y, z, pick(CP_IRONSTONE, clamp(0.28 + y / 12, 0, 0.99)), 'stone');
        } else {
          // Pure horizontal stratified terracotta courses across all faces
          const band = Math.sin(y * 0.95 + Math.sin((x + z) * 0.08) * 0.4) * 0.5 + 0.5;
          const col = band > 0.55 ? paintTerracottaStrata(x, y, z) : pick(CP_SANDSTONE, clamp(0.20 + band * 0.65, 0, 0.99));
          g.set(x, y, z, col, 'ashlar');
        }
      }
    }
  }

  // Scattered ironstone talus rock wedges framing slab steps
  const talus = [
    [CP_CX + 18, 2.5, CP_CZ + 13, 5.2, 3.2, 4.4, 17],
    [CP_CX - 21, 3.2, CP_CZ + 10, 5.6, 3.6, 4.6, 31],
    [CP_CX + 15, 2.8, CP_CZ - 16, 4.8, 3.4, 4.0, 47],
  ];
  for (const [rx, ry, rz, sx, sy, sz, seed] of talus) {
    stampNaturalRock(g, rx, ry, rz, sx, sy, sz, CP_IRONSTONE, null, { seed, flatTop: 0.45, mat: 'stone' });
  }

  // 2) Hero radiating blue-green sculpted Agave Rosette on lower front-right terrace
  const agX = CP_CX + 9;
  const agZ = CP_CZ + 5;
  const agY = findSurfaceY(g, agX, agZ, 16, 5);
  stampEllipsoid(g, agX, agY + 0.6, agZ, 5.2, 2.2, 5.2, (vx, vy, vz) => ({
    color: pick(CP_CLAY, hash3(vx, vy, vz, 19)),
    mat: 'soil',
  }));
  // Outer ring (8 long sweeping sculptural blue-green agave swords)
  for (let i = 0; i < 8; i += 1) {
    const yaw = (i / 8) * Math.PI * 2 + 0.15;
    stampAgaveSword(g, agX, agY + 1.4, agZ, yaw, 0.28, 0.04, 17.5, 2.3, 0.85);
  }
  // Mid ring (6 upward arching blades)
  for (let i = 0; i < 6; i += 1) {
    const yaw = (i / 6) * Math.PI * 2 + 0.55;
    stampAgaveSword(g, agX, agY + 2.0, agZ, yaw, 0.78, 0.34, 15.0, 2.1, 0.88);
  }
  // Inner steep ring (4 tall blades) + glossy central spear cone
  for (let i = 0; i < 4; i += 1) {
    const yaw = (i / 4) * Math.PI * 2 + 0.95;
    stampAgaveSword(g, agX, agY + 2.5, agZ, yaw, 1.18, 0.96, 12.8, 1.8, 0.85);
  }
  drawTube(g, [[agX, agY + 1, agZ], [agX, agY + 13, agZ]], 1.45, 0.8, (_vx, _vy, _vz, _dx, _dy, _dz, _r, t) => ({
    color: t > 0.88 ? CP_AGAVE_MARGIN[1] : pick(CP_AGAVE, clamp(0.45 + t * 0.48, 0, 0.99)),
    mat: t > 0.88 ? 'timber' : 'glaze',
  }), { steps: 12, minThick2: true });

  // Secondary pup agave rosette tucked in front-left crevice
  const pupX = CP_CX - 10;
  const pupZ = CP_CZ + 13;
  const pupY = findSurfaceY(g, pupX, pupZ, 16, 4);
  for (let i = 0; i < 6; i += 1) {
    const yaw = (i / 6) * Math.PI * 2 + 0.35;
    stampAgaveSword(g, pupX, pupY + 1.0, pupZ, yaw, 0.52, 0.25, 8.6, 1.8, 0.9);
  }
  for (let i = 0; i < 3; i += 1) {
    const yaw = (i / 3) * Math.PI * 2 + 0.85;
    stampAgaveSword(g, pupX, pupY + 1.4, pupZ, yaw, 1.05, 0.88, 7.2, 1.4, 0.85);
  }

  // 3) Segmented Prickly-Pear Cactus clusters (broad flat paddles readable from 3/4 + rear!)
  const cactusBaseX = CP_CX - 8;
  const cactusBaseZ = CP_CZ - 7;
  const cbY = findSurfaceY(g, cactusBaseX, cactusBaseZ, 18, 9);
  const padBase1 = stampCactusPad(g, cactusBaseX, cbY + 3.8, cactusBaseZ, 0.25, -0.08, 5.4, 5.6, 1.75, 11);
  // Two branching secondary pads
  const padL = stampCactusPad(g, padBase1[0] - 4.0, padBase1[1] + 2.8, padBase1[2] + 1.0, 0.65, -0.34, 4.6, 5.0, 1.6, 23);
  const padR = stampCactusPad(g, padBase1[0] + 3.8, padBase1[1] + 3.2, padBase1[2] - 1.5, -0.35, 0.30, 4.8, 5.2, 1.65, 37);
  // Third tier pad on right arm for tall striking silhouette
  const padTop = stampCactusPad(g, padR[0] + 1.5, padR[1] + 3.0, padR[2] + 0.6, 0.15, -0.14, 4.0, 4.4, 1.55, 53);

  // Secondary flanking prickly-pear cluster on lower-left terrace
  const cb2X = CP_CX + 3;
  const cb2Z = CP_CZ - 14;
  const cb2Y = findSurfaceY(g, cb2X, cb2Z, 18, 6);
  const padS1 = stampCactusPad(g, cb2X, cb2Y + 3.4, cb2Z, -0.55, 0.14, 4.2, 4.8, 1.65, 67);
  const padS2 = stampCactusPad(g, padS1[0] + 2.6, padS1[1] + 2.8, padS1[2] + 1.0, 0.65, 0.26, 3.6, 4.2, 1.5, 79);

  // Glossy ruby prickly-pear fruits (`glaze`) & bright crimson-gold desert blossoms (`silk`)
  const bloomSpots = [
    [padL[0] - 0.8, padL[1] + 1.6, padL[2], -0.2, 0.25],
    [padTop[0] + 0.4, padTop[1] + 1.4, padTop[2], 0.12, 0.22],
    [padTop[0] - 2.2, padTop[1] + 0.6, padTop[2] + 0.6, -0.28, 0.18],
    [padS2[0] + 0.5, padS2[1] + 1.4, padS2[2], 0.18, 0.26],
  ];
  for (let i = 0; i < bloomSpots.length; i += 1) {
    const [bx, by, bz, tx, tz] = bloomSpots[i];
    // Plump ruby tuna fruit collar directly under each blossom
    stampEllipsoid(g, bx, by - 0.8, bz, 1.35, 1.65, 1.35, (_vx, _vy, _vz, _nx, ny) => ({
      color: pick(CP_TUNA_GLAZE, clamp(0.25 + (ny + 0.5) * 0.55, 0, 0.99)),
      mat: 'glaze',
    }));
    stampFlowerHead(g, bx, by + 1.0, bz, 6, 3.8, {
      petalPal: CP_BLOSSOM_PETAL,
      centerPal: CP_BLOSSOM_CORE,
      petalMat: 'silk',
      centerMat: 'sand',
      petalWidth: 2.3,
      cupHeight: 0.42,
      yaw: i * 0.85,
      tiltX: tx,
      tiltZ: tz,
      thickCenter: 1.25,
      calyxColor: CP_TUNA_GLAZE[0],
      calyxMat: 'glaze',
    });
    // Ensure top blossom crown stays solidly 2x2 thick at odd voxel height for LOD1 survival
    if (i === 1) {
      const capY = Math.max(39, Math.round(by + 2.5));
      const oddY = capY % 2 === 0 ? capY + 1 : capY;
      bridgeLine(g, [bx, by + 1, bz], [bx, oddY, bz], () => ({ color: CP_BLOSSOM_PETAL[4], mat: 'silk' }));
      for (let yy = oddY - 1; yy <= oddY; yy += 1) {
        safeSet(g, bx, yy, bz, CP_BLOSSOM_PETAL[4], 'silk');
        safeSet(g, bx + 1, yy, bz, CP_BLOSSOM_PETAL[4], 'silk');
        safeSet(g, bx, yy, bz + 1, CP_BLOSSOM_PETAL[4], 'silk');
        safeSet(g, bx + 1, yy, bz + 1, CP_BLOSSOM_PETAL[4], 'silk');
      }
    }
  }
  // Extra glossy ruby fruits on left pad flank
  stampEllipsoid(g, padL[0] + 2.2, padL[1] + 0.4, padL[2] + 0.6, 1.25, 1.5, 1.25, () => ({
    color: CP_TUNA_GLAZE[1],
    mat: 'glaze',
  }));
  stampEllipsoid(g, padS1[0] - 2.0, padS1[1] + 0.4, padS1[2] - 0.4, 1.2, 1.45, 1.2, () => ({
    color: CP_TUNA_GLAZE[2],
    mat: 'glaze',
  }));

  // 4) Four gnarled dry desert sagebrush tufts softening slab corners including rear terrace
  const sageSpots = [
    [CP_CX - 18, CP_CZ - 1, 5.2, 13],
    [CP_CX + 16, CP_CZ - 7, 5.0, 29],
    [CP_CX - 1, CP_CZ + 15, 4.4, 43],
    [CP_CX - 11, CP_CZ - 17, 4.8, 59],
  ];
  for (const [sx, sz, h, seed] of sageSpots) {
    const sy = findSurfaceY(g, sx, sz, 16, 4);
    for (let b = 0; b < 3; b += 1) {
      const ba = seed * 0.4 + b * 2.1;
      const bx = sx + Math.cos(ba) * 3.0;
      const bz = sz + Math.sin(ba) * 3.0;
      drawTube(g, [
        [sx, sy - 1, sz],
        [sx + Math.cos(ba) * 1.4, sy + h * 0.55, sz + Math.sin(ba) * 1.4],
        [bx, sy + h, bz],
      ], 1.15, 0.75, (vx, vy, vz) => ({ color: paintSageBranch(vx, vy, vz), mat: 'timber' }), { steps: 12, minThick2: true });
      stampMossTuft(g, bx, sy + h + 0.6, bz, 3.2, 2.2, 3.0, CP_SAGE_LEAF, seed + b * 11, 'foliage');
    }
  }

  return finalizeBotanicalGrid(PRICKLYPEAR_AGAVE_ID, g, opts, 'amber_canyon_badlands');
}

// ============================================================================
// 5. Mistfen Pitcher-Plant & Firefly Hummock (`mistfen_willow_mire`)
//    Damp dark-peat bog tussock sprouting curved crimson-and-emerald giant
//    marsh pitcher-plants (`glaze` + `foliage`, dry hollowed urn throats!),
//    velvety cattail reeds, mossy fallen bogwood twig, and glowing golden-jade
//    marsh firefly spore-buds (`emissive_rune`, even 2x2x2 aligned for LOD1).
// ============================================================================

const PF_DIM_X = 68;
const PF_DIM_Y = 48;
const PF_DIM_Z = 66;
const PF_CX = 34;
const PF_CZ = 33;
const PF_MATS = ['soil', 'sand', 'stone', 'timber', 'endgrain', 'foliage', 'glaze', 'silk', 'emissive_rune'];

const PF_PEAT = [0x211912, 0x2c2218, 0x382c1f, 0x453727];
const PF_SILT = [0x605844, 0x706750, 0x524b3a];
const PF_STONE = [0x3d4843, 0x4e5b55, 0x627069];
const PF_BARK = [0x2a241b, 0x3a3125, 0x4b4030, 0x5d503c];
const PF_HEARTWOOD = [0x745636, 0x8f6b43, 0xa88052];
const PF_MOSS = [0x1e4423, 0x2b5d2f, 0x3b773c, 0x4e914a, 0x66aa58];
const PF_REED = [0x224f2c, 0x316b3b, 0x44884c, 0x5da25e];
const PF_CATTAIL_HEAD = [0x3a2016, 0x522e20, 0x6a3c29];
const PF_PITCHER_GREEN = [0x245a2d, 0x357d3b, 0x4fa04c, 0x76c05e];
const PF_PITCHER_CRIMSON = [0x5e1320, 0x871d2c, 0xb22b38, 0xd4494a, 0xee785a];
const PF_PITCHER_INNER = [0x210d12, 0x36141b];
const PF_SPORE_GLOW = [0x6ce892, 0xccf478, 0xfff096];

const paintBogLog = paint('timber', 0x453a2b, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.08 });

/**
 * Stamps a dramatic curved crimson-and-emerald giant marsh pitcher-plant with
 * bulbous lower belly, ribbed flared peristome rim, true DRY hollowed interior
 * throat (zero static water!), and arched hooded operculum lid.
 */
function stampPitcherPlant(g, bx, bz, height, leanX, leanZ, maxR, seed) {
  const baseY = findSurfaceY(g, bx, bz, 14, 4);
  const p0 = [bx, baseY - 1, bz];
  const p1 = [bx + leanX * 0.65, baseY + height * 0.35, bz + leanZ * 0.65];
  const p2 = [bx + leanX * 0.92, baseY + height * 0.72, bz + leanZ * 0.92];
  const p3 = [bx + leanX * 0.75, baseY + height, bz + leanZ * 0.75];

  const steps = 26;
  const mouthPts = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const p = evalCatmullRom([p0, p1, p2, p3], t);
    // Classic trumpet-belly silhouette: slim stem -> swollen belly at t=0.35 -> slight neck -> flared peristome mouth
    let r;
    if (t < 0.18) r = lerp(1.2, 2.0, t / 0.18);
    else if (t < 0.48) r = lerp(2.0, maxR, Math.sin(((t - 0.18) / 0.30) * Math.PI * 0.5));
    else if (t < 0.85) r = lerp(maxR, maxR * 0.84, (t - 0.48) / 0.37);
    else r = lerp(maxR * 0.84, maxR * 1.18, (t - 0.85) / 0.15);

    const ir = Math.ceil(r + 1.0);
    const hollow = t >= 0.55;
    for (let dy = -1; dy <= 1; dy += 1) {
      const vy = Math.round(p[1] + dy);
      if (vy < 0 || vy >= g.dimY) continue;
      for (let dz = -ir; dz <= ir; dz += 1) {
        const vz = Math.round(p[2] + dz);
        if (vz < 0 || vz >= g.dimZ) continue;
        for (let dx = -ir; dx <= ir; dx += 1) {
          const vx = Math.round(p[0] + dx);
          if (vx < 0 || vx >= g.dimX) continue;
          const dist = Math.hypot(dx, dz);
          if (dist > r + 0.15) continue;
          // Carve genuine dry hollow pitcher interior on upper 45%!
          if (hollow && dist < Math.max(0.8, r - 1.35)) {
            if (t < 0.90) g.set(vx, vy, vz, PF_PITCHER_INNER[0], 'soil');
            continue;
          }
          const ang = Math.atan2(dz, dx);
          const vein = Math.sin(ang * 6 + t * 5 + seed) * 0.5 + 0.5;
          const isPeristome = t >= 0.86;
          if (isPeristome) {
            // Glossy crimson-coral ribbed lip collar
            const rib = Math.sin(ang * 12 + seed) * 0.25;
            g.set(vx, vy, vz, pick(PF_PITCHER_CRIMSON, clamp(0.45 + rib + (t - 0.86) * 2.2, 0, 0.99)), 'glaze');
          } else if (t > 0.56) {
            // Upper smooth emerald-to-crimson venous transition (`glaze`)
            const crimsonT = clamp((t - 0.50) * 1.65 + vein * 0.22, 0, 0.99);
            g.set(vx, vy, vz, pick(PF_PITCHER_CRIMSON, crimsonT), 'glaze');
          } else {
            // Vibrant chartreuse-emerald bulbous belly with gentle venous ridges
            const greenT = clamp(0.18 + t * 1.15 + vein * 0.25, 0, 0.99);
            g.set(vx, vy, vz, pick(PF_PITCHER_GREEN, greenT), vein > 0.82 && t > 0.36 ? 'glaze' : 'foliage');
          }
        }
      }
    }
    if (i === steps) mouthPts.push(p);
  }

  // Hollow out the upper pitcher cavity strictly above base so it reads as an authentic dry pitcher urn!
  const top = mouthPts[0];
  for (let k = 0; k <= 5; k += 1) {
    const cy = Math.round(top[1] - k);
    for (let dz = -1; dz <= 1; dz += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        if (Math.hypot(dx, dz) <= Math.max(1.0, maxR - 1.65)) {
          g.clear(Math.round(top[0] + dx), cy, Math.round(top[2] + dz));
        }
      }
    }
  }

  // Curved overhanging crimson-emerald operculum hood lid raised clear above dry hollow mouth
  const backAng = Math.atan2(-leanZ, -leanX);
  const lidBase = [
    top[0] + Math.cos(backAng) * (maxR * 0.95),
    top[1] + 0.8,
    top[2] + Math.sin(backAng) * (maxR * 0.95),
  ];
  const lidMid = [
    top[0] + Math.cos(backAng) * (maxR * 0.65),
    top[1] + maxR * 1.55,
    top[2] + Math.sin(backAng) * (maxR * 0.65),
  ];
  const lidTip = [
    top[0] - Math.cos(backAng) * (maxR * 0.55),
    top[1] + maxR * 1.38,
    top[2] - Math.sin(backAng) * (maxR * 0.55),
  ];
  const sideX = -Math.sin(backAng);
  const sideZ = Math.cos(backAng);
  let prevLid = lidBase;
  for (let s = 0; s <= 12; s += 1) {
    const t = s / 12;
    const p = evalCatmullRom([lidBase, lidMid, lidTip], t);
    const halfW = maxR * 0.92 * Math.sin(Math.pow(t, 0.7) * Math.PI * 0.92 + 0.12);
    const span = Math.ceil(halfW);
    for (let w = 0; w <= span; w += 1) {
      const wn = w / Math.max(1, halfW);
      const lift = -wn * wn * 1.1;
      for (const side of (w === 0 ? [1] : [-1, 1])) {
        const sw = w * side;
        const vx = Math.round(p[0] + sideX * sw);
        const vy = Math.round(p[1] + lift);
        const vz = Math.round(p[2] + sideZ * sw);
        const col = wn > 0.72 || t > 0.68
          ? pick(PF_PITCHER_CRIMSON, clamp(0.4 + t * 0.45, 0, 0.99))
          : pick(PF_PITCHER_GREEN, clamp(0.32 + t * 0.45, 0, 0.99));
        const mat = wn > 0.55 ? 'glaze' : 'foliage';
        safeSet(g, vx, vy, vz, col, mat);
        safeSet(g, vx, vy + 1, vz, pick(PF_PITCHER_CRIMSON, clamp(0.55 + t * 0.35, 0, 0.99)), 'glaze');
        if (w > 0) {
          const psw = sw - side;
          const pwn = Math.abs(psw) / Math.max(1, halfW);
          const pvx = Math.round(p[0] + sideX * psw);
          const pvy = Math.round(p[1] - pwn * pwn * 1.1);
          const pvz = Math.round(p[2] + sideZ * psw);
          bridgeLine(g, [pvx, pvy, pvz], [vx, vy, vz], () => ({ color: col, mat }));
          bridgeLine(g, [pvx, pvy + 1, pvz], [vx, vy + 1, vz], () => ({ color: PF_PITCHER_CRIMSON[3], mat: 'glaze' }));
        }
      }
    }
    bridgeLine(g, prevLid, p, () => ({ color: PF_PITCHER_CRIMSON[2], mat: 'glaze' }));
    prevLid = p;
  }
}

export function buildMistfenPitcherplantFireflyHummock(opts = {}) {
  const g = new VoxelCraftGrid(PF_DIM_X, PF_DIM_Y, PF_DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: PF_MATS,
  });

  // 1) Damp dark-peat bog tussock mound grounded flat at y = 0 (ZERO static water!)
  for (let z = 6; z < PF_DIM_Z - 6; z += 1) {
    for (let x = 6; x < PF_DIM_X - 6; x += 1) {
      const dx = (x - PF_CX) / 26;
      const dz = (z - PF_CZ) / 25;
      const ang = Math.atan2(dz, dx);
      const tussock = 1.0 + Math.sin(ang * 3 - 0.5) * 0.12 + Math.cos(ang * 5 + 0.8) * 0.07;
      const r = Math.hypot(dx, dz) / tussock;
      if (r > 1.0) continue;

      const h = Math.max(1, Math.round(Math.pow(1 - r * r, 0.72) * 7.8 + Math.sin(x * 0.24 - z * 0.2) * 0.7));
      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          const patch = hash2(Math.floor(x / 2), Math.floor(z / 2), 83);
          if (r > 0.78 && patch > 0.48) {
            g.set(x, y, z, pick(PF_SILT, patch), 'sand');
          } else if (patch > 0.26) {
            g.set(x, y, z, pick(PF_MOSS, clamp(0.24 + (1 - r) * 0.44 + (patch - 0.5) * 0.26, 0, 0.99)), 'foliage');
          } else {
            g.set(x, y, z, pick(PF_PEAT, hash3(x, y, z, 31)), 'soil');
          }
        } else {
          g.set(x, y, z, pick(PF_PEAT, hash3(x, y, z, 41)), 'soil');
        }
      }
    }
  }

  // Embedded dark mossy bog stones bracing base perimeter
  const stones = [
    [PF_CX + 17, 2.2, PF_CZ + 11, 4.8, 3.0, 4.2, 13],
    [PF_CX - 18, 2.5, PF_CZ + 9, 5.0, 3.4, 4.4, 29],
    [PF_CX + 15, 2.4, PF_CZ - 14, 4.6, 3.2, 4.0, 43],
  ];
  for (const [rx, ry, rz, sx, sy, sz, seed] of stones) {
    stampNaturalRock(g, rx, ry, rz, sx, sy, sz, PF_STONE, PF_MOSS, { seed, mossThreshold: 0.35 });
  }

  // 2) Mossy fallen bogwood twig arcing across front-left tussock shoulder with warm cut endgrain ends
  const logPts = [
    [PF_CX - 21, findSurfaceY(g, PF_CX - 21, PF_CZ + 11, 12, 3) + 1.8, PF_CZ + 11],
    [PF_CX - 11, findSurfaceY(g, PF_CX - 11, PF_CZ + 14, 14, 5) + 2.0, PF_CZ + 14],
    [PF_CX - 1, findSurfaceY(g, PF_CX - 1, PF_CZ + 12, 14, 6) + 1.8, PF_CZ + 12],
    [PF_CX + 8, findSurfaceY(g, PF_CX + 8, PF_CZ + 13, 14, 4) + 1.4, PF_CZ + 13],
  ];
  const logSamples = drawTube(g, logPts, 2.3, 1.65, (vx, vy, vz, _dx, dy, _dz, _r, t) => {
    if (t < 0.08 || t > 0.92) {
      return { color: pick(PF_HEARTWOOD, clamp(0.3 + hash3(vx, vy, vz, 17) * 0.5, 0, 0.99)), mat: 'endgrain' };
    }
    if (dy > 0.9 && hash2(Math.floor(vx / 2), Math.floor(vz / 2), 67) > 0.38) {
      return { color: pick(PF_MOSS, 0.45 + hash2(vx, vz, 11) * 0.45), mat: 'foliage' };
    }
    return { color: paintBogLog(vx, vy, vz), mat: 'timber' };
  }, { steps: 24, minThick2: true });
  // Small stubbed side knot on log
  const knotPt = logSamples[9];
  drawTube(g, [knotPt, [knotPt[0] - 2, knotPt[1] + 4.5, knotPt[2] + 3.5]], 1.2, 0.75, (vx, vy, vz, _dx, _dy, _dz, _r, t) => ({
    color: t > 0.85 ? PF_HEARTWOOD[1] : pick(PF_BARK, 0.5),
    mat: t > 0.85 ? 'endgrain' : 'timber',
  }), { steps: 10, minThick2: true });

  // 3) Four gracefully fanned crimson-and-emerald giant marsh pitcher-plants!
  stampPitcherPlant(g, PF_CX - 6, PF_CZ + 2, 19, -9, 7, 4.0, 17);
  stampPitcherPlant(g, PF_CX + 6, PF_CZ + 4, 15, 9, 6, 3.6, 31);
  stampPitcherPlant(g, PF_CX - 11, PF_CZ - 5, 16, -7, -6, 3.4, 47);
  stampPitcherPlant(g, PF_CX + 2, PF_CZ - 7, 24, 3, -6, 4.4, 61);

  // 4) Tall cattail reed stalks set cleanly clear of the pitchers (`silk` velvety heads!)
  const cattails = [
    [PF_CX + 14, PF_CZ - 10, 32, 3.5, -2.5],
    [PF_CX + 17, PF_CZ - 4, 27, 4.0, 1.5],
    [PF_CX - 17, PF_CZ - 9, 28, -3.2, -2.5],
    [PF_CX + 16, PF_CZ + 4, 23, 3.5, 2.5],
    [PF_CX + 10, PF_CZ - 14, 25, 2.0, -3.5],
  ];
  for (let i = 0; i < cattails.length; i += 1) {
    const [cx, cz, h, lx, lz] = cattails[i];
    const sy = findSurfaceY(g, cx, cz, 14, 4);
    const pts = [
      [cx, sy - 1, cz],
      [cx + lx * 0.45, sy + h * 0.55, cz + lz * 0.45],
      [cx + lx, Math.min(PF_DIM_Y - 5, sy + h), cz + lz],
    ];
    const samples = drawTube(g, pts, 0.95, 0.85, (_vx, _vy, _vz, _dx, _dy, _dz, _r, t) => ({
      color: pick(PF_REED, clamp(0.22 + t * 0.62, 0, 0.99)),
      mat: 'foliage',
    }), { steps: 20, minThick2: true });

    // Velvety dark-cocoa cattail cylinder (`silk`) near upper 62%..88% of stalk
    for (let s = Math.floor(samples.length * 0.62); s <= Math.floor(samples.length * 0.88); s += 1) {
      const [px, py, pz] = samples[s];
      stampEllipsoid(g, px, py, pz, 1.55, 1.15, 1.55, () => ({
        color: pick(PF_CATTAIL_HEAD, clamp(0.25 + (s % 2) * 0.42, 0, 0.99)),
        mat: 'silk',
      }));
    }
    // Crisp 6-connected odd-aligned tip spike above cattail head (`driftPct.y = 0%`)
    const [tx, ty, tz] = samples[samples.length - 1];
    const itx = Math.round(tx);
    const ity = Math.round(ty);
    const itz = Math.round(tz);
    const capY = ity % 2 === 0 ? ity + 1 : ity;
    bridgeLine(g, [itx, ity - 1, itz], [itx, capY, itz], () => ({ color: PF_REED[3], mat: 'foliage' }));
    for (let y = Math.min(ity, capY - 1); y <= capY; y += 1) {
      safeSet(g, itx, y, itz, PF_REED[3], 'foliage');
      safeSet(g, itx + 1, y, itz, PF_REED[3], 'foliage');
    }
  }

  // Arching marsh sedge ribbon blades ringing the tussock crown
  for (let i = 0; i < 16; i += 1) {
    const yaw = i * 0.41 + 0.12;
    const rad = 11 + (i % 3) * 4.2;
    const rx = PF_CX + Math.cos(yaw) * rad;
    const rz = PF_CZ + Math.sin(yaw) * rad;
    const ry = findSurfaceY(g, rx, rz, 14, 3);
    if (ry <= 1) continue;
    const len = 7.0 + (i % 3) * 2.5;
    drawTube(g, [
      [rx, ry - 1, rz],
      [rx + Math.cos(yaw) * len * 0.45, ry + len * 0.95, rz + Math.sin(yaw) * len * 0.45],
      [rx + Math.cos(yaw) * len, ry + len * 0.55, rz + Math.sin(yaw) * len],
    ], 0.9, 0.7, (_vx, _vy, _vz, _dx, _dy, _dz, _r, t) => ({
      color: pick(PF_REED, clamp(0.18 + t * 0.68, 0, 0.99)),
      mat: 'foliage',
    }), { steps: 10, minThick2: false });
  }

  // 5) Glowing golden-jade marsh firefly spore-buds on arching stalks (even-aligned 2x2x2!)
  const sporeBuds = [
    [PF_CX - 13, PF_CZ + 14, 10, -2, 2], // springing by fallen mossy log
    [PF_CX - 2, PF_CZ + 13, 14, 1, 2],   // rising over fallen log center
    [PF_CX + 12, PF_CZ + 9, 13, 2, 1],
    [PF_CX - 14, PF_CZ + 2, 16, -3, 0],
    [PF_CX + 10, PF_CZ - 3, 21, 2, -1],
    [PF_CX - 5, PF_CZ - 13, 18, -1, -2],
    [PF_CX + 4, PF_CZ + 8, 12, 0, 2],
  ];
  for (let i = 0; i < sporeBuds.length; i += 1) {
    const [bx, bz, h, lx, lz] = sporeBuds[i];
    const sy = findSurfaceY(g, bx, bz, 16, 4);
    const tx = Math.floor((bx + lx) / 2) * 2;
    const ty = Math.floor((sy + h) / 2) * 2;
    const tz = Math.floor((bz + lz) / 2) * 2;
    drawTube(g, [
      [bx, sy - 1, bz],
      [lerp(bx, tx, 0.4), lerp(sy, ty, 0.58), lerp(bz, tz, 0.4)],
      [tx + 0.5, ty + 0.5, tz + 0.5],
    ], 0.95, 0.85, () => ({ color: PF_MOSS[3], mat: 'foliage' }), { steps: 14, minThick2: true });
    // Even-aligned 2x2x2 glowing firefly spore-bud capsule
    stampEvenBlock2(g, tx, ty, tz, PF_SPORE_GLOW[i % 2 === 0 ? 1 : 2], 'emissive_rune');
    // Subtle lower jade collar on y - 1
    safeSet(g, tx, ty - 1, tz, PF_SPORE_GLOW[0], 'foliage');
    safeSet(g, tx + 1, ty - 1, tz + 1, PF_SPORE_GLOW[0], 'foliage');
  }

  return finalizeBotanicalGrid(PITCHERPLANT_HUMMOCK_ID, g, opts, 'mistfen_willow_mire');
}
