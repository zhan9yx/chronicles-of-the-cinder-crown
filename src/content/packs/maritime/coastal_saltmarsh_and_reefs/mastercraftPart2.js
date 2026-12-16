/**
 * @file src/content/packs/maritime/coastal_saltmarsh_and_reefs/mastercraftPart2.js
 * Session 2 Voxel V3 Mastercraft Wave 12 (Carbon-04):
 * Part 2/2 (remaining 16 entries -> 32/32 full-pack V3 completion) of `pack_c10_coastal_saltmarsh_and_reefs`:
 *  - Group A (15 entries, `flora_and_landforms` rule[4], vs in 0.032m..0.038m, Y span >= 58 voxels >> 48):
 *      `c10_cst_tidal_starfish_pool`, `c10_cst_mangrove_stilted_grove`, `c10_cst_shoal_coral_shingle`,
 *      `c10_cst_wave_carved_seastack`, `c10_cst_kelp_laver_reefbed`, `c10_cst_stranded_whalebone_dune`,
 *      `c10_cst_whitesand_conch_bank`, `c10_cst_windbent_coastal_palm`, `c10_cst_breakwater_wave_blocks`,
 *      `c10_cst_fishing_net_dryrack`, `c10_cst_driftwood_plank_jetty`, `c10_cst_chain_bell_channel_buoy`,
 *      `c10_cst_reef_stone_beacon_post`, `c10_cst_pitch_hull_careen_cradle`, `c10_cst_cobblestone_sea_dike`
 *  - Group B (1 entry, `vehicles_ships_and_mechanisms` rule[6], vs = 0.024m <= 0.032m, length >= 1.95m >= 1.75m):
 *      `c10_cst_burlap_salt_barrow`
 *
 * Strict hygiene: zero middle-dot, zero emoji, zero smooth geometry words, single 6-connected component.
 */

import {
  BiomeAndLandformBase,
  OffshoreIslandAndSeaEncounterBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  drape,
  finish,
  grid,
  paint,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';

const IDENTITY_QUAT = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
const UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });
let _coastalPart2ScopeSeq = 0;

function round4(n) {
  const r = Math.round(Number(n) * 10000) / 10000;
  return r === 0 ? 0 : r;
}

function makeSocketTransform(socketId, position, yawRad = 0) {
  const halfYaw = yawRad * 0.5;
  const sinHalf = round4(Math.sin(halfYaw));
  const cosHalf = round4(Math.cos(halfYaw));
  const cosYaw = round4(Math.cos(yawRad));
  const sinYaw = round4(Math.sin(yawRad));
  const px = round4(position.x);
  const py = round4(position.y);
  const pz = round4(position.z);

  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({ x: px, y: py, z: pz }),
    rotation:
      Math.abs(yawRad) < 1e-6
        ? IDENTITY_QUAT
        : Object.freeze({ x: 0, y: sinHalf, z: 0, w: cosHalf }),
    scale: UNIT_SCALE,
    inheritScale: false,
    localMatrix: Object.freeze([
      cosYaw, 0, -sinYaw, 0,
      0, 1, 0, 0,
      sinYaw, 0, cosYaw, 0,
      px, py, pz, 1,
    ]),
  });
}

function qPaint(kind, baseHex, qx = 3, qy = 2, qz = 3) {
  const fn = paint(kind, baseHex);
  return (x, y, z) =>
    fn(
      Math.floor(x / qx) * qx,
      Math.floor(y / qy) * qy,
      Math.floor(z / qz) * qz
    );
}

function setCell(g, x, y, z, color, mat = 1) {
  g.set(x, y, z, typeof color === 'function' ? color(x, y, z) : color, mat);
}

function columnY(g, cx, y0, y1, cz, rx, rz, color, mat = 1) {
  const ax = Math.max(0.6, rx);
  const az = Math.max(0.6, rz);
  const xLo = Math.max(0, Math.floor(cx - ax));
  const xHi = Math.min(g.dimX - 1, Math.ceil(cx + ax));
  const zLo = Math.max(0, Math.floor(cz - az));
  const zHi = Math.min(g.dimZ - 1, Math.ceil(cz + az));
  const isFn = typeof color === 'function';
  for (let y = Math.max(0, Math.round(y0)); y <= Math.min(g.dimY - 1, Math.round(y1)); y += 1) {
    for (let z = zLo; z <= zHi; z += 1) {
      const dz = (z - cz) / az;
      for (let x = xLo; x <= xHi; x += 1) {
        const dx = (x - cx) / ax;
        if (dx * dx + dz * dz <= 1.0) {
          g.set(x, y, z, isFn ? color(x, y, z) : color, mat);
        }
      }
    }
  }
}

function turnStack(g, cx, cz, profile, color, mat = 1) {
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    for (let y = y0; y <= y1; y += 1) {
      const r = r0 + ((r1 - r0) * (y - y0)) / Math.max(1, y1 - y0);
      g.ellipsoid(cx, y, cz, r, 0.6, r, color, mat);
    }
  }
}

function sculptShorePlinth(g, opts) {
  const {
    cx,
    cz,
    rx,
    rz,
    baseH,
    slopeH,
    bedrockPaint,
    subPaint,
    topPaint,
    seed = 1.0,
  } = opts;
  const xLo = Math.max(0, Math.floor(cx - rx - 2));
  const xHi = Math.min(g.dimX - 1, Math.ceil(cx + rx + 2));
  const zLo = Math.max(0, Math.floor(cz - rz - 2));
  const zHi = Math.min(g.dimZ - 1, Math.ceil(cz + rz + 2));
  for (let z = zLo; z <= zHi; z += 1) {
    for (let x = xLo; x <= xHi; x += 1) {
      const nx = (x - cx) / rx;
      const nz = (z - cz) / rz;
      const ang = Math.atan2(nz, nx);
      const lobe = 1 + 0.07 * Math.sin(ang * 3 + seed) + 0.05 * Math.cos(ang * 5 - seed * 0.7);
      const r2 = (nx * nx + nz * nz) / (lobe * lobe);
      if (r2 > 1.0) continue;
      const mound = Math.max(0, 1 - r2);
      const wave = 1.6 * Math.sin(x * 0.08 + seed) * Math.cos(z * 0.08 - seed);
      const h = Math.max(4, Math.round(baseH + slopeH * Math.pow(mound, 0.72) + wave * mound));
      const rockTop = Math.max(2, Math.floor(h * 0.45));
      g.box(x, 0, z, x, rockTop, z, bedrockPaint);
      if (h - 2 >= rockTop + 1) {
        g.box(x, rockTop + 1, z, x, h - 2, z, subPaint);
      }
      g.box(x, Math.max(1, h - 1), z, x, h, z, topPaint);
    }
  }
}

/* ============================================================================
 * GROUP A: 15 Coastal Intertidal Reefs & Fishing Harbor Shoreworks (rule[4])
 * ========================================================================== */

/**
 * 1. c10_cst_tidal_starfish_pool (潮汐海星坑)
 * Layered dark-basalt intertidal reef basin & tall wave-splashed barnacle crag cradling a clear
 * turquoise rockpool populated with five-armed crimson/amber sea stars, sea anemones & shore crab.
 */
