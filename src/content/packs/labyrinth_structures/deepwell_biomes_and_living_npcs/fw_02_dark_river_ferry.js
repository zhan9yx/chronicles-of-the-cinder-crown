/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/fw_02_dark_river_ferry.js
 * FW-02 Seat 6 Mastercraft module:
 * `c7_dw_dark_river_ferry_crossing` (暗河摆渡口 / Subterranean River Raft Crossing).
 *
 * Subterranean deepwell river ferry landing:
 * - Grounded at y = 0 across a wet dark-slate riverbed and cavernous limestone/slate
 *   west bank with stepped stone quay, coping flagstones, and boarding stairs descending
 *   to a strictly dry recessed subterranean river channel (zero baked flat water voxels).
 * - Five weathered timber mooring pilings wrapped in braided hemp rope coils, an iron
 *   guide-chain bollard with a catenary forged-iron crossing chain anchored to an outer
 *   stalagmite shoal, and a tall hanging iron ferry lantern post with a warm emissive
 *   amber glass/crystal core (zero static fire or smoke voxels).
 * - Lashed log ferry raft docked alongside the quay with tapered cedar buoyancy logs,
 *   transverse cross-beams, hemp lashings, plank deck, passenger bench, punting pole,
 *   supply crate, and ferryman's stern lantern.
 * - Limestone stalagmite outcrops, stepped cavern buttress, and glowing cyan-teal
 *   bioluminescent cave moss and shelf fungi clusters.
 * - Registered `spec.waterBasin`, `interiorMeta.waterCavities`, live runtime
 *   `waterFeatures`, and `kineticMetadata` (raft bob, lantern sway, current ripple).
 */

import { finish, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c7_dw_dark_river_ferry_crossing';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.05; // <= 0.05m (flora_and_landforms V3 standard)
const DIM_X = 156; // 7.80m (occupied x = 2..153 -> 152 voxels = 7.60m)
const DIM_Y = 104; // 5.20m (occupied y = 0..101 -> 102 voxels = 5.10m)
const DIM_Z = 124; // 6.20m (occupied z = 2..121 -> 120 voxels = 6.00m)

const NOMINAL_CX = 78;
const NOMINAL_CZ = 62;

const r4 = (n) => Number(n.toFixed(4));
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - NOMINAL_CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - NOMINAL_CZ) * VOXEL_SIZE),
  ]);

const CHANNEL_FLOOR_VY = 4;
const CHANNEL_RIM_VY = 18;
const CHANNEL_WATER_VY = 11.5;

export const facadePlan = Object.freeze({
  a: 2,
  b: 153,
  c: 2,
  d: 121,
  grade: 0,
  plate: 18,
});

