import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_str_star_refraction_plinth';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 192;
const H = 192;
const D = 192;

const A = 28;
const B = 164;
const C = 28;
const D_WALL = 164;
const MID_X = 96;
const MID_Z = 96;

const FLOOR_Y = 22;
const MID_Y = 58;
const PLATE = 94;

const PALETTE = Object.freeze({
  nightSlateDark: 0x1d2336,
  nightSlateMid: 0x2f3954,
  nightSlateLight: paint('ashlar', 0x4b587a),
  starMarbleMid: 0xa6b0c2,
  starMarbleLight: paint('ashlar', 0xd0d8e6),
  starMarbleIvory: 0xebeef5,
  bronzeDark: paint('metal', 0x6b532b),
  bronzeBright: paint('metal', 0xd9ae52),
  gildedTrim: paint('metal', 0xf0c969),
  clothDeepBlue: 0x192852,
  clothRoyalBlue: 0x2b4580,
  clothGoldTrim: 0xdbb356,
  clothShade: 0x262e42,
  lampStarCore: 0x85ecff,
  lampPrismGold: 0xffe494,
  lampPrismViolet: 0xb299ff,
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_Y,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'star_refraction_plinth',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  style: 'deepwell_secret_octagonal_astronomical_refraction_sanctuary',
  features: Object.freeze([
    'octagonal_astronomical_plinth_four_way_steps_and_mirror_piers_grounded_to_gy0',
    'central_bronze_orbital_cradle_and_starlight_refraction_prism_plinth',
    'octagonal_buttressed_arched_colonnade_and_four_cardinal_portals',
    'openwork_skylight_dome_with_bronze_astrolabe_finial_spire',
    'deep_blue_gold_trimmed_astronomical_banners_and_shade_drapes',
    'tall_arched_pass_through_real_glass_prism_windows_and_dome_skylights',
    'star_core_refraction_crystal_lamps_and_floor_embedded_star_markers',
    'central_star_plinth_hall_and_annular_observation_gallery',
  ]),
});

export const interiorMeta = Object.freeze({
  id: entryId,
  stories: 1,
  storyHeightsMeters: Object.freeze([+((PLATE - FLOOR_Y) * VS).toFixed(4)]),
  floorElevationMeters: Object.freeze([+((FLOOR_Y - GRADE) * VS).toFixed(4)]),
  plan: facadePlan,
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_star_plinth_hall',
      name: 'Central Star Plinth Hall',
      story: 0,
      boundsCells: Object.freeze({
        minX: MID_X - 28,
        maxX: MID_X + 28,
        minY: FLOOR_Y + 1,
        maxY: PLATE - 2,
        minZ: MID_Z - 28,
        maxZ: MID_Z + 28,
      }),
      walkable: true,
    }),
    Object.freeze({
      id: 'annular_observation_gallery',
      name: 'Annular Observation Gallery',
      story: 0,
      boundsCells: Object.freeze({
        minX: A + 5,
        maxX: B - 5,
        minY: FLOOR_Y + 1,
        maxY: PLATE - 2,
        minZ: C + 5,
        maxZ: D_WALL - 5,
      }),
      walkable: true,
    }),
  ]),
});

const KINETIC_METADATA = Object.freeze({
  mode: 'static_voxel_representation',
  refractionCradleAndRings: Object.freeze([
    Object.freeze({ id: 'prism_cradle_inner', centerY: FLOOR_Y + 34, radiusCells: 14, material: 'bronze' }),
    Object.freeze({ id: 'orbital_ring_outer', centerY: FLOOR_Y + 38, radiusCells: 18, material: 'bronze' }),
    Object.freeze({ id: 'spire_astrolabe_rings', centerY: 166, radiusCells: 12, material: 'bronze' }),
  ]),
});

function measureOccupiedCenter(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const cells = g.cells;
  const dimX = g.dimX;
  const dimY = g.dimY;
  const dimZ = g.dimZ;
  const strideZ = dimX * dimY;
  for (let z = 0; z < dimZ; z++) {
    const zOff = z * strideZ;
    for (let y = 0; y < dimY; y++) {
      const yOff = zOff + y * dimX;
      for (let x = 0; x < dimX; x++) {
        if (cells[yOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function shiftHandleY(handle, shiftY) {
  if (!handle || !handle.object3D || !Array.isArray(handle.object3D.buffers)) return handle;
  const touchedBounds = new Set();
  const shiftBox = (box) => {
    if (!box || touchedBounds.has(box)) return;
    touchedBounds.add(box);
    if (box.min && typeof box.min.y === 'number') {
      box.min.y = +(box.min.y + shiftY).toFixed(6);
    }
    if (box.max && typeof box.max.y === 'number') {
      box.max.y = +(box.max.y + shiftY).toFixed(6);
    }
  };
  for (const buf of handle.object3D.buffers) {
    const pos = buf && buf.positions;
    if (pos) {
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += shiftY;
      }
    }
    if (buf && buf.bounds) shiftBox(buf.bounds);
  }
  if (handle.object3D.bounds) shiftBox(handle.object3D.bounds);
  if (handle.bounds) shiftBox(handle.bounds);
  handle.groundOffsetY = 0;
  return handle;
}

function buildRefractionLamp(g, cx, cy, cz, color) {
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 1, cz + 2, PALETTE.bronzeBright, 'metal');
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 5, cz + 2, PALETTE.bronzeBright, 'metal');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(cx + dx, cy - 1, cz + dz, cx + dx, cy + 4, cz + dz, PALETTE.bronzeDark, 'metal');
    }
  }
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 3, cz + 1, color, 'emissive_lamp');
}

