/**
 * @file src/content/packs/flora/monumental_coral_reefs_and_kelp_groves/coralReefFloraB.js
 * Two glowing reef & subterranean darkriver botanical landmarks:
 *   4. `flr_reef_pearl_nautilus_shell_grotto` (`coastal_saltmarsh_harbor`, rarityTier: 3)
 *   5. `flr_darkriver_bioluminescent_brine_bloom` (`deepwell_salt_karst_darkriver`, rarityTier: 4)
 *
 * Pure data only: zero Three.js imports, zero static fluids, zero fallback solids,
 * drawCalls <= 8, grounded at y = 0 on LOD0 & LOD1, even 2x2x2 emissive_rune beacons.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  VOXEL_SIZE_METERS,
  bridgeLine,
  clamp,
  drawTube,
  finalizeCoralFloraGrid,
  findSurfaceY,
  hash2,
  hash3,
  lerp,
  pick,
  safeSet,
  stampBarnacleCluster,
  stampCaveLilyBloom,
  stampEllipsoid,
  stampEvenBlock2,
  stampFlutedClamValve,
  stampNautilusShell,
  stampReefRock,
  stampSeaFan,
} from './coralFloraHelpers.js';

export const PEARL_GROTTO_ID = 'flr_reef_pearl_nautilus_shell_grotto';
export const BRINE_BLOOM_ID = 'flr_darkriver_bioluminescent_brine_bloom';

// ============================================================================
// 4. Pearl Nautilus Shell Grotto (`coastal_saltmarsh_harbor`)
//    Giant sun-bleached fluted clam & spiral nautilus shell formation nestled
//    on sandy reef cobbles, cradling a glowing pearlescent moon-pearl orb
//    (`emissive_rune`) flanked by lacy rose-pink sea fans.
//    8 canonical solid material keys (<= 8 draw calls).
// ============================================================================

const PG_DIM_X = 88;
const PG_DIM_Y = 66;
const PG_DIM_Z = 80;
const PG_CX = 44;
const PG_CZ = 40;
const PG_MATS = ['sand', 'stone', 'ashlar', 'scale', 'silk', 'glaze', 'foliage', 'emissive_rune'];

const PG_SAND = [0xc4b38c, 0xd8c8a2, 0xeadcbe];
const PG_COBBLE = [0x6e6c64, 0x8e8b80, 0xaea99c, 0xcac4b6];
const PG_MOSS = [0x2a5f52, 0x3e7e6c, 0x5aa089];
const PG_CLAM_OUTER = [0x9f947f, 0xbcb19b, 0xd4cab5, 0xe8e1cf];
const PG_CLAM_INNER = [0xdfb0a8, 0xe8c9be, 0xf2e3d8, 0xf6efe6];
const PG_NAUT_STRIPE = [0x7c3e26, 0xa85836, 0xc97b4c];
const PG_NAUT_BODY = [0xc4b69d, 0xddd2bc, 0xeee6d6];
const PG_SEA_FAN = [0x8f2954, 0xbd4372, 0xe36e95, 0xf8a6be];
const PG_PEARL_GLOW = [0xa8ecfa, 0xd8f6ff, 0xffeef6];
const PG_NACRE = [0xc6e2ee, 0xe0d6ec, 0xf2e8e0];

const paintReefCobble = paint('ashlar', 0xa6a194, { blockW: 7, courseH: 4, mortar: false, variance: 0.08 });
const paintMantleSilk = paint('silk', 0xd696a4, { variance: 0.07 });

export function buildPearlNautilusShellGrotto(opts = {}) {
  const g = new VoxelCraftGrid(PG_DIM_X, PG_DIM_Y, PG_DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: PG_MATS,
  });

  // 1) Dry sandy reef cobble base (even min=8, odd max=79 X; even min=8, odd max=71 Z)
  for (let z = 8; z <= 71; z += 1) {
    for (let x = 8; x <= 79; x += 1) {
      const dx = (x - PG_CX) / 35;
      const dz = (z - PG_CZ) / 31;
      const ang = Math.atan2(dz, dx);
      const lobe = 1.0 + Math.sin(ang * 3 + 0.6) * 0.10 + Math.cos(ang * 4 - 0.5) * 0.07;
      const r = Math.hypot(dx, dz) / lobe;
      if (r > 1.0) continue;

      const rearRise = clamp(-(z - PG_CZ) * 0.10, -0.5, 4.5);
      const h = Math.max(1, Math.round(Math.pow(1 - r * r, 0.78) * 6.5 + rearRise * (1 - r * 0.7) + Math.sin(x * 0.2 - z * 0.16) * 0.5));

      for (let y = 0; y <= h; y += 1) {
        if (y === h) {
          const p = hash2(Math.floor(x / 2), Math.floor(z / 2), 29);
          if (p > 0.72 && r > 0.45) {
            g.set(x, y, z, pick(PG_MOSS, clamp(0.28 + p * 0.52, 0, 0.99)), 'foliage');
          } else if (p < 0.22 && r > 0.35) {
            g.set(x, y, z, paintReefCobble(x, y, z), 'ashlar');
          } else {
            g.set(x, y, z, pick(PG_SAND, clamp(0.25 + (1 - r) * 0.55 + (p - 0.5) * 0.25, 0, 0.99)), 'sand');
          }
        } else {
          g.set(x, y, z, pick(PG_COBBLE, clamp(0.2 + (y / 10) * 0.55, 0, 0.99)), 'stone');
        }
      }
    }
  }

  // Weathered bleached coastal cobbles anchoring the grotto rim
  const cobbles = [
    [PG_CX - 22, 3.5, PG_CZ - 10, 8.5, 5.8, 7.2, 13],
    [PG_CX + 23, 3.5, PG_CZ - 8, 8.0, 5.5, 6.8, 29],
    [PG_CX - 18, 2.5, PG_CZ + 15, 6.5, 3.8, 5.5, 43],
    [PG_CX + 18, 2.5, PG_CZ + 14, 6.2, 3.6, 5.2, 59],
  ];
  for (const [cx, cy, cz, rx, ry, rz, seed] of cobbles) {
    stampReefRock(g, cx, cy, cz, rx, ry, rz, PG_COBBLE, PG_MOSS, {
      seed, mat: 'stone', capMat: 'foliage', capThresh: 0.58, terraceSteps: 2, paintFn: paintReefCobble,
    });
  }

  // 2) Towering sun-bleached fluted giant Tridacna clam valves opening proudly toward +Z FRONT!
  const clamHingeX = PG_CX - 2;
  const clamHingeZ = PG_CZ - 10;
  // Upper cathedral valve rising dramatically behind the moon-pearl facing +Z (odd maxY=43 for 0.00% drift)
  stampFlutedClamValve(g, [clamHingeX, 7, clamHingeZ], Math.PI * 0.5, -0.34, 33, 3.8, PG_CLAM_OUTER, PG_CLAM_INNER, {
    fluteCount: 7,
  });
  // Lower cradling front valve sloping open toward viewer (+Z)
  stampFlutedClamValve(g, [clamHingeX, 7, clamHingeZ], Math.PI * 0.5, 1.38, 25, 3.2, PG_CLAM_OUTER, PG_CLAM_INNER, {
    fluteCount: 7,
  });

  // Solid sculpted shell hinge plinth anchoring clam cleanly to cobble mound
  stampEllipsoid(g, clamHingeX, 6, clamHingeZ - 2, 12, 5.8, 7.5, (_vx, _vy, _vz, _nx, ny) => ({
    color: pick(PG_CLAM_OUTER, clamp(0.28 + ny * 0.4, 0, 0.99)),
    mat: 'scale',
  }));

  // Velvety rose-peach mantle cushion cradling the moon-pearl orb
  const pearlX = clamHingeX;
  const pearlY = 14.5;
  const pearlZ = clamHingeZ + 8;
  stampEllipsoid(g, pearlX, 9.0, pearlZ, 8.6, 3.8, 7.8, (vx, vy, vz, nx, ny, nz) => {
    const r = Math.hypot(nx, nz);
    if (ny > 0.35 && r < 0.48) return null; // shallow nest pocket for orb
    return {
      color: paintMantleSilk(vx, vy, vz),
      mat: 'silk',
    };
  });

  // 3) Radiant pearlescent Moon-Pearl Orb (`emissive_rune` core + glossy nacre halo)
  stampEllipsoid(g, pearlX, pearlY, pearlZ, 5.8, 5.8, 5.8, (_vx, _vy, _vz, _nx, ny, _nz, d2) => {
    const isHalo = d2 > 0.72 && ny < -0.25;
    if (isHalo) return { color: pick(PG_NACRE, 0.55 + (1 - d2) * 0.4), mat: 'glaze' };
    return {
      color: pick(PG_PEARL_GLOW, clamp(0.25 + (ny + 0.5) * 0.46 + (1 - d2) * 0.35, 0, 0.99)),
      mat: 'emissive_rune',
    };
  });
  // Anchor pearl squarely into cushion via luminous nacre collar
  stampEllipsoid(g, pearlX, pearlY - 4.5, pearlZ, 5.0, 2.2, 5.0, (_vx, _vy, _vz, _nx, _ny, _nz, d2) => ({
    color: pick(PG_NACRE, clamp(0.45 + (1 - d2) * 0.4, 0, 0.99)),
    mat: 'glaze',
  }));
  // Explicit even-aligned glowing core blocks inside orb for crisp LOD1 survival
  stampEvenBlock2(g, pearlX, pearlY, pearlZ, PG_PEARL_GLOW[1], 'emissive_rune');
  stampEvenBlock2(g, pearlX - 2, pearlY, pearlZ, PG_PEARL_GLOW[2], 'emissive_rune');
  stampEvenBlock2(g, pearlX, pearlY + 2, pearlZ, PG_PEARL_GLOW[2], 'emissive_rune');

  // 4) Giant chambered spiral Nautilus shell showcasing its ribbed spiral coil in FRONT 3/4 (+X, +Z)!
  stampNautilusShell(g, [PG_CX + 18, 12.2, PG_CZ + 6], -0.28, 11.2, PG_NAUT_STRIPE, PG_NAUT_BODY);
  // Secondary smaller nautilus companion on the left foreground cobble
  stampNautilusShell(g, [PG_CX - 20, 7.6, PG_CZ + 12], 0.32, 6.2, PG_NAUT_STRIPE, PG_NAUT_BODY);

  // 5) Lacy rose-pink gorgonian sea fans flanking both sides of the pearl sanctuary
  stampSeaFan(g, [PG_CX - 24, findSurfaceY(g, PG_CX - 24, PG_CZ + 1, 20, 5), PG_CZ + 1], Math.PI * 0.42, 0.18, 24, 17, PG_SEA_FAN, { seed: 19, rays: 7 });
  stampSeaFan(g, [PG_CX + 24, findSurfaceY(g, PG_CX + 24, PG_CZ - 5, 20, 5), PG_CZ - 5], Math.PI * 0.56, 0.22, 22, 16, PG_SEA_FAN, { seed: 37, rays: 7 });
  stampSeaFan(g, [PG_CX + 11, findSurfaceY(g, PG_CX + 11, PG_CZ - 16, 20, 5), PG_CZ - 16], Math.PI * 0.48, 0.14, 18, 14, PG_SEA_FAN, { seed: 53, rays: 5 });

  // Barnacle accents clinging cleanly onto cobbles near clam hinge
  stampBarnacleCluster(g, PG_CX - 14, findSurfaceY(g, PG_CX - 14, PG_CZ - 16, 20, 4), PG_CZ - 16, 4, PG_NAUT_BODY, 0x45413b, 23);
  stampBarnacleCluster(g, PG_CX + 16, findSurfaceY(g, PG_CX + 16, PG_CZ - 15, 20, 4), PG_CZ - 15, 4, PG_NAUT_BODY, 0x45413b, 41);

  // Bridge clean even-odd X/Z base anchors for 0.00% LOD0->LOD1 drift & 1 component
  for (let x = 8; x <= 18; x += 1) {
    g.set(x, 0, PG_CZ, PG_COBBLE[1], 'stone');
    if (x <= 12) g.set(x, 1, PG_CZ, PG_COBBLE[1], 'stone');
  }
  for (let z = 8; z <= 18; z += 1) {
    g.set(PG_CX, 0, z, PG_COBBLE[1], 'stone');
    g.set(PG_CX + 1, 0, z, PG_COBBLE[1], 'stone');
    if (z <= 12) g.set(PG_CX, 1, z, PG_COBBLE[1], 'stone');
  }

  return finalizeCoralFloraGrid(PEARL_GROTTO_ID, g, opts, 'coastal_saltmarsh_harbor');
}

// ============================================================================
// 5. Bioluminescent Brine Bloom (`deepwell_salt_karst_darkriver`)
//    Subterranean salt-karst mineral column draped in crystalline salt-crust
//    shelves (`ice`/`glaze`, ZERO static water!) and luminous turquoise-indigo
//    cave-lily blooms (`emissive_rune`) lighting the darkriver shore.
//    8 canonical solid material keys (<= 8 draw calls).
// ============================================================================

const BB_DIM_X = 80;
const BB_DIM_Y = 96;
const BB_DIM_Z = 76;
const BB_CX = 40;
const BB_CZ = 38;
const BB_MATS = ['stone', 'ashlar', 'sand', 'ice', 'glaze', 'silk', 'foliage', 'emissive_rune'];

const BB_KARST_DARK = [0x232b36, 0x313d4a, 0x445363, 0x596a7a];
const BB_TRAVERTINE = [0x827764, 0xa2967e, 0xbfb39a, 0xd4c9b2];
const BB_SALT_GRIT = [0xc2d4dc, 0xd6e6ec, 0xe8f3f6];
const BB_HALITE_ICE = [0x9ec8d8, 0xbde0ec, 0xdcf1f7, 0xf0fafc];
const BB_MOSS_TEAL = [0x144545, 0x1e635f, 0x2c837a, 0x42a494];
const BB_LILY_INDIGO = [0x1a205c, 0x28358a, 0x3d51b8, 0x5b76d8];
const BB_LILY_TURQ = [0x148c9c, 0x23b5be, 0x45d6d4];
const BB_LILY_GLOW = [0x2ef0e8, 0x74fcf6, 0xccfffc];

const paintKarst = paint('ashlar', 0x3f4d5b, { blockW: 8, courseH: 6, mortar: false, variance: 0.08 });
const paintTravertine = paint('glaze', 0xb6a990, { variance: 0.08 });

function stampSaltShelf(g, cx, cy, cz, dirAng, rx, rz, thick, seed) {
  const ca = Math.cos(dirAng);
  const sa = Math.sin(dirAng);
  const irx = Math.ceil(rx + 2);
  const irz = Math.ceil(rz + 2);

  for (let dz = -irz; dz <= irz; dz += 1) {
    for (let dx = -irx; dx <= irx; dx += 1) {
      const u = dx * ca + dz * sa;
      const v = -dx * sa + dz * ca;
      if (u < -rx * 0.45) continue;
      const ang = Math.atan2(v, Math.max(0.2, u + rx * 0.25));
      const scallop = 1.0 + Math.sin(ang * 5 + seed) * 0.14 + Math.cos(ang * 8 - seed * 0.7) * 0.07;
      const effDist = Math.hypot(u / Math.max(1, rx), v / Math.max(1, rz));
      if (effDist > scallop) continue;

      const drop = effDist > 0.72 * scallop ? Math.round((effDist - 0.72 * scallop) * 14) : 0;
      const shelfTop = Math.round(cy + (1 - effDist * 0.65) * 1.4);
      const bottom = Math.round(cy - thick * (1 - effDist * 0.55) - drop * 0.5);

      for (let vy = Math.max(1, bottom); vy <= shelfTop; vy += 1) {
        const vx = Math.round(cx + dx);
        const vz = Math.round(cz + dz);
        if (!g.inBounds(vx, vy, vz)) continue;
        if (vy === shelfTop) {
          if (effDist > 0.62 * scallop) {
            g.set(vx, vy, vz, pick(BB_HALITE_ICE, clamp(0.42 + hash2(vx, vz, seed) * 0.5, 0, 0.99)), 'ice');
          } else if (hash2(Math.floor(vx / 2), Math.floor(vz / 2), seed + 13) > 0.62) {
            g.set(vx, vy, vz, pick(BB_MOSS_TEAL, clamp(0.25 + (1 - effDist) * 0.6, 0, 0.99)), 'foliage');
          } else {
            g.set(vx, vy, vz, paintTravertine(vx, vy, vz), 'glaze');
          }
        } else {
          g.set(vx, vy, vz, pick(BB_TRAVERTINE, clamp(0.18 + ((vy - bottom) / Math.max(1, thick)) * 0.55, 0, 0.99)), 'ashlar');
        }
      }

      // Dry crystalline halite drip icicles along scalloped rim edge (2x2 thick where long)
      if (effDist > 0.80 * scallop && effDist < 0.96 * scallop && hash2(dx, dz, seed + 37) > 0.74) {
        const icicleLen = 2 + Math.round(hash2(dx, dz, seed + 53) * 4.5);
        const vx = Math.round(cx + dx);
        const vz = Math.round(cz + dz);
        for (let k = 1; k <= icicleLen; k += 1) {
          const vy = shelfTop - thick * 0.4 - k;
          if (vy < 4) break;
          safeSet(g, vx, vy, vz, pick(BB_HALITE_ICE, clamp(0.28 + (k / icicleLen) * 0.65, 0, 0.99)), 'ice');
          if (k < icicleLen - 1) {
            safeSet(g, vx + 1, vy, vz, pick(BB_HALITE_ICE, 0.62), 'ice');
          }
        }
      }
    }
  }
}

function stampHaliteCrystalSpire(g, bx, by, bz, dirX, dirZ, height, radius, seed) {
  const pts = [
    [bx, Math.max(0, by - 2), bz],
    [bx + dirX * height * 0.45, by + height * 0.52, bz + dirZ * height * 0.45],
    [bx + dirX * height * 0.88, by + height, bz + dirZ * height * 0.88],
  ];
  drawTube(g, pts, radius, Math.max(0.95, radius * 0.35), (_vx, _vy, _vz, _dx, _dy, _dz, _r, t) => ({
    color: pick(BB_HALITE_ICE, clamp(0.18 + t * 0.78 + (hash2(_vx, _vz, seed) - 0.5) * 0.14, 0, 0.99)),
    mat: t > 0.85 ? 'emissive_rune' : 'ice',
  }), { steps: 16, fluteAmp: 0.35, fluteFreq: 6, minThick2: true });
}

export function buildBioluminescentBrineBloom(opts = {}) {
  const g = new VoxelCraftGrid(BB_DIM_X, BB_DIM_Y, BB_DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: BB_MATS,
  });

  // 1) Darkriver salt-karst mineral shore plinth (even min=8, odd max=71 X; even min=8, odd max=67 Z)
  for (let z = 8; z <= 67; z += 1) {
    for (let x = 8; x <= 71; x += 1) {
      const dx = (x - BB_CX) / 31;
      const dz = (z - BB_CZ) / 29;
      const ang = Math.atan2(dz, dx);
      const lobe = 1.0 + Math.sin(ang * 4 + 0.4) * 0.10 + Math.cos(ang * 3 - 0.5) * 0.08;
      const r = Math.hypot(dx, dz) / lobe;
      if (r > 1.0) continue;

      const h = Math.max(1, Math.round(Math.pow(1 - r * r, 0.68) * 11.5 + Math.sin(x * 0.22 + z * 0.18) * 0.65));
      for (let y = 0; y <= h; y += 1) {
        if (y === h && r > 0.62) {
          g.set(x, y, z, pick(BB_SALT_GRIT, hash2(Math.floor(x / 2), Math.floor(z / 2), 19)), 'sand');
        } else if (y === h && hash2(Math.floor(x / 2), Math.floor(z / 2), 43) > 0.64) {
          g.set(x, y, z, pick(BB_MOSS_TEAL, clamp(0.28 + (1 - r) * 0.5, 0, 0.99)), 'foliage');
        } else {
          g.set(x, y, z, y >= 4 ? paintKarst(x, y, z) : pick(BB_KARST_DARK, clamp(0.2 + y / 14, 0, 0.99)), y >= 4 ? 'ashlar' : 'stone');
        }
      }
    }
  }

  // 2) Fluted soaring karst stalagmitic mineral column
  const colPts = [
    [BB_CX - 1, 2, BB_CZ - 1],
    [BB_CX - 3, 28, BB_CZ - 3],
    [BB_CX + 1, 56, BB_CZ + 1],
    [BB_CX - 1, 79, BB_CZ - 1],
  ];
  drawTube(g, colPts, 11.5, 5.2, (vx, vy, vz, _dx, _dy, _dz, _r, t) => {
    const ang = Math.atan2(vz - BB_CZ, vx - BB_CX);
    const seep = Math.sin(ang * 5 + Math.sin(vy * 0.12) * 0.9) + Math.cos(ang * 3 - vy * 0.05) * 0.35;
    if (seep > 0.92 && t > 0.08 && t < 0.86) {
      return { color: pick(BB_HALITE_ICE, clamp(0.32 + t * 0.48, 0, 0.99)), mat: 'ice' };
    }
    return {
      color: t > 0.32 ? paintKarst(vx, vy, vz) : pick(BB_KARST_DARK, clamp(0.18 + t * 0.62, 0, 0.99)),
      mat: t > 0.32 ? 'ashlar' : 'stone',
    };
  }, {
    steps: 64,
    fluteAmp: 1.9,
    fluteFreq: 7,
    fluteTwist: 0.08,
    radiusFn: (t) => {
      if (t < 0.25) return lerp(12.2, 8.8, t / 0.25);
      if (t < 0.68) return lerp(8.8, 6.2, (t - 0.25) / 0.43);
      return lerp(6.2, 4.4, (t - 0.68) / 0.32);
    },
    minThick2: true,
  });

  // 3) Cascading scalloped travertine & crystalline salt-crust shelf tiers
  const shelves = [
    [BB_CX + 4, 24, BB_CZ + 6, 0.55, 18, 13, 3.8, 11],
    [BB_CX - 7, 36, BB_CZ + 5, 2.35, 17, 12, 3.5, 23],
    [BB_CX + 2, 48, BB_CZ - 7, -1.35, 16, 12, 3.4, 37],
    [BB_CX - 6, 58, BB_CZ + 1, 1.55, 14, 11, 3.0, 53],
    [BB_CX + 2, 68, BB_CZ + 3, 0.25, 12, 10, 2.8, 67],
  ];
  for (const [sx, sy, sz, ang, rx, rz, thick, seed] of shelves) {
    stampSaltShelf(g, sx, sy, sz, ang, rx, rz, thick, seed);
  }

  // 4) Erupting halite crystal prism spires around the mineral plinth
  const spires = [
    [BB_CX - 18, 6, BB_CZ + 8, -0.35, 0.22, 17, 2.8, 13],
    [BB_CX + 18, 6, BB_CZ - 9, 0.36, -0.22, 16, 2.6, 29],
    [BB_CX + 14, 5, BB_CZ + 15, 0.28, 0.32, 12, 2.3, 41],
    [BB_CX - 16, 5, BB_CZ - 14, -0.30, -0.26, 14, 2.5, 59],
  ];
  for (const [sx, sy, sz, dx, dz, h, r, seed] of spires) {
    stampHaliteCrystalSpire(g, sx, sy, sz, dx, dz, h, r, seed);
  }

  // 5) Five monumental glowing turquoise-indigo cave-lily blooms rising on arching stems!
  const lilies = [
    // [stemBase, bloomPos, tiltX, tiltZ, petalLen, yaw]
    [[BB_CX - 1, 76, BB_CZ - 1], [BB_CX - 1, 82, BB_CZ], 0.08, 0.14, 10.5, 0.2],
    [[BB_CX + 10, 25, BB_CZ + 11], [BB_CX + 18, 33, BB_CZ + 17], 0.42, 0.36, 9.2, 0.7],
    [[BB_CX - 14, 37, BB_CZ + 9], [BB_CX - 22, 46, BB_CZ + 13], -0.45, 0.28, 9.0, 1.3],
    [[BB_CX + 6, 49, BB_CZ - 13], [BB_CX + 13, 57, BB_CZ - 19], 0.34, -0.42, 8.6, 2.1],
    [[BB_CX - 10, 59, BB_CZ + 4], [BB_CX - 18, 67, BB_CZ + 8], -0.36, 0.22, 8.2, 2.8],
  ];
  for (let i = 0; i < lilies.length; i += 1) {
    const [b0, b1, tx, tz, pLen, yaw] = lilies[i];
    const mid = [lerp(b0[0], b1[0], 0.45), lerp(b0[1], b1[1], 0.65) + 1.5, lerp(b0[2], b1[2], 0.45)];
    drawTube(g, [b0, mid, b1], 2.0, 1.4, (_vx, _vy, _vz, _dx, _dy, _dz, _r, t) => ({
      color: pick(BB_MOSS_TEAL, clamp(0.28 + t * 0.62, 0, 0.99)),
      mat: 'foliage',
    }), { steps: 16, minThick2: true });
    stampCaveLilyBloom(g, b1, yaw, tx, tz, pLen, BB_LILY_INDIGO, BB_LILY_TURQ, BB_LILY_GLOW);
  }

  // Luminous top beacon crystal anchored squarely at odd maxY=89 with even-aligned 2x2x2 block
  stampEvenBlock2(g, BB_CX - 2, 88, BB_CZ, BB_LILY_GLOW[2], 'emissive_rune');
  bridgeLine(g, [BB_CX - 1, 82, BB_CZ], [BB_CX - 2, 88, BB_CZ], () => ({ color: BB_LILY_GLOW[1], mat: 'emissive_rune' }));

  // Graceful dark-teal arching brine-fronds strictly anchored into shelf & plinth surfaces (`rawPruned === 0`)
  const lowFrondY = findSurfaceY(g, BB_CX - 9, BB_CZ + 14, 18, 5);
  const frondSpecs = [
    [[BB_CX + 8, 25, BB_CZ + 8], [BB_CX + 20, 29, BB_CZ + 14], [BB_CX + 27, 23, BB_CZ + 18]],
    [[BB_CX - 10, 37, BB_CZ + 8], [BB_CX - 21, 41, BB_CZ + 14], [BB_CX - 26, 35, BB_CZ + 17]],
    [[BB_CX + 5, 49, BB_CZ - 10], [BB_CX + 16, 54, BB_CZ - 18], [BB_CX + 22, 48, BB_CZ - 21]],
    [[BB_CX - 9, lowFrondY, BB_CZ + 14], [BB_CX - 17, lowFrondY + 6, BB_CZ + 22], [BB_CX - 23, lowFrondY + 2, BB_CZ + 26]],
  ];
  for (const fPts of frondSpecs) {
    drawTube(g, fPts, 2.2, 1.35, (_vx, _vy, _vz, _dx, _dy, _dz, _r, t) => ({
      color: pick(BB_MOSS_TEAL, clamp(0.22 + t * 0.72, 0, 0.99)),
      mat: 'foliage',
    }), { steps: 18, minThick2: true });
  }

  // Luminous subterranean spore nodules grounded strictly onto shelf lips & plinth stone
  const lowGlowY = findSurfaceY(g, BB_CX - 12, BB_CZ + 12, 18, 5);
  const glowNodes = [
    [BB_CX + 14, 24, BB_CZ + 12],
    [BB_CX - 16, 36, BB_CZ + 10],
    [BB_CX + 8, 48, BB_CZ - 14],
    [BB_CX - 12, lowGlowY + 1, BB_CZ + 12],
  ];
  for (const [gx, gy, gz] of glowNodes) {
    const sy = findSurfaceY(g, gx, gz, gy + 4, Math.max(1, gy - 2));
    stampEvenBlock2(g, gx, gy, gz, BB_LILY_GLOW[1], 'emissive_rune');
    bridgeLine(g, [gx, sy, gz], [Math.floor(gx / 2) * 2, Math.floor(gy / 2) * 2, Math.floor(gz / 2) * 2], () => ({
      color: BB_LILY_TURQ[1],
      mat: 'glaze',
    }));
  }

  return finalizeCoralFloraGrid(BRINE_BLOOM_ID, g, opts, 'deepwell_salt_karst_darkriver');
}