const DARK_RIVER_BASIN = Object.freeze({
  id: 'deepwell_dark_river_crossing_channel',
  kind: 'subterranean_river_channel',
  floorY: r4(CHANNEL_FLOOR_VY * VOXEL_SIZE),
  rimY: r4(CHANNEL_RIM_VY * VOXEL_SIZE),
  waterY: r4(CHANNEL_WATER_VY * VOXEL_SIZE),
  freeboard: r4((CHANNEL_RIM_VY - CHANNEL_WATER_VY) * VOXEL_SIZE),
  outlet: localPos(112, CHANNEL_WATER_VY, 120),
  bedYMeters: r4(CHANNEL_FLOOR_VY * VOXEL_SIZE),
  rimYMeters: r4(CHANNEL_RIM_VY * VOXEL_SIZE),
  surfaceYMeters: r4(CHANNEL_WATER_VY * VOXEL_SIZE),
  boundsVoxels: Object.freeze({
    x0: 71,
    y0: CHANNEL_FLOOR_VY,
    z0: 2,
    x1: 153,
    y1: CHANNEL_RIM_VY,
    z1: 121,
  }),
  rimBoundsVoxels: Object.freeze({
    x0: 2,
    y0: 0,
    z0: 2,
    x1: 153,
    y1: 22,
    z1: 121,
  }),
  min: localPos(71, CHANNEL_FLOOR_VY, 2),
  max: localPos(153, CHANNEL_RIM_VY, 121),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  waterCavities: Object.freeze([DARK_RIVER_BASIN]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '暗河摆渡口',
  nameZh: '暗河摆渡口',
  nameEn: 'Subterranean River Raft Crossing',
  lore: '深井幽邃岩洞中的石砌暗河渡口，湿润灰岩码头阶梯通向地下暗河，系缆木桩缠绕麻绳，悬挑锻铁渡灯散发暖琥珀光晕，与岸壁荧光苔菇和系泊原木渡筏相映。',
  category: 'biome_wonder',
  archetype: 'SubterraneanStratumBiomeBase',
  baseClass: 'SubterraneanStratumBiomeBase',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  footprintW: r4(152 * VOXEL_SIZE),
  footprintD: r4(120 * VOXEL_SIZE),
  totalHeightM: r4(102 * VOXEL_SIZE),
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  waterBasin: DARK_RIVER_BASIN,
  tags: Object.freeze([
    'deepwell',
    'subterranean',
    'ferry',
    'raft',
    'river_crossing',
    'bioluminescent',
    'water_feature',
  ]),
});

// Deterministic hash for organic subterranean limestone stratification
const hash2 = (x, z) => {
  const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

// Material painters (quantised feature palettes, >= 16 distinct colors)
const slateBed = paint('ashlar', 0x262d36);
const wetSlate = paint('ashlar', 0x343f4a);
const limestone = paint('ashlar', 0x5d6770);
const paleLimestone = paint('plaster', 0x7a838a);
const quayStone = paint('ashlar', 0x4d5660);
const quayCoping = paint('ashlar', 0x6c757e);
const wetTimber = paint('timber', 0x3b2c20);
const cedarLog = paint('timber', 0x6b4c33);
const weatheredPlank = paint('timber', 0x7d5e42);
const paleTimber = paint('timber', 0x947354);
const logEndgrain = paint('endgrain', 0x8a6948);
const hempRope = paint('thatch', 0xb89a67);
const forgedIron = paint('metal', 0x363b42);
const agedBronze = paint('metal', 0x6e5a3b);
const deepMoss = paint('fur', 0x1d5e58);
const brightMoss = paint('fur', 0x2b8a7e);
const fungiCap = paint('glaze', 0x3fd6c6);
const lanternAmber = 0xffbd52;
const lanternCore = 0xffe49e;
const bioGlowCyan = 0x52f5e6;
const bioGlowTeal = 0x25c4b8;

function buildStalagmite(g, cx, cz, baseY, height, baseR, leanX = 0, leanZ = 0) {
  for (let dy = 0; dy <= height; dy += 1) {
    const t = dy / Math.max(1, height);
    const r = Math.max(0.8, baseR * Math.pow(1 - t, 0.72) + Math.sin(dy * 0.55) * 0.45);
    const ox = cx + leanX * t * t;
    const oz = cz + leanZ * t * t;
    const ir = Math.ceil(r);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const rib = 1 + 0.14 * Math.sin(ang * 5 + dy * 0.18);
        if (dx * dx + dz * dz <= r * r * rib * rib) {
          const x = Math.round(ox + dx);
          const y = baseY + dy;
          const z = Math.round(oz + dz);
          if (x < 2 || x > 153 || y < 0 || y >= DIM_Y || z < 2 || z > 121) continue;
          const col =
            y < 13
              ? wetSlate(x, y, z)
              : t > 0.68
                ? paleLimestone(x, y, z)
                : limestone(x, y, z);
          g.set(x, y, z, col, 1);
        }
      }
    }
  }
}

