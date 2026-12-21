/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/wt_03_submerged_bronze_sluice.js
 * Phase 1 Procedural Water Features standalone biome wonder module (WT-03 Seat 6):
 * `c9_clu_submerged_bronze_sluice` (浅滩微光铜闸 / Shoal Glowing Verdigris Bronze Sluice).
 *
 * Half-submerged shoal ancient verdigris-patina bronze sluice gate grounded at y = 0:
 * - Silt-and-pebble shoal shelf framing a clean recessed dry-stone shoal channel cavity
 *   with river-cobble paving and scattered smooth pebbles (ZERO baked flat water voxels).
 * - Weathered river-cobble masonry wing walls and downstream training walls flaring outward
 *   from twin bronze-clad gate piers.
 * - Half-raised ancient verdigris-patina bronze sluice gate leaf with carved glowing teal
 *   rune seal inlays (`emissive_glass`) across the gate plate, pier niches, and lintel crest.
 * - Broken spoked bronze ratchet wheel, winch drum, and draped hoist chains on the east pier,
 *   plus marsh reed clusters, driftwood snag, and sunken clue shard on the silt banks.
 * - Dry hollow channel with volumetric `fluidContainers` + `fluidSources` sidecars
 *   (`surface` + `cascade`), `kineticParts = []`, and `kineticMetadata`.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_clu_submerged_bronze_sluice';

const VOXEL_SIZE = 0.035; // 3.5cm flora_and_landforms V3 standard (<= 0.05m)
const DIM_X = 132; // 4.62m
const DIM_Y = 82; // 2.87m
const DIM_Z = 116; // 4.06m

const CX = 66;
const CZ = 58;

const FLOOR_VY = 8; // 0.280m recessed dry-stone shoal channel bed
const WATER_VY = 16; // 0.560m runtime shoal water surface
const RIM_VY = 22; // 0.770m silt-and-cobble shoal bank crest

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

export const facadePlan = Object.freeze({
  a: 10,
  b: 122,
  c: 10,
  d: 106,
  grade: 0,
  plate: 74,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'shoal_bronze_sluice_channel_cavity',
    kind: 'sluice_channel',
    closedShell: true,
    initialMass: 0,
    capacityL: 3400,
    floorY: r4(FLOOR_VY * VOXEL_SIZE),
    rimY: r4(RIM_VY * VOXEL_SIZE),
    boundsLocal: Object.freeze({
      min: Object.freeze([r4((36 - CX) * VOXEL_SIZE), r4(FLOOR_VY * VOXEL_SIZE), r4((10 - CZ) * VOXEL_SIZE)]),
      max: Object.freeze([r4((96 - CX) * VOXEL_SIZE), r4(RIM_VY * VOXEL_SIZE), r4((106 - CZ) * VOXEL_SIZE)]),
    }),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'shoal_bronze_sluice_spill_source',
    thicknessM: 0.78,
    aeratedCore: true,
    flowVelocityMps: 1.45,
    causticDepthAbsorption: 0.54,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze({ x: 0, y: r4(WATER_VY * VOXEL_SIZE), z: 0.45 }),
      Object.freeze({ x: 0, y: r4(WATER_VY * VOXEL_SIZE), z: 1.15 }),
    ]),
  }),
]);

export const weatherCurtainSpec = Object.freeze({
  everydayProfile: Object.freeze({
    fogDensity: 0.022,
    mistLayerHeightM: 0.72,
    sprayIntensity: 0.34,
    windDriftMps: 1.2,
  }),
  anomalyOverrideSpec: Object.freeze({
    eventGated: true,
    defaultActive: false,
    anomalyKind: 'verdigris_tide_surge',
  }),
});

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_sluice_channel_inspect',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.18 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: r4(RIM_VY * VOXEL_SIZE), z: 1.45 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.35 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_sluice_winch',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.65, y: 0, z: 0 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.12, y: 2.1, z: 0 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.85, y: 0, z: 0 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_sluice_rune',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.45, y: 0, z: 0.45 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.32, z: -0.1 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.65, y: 0, z: 0.45 }), yaw: -Math.PI / 2 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'sluice_channel_station',
      kind: 'station',
      domain: 'exploration',
      socket: 'sock_sluice_channel_inspect',
      at: Object.freeze([0, r4(RIM_VY * VOXEL_SIZE), 1.45]),
    }),
    Object.freeze({
      id: 'sluice_winch_control',
      kind: 'control',
      socket: 'sock_sluice_winch',
      at: Object.freeze([1.12, 2.1, 0]),
    }),
    Object.freeze({
      id: 'sluice_rune_light',
      kind: 'light',
      socket: 'sock_sluice_rune',
      at: Object.freeze([0, 1.32, -0.1]),
    }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  fluidContainers,
});

