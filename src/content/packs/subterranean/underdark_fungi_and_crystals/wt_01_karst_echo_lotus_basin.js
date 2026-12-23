/**
 * @file src/content/packs/subterranean/underdark_fungi_and_crystals/wt_01_karst_echo_lotus_basin.js
 * Phase 1 Procedural Water Features (WT-01 Seat 9) Mastercraft biome_wonder module:
 * `c10_udk_karst_echo_lotus_basin` (滴水石莲音盆 / Echo-Drip Calcite Lotus Basin).
 *
 * Subterranean karst mineral wonder:
 * - Grounded karst limestone and abyssal basalt cavern base at y = 0 supporting terraced
 *   scalloped travertine and calcite lotus-petal rim-dams.
 * - Clean recessed dry-stone calcite bowl cavity with ZERO baked static water voxels;
 *   resonant pool surface and overhead stalactite drip stream are driven by live runtime
 *   `waterFeatures` and recorded in `spec.waterBasin` and `interiorMeta.waterCavities`.
 * - Overhanging dripstone stalactite arch spanning diagonally across the basin with ribbed
 *   hanging stalactites focusing a central echo-drip tip directly over the lotus bowl.
 * - Bioluminescent cyan cave-moss cushions and prismatic quartz crystal clusters (`emissive_glass`).
 */

import { finish, grid, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_udk_karst_echo_lotus_basin';

const VOXEL_SIZE = 0.035; // <= 0.05m V3 flora_and_landforms standard
const DIM_X = 124; // 4.34m
const DIM_Y = 114; // 3.99m
const DIM_Z = 124; // 4.34m

export const facadePlan = Object.freeze({
  a: 10,
  b: 113,
  c: 10,
  d: 113,
  grade: 6,
  plate: 98,
});

const CX = 62;
const CZ = 62;
const FLOOR_VY = 14; // 0.49m dry-stone calcite bowl floor
const RIM_VY = 30; // 1.05m lotus-petal calcite basin rim
const WATER_VY = 27.5; // 0.9625m live runtime mineral pool surface
const DRIP_TIP_VY = 68; // 2.38m central overhanging stalactite drip tip

const r4 = (n) => Number(n.toFixed(4));

// Occupied footprint spans x = 4..119 (cx = 62), z = 4..119 (cz = 62), y = 0..107
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'karst_calcite_lotus_bowl',
    closedShell: true,
    initialMass: 0,
    boundsLocal: Object.freeze({
      min: localPos(CX - 22, FLOOR_VY, CZ - 22),
      max: localPos(CX + 22, RIM_VY, CZ + 22),
    }),
    maxDepthM: r4((RIM_VY - FLOOR_VY) * VOXEL_SIZE),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: "karst_echo_drip_source",
    kind: "flow",
    fluidKind: "water",
    targetContainerId: "karst_calcite_lotus_bowl",
    position: Object.freeze([0, 2.38, 0]),
    normal: Object.freeze([0, -1, 0]),
    thicknessM: 0.58,
    aeratedCore: true,
    flowVelocityMps: 0.92,
    causticDepthAbsorption: 0.37,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ position: Object.freeze([0, 0.9625, 0]), radiusM: 0.52 }),
    ]),
  }),
]);

