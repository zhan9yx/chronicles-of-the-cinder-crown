/**
 * @file src/content/packs/flora/fw_02_pond_lotus_bloom_patch.js
 * Skill 15 Mastercraft standalone flora module for FW-02 Seat 2:
 * `c5_flr_pond_lotus_leaf_bloom_patch`
 * (浅水碧绿荷叶与盛放粉荷群 / Shallow-Pond Emerald Lotus Pad and Pink Bloom Patch).
 *
 * Serene shallow-pond lotus patch:
 * - Grounded at y = 0 on a dry recessed pond mud and smooth river-pebble bed framed by
 *   mossy bank stones and arching aquatic reed tussocks (zero baked static water voxels;
 *   driven at runtime by `spec.waterBasin`, `interiorMeta.waterCavities`, and `waterFeatures`).
 * - Floating and upright cupped emerald lotus pads rising on slender curved stems with
 *   radial pale-jade veining, characteristic V-notch clefts, and ruffled margins.
 * - Layered multi-petal pink-and-cream lotus blossoms cradling golden seed pods, plus
 *   unopened rose-tipped lotus buds.
 */

import { finish, grid, paint, strand } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c5_flr_pond_lotus_leaf_bloom_patch';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.04; // <= 0.05m flora_and_landforms standard
const DIM_X = 124; // 4.96m
const DIM_Y = 72; // 2.88m
const DIM_Z = 116; // 4.64m

const CX = 62;
const CZ = 58;

const BED_VY = 4;
const LIP_VY = 14;
const WATER_VY = 10.5;

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

export const facadePlan = Object.freeze({
  a: 8,
  b: 115,
  c: 8,
  d: 107,
  grade: 0,
  plate: 56,
});

const POND_WATER_CAVITY = Object.freeze({
  id: 'shallow_lotus_pond_basin',
  kind: 'shallow_pond_basin',
  bedY: r4(BED_VY * VOXEL_SIZE),
  lipY: r4(LIP_VY * VOXEL_SIZE),
  surfaceY: r4(WATER_VY * VOXEL_SIZE),
  boundsVoxels: Object.freeze({ x0: 14, y0: BED_VY, z0: 14, x1: 109, y1: LIP_VY, z1: 101 }),
  min: localPos(14, BED_VY, 14),
  max: localPos(110, LIP_VY + 1, 102),
  liveShaderWater: true,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([r3(58 * VOXEL_SIZE)]),
  rooms: Object.freeze([]),
  stairs: Object.freeze([]),
  doors: Object.freeze([]),
  waterCavities: Object.freeze([POND_WATER_CAVITY]),
});

export const kineticMetadata = Object.freeze({
  swayProfile: 'gentle_pond_breeze',
  stemSwayAmplitudeRad: 0.045,
  stemSwayFrequencyHz: 0.32,
  reedSwayAmplitudeRad: 0.08,
  waterRippleAmplitudeM: 0.018,
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '浅水碧绿荷叶与盛放粉荷群',
  nameZh: '浅水碧绿荷叶与盛放粉荷群',
  nameEn: 'Shallow-Pond Emerald Lotus Pad and Pink Bloom Patch',
  lore: '苔石与芦苇丛环抱的浅水卵石淤泥池床，碧绿浮叶与挺水杯状大荷叶随风舒展，叶面辐射浅翠叶脉与波浪叶缘，数朵层瓣粉白荷花托起金黄莲蓬，间以含苞粉尖花蕾点缀水际。',
  category: 'flora',
  archetype: 'BiomeAndLandformBase',
  baseClass: 'BiomeAndLandformBase',
  polityId: 'kingdom_greyharbor_south',
  grade: 0,
  footprintW: r3(114 * VOXEL_SIZE),
  footprintD: r3(106 * VOXEL_SIZE),
  totalHeightM: r3(58 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: POND_WATER_CAVITY,
  tags: Object.freeze(['flora', 'lotus', 'pond', 'aquatic', 'blossom', 'landform']),
});

function measureOccupiedBounds(g) {
  let minVX = g.dimX;
  let minVY = g.dimY;
  let minVZ = g.dimZ;
  let maxVX = -1;
  let maxVY = -1;
  let maxVZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      for (let x = 0; x < g.dimX; x += 1) {
        if (!g.get(x, y, z)) continue;
        if (x < minVX) minVX = x;
        if (x > maxVX) maxVX = x;
        if (y < minVY) minVY = y;
        if (y > maxVY) maxVY = y;
        if (z < minVZ) minVZ = z;
        if (z > maxVZ) maxVZ = z;
      }
    }
  }
  return { minVX, minVY, minVZ, maxVX, maxVY, maxVZ };
}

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

