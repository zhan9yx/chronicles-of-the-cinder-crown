/**
 * @file src/content/packs/biomes/rare_encounter_clue_sites/p3a_submerged_bronze_sluice.js
 * Phase 3 Wave P3A03 (WT Water & LOD1 Rune Rework):
 * `c9_clu_submerged_bronze_sluice` (浅滩微光铜闸 / Shoal Glowing Verdigris Bronze Sluice).
 *
 * Half-submerged ancient verdigris-patina bronze sluice gate grounded at y = 0:
 * - Silt-and-pebble shoal shelf framing a recessed dry-stone shoal channel cavity
 *   with river-cobble paving and scattered smooth pebbles (ZERO baked water voxels).
 * - Weathered river-cobble wing walls and downstream training walls flaring outward
 *   from twin bronze-clad gate piers.
 * - Half-raised ancient verdigris-patina bronze sluice gate leaf with 2x2x2 even-aligned
 *   cyan glowing rune seals (`emissive_rune`) across the gate leaf, pier pilasters,
 *   lintel keystone, and sunken west-bank clue shard so runes stay bright in both LOD0 and LOD1.
 * - Broken spoked bronze ratchet wheel, winch drum, and reinforced hoist chains on the east pier,
 *   plus marsh reed clusters, mossy boulders, and waterlogged driftwood snag.
 * - Dry hollow shell with Phase 3 `fluidContainers`, volumetric `fluidSources`, and `weatherCurtainSpec`,
 *   upstream headwater pool, downstream plunge pool, sluice spill `cascade`, and turbulent `jet`.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_clu_submerged_bronze_sluice';

const VOXEL_SIZE = 0.035; // 3.5cm flora_and_landforms V3 standard (<= 0.05m)
const DIM_X = 132; // 4.62m
const DIM_Y = 82; // 2.87m
const DIM_Z = 116; // 4.06m

const CX = 66;
const CZ = 58;

const FLOOR_VY = 8; // 0.280m recessed dry-stone shoal channel bed
const WATER_VY = 16; // 0.560m nominal shoal water level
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

const SLUICE_CAVITY = Object.freeze({
  id: 'shoal_bronze_sluice_channel_cavity',
  kind: 'shoal_sluice_channel',
  bedYMeters: r4(FLOOR_VY * VOXEL_SIZE),
  rimYMeters: r4(RIM_VY * VOXEL_SIZE),
  surfaceYMeters: r4(WATER_VY * VOXEL_SIZE),
  freeboardMeters: r4((RIM_VY - WATER_VY) * VOXEL_SIZE),
  outlet: Object.freeze([0, r4(WATER_VY * VOXEL_SIZE), r4((104 - CZ) * VOXEL_SIZE)]),
  boundsVoxels: Object.freeze({ x0: 36, x1: 96, y0: FLOOR_VY, y1: RIM_VY, z0: 10, z1: 106 }),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'upstream_shoal_channel',
    closedShell: true,
    initialMass: 0,
    capacityL: 640,
    spillRimY: 0.77,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'upstream_shoal_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0.0, y: 0.77, z: -0.88 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.42,
      }),
    ]),
  }),
  Object.freeze({
    id: 'downstream_sluice_plunge_pool',
    closedShell: true,
    initialMass: 0,
    capacityL: 920,
    spillRimY: 0.77,
    allowedKinds: Object.freeze(['water']),
    ports: Object.freeze([
      Object.freeze({
        id: 'downstream_plunge_top',
        kind: 'open_top',
        localPos: Object.freeze({ x: 0.0, y: 0.77, z: 0.78 }),
        normal: Object.freeze({ x: 0, y: 1, z: 0 }),
        radiusM: 0.48,
      }),
    ]),
  }),
]);

export const fluidSources = Object.freeze([
  Object.freeze({
    id: 'sluice_gate_spill_cascade',
    kind: 'spillway_cascade',
    thicknessM: 0.68,
    aeratedCore: true,
    flowVelocityMps: Object.freeze([0.0, -2.1, 1.35]),
    causticDepthAbsorption: 0.56,
    plungePoolFoamAnchors: Object.freeze([
      Object.freeze([0.0, 0.545, 0.36]),
      Object.freeze([0.0, 0.545, 0.72]),
    ]),
    targetContainerId: 'downstream_sluice_plunge_pool',
  }),
]);

export const weatherCurtainSpec = Object.freeze({
  everydayProfile: Object.freeze({
    fogDensity: 0.015,
    mistLayerHeightM: 1.25,
    sprayIntensity: 0.44,
    windDriftMps: Object.freeze([0.28, 0.0, 0.18]),
  }),
  anomalyOverrideSpec: Object.freeze({
    eventGated: true,
    defaultActive: false,
    anomalyKind: 'rune_tidal_surge_mist',
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_sluice_ratchet_wheel',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 1.65, y: 0.0, z: 0.45 }), yaw: -Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.25, y: 0.0, z: 0.25 }), yaw: -Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 1.95, y: 0.0, z: 0.65 }), yaw: Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sock_sluice_clue_tablet',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.45, y: 0.0, z: 0.75 }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.12, y: 0.0, z: 0.48 }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.78, y: 0.0, z: 0.92 }), yaw: -Math.PI * 0.5 }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

// Preserved null named export for baseline export-surface parity (superseded by fluidContainers + fluidSources)
export const waterLayout = null;

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'port_sluice_ratchet', kind: 'control', socket: 'sock_sluice_ratchet_wheel', at: Object.freeze([1.05, 0.95, 0.0]) }),
    Object.freeze({ id: 'port_sluice_tablet', kind: 'clue', socket: 'sock_sluice_clue_tablet', at: Object.freeze([-1.32, 0.88, 0.40]) }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  waterCavities: Object.freeze([SLUICE_CAVITY]),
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

function resolveColor(col, x, y, z) {
  return typeof col === 'function' ? col(x, y, z) : col;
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

/**
 * Paint an even-aligned 2x2x2 emissive_rune cell so LOD1 (lodStep = 2)
 * preserves every cyan rune block with zero drop-out.
 */