function carvePrismWindowZ(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clear(wx - halfW, wy - halfH, wz - 5, wx + halfW, wy + halfH, wz + 5);
  g.box(wx - halfW - 2, wy - halfH - 2, wz - 3, wx + halfW + 2, wy - halfH - 1, wz + 3, PALETTE.starMarbleIvory, 'ashlar');
  g.box(wx - halfW - 3, wy - halfH - 3, wz + outDir * 2, wx + halfW + 3, wy - halfH - 2, wz + outDir * 5, PALETTE.nightSlateLight, 'ashlar');
  g.box(wx - halfW - 2, wy + halfH + 1, wz - 3, wx + halfW + 2, wy + halfH + 3, wz + 3, PALETTE.bronzeBright, 'metal');
  g.box(wx - halfW, wy + halfH + 3, wz + outDir * 2, wx + halfW, wy + halfH + 5, wz + outDir * 5, PALETTE.gildedTrim, 'metal');
  g.box(wx - halfW - 2, wy - halfH, wz - 3, wx - halfW - 1, wy + halfH, wz + 3, PALETTE.nightSlateLight, 'ashlar');
  g.box(wx + halfW + 1, wy - halfH, wz - 3, wx + halfW + 2, wy + halfH, wz + 3, PALETTE.nightSlateLight, 'ashlar');
  g.box(wx, wy - halfH, wz - 1, wx, wy + halfH, wz + 1, PALETTE.bronzeBright, 'metal');
  g.box(wx - halfW, wy, wz - 1, wx + halfW, wy, wz + 1, PALETTE.bronzeBright, 'metal');

  paneRecords.push({
    x: wx,
    y: wy,
    z: wz,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: 0,
    tint: 0xd4f2ff,
  });
}

