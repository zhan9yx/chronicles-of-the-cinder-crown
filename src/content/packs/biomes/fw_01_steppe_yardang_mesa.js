/**
 * @file src/content/packs/biomes/fw_01_steppe_yardang_mesa.js
 * FW-01 Seat 3 Mastercraft biome wonder module:
 * `c1_biome_steppe_ochre_yardang_mesa`
 * (金帐风蚀红砂雅丹方山 / Golden Tent Wind-Carved Ochre Yardang Mesa).
 *
 * Monumental steppe wind-eroded ochre-and-terracotta stratified yardang mesa:
 * - Grounded at y = 0 on a sun-baked alkali-clay hardpan base etched with polygonal
 *   desiccation cracks and ringed by a stepped sandstone talus scree apron.
 * - Multi-banded horizontal sandstone bedding strata (ironstone, terracotta, ochre,
 *   golden buff, pale marl) sculpted with wind-scoured undercut overhangs, fluted
 *   buttresses, a flat mesa caprock crown, and a wind-carved natural sandstone arch
 *   alcove piercing the eastern spur.
 * - Weathered nomadic stone oboo cairn on the western trail bench bristling with
 *   angled cedar prayer poles, brass finials, and fluttering runtime `clothParts`
 *   steppe prayer ribbons (`pin: 'left'`).
 * - Bleached scrub-brush tufts and dusty sage nestled in the lee of talus boulders.
 */

import { finish, grid, strand } from '../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'c1_biome_steppe_ochre_yardang_mesa';
export const entryId = ITEM_ID;

const VOXEL_SIZE = 0.045; // 0.045m (<= 0.05m V3 flora_and_landforms standard)
const DIM_X = 156; // 7.02m
const DIM_Y = 118; // 5.31m
const DIM_Z = 132; // 5.94m

const CX = 78;
const CZ = 66;

export const facadePlan = Object.freeze({
  a: 4,
  b: 152,
  c: 4,
  d: 128,
  grade: 0,
  plate: 100,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  rooms: Object.freeze([]),
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));
const localNom = (x, y, z) => Object.freeze([
  r4((x - CX) * VOXEL_SIZE),
  r4(y * VOXEL_SIZE),
  r4((z - CZ) * VOXEL_SIZE),
]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'yardang_dry_alkali_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 8500,
    bedY: 0,
    lipY: r4(10 * VOXEL_SIZE),
  }),
]);

export const weatherCurtainSpec = Object.freeze({
  everydayProfile: Object.freeze({
    fogDensity: 0.008,
    mistLayerHeightM: 0.8,
    sprayIntensity: 0.04,
    windDriftMps: 3.8,
  }),
  anomalyOverrideSpec: Object.freeze({
    eventGated: true,
    defaultActive: false,
    anomalyKind: 'steppe_ochre_dust_squall',
  }),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_oboo_shrine',
    role: 'oboo_offering',
    approachLocal: Object.freeze({ position: Object.freeze({ x: localNom(28, 12, 62)[0], y: r4(12 * VOXEL_SIZE), z: localNom(28, 12, 62)[2] }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: localNom(36, 12, 62)[0], y: r4(12 * VOXEL_SIZE), z: localNom(36, 12, 62)[2] }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: localNom(24, 12, 62)[0], y: r4(12 * VOXEL_SIZE), z: localNom(24, 12, 62)[2] }), yaw: -Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sock_wind_arch_pass',
    role: 'arch_passage',
    approachLocal: Object.freeze({ position: Object.freeze({ x: localNom(CX, 4, 24)[0], y: r4(4 * VOXEL_SIZE), z: localNom(CX, 4, 24)[2] }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: localNom(CX, 4, 48)[0], y: r4(4 * VOXEL_SIZE), z: localNom(CX, 4, 48)[2] }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: localNom(CX, 4, 18)[0], y: r4(4 * VOXEL_SIZE), z: localNom(CX, 4, 18)[2] }), yaw: Math.PI }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'display_oboo_offering',
      kind: 'display',
      socket: 'sock_oboo_shrine',
      at: localNom(36, 12, 62),
      accepts: Object.freeze(['prayer_ribbon', 'stone_cairn', 'incense_dish', 'lantern']),
      clearanceM: Object.freeze([0.6, 0.8, 0.6]),
    }),
    Object.freeze({
      id: 'clue_wind_strata_arch',
      kind: 'clue',
      socket: 'sock_wind_arch_pass',
      at: localNom(CX, 8, 48),
    }),
  ]),
});

