/**
 * @file src/content/packs/furnishings/hub_social_exhibits_and_life/p5f_carrier_dove_post_pillar.js
 * Phase 5 S2 Pure-Hard-Voxel upgrade module for `pack_c9_hub_social_exhibits_and_life`:
 * `c9_exh_carrier_dove_post_pillar` (信鸽投递柱 / Grand City Crimson Cast-Iron Carrier-Dove Post Pillar).
 *
 * Pure deterministic hard-voxel civic postal pillar (dispatches, crimson cast-iron cylinder,
 * verdigris-copper spire roof, and perched white carrier doves carrying brass message cylinders
 * are all sculpted in pure solid hard micro-voxels):
 * - Stepped octagonal dressed-bluestone pedestal (`groundOffsetY = 0`) anchoring a fluted crimson
 *   cast-iron cylindrical postal pillar with gilded relief collars, embossed postal-horn emblem,
 *   lower locked retrieval door, engraved brass collection timetable plaque, and side dispatch ledge.
 * - Front recessed mail-drop chute fitted with a separable pivot-centered kinetic brass flap
 *   (`mail_slot_brass_flap`, `mode: 'actuator'`, `travel: 'rotate'`, `axis: [1, 0, 0]`,
 *   `position: {x, y, z}`, zero double-offset) and a wax-sealed letter corner.
 * - Twin scrolled wrought-iron shoulder brackets bearing warm frosted postal globe lamps
 *   (`emissive_glow` 4x4x4 cores + 4 translucent glass panes visible from all sides at night).
 * - Upper flared landing deck with miniature arched-cubby dovecote loft, patinated verdigris-copper
 *   conical spire roof, gilded finial, and two perched white carrier doves with strapped brass
 *   message cylinders.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_exh_carrier_dove_post_pillar';

const VS = 0.02; // 50 voxels/m (~1.00m wide x 2.24m tall x 0.70m deep)
const W = 68; // 1.36m
const H = 114; // 2.28m
const D = 56; // 1.12m

// Nominal occupied center: x in [10, 58] -> 34.0; z in [12, 44] -> 28.0
const CX = 34;
const CZ = 28;
const SLOT_Y = 58;

const FLAP_NODE = 'mail_slot_brass_flap';
const FLAP_PIVOT = Object.freeze([34, 59, 38.5]);

const r4 = (n) => Number(n.toFixed(4));

const staticPos = (vx, vy, vz) =>
  Object.freeze({
    x: r4((vx - CX) * VS),
    y: r4(vy * VS),
    z: r4((vz - CZ) * VS),
  });

const staticVec3 = (vx, vy, vz) =>
  Object.freeze([
    r4((vx - CX) * VS),
    r4(vy * VS),
    r4((vz - CZ) * VS),
  ]);

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_mail_slot_drop',
    role: 'control',
    label: '掀开绯红邮筒正面黄铜翻盖投递跨城急件与火漆信函',
    approachLocal: Object.freeze({ position: staticPos(34, 0, 54) }),
    contactLocal: Object.freeze({ position: staticPos(34, 58, 40) }),
    exitLocal: Object.freeze({ position: staticPos(34, 0, 58) }),
  }),
  Object.freeze({
    id: 'sock_mail_retrieval_door',
    role: 'storage',
    label: '开启邮筒下段带锁取信门收发驿站邮件并查阅铜牌时刻表',
    approachLocal: Object.freeze({ position: staticPos(34, 0, 54) }),
    contactLocal: Object.freeze({ position: staticPos(34, 34, 40) }),
    exitLocal: Object.freeze({ position: staticPos(34, 0, 58) }),
  }),
  Object.freeze({
    id: 'sock_dove_loft_station',
    role: 'station',
    label: '在氧化铜顶信鸽驿站落脚台为停驻白鸽系挂微型铜信筒',
    approachLocal: Object.freeze({ position: staticPos(34, 0, 54) }),
    contactLocal: Object.freeze({ position: staticPos(34, 76, 38) }),
    exitLocal: Object.freeze({ position: staticPos(34, 0, 58) }),
  }),
  Object.freeze({
    id: 'sock_postal_globe_lamps',
    role: 'light',
    label: '点亮柱肩两侧暖光邮政玻璃灯球指引夜间投信与归巢信鸽',
    approachLocal: Object.freeze({ position: staticPos(34, 0, 52) }),
    contactLocal: Object.freeze({ position: staticPos(34, 74, 30) }),
    exitLocal: Object.freeze({ position: staticPos(34, 0, 56) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'hub_social_exhibits_and_life',
  variantId: 'p5f_carrier_dove_post_pillar',
  functionalSlotType: 'storage_chest',
  surfaceTopY: r4(49 * VS),
  storageProfile: Object.freeze({
    slots: 10,
    kind: 'carrier_dove_postbox',
  }),
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: FLAP_NODE,
    node: FLAP_NODE,
    label: '投递柱正面投信口黄铜翻盖',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    range: Object.freeze([0, 0.85]),
    speed: 2.0,
    pivot: staticVec3(FLAP_PIVOT[0], FLAP_PIVOT[1], FLAP_PIVOT[2]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_dove_dispatch_station',
      kind: 'station',
      domain: 'postal',
      socket: 'sock_dove_loft_station',
      at: staticVec3(34, 74, 36),
    }),
    Object.freeze({
      id: 'port_postbox_storage',
      kind: 'storage',
      socket: 'sock_mail_retrieval_door',
      slots: 10,
      accepts: Object.freeze(['letter', 'scroll', 'parcel', 'blueprint', 'dispatch_tube']),
      at: staticVec3(34, 34, 38),
    }),
    Object.freeze({
      id: 'port_mail_flap_control',
      kind: 'control',
      socket: 'sock_mail_slot_drop',
      node: FLAP_NODE,
      at: staticVec3(FLAP_PIVOT[0], FLAP_PIVOT[1], FLAP_PIVOT[2]),
    }),
    Object.freeze({
      id: 'port_writing_ledge_surface',
      kind: 'surface',
      socket: 'sock_mail_slot_drop',
      at: staticVec3(46, 50, 28),
      clearanceM: Object.freeze([0.24, 0.28, 0.3]),
      accepts: Object.freeze(['letter', 'quill', 'wax_seal', 'scroll']),
    }),
    Object.freeze({
      id: 'port_postal_globe_light',
      kind: 'light',
      socket: 'sock_postal_globe_lamps',
      at: staticVec3(34, 74, 28),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '信鸽投递柱',
  nameEn: 'Grand City Crimson Cast-Iron Carrier-Dove Post Pillar',
  category: 'furnishing',
  familyId: 'hub_social_exhibits_and_life',
  variantId: 'p5f_carrier_dove_post_pillar',
  functionalSlotType: 'storage_chest',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

// Deterministic surface paint palette (evaluated at exact voxel coordinates)
const evalColor = (painter, x, y, z) => (typeof painter === 'function' ? painter(x, y, z) : painter);

const P = Object.freeze({
  stoneDark: paint('ashlar', 0x454b54),
  stoneMid: paint('ashlar', 0x616975),
  stoneLight: paint('ashlar', 0x7e8692),
  ironDark: paint('metal', 0x262930),
  ironMid: paint('metal', 0x3b404a),
  crimsonDeep: paint('glaze', 0x73141c),
  crimsonRich: paint('glaze', 0x9e1b26),
  crimsonBright: paint('glaze', 0xbd2633),
  brassDark: paint('metal', 0x8f6b24),
  brassMid: paint('metal', 0xc99c3e),
  brassBright: paint('metal', 0xedd06c),
  verdigrisDark: paint('metal', 0x356960),
  verdigrisMid: paint('metal', 0x4b8f82),
  verdigrisLight: paint('metal', 0x6ab3a3),
  bronzeSeam: paint('metal', 0x705434),
  oakDark: paint('timber', 0x4a2f1d),
  oakWarm: paint('timber', 0x734b2e),
  parchment: paint('silk', 0xf0e6ce),
  inkDark: paint('silk', 0x2c2724),
  waxSeal: paint('glaze', 0xc7222b),
  doveWhite: paint('silk', 0xf2f0eb),
  doveSilver: paint('silk', 0xcfd4dc),
  doveBeak: paint('plaster', 0xd98a36),
  doveFoot: paint('plaster', 0xc96249),
  doveEye: paint('glaze', 0x1a1c20),
  lampWarm: paint('glaze', 0xffcc6b),
  lampCore: paint('glaze', 0xfff4cf),
});

function setV(g, x, y, z, painter, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const c = evalColor(painter, ix, iy, iz);
  if (mat) {
    g.set(ix, iy, iz, c, mat);
  } else {
    g.set(ix, iy, iz, c);
  }
}

function fillBox(g, x0, y0, z0, x1, y1, z1, painter, mat) {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        setV(g, x, y, z, painter, mat);
      }
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        g.clear(x, y, z);
      }
    }
  }
}

function fillOctagonY(g, cx, cz, y0, y1, r, chamfer, painter, mat) {
  for (let y = y0; y <= y1; y++) {
    for (let z = Math.floor(cz - r); z <= Math.ceil(cz + r); z++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        if (dx <= r && dz <= r && dx + dz <= r * 2 - chamfer) {
          setV(g, x, y, z, painter, mat);
        }
      }
    }
  }
}

function fillCylY(g, cx, cz, y0, y1, r, painter, mat) {
  const r2 = r * r;
  for (let y = y0; y <= y1; y++) {
    for (let z = Math.floor(cz - r); z <= Math.ceil(cz + r); z++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx;
        const dz = z - cz;
        if (dx * dx + dz * dz <= r2) {
          setV(g, x, y, z, painter, mat);
        }
      }
    }
  }
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y++) {
    for (let z = 0; z < g.dimZ; z++) {
      for (let x = 0; x < g.dimX; x++) {
        if (g.get(x, y, z) !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  const cx = (minX + maxX + 1) * 0.5;
  const cz = (minZ + maxZ + 1) * 0.5;
  return { minX, maxX, minY, maxY, minZ, maxZ, cx, cz };
}

function buildStonePedestalAndCrimsonPillar(g) {
  // 1) Stepped octagonal dressed-bluestone pedestal (y = 0..10)
  fillOctagonY(g, CX, CZ, 0, 4, 15, 6, P.stoneDark, 'ashlar');
  fillOctagonY(g, CX, CZ, 5, 5, 15, 6, P.stoneLight, 'ashlar');
  fillOctagonY(g, CX, CZ, 6, 9, 12, 5, P.stoneMid, 'ashlar');
  fillOctagonY(g, CX, CZ, 10, 10, 12, 5, P.stoneLight, 'ashlar');
  // Cast-iron bolted base flange (y = 11..13)
  fillCylY(g, CX, CZ, 11, 13, 11.2, P.ironDark, 'metal');
  for (let a = 0; a < 8; a++) {
    const ang = (a * Math.PI) / 4;
    setV(g, CX + Math.round(Math.cos(ang) * 10.2), 13, CZ + Math.round(Math.sin(ang) * 10.2), P.brassBright, 'metal');
  }

  // 2) Crimson Cast-Iron Cylindrical Postal Pillar (y = 14..68, r = 9.8)
  for (let y = 14; y <= 68; y++) {
    for (let z = CZ - 11; z <= CZ + 11; z++) {
      for (let x = CX - 11; x <= CX + 11; x++) {
        const dx = x - CX;
        const dz = z - CZ;
        const d2 = dx * dx + dz * dz;
        if (d2 <= 96) {
          // Subtle fluted crimson cast-iron ribs along outer perimeter
          const isRib = d2 >= 76 && (Math.abs(dx) === 4 || Math.abs(dz) === 4);
          const col = isRib ? P.crimsonBright : y < 22 ? P.crimsonDeep : P.crimsonRich;
          setV(g, x, y, z, col, 'glaze');
        }
      }
    }
  }

  // Gilded brass relief rings circling the pillar at y = 15..16, 43..44, 66..68
  for (const ry of [15, 43, 67]) {
    for (let z = CZ - 11; z <= CZ + 11; z++) {
      for (let x = CX - 11; x <= CX + 11; x++) {
        const dx = x - CX;
        const dz = z - CZ;
        const d2 = dx * dx + dz * dz;
        if (d2 >= 76 && d2 <= 108) {
          setV(g, x, ry, z, P.brassMid, 'metal');
          setV(g, x, ry + 1, z, P.brassBright, 'metal');
        }
      }
    }
  }

  // Front Recessed Mail-Drop Chute (正面投信口) at x = 28..40, y = 55..59, z = 36..39
  fillBox(g, 27, 54, 36, 41, 60, 38, P.brassMid, 'metal'); // brass surround bezel
  fillBox(g, 28, 54, 38, 40, 54, 39, P.brassBright, 'metal'); // lower rain lip
  clearBox(g, 29, 55, 36, 39, 58, 39); // genuine hollowed mail chute slot
  fillBox(g, 29, 55, 35, 39, 58, 35, P.ironDark, 'metal'); // dark interior backing
  // Corner of a cream envelope with red wax seal resting on the chute lip
  fillBox(g, 31, 55, 36, 36, 56, 38, P.parchment, 'fabric');
  setV(g, 34, 56, 38, P.waxSeal, 'glaze');

  // Embossed Gilded Postal-Horn & Crown Relief above mail slot (y = 61..66, z = 38)
  fillBox(g, 30, 62, 38, 38, 64, 38, P.brassBright, 'metal');
  setV(g, 34, 65, 38, P.brassBright, 'metal');
  setV(g, 32, 65, 38, P.brassMid, 'metal');
  setV(g, 36, 65, 38, P.brassMid, 'metal');
  setV(g, 34, 63, 38, P.crimsonDeep, 'glaze');

  // Engraved Brass Collection Timetable Plaque (铜牌时刻表) below mail slot (y = 46..52, z = 38)
  fillBox(g, 29, 46, 37, 39, 52, 38, P.brassDark, 'metal');
  fillBox(g, 30, 47, 38, 38, 51, 38, P.parchment, 'fabric');
  fillBox(g, 31, 50, 38, 37, 50, 38, P.inkDark, 'fabric');
  fillBox(g, 31, 48, 38, 36, 48, 38, P.inkDark, 'fabric');

  // Lower Locked Mail-Retrieval Door (下段取信锁门) at x = 28..40, y = 19..41, z = 36..38
  fillBox(g, 28, 19, 37, 40, 41, 38, P.ironDark, 'metal');
  fillBox(g, 29, 20, 38, 39, 40, 38, P.crimsonDeep, 'glaze');
  fillBox(g, 30, 21, 38, 38, 39, 38, P.crimsonRich, 'glaze');
  // Brass door frame trim, left hinges, and right keyhole handle
  fillBox(g, 29, 23, 38, 29, 25, 39, P.brassMid, 'metal');
  fillBox(g, 29, 35, 38, 29, 37, 39, P.brassMid, 'metal');
  fillBox(g, 37, 29, 38, 39, 32, 39, P.brassBright, 'metal');
  setV(g, 38, 30, 39, P.ironDark, 'metal');

  // Side Mini Express-Letter Writing Ledge (右肩寄信小搁板) at x = 43..49, y = 47..49, z = 24..32
  fillBox(g, 43, 48, 24, 49, 49, 32, P.oakWarm, 'timber');
  fillBox(g, 43, 47, 25, 47, 47, 31, P.ironDark, 'metal'); // wrought support bracket
  fillBox(g, 43, 45, 27, 45, 47, 29, P.ironDark, 'metal');
  // Wax-sealed dispatch letter resting on side ledge
  fillBox(g, 45, 50, 26, 48, 50, 30, P.parchment, 'fabric');
  setV(g, 46, 50, 28, P.waxSeal, 'glaze');
}

function buildShoulderPostalGlobeLamps(g) {
  // Symmetrical wrought-iron & brass shoulder arms at left (x: 12..25) and right (x: 43..56)
  for (const dir of [-1, 1]) {
    const startX = CX + dir * 10;
    const lampX = CX + dir * 20;
    const minX = Math.min(startX, lampX);
    const maxX = Math.max(startX, lampX);

    // Main horizontal wrought-iron arm at y = 67..69, z = 27..29
    fillBox(g, minX, 67, 27, maxX, 69, 29, P.ironDark, 'metal');
    // Curved scroll brace underneath arm (connecting back to pillar at y = 60..67)
    for (let i = 0; i <= 7; i++) {
      const bx = startX + dir * i;
      const by = 60 + i;
      fillBox(g, bx, by, 28, bx, by + 1, 28, P.ironMid, 'metal');
    }
    // Decorative brass collar at arm tip
    fillBox(g, lampX - 2, 70, 26, lampX + 2, 71, 30, P.brassDark, 'metal');
    fillBox(g, lampX - 2, 72, 26, lampX + 2, 72, 30, P.brassBright, 'metal');

    // Warm frosted postal globe core (emissive_glow, 4x4x4 voxels >= 2x2x2, visible 360 degrees)
    fillBox(g, lampX - 2, 73, 26, lampX + 2, 76, 30, P.lampWarm, 'emissive_glow');
    fillBox(g, lampX - 1, 74, 27, lampX + 1, 75, 29, P.lampCore, 'emissive_glow');

    // Brass globe cap & spire finial above lamp (y = 77..79)
    fillBox(g, lampX - 2, 77, 26, lampX + 2, 77, 30, P.brassMid, 'metal');
    fillBox(g, lampX - 1, 78, 27, lampX + 1, 78, 29, P.brassBright, 'metal');
    setV(g, lampX, 79, 28, P.brassBright, 'metal');
  }
}

function buildDovecoteLoftRoofAndDoves(g) {
  // 1) Flared octagonal oak & stone dovecote landing platform (y = 69..73)
  fillOctagonY(g, CX, CZ, 69, 70, 11, 4, P.ironDark, 'metal');
  fillOctagonY(g, CX, CZ, 71, 72, 13, 5, P.oakDark, 'timber');
  fillOctagonY(g, CX, CZ, 73, 73, 13, 5, P.oakWarm, 'timber');
  // Brass perimeter trim & projecting wooden perch rods (z = 41..43, x = 20..48)
  fillBox(g, 25, 73, 41, 43, 73, 42, P.oakDark, 'timber');
  fillBox(g, 21, 73, 27, 22, 73, 29, P.oakDark, 'timber');
  fillBox(g, 46, 73, 27, 47, 73, 29, P.oakDark, 'timber');

  // 2) Miniature octagonal timber dovecote house with 4 arched nesting cubbies (y = 74..90)
  fillOctagonY(g, CX, CZ, 74, 90, 8, 3, P.oakWarm, 'timber');
  // Hollow 4 arched nesting cubbies (front +Z, back -Z, left -X, right +X)
  clearBox(g, 32, 76, 33, 36, 83, 37);
  clearBox(g, 32, 76, 19, 36, 83, 23);
  clearBox(g, 25, 76, 26, 29, 83, 30);
  clearBox(g, 39, 76, 26, 43, 83, 30);
  // Dark interior cubby shadow backing
  fillBox(g, 32, 75, 26, 36, 84, 30, P.oakDark, 'timber');
  // Brass cornice trim & cubby arch lintels
  fillBox(g, 31, 84, 36, 37, 85, 36, P.brassBright, 'metal');
  fillBox(g, 31, 84, 20, 37, 85, 20, P.brassBright, 'metal');
  fillOctagonY(g, CX, CZ, 89, 90, 9, 3, P.oakDark, 'timber');

  // 3) Stepped Patinated Verdigris-Copper Conical Spire Roof (氧化铜尖顶, y = 91..108)
  for (let i = 0; i <= 17; i++) {
    const ry = 91 + i;
    const rad = Math.max(1.2, 11.8 - i * 0.62);
    const r2 = rad * rad;
    for (let z = Math.floor(CZ - rad); z <= Math.ceil(CZ + rad); z++) {
      for (let x = Math.floor(CX - rad); x <= Math.ceil(CX + rad); x++) {
        const dx = x - CX;
        const dz = z - CZ;
        const d2 = dx * dx + dz * dz;
        if (d2 <= r2) {
          const isSeam = Math.abs(dx) <= 0.6 || Math.abs(dz) <= 0.6;
          const col = isSeam
            ? P.bronzeSeam
            : i % 3 === 0
              ? P.verdigrisLight
              : i % 2 === 0
                ? P.verdigrisMid
                : P.verdigrisDark;
          setV(g, x, ry, z, col, 'metal');
        }
      }
    }
  }
  // Gilded brass weather-finial spire at peak (y = 108..112)
  fillBox(g, CX, 108, CZ, CX, 112, CZ, P.brassBright, 'metal');
  fillBox(g, CX - 1, 109, CZ, CX + 1, 110, CZ, P.brassMid, 'metal');
  setV(g, CX, 109, CZ - 1, P.brassMid, 'metal');
  setV(g, CX, 109, CZ + 1, P.brassMid, 'metal');

  // 4) Two Perched White Carrier Doves with Strapped Brass Message Cylinders (两只绑信筒白鸽)
  // Dove 1: Front-left landing deck (grounded solidly at y = 74, x = 25..29, z = 36..40)
  setV(g, 27, 74, 38, P.doveFoot, 'plaster');
  setV(g, 28, 74, 38, P.doveFoot, 'plaster');
  fillBox(g, 26, 75, 37, 29, 77, 39, P.doveWhite, 'feather'); // plump dove body
  fillBox(g, 26, 76, 36, 28, 77, 37, P.doveSilver, 'feather'); // folded tail & wing tips
  fillBox(g, 27, 78, 38, 28, 79, 39, P.doveWhite, 'feather'); // head
  setV(g, 27, 78, 40, P.doveBeak, 'plaster'); // golden beak facing outward
  setV(g, 26, 79, 39, P.doveEye, 'glaze');
  // Miniature brass message cylinder strapped to Dove 1's leg/chest
  fillBox(g, 28, 74, 39, 29, 75, 39, P.brassBright, 'metal');
  setV(g, 29, 75, 39, P.waxSeal, 'glaze');

  // Dove 2: Front-right landing deck (grounded solidly at y = 74, x = 39..43, z = 36..40)
  setV(g, 40, 74, 38, P.doveFoot, 'plaster');
  setV(g, 41, 74, 38, P.doveFoot, 'plaster');
  fillBox(g, 39, 75, 37, 42, 77, 39, P.doveWhite, 'feather');
  fillBox(g, 41, 76, 36, 43, 77, 37, P.doveSilver, 'feather');
  fillBox(g, 39, 78, 38, 41, 79, 39, P.doveWhite, 'feather');
  setV(g, 39, 78, 40, P.doveBeak, 'plaster');
  setV(g, 41, 79, 39, P.doveEye, 'glaze');
  // Miniature brass message cylinder strapped to Dove 2
  fillBox(g, 39, 74, 39, 40, 75, 39, P.brassBright, 'metal');
  setV(g, 39, 75, 39, P.waxSeal, 'glaze');
}

function buildKineticSubNode(name, subGrid, pivotObj, lodLevel, opts = {}) {
  const { alignY = 'center', alignX = 'center', alignZ = 'center' } = opts;
  const subHandle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
    roughness: 0.34,
    metalness: 0.78,
  });
  const buffers = subHandle.object3D?.buffers ?? [];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      if (pos[i] < minX) minX = pos[i];
      if (pos[i] > maxX) maxX = pos[i];
      if (pos[i + 1] < minY) minY = pos[i + 1];
      if (pos[i + 1] > maxY) maxY = pos[i + 1];
      if (pos[i + 2] < minZ) minZ = pos[i + 2];
      if (pos[i + 2] > maxZ) maxZ = pos[i + 2];
    }
  }
  const ox = Number.isFinite(minX) ? (alignX === 'right' ? maxX : alignX === 'left' ? minX : (minX + maxX) * 0.5) : 0;
  const oy = Number.isFinite(minY) ? (alignY === 'top' ? maxY : alignY === 'center' ? (minY + maxY) * 0.5 : minY) : 0;
  const oz = Number.isFinite(minZ) ? (alignZ === 'front' ? maxZ : alignZ === 'back' ? minZ : (minZ + maxZ) * 0.5) : 0;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] = r4(pos[i] - ox);
      pos[i + 1] = r4(pos[i + 1] - oy);
      pos[i + 2] = r4(pos[i + 2] - oz);
    }
    if (!buf.materialKey) buf.materialKey = 'standard';
    buf.name = buf.materialKey;
  }
  return {
    name,
    isBone: true,
    position: { x: pivotObj.x, y: pivotObj.y, z: pivotObj.z },
    pivot: [pivotObj.x, pivotObj.y, pivotObj.z],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers,
    children: [],
  };
}

function buildMailSlotFlapGrid() {
  // Hinged brass rain-shield mail-slot flap (top-aligned to pivot along X)
  const sg = new VoxelCraftGrid(14, 6, 4, { voxelSizeMeters: VS });
  // Top hinge rod along X
  fillBox(sg, 1, 4, 1, 12, 5, 2, P.brassDark, 'metal');
  // Main hinged brass flap plate hanging down over the slot
  fillBox(sg, 2, 1, 2, 11, 4, 3, P.brassBright, 'metal');
  // Raised lower finger-lift lip
  fillBox(sg, 4, 1, 3, 9, 2, 3, P.brassMid, 'metal');
  return sg;
}

export function build(id = entryId, ctx = {}) {
  const realCtx = typeof id === 'object' && id !== null ? id : ctx;
  const realId = typeof id === 'string' ? id : entryId;
  const lodLevel = realCtx?.lodLevel ?? realCtx?.lod ?? 0;

  const g = grid(W, H, D, VS);
  buildStonePedestalAndCrimsonPillar(g);
  buildShoulderPostalGlobeLamps(g);
  buildDovecoteLoftRoofAndDoves(g);

  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx - occ.cx) * VS);
  const toY = (vy) => r4((vy - occ.minY) * VS);
  const toZ = (vz) => r4((vz - occ.cz) * VS);

  // 4 frosted glass panes enclosing the front & back faces of both shoulder postal globe lamps
  const lampY = toY(74.5);
  const paneSize = r4(5.4 * VS);
  const glassPanes = Object.freeze([
    Object.freeze({
      id: 'postal_globe_left_front',
      position: Object.freeze([toX(14), lampY, toZ(30.6)]),
      size: Object.freeze([paneSize, paneSize]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xfff3d4,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'postal_globe_left_back',
      position: Object.freeze([toX(14), lampY, toZ(25.4)]),
      size: Object.freeze([paneSize, paneSize]),
      rotation: Object.freeze([0, r4(Math.PI), 0]),
      tint: 0xfff3d4,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'postal_globe_right_front',
      position: Object.freeze([toX(54), lampY, toZ(30.6)]),
      size: Object.freeze([paneSize, paneSize]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xfff3d4,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'postal_globe_right_back',
      position: Object.freeze([toX(54), lampY, toZ(25.4)]),
      size: Object.freeze([paneSize, paneSize]),
      rotation: Object.freeze([0, r4(Math.PI), 0]),
      tint: 0xfff3d4,
      opacity: 0.34,
    }),
  ]);

  const flapPivotObj = {
    x: toX(FLAP_PIVOT[0]),
    y: toY(FLAP_PIVOT[1]),
    z: toZ(FLAP_PIVOT[2]),
  };

  const resolvedKineticParts = Object.freeze([
    Object.freeze({
      ...kineticParts[0],
      pivot: Object.freeze([flapPivotObj.x, flapPivotObj.y, flapPivotObj.z]),
    }),
  ]);

  realCtx?.inspectGrid?.(g, 'root');
  const handle = finish(realId, g, { ...realCtx, lodLevel }, {
    roughness: 0.42,
    metalness: 0.52,
    groundOffsetY: 0,
    spec,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    kineticParts: resolvedKineticParts,
  });

  const flapNode = buildKineticSubNode(FLAP_NODE, buildMailSlotFlapGrid(), flapPivotObj, lodLevel, {
    alignX: 'center',
    alignY: 'top',
    alignZ: 'back',
  });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    flapNode,
  ];
  const prevGetByName = handle.object3D.getObjectByName?.bind(handle.object3D);
  handle.object3D.getObjectByName = (targetName) => {
    if (targetName === FLAP_NODE) return flapNode;
    return prevGetByName ? prevGetByName(targetName) : null;
  };

  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});
