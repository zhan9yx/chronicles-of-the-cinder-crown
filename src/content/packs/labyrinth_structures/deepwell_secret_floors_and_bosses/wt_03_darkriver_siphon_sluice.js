/**
 * @file src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/wt_03_darkriver_siphon_sluice.js
 * Skill 15 Mastercraft Phase 1 procedural water feature module (WT-03 Seat 8):
 * `c9_dws_str_darkriver_siphon_sluice` (暗河潜道闸门 / Subterranean River Siphon Sluice Gate).
 *
 * Subterranean dark-river siphon sluice architecture:
 * - Deep recessed dry-stone dark-river canal channel grounded at y = 0 (zero baked
 *   water voxels; driven at runtime by live `waterFeatures` surface + siphon cascades).
 * - Mossy stepped side inspection catwalks with wrought-iron railings and glowing
 *   blue-green subterranean depth-gauge lanterns (`emissive_glass`).
 * - Arched basalt-and-limestone sluice portal spanning the canal with moulded stone
 *   voussoirs, heavy aged-bronze portcullis floodgate with vertical rack beams, twin
 *   cast-iron worm-gear lift towers connected by a riveted handwheel bridge, and
 *   flanged bronze siphon intake pipes curving into the canal.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_dws_str_darkriver_siphon_sluice';

const VOXEL_SIZE = 0.035; // <= 0.04m vehicles_ships_and_mechanisms standard
const DIM_X = 124; // 4.34m
const DIM_Y = 104; // 3.64m
const DIM_Z = 128; // 4.48m
const CX = 62;
const CZ = 64;

const FLOOR_VY = 8; // 0.28m recessed dark-river canal bed
const CHANNEL_MARK_VY = 22; // 0.77m masonry high-water mark band (dry shell)
const RIM_VY = 30; // 1.05m quay / catwalk lip

export const facadePlan = Object.freeze({
  a: 10,
  b: 114,
  c: 12,
  d: 116,
  grade: 0,
  plate: 76,
});

const r3 = (n) => Number(n.toFixed(3));
const r4 = (n) => Number(n.toFixed(4));

// Footprint spans x = 2..121, z = 2..125, y = 0..99 -> center (62, 0, 64)
const localPos = (x, y, z) =>
  Object.freeze([
    r4((x - CX) * VOXEL_SIZE),
    r4(y * VOXEL_SIZE),
    r4((z - CZ) * VOXEL_SIZE),
  ]);

const CANAL_CAVITY = Object.freeze({
  id: 'darkriver_siphon_canal_channel',
  kind: 'dry_canal_shell',
  bedY: r4(FLOOR_VY * VOXEL_SIZE),
  lipY: r4(RIM_VY * VOXEL_SIZE),
  boundsVoxels: Object.freeze({
    x0: 38,
    y0: FLOOR_VY,
    z0: 4,
    x1: 86,
    y1: RIM_VY - 1,
    z1: 123,
  }),
  min: localPos(38, FLOOR_VY, 4),
  max: localPos(87, RIM_VY, 124),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    r3((RIM_VY - FLOOR_VY) * VOXEL_SIZE),
    r3((78 - RIM_VY) * VOXEL_SIZE),
    r3((99 - 78) * VOXEL_SIZE),
  ]),
  rooms: Object.freeze([]),
  hasWalkableCatwalks: true,
  hasHollowCanalChannel: true,
  dryShell: true,
});

export const spec = Object.freeze({
  id: entryId,
  nameZh: '暗河潜道闸门',
  nameEn: 'Subterranean River Siphon Sluice Gate',
  archetype: 'SubterraneanSparseEnclaveBase',
  category: 'building',
  voxelSizeMeters: VOXEL_SIZE,
  grade: 0,
  standard: 'vehicles_ships_and_mechanisms',
  dimensionsMeters: Object.freeze({
    width: r3(120 * VOXEL_SIZE),
    height: r3(100 * VOXEL_SIZE),
    depth: r3(124 * VOXEL_SIZE),
  }),
});

const PAL = Object.freeze({
  basaltWet: 0x1d2329,
  basaltDeep: 0x2a3138,
  basaltMid: 0x3b444d,
  basaltLight: 0x4e5863,
  ashlarDark: 0x5c6469,
  ashlarMid: 0x737b7e,
  ashlarLight: 0x8d9596,
  mortarDark: 0x23282d,
  siltBed: 0x34383a,
  mossDeep: 0x294a30,
  mossMid: 0x3c6840,
  mossBright: 0x55844c,
  ironDark: 0x242930,
  ironMid: 0x3a414b,
  ironLight: 0x56606e,
  ironRust: 0x6b452f,
  bronzeDark: 0x5e4928,
  bronzeMid: 0x876a38,
  bronzeBright: 0xb08d4b,
  verdigris: 0x4b8779,
  gaugeDeep: 0x1f8e9e,
  gaugeCyan: 0x45d6d0,
  gaugeCore: 0xa6fff4,
});

function hash2(x, z) {
  let n = Math.imul(x, 374761393) + Math.imul(z, 668265263);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function setSafe(g, x, y, z, col, mat = 'stone') {
  if (x < 0 || x >= DIM_X || y < 0 || y >= DIM_Y || z < 0 || z >= DIM_Z) return;
  g.set(x, y, z, col, mat);
}

function boxSafe(g, x0, y0, z0, x1, y1, z1, col, mat = 'stone') {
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
 * 1. Grounded dark-river canal bed, quay walls, and mossy stepped side catwalks.
 */