function addMossyBankStone(g, cx, cy, cz, rx, ry, rz, P) {
  for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy += 1) {
    for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
      for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
        const vx = Math.round(cx + dx);
        const vy = Math.round(cy + dy);
        const vz = Math.round(cz + dz);
        if (vy < 0) continue;
        const n = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz);
        if (n <= 1 + 0.1 * Math.sin(vx * 0.3 + vz * 0.25)) {
          const isMoss = dy >= ry * 0.42 && (vx + vz) % 4 !== 0;
          const col = isMoss
            ? (vx + vz) % 3 === 0
              ? P.mossBright
              : P.mossMid
            : dy < 0
            ? P.bankRockDark
            : P.bankRockLight;
          clampBox(g, vx, vy, vz, vx, vy, vz, col);
        }
      }
    }
  }
}

function addLotusPad(g, cx, cy, cz, radius, P, opts = {}) {
  const { upright = false, tiltX = 0, tiltZ = 0, cleftAngle = 0.6, seed = 0 } = opts;
  // Slender stem rising from pond bed up to pad umbilical center
  const stemMidX = cx - tiltX * 4;
  const stemMidZ = cz - tiltZ * 4;
  strand(
    g,
    [
      [cx - tiltX * 2, BED_VY, cz - tiltZ * 2],
      [stemMidX, Math.round((BED_VY + cy) * 0.5), stemMidZ],
      [cx, cy, cz],
    ],
    P.stemGreen,
    0.75
  );

  const rCeil = Math.ceil(radius + 1);
  for (let dz = -rCeil; dz <= rCeil; dz += 1) {
    for (let dx = -rCeil; dx <= rCeil; dx += 1) {
      const dist = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      // Characteristic V-notch cleft on floating pads
      let diffAng = Math.abs(ang - cleftAngle);
      if (diffAng > Math.PI) diffAng = Math.PI * 2 - diffAng;
      if (!upright && diffAng < 0.24 && dist > 2.2) continue;

      const ruffle = 1 + 0.08 * Math.sin(ang * 7 + seed);
      if (dist > radius * ruffle) continue;

      const normR = dist / radius;
      // Cupped funnel lift for upright pads; gentle ruffled rim for floating pads
      const cupLift = upright
        ? normR * normR * 4.8 + Math.sin(ang * 6 + seed) * 0.9 * normR
        : normR > 0.78
        ? 1.1 + Math.sin(ang * 8 + seed) * 0.4
        : 0;
      const py = Math.round(cy + cupLift + dx * tiltX * 0.14 + dz * tiltZ * 0.14);

      // Radial pale-jade veining (8 veins radiating from umbilical center)
      const veinSignal = Math.abs(Math.sin(ang * 4 + seed * 0.5));
      const isVein = dist > 1.5 && dist < radius * 0.88 && veinSignal < 0.11;
      const isCenter = dist <= 1.8;
      const isMargin = normR >= 0.84;

      let col = P.lotusEmerald;
      if (isCenter) col = P.lotusVein;
      else if (isVein) col = P.lotusVein;
      else if (isMargin) col = P.lotusEdge;
      else if (upright && normR < 0.45) col = P.lotusDeep;

      clampBox(g, cx + dx, py, cz + dz, cx + dx, py, cz + dz, col);
      // Subtle darker underside thickness on upright pads
      if (upright && normR < 0.8) {
        clampBox(g, cx + dx, py - 1, cz + dz, cx + dx, py - 1, cz + dz, P.lotusUnder);
      }
    }
  }
}

