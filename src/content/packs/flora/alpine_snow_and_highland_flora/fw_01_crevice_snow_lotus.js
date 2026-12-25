/**
 * @file src/content/packs/flora/alpine_snow_and_highland_flora/fw_01_crevice_snow_lotus.js
 * Skill 15 Mastercraft Flora, Wonders & Biomes module (FW-01 Seat 7):
 * `c10_alp_crevice_snow_lotus` (岩缝雪莲株 / Basalt-Cleft Highland Snow Lotus).
 *
 * Alpine highland flora & landform specimen:
 * - Grounded fractured dark columnar basalt crag at y = 0 framing a wind-sheltered
 *   southern cleft packed with angular alpine scree, frost lichen, wind-sculpted
 *   snowdrifts, and faceted cyan glacial ice crystals (`emissive_glass`).
 * - Centerpiece multi-tiered translucent-white and pale-jade highland snow lotus
 *   rosette with velvety silver-green serrated bracts and a golden-violet stamen heart,
 *   paired with two secondary snow lotus bud shoots tucked into neighboring basalt fissures.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c10_alp_crevice_snow_lotus';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.04; // <= 0.05m flora_and_landforms standard
const DIM_X = 92; // 3.68m
const DIM_Y = 76; // 3.04m
const DIM_Z = 88; // 3.52m
const CX = 46;
const CZ = 44;

export const facadePlan = Object.freeze({
  a: 4,
  b: 88,
  c: 4,
  d: 84,
  grade: 0,
  plate: 64,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Footprint spans x = 4..87, z = 4..83, y = 0..69 -> center (46, 0, 44)
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3(70 * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([]),
  hasShelteredAlpineCleft: true,
});

export const kineticMetadata = Object.freeze([
  Object.freeze({
    id: 'snow_lotus_primary_rosette_sway',
    kind: 'alpine_wind_sway',
    pivot: localPos(46, 18, 48),
    axis: Object.freeze([1, 0, 0.35]),
    maxAngleRad: 0.045,
    cycleSeconds: 4.8,
  }),
  Object.freeze({
    id: 'snow_lotus_secondary_buds_sway',
    kind: 'alpine_wind_sway',
    pivot: localPos(24, 24, 56),
    axis: Object.freeze([0.4, 0, 1]),
    maxAngleRad: 0.055,
    cycleSeconds: 4.2,
  }),
]);

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '岩缝雪莲株',
  nameZh: '岩缝雪莲株',
  nameEn: 'Basalt-Cleft Highland Snow Lotus',
  archetype: 'BiomeAndLandformBase',
  category: 'flora',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  standard: 'flora_and_landforms',
  dimensionsMeters: Object.freeze({
    width: r3(84 * VOXEL_SIZE),
    height: r3(70 * VOXEL_SIZE),
    depth: r3(80 * VOXEL_SIZE),
  }),
});

const PAL = Object.freeze({
  basaltDeep: 0x22272d,
  basaltMid: 0x313840,
  basaltLight: 0x454e58,
  screeGrey: 0x586169,
  frostLichenDark: 0x67857a,
  frostLichenPale: 0x94b0a0,
  snowShadow: 0xb6cee0,
  snowMid: 0xd9e8f2,
  snowBright: 0xf2f7fa,
  iceDeep: 0x5cb8d6,
  iceCyan: 0x94e3f5,
  iceCore: 0xdcf9ff,
  bractDark: 0x5a7868,
  bractVelvet: 0x7b9c89,
  bractSilver: 0xaec7b6,
  petalJade: 0xb8dbc6,
  petalPaleJade: 0xd7eee0,
  petalWhite: 0xf2f8f4,
  petalLuminous: 0xe6fff4,
  stamenVioletDeep: 0x562f66,
  stamenVioletBright: 0x8a4ca1,
  stamenGold: 0xebbc44,
  stamenPollen: 0xffdf7a,
});

function hash2(x, z) {
  let n = Math.imul(x, 374761393) + Math.imul(z, 668265263);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function hexDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, ax * 0.5 + az * 0.866);
}

function setSafe(g, x, y, z, col, mat = 'foliage') {
  if (x < 0 || x >= DIM_X || y < 0 || y >= DIM_Y || z < 0 || z >= DIM_Z) return;
  g.set(x, y, z, col, mat);
}

function boxSafe(g, x0, y0, z0, x1, y1, z1, col, mat = 'foliage') {
  const ax = Math.max(0, Math.floor(Math.min(x0, x1)));
  const bx = Math.min(DIM_X - 1, Math.floor(Math.max(x0, x1)));
  const ay = Math.max(0, Math.floor(Math.min(y0, y1)));
  const by = Math.min(DIM_Y - 1, Math.floor(Math.max(y0, y1)));
  const az = Math.max(0, Math.floor(Math.min(z0, z1)));
  const bz = Math.min(DIM_Z - 1, Math.floor(Math.max(z0, z1)));
  if (ax > bx || ay > by || az > bz) return;
  g.box(ax, ay, az, bx, by, bz, col, mat);
}

/**
 * 1. Grounded alpine scree base & fractured dark columnar basalt crag with wind-sheltered cleft.
 */