function carvePrismWindowX(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clear(wx - 5, wy - halfH, wz - halfW, wx + 5, wy + halfH, wz + halfW);
  g.box(wx - 3, wy - halfH - 2, wz - halfW - 2, wx + 3, wy - halfH - 1, wz + halfW + 2, PALETTE.starMarbleIvory, 'ashlar');
  g.box(wx + outDir * 2, wy - halfH - 3, wz - halfW - 3, wx + outDir * 5, wy - halfH - 2, wz + halfW + 3, PALETTE.nightSlateLight, 'ashlar');
  g.box(wx - 3, wy + halfH + 1, wz - halfW - 2, wx + 3, wy + halfH + 3, wz + halfW + 2, PALETTE.bronzeBright, 'metal');
  g.box(wx + outDir * 2, wy + halfH + 3, wz - halfW, wx + outDir * 5, wy + halfH + 5, wz + halfW, PALETTE.gildedTrim, 'metal');
  g.box(wx - 3, wy - halfH, wz - halfW - 2, wx + 3, wy + halfH, wz - halfW - 1, PALETTE.nightSlateLight, 'ashlar');
  g.box(wx - 3, wy - halfH, wz + halfW + 1, wx + 3, wy + halfH, wz + halfW + 2, PALETTE.nightSlateLight, 'ashlar');
  g.box(wx - 1, wy - halfH, wz, wx + 1, wy + halfH, wz, PALETTE.bronzeBright, 'metal');
  g.box(wx - 1, wy, wz - halfW, wx + 1, wy, wz + halfW, PALETTE.bronzeBright, 'metal');

  paneRecords.push({
    x: wx,
    y: wy,
    z: wz,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: Math.PI * 0.5,
    tint: 0xd4f2ff,
  });
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'star_refraction_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.25 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5625, z: 3.9375 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.25 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'star_refraction_observation',
      kind: 'station',
      domain: 'observatory',
      socket: 'star_refraction_station',
      at: Object.freeze([0, 0.5625, 3.9375]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.8126,10.6875,10.8126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0.5625,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_star_stone","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"central_star_plinth_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":1.75,"hz":1.75,"floorY":0.5625,"ceiling":4.3125},{"roomId":"annular_observation_gallery","floorId":0,"kind":"gallery","x":0,"z":2.8438,"hx":3.9375,"hz":1.0938,"floorY":0.5625,"ceiling":4.3125}],"connectors":[{"id":"plinth_gallery_link","kind":"archway","from":"central_star_plinth_hall","to":"annular_observation_gallery","points":[[0,0.5625,1.5],[0,0.5625,2]]}],"targets":[{"id":"star_plinth_focus","kind":"room","at":[0,0.5625,0]},{"id":"observation_gallery_focus","kind":"room","at":[0,0.5625,2.8438]}],"parts":[{"id":"finish_trim","roomId":"central_star_plinth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"central_star_plinth_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":1.75,"hz":1.75,"floorY":0.5625,"ceiling":4.3125},{"roomId":"annular_observation_gallery","floorId":0,"kind":"gallery","x":0,"z":-2.8438,"hx":3.9375,"hz":1.0938,"floorY":0.5625,"ceiling":4.3125}],"connectors":[{"id":"plinth_gallery_link_alt","kind":"archway","from":"central_star_plinth_hall","to":"annular_observation_gallery","points":[[0,0.5625,-1.5],[0,0.5625,-2]]}],"targets":[{"id":"star_plinth_focus","kind":"room","at":[0,0.5625,0]},{"id":"observation_gallery_focus","kind":"room","at":[0,0.5625,-2.8438]}],"parts":[{"id":"finish_trim","roomId":"central_star_plinth_hall"}]},{"id":"trim_star_stone","kind":"wall","material":"ashlar"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel) === 1;
  const g = grid(W, H, D, VS);
  const paneRecords = [];
  const clothRecords = [];

  // 1. Octagonal Astronomical Stone Plinth & Four-Way Approach Steps (gy = 0)
  g.box(A - 10, 0, C - 10, B + 10, GRADE, D_WALL + 10, PALETTE.nightSlateDark, 'ashlar');
  g.box(A - 8, GRADE + 1, C - 8, B + 8, FLOOR_Y - 4, D_WALL + 8, PALETTE.nightSlateMid, 'ashlar');
  g.box(A - 6, FLOOR_Y - 3, C - 6, B + 6, FLOOR_Y - 1, D_WALL + 6, PALETTE.starMarbleLight, 'ashlar');
  g.box(A - 7, FLOOR_Y - 1, C - 7, B + 7, FLOOR_Y, D_WALL + 7, PALETTE.starMarbleIvory, 'ashlar');

  // Four-way cardinal stone stairs grounded to gy = 0
  for (let s = 0; s < 5; s++) {
    const syTop = FLOOR_Y - s * 4;
    const off = 8 + s * 2;
    const col = s % 2 === 0 ? PALETTE.starMarbleLight : PALETTE.starMarbleIvory;
    g.box(MID_X - 16, 0, D_WALL + off, MID_X + 16, Math.max(2, syTop), D_WALL + off + 2, col, 'ashlar');
    g.box(MID_X - 16, 0, C - off - 2, MID_X + 16, Math.max(2, syTop), C - off, col, 'ashlar');
    g.box(A - off - 2, 0, MID_Z - 16, A - off, Math.max(2, syTop), MID_Z + 16, col, 'ashlar');
    g.box(B + off, 0, MID_Z - 16, B + off + 2, Math.max(2, syTop), MID_Z + 16, col, 'ashlar');
  }

  // Floor-embedded bronze orbital track & 8 star-marker floor lamps (emissive_lamp) in annular gallery
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const fx = Math.round(MID_X + Math.cos(rad) * 42);
    const fz = Math.round(MID_Z + Math.sin(rad) * 42);
    g.box(fx - 1, FLOOR_Y, fz - 1, fx + 1, FLOOR_Y, fz + 1, PALETTE.bronzeBright, 'metal');
  }
  for (let k = 0; k < 8; k++) {
    const ang = (k * Math.PI) / 4;
    const sx = Math.round(MID_X + Math.cos(ang) * 42);
    const sz = Math.round(MID_Z + Math.sin(ang) * 42);
    const sCol = k % 2 === 0 ? PALETTE.lampStarCore : PALETTE.lampPrismGold;
    g.box(sx - 2, FLOOR_Y, sz - 2, sx + 2, FLOOR_Y, sz + 2, sCol, 'emissive_lamp');
  }

  // 2. Central Bronze Orbital Plinth & Starlight Refraction Prism Altar (gy = 0..FLOOR_Y + 58)
  // Grounded stepped octagonal stone & bronze base
  g.box(MID_X - 18, 0, MID_Z - 18, MID_X + 18, FLOOR_Y + 5, MID_Z + 18, PALETTE.nightSlateDark, 'ashlar');
  g.box(MID_X - 14, FLOOR_Y + 5, MID_Z - 14, MID_X + 14, FLOOR_Y + 10, MID_Z + 14, PALETTE.starMarbleIvory, 'ashlar');
  g.box(MID_X - 15, FLOOR_Y + 9, MID_Z - 15, MID_X + 15, FLOOR_Y + 11, MID_Z + 15, PALETTE.bronzeBright, 'metal');

  // Four bronze prism-cradle support arms rising from the plinth
  for (const [dx, dz] of [
    [-9, -9],
    [9, -9],
    [-9, 9],
    [9, 9],
  ]) {
    g.box(MID_X + dx - 2, FLOOR_Y + 11, MID_Z + dz - 2, MID_X + dx + 2, FLOOR_Y + 26, MID_Z + dz + 2, PALETTE.bronzeDark, 'metal');
    g.box(MID_X + dx - 1, FLOOR_Y + 26, MID_Z + dz - 1, MID_X + dx + 1, FLOOR_Y + 34, MID_Z + dz + 1, PALETTE.gildedTrim, 'metal');
  }
  // Faceted octahedral Starlight Refraction Prism Core centered at (MID_X, FLOOR_Y + 34, MID_Z)
  const PRISM_Y = FLOOR_Y + 34;
  for (let dy = -12; dy <= 12; dy += 2) {
    const r = Math.max(2, Math.round(10 * (1 - Math.abs(dy) / 13)));
    const pCol = dy === 0 ? PALETTE.lampStarCore : Math.abs(dy) <= 4 ? PALETTE.lampPrismGold : PALETTE.lampPrismViolet;
    g.box(MID_X - r, PRISM_Y + dy, MID_Z - r, MID_X + r, PRISM_Y + dy + 1, MID_Z + r, pCol, 'emissive_lamp');
  }
  // Two Static Concentric Bronze Star-Orbit Rings encircling the refraction prism
  for (let deg = 0; deg < 360; deg += 10) {
    const rad = (deg * Math.PI) / 180;
    const rx1 = Math.round(MID_X + Math.cos(rad) * 16);
    const rz1 = Math.round(MID_Z + Math.sin(rad) * 16);
    const ry1 = Math.round(PRISM_Y + Math.sin(rad) * 6);
    g.box(rx1 - 1, ry1 - 1, rz1 - 1, rx1 + 1, ry1 + 1, rz1 + 1, PALETTE.bronzeBright, 'metal');

    const rx2 = Math.round(MID_X + Math.cos(rad) * 19);
    const rz2 = Math.round(MID_Z + Math.sin(rad) * 19);
    const ry2 = Math.round(PRISM_Y - Math.cos(rad) * 7);
    g.box(rx2 - 1, ry2 - 1, rz2 - 1, rx2 + 1, ry2 + 1, rz2 + 1, PALETTE.gildedTrim, 'metal');
  }

  // 3. Perimeter Octagonal-Buttressed Arched Colonnade Walls (FLOOR_Y..PLATE)
  g.box(A, FLOOR_Y, C, B, PLATE, C + 3, PALETTE.nightSlateMid, 'ashlar');
  g.box(A, FLOOR_Y, D_WALL - 3, B, PLATE, D_WALL, PALETTE.nightSlateMid, 'ashlar');
  g.box(A, FLOOR_Y, C, A + 3, PLATE, D_WALL, PALETTE.nightSlateMid, 'ashlar');
  g.box(B - 3, FLOOR_Y, C, B, PLATE, D_WALL, PALETTE.nightSlateMid, 'ashlar');

  // Horizontal star-marble dado, bronze orbital frieze & ivory cornice moldings around all 4 facades
  for (const [bandY, bandCol, mat] of [
    [FLOOR_Y + 12, PALETTE.starMarbleLight, 'ashlar'],
    [MID_Y, PALETTE.bronzeBright, 'metal'],
    [PLATE - 3, PALETTE.starMarbleIvory, 'ashlar'],
  ]) {
    g.box(A - 3, bandY, C - 3, B + 3, bandY + 2, C + 1, bandCol, mat);
    g.box(A - 3, bandY, D_WALL - 1, B + 3, bandY + 2, D_WALL + 3, bandCol, mat);
    g.box(A - 3, bandY, C - 3, A + 1, bandY + 2, D_WALL + 3, bandCol, mat);
    g.box(B - 1, bandY, C - 3, B + 3, bandY + 2, D_WALL + 3, bandCol, mat);
  }

  // Outer refraction-mirror buttress piers grounded to gy = 0 on all 4 facades
  for (const px of [A + 20, A + 42, MID_X - 18, MID_X + 18, B - 42, B - 20]) {
    g.box(px - 2, 0, D_WALL - 1, px + 2, FLOOR_Y + 8, D_WALL + 5, PALETTE.nightSlateDark, 'ashlar');
    g.box(px - 2, FLOOR_Y + 8, D_WALL - 1, px + 2, PLATE, D_WALL + 3, PALETTE.starMarbleIvory, 'ashlar');
    g.box(px - 2, 0, C - 5, px + 2, FLOOR_Y + 8, C + 1, PALETTE.nightSlateDark, 'ashlar');
    g.box(px - 2, FLOOR_Y + 8, C - 3, px + 2, PLATE, C + 1, PALETTE.starMarbleIvory, 'ashlar');
  }
  for (const pz of [C + 20, C + 42, MID_Z - 18, MID_Z + 18, D_WALL - 42, D_WALL - 20]) {
    g.box(A - 5, 0, pz - 2, A + 1, FLOOR_Y + 8, pz + 2, PALETTE.nightSlateDark, 'ashlar');
    g.box(A - 3, FLOOR_Y + 8, pz - 2, A + 1, PLATE, pz + 2, PALETTE.starMarbleIvory, 'ashlar');
    g.box(B - 1, 0, pz - 2, B + 5, FLOOR_Y + 8, pz + 2, PALETTE.nightSlateDark, 'ashlar');
    g.box(B - 1, FLOOR_Y + 8, pz - 2, B + 3, PLATE, pz + 2, PALETTE.starMarbleIvory, 'ashlar');
  }
  // Heavy grounded corner astronomical piers with bronze capitals
  for (const [cx, cz] of [
    [A, C],
    [B, C],
    [A, D_WALL],
    [B, D_WALL],
  ]) {
    g.box(cx - 5, 0, cz - 5, cx + 5, FLOOR_Y + 10, cz + 5, PALETTE.nightSlateDark, 'ashlar');
    g.box(cx - 4, FLOOR_Y + 10, cz - 4, cx + 4, PLATE + 2, cz + 4, PALETTE.starMarbleIvory, 'ashlar');
    g.box(cx - 5, PLATE - 5, cz - 5, cx + 5, PLATE - 2, cz + 5, PALETTE.bronzeBright, 'metal');
  }

  // 4. Four Cardinal Arched Portals using wallFrame + steppedPier + archRing
  const DOOR_HW = 12;
  const DOOR_SPRING = FLOOR_Y + 28;
  const DOOR_TOP = DOOR_SPRING + DOOR_HW;
  for (const [faceName, planeZ] of [
    ['front', D_WALL],
    ['rear', C],
  ]) {
    const stamp = (s => (u0, v0, d0, u1, v1, d1, col, key) => s(u0, v0, d0, u1, v1, d1, col, key ?? 'ashlar'))(wallFrame(g, faceName, planeZ));
    g.clear(MID_X - DOOR_HW, FLOOR_Y + 1, planeZ - 5, MID_X + DOOR_HW, DOOR_TOP, planeZ + 5);
    steppedPier(stamp, {
      center: MID_X - DOOR_HW - 2,
      base: FLOOR_Y,
      spring: DOOR_SPRING,
      half: 2,
      stone: PALETTE.starMarbleLight,
      trim: PALETTE.starMarbleIvory,
    });
    steppedPier(stamp, {
      center: MID_X + DOOR_HW + 2,
      base: FLOOR_Y,
      spring: DOOR_SPRING,
      half: 2,
      stone: PALETTE.starMarbleLight,
      trim: PALETTE.starMarbleIvory,
    });
    archRing(stamp, {
      center: MID_X,
      spring: DOOR_SPRING,
      radius: DOOR_HW,
      thickness: 4,
      depth: 4,
      stone: PALETTE.starMarbleIvory,
      joint: PALETTE.nightSlateLight,
      key: PALETTE.gildedTrim,
    });
  }
  for (const [faceName, planeX] of [
    ['left', A],
    ['right', B],
  ]) {
    const stamp = (s => (u0, v0, d0, u1, v1, d1, col, key) => s(u0, v0, d0, u1, v1, d1, col, key ?? 'ashlar'))(wallFrame(g, faceName, planeX));
    g.clear(planeX - 5, FLOOR_Y + 1, MID_Z - DOOR_HW, planeX + 5, DOOR_TOP, MID_Z + DOOR_HW);
    steppedPier(stamp, {
      center: MID_Z - DOOR_HW - 2,
      base: FLOOR_Y,
      spring: DOOR_SPRING,
      half: 2,
      stone: PALETTE.starMarbleLight,
      trim: PALETTE.starMarbleIvory,
    });
    steppedPier(stamp, {
      center: MID_Z + DOOR_HW + 2,
      base: FLOOR_Y,
      spring: DOOR_SPRING,
      half: 2,
      stone: PALETTE.starMarbleLight,
      trim: PALETTE.starMarbleIvory,
    });
    archRing(stamp, {
      center: MID_Z,
      spring: DOOR_SPRING,
      radius: DOOR_HW,
      thickness: 4,
      depth: 4,
      stone: PALETTE.starMarbleIvory,
      joint: PALETTE.nightSlateLight,
      key: PALETTE.gildedTrim,
    });
  }

  // 5. Tall Arched Pass-Through Real Glass Prism Windows on All 4 Facades (20 wall panes)
  // Front facade (5 panes)
  carvePrismWindowZ(g, A + 31, FLOOR_Y + 24, D_WALL, 6, 9, 1, paneRecords);
  carvePrismWindowZ(g, B - 31, FLOOR_Y + 24, D_WALL, 6, 9, 1, paneRecords);
  carvePrismWindowZ(g, A + 31, PLATE - 15, D_WALL, 5, 6, 1, paneRecords);
  carvePrismWindowZ(g, B - 31, PLATE - 15, D_WALL, 5, 6, 1, paneRecords);
  carvePrismWindowZ(g, MID_X, PLATE - 12, D_WALL, 6, 5, 1, paneRecords);
  // Rear facade (5 panes)
  carvePrismWindowZ(g, A + 31, FLOOR_Y + 24, C, 6, 9, -1, paneRecords);
  carvePrismWindowZ(g, B - 31, FLOOR_Y + 24, C, 6, 9, -1, paneRecords);
  carvePrismWindowZ(g, A + 31, PLATE - 15, C, 5, 6, -1, paneRecords);
  carvePrismWindowZ(g, B - 31, PLATE - 15, C, 5, 6, -1, paneRecords);
  carvePrismWindowZ(g, MID_X, PLATE - 12, C, 6, 5, -1, paneRecords);
  // Left facade (5 panes)
  carvePrismWindowX(g, A, FLOOR_Y + 24, C + 31, 6, 9, -1, paneRecords);
  carvePrismWindowX(g, A, FLOOR_Y + 24, D_WALL - 31, 6, 9, -1, paneRecords);
  carvePrismWindowX(g, A, PLATE - 15, C + 31, 5, 6, -1, paneRecords);
  carvePrismWindowX(g, A, PLATE - 15, D_WALL - 31, 5, 6, -1, paneRecords);
  carvePrismWindowX(g, A, PLATE - 12, MID_Z, 6, 5, -1, paneRecords);
  // Right facade (5 panes)
  carvePrismWindowX(g, B, FLOOR_Y + 24, C + 31, 6, 9, 1, paneRecords);
  carvePrismWindowX(g, B, FLOOR_Y + 24, D_WALL - 31, 6, 9, 1, paneRecords);
  carvePrismWindowX(g, B, PLATE - 15, C + 31, 5, 6, 1, paneRecords);
  carvePrismWindowX(g, B, PLATE - 15, D_WALL - 31, 5, 6, 1, paneRecords);
  carvePrismWindowX(g, B, PLATE - 12, MID_Z, 6, 5, 1, paneRecords);

  // 6. Openwork Skylight Dome & Bronze Astrolabe Finial Spire (PLATE..184) + 8 Skylight Glass Panes
  const EAVE_SPAN = Math.floor((B - A) * 0.5) + 10; // 78
  for (let step = 0; step <= 10; step += 2) {
    const ry = PLATE + step;
    const hw = EAVE_SPAN - step * 2;
    const col = step % 4 === 0 ? PALETTE.starMarbleIvory : PALETTE.nightSlateDark;
    g.box(MID_X - hw, ry, MID_Z - hw, MID_X + hw, ry + 2, MID_Z + hw, col, 'ashlar');
    g.clear(MID_X - hw + 5, ry, MID_Z - hw + 5, MID_X + hw - 5, ry + 2, MID_Z + hw - 5);
  }

  // 8 Openwork Skylight Dome Ribs curving from PLATE + 10 (104) to oculus drum (148)
  const DOME_Y0 = PLATE + 10; // 104
  const DOME_H = 44;
  const DOME_R0 = 64;
  const DOME_R1 = 18;
  for (let s = 0; s <= DOME_H; s += 2) {
    const t = s / DOME_H;
    const r = Math.round(DOME_R1 + (DOME_R0 - DOME_R1) * Math.sqrt(Math.max(0, 1 - t * t)));
    const ry = DOME_Y0 + s;
    for (let k = 0; k < 8; k++) {
      const ang = (k * Math.PI) / 4;
      const rx = Math.round(MID_X + Math.cos(ang) * r);
      const rz = Math.round(MID_Z + Math.sin(ang) * r);
      const rCol = k % 2 === 0 ? PALETTE.bronzeBright : PALETTE.starMarbleIvory;
      const mat = k % 2 === 0 ? 'metal' : 'ashlar';
      g.box(rx - 2, ry, rz - 2, rx + 2, ry + 2, rz + 2, rCol, mat);
    }
    if (s === 14 || s === 28 || s === DOME_H) {
      for (let deg = 0; deg < 360; deg += 6) {
        const rad = (deg * Math.PI) / 180;
        const rx = Math.round(MID_X + Math.cos(rad) * r);
        const rz = Math.round(MID_Z + Math.sin(rad) * r);
        g.box(rx - 1, ry, rz - 1, rx + 1, ry + 2, rz + 1, PALETTE.bronzeBright, 'metal');
      }
    }
  }
  // 4 Lower dome clerestory skylight glass panes + 4 upper oculus lantern skylight panes = 8 skylight panes
  paneRecords.push({ x: MID_X, y: DOME_Y0 + 18, z: MID_Z + 54, w: +(18 * VS).toFixed(4), h: +(12 * VS).toFixed(4), rotY: 0, tint: 0xd4f2ff });
  paneRecords.push({ x: MID_X, y: DOME_Y0 + 18, z: MID_Z - 54, w: +(18 * VS).toFixed(4), h: +(12 * VS).toFixed(4), rotY: 0, tint: 0xd4f2ff });
  paneRecords.push({ x: MID_X - 54, y: DOME_Y0 + 18, z: MID_Z, w: +(18 * VS).toFixed(4), h: +(12 * VS).toFixed(4), rotY: Math.PI * 0.5, tint: 0xd4f2ff });
  paneRecords.push({ x: MID_X + 54, y: DOME_Y0 + 18, z: MID_Z, w: +(18 * VS).toFixed(4), h: +(12 * VS).toFixed(4), rotY: Math.PI * 0.5, tint: 0xd4f2ff });

  paneRecords.push({ x: MID_X, y: DOME_Y0 + 36, z: MID_Z + 32, w: +(14 * VS).toFixed(4), h: +(10 * VS).toFixed(4), rotY: 0, tint: 0xffeec2 });
  paneRecords.push({ x: MID_X, y: DOME_Y0 + 36, z: MID_Z - 32, w: +(14 * VS).toFixed(4), h: +(10 * VS).toFixed(4), rotY: 0, tint: 0xffeec2 });
  paneRecords.push({ x: MID_X - 32, y: DOME_Y0 + 36, z: MID_Z, w: +(14 * VS).toFixed(4), h: +(10 * VS).toFixed(4), rotY: Math.PI * 0.5, tint: 0xffeec2 });
  paneRecords.push({ x: MID_X + 32, y: DOME_Y0 + 36, z: MID_Z, w: +(14 * VS).toFixed(4), h: +(10 * VS).toFixed(4), rotY: Math.PI * 0.5, tint: 0xffeec2 });

  // Bronze Astrolabe Finial Spire atop Oculus (150..182)
  const AST_Y = 166;
  g.box(MID_X - 3, 148, MID_Z - 3, MID_X + 3, 154, MID_Z + 3, PALETTE.bronzeBright, 'metal');
  for (let deg = 0; deg < 360; deg += 12) {
    const rad = (deg * Math.PI) / 180;
    const rx = Math.round(MID_X + Math.cos(rad) * 12);
    const ry = Math.round(AST_Y + Math.sin(rad) * 12);
    const rz = Math.round(MID_Z + Math.sin(rad) * 12);
    g.box(rx - 1, ry - 1, MID_Z - 1, rx + 1, ry + 1, MID_Z + 1, PALETTE.gildedTrim, 'metal');
    g.box(MID_X - 1, ry - 1, rz - 1, MID_X + 1, ry + 1, rz + 1, PALETTE.bronzeBright, 'metal');
  }
  g.box(MID_X - 2, AST_Y - 2, MID_Z - 2, MID_X + 2, AST_Y + 2, MID_Z + 2, PALETTE.lampStarCore, 'emissive_lamp');
  g.box(MID_X - 1, AST_Y + 12, MID_Z - 1, MID_X + 1, AST_Y + 18, MID_Z + 1, PALETTE.gildedTrim, 'metal');

  // 7. Interior Diagonal Refraction-Mirror Pillars & Star-Core Crystal Lamps (emissive_lamp)
  for (const [sx, sz] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ]) {
    const px = MID_X + sx * 33;
    const pz = MID_Z + sz * 33;
    // Grounded mirror pedestal pier
    g.box(px - 4, 0, pz - 4, px + 4, FLOOR_Y + 14, pz + 4, PALETTE.nightSlateDark, 'ashlar');
    g.box(px - 3, FLOOR_Y + 14, pz - 3, px + 3, FLOOR_Y + 26, pz + 3, PALETTE.starMarbleIvory, 'ashlar');
    g.box(px - 4, FLOOR_Y + 26, pz - 4, px + 4, FLOOR_Y + 28, pz + 4, PALETTE.bronzeBright, 'metal');
    // Angled bronze refraction mirror frame & crystal focus lamp
    const lCol = (sx * sz) > 0 ? PALETTE.lampStarCore : PALETTE.lampPrismViolet;
    buildRefractionLamp(g, px, FLOOR_Y + 30, pz, lCol);
  }
  // 4 Exterior archway star-core lamps
  for (const [lx, lz] of [
    [MID_X - 18, D_WALL + 4],
    [MID_X + 18, D_WALL + 4],
    [MID_X - 18, C - 4],
    [MID_X + 18, C - 4],
  ]) {
    buildRefractionLamp(g, lx, FLOOR_Y + 36, lz, PALETTE.lampPrismGold);
  }

  // 8. Deep-Blue Gold-Trimmed Astronomical Banners & Shade Drapes (16 clothParts, all pin: 'top')
  for (const [bx, bz, col] of [
    [MID_X - 15, D_WALL + 4, PALETTE.clothDeepBlue],
    [MID_X + 15, D_WALL + 4, PALETTE.clothGoldTrim],
    [MID_X - 15, C - 4, PALETTE.clothGoldTrim],
    [MID_X + 15, C - 4, PALETTE.clothDeepBlue],
    [A - 4, MID_Z - 15, PALETTE.clothRoyalBlue],
    [A - 4, MID_Z + 15, PALETTE.clothShade],
    [B + 4, MID_Z - 15, PALETTE.clothShade],
    [B + 4, MID_Z + 15, PALETTE.clothRoyalBlue],
  ]) {
    clothRecords.push({ x: bx, y: DOOR_SPRING, z: bz, w: 0.70, h: 1.85, tint: col });
  }
  // 4 Exterior corner deep-blue gold-trimmed long banners
  for (const [bx, bz, col] of [
    [A - 6, C + 14, PALETTE.clothDeepBlue],
    [B + 6, C + 14, PALETTE.clothGoldTrim],
    [A - 6, D_WALL - 14, PALETTE.clothGoldTrim],
    [B + 6, D_WALL - 14, PALETTE.clothDeepBlue],
  ]) {
    g.box(bx - 1, PLATE - 7, bz - 1, bx + 1, PLATE - 6, bz + 1, PALETTE.bronzeBright, 'metal');
    clothRecords.push({ x: bx, y: PLATE - 19, z: bz, w: 0.70, h: 1.85, tint: col });
  }
  // 4 Interior annular observation gallery blackout shade curtains
  for (const [sx, sz, col] of [
    [-1, -1, PALETTE.clothShade],
    [1, -1, PALETTE.clothRoyalBlue],
    [-1, 1, PALETTE.clothRoyalBlue],
    [1, 1, PALETTE.clothShade],
  ]) {
    clothRecords.push({
      x: MID_X + sx * 22,
      y: PLATE - 14,
      z: MID_Z + sz * 22,
      w: 0.78,
      h: 2.05,
      tint: col,
    });
  }

  // Align glass panes & cloth parts to exact occupied mesh center
  const { cx: occX, cz: occZ } = measureOccupiedCenter(g);
  const toLocal = (gx, gy, gz) => [
    +((gx - occX) * VS).toFixed(4),
    +((gy - GRADE) * VS).toFixed(4),
    +((gz - occZ) * VS).toFixed(4),
  ];

  const glassPanes = isLod1
    ? []
    : paneRecords.map((p) => ({
        position: toLocal(p.x, p.y, p.z),
        size: [p.w, p.h],
        rotation: [0, p.rotY || 0, 0],
        tint: p.tint,
      }));

  const clothParts = isLod1
    ? []
    : clothRecords.map((b, idx) => ({
        position: toLocal(b.x, b.y, b.z),
        size: [b.w, b.h],
        tint: b.tint,
        pin: 'top',
        amplitude: 0.055,
        phase: idx * 0.46,
      }));

  const shellSpec = Object.freeze({
    id,
    stories: 1,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: facadePlan,
    glassPaneCount: paneRecords.length,
    clothPartCount: clothRecords.length,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'octagonal_astronomical_star_refraction_plinth',
  });

  const handle = finish(id, g, ctx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;

  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  return shiftHandleY(handle, MIN_Y);
}

const _ROOMKIT_FLOORS = Object.freeze([0]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
  }
  return handle;
}
export const buildVisual = build;