function buildBioFungiCluster(g, cx, cy, cz, count = 4, scale = 1) {
  // Base bioluminescent moss mat
  g.ellipsoid(cx, cy, cz, 3.2 * scale, 1.2, 3.2 * scale, deepMoss, 1);
  g.ellipsoid(cx, cy + 1, cz, 2.2 * scale, 0.9, 2.2 * scale, brightMoss, 1);

  for (let i = 0; i < count; i += 1) {
    const ang = (i / count) * Math.PI * 2 + (cx * 0.17);
    const dist = (1.1 + (i % 2) * 1.1) * scale;
    const mx = Math.round(cx + Math.cos(ang) * dist);
    const mz = Math.round(cz + Math.sin(ang) * dist);
    const stemH = Math.round((2 + (i % 3)) * scale);
    const capR = Math.max(1.2, (1.5 + (i % 2) * 0.6) * scale);
    if (mx < 3 || mx > 152 || mz < 3 || mz > 120) continue;

    // Slender pale teal stem
    for (let sy = 1; sy <= stemH; sy += 1) {
      g.set(mx, cy + sy, mz, brightMoss(mx, cy + sy, mz), 1);
    }
    // Glowing translucent cap
    const capY = cy + stemH + 1;
    const ir = Math.ceil(capR);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d2 = dx * dx + dz * dz;
        if (d2 <= capR * capR) {
          const isRim = d2 > (capR - 0.85) * (capR - 0.85);
          g.set(
            mx + dx,
            capY,
            mz + dz,
            isRim ? bioGlowCyan : bioGlowTeal,
            'emissive_glass',
          );
          if (d2 <= capR * capR * 0.45) {
            g.set(mx + dx, capY + 1, mz + dz, fungiCap(mx + dx, capY + 1, mz + dz), 1);
          }
        }
      }
    }
  }
}

function buildRiverbedAndCavernBank(g) {
  // 1. Solid grounded dark-slate subterranean riverbed (y = 0..3) across full footprint
  for (let z = 2; z <= 121; z += 1) {
    for (let x = 2; x <= 153; x += 1) {
      const h = hash2(x * 0.19, z * 0.19);
      const bedTop = x >= 72 ? (h > 0.72 ? 3 : 2) : 3;
      for (let y = 0; y <= bedTop; y += 1) {
        const col = y === bedTop && h > 0.65 ? wetSlate(x, y, z) : slateBed(x, y, z);
        g.set(x, y, z, col, 1);
      }
    }
  }

  // Scattered submerged river cobbles in the dry channel bed (y = 3..5, well below waterY = 11.5)
  const cobbles = [
    [82, 18, 3.2, 2.0, 2.5],
    [98, 22, 4.0, 2.2, 3.0],
    [124, 30, 3.8, 2.4, 3.2],
    [136, 56, 4.5, 2.5, 3.6],
    [128, 78, 3.5, 2.2, 2.8],
    [88, 104, 4.2, 2.3, 3.4],
    [114, 110, 3.6, 2.0, 2.9],
  ];
  for (const [cx, cz, rx, ry, rz] of cobbles) {
    g.ellipsoid(cx, 3, cz, rx, ry, rz, wetSlate, 1);
  }

  // 2. Cavernous limestone/slate west bank (x = 2..66) with organic scalloped river shoreline
  for (let z = 2; z <= 121; z += 1) {
    const wave =
      Math.sin(z * 0.075) * 6.5 +
      Math.cos(z * 0.16) * 3.0 +
      (z < 30 || z > 94 ? 8 : 0);
    const bankEdge = Math.round(54 + wave);
    for (let x = 2; x <= bankEdge; x += 1) {
      const distIn = bankEdge - x;
      let topY = 18;
      if (distIn < 8) {
        topY = 6 + Math.round((distIn / 8) * 12);
      } else if (x < 34) {
        // Rising cavern wall terrace on far west
        const wallRise = Math.round(((34 - x) / 32) * 26);
        const strata = Math.round(Math.sin(z * 0.11 + x * 0.09) * 3.5);
        topY = Math.min(54, 18 + wallRise + strata);
      } else {
        topY = 18 + Math.round(Math.sin(x * 0.14 + z * 0.12) * 1.4);
      }
      for (let y = 3; y <= topY; y += 1) {
        let col;
        if (y <= 12) {
          col = wetSlate(x, y, z);
        } else if (y === topY && distIn > 6 && x > 26 && hash2(x, z) > 0.72) {
          col = deepMoss(x, y, z);
        } else if (y > 32) {
          col = paleLimestone(x, y, z);
        } else {
          col = limestone(x, y, z);
        }
        g.set(x, y, z, col, 1);
      }
    }
  }

  // 3. Stepped cavern wall buttress and overhanging dripstone ledge in northwest corner
  buildStalagmite(g, 16, 18, 20, 66, 13.5, 3.0, 2.0);
  buildStalagmite(g, 28, 12, 18, 52, 9.5, -1.5, 2.5);
  buildStalagmite(g, 12, 42, 22, 58, 11.0, 2.5, -1.5);
  buildStalagmite(g, 14, 102, 18, 54, 10.5, 2.0, -2.5);
  buildStalagmite(g, 28, 110, 16, 36, 7.5, 1.0, -1.0);

  // Far-side subterranean shoal rock outcrop (east edge, anchoring the crossing guide chain)
  g.ellipsoid(144, 7, 94, 9.5, 8.5, 11.5, wetSlate, 1);
  g.ellipsoid(144, 14, 94, 7.5, 5.5, 9.0, limestone, 1);
  buildStalagmite(g, 145, 98, 14, 42, 6.8, -2.0, -1.5);
  buildStalagmite(g, 147, 22, 3, 38, 6.5, -1.5, 1.5);
  g.ellipsoid(146, 5, 22, 7.5, 5.5, 8.5, wetSlate, 1);
}