export const atmosphereProfile = Object.freeze({
  id: 'karst_echo_lotus_calm',
  mood: 'everyday_calm',
  ambientTintHex: 0xdceeee,
  fogHex: 0x1e2e30,
  fogDensity: 0.0055,
  particleHint: 'drifting_mist_motes',
  windStrength: 0.06,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'water_draw_lotus_basin',
    kind: 'water_draw',
    portId: 'water',
    label: 'Draw mineral water from the calcite lotus bowl',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 1.75 }),
      yaw: Math.PI,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 1.05, z: 0.92 }),
      yaw: Math.PI,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 0.0, y: 0, z: 2.05 }),
      yaw: Math.PI,
    }),
  }),
  Object.freeze({
    id: 'inspect_echo_stalactite',
    kind: 'inspect',
    portId: 'inspect',
    label: 'Inspect the resonant echo-drip stalactite arch',
    approachLocal: Object.freeze({
      position: Object.freeze({ x: 1.55, y: 0, z: 0.85 }),
      yaw: -Math.PI * 0.5,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x: 0.85, y: 1.25, z: 0.25 }),
      yaw: -Math.PI * 0.5,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x: 1.85, y: 0, z: 0.95 }),
      yaw: -Math.PI * 0.5,
    }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'water',
      kind: 'water',
      socket: 'water_draw_lotus_basin',
      at: Object.freeze([0.0, 1.05, 0.92]),
    }),
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_echo_stalactite',
      at: Object.freeze([0.85, 1.25, 0.25]),
    }),
  ]),
});

