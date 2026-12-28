/**
 * @file src/content/packs/maritime/shipwrecks_and_sea_stacks/mar_beached_galleon_stern_wreck.js
 * Wave 11B-3 Maritime Exploration Setpiece 1/4: `mar_beached_galleon_stern_wreck`
 * (Beached Galleon Stern Wreck / 搁浅大帆船断艉残骸)
 *
 * Sculpted at 0.05m micro-voxel pitch (7.20m x 5.40m tall x 4.80m deep):
 * - Half-buried listing oak pirate galleon stern castle grounded on dry coastal
 *   shingle sand, dark wet-look basalt rocks, barnacle crusting, and draped kelp.
 * - Inverse-mapped curved hull planking strakes with projecting wales, exposed
 *   splintered endgrain ribs fanning open at the torn forward breach, and a wide
 *   unobstructed plank ramp leading onto the breached main deck.
 * - Towering two-tier gilded stern castle with carved quarter-galleries, broken
 *   brass-mullioned casement windows, shard-edged glass panes, dark recessed cabin
 *   interior, taffrail balustrade, and flanking glowing amber poop lanterns.
 * - Raised quarterdeck with spoked brass ship's wheel and helm binnacle, main-deck
 *   overflowing gilded loot chest, iron broadside cannon half-buried in shingle.
 * - Jagged snapped mainmast reaching 5.40m with taut rigging shrouds, tilted
 *   yardarm spar, and sweeping wind-billowed 2-vox tattered crimson/cream sail drape.
 *
 * Strict hygiene: zero three imports, canonical semantic materials only, zero static
 * fluids, zero spaced middots, zero Unicode emoji.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mar_beached_galleon_stern_wreck';
export const VOXEL_SIZE = 0.05;
export const BIOME_ID = 'coastal_saltmarsh_harbor';
export const POLITY_ID = 'black_sail_brotherhood';

const DIM_X = 152;
const DIM_Y = 114;
const DIM_Z = 104;

// Exactly 12 canonical keys from semantic_material_table.json (zero matte, zero fluids)
export const MATERIAL_KEYS = Object.freeze([
  'sand',
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'iron',
  'brass',
  'fabric',
  'silk',
  'glass',
  'foliage',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '搁浅大帆船断艉残骸',
  nameEn: 'Beached Galleon Stern Wreck',
  lore: '半埋于干燥砾石海滩的黑帆兄弟会大帆船断艉残骸，船体侧倾露出撕裂的橡木肋骨与断桅，保留镀金船尾楼彩窗、破损绯红帆幕、铜制舵轮与敞开的劫掠宝箱。',
  category: 'complex',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'shipwreck_landmark',
  biomeId: BIOME_ID,
  polityId: POLITY_ID,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  stories: 2,
  hasDormers: false,
  hasChimney: false,
  windowStyle: 'gilded_stern_gallery',
  biomeIds: Object.freeze(['coastal_saltmarsh_harbor']),
  tags: Object.freeze([
    'shipwrecks_and_sea_stacks',
    'shipwreck',
    'galleon',
    'treasure_site',
    'coastal_saltmarsh_harbor',
    'black_sail_brotherhood',
    'maritime',
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_galleon_breach',
    role: 'enter',
    portId: 'breach_ramp',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.35, y: 0.25, z: 0.65 }), yaw: -Math.PI * 0.65 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 1.55, y: 1.0, z: 0.25 }), yaw: -Math.PI * 0.65 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.45, y: 0.25, z: 0.7 }), yaw: Math.PI * 0.35 }),
  }),
  Object.freeze({
    id: 'sock_galleon_chest',
    role: 'interact',
    portId: 'loot_chest',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.75, y: 1.45, z: -0.25 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.5, y: 1.45, z: -0.5 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.85, y: 1.45, z: 0.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_galleon_wheel',
    role: 'interact',
    portId: 'ships_wheel',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.15, y: 2.25, z: 0.0 }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.95, y: 2.25, z: 0.0 }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.25, y: 2.25, z: 0.0 }), yaw: -Math.PI * 0.5 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'breach_ramp', kind: 'control', socket: 'sock_galleon_breach', at: Object.freeze([1.55, 1.0, 0.25]) }),
    Object.freeze({ id: 'loot_chest', kind: 'clue', socket: 'sock_galleon_chest', at: Object.freeze([0.5, 1.45, -0.5]) }),
    Object.freeze({ id: 'ships_wheel', kind: 'control', socket: 'sock_galleon_wheel', at: Object.freeze([-0.95, 2.25, 0.0]) }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const SURFACE_SPANS = Object.freeze([
  Object.freeze({
    id: `span_${entryId}_shingle_beach_apron`,
    minX: -3.55,
    maxX: 3.55,
    minZ: -2.35,
    maxZ: 2.35,
    topY: 0.2,
    bottomY: 0.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'sand',
  }),
  Object.freeze({
    id: `span_${entryId}_breached_main_deck`,
    minX: -0.35,
    maxX: 1.45,
    minZ: -0.85,
    maxZ: 0.85,
    topY: 1.45,
    bottomY: 0.2,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'timber',
  }),
  Object.freeze({
    id: `span_${entryId}_quarterdeck_helm`,
    minX: -1.8,
    maxX: -0.35,
    minZ: -0.9,
    maxZ: 0.85,
    topY: 2.25,
    bottomY: 1.2,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'timber',
  }),
  Object.freeze({
    id: `span_${entryId}_stern_poop_deck`,
    minX: -2.85,
    maxX: -1.65,
    minZ: -0.85,
    maxZ: 0.8,
    topY: 2.95,
    bottomY: 2.0,
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
    walkable: true,
    material: 'timber',
  }),
]);

// Hull transform (world pivot where ship local (0, 0, 0) rests)
const OX = 66;
const OY = 16;
const OZ = 49;
const PITCH = -0.105; // Negative pitch raises -lx stern castle, lowers +lx bow breach
const ROLL = 0.19;    // Starboard list toward +Z
const CP = Math.cos(PITCH);
const SP = Math.sin(PITCH);
const CR = Math.cos(ROLL);
const SR = Math.sin(ROLL);

function shipToWorld(lx, ly, lz) {
  // Apply roll around X, then pitch around Z
  const ry = ly * CR - lz * SR;
  const rz = ly * SR + lz * CR;
  const wx = OX + lx * CP - ry * SP;
  const wy = OY + lx * SP + ry * CP;
  const wz = OZ + rz;
  return [wx, wy, wz];
}

function worldToShip(x, y, z) {
  const dx = x - OX;
  const dy = y - OY;
  const dz = z - OZ;
  // Inverse pitch around Z
  const lx = dx * CP + dy * SP;
  const ry = -dx * SP + dy * CP;
  // Inverse roll around X
  const ly = ry * CR + dz * SR;
  const lz = -ry * SR + dz * CR;
  return [lx, ly, lz];
}

function hash3(x, y, z, seed = 61) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalCol(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

function drawThickBeam(g, p0, p1, r0, r1, colFn, matKey) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const len = Math.hypot(dx, dy, dz);
  const steps = Math.max(2, Math.ceil(len * 2.2));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = p0[0] + dx * t;
    const cy = p0[1] + dy * t;
    const cz = p0[2] + dz * t;
    const r = r0 + (r1 - r0) * t;
    const ir = Math.ceil(r + 0.5);
    for (let oy = -ir; oy <= ir; oy += 1) {
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          if (Math.hypot(ox, oy, oz) <= r + 0.18) {
            const px = Math.round(cx + ox);
            const py = Math.round(cy + oy);
            const pz = Math.round(cz + oz);
            if (g.inBounds(px, py, pz)) {
              g.set(px, py, pz, evalCol(colFn, px, py, pz), matKey);
            }
          }
        }
      }
    }
  }
}

function stampShipPoint(g, lx, ly, lz, r, colFn, matKey) {
  const [wx, wy, wz] = shipToWorld(lx, ly, lz);
  const ir = Math.ceil(r + 0.45);
  for (let oy = -ir; oy <= ir; oy += 1) {
    for (let oz = -ir; oz <= ir; oz += 1) {
      for (let ox = -ir; ox <= ir; ox += 1) {
        if (Math.hypot(ox, oy, oz) <= r + 0.18) {
          const px = Math.round(wx + ox);
          const py = Math.round(wy + oy);
          const pz = Math.round(wz + oz);
          if (g.inBounds(px, py, pz)) {
            g.set(px, py, pz, evalCol(colFn, px, py, pz), matKey);
          }
        }
      }
    }
  }
}

function createPalettes() {
  return {
    shingleDry: paint('plaster', 0xb6a98e, { plane: 'xz', variance: 0.11 }),
    shingleMid: paint('ashlar', 0x878377, { plane: 'xz', blockW: 6, blockD: 6, mortar: false, variance: 0.13 }),
    shingleWet: paint('ashlar', 0x4b4f4e, { plane: 'xz', blockW: 5, blockD: 5, mortar: false, variance: 0.12 }),
    basaltDry: paint('ashlar', 0x555c63, { courseH: 5, blockW: 9, mortar: true, variance: 0.12 }),
    basaltWet: paint('ashlar', 0x2d3439, { courseH: 4, blockW: 8, mortar: true, variance: 0.11 }),
    barnacle: paint('ashlar', 0xc2bcaa, { courseH: 2, blockW: 4, mortar: false, variance: 0.10 }),
    kelpDark: paint('fur', 0x294b2d, { variance: 0.13 }),
    kelpMid: paint('fur', 0x406c38, { variance: 0.13 }),
    seaGrass: paint('fur', 0x6c8044, { variance: 0.12 }),
    oakHull: paint('timber', 0x5c3e26, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.13 }),
    oakWeathered: paint('timber', 0x705d49, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.13 }),
    oakDark: paint('timber', 0x3b281b, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.11 }),
    oakDeck: paint('timber', 0x735435, { plane: 'xz', plankW: 3, plankLen: 16, variance: 0.12 }),
    oakEnd: paint('endgrain', 0xa27e54, { variance: 0.12 }),
    iron: paint('metal', 0x393f47, { variance: 0.10 }),
    gold: paint('metal', 0xd6a43c, { variance: 0.09 }),
    goldBright: paint('metal', 0xebbf5a, { variance: 0.08 }),
    rope: paint('thatch', 0xb39765, { variance: 0.12 }),
    sailCream: paint('plaster', 0xd8cdb4, { variance: 0.10 }),
    sailCrimson: paint('silk', 0x8f2924, { variance: 0.11 }),
    sailCrimsonDark: paint('silk', 0x611a18, { variance: 0.10 }),
    glassShard: (x, y, z) => ((x + y + z) & 1) === 0 ? 0x9ec5c8 : 0x6f979c,
    amberGlow: (x, y, z) => ((x + y + z) & 1) === 0 ? 0xffcf5a : 0xffaa30,
    relicGlow: (x, y, z) => ((x + y) & 1) === 0 ? 0x6be8d4 : 0xffe484,
  };
}

function hullHalfBeam(lx, ly) {
  // Stern at lx = -48, broadest midship around lx = -2, tapering gently forward
  const t = Math.max(-1, Math.min(1, (lx + 2) / 50));
  const lengthScale = 1.0 - 0.18 * t * t;
  const maxB = 22.8 * lengthScale;
  if (ly < -16) return 0;
  if (ly < 8) {
    // Classic rounded galleon bilge rising from keel to maximum beam at ly ~ 6
    const u = Math.max(0, (ly + 16) / 24);
    return maxB * Math.pow(Math.sin(u * Math.PI * 0.5), 0.78);
  }
  // Tumblehome inward slope above main deck
  const u = Math.min(1, (ly - 8) / 36);
  return maxB * (1.0 - 0.19 * u);
}

function deckHeightAt(lx) {
  if (lx <= -24) return 38; // High stern poop deck
  if (lx <= -8) return 26;  // Quarterdeck helm platform
  return 11;                // Main deck waist
}

function bulwarkTopAt(lx) {
  if (lx <= -24) return 49; // Poop taffrail crown
  if (lx <= -8) return 35;  // Quarterdeck bulwark
  return 20;                // Main deck gunwale
}

function jaggedBreakX(ly, lz) {
  // Smooth continuous splintered forward break (no step discontinuities that pinch off floating stubs)
  const ribWave = Math.sin(ly * 0.16) * 2.6 + Math.cos(lz * 0.18 + ly * 0.08) * 3.4;
  const sideBias = Math.max(-9.0, Math.min(4.0, -lz * 0.35 - 2.0));
  const heightBias = Math.max(-6.0, Math.min(5.0, -ly * 0.32));
  return 31 + ribWave + sideBias + heightBias;
}

function beachHeightAt(x, z) {
  const nx = (x - 76) / 72;
  const nz = (z - 52) / 48;
  const r2 = nx * nx + nz * nz;
  const duneSlope = Math.max(0, (1.0 - nx) * 3.0);
  const wave = Math.sin(x * 0.08 + z * 0.06) * 1.4 + Math.cos(x * 0.12 - z * 0.09) * 1.1;
  // Shallow dry scour hollow under the wreck hull waist
  const scour = Math.exp(-(((x - 74) / 36) ** 2 + ((z - 50) / 22) ** 2)) * 2.4;
  // Taper cleanly down to edges while maintaining solid >= 2-vox beach bed
  const edge = Math.max(0, 1.0 - Math.max(0, r2 - 0.58) * 1.5);
  return Math.max(1.5, (5.0 + duneSlope + wave - scour) * (0.42 + 0.58 * edge));
}

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: [...MATERIAL_KEYS],
  });
  const pal = createPalettes();

  // 1. Dry shingle & coastal stone beach footprint (exact X: 4..147, Z: 4..99 -> 7.20 x 4.80m)
  for (let z = 4; z <= 99; z += 1) {
    for (let x = 4; x <= 147; x += 1) {
      const nx = (x - 75.5) / 72.0;
      const nz = (z - 51.5) / 48.0;
      const lobe = Math.sin(Math.atan2(nz, nx) * 3.0 + 0.5) * 0.06 + Math.cos(Math.atan2(nz, nx) * 5.0 - 0.4) * 0.04;
      const d = Math.hypot(nx, nz);
      if (d > 1.02 + lobe) continue;
      // Preserve clean exact bounding anchor extents along cardinal peaks
      const h = Math.round(beachHeightAt(x, z));
      for (let y = 0; y <= h; y += 1) {
        let col = pal.shingleDry(x, y, z);
        let mat = 'sand';
        const wetBand = (x > 106 || z > 78) && y <= 3;
        const pebble = hash3(x >> 1, y, z >> 1, 29);
        if (wetBand) {
          col = pebble > 0.45 ? pal.shingleWet(x, y, z) : lerpColorHex(pal.shingleMid(x, y, z), pal.shingleWet(x, y, z), 0.7);
          mat = pebble > 0.55 ? 'stone' : 'sand';
        } else if (pebble > 0.72) {
          col = pal.shingleMid(x, y, z);
          mat = 'stone';
        } else if (y === 0) {
          col = pal.shingleMid(x, y, z);
        }
        g.set(x, y, z, col, mat);
      }
    }
  }
  // Ensure exact outer bounds anchors are naturally grounded shingle rock ledges (X=4, X=147, Z=4, Z=99)
  const anchors = [
    [9, 50, 5.5, 4.5, 5.5], [141, 52, 6.2, 4.5, 5.8],
    [76, 10, 6.5, 4.2, 6.0], [74, 93, 6.2, 4.2, 6.0],
  ];
  for (const [ax, az, rx, ry, rz] of anchors) {
    for (let y = 0; y <= Math.ceil(ry); y += 1) {
      for (let dz = -Math.ceil(rz); dz <= Math.ceil(rz); dz += 1) {
        for (let dx = -Math.ceil(rx); dx <= Math.ceil(rx); dx += 1) {
          const px = ax + dx;
          const pz = az + dz;
          const d = (dx / rx) ** 2 + (dz / rz) ** 2 + (y / ry) ** 2;
          if (px >= 4 && px <= 147 && pz >= 4 && pz <= 99 && d <= 1.05) {
            const mat = y <= 2 ? 'stone' : 'ashlar';
            g.set(px, y, pz, y <= 2 ? pal.basaltWet(px, y, pz) : pal.basaltDry(px, y, pz), mat);
          }
        }
      }
    }
  }

  // Coastal dark basalt boulders cradling the listing stern & seaward starboard flank
  const boulders = [
    [22, 24, 9, 8, 9], [16, 70, 10, 9, 8], [46, 84, 11, 7, 8],
    [98, 20, 9, 7, 7], [128, 34, 8, 6, 7], [134, 72, 9, 8, 8],
    [114, 86, 8, 5, 7], [30, 14, 8, 6, 7],
  ];
  for (let i = 0; i < boulders.length; i += 1) {
    const [bx, bz, rx, ry, rz] = boulders[i];
    for (let y = 0; y <= ry + 4; y += 1) {
      for (let dz = -rz; dz <= rz; dz += 1) {
        for (let dx = -rx; dx <= rx; dx += 1) {
          const px = bx + dx;
          const pz = bz + dz;
          if (px < 4 || px > 147 || pz < 4 || pz > 99) continue;
          const facet = Math.sin(dx * 0.45 + i) * 0.14 + Math.cos(dz * 0.45 - i) * 0.14;
          const d = (dx / rx) ** 2 + ((y - 2) / ry) ** 2 + (dz / rz) ** 2 + facet;
          if (d <= 1.0) {
            let col = y <= 5 ? pal.basaltWet(px, y, pz) : pal.basaltDry(px, y, pz);
            let mat = 'stone';
            const outer = d >= 0.65;
            if (outer && y >= 2 && y <= 6) {
              const m = hash3(px >> 1, y, pz >> 1, 73 + i);
              if (m > 0.72) {
                col = m > 0.87 ? pal.kelpMid(px, y, pz) : pal.kelpDark(px, y, pz);
                mat = 'foliage';
              } else if (m < 0.18 && y >= 3) {
                col = pal.barnacle(px, y, pz);
                mat = 'ashlar';
              }
            }
            g.set(px, y, pz, col, mat);
          }
        }
      }
    }
  }

  // 2. Inverse-mapped tilted galleon hull, stern castle, transom & exposed ribs
  for (let y = 1; y <= 84; y += 1) {
    for (let z = 6; z <= 96; z += 1) {
      for (let x = 8; x <= 122; x += 1) {
        const [lx, ly, lz] = worldToShip(x, y, z);
        if (lx < -49.5 || lx > 47.0 || ly < -17.0 || ly > 52.0) continue;

        const maxB = hullHalfBeam(lx, ly);
        if (maxB < 0.5) continue;
        const absZ = Math.abs(lz);
        const breakX = jaggedBreakX(ly, lz);
        if (lx > breakX) continue;

        const dTop = deckHeightAt(lx);
        const bTop = bulwarkTopAt(lx);
        const onSideHull = absZ >= maxB - 4.2 && absZ <= maxB + 0.6 && ly <= bTop;
        const onKeel = absZ <= 3.2 && ly >= -16.8 && ly <= -11.5;
        const onSternTransom = lx >= -49.2 && lx <= -44.2 && absZ <= maxB + 0.6 && ly >= -14 && ly <= bTop;
        const onQuarterBulkhead = lx >= -25.8 && lx <= -22.2 && absZ <= maxB - 1.2 && ly >= 24 && ly <= 40;
        const onMainBulkhead = lx >= -10.0 && lx <= -6.8 && absZ <= maxB - 1.2 && ly >= 10 && ly <= 27;
        const onDeckFloor = ly >= dTop - 2.4 && ly <= dTop + 0.6 && absZ <= maxB - 1.0 && lx >= -47.5;
        const onInnerCabinFloor = lx >= -47 && lx <= -8 && ly >= 10 && ly <= 12.6 && absZ <= maxB - 1.8;

        // Exposed snapped hull rib frames along hull interior (continuous with hull planking)
        const nearBreak = lx > breakX - 5.5;
        const ribPeriod = Math.abs(((lx + 48) % 9) - 4.5) <= 1.45;
        const onRib = ribPeriod && absZ >= maxB - 5.2 && absZ <= maxB - 2.0 && ly <= bTop;

        // Carve wide starboard plank breach hole for easy entry (lx = +12..+38, lz > 0)
        const isStarboardBreach = lx >= 8 && lx <= 42 && lz > 6 && ly >= 10 && ly <= 24;
        // Also leave stern transom gallery windows & recessed great cabin!
        const cabinHole = lx >= -49.5 && lx <= -43.0 && ly >= 15 && ly <= 36 && Math.abs(lz) <= 15.5;
        // 5-bay gilded stern casement mullions inside the stern opening
        const isSternMullion = onSternTransom && cabinHole && (
          Math.abs(Math.abs(lz) - 5.5) <= 1.0 ||
          Math.abs(Math.abs(lz) - 11.2) <= 1.0 ||
          Math.abs(ly - 25.5) <= 1.2 ||
          Math.abs(ly - 31.0) <= 0.9 ||
          Math.abs(ly - 20.0) <= 0.9
        );
        const isCabinDoorArch = onMainBulkhead && Math.abs(lz) <= 5.5 && ly >= 12 && ly <= 23;
        const isUpperDoorArch = onQuarterBulkhead && Math.abs(lz) <= 4.5 && ly >= 26 && ly <= 36;

        // Side porthole gunports along upper waist
        const isGunport = onSideHull && ly >= 13 && ly <= 17.5 && lx >= -40 && lx <= 12 && Math.abs(((lx + 42) % 13) - 6.5) <= 2.3;

        if (isStarboardBreach && !onDeckFloor) continue;
        if (isGunport || isCabinDoorArch || isUpperDoorArch) continue;

        // Broken glass & open frames in stern casement bays + dark recessed candle shimmer
        if (onSternTransom && cabinHole && !isSternMullion) {
          const paneIdx = Math.floor((lz + 16) / 6.2) + (ly > 26 ? 10 : 0);
          const isBrokenOut = paneIdx === 2 || paneIdx === 12 || paneIdx === 4;
          const isShardEdge = (ly <= 17.5 || ly >= 34.0 || Math.abs(lz) >= 13.8);
          if (!isBrokenOut && lx >= -46.4 && lx <= -44.9) {
            g.set(x, y, z, pal.glassShard(x, y, z), 'glass');
          } else if (isBrokenOut && isShardEdge && lx >= -46.4 && lx <= -44.9) {
            g.set(x, y, z, pal.glassShard(x, y, z), 'glass');
          }
          // Subtle warm captain's cabin lamp glow glimpsed inside intact center casement bay
          if (!isBrokenOut && lx >= -44.8 && lx <= -43.2 && Math.abs(lz) <= 3.0 && ly >= 21 && ly <= 24) {
            g.set(x, y, z, pal.amberGlow(x, y, z), 'emissive_rune');
          }
          continue;
        }

        let placed = false;
        let col = pal.oakHull(x, y, z);
        let mat = 'timber';

        if (isSternMullion) {
          col = pal.gold(x, y, z);
          mat = 'brass';
          placed = true;
        } else if (onSternTransom) {
          const isTrimBand = Math.abs(ly - 14.5) <= 1.2 || Math.abs(ly - 26.5) <= 1.2 || Math.abs(ly - 38.5) <= 1.3 || ly >= 47.0;
          if (isTrimBand) {
            col = ly >= 47.0 ? pal.goldBright(x, y, z) : pal.gold(x, y, z);
            mat = 'brass';
          } else {
            col = pal.oakDark(x, y, z);
          }
          placed = true;
        } else if (onDeckFloor || onInnerCabinFloor) {
          col = pal.oakDeck(x, y, z);
          // Iron nail seams and worn bleached center planks
          if (Math.abs(lz) < 8 && hash3(x >> 2, y, z >> 2, 19) > 0.55) {
            col = pal.oakWeathered(x, y, z);
          }
          placed = true;
        } else if (onQuarterBulkhead || onMainBulkhead) {
          col = pal.oakDark(x, y, z);
          if (Math.abs(ly - (onQuarterBulkhead ? 38 : 25)) <= 1.0) {
            col = pal.gold(x, y, z);
            mat = 'brass';
          }
          placed = true;
        } else if (onKeel) {
          col = pal.oakDark(x, y, z);
          placed = true;
        } else if (onRib) {
          col = nearBreak && lx > breakX - 3.0 ? pal.oakEnd(x, y, z) : pal.oakDark(x, y, z);
          mat = nearBreak && lx > breakX - 3.0 ? 'endgrain' : 'timber';
          placed = true;
        } else if (onSideHull) {
          // Horizontal rubbing strake wales & iron rivet courses
          const isWales = Math.abs(ly - 7.5) <= 1.0 || Math.abs(ly - 18.5) <= 0.9 || Math.abs(ly - 33.5) <= 0.9;
          const isPoopTrim = lx <= -24 && (Math.abs(ly - 38.5) <= 1.0 || ly >= 47.5);
          const isBreakEnd = lx >= breakX - 2.6;
          if (isBreakEnd) {
            col = pal.oakEnd(x, y, z);
            mat = 'endgrain';
          } else if (isPoopTrim) {
            col = pal.gold(x, y, z);
            mat = 'brass';
          } else if (isWales) {
            col = pal.oakDark(x, y, z);
            if (((Math.round(lx) + 60) % 7) === 0 && absZ >= maxB - 0.5) {
              col = pal.iron(x, y, z);
              mat = 'iron';
            }
          } else if (y <= 11 && absZ >= maxB - 1.8) {
            // Wet dark bilge + pale barnacles + clinging green sea kelp
            const bio = hash3(x >> 1, y, z >> 1, 101);
            if (bio > 0.78 && y <= 9) {
              col = bio > 0.89 ? pal.kelpMid(x, y, z) : pal.kelpDark(x, y, z);
              mat = 'foliage';
            } else if (bio < 0.22 && y <= 8) {
              col = pal.barnacle(x, y, z);
              mat = 'ashlar';
            } else {
              col = lerpColorHex(pal.oakDark(x, y, z), 0x2c221b, 0.45);
            }
          } else {
            col = ((Math.floor((ly + 20) / 3) & 1) === 0) ? pal.oakHull(x, y, z) : pal.oakWeathered(x, y, z);
          }
          placed = true;
        }

        if (placed) {
          g.set(x, y, z, col, mat);
        }
      }
    }
  }

  // 3. Curved projecting gilded quarter-galleries & arched stern crown crest
  for (const side of [-1, 1]) {
    for (let ly = 15; ly <= 37; ly += 1) {
      const zBase = side * (hullHalfBeam(-40, ly) + 0.5);
      for (let lx = -48; lx <= -34; lx += 1) {
        const taper = 1.0 - Math.abs(lx + 41) / 8.0;
        const proj = 3.2 * Math.max(0.2, taper);
        const lz = zBase + side * proj;
        const isTrim = ly <= 17 || ly >= 35 || Math.abs(ly - 26) <= 1;
        stampShipPoint(g, lx, ly, lz, 0.95, isTrim ? pal.gold : pal.oakDark, isTrim ? 'brass' : 'timber');
      }
    }
  }
  // Ornate gilded arched stern taffrail crown (lx = -48, rising to ly = 54)
  for (let lz = -16; lz <= 16; lz += 1) {
    const t = lz / 16;
    const crownH = 48 + Math.round((1 - t * t) * 7.5);
    for (let ly = 46; ly <= crownH; ly += 1) {
      const isEdge = ly >= crownH - 1 || Math.abs(lz) >= 15;
      stampShipPoint(g, -47.5, ly, lz, 1.0, isEdge ? pal.goldBright : pal.gold, 'brass');
    }
  }

  // Two hanging gilded stern poop lanterns on curved forged-iron brackets
  for (const side of [-10, 10]) {
    const [bx0, by0, bz0] = shipToWorld(-48, 45, side);
    const [bx1, by1, bz1] = shipToWorld(-54, 49, side);
    drawThickBeam(g, [bx0, by0, bz0], [bx1, by1, bz1], 1.1, 0.95, pal.iron, 'iron');
    // Grounded collar down to transom crest
    const [lx, ly, lz] = [Math.round(bx1), Math.round(by1), Math.round(bz1)];
    // Lantern cap, cage, glazing & glowing amber core
    drawThickBeam(g, [lx, ly, lz], [lx, ly + 8, lz], 1.0, 1.0, pal.iron, 'iron');
    g.box(lx - 2, ly + 7, lz - 2, lx + 2, ly + 8, lz + 2, pal.gold, 'brass');
    g.box(lx - 3, ly + 6, lz - 3, lx + 3, ly + 6, lz + 3, pal.goldBright, 'brass');
    g.box(lx - 2, ly + 1, lz - 2, lx + 2, ly + 5, lz + 2, pal.amberGlow, 'emissive_rune');
    for (const [cx, cz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
      g.box(lx + cx, ly + 1, lz + cz, lx + cx, ly + 6, lz + cz, pal.iron, 'iron');
    }
    g.box(lx - 2, ly, lz - 2, lx + 2, ly + 1, lz + 2, pal.gold, 'brass');
    // Cross-brace tie back into transom for rock-solid LOD1 survival
    const [ax, ay, az] = shipToWorld(-48, 39, side);
    drawThickBeam(g, [ax, ay, az], [lx, ly + 1, lz], 0.95, 0.95, pal.iron, 'iron');
  }

  // 4. Stepped companionway stairs between decks + sturdy plank ramp into hull breach
  for (let i = 0; i <= 10; i += 1) {
    const t = i / 10;
    const lx = -8 + t * 14;
    const ly = 26 - t * 15;
    for (let lz = -4; lz <= 4; lz += 1) {
      stampShipPoint(g, lx, ly, lz, 1.15, pal.oakDeck, 'timber');
    }
    stampShipPoint(g, lx, ly + 3, -5, 0.9, pal.oakDark, 'timber');
    stampShipPoint(g, lx, ly + 3, 5, 0.9, pal.oakDark, 'timber');
  }
  for (let i = 0; i <= 8; i += 1) {
    const t = i / 8;
    const lx = -24 + t * 10;
    const ly = 38 - t * 12;
    for (let lz = -4; lz <= 4; lz += 1) {
      stampShipPoint(g, lx, ly, lz, 1.15, pal.oakDeck, 'timber');
    }
  }
  // Wide salvage-plank ramp from dry shingle (+X/+Z) up onto breached main deck
  const [rp0x, rp0y, rp0z] = [118, 4, 72];
  const [rp1x, rp1y, rp1z] = shipToWorld(18, 11.5, 9);
  for (let i = 0; i <= 28; i += 1) {
    const t = i / 28;
    const cx = rp0x + (rp1x - rp0x) * t;
    const cy = rp0y + (rp1y - rp0y) * t;
    const cz = rp0z + (rp1z - rp0z) * t;
    for (let w = -5; w <= 5; w += 1) {
      const px = Math.round(cx + w * 0.65);
      const pz = Math.round(cz + w * 0.76);
      const py = Math.round(cy);
      if (g.inBounds(px, py, pz)) {
        g.box(px - 1, Math.max(0, py - 1), pz - 1, px + 1, py + 1, pz + 1, pal.oakWeathered, 'timber');
      }
    }
  }
  // Support cribbing under ramp midpoint so ramp feels heavy & stays grounded at LOD1
  for (let y = 0; y <= 14; y += 1) {
    g.box(102, y, 56, 106, y, 61, pal.oakDark, 'timber');
  }

  // 5. Quarterdeck Hero Props: Spoked Brass Ship's Wheel & Helm Binnacle
  for (let ly = 26; ly <= 36; ly += 1) {
    for (let lz = -3; lz <= 3; lz += 1) {
      for (let lx = -19; lx <= -14; lx += 1) {
        const isCap = ly >= 35;
        const isDial = lx === -14 && ly >= 31 && ly <= 34 && Math.abs(lz) <= 1;
        stampShipPoint(
          g, lx, ly, lz, 0.9,
          isDial ? pal.amberGlow : isCap ? pal.gold : pal.oakDark,
          isDial ? 'emissive_rune' : isCap ? 'brass' : 'timber'
        );
      }
    }
  }
  const wheelCx = -13;
  const wheelCy = 39;
  const wheelR = 7.2;
  // Thick wheel axle hub
  stampShipPoint(g, -16, wheelCy, 0, 1.5, pal.gold, 'brass');
  stampShipPoint(g, wheelCx, wheelCy, 0, 1.8, pal.goldBright, 'brass');
  for (let a = 0; a < 24; a += 1) {
    const ang = (a / 24) * Math.PI * 2;
    stampShipPoint(g, wheelCx, wheelCy + Math.sin(ang) * wheelR, Math.cos(ang) * wheelR, 1.15, pal.oakHull, 'timber');
  }
  for (let s = 0; s < 8; s += 1) {
    const ang = (s / 8) * Math.PI * 2;
    const [p0x, p0y, p0z] = shipToWorld(wheelCx, wheelCy, 0);
    const [p1x, p1y, p1z] = shipToWorld(wheelCx, wheelCy + Math.sin(ang) * (wheelR + 2.6), Math.cos(ang) * (wheelR + 2.6));
    drawThickBeam(g, [p0x, p0y, p0z], [p1x, p1y, p1z], 0.95, 0.95, pal.gold, 'brass');
  }

  // 6. Main-deck overflowing gilded treasure chest + relic glint
  const chLx = 8;
  const chLz = -9;
  for (let ly = 12; ly <= 18; ly += 1) {
    for (let lz = chLz - 4; lz <= chLz + 4; lz += 1) {
      for (let lx = chLx - 5; lx <= chLx + 5; lx += 1) {
        const isBand = Math.abs(lx - chLx) === 5 || Math.abs(lx - chLx) === 2 || ly === 12 || ly === 18;
        const inside = Math.abs(lx - chLx) <= 3 && Math.abs(lz - chLz) <= 2 && ly >= 14;
        if (inside) {
          const isGem = lx === chLx && lz === chLz && ly === 18;
          stampShipPoint(g, lx, ly, lz, 0.9, isGem ? pal.relicGlow : pal.goldBright, isGem ? 'emissive_rune' : 'brass');
        } else {
          stampShipPoint(g, lx, ly, lz, 0.9, isBand ? pal.gold : pal.oakDark, isBand ? 'brass' : 'timber');
        }
      }
    }
  }
  // Open arched lid tipped back toward -Z
  for (let lx = chLx - 5; lx <= chLx + 5; lx += 1) {
    for (let t = 0; t <= 8; t += 1) {
      const ly = 19 + t * 0.9;
      const lz = chLz - 4.5 - Math.sin((t / 8) * Math.PI * 0.5) * 2.5;
      const isBand = Math.abs(lx - chLx) === 5 || Math.abs(lx - chLx) === 2;
      stampShipPoint(g, lx, ly, lz, 0.95, isBand ? pal.iron : pal.oakHull, isBand ? 'iron' : 'timber');
    }
  }
  // Spilled gold coin mound beside chest rim
  for (let k = 0; k < 10; k += 1) {
    const ox = chLx - 3 + (k % 5) * 1.4;
    const oz = chLz + 4.8 + Math.floor(k / 5) * 1.4;
    stampShipPoint(g, ox, 12.8, oz, 1.0, pal.goldBright, 'brass');
  }

  // 7. Jagged Snapped Mainmast (reaches Y = 107 -> 5.40m!), rigging shrouds, yardarm & tattered sail!
  const mastBase = shipToWorld(2, 6, -1);
  const mastMid = shipToWorld(2, 54, -1);
  const mastTop = [mastBase[0] + 6, 106, mastBase[2] + 15];
  drawThickBeam(g, mastBase, mastMid, 3.6, 3.1, pal.oakWeathered, 'timber');
  drawThickBeam(g, mastMid, [mastTop[0], 103, mastTop[2]], 3.1, 2.2, pal.oakHull, 'timber');
  // Jagged splintered snapped mast tips reaching exact y = 107 (5.40m!)
  drawThickBeam(g, [mastTop[0] - 1, 100, mastTop[2] - 1], [mastTop[0] - 1, 106, mastTop[2]], 0.95, 0.85, pal.oakEnd, 'endgrain');
  drawThickBeam(g, [mastTop[0] + 1, 100, mastTop[2] + 1], [mastTop[0] + 2, 104, mastTop[2] + 1], 0.95, 0.85, pal.oakEnd, 'endgrain');

  // Iron/rope mast collar hoops
  for (const hy of [22, 38, 56, 74, 88]) {
    const t = Math.max(0, Math.min(1, (hy - mastBase[1]) / (103 - mastBase[1])));
    const mx = mastBase[0] + (mastTop[0] - mastBase[0]) * t;
    const mz = mastBase[2] + (mastTop[2] - mastBase[2]) * t;
    for (let a = 0; a < 16; a += 1) {
      const ang = (a / 16) * Math.PI * 2;
      g.ellipsoid(Math.round(mx + Math.cos(ang) * 3.2), hy, Math.round(mz + Math.sin(ang) * 3.2), 1.0, 1.0, 1.0, pal.iron, 'iron');
    }
  }

  // Crow's-nest broken timber ring near y = 84..89
  const nestT = (86 - mastBase[1]) / (103 - mastBase[1]);
  const nxNest = mastBase[0] + (mastTop[0] - mastBase[0]) * nestT;
  const nzNest = mastBase[2] + (mastTop[2] - mastBase[2]) * nestT;
  for (let a = 0; a < 24; a += 1) {
    const ang = (a / 24) * Math.PI * 2;
    if (ang > 0.4 && ang < 1.35) continue; // shattered gap on starboard bow
    const px = Math.round(nxNest + Math.cos(ang) * 7.2);
    const pz = Math.round(nzNest + Math.sin(ang) * 7.2);
    drawThickBeam(g, [nxNest, 83, nzNest], [px, 84, pz], 1.0, 1.0, pal.oakDark, 'timber');
    g.box(px - 1, 84, pz - 1, px + 1, 89, pz + 1, pal.oakHull, 'timber');
  }

  // Tilted heavy yardarm spar anchored across mast at y ~ 70
  const yardPort = [71, 82, 13];
  const yardStbd = [85, 64, 83];
  drawThickBeam(g, yardPort, yardStbd, 2.0, 1.75, pal.oakWeathered, 'timber');

  // Thick 6-connected hemp shrouds (r = 1.05 survives LOD1 cleanly) from mast to hull gunwale
  const shroudTargets = [
    shipToWorld(-14, 24, -20),
    shipToWorld(-2, 20, -21),
    shipToWorld(10, 19, -20),
    shipToWorld(-16, 24, 19),
    shipToWorld(-4, 19, 20),
  ];
  for (const tgt of shroudTargets) {
    drawThickBeam(g, [nxNest, 83, nzNest], tgt, 1.0, 1.0, pal.rope, 'fabric');
  }

  // 8. Wind-billowed 2-vox tattered crimson & aged cream sail drape (strictly 6-connected in BOTH u and v)
  const sailCols = 72;
  let prevSailCol = [];
  for (let u = 0; u <= sailCols; u += 1) {
    const su = u / sailCols;
    const ax = yardPort[0] + (yardStbd[0] - yardPort[0]) * su;
    const ay = yardPort[1] + (yardStbd[1] - yardPort[1]) * su;
    const az = yardPort[2] + (yardStbd[2] - yardPort[2]) * su;

    const tearWave = Math.sin(su * 14.0) * 5.2 + Math.cos(su * 21.0) * 2.6;
    const deepNotch = (su > 0.62 && su < 0.78) ? -12.0 : (su < 0.14 ? -9.0 : 0.0);
    const sailLen = Math.max(10, Math.round(32 + tearWave + deepNotch));
    const curSailCol = [];
    let prevPt = [ax, ay, az];
    for (let v = 0; v <= sailLen; v += 1) {
      const sv = v / sailLen;
      const billow = Math.sin(sv * Math.PI * 0.92) * (10.5 + 3.0 * Math.sin(su * Math.PI));
      const sx = ax + billow;
      const sy = ay - v * 0.92;
      const sz = az + Math.sin(sv * 2.0 + su * 2.8) * 1.3;
      if (sy < 15) break;
      const stripe = Math.abs(su - 0.5) < 0.18 || (su > 0.12 && su < 0.24) || (su > 0.76 && su < 0.88);
      const isEdge = v >= sailLen - 3 || u <= 1 || u >= sailCols - 1;
      let col = stripe ? pal.sailCrimson(sx, sy, sz) : pal.sailCream(sx, sy, sz);
      let mat = stripe ? 'silk' : 'fabric';
      if (isEdge) {
        col = shadeColorHex(stripe ? pal.sailCrimsonDark(sx, sy, sz) : pal.sailCream(sx, sy, sz), 0.78);
      }
      if (su > 0.36 && su < 0.64 && sv > 0.28 && sv < 0.72) {
        if (Math.abs(su - 0.5) < 0.045 || Math.abs(sv - 0.48) < 0.075) {
          col = pal.sailCrimsonDark(sx, sy, sz);
          mat = 'silk';
        }
      }
      const rx = Math.round(sx);
      const ry = Math.round(sy);
      const rz = Math.round(sz);
      g.box(rx, ry, rz, rx + 1, ry + 1, rz + 1, col, mat);
      const px = Math.round(prevPt[0]);
      const py = Math.round(prevPt[1]);
      const pz = Math.round(prevPt[2]);
      if (Math.abs(rx - px) + Math.abs(ry - py) + Math.abs(rz - pz) > 1) {
        drawThickBeam(g, [px, py, pz], [rx, ry, rz], 0.9, 0.9, col, mat);
      }
      if (prevSailCol[v]) {
        const [ux, uy, uz] = prevSailCol[v];
        if (Math.abs(rx - ux) + Math.abs(ry - uy) + Math.abs(rz - uz) > 1) {
          drawThickBeam(g, [ux, uy, uz], [rx, ry, rz], 0.85, 0.85, col, mat);
        }
      }
      curSailCol[v] = [rx, ry, rz];
      prevPt = [sx, sy, sz];
    }
    prevSailCol = curSailCol;
  }
  // Tie lower port clew line solidly to port gunwale rail for physical logic & LOD1 continuity
  drawThickBeam(g, [yardPort[0] + 5, yardPort[1] - 20, yardPort[2] + 3], shipToWorld(10, 19, -19), 1.0, 1.0, pal.rope, 'fabric');

  // 9. Beach storytelling: half-buried iron cannon, broken barrel, driftwood rib & hemp coil
  const cnBase = [115, 7, 34];
  const cnTip = [132, 11, 29];
  drawThickBeam(g, cnBase, cnTip, 2.7, 2.1, pal.iron, 'iron');
  drawThickBeam(g, [130, 10.5, 29.5], [133, 11.2, 28.8], 2.55, 2.55, pal.iron, 'iron');
  g.ellipsoid(114, 7, 34, 3.0, 3.0, 3.0, pal.iron, 'iron');
  // Timber carriage cheeks cradling cannon
  g.box(112, 3, 29, 126, 6, 39, pal.oakDark, 'timber');
  // Broken barrel resting by starboard breach
  for (let y = 3; y <= 13; y += 1) {
    const t = (y - 3) / 10;
    const br = 3.5 + Math.sin(t * Math.PI) * 0.9;
    const isHoop = y === 4 || y === 8 || y === 12;
    for (let dz = -5; dz <= 5; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        if (Math.hypot(dx, dz) <= br) {
          g.set(126 + dx, y, 64 + dz, isHoop ? pal.iron(126 + dx, y, 64 + dz) : pal.oakHull(126 + dx, y, 64 + dz), isHoop ? 'iron' : 'timber');
        }
      }
    }
  }
  // Curved weathered driftwood rib protruding continuously from +X sand
  let prevRib = [132, 2, 47];
  for (let t = 1; t <= 16; t += 1) {
    const nextRib = [132 + Math.sin(t * 0.14) * 5, 2 + t * 1.05, 47 + Math.cos(t * 0.12) * 3];
    drawThickBeam(g, prevRib, nextRib, 1.35, 1.25, pal.oakWeathered, 'timber');
    prevRib = nextRib;
  }
  // Coiled hemp mooring rope on dry shingle beside ramp
  for (let ring = 2; ring <= 4; ring += 1) {
    for (let a = 0; a < 20; a += 1) {
      const ang = (a / 20) * Math.PI * 2;
      g.box(
        Math.round(108 + Math.cos(ang) * ring), 4, Math.round(79 + Math.sin(ang) * ring),
        Math.round(108 + Math.cos(ang) * ring) + 1, 6, Math.round(79 + Math.sin(ang) * ring) + 1,
        pal.rope, 'fabric'
      );
    }
  }
  // Grounded pale shingle scatter stones breaking up sand contour lines
  for (const [rx, rz, rr] of [
    [40, 26, 2.2], [52, 16, 2.0], [88, 16, 2.5], [108, 22, 2.1],
    [136, 54, 2.4], [122, 82, 2.2], [68, 86, 2.6], [30, 82, 2.0],
    [18, 46, 2.3], [96, 82, 2.0], [58, 80, 1.9], [116, 48, 2.1],
  ]) {
    const ry = Math.round(beachHeightAt(rx, rz));
    g.ellipsoid(rx, ry, rz, rr, 1.6, rr * 0.85, pal.shingleMid, 'stone');
  }
  // Sparse pale coastal sea-grass tufts (6-connected thick blades surviving LOD1!)
  const tufts = [[24, 34], [38, 17], [134, 48], [138, 60], [64, 14], [92, 86]];
  for (const [tx, tz] of tufts) {
    const by = Math.max(1, Math.round(beachHeightAt(tx, tz)) - 1);
    for (let b = 0; b < 5; b += 1) {
      const ox = Math.round(Math.cos(b * 1.25) * 2);
      const oz = Math.round(Math.sin(b * 1.25) * 2);
      drawThickBeam(g, [tx, by, tz], [tx + ox * 1.6, by + 6 + (b % 3) * 2, tz + oz * 1.6], 1.05, 0.95, pal.seaGrass, 'foliage');
    }
  }

  const pruned = g.pruneFloatingVoxels({ policy: 'ground' });
  const lod1Pruned = g.downsample(2).pruneFloatingVoxels({ policy: 'ground' }).pruned;
  g._lastPrunedCount = pruned.pruned;
  g._lastLod1PrunedCount = lod1Pruned;
  return g;
}

export function buildAtomicBuffers(ctx = {}) {
  const g = buildGrid();
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 1.0,
    heightGroundShade: 0.11,
    pivotOrigin: 'feet_bottom_center',
  });
  return {
    buffers: meshed.buffers,
    bounds: meshed.bounds,
    stats: {
      ...meshed.stats,
      prunedFloatingVoxels: g._lastPrunedCount ?? 0,
      lod1PrunedFloatingVoxels: g._lastLod1PrunedCount ?? 0,
    },
    voxelGrid: g,
  };
}

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  const handle = finish(entryId, g, ctx, {
    interactionSockets,
    atomicSpec,
    surfaceSpans: SURFACE_SPANS,
    fluidContainers,
    fluidSources,
    forbidStaticWater: true,
    groundOffsetY: 0,
  });
  handle.stats = Object.freeze({
    ...handle.stats,
    prunedFloatingVoxels: g._lastPrunedCount ?? 0,
    lod1PrunedFloatingVoxels: g._lastLod1PrunedCount ?? 0,
  });
  handle.prunedFloatingVoxels = g._lastPrunedCount ?? 0;
  if (handle.object3D?.userData) {
    handle.object3D.userData.biomeId = BIOME_ID;
    handle.object3D.userData.polityId = POLITY_ID;
    handle.object3D.userData.surfaceSpans = SURFACE_SPANS;
    handle.object3D.userData.fluidContainers = fluidContainers;
    handle.object3D.userData.forbidStaticWater = true;
    handle.object3D.userData.prunedFloatingVoxels = g._lastPrunedCount ?? 0;
  }
  handle.buildAtomicBuffers = () => buildAtomicBuffers(ctx);
  return handle;
}

export function build(idOrCtx = entryId, ctxArg = {}) {
  const ctx = (idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) ? idOrCtx : (ctxArg || {});
  return buildVisual(ctx);
}

export default Object.freeze({
  entryId,
  spec,
  interactionSockets,
  atomicSpec,
  fluidContainers,
  fluidSources,
  SURFACE_SPANS,
  build,
  buildVisual,
  buildAtomicBuffers,
});