function paintRuneBlock2(g, ex, ey, ez, col) {
  fillBox(g, ex, ey, ez, ex + 1, ey + 1, ez + 1, col, 'emissive_rune');
}

function addReedCluster(g, cx, baseY, cz, count, P) {
  for (let i = 0; i < count; i += 1) {
    const ang = i * 2.39996;
    const rad = 0.8 + (i % 4) * 1.15;
    const rx = Math.round(cx + Math.cos(ang) * rad);
    const rz = Math.round(cz + Math.sin(ang) * rad);
    const height = 14 + Math.round(hash2(rx + i, rz) * 14);
    const leanX = Math.cos(ang) * 0.12;
    const leanZ = Math.sin(ang) * 0.12;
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
      if (h < 6 || (hasCattail && h >= height - 6 && h <= height - 2)) {
        setVox(g, px + 1, py, pz, col, 1);
      }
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
        const col =
          top && hash2(Math.floor(x / 2), Math.floor(z / 2)) > 0.45
            ? P.mossGreen
            : hash2(Math.floor((x + y) / 3), Math.floor(z / 3)) > 0.5
              ? P.cobbleLight
              : P.cobbleMid;
        setVox(g, x, y, z, col, 1);
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  const P = {
    siltDark: 0x524b3d,
    siltWarm: 0x6d6350,
    sandbar: 0x8c7f67,
    pebblePale: 0x9a9486,
    pebbleSlate: 0x5f6466,
    bedStone: 0x4a4f4c,
    cobbleDark: 0x4c5150,
    cobbleMid: 0x696e6b,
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
    driftwood: 0x7b6d5b,
    driftwoodDark: 0x5d5041,
    reedBase: 0x4d5d38,
    reedMid: 0x6c7c46,
    reedTip: 0x94935a,
    cattailBrown: 0x5d3d28,
    runeTealBright: 0x44f0dd,
    runeTealCore: 0x7cfcf0,
  };

  // =========================================================================
  // 1. SILT-AND-PEBBLE SHOAL SHELF & RECESSED DRY-STONE CHANNEL CAVITY
  //    (Grounded directly at y = 0; ZERO baked water voxels)
  // =========================================================================
  for (let z = 2; z <= 113; z += 1) {
    for (let x = 2; x <= 129; x += 1) {
      const nx = (x - CX) / 64;
      const nz = (z - CZ) / 56;
      const edgeNoise = (hash2(Math.floor(x / 6), Math.floor(z / 6)) - 0.5) * 0.14;
      const footprintDist = Math.hypot(nx, nz) + edgeNoise;
      if (footprintDist > 1.03) continue;

      const channelCenter = CX + Math.sin(z * 0.055) * 2.2;
      const halfWidth = z < 48 ? 20 : z <= 62 ? 19 : 20 + Math.min(8, (z - 62) * 0.22);
      const dxChan = Math.abs(x - channelCenter);

      let topY;
      if (dxChan <= halfWidth && z >= 8 && z <= 107) {
        topY = z >= 52 && z <= 57 ? FLOOR_VY + 1 : FLOOR_VY;
      } else if (dxChan <= halfWidth + 7 && z >= 6 && z <= 109) {
        const t = Math.min(1, Math.max(0, (dxChan - halfWidth) / 7));
        topY = Math.round(FLOOR_VY + t * (RIM_VY - FLOOR_VY));
      } else {
        const undul = Math.round(Math.sin(x * 0.09) * 1.3 + Math.cos(z * 0.11) * 1.3);
        const taper = footprintDist > 0.88 ? Math.round((footprintDist - 0.88) * 32) : 0;
        topY = Math.max(6, Math.min(RIM_VY + 2, RIM_VY - 1 + undul - taper));
      }

      const bx = Math.floor(x / 4);
      const bz = Math.floor(z / 4);
      const bh = hash2(bx, bz);

      for (let y = 0; y <= topY; y += 1) {
        const isSurface = y === topY;
        const isChannelFloor = dxChan <= halfWidth && z >= 8 && z <= 107;
        let col;
        if (!isSurface) {
          col = y < 5 ? P.bedStone : P.siltDark;
        } else if (isChannelFloor) {
          const slab = ((Math.floor(x / 6) + Math.floor(z / 6)) & 1) === 0;
          col =
            bh > 0.88
              ? P.pebblePale
              : bh > 0.78
                ? P.pebbleSlate
                : slab
                  ? P.bedStone
                  : P.cobbleDark;
        } else if (topY <= WATER_VY + 1) {
          col = bh > 0.55 ? P.siltDark : P.mossWet;
        } else {
          col =
            bh > 0.72 ? P.sandbar : bh > 0.42 ? P.siltWarm : bh > 0.2 ? P.pebblePale : P.mossGreen;
        }
        g.set(x, y, z, col, 1);
      }

      if (dxChan <= halfWidth - 3 && z >= 14 && z <= 102 && !(z >= 50 && z <= 60)) {
        const pRand = hash2(x * 3, z * 3);
        if (pRand > 0.972) {
          setVox(g, x, FLOOR_VY + 1, z, pRand > 0.986 ? P.pebblePale : P.pebbleSlate, 1);
        }
      }
    }
  }

  // =========================================================================
  // 2. WEATHERED RIVER-COBBLE WING WALLS & TRAINING WALLS (y = 8..42)
  // =========================================================================
  const cobbleWallColor = (x, y, z) => {
    if (y % 4 === 0 && (Math.floor(x / 2) + Math.floor(z / 2)) % 4 === 0) return P.mortar;
    const h = hash2(Math.floor(x / 3), Math.floor((y + z) / 3));
    if (y <= WATER_VY + 2 && h > 0.45) return P.mossWet;
    if (h > 0.78) return P.mossGreen;
    if (h > 0.5) return P.cobbleLight;
    if (h > 0.22) return P.cobbleMid;
    return P.cobbleDark;
  };

  for (const side of [-1, 1]) {
    for (let step = 0; step < 32; step += 1) {
      const wx = side < 0 ? 42 - step : 90 + step;
      const zCenter = 54 + Math.round(step * 0.28);
      const wallTop = Math.max(24, 42 - Math.floor(step * 0.52));
      const thick = step < 12 ? 5 : 4;
      fillBox(g, wx, FLOOR_VY, zCenter - thick, wx, wallTop, zCenter + thick, cobbleWallColor, 1);
      fillBox(
        g,
        wx,
        wallTop + 1,
        zCenter - thick - 1,
        wx,
        wallTop + 2,
        zCenter + thick + 1,
        P.cobbleLight,
        1,
      );
      if (step % 7 === 3) {
        setVox(g, wx, wallTop + 3, zCenter, P.mossGreen, 1);
      }
    }

    for (let dz = 0; dz < 26; dz += 1) {
      const z = 62 + dz;
      const xOuter = side < 0 ? 41 - Math.round(dz * 0.25) : 91 + Math.round(dz * 0.25);
      const topH = Math.max(20, 32 - Math.floor(dz * 0.42));
      const x0 = side < 0 ? xOuter - 4 : xOuter;
      const x1 = side < 0 ? xOuter : xOuter + 4;
      fillBox(g, x0, FLOOR_VY, z, x1, topH, z, cobbleWallColor, 1);
      fillBox(g, x0, topH + 1, z, x1, topH + 1, z, P.cobbleLight, 1);
    }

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
    const h = hash2(Math.floor(x / 3), Math.floor((y + z) / 3));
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
    fillBox(g, px0 - 1, FLOOR_VY, 48, px1 + 1, 24, 62, cobbleWallColor, 1);
    fillBox(g, px0, 24, 49, px1, 66, 61, bronzeColor, 'forged_metal');
    fillBox(g, px0 + 2, FLOOR_VY, 46, px1 - 2, 46, 48, cobbleWallColor, 1);
    fillBox(g, px0 + 2, FLOOR_VY, 62, px1 - 2, 46, 64, cobbleWallColor, 1);
    fillBox(g, px0 - 1, 66, 48, px1 + 1, 69, 62, P.bronzeBurnished, 'forged_metal');
    fillBox(g, px0 + 1, 70, 50, px1 - 1, 73, 60, P.verdigrisDeep, 'forged_metal');
    fillBox(g, px0 + 3, 74, 52, px1 - 3, 75, 58, P.verdigrisPale, 'forged_metal');

    const innerX = px0 < CX ? px1 : px0;
    fillBox(g, innerX, 14, 52, innerX, 62, 53, P.bronzeDark, 'forged_metal');
    fillBox(g, innerX, 14, 57, innerX, 62, 58, P.bronzeDark, 'forged_metal');

    // Even-aligned 2x2x2 glowing cyan rune pilaster strips (`emissive_rune`)
    // Guaranteed to survive LOD1 (lodStep = 2) intact on both front and rear faces.
    const runeX = px0 < CX ? 44 : 88;
    for (const ry of [28, 34, 40, 46, 52]) {
      const col = ry === 40 ? P.runeTealCore : P.runeTealBright;
      paintRuneBlock2(g, runeX, ry, 48, col);
      paintRuneBlock2(g, runeX, ry + 2, 48, P.runeTealBright);
      paintRuneBlock2(g, runeX, ry, 60, col);
      paintRuneBlock2(g, runeX, ry + 2, 60, P.runeTealBright);
    }
  }

  // Heavy overhead bronze-framed lintel beam & arched pediment crest (y = 59..77)
  fillBox(g, 38, 59, 50, 94, 67, 60, bronzeColor, 'forged_metal');
  fillBox(g, 40, 68, 49, 92, 70, 61, P.bronzeBurnished, 'forged_metal');
  for (let x = 52; x <= 80; x += 1) {
    const dx = Math.abs(x - CX);
    const crestH = 77 - Math.floor((dx * dx) / 28);
    if (crestH >= 71) {
      fillBox(g, x, 71, 51, x, crestH, 59, bronzeColor, 'forged_metal');
      setVox(g, x, crestH, 50, P.verdigrisPale, 'forged_metal');
      setVox(g, x, crestH, 60, P.verdigrisPale, 'forged_metal');
    }
  }

  // Overhead lintel keystone cyan rune sigil (`emissive_rune`, 2x2x2 even-aligned)
  const lintelRuneCells = [
    [66, 64, P.runeTealCore],
    [64, 64, P.runeTealBright],
    [68, 64, P.runeTealBright],
    [66, 62, P.runeTealBright],
    [66, 66, P.runeTealBright],
    [62, 64, P.runeTealBright],
    [70, 64, P.runeTealBright],
  ];
  for (const [rx, ry, col] of lintelRuneCells) {
    paintRuneBlock2(g, rx, ry, 48, col);
    paintRuneBlock2(g, rx, ry, 60, col);
  }

  // =========================================================================
  // 4. HALF-SUBMERGED VERDIGRIS BRONZE SLUICE GATE LEAF & RUNE SEAL INLAYS
  //    (y = 21..56, leaving open spillway throat y = 8..20 for runtime water)
  // =========================================================================
  for (let y = 21; y <= 56; y += 1) {
    for (let x = 49; x <= 83; x += 1) {
      if (y >= 52 && x >= 52 && x <= 57 && y + x > 106) continue;
      const isRib =
        y === 21 ||
        y === 22 ||
        y === 31 ||
        y === 45 ||
        y === 55 ||
        y === 56 ||
        x === 49 ||
        x === 50 ||
        x === 82 ||
        x === 83 ||
        x === 58 ||
        x === 74;
      for (let z = 54; z <= 56; z += 1) {
        const col = isRib
          ? y < 32
            ? P.verdigrisBright
            : P.bronzeBurnished
          : bronzeColor(x, y, z);
        g.set(x, y, z, col, 'forged_metal');
      }
      if (isRib) {
        setVox(g, x, y, 53, y < 32 ? P.verdigrisPale : P.bronzeDark, 'forged_metal');
        setVox(g, x, y, 57, y < 32 ? P.verdigrisPale : P.bronzeDark, 'forged_metal');
      }
    }
  }

  // Glowing cyan circular-and-diamond rune seal inlay on the gate leaf (`emissive_rune`)
  // Built from even-aligned 2x2x2 cells on both front (z = 52..53) and rear (z = 56..57)
  // faces so the full rune emblem stays bold and intact in both LOD0 and LOD1.
  const sealCX = 66;
  const sealCY = 38;
  for (let ey = sealCY - 8; ey <= sealCY + 8; ey += 2) {
    for (let ex = sealCX - 8; ex <= sealCX + 8; ex += 2) {
      const dx = ex - sealCX;
      const dy = ey - sealCY;
      const dist = Math.hypot(dx, dy);
      const manh = Math.abs(dx) + Math.abs(dy);
      const onRing = dist >= 6.0 && dist <= 8.6;
      const onDiamond = manh === 4;
      const onCore = dist <= 1.0;
      const onCross = (dx === 0 && Math.abs(dy) <= 8) || (dy === 0 && Math.abs(dx) <= 8);
      if (onRing || onDiamond || onCore || onCross) {
        const col = onCore || onDiamond ? P.runeTealCore : P.runeTealBright;
        paintRuneBlock2(g, ex, ey, 52, col);
        paintRuneBlock2(g, ex, ey, 56, col);
      }
    }
  }

  // =========================================================================
  // 5. BROKEN BRONZE RATCHET WHEEL, WINCH DRUM & HOIST CHAINS (East Pier)
  // =========================================================================
  fillBox(g, 46, 62, 54, 102, 64, 56, P.ironAxle, 'forged_metal');

  // Reinforced 2x2 twin vertical bronze hoist chains descending from winch shaft to gate leaf
  for (const chainX of [56, 76]) {
    for (let y = 55; y <= 63; y += 1) {
      const linkCol = y % 2 === 0 ? P.bronzeBurnished : P.verdigrisDeep;
      fillBox(g, chainX, y, 54, chainX + 1, y, 55, linkCol, 'forged_metal');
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
      if (ang > 0.35 && ang < 1.35 && r > 4.2) continue;

      const onHub = r <= 2.6;
      const onRim = r >= wheelR - 2.0 && r <= wheelR;
      const onTooth =
        r > wheelR && r <= wheelR + 1.4 && Math.round((ang + Math.PI) * 3.8) % 2 === 0;
      const onSpoke =
        r > 2.4 &&
        r < wheelR - 1.5 &&
        (Math.abs(dy) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dy) - Math.abs(dz)) <= 1);

      if (onHub || onRim || onTooth || onSpoke) {
        const col = onHub
          ? P.ironAxle
          : onTooth
            ? P.verdigrisPale
            : onRim
              ? P.verdigrisBright
              : P.bronzeMid;
        fillBox(g, 97, wheelCY + dy, wheelCZ + dz, 99, wheelCY + dy, wheelCZ + dz, col, 'forged_metal');
      }
    }
  }
  fillBox(g, 94, 52, 53, 98, 55, 58, P.bronzeDark, 'forged_metal');
  fillBox(g, 96, 55, 50, 98, 60, 53, P.verdigrisDeep, 'forged_metal');

  // =========================================================================
  // 6. MARSH REED CLUSTERS, DRIFTWOOD SNAG, MOSSY BOULDERS & CLUE SHARD
  // =========================================================================
  addReedCluster(g, 18, 20, 28, 12, P);
  addReedCluster(g, 24, 20, 84, 14, P);
  addReedCluster(g, 112, 20, 26, 13, P);
  addReedCluster(g, 108, 20, 88, 15, P);
  addReedCluster(g, 32, 19, 98, 9, P);
  addReedCluster(g, 98, 19, 18, 10, P);

  addBoulder(g, 24, 21, 44, 6, 4, 5, P);
  addBoulder(g, 110, 21, 70, 7, 5, 6, P);
  addBoulder(g, 30, 19, 76, 5, 3, 4, P);
  addBoulder(g, 102, 19, 38, 5, 3, 5, P);

  for (let i = 0; i < 22; i += 1) {
    const dx = 16 + i;
    const dz = 74 + Math.round(i * 0.55);
    const dy = 20 + Math.round(Math.sin(i * 0.25) * 1.2);
    const col = i % 4 === 0 ? P.driftwoodDark : P.driftwood;
    fillBox(g, dx, dy, dz, dx + 1, dy + 2, dz + 1, col, 1);
    if (i === 12) {
      for (let b = 0; b < 7; b += 1) {
        fillBox(
          g,
          dx + b,
          dy + 2 + Math.floor(b * 0.5),
          dz - b,
          dx + b + 1,
          dy + 3 + Math.floor(b * 0.5),
          dz - b,
          P.driftwood,
          1,
        );
      }
    }
  }

  // Sunken bronze clue tablet shard with 2x2x2 glowing cyan rune pip (`emissive_rune`)
  fillBox(g, 26, 20, 66, 32, 26, 69, P.verdigrisDeep, 'forged_metal');
  fillBox(g, 27, 26, 67, 31, 28, 68, P.bronzeMid, 'forged_metal');
  paintRuneBlock2(g, 28, 22, 66, P.runeTealCore);
  paintRuneBlock2(g, 28, 24, 66, P.runeTealBright);

    _w22aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (gr > r + 10 && gr > b + 6) return 'moss';
    if (r > gr + 16 && gr > b + 10 && r > 105) return 'bronze';
    if (r < 75 && gr < 78 && b < 86) return 'basalt';
    if (y <= 5 && r < 95 && gr < 82) return 'soil';
    return 'stone';
  });
  return finish(entryId, g, { ...ctx, lodLevel: lod }, {
    spec,
    atomicSpec,
    interactionSockets,
    fluidContainers,
    fluidSources,
    weatherCurtainSpec,
    facadePlan,
    interiorMeta,
    kineticParts: Object.freeze([]),
    kineticMetadata,
    groundOffsetY: 0,
  });
}

export default Object.freeze({
  entryId,
  facadePlan,
  interiorMeta,
  kineticMetadata,
  atomicSpec,
  interactionSockets,
  fluidContainers,
  fluidSources,
  weatherCurtainSpec,
  spec,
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