function addLotusBloom(g, cx, cy, cz, scale, P, seed = 0) {
  // Graceful slender stem from pond bed to calyx base
  strand(
    g,
    [
      [cx + Math.round(Math.sin(seed) * 2), BED_VY, cz + Math.round(Math.cos(seed) * 2)],
      [cx + Math.round(Math.sin(seed) * 3), Math.round((BED_VY + cy) * 0.55), cz],
      [cx, cy - 1, cz],
    ],
    P.stemDark,
    0.8
  );

  // Green sepal calyx cup beneath flower
  clampBox(g, cx - 2, cy - 1, cz - 2, cx + 2, cy, cz + 2, P.lotusDeep);

  // Conical golden-yellow seed pod (receptacle) at flower heart
  for (let dy = 0; dy <= 3; dy += 1) {
    const r = 1.6 + dy * 0.45;
    const ri = Math.ceil(r);
    for (let dz = -ri; dz <= ri; dz += 1) {
      for (let dx = -ri; dx <= ri; dx += 1) {
        if (dx * dx + dz * dz <= r * r) {
          const isSeed = dy === 3 && (Math.abs(dx) + Math.abs(dz)) % 2 === 1;
          clampBox(g, cx + dx, cy + dy, cz + dz, cx + dx, cy + dy, cz + dz, isSeed ? P.podGreen : P.podGold);
        }
      }
    }
  }

  // Three concentric rings of cupped multi-petal lotus petals (outer, mid, inner)
  const rings = [
    { count: 8, rad: 6.2 * scale, lift: 2.2 * scale, spread: 1.0, offset: seed },
    { count: 7, rad: 4.8 * scale, lift: 4.4 * scale, spread: 0.78, offset: seed + 0.45 },
    { count: 5, rad: 3.2 * scale, lift: 5.6 * scale, spread: 0.55, offset: seed + 0.9 },
  ];
  for (const ring of rings) {
    for (let i = 0; i < ring.count; i += 1) {
      const ang = (i / ring.count) * Math.PI * 2 + ring.offset;
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);
      const perpX = -sinA;
      const perpZ = cosA;
      const steps = Math.max(5, Math.ceil(ring.rad * 1.4));
      for (let s = 1; s <= steps; s += 1) {
        const t = s / steps; // 0 at base, 1 at pointed petal tip
        const dist = 1.6 + t * ring.rad;
        const py = Math.round(cy + Math.sin(t * Math.PI * 0.65) * ring.lift + (t > 0.75 ? (t - 0.75) * 2.2 : 0));
        const halfW = Math.max(0.5, Math.sin(t * Math.PI) * 2.1 * scale);
        const wi = Math.ceil(halfW);
        // Petal color gradient: creamy ivory base -> blush pink -> deep rose-magenta tips
        const col =
          t < 0.28
            ? P.petalCream
            : t < 0.62
            ? P.petalBlush
            : t < 0.84
            ? P.petalPink
            : P.petalRoseTip;
        for (let w = -wi; w <= wi; w += 1) {
          if (Math.abs(w) <= halfW + 0.25) {
            const px = Math.round(cx + cosA * dist + perpX * w);
            const pz = Math.round(cz + sinA * dist + perpZ * w);
            clampBox(g, px, py, pz, px, py, pz, col);
          }
        }
      }
    }
  }
}