function buildColumnarBasaltCrag(g) {
  // Grounded irregular alpine scree & snowdrift skirt at y = 0..16 (multi-lobed, zero flat disc rim)
  for (let x = 4; x <= 87; x++) {
    for (let z = 4; z <= 83; z++) {
      const nx = (x - CX) / 40.0;
      const nz = (z - CZ) / 38.0;
      const ang = Math.atan2(nz, nx);
      const lobe = 1.0 + 0.16 * Math.cos(ang * 3 + 0.5) + 0.12 * Math.sin(ang * 2 - 0.8);
      const d = Math.hypot(nx, nz) / lobe;
      const jitter = Math.sin(x * 0.23 + z * 0.17) * 0.09 + Math.cos(x * 0.13 - z * 0.21) * 0.07;
      if (d > 1.0 + jitter) continue;

      // Base scree height dips gently in the wind-sheltered central cleft around (46, 48)
      const cleftD = Math.hypot((x - 46) / 18, (z - 48) / 18);
      let topY = Math.round((1.05 - d * 0.88) * 18);
      if (cleftD < 1.0) {
        topY = Math.max(12, Math.min(topY, 15));
      }
      topY = Math.max(2, topY);

      const h = hash2(x >> 1, z >> 1);
      for (let y = 0; y <= topY; y++) {
        let col = h < 0.35 ? PAL.basaltDeep : h < 0.72 ? PAL.basaltMid : PAL.screeGrey;
        let mat = 'stone';
        if (y >= topY - 1) {
          // Wind-sculpted snowdrifts banking on outer slopes and leeward cleft rim
          if (z > 54 && d > 0.42 && h < 0.78) {
            col = d > 0.76 ? PAL.snowShadow : PAL.snowBright;
            mat = 'mineral';
          } else if (cleftD < 0.85 && h < 0.48) {
            col = PAL.snowMid;
            mat = 'mineral';
          } else if (y === topY && h > 0.82) {
            col = PAL.frostLichenPale;
            mat = 'moss_tuft';
          }
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Tapered, bevel-carved basalt crag spires wrapping N, NW, NE around the sheltered cleft
  const columns = [
    // Tall north-west crag wall (reaching y = 68)
    [26, 20, 10.2, 68, true, 0.25, 0.15],
    [39, 16, 10.6, 63, true, -0.1, 0.2],
    [16, 30, 9.2, 50, true, 0.3, -0.1],
    [15, 44, 8.2, 33, false, 0.22, 0.12],
    [22, 54, 7.4, 22, false, 0.15, 0.2],
    // Tall north-east crag wall (reaching y = 62)
    [54, 15, 10.0, 57, true, 0.12, 0.22],
    [66, 22, 9.8, 62, true, -0.25, 0.14],
    [73, 34, 8.8, 42, true, -0.28, 0.08],
    [70, 46, 8.0, 29, false, -0.18, 0.15],
    [67, 57, 7.2, 20, false, -0.1, 0.18],
    // Back cleft buttress shoulders
    [46, 24, 9.0, 41, true, 0.05, 0.2],
    [32, 30, 8.0, 35, false, 0.14, 0.18],
    [60, 31, 8.0, 33, false, -0.14, 0.18],
  ];

  for (let ci = 0; ci < columns.length; ci++) {
    const [cx, cz, rad, height, hasSnowCap, leanX, leanZ] = columns[ci];
    const rb = Math.ceil(rad + 2);
    for (let y = 0; y < height + 4 && y < DIM_Y - 2; y++) {
      const t = y / Math.max(1, height);
      // Organic flare at base, natural rocky taper + bevel toward peak (zero boxy flat-top prisms!)
      const taper = t < 0.2 ? 1.0 + (0.2 - t) * 0.9 : Math.max(0.32, 1.0 - Math.pow((t - 0.2) / 0.8, 1.35) * 0.62);
      const shiftX = (t * t) * leanX * 8;
      const shiftZ = (t * t) * leanZ * 8;
      const curR = rad * taper;

      for (let x = cx - rb; x <= cx + rb; x++) {
        for (let z = cz - rb; z <= cz + rb; z++) {
          const ox = x - (cx + shiftX);
          const oz = z - (cz + shiftZ);
          const hd = hexDist(ox, oz) * 0.55 + Math.hypot(ox, oz) * 0.45;
          const faceNoise = (hash2(x + ci * 13, z + (y >> 2) * 7) - 0.5) * 1.4;
          if (hd > curR + faceNoise) continue;

          // Angled jagged peak silhouette per column
          const slopeY = Math.round(((ox) * 0.42 + (oz) * 0.34) * (ci % 2 === 0 ? 1 : -1));
          const colTop = Math.max(12, Math.min(DIM_Y - 4, height + slopeY - Math.round(hd * 0.6)));
          if (y > colTop) continue;

          const h = hash2(x * 3 + y, z * 3 - y);
          let col;
          let mat = 'stone';
          if (y >= colTop - 1 && hasSnowCap && hd < curR * 0.9) {
            col = y === colTop ? (hd < curR * 0.55 ? PAL.snowBright : PAL.snowMid) : PAL.snowShadow;
            mat = 'mineral';
          } else if (hd > curR - 1.5 && h > 0.78 && y > 16 && y < colTop - 3) {
            col = h > 0.88 ? PAL.frostLichenPale : PAL.frostLichenDark;
            mat = 'moss_tuft';
          } else {
            // Organic mottled basalt shading (no rigid horizontal banding)
            const shade = hash2((x >> 1) + ci * 17, (y >> 1) * 5 + (z >> 1));
            col = shade > 0.68 ? PAL.basaltLight : shade > 0.3 ? PAL.basaltMid : PAL.basaltDeep;
          }
          setSafe(g, x, y, z, col, mat);
        }
      }
    }
  }
}

/**
 * 2. Faceted translucent-cyan glacial ice crystals sprouting from frozen basalt fissures.
 */
function buildGlacialIceCrystals(g) {
  const clusters = [
    [31, 37, 30, 11, 0.25, 0.3],
    [59, 35, 31, 10, -0.25, 0.25],
    [22, 52, 26, 9, 0.2, 0.1],
    [71, 44, 38, 9, -0.3, 0.2],
    [45, 42, 26, 12, 0.05, 0.35],
  ];

  for (const [ix, iy, iz, len, leanX, leanZ] of clusters) {
    for (let s = 0; s <= len; s++) {
      const px = Math.round(ix + s * leanX);
      const py = iy + s;
      const pz = Math.round(iz + s * leanZ);
      const r = s < len * 0.55 ? 1 : 0;
      const col = s > len - 3 ? PAL.iceCore : s > len * 0.4 ? PAL.iceCyan : PAL.iceDeep;
      if (r === 1) {
        boxSafe(g, px - 1, py, pz, px + 1, py, pz, col, 'emissive_glass');
        setSafe(g, px, py, pz - 1, PAL.iceDeep, 'emissive_glass');
        setSafe(g, px, py, pz + 1, PAL.iceCyan, 'emissive_glass');
      } else {
        setSafe(g, px, py, pz, col, 'emissive_glass');
      }
    }
  }
}

/**
 * 3. Build a sculpted multi-tiered translucent-white / pale-jade highland snow lotus rosette.
 */
function buildSnowLotus(g, cx, baseY, cz, scale = 1.0) {
  // Stout velvety alpine stem & root collar anchored in the cleft scree
  const stemR = Math.max(2, Math.round(3.2 * scale));
  boxSafe(g, cx - stemR, baseY - 2, cz - stemR, cx + stemR, baseY + Math.round(4 * scale), cz + stemR, PAL.bractDark, 'foliage');

  // A. Basal rosette of velvety silver-green serrated bracts (10 radiating leaves)
  const bractCount = scale >= 0.8 ? 10 : 6;
  const bractLen = Math.round(17 * scale);
  for (let i = 0; i < bractCount; i++) {
    const ang = (i / bractCount) * Math.PI * 2 + 0.15;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const pa = -sa;
    const pz = ca;

    for (let s = 2; s <= bractLen; s++) {
      const t = s / bractLen;
      const lx = cx + ca * s;
      const lz = cz + sa * s;
      const ly = baseY + Math.round(2 * scale + Math.sin(t * Math.PI * 0.72) * 8 * scale);
      const halfW = Math.max(0, Math.round(Math.sin(t * Math.PI) * 3.2 * scale));

      for (let w = -halfW; w <= halfW; w++) {
        const vx = Math.round(lx + pa * w);
        const vz = Math.round(lz + pz * w);
        const isEdge = Math.abs(w) === halfW || t > 0.8;
        const col = isEdge ? PAL.bractSilver : t < 0.35 ? PAL.bractDark : PAL.bractVelvet;
        setSafe(g, vx, ly, vz, col, 'foliage');
        if (Math.abs(w) < halfW) {
          setSafe(g, vx, ly - 1, vz, PAL.bractDark, 'foliage');
        }
      }
    }
  }

  // B. Three concentric upward-cupped tiers of translucent-white & pale-jade lotus petals
  const tiers = scale >= 0.8
    ? [
        { count: 10, len: 16, lift: 15, baseSpread: 4, phase: 0.0, colBase: PAL.petalJade, colTip: PAL.petalPaleJade, matTip: 'foliage' },
        { count: 8, len: 14, lift: 21, baseSpread: 3, phase: 0.38, colBase: PAL.petalPaleJade, colTip: PAL.petalWhite, matTip: 'foliage' },
        { count: 6, len: 11, lift: 25, baseSpread: 2, phase: 0.75, colBase: PAL.petalWhite, colTip: PAL.petalLuminous, matTip: 'emissive_glass' },
      ]
    : [
        { count: 6, len: Math.round(13 * scale), lift: Math.round(15 * scale), baseSpread: 2, phase: 0.2, colBase: PAL.petalJade, colTip: PAL.petalWhite, matTip: 'foliage' },
        { count: 5, len: Math.round(10 * scale), lift: Math.round(19 * scale), baseSpread: 1, phase: 0.6, colBase: PAL.petalPaleJade, colTip: PAL.petalLuminous, matTip: 'emissive_glass' },
      ];

  for (const tier of tiers) {
    for (let i = 0; i < tier.count; i++) {
      const ang = (i / tier.count) * Math.PI * 2 + tier.phase;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const pa = -sa;
      const pz = ca;

      for (let s = 1; s <= tier.len; s++) {
        const t = s / tier.len;
        // Cupped lotus petal profile: sweeps outward then curves gracefully inward at the tip
        const radial = tier.baseSpread + Math.sin(t * Math.PI * 0.78) * (tier.len * 0.72);
        const ly = baseY + Math.round(4 * scale + Math.pow(t, 0.88) * tier.lift);
        const halfW = Math.max(0, Math.round(Math.sin(t * Math.PI) * 3.4 * scale));

        for (let w = -halfW; w <= halfW; w++) {
          const vx = Math.round(cx + ca * radial + pa * w);
          const vz = Math.round(cz + sa * radial + pz * w);
          const isTip = t > 0.72;
          const col = isTip ? tier.colTip : tier.colBase;
          const mat = isTip ? tier.matTip : 'foliage';
          setSafe(g, vx, ly, vz, col, mat);
          if (Math.abs(w) < halfW && t < 0.85) {
            setSafe(g, vx, ly - 1, vz, tier.colBase, 'foliage');
          }
        }
      }
    }
  }

  // C. Golden-violet stamen heart nestled inside the cupped snow lotus petals
  const heartR = Math.max(2, Math.round(5.5 * scale));
  const heartBaseY = baseY + Math.round(8 * scale);
  const heartH = Math.max(4, Math.round(11 * scale));
  for (let ox = -heartR; ox <= heartR; ox++) {
    for (let oz = -heartR; oz <= heartR; oz++) {
      const d = Math.hypot(ox, oz);
      if (d > heartR) continue;
      const domeY = Math.round(Math.sqrt(Math.max(0, 1 - (d / (heartR + 0.4)) ** 2)) * heartH);
      for (let oy = 0; oy <= domeY; oy++) {
        let col;
        if (oy >= domeY - 1 && d < heartR * 0.65) {
          col = ((ox + oz) & 1) === 0 ? PAL.stamenPollen : PAL.stamenGold;
        } else if (oy > domeY * 0.5) {
          col = PAL.stamenVioletBright;
        } else {
          col = PAL.stamenVioletDeep;
        }
        setSafe(g, cx + ox, heartBaseY + oy, cz + oz, col, 'foliage');
      }
    }
  }
}

export function build(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  });

  // 1. Fractured dark columnar basalt crag, alpine scree & wind-sculpted snowdrifts
  buildColumnarBasaltCrag(g);

  // 2. Faceted translucent-cyan glacial ice crystals in frozen fissures
  buildGlacialIceCrystals(g);

  // 3. Centerpiece multi-tiered highland snow lotus rosette in the wind-sheltered cleft
  buildSnowLotus(g, 46, 15, 48, 1.0);

  // 4. Two secondary snow lotus bud shoots tucked into neighboring fissures
  buildSnowLotus(g, 24, 22, 55, 0.48); // Lower-west scree fissure bud
  buildSnowLotus(g, 68, 30, 44, 0.46); // Upper-east basalt ledge bud

  const kineticParts = Object.freeze([]);

  return finish(ITEM_ID, g, options, {
    spec,
    facadePlan,
    interiorMeta,
    kineticParts,
    kineticMetadata,
    groundOffsetY: 0,
  });
}

export const buildFw01CreviceSnowLotus = build;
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
        sizeM: Object.freeze([3.36,2.88,3.2]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([3.36,2.88,3.2]),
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
  phaseSeed: 537,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'c10_alp_crevice_snow_lotus_bed',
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