function buildTerracedStoneQuay(g) {
  // Dressed wet stone quay platform (x = 34..70, z = 28..94, y = 4..18)
  g.box(34, 4, 28, 70, 17, 94, (x, y, z) =>
    y <= 12 ? wetSlate(x, y, z) : quayStone(x, y, z),
  );
  // Top coping flagstones (y = 18) with slightly recessed mortar lines
  g.box(34, 18, 28, 70, 18, 94, quayCoping);
  // Bevelled stone quay edge curb along water face (x = 69..71, y = 17..19)
  g.box(69, 17, 28, 71, 19, 47, quayCoping);
  g.box(69, 17, 77, 71, 19, 94, quayCoping);

  // Rear stone retaining curb and stepping path toward the cavern bank (x = 24..35, z = 44..80)
  g.box(24, 18, 44, 34, 20, 80, quayStone);
  g.box(24, 21, 44, 34, 21, 80, quayCoping);
  // Low stone parapet wing walls flanking the landing approach
  g.box(34, 19, 28, 62, 24, 31, quayStone);
  g.box(34, 25, 28, 62, 25, 31, quayCoping);
  g.box(34, 19, 91, 62, 24, 94, quayStone);
  g.box(34, 25, 91, 62, 25, 94, quayCoping);

  // Carved boarding steps descending to the waterline (z = 48..76, x = 58..73)
  g.clearBox(58, 12, 48, 71, 20, 76);
  const steps = [
    { x0: 58, x1: 61, yTop: 17 },
    { x0: 62, x1: 65, yTop: 15 },
    { x0: 66, x1: 69, yTop: 13 },
    { x0: 70, x1: 73, yTop: 11 },
  ];
  for (const s of steps) {
    g.box(s.x0, 4, 48, s.x1, s.yTop - 1, 76, wetSlate);
    g.box(s.x0, s.yTop, 48, s.x1, s.yTop, 76, quayCoping);
  }

  // Drainage weep-holes along quay masonry face
  for (const wz of [36, 42, 82, 88]) {
    g.clearBox(68, 14, wz, 71, 15, wz + 1);
  }
}

function buildMooringPilingsAndRopes(g) {
  const pilings = [
    { x: 72, z: 32, topY: 31, r: 2.3, hasRope: true },
    { x: 72, z: 45, topY: 29, r: 2.2, hasRope: true },
    { x: 72, z: 79, topY: 29, r: 2.2, hasRope: true },
    { x: 72, z: 92, topY: 31, r: 2.3, hasRope: true },
    { x: 134, z: 96, topY: 27, r: 2.1, hasRope: true },
  ];

  for (const p of pilings) {
    // Timber shaft driven into riverbed
    for (let y = 2; y <= p.topY; y += 1) {
      const col = y <= 13 ? wetTimber : cedarLog;
      g.ellipsoid(p.x, y, p.z, p.r, 0.5, p.r, col, 1);
    }
    // Endgrain top cap
    g.ellipsoid(p.x, p.topY + 1, p.z, p.r - 0.2, 0.5, p.r - 0.2, logEndgrain, 1);

    // Forged-iron reinforcing band near piling crown
    for (let a = 0; a < 24; a += 1) {
      const ang = (a / 24) * Math.PI * 2;
      const ix = Math.round(p.x + Math.cos(ang) * (p.r + 0.3));
      const iz = Math.round(p.z + Math.sin(ang) * (p.r + 0.3));
      g.set(ix, p.topY - 2, iz, forgedIron(ix, p.topY - 2, iz), 'forged_metal');
    }

    // Spirally wrapped hemp rope coils around upper piling
    if (p.hasRope) {
      const ropePts = [];
      for (let i = 0; i <= 40; i += 1) {
        const t = i / 40;
        const ang = t * Math.PI * 6;
        const ry = p.topY - 8 + t * 5;
        const rr = p.r + 0.55;
        ropePts.push([p.x + Math.cos(ang) * rr, ry, p.z + Math.sin(ang) * rr]);
      }
      strand(g, ropePts, hempRope, 0, 1);
    }
  }

  // Coiled spare hemp rope stack resting on the quay flagstones (x = 54, z = 40, y = 19..22)
  for (let ring = 0; ring < 3; ring += 1) {
    const pts = [];
    const r = 3.2 - ring * 0.7;
    const y = 19 + ring;
    for (let i = 0; i <= 24; i += 1) {
      const ang = (i / 24) * Math.PI * 2;
      pts.push([54 + Math.cos(ang) * r, y, 40 + Math.sin(ang) * r]);
    }
    strand(g, pts, hempRope, 0, 1);
  }
}