function buildCanalAndCatwalks(g) {
  // Solid grounded basalt canal bed (y = 0..FLOOR_VY - 1) across full footprint
  boxSafe(g, 2, 0, 2, 121, FLOOR_VY - 2, 125, PAL.basaltWet, 'stone');

  // Textured river-cobble bed slabs at y = FLOOR_VY - 1
  for (let bx = 2; bx <= 114; bx += 8) {
    for (let bz = 2; bz <= 118; bz += 8) {
      const h = hash2(bx, bz);
      const col = h < 0.45 ? PAL.basaltWet : h < 0.8 ? PAL.siltBed : PAL.basaltDeep;
      boxSafe(g, bx, FLOOR_VY - 1, bz, Math.min(121, bx + 7), FLOOR_VY - 1, Math.min(125, bz + 7), col, col === PAL.siltBed ? 'soil' : 'stone');
    }
  }

  const basaltWetBrush = paint('ashlar', PAL.basaltWet);
  const basaltDeepBrush = paint('ashlar', PAL.basaltDeep);
  const basaltMidBrush = paint('ashlar', PAL.basaltMid);
  // West quay (x = 2..37) & East quay (x = 87..121), coursed masonry up to RIM_VY = 30
  for (const [qx0, qx1, innerX] of [[2, 37, 37], [87, 121, 87]]) {
    // Lower quay wall (y = FLOOR_VY..CHANNEL_MARK_VY + 1)
    boxSafe(g, qx0, FLOOR_VY, 2, qx1, CHANNEL_MARK_VY + 1, 125, basaltWetBrush, 'stone');
    // Mossy high-water mark band (y = CHANNEL_MARK_VY + 2..CHANNEL_MARK_VY + 4)
    boxSafe(g, qx0, CHANNEL_MARK_VY + 2, 2, qx1, CHANNEL_MARK_VY + 4, 125, basaltDeepBrush, 'stone');
    for (let z = 6; z <= 120; z += 10) {
      const mh = hash2(innerX, z);
      const mCol = mh < 0.5 ? PAL.mossDeep : PAL.mossMid;
      boxSafe(g, innerX - (innerX === 37 ? 1 : 0), CHANNEL_MARK_VY + 2, z, innerX + (innerX === 87 ? 1 : 0), CHANNEL_MARK_VY + 4, z + 5, mCol, 'foliage');
    }
    // Upper ashlar quay & coping lip (y = CHANNEL_MARK_VY + 5..RIM_VY)
    boxSafe(g, qx0, CHANNEL_MARK_VY + 5, 2, qx1, RIM_VY - 2, 125, basaltMidBrush, 'stone');
    boxSafe(g, qx0, RIM_VY - 1, 2, qx1, RIM_VY, 125, PAL.ashlarMid, 'ashlar');
    // Dressed pale coping edge along inner canal lip
    const lipX0 = innerX === 37 ? 34 : 87;
    const lipX1 = innerX === 37 ? 37 : 90;
    boxSafe(g, lipX0, RIM_VY - 1, 2, lipX1, RIM_VY, 125, PAL.ashlarLight, 'ashlar');

    // Outer stepped subterranean rock buttress shelves along x = 2..12 and x = 112..121
    const rockX0 = innerX === 37 ? 2 : 112;
    const rockX1 = innerX === 37 ? 13 : 121;
    boxSafe(g, rockX0, RIM_VY + 1, 2, rockX1, RIM_VY + 8, 125, PAL.basaltDeep, 'stone');
    boxSafe(g, rockX0, RIM_VY + 9, 14, rockX1, RIM_VY + 15, 114, PAL.basaltMid, 'stone');

    // Mossy stepped catwalk risers climbing toward central sluice portal (z = 26..47 and z = 81..102)
    const walkX0 = innerX === 37 ? 14 : 91;
    const walkX1 = innerX === 37 ? 33 : 111;
    boxSafe(g, walkX0, RIM_VY + 1, 30, walkX1, RIM_VY + 3, 47, PAL.ashlarDark, 'ashlar');
    boxSafe(g, walkX0, RIM_VY + 4, 38, walkX1, RIM_VY + 6, 47, PAL.ashlarMid, 'ashlar');
    boxSafe(g, walkX0, RIM_VY + 1, 81, walkX1, RIM_VY + 3, 98, PAL.ashlarDark, 'ashlar');
    boxSafe(g, walkX0, RIM_VY + 4, 81, walkX1, RIM_VY + 6, 90, PAL.ashlarMid, 'ashlar');

    // Wrought-iron catwalk safety railings along inner quay lip (north & south of portal)
    const railX = innerX === 37 ? 35 : 89;
    for (const [rz0, rz1] of [[8, 44], [84, 120]]) {
      for (let pz = rz0; pz <= rz1; pz += 12) {
        boxSafe(g, railX, RIM_VY + 1, pz, railX, RIM_VY + 9, pz + 1, PAL.ironDark, 'metal');
      }
      boxSafe(g, railX, RIM_VY + 8, rz0, railX, RIM_VY + 9, rz1, PAL.ironMid, 'metal');
      boxSafe(g, railX, RIM_VY + 4, rz0, railX, RIM_VY + 4, rz1, PAL.ironDark, 'metal');
    }
  }
}

