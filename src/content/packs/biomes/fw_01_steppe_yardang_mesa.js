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
  // 2. Stratified wind-carved ochre yardang mesa with sharp horizontal overhangs (y = 3..105)
  //    Main mesa massif centered around (x = 64, z = 62) + eastern arch spur (x = 108, z = 66)
  // ---------------------------------------------------------------------------
  for (let y = 3; y <= 104; y += 1) {
    const col = strataColor(y);

    // Sharper wind-scoured horizontal overhang strata profile (distinct softer/harder beds)
    let scale;
    if (y < 16) {
      scale = 1.24 - (y / 16) * 0.26; // flaring talus apron
    } else if (y < 24) {
      scale = 0.99; // resistant lower bench ledge
    } else if (y < 36) {
      scale = 0.72 + (y < 27 ? 0.08 : y > 33 ? 0.06 : 0); // crisp undercut notch 1
    } else if (y < 43) {
      scale = 0.96; // sharp protruding ironstone shelf
    } else if (y < 52) {
      scale = 0.79; // wind-scoured horizontal recess 2
    } else if (y < 64) {
      scale = 1.04 + (y >= 54 && y <= 59 ? 0.06 : 0); // dramatic overhanging upper cliff band
    } else if (y < 71) {
      scale = 0.90; // narrow eroded marl notch
    } else if (y < 84) {
      scale = 1.05; // broad sandstone bastion overhang
    } else if (y < 93) {
      scale = 0.97 - ((y - 84) / 9) * 0.14; // stepped caprock shoulder
    } else {
      scale = 0.84 - ((y - 93) / 11) * 0.24; // irregular stepped plateau ridge zone
    }

    const rxMain = 42 * scale;
    const rzMain = 31 * scale;
    const mainCx = 66;
    const mainCz = 60;

    // Eastern wind-carved arch spur rises up to y = 72 with matching sharp horizontal ledges
    const hasSpur = y <= 72;
    const spurScale = y < 16
      ? 1.18 - (y / 16) * 0.20
      : y < 28
        ? 0.92
        : y < 44
          ? 0.99
          : y < 56
            ? 0.92
            : 0.92 - ((y - 56) / 16) * 0.34;
    const rxSpur = 28 * spurScale;
    const rzSpur = 22 * spurScale;
    const spurCx = 108;
    const spurCz = 66;

    const minX = Math.max(8, Math.floor(mainCx - rxMain - 6));
    const maxX = Math.min(146, Math.ceil(hasSpur ? spurCx + rxSpur + 6 : mainCx + rxMain + 6));
    const minZ = Math.max(10, Math.floor(mainCz - rzMain - 6));
    const maxZ = Math.min(120, Math.ceil(Math.max(mainCz + rzMain, spurCz + rzSpur) + 6));

    for (let z = minZ; z <= maxZ; z += 1) {
      for (let x = minX; x <= maxX; x += 1) {
        // Multi-frequency angular fluting & strata fractures to break up oval symmetry
        const flute =
          Math.sin(x * 0.19 + y * 0.04) * 0.09 +
          Math.cos(z * 0.23 - x * 0.08) * 0.08 +
          Math.sin((x - z) * 0.31) * 0.04;
        const dm = ((x - mainCx) / rxMain) ** 2 + ((z - mainCz) / rzMain) ** 2 + flute;
        let inside = dm <= 1.0;

        // Break up top plateau edge (y >= 91) with stepped asymmetric caprock ridges & fissures
        if (inside && y >= 91) {
          const ridgeHeight =
            93 +
            Math.round(
              Math.max(0, 6.5 - Math.abs(z - 54) * 0.38) +
              (x < 64 ? 3.5 : 0.8) +
              Math.sin(x * 0.27) * 2.2 +
              Math.cos(z * 0.33 + x * 0.12) * 1.9
            );
          // Keep solid flat footing right under the summit waypoint pole (x=58..66, z=56..64)
          const nearPole = Math.abs(x - 62) <= 5 && Math.abs(z - 60) <= 5 && y <= 99;
          if (!nearPole && y > ridgeHeight) inside = false;
        }

        if (!inside && hasSpur) {
          const ds = ((x - spurCx) / rxSpur) ** 2 + ((z - spurCz) / rzSpur) ** 2 + flute;
          if (ds <= 1.0) inside = true;
        }

        if (inside) {
          const edgeWeather = y >= 99 ? P.terracottaDark : y >= 95 ? P.ironstoneDeep : col;
          g.set(x, y, z, edgeWeather, 1);
        }
      }
    }
  }

  // Scattered stepped caprock scree blocks & ledges along the broken top plateau
  const capScree = [
    [44, 96, 50, 7, 5, 4, P.ironstoneDeep],
    [52, 98, 46, 5, 4, 4, P.terracottaDark],
    [74, 95, 56, 6, 4, 5, P.ochreRich],
    [82, 94, 65, 5, 3, 4, P.terracottaMid],
    [56, 95, 72, 6, 3, 4, P.shadowUmber],
    [48, 97, 64, 4, 3, 4, P.buffGold],
  ];
  for (const [bx, by, bz, rx, ry, rz, bcol] of capScree) {
    for (let y = by - 2; y <= by + ry; y += 1) {
      for (let z = bz - rz; z <= bz + rz; z += 1) {
        for (let x = bx - rx; x <= bx + rx; x += 1) {
          const d = Math.abs(x - bx) / rx + Math.abs(z - bz) / rz + Math.max(0, (y - by) / ry) * 0.9;
          if (d <= 1.25) {
            g.set(x, y, z, y >= by + ry - 1 ? P.ochreWarm : bcol, 1);
          }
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
  // 3. Beveled, irregular multi-faceted talus sandstone boulders & scree rubble
  // ---------------------------------------------------------------------------
  const talusBoulders = [
    { cx: 27, cz: 45, rx: 6.2, ry: 5.8, rz: 5.4, col: P.screeDark, top: P.terracottaMid },
    { cx: 40, cz: 29, rx: 7.0, ry: 7.2, rz: 6.0, col: P.screeMid, top: P.ochreWarm },
    { cx: 82, cz: 27, rx: 6.8, ry: 6.4, rz: 5.6, col: P.screeLight, top: P.buffGold },
    { cx: 132, cz: 54, rx: 6.8, ry: 7.6, rz: 6.5, col: P.screeMid, top: P.ochreRich },
    { cx: 135, cz: 80, rx: 5.8, ry: 5.8, rz: 6.2, col: P.screeDark, top: P.terracottaDark },
    { cx: 79, cz: 98, rx: 7.8, ry: 6.8, rz: 6.4, col: P.screeLight, top: P.buffGold },
    { cx: 53, cz: 99, rx: 5.6, ry: 5.2, rz: 5.4, col: P.screeMid, top: P.ochreWarm },
    { cx: 103, cz: 97, rx: 5.8, ry: 5.0, rz: 5.5, col: P.screeDark, top: P.terracottaMid },
  ];
  for (let bi = 0; bi < talusBoulders.length; bi += 1) {
    const b = talusBoulders[bi];
    const x0 = Math.max(4, Math.floor(b.cx - b.rx - 1));
    const x1 = Math.min(DIM_X - 5, Math.ceil(b.cx + b.rx + 1));
    const z0 = Math.max(4, Math.floor(b.cz - b.rz - 1));
    const z1 = Math.min(DIM_Z - 5, Math.ceil(b.cz + b.rz + 1));
    const y1 = Math.ceil(3 + b.ry);
    for (let y = 3; y <= y1; y += 1) {
      const ny = (y - 3) / b.ry;
      for (let z = z0; z <= z1; z += 1) {
        const nz = (z - b.cz) / b.rz;
        for (let x = x0; x <= x1; x += 1) {
          const nx = (x - b.cx) / b.rx;
          // Faceted chamfered distance + shear so boulders look fractured & beveled, never boxy cubes
          const facet = Math.sin(x * 0.65 + bi * 1.9) * 0.14 + Math.cos(z * 0.72 - bi * 1.3) * 0.14;
          const octDist = Math.max(Math.abs(nx), Math.abs(nz)) * 0.55 + (Math.abs(nx) + Math.abs(nz)) * 0.35 + ny * 0.68 + facet;
          if (octDist <= 1.05 && ny <= 1.0) {
            const c = ny > 0.72 ? b.top : (Math.floor((y - 3) / 2) % 2 === 0 ? b.col : P.shadowUmber);
            g.set(x, y, z, c, 1);
          }
        }
      }
    }
    // Companion chipped scree stone next to each main boulder
    const sx = Math.round(b.cx + (bi % 2 === 0 ? b.rx + 1.5 : -b.rx - 1.5));
    const sz = Math.round(b.cz + (bi % 3 === 0 ? 2 : -2));
    if (sx > 6 && sx < DIM_X - 7 && sz > 6 && sz < DIM_Z - 7) {
      g.ellipsoid(sx, 3.5, sz, 2.5, 2.0, 2.2, b.col, 'sandstone');
    }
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