const LOTUS_BOWL_CAVITY = Object.freeze({
  id: 'karst_calcite_lotus_bowl',
  kind: 'terraced_calcite_mineral_pool',
  floorY: r4(FLOOR_VY * VOXEL_SIZE),
  rimY: r4(RIM_VY * VOXEL_SIZE),
  waterY: r4(WATER_VY * VOXEL_SIZE),
  freeboard: r4((RIM_VY - WATER_VY) * VOXEL_SIZE),
  bedYMeters: r4(FLOOR_VY * VOXEL_SIZE),
  rimYMeters: r4(RIM_VY * VOXEL_SIZE),
  surfaceYMeters: r4(WATER_VY * VOXEL_SIZE),
  outlet: localPos(CX, DRIP_TIP_VY, CZ),
  boundsVoxels: Object.freeze({
    x0: CX - 22,
    y0: FLOOR_VY,
    z0: CZ - 22,
    x1: CX + 22,
    y1: RIM_VY,
    z1: CZ + 22,
  }),
  rimBoundsVoxels: Object.freeze({
    x0: CX - 34,
    y0: 8,
    z0: CZ - 34,
    x1: CX + 34,
    y1: RIM_VY + 2,
    z1: CZ + 34,
  }),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  waterCavities: Object.freeze([LOTUS_BOWL_CAVITY]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '滴水石莲音盆',
  nameZh: '滴水石莲音盆',
  nameEn: 'Echo-Drip Calcite Lotus Basin',
  lore: '幽暗溶洞中层叠钙华石瓣围成回音莲盆，拱形钟乳石桥悬垂石笋滴落清泉入池，池畔荧青苔藓与石英晶簇在微光中幽幽呼吸。',
  category: 'biome_wonder',
  archetype: 'SubterraneanStratumBiomeBase',
  baseClass: 'SubterraneanStratumBiomeBase',
  polityId: 'underdark_karst_depths',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  grade: facadePlan.grade,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  fluidContainers,
  fluidSources,
  tags: Object.freeze(['subterranean', 'karst', 'calcite', 'water_feature', 'bioluminescent', 'biome_wonder']),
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

// Tapered prismatic quartz crystal spire with bioluminescent emissive core
function addCrystalCluster(g, bx, by, bz, leanX, leanZ, height, P) {
  const pts = [];
  for (let i = 0; i <= 6; i += 1) {
    const t = i / 6;
    pts.push([bx + leanX * t, by + height * t, bz + leanZ * t]);
  }
  strand(g, pts.slice(0, 4), P.quartzCore, 2.2, 'emissive_glass');
  strand(g, pts.slice(3), P.quartzTip, 1.3, 'emissive_glass');
  // Secondary flanking crystal shard
  const subPts = [
    [bx + 3, by, bz - 2],
    [bx + 3 + leanX * 0.65, by + height * 0.65, bz - 2 + leanZ * 0.65],
  ];
  strand(g, subPts, P.quartzGlow, 1.4, 'emissive_glass');
}

export function build(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    basaltAbyss: coarsePaint('ashlar', 0x2c323b, 5),
    karstDark: coarsePaint('ashlar', 0x454c54, 5),
    karstMid: coarsePaint('ashlar', 0x676d72, 5),
    travertineWarm: coarsePaint('ashlar', 0xa89d8a, 4),
    calciteMid: coarsePaint('ashlar', 0xc9beaa, 4),
    calciteIvory: 0xe3dac8,
    calciteRim: 0xf0e9dc,
    calciteBed: coarsePaint('ashlar', 0x9b9282, 4),
    dripstoneOchre: coarsePaint('ashlar', 0x8f7e68, 4),
    mossDeepTeal: 0x1e5c5e,
    mossGlowCyan: 0x35c9c4,
    quartzCore: 0x4de6ee,
    quartzGlow: 0x7ef5ff,
    quartzTip: 0xbffbff,
  };

  // =========================================================================
  // 1. GROUNDED KARST BASE & TERRACED SCALLOPED CALCITE LOTUS RIM-DAMS (y = 0..31)
  //    (STRICTLY DRY-STONE CALCITE CAVITY - ZERO BAKED WATER PLANES!)
  // =========================================================================
  for (let z = 4; z <= 119; z += 1) {
    for (let x = 4; x <= 119; x += 1) {
      const dx = x - CX;
      const dz = z - CZ;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);

      // Organic karst cavern floor slab grounded at y = 0..6
      const outerLimit = 54 + 4 * Math.sin(ang * 5) + 2.5 * Math.cos(ang * 3);
      if (r > outerLimit) continue;
      clampBox(g, x, 0, z, x, 5, z, r > 44 ? P.basaltAbyss : P.karstDark);

      // Tier 1: Outer travertine mineral apron shelf (y = 6..14)
      const tier1R = 45 + 4.5 * Math.cos(ang * 8);
      if (r <= tier1R) {
        const h1 = 10 + Math.round(3 * Math.max(0, Math.cos(ang * 8)));
        clampBox(g, x, 6, z, x, h1, z, P.travertineWarm);
      }

      // Tier 2: Mid scalloped calcite lotus-petal terrace (y = 11..23)
      const petalWave = Math.cos(ang * 8);
      const tier2R = 35 + 4.5 * petalWave;
      if (r <= tier2R) {
        const h2 = 17 + Math.round(5 * Math.max(0, petalWave));
        clampBox(g, x, 11, z, x, h2, z, P.calciteMid);
      }

      // Tier 3: Inner resonant lotus-petal calcite basin rim & dry carved bowl (y = 12..31)
      const innerPetalWave = Math.cos(ang * 8 + Math.PI / 8);
      const rimOuter = 27.5 + 2.8 * innerPetalWave;
      const rimInner = 22.0 + 1.0 * innerPetalWave;
      if (r <= rimOuter && r >= rimInner) {
        const rimH = RIM_VY + Math.round(2 * Math.max(0, innerPetalWave));
        clampBox(g, x, FLOOR_VY - 2, z, x, rimH - 2, z, P.calciteIvory);
        clampBox(g, x, rimH - 1, z, x, rimH, z, P.calciteRim);
      } else if (r < rimInner) {
        // Concave dry-stone calcite bowl floor (lowest at center y = FLOOR_VY - 1 = 13)
        const bedH = Math.min(FLOOR_VY + 2, FLOOR_VY - 1 + Math.floor((r / rimInner) * 2.5));
        clampBox(g, x, 6, z, x, bedH, z, P.calciteBed);
      }
    }
  }

  // Re-assert completely clean dry-stone recessed cavity above the calcite floor
  for (let z = CZ - 22; z <= CZ + 22; z += 1) {
    for (let x = CX - 22; x <= CX + 22; x += 1) {
      const dx = x - CX;
      const dz = z - CZ;
      const r = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      const rimInner = 21.8 + 1.0 * Math.cos(ang * 8 + Math.PI / 8);
      if (r < rimInner) {
        const bedH = Math.min(FLOOR_VY + 2, FLOOR_VY - 1 + Math.floor((r / rimInner) * 2.5));
        g.clearBox(x, bedH + 1, z, x, RIM_VY + 4, z);
      }
    }
  }

  // =========================================================================
  // 2. OVERHANGING DRIPSTONE STALACTITE ARCH & CENTRAL ECHO-DRIP SPIRE
  // =========================================================================
  // Twin sturdy karst dripstone arch buttresses rising from NW (22, 22) and SE (102, 102)
  const archPts = [];
  const steps = 96;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps; // 0..1
    const u = t * 2 - 1; // -1..1
    const ax = 22 + t * 80;
    const az = 22 + t * 80;
    const ay = 10 + 92 * (1 - u * u); // peaks at y = 102 at center (62, 62)
    archPts.push([ax, ay, az]);
  }
  // Dense continuous limestone buttress spine with smooth base flare & karst strata striations
  for (let i = 0; i < archPts.length; i += 1) {
    const [ax, ay, az] = archPts[i];
    const u = (i / steps) * 2 - 1;
    const absU = Math.abs(u);
    const baseFlare = Math.pow(Math.max(0, (absU - 0.55) / 0.45), 1.65) * 4.8;
    const baseThick = 4.6 + 1.8 * absU * absU + baseFlare;
    const strataWave = Math.sin(ay * 0.45) * 0.45 + Math.cos(ay * 0.19) * 0.35;
    const thickX = baseThick + strataWave;
    const thickY = 2.6 + baseFlare * 0.2;
    const thickZ = baseThick - strataWave * 0.5;
    // Stratified karst banding across limestone/basalt buttress legs
    const band = Math.floor(ay / 5) % 3;
    const col = ay > 70
      ? (band === 0 ? P.calciteMid : P.dripstoneOchre)
      : ay > 38
        ? (band === 0 ? P.dripstoneOchre : P.karstMid)
        : ay > 18
          ? (band === 0 ? P.karstMid : P.karstDark)
          : (band === 0 ? P.karstDark : P.basaltAbyss);
    g.ellipsoid(ax, ay, az, thickX, thickY, thickZ, col);
  }
  // Smoothly flared fluted stalagmite buttress roots anchoring both ends cleanly to y = 0
  for (const [bx, bz] of [[22, 22], [102, 102]]) {
    for (let y = 0; y <= 28; y += 1) {
      const t = y / 28;
      const rBase = 12.2 - t * 4.2 + Math.sin(y * 0.5) * 0.4;
      const rMax = Math.ceil(rBase + 1.5);
      for (let dz = -rMax; dz <= rMax; dz += 1) {
        for (let dx = -rMax; dx <= rMax; dx += 1) {
          const ang = Math.atan2(dz, dx);
          // Rugged limestone karst vertical ribs/fluting
          const rib = 1.0 + 0.12 * Math.sin(ang * 5 + y * 0.08);
          if (Math.hypot(dx, dz) > rBase * rib) continue;
          const isStrata = y % 6 === 0 || Math.sin(ang * 5 + y * 0.08) < -0.45;
          const col = y < 8
            ? (isStrata ? P.karstDark : P.basaltAbyss)
            : y < 20
              ? (isStrata ? P.karstMid : P.karstDark)
              : P.karstMid;
          g.set(bx + dx, y, bz + dz, col);
        }
      }
    }
  }

  // Hanging stalactites along the underside of the karst arch + central resonant echo-drip stalactite
  const stalactites = [
    { x: 42, z: 42, topY: 84, tipY: 66, rTop: 4.5 },
    { x: 52, z: 52, topY: 94, tipY: 74, rTop: 4.2 },
    { x: CX, z: CZ, topY: 100, tipY: DRIP_TIP_VY, rTop: 6.0 }, // Central resonant drip stalactite!
    { x: 72, z: 72, topY: 94, tipY: 74, rTop: 4.2 },
    { x: 82, z: 82, topY: 84, tipY: 66, rTop: 4.5 },
  ];
  for (const st of stalactites) {
    const len = st.topY - st.tipY;
    for (let y = st.tipY; y <= st.topY; y += 1) {
      const t = (y - st.tipY) / Math.max(1, len);
      const rad = Math.max(0.8, 0.8 + t * (st.rTop - 0.8));
      const col = t < 0.28 ? P.calciteRim : t < 0.65 ? P.calciteIvory : P.dripstoneOchre;
      g.ellipsoid(st.x, y, st.z, rad, 0.8, rad, col);
    }
  }
  // Calcite mineral crest ridges crowning the top of the karst arch (reaching y = 107)
  for (let i = 10; i <= 18; i += 2) {
    const [ax, ay, az] = archPts[i];
    g.ellipsoid(Math.round(ax), Math.round(ay + 4), Math.round(az), 2.5, 4.5, 2.5, P.calciteMid);
  }

  // =========================================================================
  // 3. BIOLUMINESCENT CYAN CAVE-MOSS & PRISMATIC QUARTZ CRYSTAL CLUSTERS
  // =========================================================================
  // Glowing cyan cave-moss cushions along the shaded travertine rim-dams & arch shoulders
  const mossSpots = [
    [28, 22, 34, 5],
    [34, 18, 26, 4.5],
    [94, 22, 90, 5],
    [90, 18, 96, 4.5],
    [24, 15, 76, 5],
    [100, 15, 48, 5],
    [48, 15, 100, 4.5],
    [76, 15, 24, 4.5],
    [54, 100, 54, 4],
    [70, 100, 70, 4],
  ];
  for (const [mx, my, mz, mr] of mossSpots) {
    g.ellipsoid(mx, my, mz, mr, 2.2, mr, P.mossDeepTeal);
    g.ellipsoid(mx, my + 1, mz, mr * 0.65, 1.4, mr * 0.65, P.mossGlowCyan, 'emissive_glass');
  }

  // Prismatic quartz crystal clusters sprouting around the buttresses & lotus terraces
  addCrystalCluster(g, 18, 12, 42, -8, 4, 24, P);
  addCrystalCluster(g, 42, 12, 18, 4, -8, 22, P);
  addCrystalCluster(g, 106, 12, 82, 8, -4, 24, P);
  addCrystalCluster(g, 82, 12, 106, -4, 8, 22, P);
  addCrystalCluster(g, 28, 16, 92, -6, 6, 20, P);
  addCrystalCluster(g, 96, 16, 32, 6, -6, 20, P);

  // =========================================================================
  // 4. LIVE PROCEDURAL WATER FEATURES (ZERO BAKED WATER PLANES!)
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
      size: Object.freeze([r4(43 * VOXEL_SIZE), r4(43 * VOXEL_SIZE)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x2ea6b8,
    }),
    Object.freeze({
      kind: 'jet',
      position: local(CX, (DRIP_TIP_VY + WATER_VY) * 0.5, CZ),
      size: Object.freeze([r4(2.0 * VOXEL_SIZE), r4((DRIP_TIP_VY - WATER_VY) * VOXEL_SIZE)]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0x7ef2ff,
    }),
  ]);

  const kineticParts = Object.freeze([]);

    _w22aRetagMatte(g, (x, y, z, r, gr, b) => {
    if ((b > r + 18 || (r > 140 && b > 150)) && (r + gr + b) > 340) return 'crystal';
    if (gr > r + 10 && gr > b + 6) return y <= 14 ? 'moss' : 'foliage';
    if (r < 75 && gr < 78 && b < 90) return 'basalt';
    return 'stone';
  });
  return finish(entryId, g, ctx, {
    spec,
    facadePlan,
    interiorMeta,
    waterFeatures,
    kineticParts,
    fluidContainers,
    fluidSources,
    atmosphereProfile,
    interactionSockets,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  spec,
  fluidContainers,
  fluidSources,
  atmosphereProfile,
  interactionSockets,
  atomicSpec,
  build,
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