/**
 * 2. Arched basalt-and-limestone siphon-sluice portal spanning the canal (z = 48..80).
 */
function buildArchedSluicePortal(g) {
  const Z0 = 48;
  const Z1 = 80;
  const ARCH_CY = 46;
  const INNER_R = 24.5;

  // Massive flanking masonry abutment piers (x = 8..37 and x = 87..116, y = 31..78)
  for (const [px0, px1] of [[8, 37], [87, 116]]) {
    boxSafe(g, px0, RIM_VY + 1, Z0, px1, 74, Z1, PAL.basaltMid, 'stone');
    // Coursed ashlar banding for strong architectural relief
    for (let y = 36; y <= 72; y += 8) {
      boxSafe(g, px0 - 1, y, Z0 - 1, px1 + 1, y + 1, Z1 + 1, PAL.ashlarDark, 'ashlar');
    }
    // North & south pilaster buttresses framing the portal
    const pilX0 = px0 === 8 ? 28 : 87;
    const pilX1 = px0 === 8 ? 36 : 95;
    boxSafe(g, pilX0, RIM_VY + 1, Z0 - 4, pilX1, 74, Z0 - 1, PAL.ashlarMid, 'ashlar');
    boxSafe(g, pilX0, RIM_VY + 1, Z1 + 1, pilX1, 74, Z1 + 4, PAL.ashlarMid, 'ashlar');
    // Moss tufts on pilaster ledges
    boxSafe(g, pilX0 + 1, 75, Z0 - 3, pilX1 - 1, 75, Z0 - 1, PAL.mossBright, 'foliage');
    boxSafe(g, pilX0 + 1, 75, Z1 + 1, pilX1 - 1, 75, Z1 + 3, PAL.mossMid, 'foliage');
  }

  // Semicircular masonry arch barrel & spandrel wall over the canal (x = 38..86, y = 46..78)
  for (let x = 36; x <= 88; x++) {
    for (let y = ARCH_CY; y <= 76; y++) {
      const dist = Math.hypot(x - CX, y - ARCH_CY);
      if (dist < INNER_R) continue;
      const isVoussoir = dist <= INNER_R + 4.5;
      const isKeystone = isVoussoir && Math.abs(x - CX) <= 3 && y >= ARCH_CY + INNER_R - 1;
      const col = isKeystone ? PAL.ashlarLight : isVoussoir ? PAL.ashlarMid : PAL.basaltMid;
      // Projecting voussoir ring on north & south faces
      const vz0 = isVoussoir ? Z0 - 2 : Z0;
      const vz1 = isVoussoir ? Z1 + 2 : Z1;
      boxSafe(g, x, y, vz0, x, y, vz1, col, isVoussoir ? 'ashlar' : 'stone');
    }
  }

  // Stepped entablature cornice & parapet cap across full portal (y = 75..79)
  boxSafe(g, 8, 75, Z0 - 3, 116, 76, Z1 + 3, PAL.ashlarDark, 'ashlar');
  boxSafe(g, 6, 77, Z0 - 4, 118, 79, Z1 + 4, PAL.ashlarLight, 'ashlar');

  // Vertical bronze portcullis guide tracks recessed on inner pier faces
  boxSafe(g, 37, RIM_VY, 62, 38, 66, 66, PAL.ironDark, 'metal');
  boxSafe(g, 86, RIM_VY, 62, 87, 66, 66, PAL.ironDark, 'metal');
}