export const kineticMetadata = Object.freeze([
  Object.freeze({
    id: 'broken_bronze_ratchet_wheel',
    mode: 'rotate',
    axis: 'x',
    speedRadPerSec: 0,
    description: 'Jammed and partially broken east-pier bronze ratchet hoist wheel',
  }),
  Object.freeze({
    id: 'verdigris_sluice_gate_leaf',
    mode: 'actuator',
    axis: 'y',
    minOffsetMeters: 0,
    maxOffsetMeters: r4(18 * VOXEL_SIZE),
    description: 'Half-submerged verdigris bronze sluice gate leaf with glowing teal rune seal',
  }),
]);

export const spec = Object.freeze({
  id: entryId,
  name: '浅滩微光铜闸',
  nameZh: '浅滩微光铜闸',
  nameEn: 'Shoal Glowing Verdigris Bronze Sluice',
  lore: '半淹于河滩砾石浅槽中的古代青铜绿锈水闸，河卵石翼墙夹峙，闸板与闸墩嵌刻微光青色符印，东侧残缺棘轮静立于芦苇淤滩间。',
  category: 'biome_wonder',
  archetype: 'BiomeAndLandformBase',
  baseClass: 'BiomeAndLandformBase',
  polityId: 'kingdom_greyharbor_south',
  grade: 0,
  footprintW: r3(128 * VOXEL_SIZE),
  footprintD: r3(112 * VOXEL_SIZE),
  wallHeightM: r3(78 * VOXEL_SIZE),
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
});

function coarsePaint(kind, hex, step = 4) {
  const fn = paint(kind, hex);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
}

function resolveColor(col, x, y, z) {
  return typeof col === 'function' ? col(x, y, z) : col;
}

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

function hash2(x, z) {
  const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function setVox(g, x, y, z, color, mat = 1) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, resolveColor(color, ix, iy, iz), mat);
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colorFn, mat = 1) {
  const ax = Math.max(0, Math.round(x0));
  const ay = Math.max(0, Math.round(y0));
  const az = Math.max(0, Math.round(z0));
  const bx = Math.min(g.dimX - 1, Math.round(x1));
  const by = Math.min(g.dimY - 1, Math.round(y1));
  const bz = Math.min(g.dimZ - 1, Math.round(z1));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        g.set(x, y, z, resolveColor(colorFn, x, y, z), mat);
      }
    }
  }
}

function addReedCluster(g, cx, baseY, cz, count, P) {
  for (let i = 0; i < count; i += 1) {
    const ang = i * 2.39996;
    const rad = 0.8 + (i % 4) * 1.15;
    const rx = Math.round(cx + Math.cos(ang) * rad);
    const rz = Math.round(cz + Math.sin(ang) * rad);
    const height = 14 + Math.round(hash2(rx + i, rz) * 16);
    const leanX = Math.cos(ang) * 0.14;
    const leanZ = Math.sin(ang) * 0.14;
    const hasCattail = i % 3 === 0;
    for (let h = 0; h < height; h += 1) {
      const px = Math.round(rx + h * leanX);
      const pz = Math.round(rz + h * leanZ);
      const py = baseY + h;
      let col = h < 5 ? P.reedBase : h < height - 5 ? P.reedMid : P.reedTip;
      if (hasCattail && h >= height - 6 && h <= height - 2) {
        col = P.cattailBrown;
      }
      setVox(g, px, py, pz, col, 1);
    }
  }
}