function addLotusBud(g, cx, cy, cz, P, seed = 0) {
  strand(
    g,
    [
      [cx, BED_VY, cz],
      [cx + Math.round(Math.cos(seed) * 2), Math.round((BED_VY + cy) * 0.5), cz + Math.round(Math.sin(seed) * 2)],
      [cx, cy, cz],
    ],
    P.stemGreen,
    0.7
  );
  // Teardrop closed rose-tipped lotus bud (height 9 voxels)
  for (let dy = 0; dy <= 8; dy += 1) {
    const t = dy / 8;
    const r = Math.sin(Math.pow(t, 0.72) * Math.PI) * 2.6;
    const ri = Math.max(0, Math.ceil(r));
    const col = dy <= 1 ? P.lotusDeep : dy <= 3 ? P.petalCream : dy <= 5 ? P.petalPink : P.petalRoseTip;
    for (let dz = -ri; dz <= ri; dz += 1) {
      for (let dx = -ri; dx <= ri; dx += 1) {
        if (dx * dx + dz * dz <= r * r + 0.2) {
          clampBox(g, cx + dx, cy + dy, cz + dz, cx + dx, cy + dy, cz + dz, col);
        }
      }
    }
  }
}

function addReedTussock(g, bx, bz, height, count, P, seed = 0) {
  for (let i = 0; i < count; i += 1) {
    const ang = (i / count) * Math.PI * 2 + seed;
    const h = Math.round(height * (0.72 + 0.28 * ((i * 7) % 5) / 4));
    const lean = 4 + (i % 4) * 2.2;
    const tx = bx + Math.round(Math.cos(ang) * lean);
    const tz = bz + Math.round(Math.sin(ang) * lean);
    const mx = bx + Math.round(Math.cos(ang) * lean * 0.42);
    const mz = bz + Math.round(Math.sin(ang) * lean * 0.42);
    strand(
      g,
      [
        [bx, 5, bz],
        [mx, Math.round(5 + h * 0.55), mz],
        [tx, 5 + h, tz],
      ],
      i % 2 === 0 ? P.reedGreen : P.reedSage,
      0.55
    );
    // Occasional velvet brown cattail spike on tallest reeds
    if (i % 3 === 0 && h >= 28) {
      clampBox(g, tx, 5 + h - 6, tz, tx + 1, 5 + h - 2, tz + 1, P.cattailBrown);
    }
  }
}