/**
 * 3. Heavy bronze portcullis floodgate seated cleanly at y = 30..68 (above canal cavity).
 */
function buildBronzePortcullisGate(g) {
  const GZ0 = 63;
  const GZ1 = 65;

  // Heavy lower bronze floodgate beam & riveted flood-teeth at y = 30..35
  boxSafe(g, 38, 32, GZ0, 86, 35, GZ1, PAL.bronzeDark, 'metal');
  boxSafe(g, 39, 33, GZ0 - 1, 85, 34, GZ1 + 1, PAL.bronzeMid, 'metal');
  for (let x = 40; x <= 84; x += 4) {
    boxSafe(g, x, 30, GZ0, x + 1, 31, GZ1, PAL.bronzeBright, 'metal');
  }

  // Horizontal bronze cross-bars
  for (const hy of [42, 51, 60]) {
    boxSafe(g, 38, hy, GZ0, 86, hy + 2, GZ1, PAL.bronzeMid, 'metal');
    // Verdigris patina accents along crossbars
    for (let x = 42; x <= 82; x += 12) {
      boxSafe(g, x, hy + 1, GZ0 - 1, x + 2, hy + 1, GZ1 + 1, PAL.verdigris, 'metal');
    }
  }

  // Vertical bronze portcullis bars contoured to the arch soffit
  for (let x = 41; x <= 83; x += 6) {
    const dx = x - CX;
    const archTop = Math.floor(46 + Math.sqrt(Math.max(0, 24.5 * 24.5 - dx * dx)));
    const topY = Math.min(68, archTop);
    boxSafe(g, x, 32, GZ0, x + 1, topY, GZ1, PAL.bronzeDark, 'metal');
    setSafe(g, x, Math.min(topY, 46), GZ0 - 1, PAL.bronzeBright, 'metal');
    setSafe(g, x, Math.min(topY, 46), GZ1 + 1, PAL.bronzeBright, 'metal');
  }

  // Twin vertical toothed bronze lift-racks rising up into the worm-gear towers (y = 60..94)
  for (const rx of [44, 80]) {
    boxSafe(g, rx - 1, 60, 63, rx + 1, 94, 65, PAL.bronzeMid, 'metal');
    for (let y = 66; y <= 92; y += 3) {
      boxSafe(g, rx - 2, y, 64, rx + 2, y, 64, PAL.bronzeBright, 'metal');
    }
  }
}