export const spec = Object.freeze({
  id: ITEM_ID,
  name: '金帐风蚀红砂雅丹方山',
  nameZh: '金帐风蚀红砂雅丹方山',
  nameEn: 'Golden Tent Wind-Carved Ochre Yardang Mesa',
  lore: '草原金帐商路旁拔地而起的风蚀红砂岩雅丹方山，水平赭红与浅泥灰岩层经烈风切削出凹槽悬檐与穿山风蚀拱洞；山麓散落崩积碎石坡、龟裂盐碱土与枯白灌木丛，西侧坡台垒着游牧石敖包与迎风猎猎的五彩风马旗。',
  category: 'biome_wonder',
  archetype: 'BiomeAndLandformBase',
  baseClass: 'BiomeAndLandformBase',
  grade: 0,
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  footprintW: r3(148 * VOXEL_SIZE),
  footprintD: r3(124 * VOXEL_SIZE),
  totalHeightM: r3(114 * VOXEL_SIZE),
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  tags: Object.freeze(['biome_wonder', 'steppe', 'yardang', 'mesa', 'oboo', 'cloth']),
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
  if (color === 0) {
    g.clearBox(ax, ay, az, bx, by, bz);
  } else {
    g.box(ax, ay, az, bx, by, bz, color, mat);
  }
}

function buildScrubTuft(g, cx, baseY, cz, P) {
  // Bleached gnarled wood stem + dusty steppe sage foliage tuft
  clampBox(g, cx, baseY, cz, cx + 1, baseY + 3, cz + 1, P.scrubWood);
  clampBox(g, cx - 2, baseY + 2, cz - 1, cx + 3, baseY + 4, cz + 2, P.scrubOlive);
  clampBox(g, cx - 1, baseY + 4, cz - 2, cx + 2, baseY + 5, cz + 3, P.scrubGold);
  g.set(cx + 2, baseY + 5, cz, P.scrubWood, 1);
}

export function build(options = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE);

  // Rich 25-color steppe ochre yardang, hardpan clay, oboo cairn & scrub palette
  const P = {
    clayHardpan: 0xc29e74,
    clayWarm: 0xb38a5e,
    clayCrackDark: 0x6b4b32,
    sandDrift: 0xd4b589,
    ironstoneDeep: 0x6e3123,
    terracottaDark: 0x8d3e28,
    terracottaMid: 0xa84f30,
    ochreRich: 0xc26e38,
    ochreWarm: 0xd18645,
    buffGold: 0xdeb066,
    marlPale: 0xe3cba0,
    shadowUmber: 0x7a482d,
    screeDark: 0x8c5234,
    screeMid: 0xb07346,
    screeLight: 0xc99666,
    obooGreyDark: 0x5c6066,
    obooGreyMid: 0x787d84,
    obooGreyLight: 0x999ea6,
    poleCedar: 0x69462a,
    poleBleached: 0xa8967c,
    scrubWood: 0xb8ad99,
    scrubOlive: 0x6e7545,
    scrubGold: 0x9e944d,
    ribbonBlue: 0x2f74b5,
    brassGold: 0xd9ae46,
  };

  // Horizontal sandstone bedding strata lookup (quantized in 4-voxel geological courses)
  const strataTable = [
    P.shadowUmber,
    P.terracottaDark,
    P.ochreRich,
    P.ochreWarm,
    P.marlPale,
    P.buffGold,
    P.terracottaMid,
    P.ironstoneDeep,
    P.ochreRich,
    P.buffGold,
    P.marlPale,
    P.ochreWarm,
    P.terracottaMid,
    P.terracottaDark,
    P.ochreRich,
    P.buffGold,
    P.ironstoneDeep,
    P.terracottaMid,
    P.ochreWarm,
    P.marlPale,
    P.terracottaDark,
    P.ochreRich,
    P.buffGold,
    P.terracottaMid,
    P.ironstoneDeep,
    P.terracottaDark,
  ];
  const strataColor = (y) => strataTable[Math.min(strataTable.length - 1, Math.floor(y / 4))];

  // ---------------------------------------------------------------------------
  // 1. Sun-baked clay hardpan base with desiccation cracks (y = 0..3)
  // ---------------------------------------------------------------------------
  for (let z = 4; z <= 127; z += 1) {
    for (let x = 4; x <= 151; x += 1) {
      const nx = (x - CX) / 73;
      const nz = (z - CZ) / 61;
      const d2 = nx * nx + nz * nz;
      if (d2 > 1.0) continue;
      g.set(x, 0, z, P.clayWarm, 1);
      g.set(x, 1, z, P.clayHardpan, 1);
      // Etched polygonal sun-baked clay crack lines across hardpan surface (y = 2)
      const cellX = ((x * 3 + z) % 23);
      const cellZ = ((z * 3 - x + 300) % 23);
      const isCrack = (cellX === 0 || cellZ === 0) && d2 > 0.35;
      const col = isCrack ? P.clayCrackDark : d2 > 0.82 ? P.sandDrift : P.clayHardpan;
      g.set(x, 2, z, col, 1);
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Stratified wind-carved ochre yardang mesa with fluted overhangs (y = 3..102)
  //    Main mesa massif centered around (x = 64, z = 62) + eastern arch spur (x = 108, z = 66)
  // ---------------------------------------------------------------------------
  for (let y = 3; y <= 100; y += 1) {
    // Quantize cliff profile every 3 voxels vertically for crisp geological ledges & fast greedy mesh
    const qy = Math.floor(y / 3) * 3;
    const col = strataColor(y);

    // Classic yardang undercut profile: wide talus base -> pinched wind-scoured waist -> overhanging caprock!
    let scale;
    if (qy < 18) {
      // Talus scree skirt flaring wide at base
      scale = 1.24 - (qy / 18) * 0.28; // 1.24 -> 0.96
    } else if (qy < 48) {
      // Wind-scoured fluted undercut waist (pinches inward!)
      const t = (qy - 18) / 30;
      scale = 0.96 - Math.sin(t * Math.PI) * 0.22; // dips to 0.74
    } else if (qy < 78) {
      // Dramatic overhanging upper sandstone beds flaring back outward
      const t = (qy - 48) / 30;
      scale = 0.94 + Math.sin(t * Math.PI * 0.85) * 0.14; // swells to 1.08
    } else {
      // Stepped flat-topped mesa caprock crown
      const t = (qy - 78) / 24;
      scale = 1.02 - t * 0.28; // 1.02 -> 0.74
    }

    const rxMain = 42 * scale;
    const rzMain = 31 * scale;
    const mainCx = 66;
    const mainCz = 60;

    // Eastern wind-carved arch spur rises up to y = 72
    const hasSpur = y <= 72;
    const spurScale = qy < 18 ? 1.18 - (qy / 18) * 0.2 : qy < 52 ? 0.96 : 0.96 - ((qy - 52) / 20) * 0.35;
    const rxSpur = 28 * spurScale;
    const rzSpur = 22 * spurScale;
    const spurCx = 108;
    const spurCz = 66;

    const minX = Math.max(8, Math.floor(mainCx - rxMain - 4));
    const maxX = Math.min(146, Math.ceil(hasSpur ? spurCx + rxSpur + 4 : mainCx + rxMain + 4));
    const minZ = Math.max(10, Math.floor(mainCz - rzMain - 4));
    const maxZ = Math.min(120, Math.ceil(Math.max(mainCz + rzMain, spurCz + rzSpur) + 4));

    for (let z = minZ; z <= maxZ; z += 1) {
      for (let x = minX; x <= maxX; x += 1) {
        // Horizontal wind-fluting modulation along Z edges
        const flute = Math.sin(x * 0.17) * 0.06 + Math.cos(z * 0.21) * 0.05;
        const dm = ((x - mainCx) / rxMain) ** 2 + ((z - mainCz) / rzMain) ** 2 + flute;
        let inside = dm <= 1.0;

        if (!inside && hasSpur) {
          const ds = ((x - spurCx) / rxSpur) ** 2 + ((z - spurCz) / rzSpur) ** 2 + flute;
          if (ds <= 1.0) inside = true;
        }

        if (inside) {
          // Top mesa caprock surface weathering
          const c = y >= 98 ? P.ironstoneDeep : y >= 95 ? P.terracottaDark : col;
          g.set(x, y, z, c, 1);
        }
      }
    }
  }

  // Carve natural wind-scoured arch alcove piercing cleanly through the eastern spur (cx = 108, cy = 22, r = 15)
  const archCx = 108;
  const archBaseY = 6;
  const archSpringY = 24;
  const archR = 14.5;
  for (let y = archBaseY; y <= archSpringY + 16; y += 1) {
    for (let x = archCx - 16; x <= archCx + 16; x += 1) {
      const inLower = y <= archSpringY && Math.abs(x - archCx) <= archR;
      const inVault = y > archSpringY && Math.hypot(x - archCx, y - archSpringY) <= archR;
      if (inLower || inVault) {
        g.clearBox(x, y, 32, x, y, 102);
      }
    }
  }
  // Smooth wind-blown sand floor inside the natural arch alcove
  clampBox(g, archCx - 14, 3, 44, archCx + 14, 5, 88, P.sandDrift);

  // ---------------------------------------------------------------------------
  // 3. Stepped talus scree boulders & wind-drifted rubble fans at cliff base
  // ---------------------------------------------------------------------------
  const talusBoulders = [
    [22, 3, 40, 32, 9, 50, P.screeDark],
    [34, 3, 24, 46, 11, 34, P.screeMid],
    [76, 3, 22, 88, 10, 32, P.screeLight],
    [126, 3, 48, 138, 12, 60, P.screeMid],
    [130, 3, 74, 140, 9, 86, P.screeDark],
    [72, 3, 92, 86, 11, 104, P.screeLight],
    [48, 3, 94, 58, 8, 104, P.screeMid],
    [98, 3, 92, 108, 8, 102, P.screeDark],
  ];
  for (const [x0, y0, z0, x1, y1, z1, col] of talusBoulders) {
    clampBox(g, x0, y0, z0, x1, y1, z1, col);
    clampBox(g, x0 + 2, y1, z0 + 2, x1 - 2, y1 + 2, z1 - 2, P.ochreWarm);
  }

  // ---------------------------------------------------------------------------
  // 4. Weathered nomadic stone oboo cairn & prayer-ribbon poles (west bench x=30, z=92)
  // ---------------------------------------------------------------------------
  const obooCx = 30;
  const obooCz = 92;
  for (let y = 3; y <= 24; y += 1) {
    const t = (y - 3) / 21;
    const rad = Math.max(3, Math.round(11 * (1 - t * 0.72)));
    for (let dz = -rad; dz <= rad; dz += 1) {
      for (let dx = -rad; dx <= rad; dx += 1) {
        if (dx * dx + dz * dz <= rad * rad + 1) {
          const rockVar = (Math.floor(dx / 2) + Math.floor(dz / 2) + y) % 3;
          const col = rockVar === 0 ? P.obooGreyDark : rockVar === 1 ? P.obooGreyMid : P.obooGreyLight;
          g.set(obooCx + dx, y, obooCz + dz, col, 1);
        }
      }
    }
  }

  // Five angled cedar prayer-ribbon poles thrust out of the oboo cairn crown
  const poleTips = [
    [obooCx, 58, obooCz],
    [obooCx - 6, 52, obooCz - 4],
    [obooCx + 5, 54, obooCz - 5],
    [obooCx - 4, 50, obooCz + 6],
    [obooCx + 6, 48, obooCz + 4],
  ];
  for (let i = 0; i < poleTips.length; i += 1) {
    const [tx, ty, tz] = poleTips[i];
    strand(g, [[obooCx, 20, obooCz], [tx, ty, tz]], i % 2 === 0 ? P.poleCedar : P.poleBleached, 0, 1);
    // Brass nomadic spire finial at top of each prayer pole
    clampBox(g, tx, ty, tz, tx, ty + 2, tz, P.brassGold, 'brass');
  }
  // Blue khadag ribbon band tied around oboo cairn neck
  clampBox(g, obooCx - 5, 19, obooCz - 5, obooCx + 5, 20, obooCz + 5, P.ribbonBlue);

  // Summit nomadic waypoint pole standing on mesa caprock (x = 62, z = 60, y = 98..115)
  clampBox(g, 60, 99, 58, 64, 102, 62, P.obooGreyMid);
  clampBox(g, 62, 101, 60, 62, 113, 60, P.poleCedar);
  clampBox(g, 62, 113, 60, 62, 115, 60, P.brassGold, 'brass');

  // ---------------------------------------------------------------------------
  // 5. Bleached scrub-brush tufts & dry steppe sage around talus & cap crevices
  // ---------------------------------------------------------------------------
  const scrubLocations = [
    [16, 3, 66],
    [22, 3, 108],
    [42, 3, 108],
    [88, 3, 108],
    [122, 3, 98],
    [136, 3, 38],
    [54, 3, 18],
    [98, 3, 22],
    [46, 101, 56],
    [80, 101, 62],
  ];
  for (const [sx, sy, sz] of scrubLocations) {
    buildScrubTuft(g, sx, sy, sz, P);
  }

  // ---------------------------------------------------------------------------
  // 6. Runtime fluttering nomadic prayer ribbons (`clothParts`, pin: 'left')
  // ---------------------------------------------------------------------------
  const occ = measureOccupiedBounds(g);
  const centerX = (occ.minVX + occ.maxVX + 1) * 0.5;
  const centerZ = (occ.minVZ + occ.maxVZ + 1) * 0.5;
  const toLocal = (vx, vy, vz) => [
    r4((vx - centerX) * VOXEL_SIZE),
    r4((vy - occ.minVY) * VOXEL_SIZE),
    r4((vz - centerZ) * VOXEL_SIZE),
  ];

  const ribbonSpecs = [
    { x: obooCx + 1, y: 55, z: obooCz, w: 0.72, h: 0.14, tint: 0x2f74b5 },
    { x: obooCx - 5, y: 49, z: obooCz - 4, w: 0.62, h: 0.13, tint: 0xe0a938 },
    { x: obooCx + 6, y: 51, z: obooCz - 5, w: 0.66, h: 0.13, tint: 0xc23535 },
    { x: obooCx - 3, y: 47, z: obooCz + 6, w: 0.58, h: 0.12, tint: 0xece6d8 },
    { x: obooCx + 7, y: 45, z: obooCz + 4, w: 0.54, h: 0.12, tint: 0x388c74 },
    { x: 63, y: 111, z: 60, w: 0.92, h: 0.22, tint: 0xe0a938 }, // Golden Tent summit pennant
  ];
  const clothParts = ribbonSpecs.map((r) => ({
    position: toLocal(r.x, r.y, r.z),
    size: [r.w, r.h],
    rotation: [0, 0.12, 0],
    tint: r.tint,
    pin: 'left',
  }));

    _w22aRetagMatte(g, (x, y, z, r, gr, b) => {
    if (gr > r + 8 && gr > b + 6) return 'foliage';
    if (y <= 5 && r < 120 && gr < 95) return 'soil';
    if (r > gr + 16 && r > 115) return 'sandstone';
    if (Math.abs(r - b) < 22 && r < 130) return 'stone';
    return 'sandstone';
  });
  return finish(ITEM_ID, g, options, {
    spec,
    facadePlan,
    interiorMeta,
    clothParts,
    kineticParts: [],
    fluidContainers,
    weatherCurtainSpec,
    interactionSockets,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export default build;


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