function addBoulder(g, cx, cy, cz, rx, ry, rz, P) {
  for (let dy = -ry; dy <= ry; dy += 1) {
    for (let dz = -rz; dz <= rz; dz += 1) {
      for (let dx = -rx; dx <= rx; dx += 1) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz);
        if (d > 1.0) continue;
        const x = Math.round(cx + dx);
        const y = Math.round(cy + dy);
        const z = Math.round(cz + dz);
        const top = dy >= ry * 0.45;
        const col = top && hash2(x, z) > 0.45 ? P.mossGreen : hash2(x + y, z) > 0.5 ? P.cobbleLight : P.cobbleMid;
        setVox(g, x, y, z, col, 1);
      }
    }
  }
}

export function build(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    siltDark: coarsePaint('plaster', 0x524b3d, 4),
    siltWarm: coarsePaint('plaster', 0x6d6350, 4),
    sandbar: coarsePaint('plaster', 0x8c7f67, 4),
    pebblePale: 0x9a9486,
    pebbleSlate: 0x5f6466,
    bedStone: coarsePaint('ashlar', 0x4a4f4c, 4),
    cobbleDark: coarsePaint('ashlar', 0x4c5150, 4),
    cobbleMid: coarsePaint('ashlar', 0x696e6b, 4),
    cobbleLight: 0x838882,
    mortar: 0x41443f,
    mossGreen: 0x4d6b41,
    mossWet: 0x3a5435,
    bronzeDark: 0x493e2e,
    bronzeMid: 0x6c593c,
    bronzeBurnished: 0x8f7549,
    verdigrisDeep: 0x38695e,
    verdigrisBright: 0x549482,
    verdigrisPale: 0x78b5a2,
    ironAxle: 0x3a3d40,
    driftwood: coarsePaint('timber', 0x7b6d5b, 4),
    reedBase: 0x4d5d38,
    reedMid: 0x6c7c46,
    reedTip: 0x94935a,
    cattailBrown: 0x5d3d28,
    runeTealBright: 0x44f0dd,
    runeTealCore: 0x7cfcf0,
  };

  // =========================================================================
  // 1. SILT-AND-PEBBLE SHOAL SHELF & RECESSED DRY-STONE CHANNEL CAVITY
  //    (Grounded directly at y = 0; ZERO baked flat water voxels)
  // =========================================================================
  for (let z = 2; z <= 113; z += 1) {
    for (let x = 2; x <= 129; x += 1) {
      const nx = (x - CX) / 64;
      const nz = (z - CZ) / 56;
      const edgeNoise = (hash2(Math.floor(x / 6), Math.floor(z / 6)) - 0.5) * 0.14;
      const footprintDist = Math.hypot(nx, nz) + edgeNoise;
      if (footprintDist > 1.03) continue;

      // Channel meanders gently and widens into a downstream plunge pool for z > 58
      const channelCenter = CX + Math.sin(z * 0.055) * 2.5;
      const halfWidth = z < 48 ? 20 : z <= 62 ? 19 : 20 + Math.min(8, (z - 62) * 0.22);
      const dxChan = Math.abs(x - channelCenter);

      let topY;
      if (dxChan <= halfWidth && z >= 8 && z <= 107) {
        // Recessed dry-stone shoal channel cavity floor at FLOOR_VY (8)
        // Slight stone sill step right under the sluice throat (z = 52..57)
        topY = z >= 52 && z <= 57 ? FLOOR_VY + 1 : FLOOR_VY;
      } else if (dxChan <= halfWidth + 7 && z >= 6 && z <= 109) {
        // Sloped cobble-and-silt inner bank rising from FLOOR_VY to RIM_VY
        const t = Math.min(1, Math.max(0, (dxChan - halfWidth) / 7));
        topY = Math.round(FLOOR_VY + t * (RIM_VY - FLOOR_VY));
      } else {
        // Outer silt-and-pebble shoal shelf with gentle mounding (y = 17..23)
        const undul = Math.round(Math.sin(x * 0.09) * 1.4 + Math.cos(z * 0.11) * 1.4);
        const taper = footprintDist > 0.88 ? Math.round((footprintDist - 0.88) * 32) : 0;
        topY = Math.max(6, Math.min(RIM_VY + 2, RIM_VY - 1 + undul - taper));
      }

      for (let y = 0; y <= topY; y += 1) {
        const isSurface = y === topY;
        const isChannelFloor = dxChan <= halfWidth && z >= 8 && z <= 107;
        let col;
        if (!isSurface) {
          col = y < 5 ? P.bedStone : P.siltDark;
        } else if (isChannelFloor) {
          // Dressed dry-stone shoal floor slabs with scattered river pebbles
          const slab = ((Math.floor(x / 5) + Math.floor(z / 5)) & 1) === 0;
          const peb = hash2(x, z);
          col = peb > 0.9 ? P.pebblePale : peb > 0.8 ? P.pebbleSlate : slab ? P.bedStone : P.cobbleDark;
        } else if (topY <= WATER_VY + 1) {
          col = hash2(x, z) > 0.55 ? P.siltDark : P.mossWet;
        } else {
          const h = hash2(Math.floor(x / 2), Math.floor(z / 2));
          col = h > 0.72 ? P.sandbar : h > 0.42 ? P.siltWarm : h > 0.2 ? P.pebblePale : P.mossGreen;
        }
        g.set(x, y, z, resolveColor(col, x, y, z), 1);
      }

      // Scattered protruding river pebbles on the dry-stone channel bed (y = FLOOR_VY + 1)
      if (dxChan <= halfWidth - 3 && z >= 14 && z <= 102 && !(z >= 50 && z <= 60)) {
        const pRand = hash2(x * 3, z * 3);
        if (pRand > 0.965) {
          setVox(g, x, FLOOR_VY + 1, z, pRand > 0.982 ? P.pebblePale : P.pebbleSlate, 1);
        }
      }
    }
  }

  // =========================================================================
  // 2. WEATHERED RIVER-COBBLE WING WALLS & TRAINING WALLS (y = 8..42)
  // =========================================================================
  const cobbleWallColor = (x, y, z) => {
    if (y % 4 === 0 && ((x + z) % 5 === 0)) return P.mortar;
    const h = hash2(Math.floor(x / 2), Math.floor((y + z) / 2));
    if (y <= WATER_VY + 2 && h > 0.45) return P.mossWet;
    if (h > 0.78) return P.mossGreen;
    if (h > 0.5) return P.cobbleLight;
    if (h > 0.22) return resolveColor(P.cobbleMid, x, y, z);
    return resolveColor(P.cobbleDark, x, y, z);
  };

  // West & East stepped flaring wing walls
  for (const side of [-1, 1]) {
    for (let step = 0; step < 32; step += 1) {
      const wx = side < 0 ? 42 - step : 90 + step;
      const zCenter = 54 + Math.round(step * 0.28);
      const wallTop = Math.max(24, 42 - Math.floor(step * 0.52));
      const thick = step < 12 ? 5 : 4;
      fillBox(g, wx, FLOOR_VY, zCenter - thick, wx, wallTop, zCenter + thick, cobbleWallColor, 1);
      // Capstone coping course
      fillBox(g, wx, wallTop + 1, zCenter - thick - 1, wx, wallTop + 2, zCenter + thick + 1, P.cobbleLight, 1);
      if (step % 7 === 3) {
        // Moss tuft on weathered coping
        setVox(g, wx, wallTop + 3, zCenter, P.mossGreen, 1);
      }
    }

    // Downstream training walls framing the recessed shoal plunge pool
    for (let dz = 0; dz < 26; dz += 1) {
      const z = 62 + dz;
      const xOuter = side < 0 ? 41 - Math.round(dz * 0.25) : 91 + Math.round(dz * 0.25);
      const topH = Math.max(20, 32 - Math.floor(dz * 0.42));
      const x0 = side < 0 ? xOuter - 4 : xOuter;
      const x1 = side < 0 ? xOuter : xOuter + 4;
      fillBox(g, x0, FLOOR_VY, z, x1, topH, z, cobbleWallColor, 1);
      fillBox(g, x0, topH + 1, z, x1, topH + 1, z, P.cobbleLight, 1);
    }

    // Upstream short abutment buttresses
    for (let dz = 0; dz < 16; dz += 1) {
      const z = 47 - dz;
      const xOuter = side < 0 ? 42 - Math.round(dz * 0.2) : 90 + Math.round(dz * 0.2);
      const topH = Math.max(22, 34 - Math.floor(dz * 0.65));
      const x0 = side < 0 ? xOuter - 4 : xOuter;
      const x1 = side < 0 ? xOuter : xOuter + 4;
      fillBox(g, x0, FLOOR_VY, z, x1, topH, z, cobbleWallColor, 1);
    }
  }

  // =========================================================================
  // 3. TWIN BRONZE-CLAD SLUICE GATE PIERS & OVERHEAD LINTEL ARCH (y = 8..77)
  // =========================================================================
  const bronzeColor = (x, y, z) => {
    const h = hash2(Math.floor(x / 2), Math.floor((y + z) / 2));
    // Stronger verdigris patina near and just above the waterline
    if (y <= WATER_VY + 12) {
      if (h > 0.6) return P.verdigrisPale;
      if (h > 0.28) return P.verdigrisBright;
      return P.verdigrisDeep;
    }
    if (h > 0.72) return P.verdigrisBright;
    if (h > 0.5) return P.verdigrisDeep;
    if (h > 0.24) return P.bronzeMid;
    return P.bronzeDark;
  };

  for (const px0 of [39, 83]) {
    const px1 = px0 + 10;
    // Lower masonry-and-bronze pier plinth
    fillBox(g, px0 - 1, FLOOR_VY, 48, px1 + 1, 24, 62, cobbleWallColor, 1);
    // Main cast-bronze clad pier shaft
    fillBox(g, px0, 24, 49, px1, 66, 61, bronzeColor, 'forged_metal');
    // Front & rear beveled cutwater buttresses
    fillBox(g, px0 + 2, FLOOR_VY, 46, px1 - 2, 46, 48, cobbleWallColor, 1);
    fillBox(g, px0 + 2, FLOOR_VY, 62, px1 - 2, 46, 64, cobbleWallColor, 1);
    // Pier capital cornice & finial cap
    fillBox(g, px0 - 1, 66, 48, px1 + 1, 69, 62, P.bronzeBurnished, 'forged_metal');
    fillBox(g, px0 + 1, 70, 50, px1 - 1, 73, 60, P.verdigrisDeep, 'forged_metal');
    fillBox(g, px0 + 3, 74, 52, px1 - 3, 75, 58, P.verdigrisPale, 'forged_metal');
    // Bronze vertical guide-slot ribs on inner faces
    const innerX = px0 < CX ? px1 : px0;
    fillBox(g, innerX, 14, 52, innerX, 62, 53, P.bronzeDark, 'forged_metal');
    fillBox(g, innerX, 14, 57, innerX, 62, 58, P.bronzeDark, 'forged_metal');
    // Glowing teal rune strips recessed on front & rear pier pilasters (`emissive_glass`)
    const runeX = px0 + 5;
    for (let ry = 28; ry <= 54; ry += 1) {
      if (ry % 6 === 0) continue;
      setVox(g, runeX, ry, 49, ry % 3 === 0 ? P.runeTealCore : P.runeTealBright, 'emissive_glass');
      setVox(g, runeX, ry, 61, ry % 3 === 0 ? P.runeTealCore : P.runeTealBright, 'emissive_glass');
    }
  }

  // Heavy overhead bronze-framed lintel beam & central arched pediment crest (y = 59..77)
  fillBox(g, 38, 59, 50, 94, 67, 60, bronzeColor, 'forged_metal');
  // Upper stepped bronze cornice
  fillBox(g, 40, 68, 49, 92, 70, 61, P.bronzeBurnished, 'forged_metal');
  // Central arched crest reaching y = 77 (spanY = 78 voxels)
  for (let x = 52; x <= 80; x += 1) {
    const dx = Math.abs(x - CX);
    const crestH = 77 - Math.floor((dx * dx) / 28);
    if (crestH >= 71) {
      fillBox(g, x, 71, 51, x, crestH, 59, bronzeColor, 'forged_metal');
      setVox(g, x, crestH, 50, P.verdigrisPale, 'forged_metal');
      setVox(g, x, crestH, 60, P.verdigrisPale, 'forged_metal');
    }
  }
  // Lintel keystone glowing teal rune sigil (`emissive_glass`)
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      if (Math.abs(dx) + Math.abs(dy) <= 3 && (Math.abs(dx) + Math.abs(dy) >= 2 || (dx === 0 && dy === 0))) {
        const col = dx === 0 && dy === 0 ? P.runeTealCore : P.runeTealBright;
        setVox(g, CX + dx, 64 + dy, 49, col, 'emissive_glass');
        setVox(g, CX + dx, 64 + dy, 61, col, 'emissive_glass');
      }
    }
  }

  // =========================================================================
  // 4. HALF-SUBMERGED VERDIGRIS BRONZE SLUICE GATE LEAF & RUNE SEAL INLAYS
  //    (y = 21..56, leaving open spillway throat y = 8..20 for runtime water)
  // =========================================================================
  for (let y = 21; y <= 56; y += 1) {
    for (let x = 49; x <= 83; x += 1) {
      // Slight ancient broken notch on upper-left edge of the sluice plate
      if (y >= 52 && x >= 52 && x <= 57 && y + x > 106) continue;
      const isRib =
        y === 21 || y === 22 || y === 31 || y === 45 || y === 55 || y === 56 ||
        x === 49 || x === 50 || x === 82 || x === 83 || x === 58 || x === 74;
      for (let z = 54; z <= 56; z += 1) {
        const col = isRib ? (y < 32 ? P.verdigrisBright : P.bronzeBurnished) : bronzeColor(x, y, z);
        g.set(x, y, z, col, 'forged_metal');
      }
      if (isRib) {
        // Raised cast-bronze relief ribs on front & rear faces
        setVox(g, x, y, 53, y < 32 ? P.verdigrisPale : P.bronzeDark, 'forged_metal');
        setVox(g, x, y, 57, y < 32 ? P.verdigrisPale : P.bronzeDark, 'forged_metal');
      }
    }
  }

  // Carved glowing teal circular-and-diamond rune seal inlay on the gate leaf (`emissive_glass`)
  const sealCY = 38;
  for (let dy = -8; dy <= 8; dy += 1) {
    for (let dx = -8; dx <= 8; dx += 1) {
      const dist = Math.hypot(dx, dy);
      const manh = Math.abs(dx) + Math.abs(dy);
      const onRing = dist >= 6.4 && dist <= 7.8;
      const onDiamond = manh >= 4 && manh <= 5;
      const onCore = dist <= 1.5;
      const onCross = (dx === 0 && Math.abs(dy) <= 7) || (dy === 0 && Math.abs(dx) <= 7);
      if (onRing || onDiamond || onCore || (onCross && dist >= 4.2)) {
        const col = onCore || onDiamond ? P.runeTealCore : P.runeTealBright;
        setVox(g, CX + dx, sealCY + dy, 53, col, 'emissive_glass');
        setVox(g, CX + dx, sealCY + dy, 57, col, 'emissive_glass');
      }
    }
  }

  // =========================================================================
  // 5. BROKEN BRONZE RATCHET WHEEL, WINCH DRUM & HOIST CHAINS (East Pier)
  // =========================================================================
  // Horizontal iron-and-bronze winch shaft across the top of the piers (y = 63, z = 55)
  fillBox(g, 46, 62, 54, 102, 64, 56, P.ironAxle, 'forged_metal');
  // Twin vertical bronze hoist chains descending from winch drum to gate leaf
  for (const chainX of [56, 76]) {
    for (let y = 55; y <= 63; y += 1) {
      const linkCol = y % 2 === 0 ? P.bronzeBurnished : P.verdigrisDeep;
      setVox(g, chainX, y, 54, linkCol, 'forged_metal');
      setVox(g, chainX, y, 56, linkCol, 'forged_metal');
    }
  }

  // Broken spoked verdigris-bronze ratchet wheel mounted at x = 97..99, centered at (y=63, z=55)
  const wheelCY = 63;
  const wheelCZ = 55;
  const wheelR = 11;
  for (let dy = -wheelR - 1; dy <= wheelR + 1; dy += 1) {
    for (let dz = -wheelR - 1; dz <= wheelR + 1; dz += 1) {
      const r = Math.hypot(dy, dz);
      const ang = Math.atan2(dy, dz);
      // Break out upper-front sector (0.35..1.35 rad) to depict a fractured ancient ratchet wheel
      if (ang > 0.35 && ang < 1.35 && r > 4.2) continue;

      const onHub = r <= 2.6;
      const onRim = r >= wheelR - 2.0 && r <= wheelR;
      const onTooth = r > wheelR && r <= wheelR + 1.4 && (Math.round((ang + Math.PI) * 3.8) % 2 === 0);
      const onSpoke =
        r > 2.4 &&
        r < wheelR - 1.5 &&
        (Math.abs(dy) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dy) - Math.abs(dz)) <= 1);

      if (onHub || onRim || onTooth || onSpoke) {
        const col = onHub ? P.ironAxle : onTooth ? P.verdigrisPale : onRim ? P.verdigrisBright : P.bronzeMid;
        fillBox(g, 97, wheelCY + dy, wheelCZ + dz, 99, wheelCY + dy, wheelCZ + dz, col, 'forged_metal');
      }
    }
  }
  // Ratchet pawl bracket bolted onto east pier face
  fillBox(g, 94, 52, 53, 98, 55, 58, P.bronzeDark, 'forged_metal');
  fillBox(g, 96, 55, 50, 98, 60, 53, P.verdigrisDeep, 'forged_metal');

  // =========================================================================
  // 6. MARSH REED CLUSTERS, DRIFTWOOD SNAG, MOSSY BOULDERS & CLUE SHARD
  // =========================================================================
  // Reed clusters on west and east silt-and-pebble shoal shelves
  addReedCluster(g, 18, 20, 28, 12, P);
  addReedCluster(g, 24, 20, 84, 14, P);
  addReedCluster(g, 112, 20, 26, 13, P);
  addReedCluster(g, 108, 20, 88, 15, P);
  addReedCluster(g, 32, 19, 98, 9, P);
  addReedCluster(g, 98, 19, 18, 10, P);

  // Mossy river boulders along the shoal shelf edges
  addBoulder(g, 24, 21, 44, 6, 4, 5, P);
  addBoulder(g, 110, 21, 70, 7, 5, 6, P);
  addBoulder(g, 30, 19, 76, 5, 3, 4, P);
  addBoulder(g, 102, 19, 38, 5, 3, 5, P);

  // Half-buried waterlogged driftwood snag on the SW shoal bank
  for (let i = 0; i < 22; i += 1) {
    const dx = 16 + i;
    const dz = 74 + Math.round(i * 0.55);
    const dy = 20 + Math.round(Math.sin(i * 0.25) * 1.2);
    fillBox(g, dx, dy, dz, dx + 1, dy + 2, dz + 1, P.driftwood, 1);
    if (i === 12) {
      // Forked snag branch
      for (let b = 0; b < 7; b += 1) {
        setVox(g, dx + b, dy + 2 + Math.floor(b * 0.5), dz - b, P.driftwood, 1);
      }
    }
  }

  // Sunken bronze clue tablet shard with faint teal rune pip on the west bank
  fillBox(g, 26, 20, 66, 32, 24, 69, P.verdigrisDeep, 'forged_metal');
  fillBox(g, 27, 25, 67, 31, 27, 68, P.bronzeMid, 'forged_metal');
  setVox(g, 29, 23, 66, P.runeTealBright, 'emissive_glass');
  setVox(g, 29, 24, 66, P.runeTealCore, 'emissive_glass');

  // =========================================================================
  // 7. DRY HOLLOW CHANNEL + VOLUMETRIC FLUID SIDECARS (ZERO BAKED WATER)
  // =========================================================================
  const handle = finish(entryId, g, ctx, {
    spec,
    facadePlan,
    interiorMeta,
    fluidContainers,
    fluidSources,
    weatherCurtainSpec,
    interactionSockets,
    atomicSpec,
    kineticParts,
    kineticMetadata,
    groundOffsetY: 0,
  });

  if (handle && typeof handle === 'object') {
    handle.fluidContainers = fluidContainers;
    handle.fluidSources = fluidSources;
    handle.weatherCurtainSpec = weatherCurtainSpec;
    handle.interactionSockets = interactionSockets;
    handle.atomicSpec = atomicSpec;
    handle.kineticParts = kineticParts;
  }

  return handle;
}

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  fluidContainers,
  fluidSources,
  weatherCurtainSpec,
  interactionSockets,
  atomicSpec,
  kineticParts,
  kineticMetadata,
  spec,
  build,
});