/**
 * 4. Twin cast-iron worm-gear lift towers and riveted handwheel operator bridge (y = 80..99).
 */
function buildLiftTowersAndBridge(g) {
  // Twin cast-iron worm-gear housing towers centered at x = 44 and x = 80
  for (const tx of [44, 80]) {
    // Bolted cast-iron base flange
    boxSafe(g, tx - 8, 80, 56, tx + 8, 82, 72, PAL.ironDark, 'metal');
    // Ribbed gear-housing body
    boxSafe(g, tx - 6, 83, 58, tx + 6, 95, 70, PAL.ironMid, 'metal');
    // Side inspection cutouts exposing bronze worm-gear wheel inside
    g.clearBox(tx - 4, 86, 58, tx + 4, 92, 59);
    g.clearBox(tx - 4, 86, 69, tx + 4, 92, 70);
    boxSafe(g, tx - 3, 87, 60, tx + 3, 91, 68, PAL.bronzeBright, 'metal');
    boxSafe(g, tx - 2, 88, 59, tx + 2, 90, 69, PAL.bronzeMid, 'metal');
    // Stepped iron cap & lift-screw finial reaching y = 99
    boxSafe(g, tx - 7, 96, 57, tx + 7, 97, 71, PAL.ironDark, 'metal');
    boxSafe(g, tx - 3, 98, 61, tx + 3, 99, 67, PAL.ironLight, 'metal');
  }

  // Horizontal bronze drive axle connecting both worm-gear towers
  boxSafe(g, 34, 89, 63, 90, 90, 65, PAL.bronzeBright, 'metal');
  // Rust & oil patina collars on axle
  boxSafe(g, 52, 88, 62, 54, 91, 66, PAL.ironRust, 'metal');
  boxSafe(g, 70, 88, 62, 72, 91, 66, PAL.ironRust, 'metal');

  // Riveted cast-iron operator catwalk bridge spanning between towers (x = 50..74, y = 80..82)
  boxSafe(g, 50, 80, 56, 74, 81, 72, PAL.ironDark, 'metal');
  boxSafe(g, 51, 82, 57, 73, 82, 71, PAL.ironMid, 'metal');
  // North & south bridge handrails
  for (const rz of [56, 72]) {
    boxSafe(g, 50, 88, rz, 74, 89, rz, PAL.ironLight, 'metal');
    for (const px of [52, 62, 72]) {
      boxSafe(g, px, 82, rz, px, 88, rz, PAL.ironDark, 'metal');
    }
  }

  // Central spoked cast-iron master handwheel mounted on south bridge drive pedestal
  const hwx = CX;
  const hwy = 89;
  const hwz = 70;
  for (let a = 0; a < 16; a++) {
    const rad = (a / 16) * Math.PI * 2;
    const ox = Math.round(Math.cos(rad) * 4.2);
    const oy = Math.round(Math.sin(rad) * 4.2);
    setSafe(g, hwx + ox, hwy + oy, hwz, PAL.ironLight, 'metal');
  }
  boxSafe(g, hwx - 4, hwy, hwz, hwx + 4, hwy, hwz, PAL.bronzeMid, 'metal');
  boxSafe(g, hwx, hwy - 4, hwz, hwx, hwy + 4, hwz, PAL.bronzeMid, 'metal');
  boxSafe(g, hwx - 1, hwy - 1, hwz - 2, hwx + 1, hwy + 1, hwz + 1, PAL.bronzeBright, 'metal');
}