function buildHangingLanternPost(g) {
  const px = 64;
  const pz = 34;

  // Stone mounting plinth on quay corner (y = 19..21)
  g.box(px - 3, 19, pz - 3, px + 3, 21, pz + 3, quayCoping);
  // Forged-iron bolted socket collar (y = 22..26)
  g.box(px - 2, 22, pz - 2, px + 2, 26, pz + 2, forgedIron, 'forged_metal');

  // Tall weathered timber & iron-strapped lantern mast (y = 24..94)
  for (let y = 24; y <= 94; y += 1) {
    const r = y < 56 ? 1.6 : 1.3;
    g.ellipsoid(px, y, pz, r, 0.5, r, wetTimber, 1);
  }
  // Iron straps along mast
  for (const sy of [38, 56, 74, 90]) {
    g.box(px - 2, sy, pz - 2, px + 2, sy + 1, pz + 2, forgedIron, 'forged_metal');
  }
  // Finial spike at top of mast (y = 95..101)
  g.box(px - 1, 95, pz - 1, px + 1, 97, pz + 1, forgedIron, 'forged_metal');
  g.box(px, 98, pz, px, 101, pz, agedBronze, 'forged_metal');

  // Cantilevered forged-iron bracket arm extending over the river channel (x = 64..80, y = 89..91)
  g.box(px, 89, pz - 1, 80, 91, pz + 1, forgedIron, 'forged_metal');
  // Curved wrought-iron diagonal scroll brace beneath bracket arm
  const scrollPts = [];
  for (let i = 0; i <= 20; i += 1) {
    const t = i / 20;
    const bx = px + 1 + t * 14;
    const by = 73 + Math.sin(t * Math.PI * 0.5) * 16;
    scrollPts.push([bx, by, pz]);
  }
  strand(g, scrollPts, forgedIron, 0.6, 'forged_metal');
  // Decorative lower scroll curl
  const curlPts = [];
  for (let i = 0; i <= 14; i += 1) {
    const t = i / 14;
    const ang = t * Math.PI * 1.6;
    curlPts.push([px + 5 + Math.cos(ang) * 2.5, 84 + Math.sin(ang) * 2.5, pz]);
  }
  strand(g, curlPts, forgedIron, 0, 'forged_metal');

  // Hanging chain and hexagonal iron ferry lantern (centered at x = 78, z = 34, y = 66..88)
  const lx = 78;
  const lz = 34;
  strand(g, [[lx, 89, lz], [lx, 81, lz]], forgedIron, 0, 'forged_metal');

  // Lantern peaked rain hood (y = 77..81)
  g.ellipsoid(lx, 81, lz, 1.5, 0.8, 1.5, agedBronze, 'forged_metal');
  g.ellipsoid(lx, 79, lz, 3.2, 1.0, 3.2, forgedIron, 'forged_metal');
  g.ellipsoid(lx, 77, lz, 4.2, 0.8, 4.2, forgedIron, 'forged_metal');

  // Glowing warm amber lantern crystal/glass chamber (y = 69..76) - NO static fire/smoke voxels
  g.box(lx - 2, 69, lz - 2, lx + 2, 76, lz + 2, lanternAmber, 'emissive_glass');
  g.box(lx - 1, 70, lz - 1, lx + 1, 75, lz + 1, lanternCore, 'emissive_glass');

  // Corner wrought-iron cage mullions around the amber glass
  for (const [ox, oz] of [[-3, -2], [-3, 2], [3, -2], [3, 2], [0, -3], [0, 3]]) {
    g.box(lx + ox, 68, lz + oz, lx + ox, 77, lz + oz, forgedIron, 'forged_metal');
  }
  // Lantern bottom iron saucer & finial drop (y = 65..68)
  g.ellipsoid(lx, 68, lz, 3.5, 0.7, 3.5, forgedIron, 'forged_metal');
  g.box(lx - 1, 66, lz - 1, lx + 1, 67, lz + 1, agedBronze, 'forged_metal');
  g.set(lx, 65, lz, agedBronze(lx, 65, lz), 'forged_metal');
}