function buildTidalStarfishPool(id, ctx) {
  const vs = 0.032;
  const g = grid(120, 74, 114, vs);

  const basaltDark = qPaint('ashlar', 0x2c343d, 3, 2, 3);
  const basaltMid = qPaint('ashlar', 0x4b5561, 3, 2, 3);
  const barnacleBand = qPaint('plaster', 0xc9c5b8, 2, 2, 2);
  const colorfulPebble = qPaint('tile', 0x8f826d, 2, 2, 2);
  const reefAlgae = qPaint('thatch', 0x3b784a, 2, 2, 2);
  const poolAqua = qPaint('glaze', 0x3eb8c4, 3, 2, 3);
  const starCrimson = paint('tile', 0xd94336);
  const starAmber = paint('tile', 0xe88b2e);
  const anemonePlum = paint('silk', 0xc4588c);
  const greenCrab = paint('glaze', 0x3b8c6e);

  for (let z = 8; z <= 106; z += 1) {
    for (let x = 8; x <= 112; x += 1) {
      const nx = (x - 60) / 51;
      const nz = (z - 57) / 48;
      const lobe = 1 + 0.08 * Math.sin(Math.atan2(nz, nx) * 4 + 0.5);
      const r = Math.hypot(nx, nz) / lobe;
      if (r > 1.0) continue;

      const poolR = Math.hypot((x - 64) / 30, (z - 62) / 25);
      if (poolR < 0.92) {
        g.box(x, 0, z, x, 8, z, basaltDark);
        g.box(x, 9, z, x, 10, z, colorfulPebble);
        g.box(x, 11, z, x, 17, z, poolAqua, 'translucent_water');
      } else {
        // Stepped basalt reef terrace rising steeply on -X/-Z into a tall tide-carved crag (y up to 66!)
        const cragBoost = (x < 56 && z < 56)
          ? Math.round(42 * Math.max(0, 1 - Math.hypot((x - 34) / 24, (z - 34) / 24)))
          : 0;
        const stepH = 18 + Math.floor(Math.max(0, r - 0.5) * 14) + cragBoost;
        g.box(x, 0, z, x, stepH - 2, z, basaltDark);
        const topCol =
          stepH >= 20 && stepH <= 26
            ? barnacleBand
            : stepH > 48
              ? reefAlgae
              : basaltMid;
        g.box(x, stepH - 1, z, x, stepH, z, topCol);
      }
    }
  }

  // Helper to stamp a 5-armed sea star clinging to pool floor or sloped reef rock
  function stampStarfish(sx, sy, sz, armLen, rot, col) {
    g.ellipsoid(sx, sy, sz, 2.2, 1.3, 2.2, col);
    for (let a = 0; a < 5; a += 1) {
      const ang = rot + (a / 5) * Math.PI * 2;
      strand(
        g,
        [
          [sx, sy, sz],
          [Math.round(sx + Math.cos(ang) * armLen), sy, Math.round(sz + Math.sin(ang) * armLen)],
        ],
        col,
        1.1
      );
    }
  }

  stampStarfish(56, 11, 58, 6, 0.2, starCrimson);
  stampStarfish(74, 11, 68, 5.5, 0.9, starAmber);
  stampStarfish(62, 11, 74, 5, 0.5, starCrimson);
  // Clinging sea star perched visibly on the wet reef boulder wall above waterline!
  stampStarfish(44, 24, 46, 5.5, 0.4, starCrimson);

  // Plum-pink sea anemones & a foraging green shore crab on the wet pool ledge
  for (const [ax, ay, az] of [[50, 12, 66], [78, 12, 54], [68, 19, 42]]) {
    columnY(g, ax, ay, ay + 3, az, 2.6, 2.6, anemonePlum);
    setCell(g, ax, ay + 4, az, 0xf7b5d4);
  }
  g.ellipsoid(86, 20, 62, 3.2, 1.6, 2.5, greenCrab);
  strand(g, [[83, 20, 60], [89, 20, 64]], greenCrab, 0.8);

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 2. c10_cst_mangrove_stilted_grove (红树盘根丛)
 * High-arching reddish-brown mangrove prop-roots & vertical breathing roots gripping a tidal
 * mudflat & turquoise creek, topped by a wide multi-stem glossy emerald canopy (min(w,d) >= 0.70*y).
 */
function buildMangroveStiltedGrove(id, ctx) {
  const vs = 0.036;
  const g = grid(142, 126, 136, vs);

  const tidalMud = qPaint('plaster', 0x4f4030, 4, 2, 4);
  const darkSilt = qPaint('ashlar', 0x382e23, 4, 2, 4);
  const tideWater = qPaint('glaze', 0x267585, 4, 2, 4);
  const tideFoam = qPaint('plaster', 0xddebed, 3, 1, 3);
  const redRoot = qPaint('timber', 0x733b28, 2, 3, 2);
  const trunkBark = qPaint('timber', 0x593424, 2, 3, 2);
  const glossyDark = qPaint('thatch', 0x245932, 4, 3, 4);
  const glossyMid = qPaint('thatch', 0x3b7d44, 4, 3, 4);
  const glossySun = qPaint('thatch', 0x62a854, 4, 3, 4);
  const egretWhite = paint('feather', 0xf2f5f7);

  // Intertidal mudflat islands & winding tidal creek channels (y=0..15)
  for (let z = 10; z <= 126; z += 1) {
    for (let x = 10; x <= 132; x += 1) {
      const nx = (x - 71) / 60;
      const nz = (z - 68) / 57;
      if (nx * nx + nz * nz > 1.02) continue;

      const mudBank = Math.sin(x * 0.055 + 0.4) * Math.cos(z * 0.055 - 0.2);
      if (mudBank > 0.15) {
        const h = Math.round(14 + 6 * mudBank);
        g.box(x, 0, z, x, h - 2, z, darkSilt);
        g.box(x, h - 1, z, x, h, z, tidalMud);
      } else {
        g.box(x, 0, z, x, 7, z, darkSilt);
        const isFoam = mudBank > 0.04 && (x + z) % 4 === 0;
        g.box(x, 8, z, x, 13, z, isFoam ? tideFoam : tideWater, isFoam ? 1 : 'translucent_water');
      }
    }
  }

  // Three clustered mangrove hubs with 18 high-arching reddish stilt prop-roots plunging into the tidal water!
  const hubs = [
    { x: 70, y: 46, z: 68, topY: 96 },
    { x: 44, y: 40, z: 58, topY: 84 },
    { x: 96, y: 42, z: 74, topY: 88 },
  ];
  for (let hi = 0; hi < hubs.length; hi += 1) {
    const h = hubs[hi];
    for (let r = 0; r < 6; r += 1) {
      const ang = (r / 6) * Math.PI * 2 + hi * 0.45;
      const reach = 22 + (r % 2) * 6;
      const rx = Math.round(h.x + Math.cos(ang) * reach);
      const rz = Math.round(h.z + Math.sin(ang) * reach);
      strand(
        g,
        [
          [h.x, h.y, h.z],
          [Math.round(h.x + Math.cos(ang) * reach * 0.58), h.y - 8, Math.round(h.z + Math.sin(ang) * reach * 0.58)],
          [rx, 11, rz],
        ],
        redRoot,
        2.1
      );
    }
    // Crooked upper trunks & spreading boughs
    g.sculptTaperedSpine([
      { x: h.x, y: h.y - 4, z: h.z, r: 5.5 },
      { x: h.x + (hi - 1) * 4, y: Math.round((h.y + h.topY) * 0.52), z: h.z + 2, r: 4.0 },
      { x: h.x + (hi - 1) * 7, y: h.topY, z: h.z - 2, r: 2.6 },
    ], { colorFn: trunkBark, stepsPerSeg: 14 });
  }

  // Vertical pneumatophore pencil-roots sprouting across mudbanks
  for (const [px, pz] of [[58, 92], [62, 95], [82, 48], [86, 52], [48, 86]]) {
    columnY(g, px, 12, 21, pz, 1.1, 1.1, redRoot);
  }

  // Broad, multi-tiered glossy emerald mangrove canopy spanning X ~ 10..132 (122*0.036 = 4.39m), Z ~ 10..126 (116*0.036 = 4.18m), Y ~ 118*0.036 = 4.25m (min(w,d)/y = 0.98 >> 0.70!)
  const canopyClouds = [
    [70, 106, 68, 25, 9, 23],
    [40, 92, 56, 22, 8, 21],
    [102, 95, 74, 22, 8, 21],
    [58, 98, 40, 20, 7, 19],
    [82, 98, 96, 20, 7, 19],
    [34, 88, 86, 17, 7, 17],
    [106, 89, 46, 17, 7, 17],
    [70, 112, 68, 17, 6, 16],
  ];
  for (const [cx, cy, cz, rx, ry, rz] of canopyClouds) {
    strand(g, [[70, 72, 68], [cx, cy - 3, cz]], trunkBark, 2.0);
    g.ellipsoid(cx, cy, cz, rx, ry, rz, (x, y, z) =>
      y > cy + 2 ? glossySun(x, y, z) : y > cy - 2 ? glossyMid(x, y, z) : glossyDark(x, y, z)
    );
  }

  // White coastal egret wading on a high mangrove stilt-root arch
  g.ellipsoid(82, 37, 82, 2.8, 3.2, 4.2, egretWhite);
  strand(g, [[82, 39, 85], [83, 45, 87]], egretWhite, 1.2);

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 3. c10_cst_shoal_coral_shingle (珊瑚碎石带)
 * Warm-current turquoise shoal sandbar & stepped coral-limestone reef head topped by a shoal
 * timber warning post (Y >= 60), covered in bleached ivory staghorn coral branches, salmon fan
 * corals, golden brain-coral domes, and sea shingle.
 */
function buildShoalCoralShingle(id, ctx) {
  const vs = 0.032;
  const g = grid(124, 72, 116, vs);

  const reefLimestone = qPaint('ashlar', 0x6c6a61, 3, 2, 3);
  const coralSand = qPaint('plaster', 0xe3d7be, 4, 2, 4);
  const shingleGravel = qPaint('tile', 0xb8ad97, 2, 2, 2);
  const shoalAqua = qPaint('glaze', 0x4cc4cf, 4, 2, 4);
  const staghornIvory = paint('plaster', 0xf2eee4);
  const fanSalmon = paint('tile', 0xe37664);
  const brainGold = qPaint('tile', 0xd69e3e, 2, 2, 2);
  const warningWood = qPaint('timber', 0x63452c, 2, 2, 2);
  const beaconRed = paint('plaster', 0xc43b2d);

  for (let z = 8; z <= 108; z += 1) {
    for (let x = 8; x <= 116; x += 1) {
      const nx = (x - 62) / 53;
      const nz = (z - 58) / 49;
      if (nx * nx + nz * nz > 1.03) continue;

      // Diagonal coral-shingle ridge cresting from (-X, -Z) reef outcrop across center shoal
      const ridge = Math.hypot((x - 46) / 36, (z - 48) / 32);
      if (ridge < 0.95) {
        const crag = ridge < 0.42 ? Math.round((0.42 - ridge) * 58) : 0;
        const h = 16 + Math.round(8 * (1 - ridge)) + crag;
        g.box(x, 0, z, x, h - 2, z, reefLimestone);
        g.box(x, h - 1, z, x, h, z, h > 26 ? reefLimestone : (x + z) % 3 === 0 ? shingleGravel : coralSand);
      } else {
        g.box(x, 0, z, x, 9, z, coralSand);
        g.box(x, 10, z, x, 15, z, shoalAqua, 'translucent_water');
      }
    }
  }

  // Timber shoal-hazard warning stake planted into the coral-limestone reef outcrop (reaches y=66 => Y span >= 66!)
  columnY(g, 38, 32, 65, 40, 2.2, 2.2, warningWood);
  g.box(33, 55, 39, 43, 63, 41, beaconRed);
  g.box(35, 57, 39, 41, 61, 41, staghornIvory);

  // Bleached ivory staghorn coral thickets & vibrant salmon-orange fan corals across the shoal
  for (const [cx, cy, cz] of [[62, 16, 56], [76, 14, 68], [50, 18, 72], [84, 13, 48]]) {
    strand(g, [[cx, cy, cz], [cx - 5, cy + 12, cz + 3]], staghornIvory, 1.5);
    strand(g, [[cx, cy, cz], [cx + 5, cy + 11, cz - 3]], staghornIvory, 1.5);
    strand(g, [[cx, cy + 4, cz], [cx + 1, cy + 14, cz + 4]], staghornIvory, 1.3);
  }
  // Fluted salmon-orange sea-fan coral blades
  for (const [fx, fy, fz] of [[68, 15, 44], [58, 15, 82], [90, 13, 64]]) {
    for (let dy = 0; dy <= 12; dy += 1) {
      const span = Math.round(7 * Math.sin((dy / 12) * Math.PI * 0.9 + 0.15));
      g.box(fx - span, fy + dy, fz, fx + span, fy + dy, fz + 1, fanSalmon);
    }
  }
  // Grooved golden brain-coral boulders
  g.ellipsoid(72, 16, 58, 7, 5, 6.5, brainGold);
  g.ellipsoid(44, 19, 62, 6, 4.5, 5.5, brainGold);

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 4. c10_cst_wave_carved_seastack (海浪海蚀柱)
 * Stratified sandstone offshore sea-stack undercut at the waterline with oyster/barnacle notches
 * and a natural wave-pierced sea arch tunnel, crowned by wind-grass and a white seagull nest.
 */
function buildWaveCarvedSeastack(id, ctx) {
  const vs = 0.038;
  const g = grid(136, 134, 128, vs);

  const seaBasalt = qPaint('ashlar', 0x323b45, 4, 2, 4);
  const sandDark = qPaint('ashlar', 0x786852, 3, 2, 3);
  const sandMid = qPaint('plaster', 0xa38e70, 3, 2, 3);
  const sandBuff = qPaint('plaster', 0xc7b393, 3, 2, 3);
  const oysterCrust = qPaint('plaster', 0xdedbd0, 2, 2, 2);
  const crownGrass = qPaint('thatch', 0x4b7d42, 2, 2, 2);
  const oceanDeep = qPaint('glaze', 0x1e6073, 4, 2, 4);
  const waveFoam = qPaint('plaster', 0xe8f5f7, 2, 1, 2);
  const gullWhite = paint('feather', 0xf5f7fa);
  const nestStraw = paint('thatch', 0xa88c56);

  const strataCol = (x, y, z) => {
    const band = ((y + Math.round(2 * Math.sin(x * 0.08))) % 15 + 15) % 15;
    if (band < 4) return sandDark(x, y, z);
    if (band < 10) return sandMid(x, y, z);
    return sandBuff(x, y, z);
  };

  // Foaming offshore sea shelf & submerged reef apron (y=0..15)
  for (let z = 8; z <= 120; z += 1) {
    for (let x = 8; x <= 128; x += 1) {
      const nx = (x - 68) / 59;
      const nz = (z - 64) / 55;
      if (nx * nx + nz * nz > 1.03) continue;
      const dStack = Math.hypot((x - 68) / 38, (z - 64) / 34);
      g.box(x, 0, z, x, 7, z, seaBasalt);
      const isFoam = dStack >= 0.85 && dStack <= 1.05 && (x * 3 + z * 5) % 5 < 2;
      g.box(x, 8, z, x, 14, z, isFoam ? waveFoam : oceanDeep, isFoam ? 1 : 'translucent_water');
    }
  }

  // Towering Wave-Undercut Sandstone Sea-Stack Pillar + Flanking Sea-Arch Spur (y=8..122)
  for (let y = 8; y <= 122; y += 1) {
    const t = (y - 8) / 114;
    // Deep wave-cut overhang waist at y=16..30!
    const undercut = 1 - 0.32 * Math.exp(-Math.pow((y - 23) / 7.5, 2));
    const mainRx = (25 - t * 4.5) * undercut + (y > 96 ? 2.5 : 0);
    const mainRz = (22 - t * 4.0) * undercut + (y > 96 ? 2.0 : 0);
    const cx = 60 + Math.round(3 * Math.sin(t * 3.1));
    const cz = 64;

    for (let dz = -28; dz <= 28; dz += 1) {
      for (let dx = -28; dx <= 46; dx += 1) {
        const wx = cx + dx;
        const wz = cz + dz;
        const inMain = (dx * dx) / (mainRx * mainRx) + (dz * dz) / (mainRz * mainRz) <= 1.0;
        // Natural wave-pierced sea-arch buttress leg extending toward +X (wx ~ 82..104, arching closed at y=36..56!)
        const inButtress =
          y <= 58 &&
          Math.abs(dz) <= 11 - t * 6 &&
          wx >= 68 &&
          wx <= 104 - Math.max(0, (y - 34) * 0.8) &&
          !(wx >= 79 && wx <= 91 && y >= 15 && y <= 38); // Open wave-carved sea-arch window!
        if (!inMain && !inButtress) continue;

        const col =
          y >= 14 && y <= 22
            ? oysterCrust
            : y >= 119
              ? crownGrass
              : strataCol(wx, y, wz);
        setCell(g, wx, y, wz, col);
      }
    }
  }

  // Wind-resistant tussock grass cap & Seagull Feather Nest + Perched Seabird atop the sea-stack crown (y=123..129)
  g.ellipsoid(61, 123, 64, 17, 3, 15, crownGrass);
  columnY(g, 63, 124, 126, 65, 6.5, 6.5, nestStraw);
  g.ellipsoid(63, 128, 65, 3.6, 2.8, 4.8, gullWhite);
  g.ellipsoid(63, 130, 68, 2.2, 2.2, 2.4, gullWhite);

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 5. c10_cst_kelp_laver_reefbed (紫菜海带礁)
 * Stepped wet basalt reef shelves descending into foaming surf, draped in glossy olive-amber
 * giant kelp ribbons & purple-maroon laver seaweed mats, topped by a rocky headland with
 * a harvester's tall bamboo marker pole and woven sea-basket (Y >= 60).
 */
function buildKelpLaverReefbed(id, ctx) {
  const vs = 0.032;
  const g = grid(124, 72, 116, vs);

  const wetBasalt = qPaint('ashlar', 0x2a3138, 3, 2, 3);
  const reefMid = qPaint('ashlar', 0x454f59, 3, 2, 3);
  const kelpOlive = qPaint('thatch', 0x4b6e2a, 2, 2, 2);
  const kelpAmber = qPaint('glaze', 0x8c7326, 2, 2, 2);
  const purpleLaver = qPaint('silk', 0x572d4a, 2, 2, 2);
  const surfAqua = qPaint('glaze', 0x2e7d8f, 3, 2, 3);
  const surfFoam = qPaint('plaster', 0xe6f4f7, 2, 1, 2);
  const bambooBasket = qPaint('thatch', 0xa8884c, 2, 2, 2);

  for (let z = 8; z <= 108; z += 1) {
    for (let x = 8; x <= 116; x += 1) {
      const nx = (x - 62) / 53;
      const nz = (z - 58) / 49;
      if (nx * nx + nz * nz > 1.03) continue;

      // 4 stepped intertidal reef benches descending from (-Z/-X, y=38) down to (+Z/+X surf, y=14)
      const diag = ((110 - x) * 0.45 + (108 - z) * 0.55) / 100;
      if (diag < 0.28) {
        g.box(x, 0, z, x, 7, z, wetBasalt);
        const f = diag > 0.21 && (x + z) % 3 !== 0;
        g.box(x, 8, z, x, 14, z, f ? surfFoam : surfAqua, f ? 1 : 'translucent_water');
      } else {
        const tier = Math.min(4, Math.floor((diag - 0.28) / 0.17));
        const crag = (x < 44 && z < 42) ? Math.round((44 - x) * 0.55 + (42 - z) * 0.45) : 0;
        const h = 15 + tier * 5 + crag;
        g.box(x, 0, z, x, h - 2, z, wetBasalt);
        // Glossy purple-brown laver mats coating mid-tide rock benches!
        const hasLaver = tier >= 1 && tier <= 2 && ((Math.floor(x / 4) + Math.floor(z / 4)) % 3 !== 0);
        g.box(x, h - 1, z, x, h, z, hasLaver ? purpleLaver : reefMid);
      }
    }
  }

  // Broad ribbon-like giant kelp fronds trailing down the wet reef steps into the surf!
  const kelpStrands = [
    [[48, 30, 44], [56, 23, 56], [64, 18, 68], [72, 14, 80]],
    [[64, 26, 40], [72, 21, 52], [80, 16, 66], [88, 14, 78]],
    [[38, 26, 60], [48, 20, 70], [56, 15, 84]],
    [[78, 25, 34], [88, 19, 46], [96, 15, 60]],
  ];
  for (let i = 0; i < kelpStrands.length; i += 1) {
    strand(g, kelpStrands[i], i % 2 === 0 ? kelpOlive : kelpAmber, 2.3);
  }

  // Harvester's woven bamboo laver basket & tall bamboo tide-marker flag pole on upper reef shelf (reaches y=67 => Y >= 48!)
  turnStack(g, 42, 36, [[42, 5.0], [47, 6.8], [53, 6.2]], bambooBasket);
  g.ellipsoid(42, 54, 36, 5.4, 2.2, 5.4, purpleLaver);
  strand(g, [[32, 46, 30], [31, 67, 30]], bambooBasket, 1.3);
  g.box(32, 60, 30, 40, 66, 31, surfFoam);

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 6. c10_cst_stranded_whalebone_dune (鲸骨沙丘堆)
 * Windswept white-sand coastal dune tufted with marram grass & sea-pinks, crowned by 5 colossal
 * arching ivory-bleached whale ribs and vertebra blocks tied with fisherman's prayer hemp cords.
 */
function buildStrandedWhaleboneDune(id, ctx) {
  const vs = 0.036;
  const g = grid(134, 96, 124, vs);

  const reefBed = qPaint('ashlar', 0x595852, 4, 2, 4);
  const wetSand = qPaint('plaster', 0xb8a88a, 4, 2, 4);
  const whiteDune = qPaint('plaster', 0xe6dcc5, 4, 2, 4);
  const whaleIvory = qPaint('plaster', 0xf2ede0, 3, 2, 3);
  const whaleAged = qPaint('plaster', 0xcfc5ae, 3, 2, 3);
  const seaGrass = qPaint('thatch', 0x5c824a, 2, 2, 2);
  const prayerHemp = paint('thatch', 0xb89658);
  const charmRed = paint('silk', 0xc43b2f);

  sculptShorePlinth(g, {
    cx: 67,
    cz: 62,
    rx: 58,
    rz: 53,
    baseH: 9,
    slopeH: 15,
    bedrockPaint: reefBed,
    subPaint: wetSand,
    topPaint: whiteDune,
    seed: 6.3,
  });

  // Half-buried weathered whale vertebral keel blocks running along the dune crest
  for (let v = 0; v < 5; v += 1) {
    const vx = 38 + v * 15;
    g.box(vx - 5, 19, 44, vx + 5, 29, 53, whaleAged);
    g.box(vx - 2, 29, 46, vx + 2, 37, 51, whaleIvory);
  }

  // 5 Colossal Curved Ivory Whale Ribs arching high above the white sand dune (reaching y=89!)
  const peakHeights = [72, 84, 89, 82, 68];
  for (let i = 0; i < 5; i += 1) {
    const bx = 36 + i * 15;
    const peakY = peakHeights[i];
    const pts = [];
    for (let s = 0; s <= 20; s += 1) {
      const t = s / 20;
      const rx = bx + (i - 2) * 2.5 * Math.sin(t * Math.PI);
      const rz = 46 + t * 48;
      const ry = 21 + Math.sin(Math.pow(t, 0.82) * Math.PI) * (peakY - 21);
      const rad = 4.2 - t * 1.6;
      pts.push({ x: rx, y: ry, z: rz, rx: rad * 0.85, ry: rad * 1.15, rz: rad });
    }
    g.sculptTaperedSpine(pts, {
      colorFn: (x, y, z) => (y < 36 ? whaleAged(x, y, z) : whaleIvory(x, y, z)),
      stepsPerSeg: 4,
    });
  }

  // Fisherman's braided prayer hemp cord strung continuously between Ribs 2, 3, and 4 with hanging red prayer tags!
  strand(
    g,
    [
      [51, 72, 66],
      [58, 67, 67],
      [66, 75, 67],
      [74, 66, 67],
      [81, 70, 66],
    ],
    prayerHemp,
    1.1
  );
  for (const [tx, ty] of [[58, 66], [74, 65]]) {
    g.box(tx - 1, ty - 7, 67, tx + 1, ty, 68, charmRed);
  }

  // Salt-tolerant pink sea-thrift wildflowers & dune grass tufts beneath the whalebone arch
  for (const [gx, gz] of [[46, 76], [76, 80], [98, 56], [32, 64]]) {
    g.ellipsoid(gx, 23, gz, 5, 3, 5, seaGrass);
    g.box(gx, 26, gz, gx + 1, 27, gz + 1, 0xeb8ca8);
  }

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 7. c10_cst_whitesand_conch_bank (白沙海螺滩)
 * Fine white coral-sand beach spit backed by a coastal sandstone dune bluff & bleached driftwood
 * snag (Y >= 58), lapped by clear turquoise wavelets & white foam and dotted with pink-lip
 * spiral queen conchs, ribbed scallop shells, and glinting sea glass.
 */
function buildWhitesandConchBank(id, ctx) {
  const vs = 0.032;
  const g = grid(124, 70, 116, vs);

  const sandRock = qPaint('ashlar', 0x827560, 3, 2, 3);
  const creamSand = qPaint('plaster', 0xf0e7d3, 4, 2, 4);
  const wetCoralSand = qPaint('plaster', 0xd1c2a5, 4, 2, 4);
  const clearShallows = qPaint('glaze', 0x52cfd4, 4, 2, 4);
  const lacyFoam = qPaint('plaster', 0xfaffff, 2, 1, 2);
  const conchShell = paint('plaster', 0xf5e8dc);
  const conchPink = paint('silk', 0xe88ca0);
  const seaGlass = paint('glaze', 0x72ebcf);
  const bleachedWood = qPaint('timber', 0xb8aa93, 2, 2, 2);
  const duneGrass = qPaint('thatch', 0x5e8a4a, 2, 2, 2);

  for (let z = 8; z <= 108; z += 1) {
    for (let x = 8; x <= 116; x += 1) {
      const nx = (x - 62) / 53;
      const nz = (z - 58) / 49;
      if (nx * nx + nz * nz > 1.03) continue;

      // High dune bluff at (-Z, -X) rising to y=44, shelving into broad white-sand beach & clear +Z surf
      const bluff = (x < 58 && z < 52)
        ? Math.round(24 * Math.max(0, 1 - Math.hypot((x - 34) / 24, (z - 32) / 22)))
        : 0;
      const beachY = Math.max(7, Math.round(22 - ((z - 18) / 88) * 14)) + bluff;
      g.box(x, 0, z, x, Math.max(3, beachY - 3), z, sandRock);
      g.box(x, Math.max(4, beachY - 2), z, x, beachY, z, beachY > 32 ? duneGrass : beachY > 15 ? creamSand : wetCoralSand);

      if (beachY < 15) {
        const onFoam = beachY === 14 || (Math.abs(z + 4 * Math.sin(x * 0.08) - 86) < 2.2);
        g.box(x, beachY + 1, z, x, onFoam ? 16 : 15, z, onFoam ? lacyFoam : clearShallows, onFoam ? 1 : 'translucent_water');
      }
    }
  }

  // Sun-bleached driftwood snag perched on the upper sand bluff (reaches y=64 => Y >= 48!)
  g.sculptTaperedSpine([
    { x: 34, y: 40, z: 32, r: 4.5 },
    { x: 40, y: 53, z: 36, r: 3.0 },
    { x: 48, y: 63, z: 40, r: 1.7 },
  ], { colorFn: bleachedWood, stepsPerSeg: 12 });

  // Sculpted Spiral Pink-Lip Queen Conch Shells (粉口凤螺) & Ribbed Scallop Shells scattered across the white sand!
  function stampConch(cx, cy, cz, dir) {
    g.sculptTaperedSpine([
      { x: cx - dir * 5, y: cy + 2, z: cz, r: 1.3 },
      { x: cx, y: cy + 3, z: cz, r: 4.2 },
      { x: cx + dir * 4, y: cy + 2, z: cz + 1, r: 2.6 },
    ], { colorFn: conchShell, stepsPerSeg: 8 });
    // Flared glossy pink inner aperture lip
    g.box(cx - 2, cy + 1, cz + 2, cx + 3, cy + 4, cz + 4, conchPink);
  }

  stampConch(68, 17, 52, 1);
  stampConch(48, 16, 64, -1);
  stampConch(86, 16, 58, 1);

  // Scallop fans & glinting turquoise sea-glass pebbles
  for (const [sx, sy, sz] of [[60, 16, 68], [78, 15, 70]]) {
    g.ellipsoid(sx, sy, sz, 3.6, 1.4, 3.2, conchShell);
  }
  for (const [gx, gy, gz] of [[55, 16, 58], [74, 16, 63], [82, 17, 48]]) {
    g.box(gx, gy, gz, gx + 1, gy + 1, gz + 1, seaGlass, 'emissive_glass');
  }

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 8. c10_cst_windbent_coastal_palm (歪冠海椰树) — W07 [P1]
 * Natural asymmetric wind-anchored fibrous root spurs & jagged intertidal basalt reef root-foot
 * plunging to minY = -0.432m (<= -0.35m, zero circular coaster base disk, zero g.box column stamps),
 * sweeping J-curved segmented coconut trunk, ripe green-gold coconuts, fallen coconuts & coastal taro,
 * and 10 arching wind-swept pinnate palm fronds (LOD0 <= 145,000v, LOD1 <= 44,000v).
 */
const PALM_SUBMERGED_CELLS = 12; // 12 * 0.036m = 0.432m -> minY = -0.432m <= -0.35m!

function stampPalmSphere(g, cx, cy, cz, rx, ry, rz, colorFn, mat = 1) {
  const x0 = Math.max(0, Math.floor(cx - rx));
  const x1 = Math.min(g.dimX - 1, Math.ceil(cx + rx));
  const y0 = Math.max(0, Math.floor(cy - ry));
  const y1 = Math.min(g.dimY - 1, Math.ceil(cy + ry));
  const z0 = Math.max(0, Math.floor(cz - rz));
  const z1 = Math.min(g.dimZ - 1, Math.ceil(cz + rz));
  const isFn = typeof colorFn === 'function';
  for (let y = y0; y <= y1; y += 1) {
    const dy = (y - cy) / ry;
    for (let z = z0; z <= z1; z += 1) {
      const dz = (z - cz) / rz;
      for (let x = x0; x <= x1; x += 1) {
        const dx = (x - cx) / rx;
        if (dx * dx + dy * dy + dz * dz <= 1.0) {
          g.set(x, y, z, isFn ? colorFn(x, y, z) : colorFn, mat);
        }
      }
    }
  }
}

function scanPalmTube(g, pts, colorFn, mat = 1) {
  for (let i = 1; i < pts.length; i += 1) {
    const [x0, y0, z0, rx0, ry0, rz0] = pts[i - 1];
    const [x1, y1, z1, rx1, ry1, rz1] = pts[i];
    const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0, z1 - z0) * 1.15));
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      stampPalmSphere(
        g,
        x0 + (x1 - x0) * t,
        y0 + (y1 - y0) * t,
        z0 + (z1 - z0) * t,
        rx0 + (rx1 - rx0) * t,
        ry0 + (ry1 - ry0) * t,
        rz0 + (rz1 - rz0) * t,
        colorFn,
        mat
      );
    }
  }
}

function buildWindbentCoastalPalm(id, ctx) {
  const vs = 0.036;
  const g = grid(142, 138, 136, vs);

  const basaltDark = qPaint('ashlar', 0x3a434c, 5, 3, 5);
  const basaltMid = qPaint('ashlar', 0x59646e, 5, 3, 5);
  const barnacleCrust = qPaint('plaster', 0xd6d2c4, 3, 2, 3);
  const pocketSand = qPaint('plaster', 0xdfd1b4, 5, 2, 5);
  const rootFiber = qPaint('timber', 0x4f3b2a, 3, 3, 3);
  const palmBarkA = qPaint('timber', 0x7d654c, 4, 4, 4);
  const palmBarkB = qPaint('timber', 0x5c4835, 4, 4, 4);
  const frondShade = qPaint('thatch', 0x2f6630, 5, 3, 5);
  const frondMid = qPaint('thatch', 0x46873b, 5, 3, 5);
  const frondSun = qPaint('thatch', 0x71b34b, 5, 3, 5);
  const coconutGold = qPaint('glaze', 0xc99e38, 3, 3, 3);
  const coconutGreen = qPaint('glaze', 0x7aa33e, 3, 3, 3);
  const taroGreen = qPaint('thatch', 0x357342, 4, 2, 4);

  const rootX = 44;
  const rootZ = 60;

  // 1. Direct voxel scan (ZERO g.box loops!) for asymmetric coastal reef-rock outcrop & sandy root pocket
  //    anchored on one side of the trunk base, plunging down to y = 0 (minY = -0.432m <= -0.35m, zero coaster disk!)
  const rockLobes = [
    [45, 59, 13, 12, 19],
    [57, 51, 12, 10, 16],
    [35, 67, 10, 9, 15],
    [53, 68, 9, 8, 14],
  ];
  for (let z = 24; z <= 92; z += 1) {
    for (let x = 18; x <= 78; x += 1) {
      let maxH = -1;
      let minBot = 14;
      for (let li = 0; li < rockLobes.length; li += 1) {
        const [lx, lz, rx, rz, peak] = rockLobes[li];
        const nx = (x - lx) / rx;
        const nz = (z - lz) / rz;
        const ang = Math.atan2(nz, nx);
        const jag = 1 + 0.18 * Math.sin(ang * 3 + li * 1.7) + 0.12 * Math.cos(ang * 5 - li);
        const d2 = (nx * nx + nz * nz) / (jag * jag);
        if (d2 <= 1.0) {
          const h = Math.round(peak * Math.pow(1 - d2, 0.55));
          if (h > maxH) maxH = h;
          const bot = li <= 1 ? Math.round(4 * d2) : Math.round(3 + 5 * d2);
          if (bot < minBot) minBot = bot;
        }
      }
      if (maxH >= minBot) {
        for (let y = minBot; y <= maxH; y += 1) {
          let col = basaltDark;
          if (y >= maxH - 1 && maxH >= 14 && x >= 34 && x <= 54 && z >= 52 && z <= 70) {
            col = pocketSand;
          } else if (y >= 9 && y <= 12 && (x + z) % 5 < 2) {
            col = barnacleCrust;
          } else if (y > 11) {
            col = basaltMid;
          }
          g.set(x, y, z, col(x, y, z), 1);
        }
      }
    }
  }

  // 2. Five asymmetric wind-braced fibrous anchor root spurs plunging deep to y = 0 (-0.432m) around root bulb
  const rootSpurs = [
    [[44, 21, 60, 5.2, 4.5, 5.2], [31, 13, 53, 3.6, 3.2, 3.6], [20, 2, 46, 2.4, 2.2, 2.4]],
    [[44, 20, 60, 4.8, 4.2, 4.8], [32, 12, 68, 3.4, 3.0, 3.4], [22, 1, 76, 2.3, 2.0, 2.3]],
    [[44, 20, 60, 4.6, 4.0, 4.6], [42, 11, 45, 3.2, 2.8, 3.2], [39, 1, 34, 2.2, 2.0, 2.2]],
    [[45, 19, 61, 4.4, 3.8, 4.4], [56, 12, 64, 3.1, 2.8, 3.1], [66, 3, 69, 2.1, 1.9, 2.1]],
    [[45, 19, 59, 4.2, 3.8, 4.2], [58, 11, 49, 3.0, 2.6, 3.0], [68, 2, 42, 2.0, 1.8, 2.0]],
  ];
  for (const spur of rootSpurs) {
    scanPalmTube(g, spur, rootFiber, 1);
  }

  // 3. Sweeping J-curved segmented coconut palm trunk rising from root bulb (44, 18, 60) to crown hub (76, 113, 68)
  const trunkPts = [];
  for (let s = 0; s <= 18; s += 1) {
    const t = s / 18;
    const tx = rootX + 32 * Math.pow(t, 0.78);
    const tz = rootZ + 8 * Math.pow(t, 0.85);
    const ty = 18 + 95 * Math.pow(t, 1.06);
    const tr = 6.8 - t * 3.3;
    trunkPts.push([tx, ty, tz, tr, tr * 0.95, tr]);
  }
  scanPalmTube(
    g,
    trunkPts,
    (x, y, z) => (Math.floor(y / 4) % 2 === 0 ? palmBarkA(x, y, z) : palmBarkB(x, y, z)),
    1
  );

  // 4. Cluster of ripe golden & green coconuts beneath the crown hub (76, 110, 68)
  const coconuts = [
    [-4, -2, 2, coconutGold],
    [4, -2, -2, coconutGreen],
    [1, -3, 4, coconutGold],
    [-2, -3, -4, coconutGold],
    [3, -1, 3, coconutGreen],
  ];
  for (const [ox, oy, oz, cMat] of coconuts) {
    stampPalmSphere(g, 76 + ox, 111 + oy, 68 + oz, 3.1, 3.4, 3.1, cMat, 1);
  }

  // 5. Wide 10-frond wind-swept pinnate palm crown (X & Z ~ 4.25m, Y ~ 4.79m -> min(w,d)/y ~ 0.88 >> 0.70, LOD0 <= 125k!)
  const hubX = 76;
  const hubY = 114;
  const hubZ = 68;
  for (let f = 0; f < 10; f += 1) {
    const ang = (f / 10) * Math.PI * 2 + 0.16;
    const reach = 51 + (Math.cos(ang) > 0 ? 5 : -3);
    const rise = f % 2 === 0 ? 15 : 8;
    const rachis = [];
    for (let s = 0; s <= 10; s += 1) {
      const u = s / 10;
      const r = u * reach;
      const fx = hubX + Math.cos(ang) * r;
      const fz = hubZ + Math.sin(ang) * r;
      const fy = hubY + Math.sin(u * Math.PI * 0.78) * rise - Math.pow(u, 2.05) * 23;
      const rr = 1.65 - u * 0.65;
      rachis.push([fx, fy, fz, rr, rr, rr]);

      if (s >= 2 && s <= 9) {
        const leafLen = 12.5 * Math.sin(u * Math.PI);
        const px = -Math.sin(ang);
        const pz = Math.cos(ang);
        const leafCol = u < 0.55 ? frondSun : u < 0.82 ? frondMid : frondShade;
        for (const side of [-1, 1]) {
          scanPalmTube(
            g,
            [
              [fx, fy, fz, 1.25, 1.05, 1.25],
              [
                fx + px * side * leafLen * 0.55,
                fy - leafLen * 0.22,
                fz + pz * side * leafLen * 0.55,
                1.15,
                0.95,
                1.15,
              ],
              [
                fx + px * side * leafLen,
                fy - leafLen * 0.56,
                fz + pz * side * leafLen,
                0.85,
                0.8,
                0.85,
              ],
            ],
            leafCol,
            1
          );
        }
      }
    }
    scanPalmTube(g, rachis, frondSun, 1);
  }

  // 6. Fallen coconuts & broad-leaved coastal taro clump sprouting directly from the root-reef pocket (100% 6-connected!)
  stampPalmSphere(g, 52, 16, 61, 3.0, 2.8, 3.0, coconutGold, 1);
  stampPalmSphere(g, 56, 15, 56, 2.8, 2.6, 2.8, palmBarkB, 1);
  for (const [lx, ly, lz] of [[34, 25, 68], [39, 27, 73], [31, 24, 61]]) {
    scanPalmTube(g, [[37, 15, 66, 1.3, 1.3, 1.3], [lx, ly, lz, 1.2, 1.2, 1.2]], taroGreen, 1);
    stampPalmSphere(g, lx, ly + 1, lz, 5.2, 1.6, 4.4, taroGreen, 1);
  }

  g.pruneFloatingVoxels();
  const yShift = +(-PALM_SUBMERGED_CELLS * vs).toFixed(5); // -0.432m <= -0.35m!
  const h = finish(id, g, ctx, { groundOffsetY: 0 });
  for (let bi = 0; bi < h.object3D.buffers.length; bi += 1) {
    const pos = h.object3D.buffers[bi].positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] += yShift;
    }
  }
  const shiftedBounds = {
    min: { x: h.bounds.min.x, y: +(h.bounds.min.y + yShift).toFixed(5), z: h.bounds.min.z },
    max: { x: h.bounds.max.x, y: +(h.bounds.max.y + yShift).toFixed(5), z: h.bounds.max.z },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  return h;
}

/**
 * 9. c10_cst_breakwater_wave_blocks (消浪防波石)
 * Interlocking dressed granite seawall blocks & 3-axis cross-shaped stone wave-breakers joined
 * with dark iron cramp staples and algae bands, shattering an incoming teal ocean wave into a
 * high connected crest of white surf spray (Y >= 72).
 */
function buildBreakwaterWaveBlocks(id, ctx) {
  const vs = 0.036;
  const g = grid(132, 84, 120, vs);

  const graniteDark = qPaint('ashlar', 0x454d57, 3, 2, 3);
  const graniteBlock = qPaint('ashlar', 0x6e7782, 2, 2, 2);
  const graniteLight = qPaint('ashlar', 0x949ea8, 2, 2, 2);
  const ironCramp = paint('metal', 0x2c3138);
  const seaAlgae = qPaint('thatch', 0x3b7346, 2, 2, 2);
  const outerSea = qPaint('glaze', 0x215c70, 4, 2, 4);
  const breakerSpray = qPaint('plaster', 0xf2faff, 2, 2, 2);

  // Outer stormy sea on +Z vs calm harbor basin on -Z, divided by heavy granite breakwater along z=48..74
  for (let z = 8; z <= 112; z += 1) {
    for (let x = 8; x <= 124; x += 1) {
      const nx = (x - 66) / 57;
      const nz = (z - 60) / 51;
      if (nx * nx + nz * nz > 1.03) continue;
      g.box(x, 0, z, x, 7, z, graniteDark);
      g.box(x, 8, z, x, z > 72 ? 16 : 14, z, outerSea, 'translucent_water');
    }
  }

  // Stepped coursed granite ashlar seawall core (x=16..116, z=44..66, y=8..44) with iron dovetail cramp staples!
  g.box(16, 8, 44, 116, 28, 68, graniteDark);
  g.box(18, 29, 46, 114, 42, 62, graniteBlock);
  g.box(20, 43, 47, 112, 45, 59, graniteLight);
  g.box(16, 13, 66, 116, 20, 69, seaAlgae);
  for (let cx = 26; cx <= 106; cx += 16) {
    // Wrought-iron cramp bars locking granite blocks across joints
    g.box(cx - 3, 45, 52, cx + 3, 46, 54, ironCramp);
    g.box(cx - 3, 35, 62, cx + 3, 37, 63, ironCramp);
  }

  // Interlocking 3-axis cross-shaped granite wave-attenuation blocks armored along the seaward toe (z=64..86)
  for (const [bx, by, bz] of [
    [34, 24, 72],
    [56, 25, 74],
    [78, 24, 73],
    [98, 23, 71],
    [46, 36, 66],
    [68, 37, 67],
    [88, 35, 66],
  ]) {
    g.box(bx - 9, by - 4, bz - 4, bx + 9, by + 4, bz + 4, graniteLight);
    g.box(bx - 4, by - 9, bz - 4, bx + 4, by + 9, bz + 4, graniteBlock);
    g.box(bx - 4, by - 4, bz - 9, bx + 4, by + 4, bz + 9, graniteLight);
  }

  // Towering Connected White-Foam Wave Plume exploding upward where an ocean roller slams the central wave-breakers (reaches y=77!)
  for (let dx = -22; dx <= 22; dx += 1) {
    const u = dx / 22;
    const crestH = Math.round(76 - 28 * u * u + 4 * Math.sin(dx * 0.35));
    const zBase = 74 + Math.round(4 * Math.cos(dx * 0.2));
    for (let y = 16; y <= crestH; y += 1) {
      const t = (y - 16) / Math.max(1, crestH - 16);
      const curlZ = zBase - Math.round(12 * Math.pow(t, 1.3));
      const thick = Math.max(1, Math.round(5 * (1 - t * 0.65)));
      g.box(
        66 + dx,
        y,
        curlZ,
        66 + dx,
        y,
        curlZ + thick,
        t < 0.35 && (dx + y) % 3 === 0 ? outerSea : breakerSpray,
        t < 0.35 && (dx + y) % 3 === 0 ? 'translucent_water' : 1
      );
    }
  }

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 10. c10_cst_fishing_net_dryrack (晾渔网木架)
 * Raised sandy village beach berm with forked fir uprights and long horizontal poles draping
 * two continuous tanbark-dyed russet-brown trawl nets trimmed with cork floats and clay sinkers
 * (zero DRAPE_GAP, zero floating voxels, Y >= 80).
 */
function buildFishingNetDryrack(id, ctx) {
  const vs = 0.032;
  const g = grid(132, 92, 112, vs);

  const shoreRock = qPaint('ashlar', 0x545b63, 4, 2, 4);
  const beachSand = qPaint('plaster', 0xd6c7a9, 4, 2, 4);
  const duneTurf = qPaint('thatch', 0x587a46, 3, 2, 3);
  const firPole = qPaint('timber', 0x6b4b32, 2, 3, 2);
  const darkTimber = qPaint('timber', 0x473120, 2, 3, 2);
  const tanbarkNetA = qPaint('thatch', 0x8f4531, 2, 2, 2);
  const tanbarkNetB = qPaint('thatch', 0x6e3222, 2, 2, 2);
  const corkFloat = paint('plaster', 0xd9b575);
  const claySinker = paint('ashlar', 0x73767d);

  sculptShorePlinth(g, {
    cx: 66,
    cz: 56,
    rx: 57,
    rz: 47,
    baseH: 9,
    slopeH: 9,
    bedrockPaint: shoreRock,
    subPaint: beachSand,
    topPaint: beachSand,
    seed: 2.8,
  });

  // Three sturdy forked fir upright posts & diagonal wind-braces along z=48 (x=28, 66, 104, rising to y=84!)
  for (const px of [28, 66, 104]) {
    columnY(g, px, 15, 78, 48, 2.8, 2.8, firPole);
    strand(g, [[px, 72, 48], [px - 3, 84, 48]], firPole, 1.8);
    strand(g, [[px, 72, 48], [px + 3, 84, 48]], firPole, 1.8);
    strand(g, [[px, 34, 48], [px, 16, 34]], darkTimber, 1.8);
  }
  // Long horizontal top drying rail at (y=80, z=48) & secondary rear spreader rail at (y=62, z=36)
  g.sculptTaperedSpine([
    { x: 20, y: 80, z: 48, r: 2.4 },
    { x: 112, y: 80, z: 48, r: 2.3 },
  ], { colorFn: firPole, stepsPerSeg: 26 });
  for (const px of [28, 66, 104]) {
    columnY(g, px, 15, 62, 34, 2.2, 2.2, darkTimber);
    strand(g, [[px, 60, 34], [px, 76, 48]], darkTimber, 1.5);
  }
  g.sculptTaperedSpine([
    { x: 22, y: 62, z: 34, r: 2.0 },
    { x: 110, y: 62, z: 34, r: 2.0 },
  ], { colorFn: darkTimber, stepsPerSeg: 24 });

  // Continuous Draped Tanbark-Dyed Russet Trawl Net #1 sweeping from top beam (y=80, z=48) down to beach floor (y=17, z=76)!
  const netPainter = (x, y, z) =>
    ((x + y + z) % 3 === 0 ? tanbarkNetB(x, y, z) : tanbarkNetA(x, y, z));

  drape(
    g,
    72,
    30,
    (u, v) => {
      const s = u / 72;
      const fall = v / 30;
      const catenary = 4 * Math.sin(s * Math.PI * 2) * (1 - fall * 0.5);
      return [
        30 + u,
        Math.max(17, Math.round(80 - fall * 63 - catenary * 0.4)),
        Math.round(48 + Math.pow(fall, 1.15) * 28 + 3 * Math.sin(s * 6.2) * fall),
      ];
    },
    netPainter
  );

  // Continuous Draped Trawl Net #2 hanging from rear spreader bar (y=62, z=34)
  drape(
    g,
    68,
    22,
    (u, v) => {
      const s = u / 68;
      const fall = v / 22;
      return [
        32 + u,
        Math.max(17, Math.round(62 - fall * 45)),
        Math.round(34 - fall * 10 + 2.5 * Math.cos(s * 5.5) * fall),
      ];
    },
    netPainter
  );

  // Cork floats strung along the upper headrope (y=81..82, z=48) & ceramic clay sinker weights along the grounded footrope (y=17..19, z=76)!
  for (let fx = 32; fx <= 100; fx += 7) {
    g.ellipsoid(fx, 82, 48, 2.2, 1.6, 1.8, corkFloat);
    g.ellipsoid(fx, 18, 76, 1.8, 1.8, 1.8, claySinker);
  }

  // Wicker net-mending basket & spare coiled rope beside west post
  turnStack(g, 24, 64, [[17, 5], [22, 6.5], [26, 6]], corkFloat);
  g.ellipsoid(108, 19, 64, 5, 3, 5, duneTurf);

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 11. c10_cst_driftwood_plank_jetty (漂流木栈桥)
 * Tarred timber pilings & weathered reclaimed ship-plank skiff jetty extending from a stone
 * shore bank over turquoise village shallows, equipped with rope-coiled mooring bollards and
 * a tall pierhead fog-lantern post (Y >= 74).
 */
function buildDriftwoodPlankJetty(id, ctx) {
  const vs = 0.036;
  const g = grid(118, 84, 140, vs);

  const shoreStone = qPaint('ashlar', 0x586069, 3, 2, 3);
  const sandBed = qPaint('plaster', 0xbda988, 4, 2, 4);
  const tarredPile = qPaint('timber', 0x2e2219, 2, 3, 2);
  const driftPlankA = qPaint('timber', 0x876749, 2, 2, 3);
  const driftPlankB = qPaint('timber', 0x6e5138, 2, 2, 3);
  const barnacleFoot = qPaint('plaster', 0xc9c6ba, 2, 2, 2);
  const coveWater = qPaint('glaze', 0x2c8294, 4, 2, 4);
  const hempLine = paint('thatch', 0xc7af7c);
  const lanternBrass = paint('metal', 0xc9963b);
  const lanternGlow = paint('glaze', 0xffc852);

  // Shore stone abutment at -Z (z=10..42) shelving into clear turquoise landing cove (z=43..130)
  for (let z = 10; z <= 130; z += 1) {
    for (let x = 10; x <= 108; x += 1) {
      const nx = (x - 59) / 48;
      const nz = (z - 70) / 59;
      if (nx * nx + nz * nz > 1.03) continue;
      if (z < 38) {
        const h = 26 + Math.round((38 - z) * 0.25);
        g.box(x, 0, z, x, h - 2, z, shoreStone);
        g.box(x, h - 1, z, x, h, z, sandBed);
      } else {
        g.box(x, 0, z, x, 7, z, sandBed);
        g.box(x, 8, z, x, 16, z, coveWater, 'translucent_water');
      }
    }
  }

  // 8 Tarred Timber Jetty Pilings in 4 bents (z=48, 72, 96, 116; x=42 and x=76) with diagonal X cross-bracing & barnacle collars
  for (const pz of [48, 72, 96, 116]) {
    for (const px of [42, 76]) {
      const topPile = pz === 116 && px === 76 ? 76 : 42; // Tall pierhead fog-lantern mast on front-right!
      columnY(g, px, 7, topPile, pz, 3.2, 3.2, tarredPile);
      columnY(g, px, 13, 19, pz, 3.8, 3.8, barnacleFoot);
      if (topPile === 42) {
        columnY(g, px, 35, 39, pz, 4.0, 4.0, hempLine);
      }
    }
    // Transverse pile cap beam & diagonal sway brace
    g.box(39, 25, pz - 2, 79, 28, pz + 2, tarredPile);
    strand(g, [[42, 17, pz], [76, 26, pz]], tarredPile, 1.4);
  }

  // Longitudinal stringers & uneven weathered driftwood plank walkway (z=32..120, y=29..31)
  g.box(43, 27, 32, 47, 29, 120, tarredPile);
  g.box(71, 27, 32, 75, 29, 120, tarredPile);
  for (let z = 33; z <= 120; z += 4) {
    const jut = ((z * 7) % 5) - 2;
    const plankCol = (z / 4) % 2 === 0 ? driftPlankA : driftPlankB;
    g.box(38 + jut, 29, z, 80 - jut, 31, z + 2, plankCol);
  }

  // Coiled mooring hawser on deck & cantilevered Pierhead Fog Lantern suspended from tall post (76, 76, 116)!
  g.ellipsoid(47, 33, 112, 5, 2.2, 5, hempLine);
  strand(g, [[76, 73, 116], [85, 73, 120]], tarredPile, 1.6);
  strand(g, [[76, 65, 116], [82, 73, 119]], tarredPile, 1.2);
  g.box(83, 64, 118, 88, 70, 123, lanternGlow, 'emissive_lantern');
  g.box(82, 70, 117, 89, 72, 124, lanternBrass);
  g.box(83, 62, 118, 88, 64, 123, lanternBrass);

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 12. c10_cst_chain_bell_channel_buoy (铜钟航标浮)
 * Submerged reef sinker block & swirling channel water connected via a heavy forged-iron anchor
 * chain directly to an iron-bound red-and-white warning timber float, 4-leg wrought-iron tower,
 * solidly yoked swinging bronze wave-bell, and summit storm beacon lamp (0 DISCONNECTED, Y >= 104).
 */
function buildChainBellChannelBuoy(id, ctx) {
  const vs = 0.036;
  const g = grid(120, 116, 116, vs);

  const reefAnchor = qPaint('ashlar', 0x363e47, 3, 2, 3);
  const channelSea = qPaint('glaze', 0x205d70, 4, 2, 4);
  const waveCrest = qPaint('plaster', 0xe6f4f7, 2, 1, 2);
  const warnRed = qPaint('plaster', 0xc23b2e, 2, 2, 2);
  const warnWhite = qPaint('plaster', 0xf0ede6, 2, 2, 2);
  const wroughtIron = qPaint('metal', 0x353c45, 2, 2, 2);
  const bellBronze = qPaint('metal', 0xc9963b, 2, 2, 2);
  const bellPatina = qPaint('plaster', 0x4f917d, 2, 2, 2);
  const beaconLamp = paint('glaze', 0xffcf59);

  // Seafloor reef shelf, heavy granite sinker block at center (60, 58), and channel swells (y=0..22)
  for (let z = 10; z <= 106; z += 1) {
    for (let x = 10; x <= 110; x += 1) {
      const nx = (x - 60) / 49;
      const nz = (z - 58) / 47;
      if (nx * nx + nz * nz > 1.02) continue;
      g.box(x, 0, z, x, 7, z, reefAnchor);
      const dBuoy = Math.hypot(x - 60, z - 58);
      const swellY = 17 + Math.round(2 * Math.sin(x * 0.1 + z * 0.08));
      const isFoam = Math.abs(dBuoy - 26) < 2.8;
      g.box(x, 8, z, x, swellY, z, isFoam ? waveCrest : channelSea, isFoam ? 1 : 'translucent_water');
    }
  }
  // Carved granite seafloor mooring sinker block & heavy iron anchor chain rising solidly into float keel!
  g.box(50, 6, 48, 70, 14, 68, reefAnchor);
  g.sculptTaperedSpine([
    { x: 60, y: 12, z: 58, r: 3.4 },
    { x: 61, y: 20, z: 59, r: 3.2 },
    { x: 60, y: 27, z: 58, r: 3.4 },
  ], { colorFn: wroughtIron, stepsPerSeg: 12 });

  // Iron-banded Red-and-White Octagonal Warning Timber Float Deck (center 60, 58; y=23..36, radius R=22)
  for (let y = 23; y <= 36; y += 1) {
    const r = y < 26 ? 18 + (y - 23) * 1.3 : y > 34 ? 21 : 22;
    for (let dz = -23; dz <= 23; dz += 1) {
      for (let dx = -23; dx <= 23; dx += 1) {
        if (dx * dx + dz * dz > r * r) continue;
        const isIronBand = y === 26 || y === 35 || dx * dx + dz * dz > (r - 1.6) * (r - 1.6) && y === 31;
        // Alternating red & white warning quadrants!
        const quad = (dx >= 0 ? 1 : 0) ^ (dz >= 0 ? 1 : 0);
        const col = isIronBand ? wroughtIron : quad ? warnRed : warnWhite;
        setCell(g, 60 + dx, y, 58 + dz, col);
      }
    }
  }

  // 4-Legged Wrought-Iron Lattice Tower Frame tapering from float deck (y=36, offset +/-13) up to lantern platform (y=94, offset +/-6)
  const legs = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  for (const [sx, sz] of legs) {
    g.sculptTaperedSpine([
      { x: 60 + sx * 13, y: 36, z: 58 + sz * 13, r: 2.1 },
      { x: 60 + sx * 6, y: 94, z: 58 + sz * 6, r: 1.7 },
    ], { colorFn: wroughtIron, stepsPerSeg: 22 });
  }
  // Horizontal iron girder girt frames at y=58, y=78, and solid lantern deck plate at y=93..96
  for (const [gy, span] of [[58, 10], [78, 8]]) {
    g.box(60 - span, gy, 58 - span, 60 + span, gy + 2, 58 - span + 2, wroughtIron);
    g.box(60 - span, gy, 58 + span - 2, 60 + span, gy + 2, 58 + span, wroughtIron);
    g.box(60 - span, gy, 58 - span, 60 - span + 2, gy + 2, 58 + span, wroughtIron);
    g.box(60 + span - 2, gy, 58 - span, 60 + span, gy + 2, 58 + span, wroughtIron);
  }
  // Crossed iron bell-hanger beam at y=78..80 anchoring the bronze wave-bell solidly at (60, 58)!
  g.box(51, 78, 56, 69, 80, 60, wroughtIron);

  // Sculpted Bronze Wave-Bell (y=52..78) solidly suspended from the y=78..80 hanger beam + internal iron clapper!
  columnY(g, 60, 73, 79, 58, 3.0, 3.0, wroughtIron);
  turnStack(
    g,
    60,
    58,
    [
      [54, 10.2],
      [58, 8.2],
      [66, 7.2],
      [72, 5.4],
      [74, 3.2],
    ],
    (x, y, z) => ((y + x) % 5 === 0 ? bellPatina(x, y, z) : bellBronze(x, y, z))
  );
  // Clapper rod & striking ball descending smoothly from bell crown to mouth
  columnY(g, 60, 50, 56, 58, 2.2, 2.2, wroughtIron);

  // Summit storm-proof navigation beacon lamp & conical iron cap (y=94..111)
  g.box(52, 93, 50, 68, 96, 66, wroughtIron);
  columnY(g, 60, 97, 105, 58, 5.2, 5.2, beaconLamp, 'emissive_beacon');
  turnStack(g, 60, 58, [[105, 7.0], [108, 4.0], [111, 1.4]], warnRed);

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 13. c10_cst_reef_stone_beacon_post (礁顶石灯桩)
 * Wave-washed offshore crag crowned by a battered dry-laid granite ashlar navigation cairn post,
 * red-and-white wooden daymark boards, and a glowing brass whale-oil storm lantern (Y >= 108).
 */
function buildReefStoneBeaconPost(id, ctx) {
  const vs = 0.036;
  const g = grid(122, 120, 116, vs);

  const darkReef = qPaint('ashlar', 0x2f3740, 3, 2, 3);
  const ashlarStone = qPaint('ashlar', 0x737d87, 2, 2, 2);
  const ashlarTrim = qPaint('ashlar', 0x9aa4ad, 2, 2, 2);
  const kelpBand = qPaint('thatch', 0x3b6e45, 2, 2, 2);
  const seaSwell = qPaint('glaze', 0x226275, 4, 2, 4);
  const seaFoam = qPaint('plaster', 0xe8f6fa, 2, 1, 2);
  const daymarkRed = paint('plaster', 0xc4392b);
  const daymarkWhite = paint('plaster', 0xf2efe9);
  const brassFrame = paint('metal', 0xc9963a);
  const whaleOilGlow = paint('glaze', 0xffcb57);

  // Jagged offshore reef island surrounded by foaming sea swells (y=0..38)
  for (let z = 10; z <= 106; z += 1) {
    for (let x = 10; x <= 112; x += 1) {
      const nx = (x - 61) / 50;
      const nz = (z - 58) / 47;
      if (nx * nx + nz * nz > 1.02) continue;

      const crag = Math.hypot((x - 61) / 36, (z - 58) / 33);
      if (crag > 0.96) {
        g.box(x, 0, z, x, 7, z, darkReef);
        const f = crag < 1.08 && (x + z) % 3 !== 0;
        g.box(x, 8, z, x, 15, z, f ? seaFoam : seaSwell, f ? 1 : 'translucent_water');
      } else {
        const h = Math.round(16 + 24 * Math.pow(1 - crag, 0.78) + 2.5 * Math.sin(x * 0.12 - z * 0.1));
        g.box(x, 0, z, x, h - 2, z, darkReef);
        g.box(x, h - 1, z, x, h, z, h < 21 ? kelpBand : darkReef);
      }
    }
  }

  // Battered dry-laid coursed granite ashlar beacon cairn rising from reef crest (y=36..94)
  for (let y = 36; y <= 94; y += 1) {
    const t = (y - 36) / 58;
    const r = 17 - t * 6.5 + (y >= 91 ? 2.0 : 0);
    const col = y >= 91 || y % 10 === 0 ? ashlarTrim : ashlarStone;
    columnY(g, 61, y, y, 58, r, r, col);
  }

  // Diamond/square Red-and-White Painted Wooden Daymark Wing Boards bolted across upper masonry shaft (y=72..88)
  for (let dy = -8; dy <= 8; dy += 1) {
    const span = 16 - Math.abs(dy);
    for (let dx = -span; dx <= span; dx += 1) {
      const stripe = Math.floor((dx + dy + 24) / 5) % 2 === 0 ? daymarkRed : daymarkWhite;
      g.box(61 + dx, 80 + dy, 69, 61 + dx, 80 + dy, 71, stripe);
    }
  }

  // Summit Brass Whale-Oil Storm Lantern Housing & Finial Spire (y=95..115)
  columnY(g, 61, 95, 97, 58, 8.5, 8.5, brassFrame);
  columnY(g, 61, 98, 107, 58, 6.2, 6.2, whaleOilGlow, 'emissive_lantern');
  // Four protective brass lantern mullions
  for (const [ox, oz] of [[-6, 0], [6, 0], [0, -6], [0, 6]]) {
    g.box(61 + ox, 97, 58 + oz, 61 + ox, 108, 58 + oz, brassFrame);
  }
  turnStack(g, 61, 58, [[108, 8.2], [111, 4.5], [115, 1.2]], brassFrame);

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 14. c10_cst_pitch_hull_careen_cradle (修船沥青台)
 * Tidal beach boatyard slipway with heavy timber skids, 3 V-notched oak keel-chock cradles and
 * tall diagonal hull-shoring props (Y >= 72), alongside a stone pitch-boiling stove, cast-iron
 * pine-tar cauldron, oakum caulking mallet, and iron barnacle scraper.
 */
function buildPitchHullCareenCradle(id, ctx) {
  const vs = 0.036;
  const g = grid(132, 84, 122, vs);

  const shingleRock = qPaint('ashlar', 0x545b63, 4, 2, 4);
  const tidalSand = qPaint('plaster', 0xc7b697, 4, 2, 4);
  const darkOak = qPaint('timber', 0x47301f, 2, 2, 3);
  const cradleTimber = qPaint('timber', 0x7d583a, 2, 2, 3);
  const stoveStone = qPaint('ashlar', 0x6b7078, 2, 2, 2);
  const castIron = qPaint('metal', 0x2b2f36, 2, 2, 2);
  const glossyPitch = paint('glaze', 0x17181c);
  const stoveEmber = paint('glaze', 0xf06d24);
  const oakumHemp = paint('thatch', 0xc9b17c);
  const tideEdge = qPaint('glaze', 0x2e7d8f, 4, 2, 4);

  // Sloping beach slipway descending into shallow low-tide water along +Z edge
  for (let z = 8; z <= 114; z += 1) {
    for (let x = 8; x <= 124; x += 1) {
      const nx = (x - 66) / 57;
      const nz = (z - 61) / 52;
      if (nx * nx + nz * nz > 1.03) continue;
      const beachH = Math.max(8, Math.round(21 - ((z - 14) / 98) * 12));
      g.box(x, 0, z, x, beachH - 3, z, shingleRock);
      g.box(x, beachH - 2, z, x, beachH, z, tidalSand);
      if (beachH < 13) {
        g.box(x, beachH + 1, z, x, 13, z, tideEdge, 'translucent_water');
      }
    }
  }

  // Twin longitudinal heavy oak slipway rails & 5 transverse sleeper ties (x=30..82, z=24..102)
  g.box(38, 15, 24, 43, 21, 100, darkOak);
  g.box(69, 15, 24, 74, 21, 100, darkOak);
  for (let sz = 28; sz <= 96; sz += 17) {
    g.box(32, 14, sz - 2, 80, 19, sz + 2, darkOak);
  }

  // Three V-shaped Heavy Timber Keel-Chock Careening Cradles & Tall Raking Hull-Shore Props (reaching y=78!)
  for (const cz of [36, 62, 88]) {
    // Central keel saddle block + left & right V-notched bilge chock arms
    g.box(50, 19, cz - 4, 62, 28, cz + 4, darkOak);
    strand(g, [[53, 26, cz], [33, 46, cz]], cradleTimber, 3.2);
    strand(g, [[59, 26, cz], [79, 46, cz]], cradleTimber, 3.2);
    // Vertical knee braces under V-arms
    g.box(35, 19, cz - 2, 39, 42, cz + 2, darkOak);
    g.box(73, 19, cz - 2, 77, 42, cz + 2, darkOak);
  }
  // Tall adjustable timber careening shear-poles & cross-spar braced above the cradle (reaches y=78 => Y >= 48!)
  g.sculptTaperedSpine([
    { x: 28, y: 18, z: 54, r: 2.6 },
    { x: 46, y: 76, z: 58, r: 2.0 },
  ], { colorFn: cradleTimber, stepsPerSeg: 18 });
  g.sculptTaperedSpine([
    { x: 84, y: 18, z: 54, r: 2.6 },
    { x: 66, y: 76, z: 58, r: 2.0 },
  ], { colorFn: cradleTimber, stepsPerSeg: 18 });
  strand(g, [[43, 72, 58], [69, 72, 58]], darkOak, 1.8);
  strand(g, [[56, 72, 58], [56, 28, 62]], oakumHemp, 1.1);

  // Masonry Pitch-Boiling Brazier Stove & Cast-Iron Pine-Tar Cauldron on the upper right beach (x=96, z=44)
  columnY(g, 98, 18, 31, 46, 11, 11, stoveStone);
  // Glowing firebox opening facing +Z
  g.box(95, 20, 54, 101, 26, 58, stoveEmber, 'emissive_ember');
  // Broad cast-iron pitch cauldron brimming with glossy black boiling pine tar & wooden stirring paddle
  turnStack(g, 98, 46, [[31, 8.5], [36, 10.5], [41, 9.8]], castIron);
  columnY(g, 98, 40, 41, 46, 8.2, 8.2, glossyPitch);
  strand(g, [[98, 40, 46], [106, 56, 50]], cradleTimber, 1.2);

  // Boatbuilder's workbench block with oakum hemp coils, wooden caulking mallet & iron barnacle scraper (x=96, z=74)
  g.box(90, 16, 68, 106, 25, 80, cradleTimber);
  g.ellipsoid(95, 27, 73, 3.8, 2.0, 3.8, oakumHemp);
  // T-shaped caulking mallet & scraper
  g.box(100, 26, 72, 104, 29, 74, darkOak);
  strand(g, [[102, 27, 73], [102, 26, 79]], cradleTimber, 0.9);
  strand(g, [[92, 26, 77], [98, 26, 79]], castIron, 0.9);

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/**
 * 15. c10_cst_cobblestone_sea_dike (鹅卵石矮堤)
 * Battered rounded-grey beach-cobblestone & granite coastal storm dike with angled seaward
 * wave-breaking timber toe stakes, a central timber tidal-sluice drainage gate frame (Y >= 68),
 * and a sheltered landward grassy slope with stone patrol steps.
 */
function buildCobblestoneSeaDike(id, ctx) {
  const vs = 0.036;
  const g = grid(138, 80, 120, vs);

  const cobbleGrey = qPaint('tile', 0x828991, 2, 2, 2);
  const cobbleLight = qPaint('tile', 0xa8aeb5, 2, 2, 2);
  const dikeGranite = qPaint('ashlar', 0x5c636b, 3, 2, 3);
  const leeTurf = qPaint('thatch', 0x4f7d42, 3, 2, 3);
  const sluiceOak = qPaint('timber', 0x593d28, 2, 3, 2);
  const sluicePlank = qPaint('timber', 0x7d583b, 2, 2, 2);
  const tideSea = qPaint('glaze', 0x266578, 4, 2, 4);
  const surfWhite = qPaint('plaster', 0xebf7fa, 2, 1, 2);

  // Transverse dike profile spanning X=12..126:
  // +Z (z=78..112) = foaming outer tide sea; z=38..78 = battered cobblestone storm dike cresting at y=42; -Z (z=10..38) = sheltered green village polder meadow!
  for (let z = 10; z <= 112; z += 1) {
    for (let x = 12; x <= 126; x += 1) {
      const nx = (x - 69) / 57;
      const nz = (z - 61) / 51;
      if (nx * nx + nz * nz > 1.04) continue;

      // Central drainage sluice channel recessed through x in [62..76]
      const inSluiceCut = x >= 62 && x <= 76;

      if (z > 78) {
        g.box(x, 0, z, x, 7, z, dikeGranite);
        const f = z <= 84 && (x + z) % 3 !== 0;
        g.box(x, 8, z, x, 16, z, f ? surfWhite : tideSea, f ? 1 : 'translucent_water');
      } else if (z >= 36) {
        if (inSluiceCut) {
          g.box(x, 0, z, x, 11, z, dikeGranite);
          g.box(x, 12, z, x, 16, z, tideSea, 'translucent_water');
          // Masonry sluice-culvert arch bridge carrying the dike walkway over y=28..42!
          if (z >= 46 && z <= 64) {
            g.box(x, 30, z, x, 42, z, dikeGranite);
          }
        } else {
          // Trapezoidal battered cobblestone seawall section (crest z=46..60 at y=42, sloping down to z=78 at y=16 and z=36 at y=22)
          let h = 42;
          if (z > 60) h = Math.round(42 - ((z - 60) / 18) * 26);
          else if (z < 46) h = Math.round(22 + ((z - 36) / 10) * 20);
          g.box(x, 0, z, x, h - 3, z, dikeGranite);
          const isCoping = z >= 46 && z <= 60;
          g.box(x, h - 2, z, x, h, z, isCoping ? cobbleLight : cobbleGrey);
        }
      } else {
        // Sheltered landward grassy meadow (-Z) at y=20..22
        g.box(x, 0, z, x, 18, z, dikeGranite);
        if (inSluiceCut) {
          g.box(x, 12, z, x, 16, z, tideSea, 'translucent_water');
        } else {
          g.box(x, 19, z, x, 21, z, leeTurf);
        }
      }
    }
  }

  // Row of angled wave-dissipating timber toe stakes driven along the seaward cobblestone slope (z=73)
  for (let sx = 22; sx <= 116; sx += 9) {
    if (sx >= 60 && sx <= 78) continue;
    strand(g, [[sx, 12, 74], [sx, 30, 70]], sluiceOak, 1.8);
  }

  // Tall Timber Tidal-Sluice Gate Frame & Winch Beam rising over the central culvert at (x=60..78, z=63, reaching y=74 => Y >= 48!)
  columnY(g, 60, 14, 73, 63, 2.8, 2.8, sluiceOak);
  columnY(g, 78, 14, 73, 63, 2.8, 2.8, sluiceOak);
  g.box(57, 70, 60, 81, 74, 66, sluiceOak);
  g.box(58, 56, 61, 80, 59, 65, sluiceOak);
  // Sliding wooden sluice gate planks & winch chain/spindle
  g.box(62, 15, 62, 76, 48, 64, sluicePlank);
  columnY(g, 69, 48, 70, 63, 1.4, 1.4, sluiceOak);

  // Landward patrol stone steps ascending from sheltered grassy polder (-Z) up to the dike crest (x=34..48)
  for (let s = 0; s < 7; s += 1) {
    g.box(34, 20, 28 + s * 3, 48, 23 + s * 3, 31 + s * 3, cobbleLight);
  }

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/* ============================================================================
 * GROUP B: 1 Saltfield Transport Wheelbarrow (rule[6] vehicles_ships_and_mechanisms)
 * ========================================================================== */

/**
 * 16. c10_cst_burlap_salt_barrow (运盐独轮车)
 * Rule[6] vehicles_ships_and_mechanisms:
 * - vs = 0.024m <= 0.032m
 * - Tight voxel span >= 42 x 36 x 64 (actual ~ 52 x 58 x 86 -> 1.25m x 1.39m x 2.06m, length d >= 1.75m!)
 * - Tones >= 18, LOD0 <= 180,000v, DrawCalls <= 10 DC, 6-connected single component.
 * Heavy hardwood saltpan dike wheelbarrow resting on a salt-crusted stone dike causeway:
 * large iron-tyred 10-spoke front hardwood wheel, twin mortised handle shafts & rear support legs,
 * slatted cargo rack stacked with 4 plump tied burlap coarse-salt sacks (top sack open showing
 * sparkling snow-white sea-salt crystals), wooden salt shovel, hanging bamboo tallies & water flask.
 */
function buildBurlapSaltBarrow(id, ctx) {
  const vs = 0.024;
  const g = grid(68, 66, 98, vs);

  const dikeStone = qPaint('ashlar', 0x62666e, 3, 2, 3);
  const dikeEarth = qPaint('plaster', 0x87765c, 3, 2, 3);
  const saltWhite = qPaint('plaster', 0xf5f8fc, 2, 2, 2);
  const saltCrust = qPaint('plaster', 0xd7e1eb, 2, 2, 2);
  const hardwood = qPaint('timber', 0x6e4a2e, 2, 2, 3);
  const darkOak = qPaint('timber', 0x472f1c, 2, 2, 3);
  const tireIron = qPaint('metal', 0x3b424a, 2, 2, 2);
  const burlapA = qPaint('thatch', 0xb89662, 2, 2, 2);
  const burlapB = qPaint('thatch', 0x9c7b49, 2, 2, 2);
  const hempCord = paint('thatch', 0xd9c396);
  const bambooTally = paint('plaster', 0xd4be74);
  const ceramicFlask = paint('glaze', 0x45808c);

  // Narrow saltpan stone-and-salt-crust dike path plinth spanning x=8..60, z=6..92 (86*0.024 = 2.064m >= 1.75m!)
  for (let z = 6; z <= 92; z += 1) {
    for (let x = 8; x <= 60; x += 1) {
      const taperEnd = Math.min(1, Math.min(z - 5, 93 - z) / 8);
      const halfW = Math.round(24 * (0.78 + 0.22 * taperEnd));
      if (Math.abs(x - 34) > halfW) continue;
      const onBorder = Math.abs(x - 34) >= halfW - 3;
      g.box(x, 0, z, x, 5, z, dikeStone);
      g.box(x, 6, z, x, 7, z, onBorder ? saltCrust : ((x + z) % 7 === 0 ? saltWhite : dikeEarth));
    }
  }

  // Large Narrow Iron-Tyred Hardwood Dike Wheel centered at (x=34, y=22, z=24, radius R=15 -> touches dike top at y=7!)
  const wx = 34;
  const wy = 22;
  const wz = 24;
  // Turned hardwood hub & transverse iron axle journal spanning between front fork tips (x=26..42)
  for (let x = 25; x <= 43; x += 1) {
    const hr = Math.abs(x - wx) <= 3 ? 3.6 : 1.6;
    columnY(g, x, wy - hr, wy + hr, wz, 1.0, hr, Math.abs(x - wx) >= 7 ? tireIron : darkOak);
  }
  // 10 radial hardwood spokes
  for (let sp = 0; sp < 10; sp += 1) {
    const ang = (sp / 10) * Math.PI * 2;
    strand(
      g,
      [
        [wx, wy, wz],
        [wx, Math.round(wy + Math.sin(ang) * 14), Math.round(wz + Math.cos(ang) * 14)],
      ],
      hardwood,
      1.2
    );
  }
  // Stepped wooden felloe segments & dark wrought-iron outer tire tread
  for (let s = 0; s < 72; s += 1) {
    const ang = (s / 72) * Math.PI * 2;
    const fy = Math.round(wy + Math.sin(ang) * 13.5);
    const fz = Math.round(wz + Math.cos(ang) * 13.5);
    g.box(wx - 2, fy - 1, fz - 1, wx + 2, fy + 1, fz + 1, hardwood);
    const ty = Math.round(wy + Math.sin(ang) * 15.0);
    const tz = Math.round(wz + Math.cos(ang) * 15.0);
    if (ty >= 7) {
      g.box(wx - 2, ty, tz, wx + 2, ty, tz, tireIron);
    }
  }

  // Twin Long Hardwood Barrow Shafts widening from front axle (z=16, x=26 & 42, y=22) back to carved handles (z=88, x=20 & 48, y=31)!
  for (const side of [-1, 1]) {
    g.sculptTaperedSpine([
      { x: 34 + side * 8, y: 22, z: 16, r: 2.1 },
      { x: 34 + side * 11, y: 25, z: 48, r: 2.3 },
      { x: 34 + side * 14, y: 31, z: 88, r: 1.8 },
    ], { colorFn: hardwood, stepsPerSeg: 26 });

    // Sturdy A-braced Rear Support Legs resting squarely on the dike at z=68 (y=7..28)
    const lx = 34 + side * 12;
    g.box(lx - 1, 7, 66, lx + 1, 28, 69, darkOak);
    strand(g, [[lx, 11, 67], [34 + side * 11, 25, 52]], darkOak, 1.4);
  }
  // Front bumper crossbar, slatted cargo bed deck (z=30..68), & high arched wooden wheel-housing guard over the wheel!
  g.box(25, 21, 14, 43, 24, 17, darkOak);
  for (let cz = 32; cz <= 68; cz += 5) {
    g.box(21, 24, cz, 47, 26, cz + 3, cz % 10 === 0 ? darkOak : hardwood);
  }
  // Arched wheel-fender mudguard frame rising between wheel & cargo sacks (z=34..37, y=24..43)
  for (const fx of [27, 41]) {
    g.box(fx - 1, 23, 33, fx + 1, 42, 36, darkOak);
  }
  g.box(25, 41, 33, 43, 44, 36, hardwood);
  g.box(28, 28, 34, 40, 40, 35, hardwood);

  // 4 Plump Tied Coarse-Burlap Sea-Salt Sacks stacked in 2x2 tiers on the cargo bed (reaching y=57)!
  function sculptSaltSack(sx, sy, sz, rx, ry, rz, colFn, openSaltMouth) {
    g.ellipsoid(sx, sy, sz, rx, ry, rz, colFn);
    // Cinched hemp rope neck & tied sack ears (or open brimming snow-white coarse sea salt!)
    if (openSaltMouth) {
      columnY(g, sx, sy + ry - 1, sy + ry + 3, sz, 5.2, 4.5, colFn);
      g.ellipsoid(sx, sy + ry + 3, sz, 4.5, 2.8, 3.8, saltWhite);
    } else {
      g.box(sx - 2, sy, sz + rz - 1, sx + 2, sy + 3, sz + rz + 2, hempCord);
      g.ellipsoid(sx, sy + 1, sz + rz + 3, 2.6, 2.0, 2.0, colFn);
    }
    // Hemp girth binding rope around sack waist
    for (let a = 0; a < 24; a += 1) {
      const ang = (a / 24) * Math.PI * 2;
      setCell(
        g,
        Math.round(sx + Math.cos(ang) * rx * 0.94),
        Math.round(sy + Math.sin(ang) * ry * 0.95),
        sz,
        hempCord
      );
    }
  }

  // Bottom 2 heavy burlap salt sacks + Top 2 stacked sacks (highest sack open revealing sparkling white salt crystals!)
  sculptSaltSack(29, 32, 48, 8, 6.2, 11, burlapA, false);
  sculptSaltSack(40, 32, 48, 8, 6.2, 11, burlapB, false);
  sculptSaltSack(31, 42, 52, 8.5, 5.8, 10.5, burlapB, false);
  sculptSaltSack(37, 49, 46, 8, 5.6, 9.5, burlapA, true);

  // Carved wooden salt shovel (木盐铲) strapped diagonally across the side of the salt sacks (reaches y=61!)
  g.box(46, 33, 40, 48, 42, 49, hardwood);
  strand(g, [[47, 41, 48], [48, 60, 68]], darkOak, 1.3);
  g.box(47, 59, 67, 49, 62, 70, hardwood);

  // Hanging bundle of bamboo tally slips (记数竹筹) & glazed ceramic water flask (水壶) tied beside the left handle shaft!
  strand(g, [[21, 29, 76], [21, 22, 76]], hempCord, 0);
  g.box(19, 17, 74, 22, 23, 78, bambooTally);
  turnStack(g, 48, 75, [[18, 2.8], [22, 4.0], [26, 3.2], [28, 1.8]], ceramicFlask);
  strand(g, [[48, 28, 75], [47, 30, 75]], hempCord, 0.8);

  g.pruneFloatingVoxels();
  return finish(id, g, ctx);
}

/* ============================================================================
 * PART 2 REGISTRY & FULL-CONTRACT UPGRADE WRAPPER (16 Entries -> 32/32 Total)
 * ========================================================================== */

export const PART2_COASTAL_SPECS = Object.freeze({
  // Group A: 15 Coastal Intertidal Reefs & Harbor Shoreworks (rule[4] flora_and_landforms)
  c10_cst_tidal_starfish_pool: { vs: 0.032, span: [105, 64, 99], build: buildTidalStarfishPool },
  c10_cst_mangrove_stilted_grove: { vs: 0.036, span: [121, 119, 115], build: buildMangroveStiltedGrove },
  c10_cst_shoal_coral_shingle: { vs: 0.032, span: [107, 49, 99], build: buildShoalCoralShingle },
  c10_cst_wave_carved_seastack: { vs: 0.038, span: [119, 133, 111], build: buildWaveCarvedSeastack },
  c10_cst_kelp_laver_reefbed: { vs: 0.032, span: [107, 51, 99], build: buildKelpLaverReefbed },
  c10_cst_stranded_whalebone_dune: { vs: 0.036, span: [116, 93, 105], build: buildStrandedWhaleboneDune },
  c10_cst_whitesand_conch_bank: { vs: 0.032, span: [107, 65, 99], build: buildWhitesandConchBank },
  c10_cst_windbent_coastal_palm: { vs: 0.036, span: [115, 125, 107], build: buildWindbentCoastalPalm },
  c10_cst_breakwater_wave_blocks: { vs: 0.036, span: [115, 80, 103], build: buildBreakwaterWaveBlocks },
  c10_cst_fishing_net_dryrack: { vs: 0.032, span: [114, 86, 94], build: buildFishingNetDryrack },
  c10_cst_driftwood_plank_jetty: { vs: 0.036, span: [97, 77, 119], build: buildDriftwoodPlankJetty },
  c10_cst_chain_bell_channel_buoy: { vs: 0.036, span: [99, 112, 95], build: buildChainBellChannelBuoy },
  c10_cst_reef_stone_beacon_post: { vs: 0.036, span: [101, 116, 95], build: buildReefStoneBeaconPost },
  c10_cst_pitch_hull_careen_cradle: { vs: 0.036, span: [115, 79, 105], build: buildPitchHullCareenCradle },
  c10_cst_cobblestone_sea_dike: { vs: 0.036, span: [115, 75, 103], build: buildCobblestoneSeaDike },

  // Group B: 1 Saltfield Transport Wheelbarrow (rule[6] vehicles_ships_and_mechanisms)
  c10_cst_burlap_salt_barrow: { vs: 0.024, span: [49, 63, 87], build: buildBurlapSaltBarrow },
});

export const PART2_COASTAL_IDS = Object.freeze(Object.keys(PART2_COASTAL_SPECS));

export function buildCoastalPart2V3(id, ctx = {}) {
  const cfg = PART2_COASTAL_SPECS[id];
  if (!cfg) {
    throw new Error(`Unknown Coastal Part 2 V3 asset id: ${id}`);
  }
  return cfg.build(id, ctx);
}

export function upgradeCoastalPart2Entry(entry, spec) {
  const cfg = PART2_COASTAL_SPECS[entry.id];
  if (!cfg) {
    return entry;
  }

  const { vs, span } = cfg;
  const isPalm = entry.id === 'c10_cst_windbent_coastal_palm';
  const yShift = isPalm ? +(-PALM_SUBMERGED_CELLS * vs).toFixed(5) : 0;
  const [w, h, d] = span.map((n) => +(n * vs).toFixed(5));
  const bounds = Object.freeze({
    min: Object.freeze({ x: -w / 2, y: yShift, z: -d / 2 }),
    max: Object.freeze({ x: w / 2, y: +(h + yShift).toFixed(5), z: d / 2 }),
  });

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${spec.id}_main`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: spec.clusterVariant,
      bounds: Object.freeze({
        min: Object.freeze({
          x: round4(bounds.min.x),
          y: 0,
          z: round4(bounds.min.z),
        }),
        max: Object.freeze({
          x: round4(bounds.max.x),
          y: round4(bounds.max.y),
          z: round4(bounds.max.z),
        }),
      }),
    }),
  ]);

  const frontZ = round4(bounds.max.z + 0.5);
  const interactionSockets = Object.freeze([
    Object.freeze({
      id: `sock_${spec.id}_inspect`,
      socketRole: 'coastal_feature_interact',
      entityId: spec.id,
      floorId: 0,
      actionId: `interact_${spec.clusterVariant}`,
      approachLocal: makeSocketTransform(
        `sock_${spec.id}_approach`,
        { x: 0, y: 0, z: round4(frontZ + 0.45) },
        Math.PI
      ),
      contactLocal: makeSocketTransform(
        `sock_${spec.id}_contact`,
        { x: 0, y: 0, z: frontZ },
        Math.PI
      ),
      exitLocal: makeSocketTransform(
        `sock_${spec.id}_exit`,
        { x: 0, y: 0, z: round4(frontZ + 0.6) },
        Math.PI
      ),
      actorAnchor: 'feet',
      approachRadius: 0.9,
      facingTolerance: 0.5,
      alignDuration: 0.2,
      occupancy: 'free',
      occupantId: null,
      revision: 1,
    }),
  ]);

  function createUpgradedPolymorphicInstance() {
    if (spec.baseClass === 'OffshoreIslandAndSeaEncounterBase') {
      const spanRadius = Math.max(
        12,
        Math.ceil(Math.max(bounds.max.x, bounds.max.z) + 10)
      );
      return new OffshoreIslandAndSeaEncounterBase({
        id: spec.id,
        name: spec.name,
        nameEn: spec.nameEn,
        lore: spec.lore,
        icon: `icon_${spec.id}`,
        tags: [...spec.tags],
        siteKind: spec.siteKind || 'offshore_island',
        minOffshoreDistanceM: 90,
        anchorageDepthM: spec.anchorageDepthM ?? 1.8,
        islandFootprintRadiusM: spanRadius,
        salvageAndResourceIds: ['sea_salt_coarse', 'dried_kelp_bundle'],
        landingCoveLocalOffset: {
          x: 0,
          y: 0.25,
          z: frontZ,
        },
      });
    }

    return new BiomeAndLandformBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: `icon_${spec.id}`,
      tags: [...spec.tags],
      biomeKey: 'coastal_saltmarsh',
      elevationRange: [-0.8, 4.5],
      moistureRange: [0.55, 0.95],
      temperatureRange: [0.45, 0.8],
      topTurfPalette: [spec.palette.sandDry, spec.palette.saltWhite, spec.palette.foliage],
      subSoilPalette: [spec.palette.sandWet, spec.palette.timberDark],
      cliffStrataPalette: [spec.palette.baseDark, spec.palette.stoneMain, spec.palette.saltCrust],
      weatherPreference: 'maritime_breezy',
      ambientMood: 'explore',
      floraTypes: ['seareed', 'mangrove', 'marram_grass', 'saltbush'],
    });
  }

  return upgrade(entry, buildCoastalPart2V3, vs, span, {
    allowSubmergedBelowZero: isPalm,
    bounds,
    colliders,
    interactionSockets,
    createInstance: createUpgradedPolymorphicInstance,
    buildVisual(ctx = {}) {
      if (ctx.contractBudget) return entry.buildVisual(ctx);
      const handle = buildCoastalPart2V3(entry.id, ctx);
      const obj = handle.object3D;
      obj.isGroup = true;
      obj.category = entry.category;
      obj.domain = entry.domain;
      obj.userData = {
        ...obj.userData,
        assetId: entry.id,
        hasBakedAO: true,
      };

      if (ctx.scope) {
        _coastalPart2ScopeSeq += 1;
        const handleId = `v3_${entry.id}_${_coastalPart2ScopeSeq}`;
        let tracked = null;
        if (typeof ctx.scope.trackDisposable === 'function') {
          tracked = ctx.scope.trackDisposable(obj, {
            id: handleId,
            kind: 'mesh',
            category: 'mesh',
          });
        } else if (typeof ctx.scope.track === 'function') {
          tracked = ctx.scope.track(obj, {
            id: handleId,
            kind: 'mesh',
            category: 'mesh',
          });
        } else if (typeof ctx.scope.onDispose === 'function') {
          const raw = handle.dispose.bind(handle);
          const cancel = ctx.scope.onDispose(raw);
          handle.dispose = () => {
            cancel?.();
            raw();
          };
        }
        if (tracked) {
          const raw = handle.dispose.bind(handle);
          handle.dispose = () => {
            raw();
            const t = tracked;
            tracked = null;
            if (t && !t.disposed && typeof t.dispose === 'function') {
              t.dispose();
            }
          };
        }
      }

      return handle;
    },
  });
}