/**
 * 5. Flanged bronze siphon intake pipes curving from flank quays over the canal lip.
 */
function buildBronzeSiphonPipes(g) {
  // Twin downstream bronze siphon discharge pipes at z = 96..104 curving from quays to x = 42 and x = 82
  for (const side of [-1, 1]) {
    const outerX = side < 0 ? 18 : 106;
    const innerX = side < 0 ? 41 : 83;
    const pz = 100;

    // Vertical riser emerging from quay machinery sump (y = 31..46)
    boxSafe(g, outerX - 3, 31, pz - 3, outerX + 3, 46, pz + 3, PAL.bronzeDark, 'metal');
    // Flange collar rings
    boxSafe(g, outerX - 4, 34, pz - 4, outerX + 4, 35, pz + 4, PAL.bronzeBright, 'metal');
    boxSafe(g, outerX - 4, 43, pz - 4, outerX + 4, 44, pz + 4, PAL.verdigris, 'metal');

    // Horizontal overhead siphon barrel spanning across catwalk to canal lip (y = 43..47)
    const hx0 = Math.min(outerX, innerX);
    const hx1 = Math.max(outerX, innerX);
    boxSafe(g, hx0, 43, pz - 2, hx1, 47, pz + 2, PAL.bronzeMid, 'metal');
    // Mid-span flange rings
    const midX = Math.round((hx0 + hx1) * 0.5);
    boxSafe(g, midX - 1, 42, pz - 3, midX + 1, 48, pz + 3, PAL.bronzeBright, 'metal');

    // Downward curved siphon discharge nozzle hovering at y = 34 (above canal cavity y <= 29)
    boxSafe(g, innerX - 2, 34, pz - 2, innerX + 2, 46, pz + 2, PAL.bronzeDark, 'metal');
    boxSafe(g, innerX - 3, 34, pz - 3, innerX + 3, 35, pz + 3, PAL.verdigris, 'metal');
  }

  // Upstream bronze intake pressure manifolds at z = 24..30
  for (const side of [-1, 1]) {
    const outerX = side < 0 ? 20 : 104;
    const innerX = side < 0 ? 37 : 87;
    const pz = 26;
    boxSafe(g, outerX - 3, 31, pz - 3, outerX + 3, 42, pz + 3, PAL.bronzeMid, 'metal');
    boxSafe(g, Math.min(outerX, innerX), 37, pz - 2, Math.max(outerX, innerX), 41, pz + 2, PAL.bronzeDark, 'metal');
    boxSafe(g, outerX - 4, 38, pz - 4, outerX + 4, 39, pz + 4, PAL.bronzeBright, 'metal');
  }
}

/**
 * 6. Glowing blue-green depth-gauge lanterns (`emissive_glass`) & graduated depth scales.
 */