function buildGuideChainBollard(g) {
  const bx = 64;
  const bz = 88;

  // Raised stone bollard plinth (y = 19..21)
  g.box(bx - 4, 19, bz - 4, bx + 4, 21, bz + 4, quayCoping);
  // Cast-iron flanged base, waisted drum, and horned cap (y = 22..32)
  g.ellipsoid(bx, 22, bz, 3.2, 0.8, 3.2, forgedIron, 'forged_metal');
  for (let y = 23; y <= 29; y += 1) {
    const r = y === 26 ? 2.0 : 2.3;
    g.ellipsoid(bx, y, bz, r, 0.5, r, forgedIron, 'forged_metal');
  }
  g.ellipsoid(bx, 30, bz, 3.0, 1.0, 3.0, forgedIron, 'forged_metal');
  g.box(bx - 4, 29, bz - 1, bx + 4, 30, bz + 1, agedBronze, 'forged_metal');

  // Catenary forged-iron guide chain spanning from bollard to far-side shoal stalagmite (x = 141, z = 95)
  const chainPts = [];
  for (let i = 0; i <= 44; i += 1) {
    const t = i / 44;
    const cx = bx + 2 + t * (141 - (bx + 2));
    const cz = bz + t * (95 - bz);
    // Catenary sag dipping near the waterline (y = 14) at mid-channel
    const cy = 26 * (1 - t) + 19 * t - Math.sin(t * Math.PI) * 9.5;
    chainPts.push([cx, cy, cz]);
  }
  strand(g, chainPts, forgedIron, 0.4, 'forged_metal');

  // Anchor iron ring embedded in far shoal rock (x = 141, y = 18..20, z = 95)
  g.box(140, 17, 94, 143, 21, 96, forgedIron, 'forged_metal');
}