export function build(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    mudDark: coarsePaint('ashlar', 0x3b352c, 4),
    mudSilt: coarsePaint('ashlar', 0x524a3e, 4),
    pebbleGrey: 0x767b7e,
    pebbleTan: 0x8e8372,
    pebbleDark: 0x505559,
    bankRockDark: coarsePaint('ashlar', 0x555b5e, 4),
    bankRockLight: coarsePaint('ashlar', 0x747b7d, 4),
    mossMid: 0x4b743f,
    mossBright: 0x6c9651,
    stemGreen: 0x3e6b3a,
    stemDark: 0x2e542c,
    lotusEmerald: 0x2d7a47,
    lotusDeep: 0x215c36,
    lotusUnder: 0x1c4a2c,
    lotusEdge: 0x459454,
    lotusVein: 0x6fb368,
    petalCream: 0xf4eee4,
    petalBlush: 0xf4c4d0,
    petalPink: 0xe688a8,
    petalRoseTip: 0xc94d7a,
    podGold: 0xe6bc47,
    podGreen: 0x7ca651,
    reedGreen: 0x4d783d,
    reedSage: 0x759956,
    cattailBrown: 0x5c3824,
  };

  // =========================================================================
  // 1. DRY RECESSED SHALLOW POND MUD & SMOOTH RIVER-PEBBLE BED (y = 0..6)
  // =========================================================================
  // Grounded strictly at y = 0 (ZERO static flat water voxels!)
  for (let z = 6; z <= 109; z += 1) {
    for (let x = 6; x <= 117; x += 1) {
      const dx = (x - CX) / 54;
      const dz = (z - CZ) / 50;
      const ang = Math.atan2(dz, dx);
      const lobe = 1 + 0.08 * Math.sin(ang * 3 + 0.5) + 0.05 * Math.cos(ang * 5);
      const d = Math.hypot(dx, dz) / lobe;
      if (d <= 1.0) {
        // Recessed pond bed in center (y = 0..3), rising smoothly to low earthen shore lip (y = 0..9)
        const bankRise = d > 0.78 ? Math.round(((d - 0.78) / 0.22) * 7) : 0;
        const bedTop = 3 + bankRise;
        clampBox(g, x, 0, z, x, bedTop - 1, z, P.mudDark);
        clampBox(g, x, bedTop, z, x, bedTop, z, d > 0.85 ? P.mossMid : P.mudSilt);
      }
    }
  }

  // Smooth river pebbles scattered organically across the recessed dry pond bed (y = 4..5)
  for (let z = 20; z <= 96; z += 7) {
    for (let x = 20; x <= 104; x += 7) {
      const h = (x * 29 + z * 43) % 13;
      if (h > 4) continue;
      const dx = (x - CX) / 42;
      const dz = (z - CZ) / 38;
      if (dx * dx + dz * dz > 0.9) continue;
      const col = h === 0 ? P.pebbleDark : h <= 2 ? P.pebbleGrey : P.pebbleTan;
      clampBox(g, x - 2, 4, z - 1, x + 2, 5, z + 1, col);
      clampBox(g, x - 1, 5, z - 2, x + 1, 5, z + 2, col);
    }
  }

  // =========================================================================
  // 2. MOSSY BANK STONES & BANK-EDGE AQUATIC REED TUSSOCKS (y = 0..56)
  // =========================================================================
  const bankStones = [
    [20, 6, 30, 10, 7, 9],
    [34, 5, 18, 9, 6, 8],
    [92, 6, 20, 11, 8, 9],
    [106, 5, 36, 9, 6, 8],
    [18, 5, 82, 10, 7, 9],
    [32, 4, 96, 8, 5, 7],
    [102, 5, 92, 10, 6, 8],
  ];
  for (const [bx, by, bz, rx, ry, rz] of bankStones) {
    addMossyBankStone(g, bx, by, bz, rx, ry, rz, P);
  }

  // Arching bank-edge aquatic reeds & sedge grass tussocks
  addReedTussock(g, 22, 22, 46, 9, P, 0.3);
  addReedTussock(g, 98, 22, 50, 10, P, 1.4);
  addReedTussock(g, 20, 88, 38, 8, P, 2.5);
  addReedTussock(g, 104, 86, 42, 8, P, 3.6);

  // =========================================================================
  // 3. FLOATING & UPRIGHT EMERALD LOTUS PADS WITH RADIAL VEINING
  // =========================================================================
  // Floating emerald lotus pads resting cleanly on the water surface line (y = 11)
  addLotusPad(g, 42, 11, 44, 11.5, P, { upright: false, cleftAngle: 0.4, seed: 0.2 });
  addLotusPad(g, 78, 11, 40, 12.0, P, { upright: false, cleftAngle: 2.3, seed: 1.1 });
  addLotusPad(g, 60, 11, 74, 12.5, P, { upright: false, cleftAngle: -1.1, seed: 2.0 });
  addLotusPad(g, 88, 11, 72, 10.5, P, { upright: false, cleftAngle: 1.7, seed: 2.9 });
  addLotusPad(g, 36, 11, 70, 10.0, P, { upright: false, cleftAngle: -2.4, seed: 3.7 });
  addLotusPad(g, 62, 11, 30, 9.5, P, { upright: false, cleftAngle: 0.9, seed: 4.4 });
  addLotusPad(g, 52, 11, 58, 9.0, P, { upright: false, cleftAngle: -0.5, seed: 5.2 });

  // Upright cupped emerald lotus pads rising gracefully on slender stems (y = 24..42)
  addLotusPad(g, 46, 28, 52, 10.5, P, { upright: true, tiltX: -1.2, tiltZ: 0.6, seed: 0.8 });
  addLotusPad(g, 74, 34, 50, 11.5, P, { upright: true, tiltX: 1.1, tiltZ: -0.5, seed: 1.9 });
  addLotusPad(g, 58, 38, 42, 10.0, P, { upright: true, tiltX: -0.4, tiltZ: -1.0, seed: 2.7 });
  addLotusPad(g, 68, 26, 68, 9.8, P, { upright: true, tiltX: 0.9, tiltZ: 0.8, seed: 3.5 });
  addLotusPad(g, 44, 24, 66, 9.2, P, { upright: true, tiltX: -0.9, tiltZ: 0.7, seed: 4.1 });
  addLotusPad(g, 82, 30, 60, 9.5, P, { upright: true, tiltX: 1.0, tiltZ: 0.4, seed: 4.9 });

  // =========================================================================
  // 4. LAYERED MULTI-PETAL PINK LOTUS BLOSSOMS & UNOPENED ROSE-TIPPED BUDS
  // =========================================================================
  // Five full-bloom pink-and-cream lotus flowers with golden seed pods
  addLotusBloom(g, 60, 44, 54, 1.18, P, 0.2);
  addLotusBloom(g, 78, 38, 56, 1.05, P, 1.5);
  addLotusBloom(g, 44, 34, 58, 1.02, P, 2.8);
  addLotusBloom(g, 68, 30, 38, 0.96, P, 4.1);
  addLotusBloom(g, 54, 24, 74, 0.92, P, 5.0);

  // Four unopened rose-tipped lotus buds rising among the pads
  addLotusBud(g, 52, 36, 44, P, 0.6);
  addLotusBud(g, 72, 42, 62, P, 1.9);
  addLotusBud(g, 38, 26, 48, P, 3.2);
  addLotusBud(g, 86, 28, 48, P, 4.7);

  // =========================================================================
  // 5. RUNTIME SHADER `waterFeatures` USING STANDARD ARRAY VECTORS
  // =========================================================================
  const { minVX, minVY, minVZ, maxVX, maxVZ } = measureOccupiedBounds(g);
  const cx = (minVX + maxVX + 1) * 0.5;
  const cz = (minVZ + maxVZ + 1) * 0.5;
  const local = (x, y, z) =>
    Object.freeze([
      r4((x - cx) * VOXEL_SIZE),
      r4((y - minVY) * VOXEL_SIZE),
      r4((z - cz) * VOXEL_SIZE),
    ]);

  const waterFeatures = Object.freeze([
    Object.freeze({
      kind: 'surface',
      position: local(CX, WATER_VY, CZ),
      size: Object.freeze([r3(94 * VOXEL_SIZE), r3(86 * VOXEL_SIZE)]),
      rotation: Object.freeze([r4(-Math.PI * 0.5), 0, 0]),
      tint: 0x3b8e85,
      amplitude: 0.018,
      phase: 0,
    }),
  ]);

    _w23aAttachAndPrune26(g);
  _w23aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (r > gr + 20 && r > 145) return 'petal_blossom';
    if (r > 175 && gr > 145 && b < 95 && y > 8) return 'petal_blossom';
    if (y > 18 && r > 180 && gr > 155 && b > 130) return 'petal_blossom';
    if (gr > r + 6 && gr > b + 4) return 'foliage_leaf';
    if (b >= gr && gr >= r && b - r <= 35) return 'stone';
    if (Math.abs(r - b) < 20 && r > 70 && r < 150) return 'stone';
    return 'soil_loam';
  });
  return finish(ITEM_ID, g, options, {
    spec,
    facadePlan,
    interiorMeta,
    kineticMetadata,
    waterFeatures,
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
        sizeM: Object.freeze([4.36,2.24,4]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([4.36,2.24,4]),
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
  phaseSeed: 168,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'c5_flr_pond_lotus_leaf_bloom_patch_bed',
    kind: 'aquatic_flora_bed',
    closedShell: true,
    initialMass: 0,
    capacityLiters: 48.0,
    floorY: 0.045,
    rimY: 0.18,
    innerBoundsM: { min: [-0.85, 0.045, -0.85], max: [0.85, 0.18, 0.85] },
    fillPort: { localPos: [0, 0.18, 0], normal: [0, 1, 0], radiusM: 0.72 },
    pourPort: { localPos: [0.78, 0.18, 0], normal: [0.707, 0.707, 0], radiusM: 0.28 },
  }),
]);


