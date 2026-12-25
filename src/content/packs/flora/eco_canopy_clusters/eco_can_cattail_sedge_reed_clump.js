/**
 * @file src/content/packs/flora/eco_canopy_clusters/eco_can_cattail_sedge_reed_clump.js
 * Eco-Canopy Cluster: Cattail, Reed Stalk & Arching Sedge Grass Clump on a Dry Mud/Soil Hummock.
 * Strictly dryShell: true, zero static water, canonical material keys only.
 */

import { grid, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const VOXEL_SIZE = 0.0625;
const GRID_W = 48;
const GRID_H = 54;
const GRID_D = 48;

function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash3(x, y, z, seed = 67) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// 16-tone reed & sedge foliage palette (deep basal green -> emerald -> yellow-olive -> sunlit dry tips)
const FOLIAGE_TONES = [
  0x233b1d, 0x2b4723, 0x345329, 0x3d5f2f,
  0x466c35, 0x50783b, 0x5a8541, 0x659247,
  0x709e4e, 0x7caa55, 0x89b65c, 0x97c164,
  0x4c6e50, 0x5b7e5b, 0x8c8f4b, 0xa2a057,
];

// Velvety cattail spike palette (rendered with 'timber' canonical material)
const CATTAIL_TONES = [
  0x361e12, 0x422516, 0x4f2d1b, 0x5d3520,
  0x6b3e26, 0x77472d, 0x4a2a19,
];

// Dry mud/soil hummock palette
const SOIL_TONES = [
  0x34281d, 0x3e3023, 0x49392a, 0x554331,
  0x604c38, 0x6b5640, 0x473a2c, 0x524434,
];

// River pebbles & grit
const STONE_TONES = [0x585852, 0x676760, 0x75746b, 0x848278, 0x6c685e];

// Straw plumes, spike tips & dry fallen blades
const SAND_TONES = [0xb29a6d, 0xc0a97c, 0x9e875d, 0xccb68b, 0xa89268];

function pickFoliage(x, y, z, bias = 0) {
  const n = hash3(x, y, z, 131);
  const s = Math.max(0, Math.min(1, 0.35 + bias + (n - 0.5) * 0.28));
  return FOLIAGE_TONES[Math.min(FOLIAGE_TONES.length - 1, Math.floor(s * FOLIAGE_TONES.length))];
}

function pickSoil(x, y, z, hFrac) {
  const n = hash3(x, y, z, 223);
  const s = Math.max(0, Math.min(1, 0.25 + hFrac * 0.45 + (n - 0.5) * 0.3));
  return SOIL_TONES[Math.min(SOIL_TONES.length - 1, Math.floor(s * SOIL_TONES.length))];
}

function pickCattail(x, y, z, shadeBias = 0) {
  const n = hash3(x, y, z, 337);
  const s = Math.max(0, Math.min(1, 0.45 + shadeBias + (n - 0.5) * 0.35));
  return CATTAIL_TONES[Math.min(CATTAIL_TONES.length - 1, Math.floor(s * CATTAIL_TONES.length))];
}

export function build(opts = {}) {
  const g = grid(GRID_W, GRID_H, GRID_D, VOXEL_SIZE);
  const rng = makeRng(opts.seed ?? 20260702);
  const cx = 24;
  const cz = 24;

  // 1. Irregular dry mud/soil hummock grounded firmly at y = 0 (ZERO water!)
  for (let x = 7; x <= 41; x++) {
    for (let z = 7; z <= 41; z++) {
      const dx = (x - cx) / 14.5;
      const dz = (z - cz) / 13.5;
      const d = dx * dx + dz * dz;
      const lobe = Math.sin(x * 0.32 + z * 0.19) * 0.16 + Math.cos(x * 0.21 - z * 0.28) * 0.13;
      if (d + lobe > 1.0) continue;

      const edge = Math.max(0, 1 - (d + lobe));
      const bump = Math.sin(x * 0.45) * Math.cos(z * 0.42) * 0.7;
      const h = Math.max(1, Math.round(edge * 6.5 + bump * edge + 0.8));

      for (let y = 0; y <= Math.min(8, h); y++) {
        const isGrit = y === h && hash3(x, y, z, 419) > 0.82 && d > 0.35;
        if (isGrit) {
          g.set(x, y, z, SAND_TONES[Math.floor(hash3(x, y, z, 431) * SAND_TONES.length)], 'sand');
        } else {
          g.set(x, y, z, pickSoil(x, y, z, y / Math.max(1, h)), 'soil');
        }
      }
    }
  }

  // Embedded dry pebbles around the hummock edge
  const pebbles = [
    [15, 2, 29, 2.2, 1.4, 1.8],
    [32, 2, 18, 2.4, 1.5, 2.0],
    [29, 2, 33, 2.0, 1.3, 1.7],
    [17, 2, 16, 1.9, 1.2, 1.6],
    [24, 4, 24, 2.0, 1.4, 1.9],
  ];
  for (const [px, py, pz, rx, ry, rz] of pebbles) {
    for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx++) {
      for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
        for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz++) {
          if ((dx / rx) ** 2 + (dy / ry) ** 2 + (dz / rz) ** 2 <= 1.0) {
            const x = px + dx;
            const y = Math.max(0, py + dy);
            const z = pz + dz;
            if (g.inBounds(x, y, z)) {
              g.set(x, y, z, STONE_TONES[Math.floor(hash3(x, y, z, 503) * STONE_TONES.length)], 'stone');
            }
          }
        }
      }
    }
  }

  function findSurfaceY(x, z) {
    for (let y = 12; y >= 0; y--) {
      if (g.isSolid(x, y, z)) return y;
    }
    return 0;
  }

  // 2. Tall slender reed stalks with velvety brown cattail spikes (11 cattail stalks)
  const cattailCount = 11;
  for (let i = 0; i < cattailCount; i++) {
    const ang = (i / cattailCount) * Math.PI * 2 + (rng() - 0.5) * 0.35;
    const rad = 2.0 + rng() * 6.5;
    const bx = Math.round(cx + Math.cos(ang) * rad);
    const bz = Math.round(cz + Math.sin(ang) * rad);
    const by = findSurfaceY(bx, bz);
    const totalH = 26 + Math.floor(rng() * 16);
    const leanX = Math.cos(ang) * (1.2 + rng() * 2.8) + 1.2; // slight breeze toward +X
    const leanZ = Math.sin(ang) * (1.2 + rng() * 2.4);
    const mx = Math.round(bx + leanX * 0.45);
    const mz = Math.round(bz + leanZ * 0.45);
    const tx = Math.max(3, Math.min(GRID_W - 4, Math.round(bx + leanX)));
    const tz = Math.max(3, Math.min(GRID_D - 4, Math.round(bz + leanZ)));
    const topY = Math.min(GRID_H - 3, by + totalH);

    // Stalk
    strand(
      g,
      [[bx, by, bz], [mx, Math.round(by + totalH * 0.55), mz], [tx, topY, tz]],
      (x, y, z) => pickFoliage(x, y, z, (y - by) / totalH * 0.45),
      0,
      'foliage'
    );

    // Velvety cylindrical cattail spike (seated 4-8 voxels below stalk tip)
    const spikeTop = topY - 3 - Math.floor(rng() * 3);
    const spikeLen = 6 + Math.floor(rng() * 3);
    const spikeBot = Math.max(by + 12, spikeTop - spikeLen);
    for (let y = spikeBot; y <= spikeTop; y++) {
      const t = (y - by) / Math.max(1, topY - by);
      const sx = Math.max(2, Math.min(GRID_W - 3, Math.round(bx + leanX * t)));
      const sz = Math.max(2, Math.min(GRID_D - 3, Math.round(bz + leanZ * t)));
      // Taper ends of cattail head for organic velvety bulrush shape
      const endCap = y === spikeBot || y === spikeTop;
      const radCap = endCap ? 0 : 1;
      for (let dx = -radCap; dx <= radCap; dx++) {
        for (let dz = -radCap; dz <= radCap; dz++) {
          if (Math.abs(dx) + Math.abs(dz) <= 1) {
            const px = sx + dx;
            const pz = sz + dz;
            if (g.inBounds(px, y, pz)) {
              g.set(px, y, pz, pickCattail(px, y, pz, dx * 0.1 + (y - spikeBot) * 0.04), 'timber');
            }
          }
        }
      }
    }

    // Slender straw anther tip above spike
    for (let y = spikeTop + 1; y <= topY; y++) {
      const t = (y - by) / Math.max(1, topY - by);
      const sx = Math.max(2, Math.min(GRID_W - 3, Math.round(bx + leanX * t)));
      const sz = Math.max(2, Math.min(GRID_D - 3, Math.round(bz + leanZ * t)));
      if (g.inBounds(sx, y, sz)) {
        g.set(sx, y, sz, SAND_TONES[(y + i) % SAND_TONES.length], 'sand');
      }
    }

    // Two tall narrow clasping cattail leaves rising alongside the stalk
    for (let l = 0; l < 2; l++) {
      const lAng = ang + (l === 0 ? 1.1 : -1.1) + (rng() - 0.5) * 0.4;
      const lH = Math.round(totalH * (0.45 + rng() * 0.3));
      const lReach = 3 + rng() * 5;
      const lmx = Math.round(bx + Math.cos(lAng) * lReach * 0.45);
      const lmz = Math.round(bz + Math.sin(lAng) * lReach * 0.45);
      const lex = Math.max(2, Math.min(GRID_W - 3, Math.round(bx + Math.cos(lAng) * lReach)));
      const lez = Math.max(2, Math.min(GRID_D - 3, Math.round(bz + Math.sin(lAng) * lReach)));
      strand(
        g,
        [[bx, by, bz], [lmx, by + Math.round(lH * 0.72), lmz], [lex, by + lH, lez]],
        (x, y, z) => pickFoliage(x, y, z, (y - by) / Math.max(1, lH) * 0.38),
        0,
        'foliage'
      );
    }
  }

  // 3. Feathery reed stalks with golden-tan plumes (9 stalks)
  const reedCount = 9;
  for (let i = 0; i < reedCount; i++) {
    const ang = (i / reedCount) * Math.PI * 2 + 0.25 + (rng() - 0.5) * 0.3;
    const rad = 1.5 + rng() * 8.0;
    const bx = Math.round(cx + Math.cos(ang) * rad);
    const bz = Math.round(cz + Math.sin(ang) * rad);
    const by = findSurfaceY(bx, bz);
    const totalH = 21 + Math.floor(rng() * 14);
    const leanX = Math.cos(ang) * (2.5 + rng() * 3.5) + 1.8;
    const leanZ = Math.sin(ang) * (2.2 + rng() * 3.0);
    const mx = Math.round(bx + leanX * 0.42);
    const mz = Math.round(bz + leanZ * 0.42);
    const tx = Math.max(3, Math.min(GRID_W - 4, Math.round(bx + leanX)));
    const tz = Math.max(3, Math.min(GRID_D - 4, Math.round(bz + leanZ)));
    const topY = Math.min(GRID_H - 3, by + totalH);

    strand(
      g,
      [[bx, by, bz], [mx, Math.round(by + totalH * 0.55), mz], [tx, topY, tz]],
      (x, y, z) => pickFoliage(x, y, z, (y - by) / totalH * 0.5),
      0,
      'foliage'
    );

    // Golden-tan feathery reed plume
    for (let p = 0; p < 4; p++) {
      const pAng = ang + (rng() - 0.5) * 1.4;
      const py = topY - Math.floor(rng() * 3);
      const px = Math.max(2, Math.min(GRID_W - 3, Math.round(tx + Math.cos(pAng) * 1.4)));
      const pz = Math.max(2, Math.min(GRID_D - 3, Math.round(tz + Math.sin(pAng) * 1.4)));
      strand(
        g,
        [[tx, py - 1, tz], [px, py + 1 + (p % 2), pz]],
        (x, y, z) => SAND_TONES[Math.floor(hash3(x, y, z, 607) * SAND_TONES.length)],
        0,
        'sand'
      );
    }
  }

  // 4. Dense fan of arching sedge grass blades around the dry hummock perimeter
  const sedgeCount = 38;
  for (let i = 0; i < sedgeCount; i++) {
    const ang = (i / sedgeCount) * Math.PI * 2 + (rng() - 0.5) * 0.25;
    const rad = 3.5 + rng() * 7.8;
    const bx = Math.round(cx + Math.cos(ang) * rad);
    const bz = Math.round(cz + Math.sin(ang) * rad);
    const by = findSurfaceY(bx, bz);
    if (by <= 0) continue;

    const bladeH = 7 + Math.floor(rng() * 11);
    const reach = 4 + rng() * 6.5;
    const p1x = Math.round(bx + Math.cos(ang) * reach * 0.45);
    const p1z = Math.round(bz + Math.sin(ang) * reach * 0.45);
    const p2x = Math.max(2, Math.min(GRID_W - 3, Math.round(bx + Math.cos(ang) * reach)));
    const p2z = Math.max(2, Math.min(GRID_D - 3, Math.round(bz + Math.sin(ang) * reach)));
    const isDryBlade = rng() > 0.8;

    strand(
      g,
      [
        [bx, by, bz],
        [p1x, by + Math.round(bladeH * 0.85), p1z],
        [p2x, by + Math.round(bladeH * 0.42), p2z],
      ],
      (x, y, z) => isDryBlade
        ? SAND_TONES[Math.floor(hash3(x, y, z, 709) * SAND_TONES.length)]
        : pickFoliage(x, y, z, (y - by) / Math.max(1, bladeH) * 0.42 - 0.05),
      0,
      isDryBlade ? 'sand' : 'foliage'
    );
  }

  // 5. Three short fallen dry reed stems resting on the hummock
  const fallen = [
    [[18, 4, 26], [22, 5, 29], [26, 4, 31]],
    [[25, 5, 19], [29, 4, 21], [32, 3, 24]],
    [[19, 3, 19], [22, 4, 17], [25, 3, 15]],
  ];
  for (const pts of fallen) {
    const p0 = [pts[0][0], findSurfaceY(pts[0][0], pts[0][2]), pts[0][2]];
    const p1 = [pts[1][0], findSurfaceY(pts[1][0], pts[1][2]) + 1, pts[1][2]];
    const p2 = [pts[2][0], findSurfaceY(pts[2][0], pts[2][2]), pts[2][2]];
    strand(g, [p0, p1, p2], (x, y, z) => SAND_TONES[Math.floor(hash3(x, y, z, 811) * SAND_TONES.length)], 0, 'sand');
  }

  g.pruneFloatingVoxels();

  return finish(entry.id, g, opts, {
    dryShell: true,
    fluidContainers: [],
    fluidSources: [],
  });
}

export const entry = {
  id: 'eco_can_cattail_sedge_reed_clump',
  name: 'Cattail Sedge Reed Clump',
  nameZh: '干岸香蒲芦苇莎草簇',
  category: 'flora',
  subGroup: 'riparian',
  voxelSizeMeters: VOXEL_SIZE,
  dryShell: true,
  fluidContainers: [],
  fluidSources: [],
  build,
};

export default entry;