function buildLashedLogFerryRaft(g) {
  // Docked alongside the quay at x = 78..116, z = 34..86, waterline at y = 11.5
  const logXs = [80, 85, 90, 95, 100, 105, 110, 115];

  // 1. Eight parallel lashed cedar buoyancy logs with tapered prow/stern tips (y = 10..14)
  for (let idx = 0; idx < logXs.length; idx += 1) {
    const lx = logXs[idx];
    const zStart = idx === 0 || idx === logXs.length - 1 ? 37 : 34;
    const zEnd = idx === 0 || idx === logXs.length - 1 ? 83 : 86;
    for (let z = zStart; z <= zEnd; z += 1) {
      const distEnd = Math.min(z - zStart, zEnd - z);
      const r = distEnd < 4 ? 1.4 + distEnd * 0.22 : 2.25;
      const col = distEnd === 0 ? logEndgrain : cedarLog;
      for (let dy = -2; dy <= 2; dy += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          if (dx * dx + dy * dy <= r * r) {
            const y = 12 + dy;
            const c = y <= 11 ? wetTimber(lx + dx, y, z) : col(lx + dx, y, z);
            g.set(lx + dx, y, z, c, 1);
          }
        }
      }
    }
  }

  // 2. Three transverse heavy cross-beams binding the logs (y = 14..16)
  for (const bz of [42, 60, 78]) {
    g.box(78, 14, bz - 1, 117, 16, bz + 1, wetTimber);
    // Crisscrossed hemp rope lashings over each log-beam intersection
    for (const lx of logXs) {
      strand(
        g,
        [
          [lx - 1, 17, bz - 2],
          [lx + 1, 17, bz + 2],
        ],
        hempRope,
        0,
        1,
      );
      strand(
        g,
        [
          [lx + 1, 17, bz - 2],
          [lx - 1, 17, bz + 2],
        ],
        hempRope,
        0,
        1,
      );
    }
  }

  // 3. Weathered timber deck planks (x = 81..114, z = 40..80, y = 16..17)
  for (let z = 40; z <= 80; z += 1) {
    if (z % 4 === 0) continue; // subtle plank seams
    g.box(81, 16, z, 114, 16, z, weatheredPlank);
  }
  // Low gunwale rub-rails on port & starboard sides
  g.box(79, 17, 40, 81, 18, 80, cedarLog);
  g.box(114, 17, 40, 116, 18, 80, cedarLog);

  // 4. Four corner timber mooring cleats
  for (const [cx, cz] of [
    [80, 42],
    [80, 78],
    [115, 42],
    [115, 78],
  ]) {
    g.box(cx, 19, cz - 1, cx, 20, cz + 1, paleTimber);
    g.box(cx, 20, cz - 2, cx, 20, cz + 2, paleTimber);
  }

  // 5. Slatted wooden passenger bench (x = 85..95, z = 50..70, y = 17..22)
  g.box(86, 17, 52, 94, 20, 53, wetTimber);
  g.box(86, 17, 67, 94, 20, 68, wetTimber);
  g.box(85, 21, 50, 95, 21, 70, paleTimber);

  // 6. Ferryman's wooden crate & small brass stern lantern (x = 104..111, z = 69..76)
  g.box(104, 17, 69, 111, 22, 76, weatheredPlank);
  g.box(104, 17, 69, 111, 17, 76, wetTimber);
  g.box(104, 22, 69, 111, 22, 76, wetTimber);
  // Small glowing stern lantern resting on crate
  g.box(106, 23, 71, 109, 23, 74, forgedIron, 'forged_metal');
  g.box(107, 24, 72, 108, 26, 73, lanternAmber, 'emissive_glass');
  g.box(106, 27, 71, 109, 27, 74, agedBronze, 'forged_metal');

  // 7. Long wooden punting pole resting diagonally across the raft deck
  strand(
    g,
    [
      [83, 18, 43],
      [113, 19, 79],
    ],
    paleTimber,
    0.5,
    1,
  );
  // Iron punting ferrule tip
  strand(
    g,
    [
      [112, 19, 78],
      [115, 19, 81],
    ],
    forgedIron,
    0.5,
    'forged_metal',
  );

  // 8. Slack hemp mooring lines tying raft port cleats to quay pilings
  strand(
    g,
    [
      [72, 24, 45],
      [76, 19, 44],
      [80, 20, 42],
    ],
    hempRope,
    0,
    1,
  );
  strand(
    g,
    [
      [72, 24, 79],
      [76, 19, 78],
      [80, 20, 78],
    ],
    hempRope,
    0,
    1,
  );
}

function buildBioluminescentClusters(g) {
  // Glowing cyan-teal cave moss and fungi clusters across the damp cavern bank & shoals
  buildBioFungiCluster(g, 38, 19, 34, 5, 1.15);
  buildBioFungiCluster(g, 28, 22, 54, 4, 1.0);
  buildBioFungiCluster(g, 42, 19, 88, 5, 1.1);
  buildBioFungiCluster(g, 22, 34, 24, 4, 1.2);
  buildBioFungiCluster(g, 20, 24, 98, 4, 1.0);
  buildBioFungiCluster(g, 142, 16, 90, 4, 1.05);
  buildBioFungiCluster(g, 145, 9, 25, 3, 0.9);
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "deepwell_dark_river_crossing_channel",
    closedShell: true,
    initialMass: 0,
    capacityL: 17077,
    spillRimY: 0.9,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "deepwell_dark_river_crossing_channel_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 0.9,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 1.64,
      }),
      Object.freeze({
        id: "deepwell_dark_river_crossing_channel_outlet",
        kind: "outlet",
        localPos: Object.freeze({
          x: 1.7,
          y: 0.575,
          z: 2.9,
        }),
        normal: Object.freeze({
          x: 0,
          y: 0,
          z: 1,
        }),
        radiusM: 0.12,
      }),
    ]),
  }),
]);