function buildDepthGaugeLanterns(g) {
  const lanternPositions = [
    [33, 14],
    [91, 14],
    [33, 114],
    [91, 114],
  ];

  for (const [lx, lz] of lanternPositions) {
    // Stone & iron pedestal base
    boxSafe(g, lx - 2, 31, lz - 2, lx + 2, 34, lz + 2, PAL.ashlarMid, 'ashlar');
    boxSafe(g, lx - 2, 35, lz - 2, lx + 2, 36, lz + 2, PAL.ironDark, 'metal');
    // Iron cage corners
    for (const [ox, oz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) {
      boxSafe(g, lx + ox, 37, lz + oz, lx + ox, 43, lz + oz, PAL.ironMid, 'metal');
    }
    // Glowing blue-green depth-gauge lantern glass (`emissive_glass`)
    boxSafe(g, lx - 1, 37, lz - 1, lx + 1, 43, lz + 1, PAL.gaugeCyan, 'emissive_glass');
    boxSafe(g, lx, 38, lz, lx, 42, lz, PAL.gaugeCore, 'emissive_glass');
    // Forged iron hood
    boxSafe(g, lx - 2, 44, lz - 2, lx + 2, 45, lz + 2, PAL.ironDark, 'metal');
    boxSafe(g, lx - 1, 46, lz - 1, lx + 1, 47, lz + 1, PAL.ironLight, 'metal');
  }

  // Graduated glowing depth-gauge strips inlaid on portal piers facing north & south
  for (const gx of [36, 88]) {
    for (const gz of [46, 82]) {
      for (let gy = 33; gy <= 45; gy += 3) {
        const col = gy === 39 ? PAL.gaugeCore : PAL.gaugeDeep;
        boxSafe(g, gx, gy, gz, gx, gy + 1, gz, col, 'emissive_glass');
      }
    }
  }
}


// Blueprint 402B: pure-data dry closed-shell fluid container sidecar
export const fluidContainers = Object.freeze([
  Object.freeze({
    id: "darkriver_siphon_canal_channel",
    closedShell: true,
    initialMass: 0,
    capacityL: 5143,
    spillRimY: 1.015,
    allowedKinds: Object.freeze([
      "water",
    ]),
    ports: Object.freeze([
      Object.freeze({
        id: "darkriver_siphon_canal_channel_open_top",
        kind: "open_top",
        localPos: Object.freeze({
          x: 0,
          y: 1.015,
          z: 0,
        }),
        normal: Object.freeze({
          x: 0,
          y: 1,
          z: 0,
        }),
        radiusM: 0.672,
      }),
    ]),
  }),
]);
export const fluidSources = Object.freeze([
  Object.freeze({
    id: "darkriver_siphon_canal_channel_source",
    kind: "channel_inlet",
    flowRateLs: 18,
    localPos: Object.freeze({
      x: 0,
      y: 1.265,
      z: 0,
    }),
    normal: Object.freeze({
      x: 0,
      y: -1,
      z: 0,
    }),
    radiusM: 0.15,
  }),
]);

function _buildDryRaw(ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VOXEL_SIZE, {
    centerX: CX,
    centerZ: CZ,
  });

  // 1. Grounded canal bed, quay walls, and mossy stepped catwalks
  buildCanalAndCatwalks(g);

  // 2. Arched basalt-and-limestone sluice portal
  buildArchedSluicePortal(g);

  // 3. Heavy bronze portcullis floodgate
  buildBronzePortcullisGate(g);

  // 4. Twin cast-iron worm-gear lift towers & handwheel bridge
  buildLiftTowersAndBridge(g);

  // 5. Flanged bronze siphon intake pipes
  buildBronzeSiphonPipes(g);

  // 6. Glowing blue-green depth-gauge lanterns (`emissive_glass`)
  buildDepthGaugeLanterns(g);

  // 7. Strict zero-baked-water enforcement inside the recessed dark-river canal cavity
  g.clearBox(
    CANAL_CAVITY.boundsVoxels.x0,
    CANAL_CAVITY.boundsVoxels.y0,
    CANAL_CAVITY.boundsVoxels.z0,
    CANAL_CAVITY.boundsVoxels.x1,
    CANAL_CAVITY.boundsVoxels.y1,
    CANAL_CAVITY.boundsVoxels.z1
  );

  // 8. Architectural masonry relief pilasters inside existing south portal bbox
  const rawFront = wallFrame(g, 'front', 80);
  const stampFront = (u0, v0, d0, u1, v1, d1, color) => rawFront(u0, v0, d0, u1, v1, d1, color, 'ashlar');
  steppedPier(stampFront, { center: 20, base: 31, spring: 73, half: 2, stone: PAL.basaltMid, trim: PAL.ashlarLight });
  steppedPier(stampFront, { center: 103, base: 31, spring: 73, half: 2, stone: PAL.basaltMid, trim: PAL.ashlarLight });

  const kineticParts = Object.freeze([]);

  const kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'portcullis_floodgate_lift',
      kind: 'linear_gate',
      pivot: localPos(CX, 46, 64),
      axis: Object.freeze([0, 1, 0]),
      maxTravelMeters: r3(18 * VOXEL_SIZE),
      cycleSeconds: 6.0,
    }),
    Object.freeze({
      id: 'west_worm_gear_drive',
      kind: 'rotating_gear',
      pivot: localPos(44, 89, 64),
      axis: Object.freeze([1, 0, 0]),
      maxAngleRad: r4(Math.PI * 2),
      cycleSeconds: 3.6,
    }),
    Object.freeze({
      id: 'east_worm_gear_drive',
      kind: 'rotating_gear',
      pivot: localPos(80, 89, 64),
      axis: Object.freeze([1, 0, 0]),
      maxAngleRad: r4(Math.PI * 2),
      cycleSeconds: 3.6,
    }),
    Object.freeze({
      id: 'bridge_master_handwheel',
      kind: 'rotating_wheel',
      pivot: localPos(CX, 89, 70),
      axis: Object.freeze([0, 0, 1]),
      maxAngleRad: r4(Math.PI * 2),
      cycleSeconds: 2.8,
    }),
  ]);

  return finish(entryId, g, ctx, {
    spec,
    facadePlan,
    interiorMeta,
    kineticParts,
    kineticMetadata,
    groundOffsetY: 0,
  });
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sluice_bridge_wheel',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.87, z: 0.42 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.115, z: 0.21 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 2.87, z: 0.42 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sluice_south_catwalk_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -1.05, y: 1.05, z: 2.25 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.05, y: 1.05, z: 1.96 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -1.05, y: 1.05, z: 1.4 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sluice_depth_gauge_text',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.91, y: 1.05, z: 1.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.91, y: 1.365, z: 0.63 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.91, y: 1.05, z: 1.1 }), yaw: 0 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'sluice_bridge_wheel', kind: 'control', socket: 'sluice_bridge_wheel', at: Object.freeze([0, 3.115, 0.21]) }),
    Object.freeze({ id: 'sluice_south_catwalk_door', kind: 'door', socket: 'sluice_south_catwalk_door', at: Object.freeze([-1.05, 1.05, 1.96]) }),
    Object.freeze({ id: 'sluice_depth_gauge_text', kind: 'text', socket: 'sluice_depth_gauge_text', at: Object.freeze([-0.91, 1.365, 0.63]) }),
  ]),
});

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([4.34, 3.64, 4.48]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'finish_trim', kind: 'wall', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([1.5, 1.5, 0.25]), options: Object.freeze(['trim_standard', 'trim_weathered']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'main_zone', floorId: 0, kind: 'sluice', x: 0, z: 0, hx: 2.0, hz: 2.0, floorY: 0, ceiling: 3.4 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'primary_focus', kind: 'room', at: Object.freeze([0, 0, 0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'finish_trim', roomId: 'main_zone' }),
      ]),
    }),
    Object.freeze({ id: 'trim_standard', kind: 'wall', material: 'basalt_ashlar' }),
    Object.freeze({ id: 'trim_weathered', kind: 'wall', material: 'aged_bronze' }),
  ]),
});

export default {
  entryId,
  spec,
  facadePlan,
  interiorMeta,
  fluidContainers,
  fluidSources,
  interactionSockets,
  atomicSpec,
  roomKit,
  build,
};

export function build(...args) {
  const h = _buildDryRaw(...args);
  if (h && typeof h === 'object') {
    h.fluidContainers = fluidContainers;
    h.fluidSources = fluidSources;
    h.interactionSockets = interactionSockets;
    h.atomicSpec = atomicSpec;
    h.roomKit = roomKit;
    if (h.interiorMeta && typeof h.interiorMeta === 'object' && !Object.isFrozen(h.interiorMeta)) {
      h.interiorMeta.fluidContainers = fluidContainers;
    }
  }
  return h;
}