function _w23aAttachAndPrune26(g) {
  const { dimX, dimY, dimZ, _strideY, _strideZ, cells } = g;
  const total = cells.length;
  const visited = new Uint8Array(total);
  const components = [];
  const queue = [];

  for (let i = 0; i < total; i += 1) {
    if (cells[i] === 0 || visited[i]) continue;
    visited[i] = 1;
    let head = 0;
    queue.length = 0;
    queue.push(i);
    let minY = dimY;
    while (head < queue.length) {
      const cur = queue[head++];
      const y = (cur / _strideY) | 0;
      if (y < minY) minY = y;
      const rem = cur - y * _strideY;
      const z = (rem / _strideZ) | 0;
      const x = rem - z * _strideZ;
      for (let dy = -1; dy <= 1; dy += 1) {
        const ny = y + dy;
        if (ny < 0 || ny >= dimY) continue;
        const yOff = ny * _strideY;
        for (let dz = -1; dz <= 1; dz += 1) {
          const nz = z + dz;
          if (nz < 0 || nz >= dimZ) continue;
          const yzOff = yOff + nz * _strideZ;
          for (let dx = -1; dx <= 1; dx += 1) {
            if (dx === 0 && dy === 0 && dz === 0) continue;
            const nx = x + dx;
            if (nx < 0 || nx >= dimX) continue;
            const ni = yzOff + nx;
            if (cells[ni] !== 0 && !visited[ni]) {
              visited[ni] = 1;
              queue.push(ni);
            }
          }
        }
      }
    }
    components.push({ size: queue.length, minY, cells: queue.slice() });
  }

  if (components.length <= 1) return;
  let mainIdx = 0;
  for (let c = 1; c < components.length; c += 1) {
    if (components[c].size > components[mainIdx].size) mainIdx = c;
  }

  const isMain = new Uint8Array(total);
  for (const idx of components[mainIdx].cells) isMain[idx] = 1;

  for (let c = 0; c < components.length; c += 1) {
    if (c === mainIdx) continue;
    const comp = components[c];
    if (comp.size <= 48) {
      // Remove tiny orphaned floating debris crumbs
      for (const idx of comp.cells) cells[idx] = 0;
    } else {
      // Attach larger detached clusters cleanly downward to the nearest main/solid voxel
      let anchor = comp.cells[0];
      let bestY = dimY;
      for (const idx of comp.cells) {
        const y = (idx / _strideY) | 0;
        if (y < bestY) { bestY = y; anchor = idx; }
      }
      const ay = (anchor / _strideY) | 0;
      const arem = anchor - ay * _strideY;
      const az = (arem / _strideZ) | 0;
      const ax = arem - az * _strideZ;
      const val = cells[anchor];
      let hit = false;
      for (let ny = ay - 1; ny >= 0; ny -= 1) {
        const ni = ny * _strideY + az * _strideZ + ax;
        if (cells[ni] !== 0 && isMain[ni]) {
          for (let fy = ay - 1; fy > ny; fy -= 1) {
            cells[fy * _strideY + az * _strideZ + ax] = val;
          }
          hit = true;
          break;
        }
      }
      if (!hit) {
        for (const idx of comp.cells) cells[idx] = 0;
      } else {
        for (const idx of comp.cells) isMain[idx] = 1;
      }
    }
  }
}

function _w23aRetagMatte(g, classify) {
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