function _buildDryRaw(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  buildRiverbedAndCavernBank(g);
  buildTerracedStoneQuay(g);
  buildMooringPilingsAndRopes(g);
  buildHangingLanternPost(g);
  buildGuideChainBollard(g);
  buildLashedLogFerryRaft(g);
  buildBioluminescentClusters(g);

  // Live shader subterranean river surface (strictly NO static flat water voxels)
  

  const kineticMetadata = Object.freeze({
    raftBob: Object.freeze({
      anchor: localPos(97, 14, 60),
      heaveAmplitudeM: 0.035,
      pitchAmplitudeRad: 0.024,
      rollAmplitudeRad: 0.018,
      periodSec: 4.6,
    }),
    ferryLanternSway: Object.freeze({
      pivot: localPos(78, 89, 34),
      bobCenter: localPos(78, 72, 34),
      swingAmplitudeRad: 0.055,
      periodSec: 3.8,
      emissivePulseHz: 0.45,
    }),
    subterraneanCurrent: Object.freeze({
      flowAxis: Object.freeze([0, 0, 1]),
      speedMetersPerSec: 0.32,
      surfaceY: DARK_RIVER_BASIN.surfaceYMeters,
    }),
  });

    _w22aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (b > r + 30 && gr > r + 30) return 'crystal';
    if (gr > r + 10 && gr > b + 6) return 'moss';
    if (r > gr + 14 && r > 70 && b < 80) return 'timber';
    if (r > 150 && gr > 135 && b > 110 && y > 16) return 'cloth';
    if (r < 72 && gr < 75 && b < 85) return 'basalt';
    return 'stone';
  });
  return finish(ITEM_ID, g, options, {
    spec,
    facadePlan,
    interiorMeta,
    kineticParts: [],
    kineticMetadata,
    groundOffsetY: 0,
  });
}

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "deepwell_dark_river_channel_source",
    kind: "channel_inlet",
    fluidKind: "water",
    targetContainerId: "deepwell_dark_river_crossing_channel",
    position: Object.freeze([0, 0.9, -2.4]),
    normal: Object.freeze([0, 0, 1]),
    thicknessM: 0.78,
    aeratedCore: true,
    flowVelocityMps: 0.92,
    causticDepthAbsorption: 0.56,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.25, -1.8]), radiusM: 0.48 }),
      Object.freeze({ position: Object.freeze([0, 0.25, 1.6]), radiusM: 0.48 }),
    ]),
    flowRateLs: 24,
    radiusM: 0.25,
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_dark_river_ferry_water',
    kind: 'water',
    label: 'Survey the dark subterranean river channel from the timber landing',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.2, y: 0.9, z: 0.8 }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.2, y: 0.9, z: 0.4 }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.4, y: 0.9, z: 1.0 }), yaw: -Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sock_dark_river_ferry_clue',
    kind: 'clue',
    label: 'Inspect the moored ferry punt guide rope and iron mooring post',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.0, y: 0.9, z: -0.6 }), yaw: Math.PI * 0.4 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.1, y: 1.0, z: -0.4 }), yaw: Math.PI * 0.4 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.2, y: 0.9, z: -0.8 }), yaw: -Math.PI * 0.6 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'dark_river_water_port',
      kind: 'water',
      socket: 'sock_dark_river_ferry_water',
      at: Object.freeze([-1.2, 0.9, 0.4]),
    }),
    Object.freeze({
      id: 'dark_river_ferry_clue',
      kind: 'clue',
      socket: 'sock_dark_river_ferry_clue',
      at: Object.freeze([-1.1, 1.0, -0.4]),
    }),
  ]),
});

export const atmosphereProfile = Object.freeze({
  mode: 'everyday_calm',
  fogDensity: 0.016,
  mistLayerHeightM: 0.95,
  sprayIntensity: 0.14,
  windDriftMps: 1.1,
  ambientWarmth: 0.44,
});

export default build;

export function build(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    h.interactionSockets = interactionSockets;
    h.atomicSpec = atomicSpec;
    h.atmosphereProfile = atmosphereProfile;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}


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
