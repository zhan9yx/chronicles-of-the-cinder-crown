import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_trp_geode_ward_timber_cabin';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 192;
const H = 160;
const D = 184;

const A = 32;
const B = 160;
const C = 32;
const D_WALL = 148;
const MID_X = 96;
const MID_Z = 90;

const FLOOR_Y = 20;
const MID_Y = 54;
const PLATE = 88;

const PALETTE = Object.freeze({
  geodeStoneDark: 0x3b3545,
  geodeStoneMid: 0x564e63,
  geodeStoneLight: 0x736982,
  amethystDeep: paint('glaze', 0x62348a),
  amethystBright: paint('glaze', 0x9b5de5),
  amethystPale: paint('glaze', 0xc99eff),
  cedarDark: 0x452b1b,
  cedarMid: 0x664129,
  cedarWarm: 0x875838,
  plankDeck: paint('timber', 0x7a5233),
  shingleDark: 0x33241d,
  shingleMid: 0x4d372c,
  bronzeDark: paint('metal', 0x5c4626),
  bronzeBright: paint('metal', 0xb88b42),
  ironDark: paint('metal', 0x2b2d34),
  curtainDeep: 0x44245e,
  bannerPlum: 0x6b2f82,
  bannerGold: 0xd6a74b,
  bedLinen: paint('plaster', 0xc9bfd4),
  bedBlanket: paint('silk', 0x5b3573),
  crateWood: paint('timber', 0x946b42),
  lampCrystal: 0xe6b8ff,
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

const HEARTH_CX = A + 20;
const HEARTH_CZ = C + 10;

export const spec = Object.freeze({
  id: entryId,
  shortName: 'geode_ward_timber_cabin',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  facilities: Object.freeze({
    hearths: Object.freeze([
      Object.freeze({
        id: 'geode_ward_hearth',
        roomId: 'geode_ward_shelter_hall',
        gridCenter: Object.freeze([HEARTH_CX, FLOOR_Y + 6, HEARTH_CZ]),
        hasThroughFlue: true,
        flueTopGridY: 148,
      }),
    ]),
  }),
  style: 'deepwell_geode_ward_cedar_timber_cabin',
  features: Object.freeze([
    'rough_hewn_amethyst_stone_plinth_grounded_to_gy0',
    'four_corner_amethyst_ward_prisms_with_bronze_rune_rings',
    'heavy_cedar_timber_frame_and_sloped_shingle_roof',
    'front_anti_rubble_overhang_and_supply_timber_gallery',
    'deep_purple_dust_curtains_and_ward_banners',
    'mullioned_pass_through_real_glass_windows',
    'through_flue_stone_hearth_with_empty_firebox',
    'crystal_cluster_lanterns_and_interior_ward_table_crates_bunk',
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
      id: 'geode_ward_shelter_hall',
      name: 'Geode Ward Shelter Hall',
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

function measureOccupiedCenter(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const cells = g.cells;
  const dimX = g.dimX;
  const dimY = g.dimY;
  const dimZ = g.dimZ;
  const strideY = dimX * dimZ;
  for (let y = 0; y < dimY; y++) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z++) {
      const row = yOff + z * dimX;
      for (let x = 0; x < dimX; x++) {
        if (cells[row + x] !== 0) {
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

function buildStoneFooting(g, cx, cz, y0, y1, halfW) {
  g.box(cx - halfW - 1, y0, cz - halfW - 1, cx + halfW + 1, y0 + 5, cz + halfW + 1, PALETTE.geodeStoneDark, 'stone');
  g.box(cx - halfW, y0 + 5, cz - halfW, cx + halfW, y1 - 2, cz + halfW, PALETTE.geodeStoneMid, 'stone');
  g.box(cx - halfW - 1, y1 - 2, cz - halfW - 1, cx + halfW + 1, y1, cz + halfW + 1, PALETTE.geodeStoneLight, 'stone');
}

function buildCrystalLantern(g, cx, cy, cz) {
  g.box(cx, cy + 5, cz, cx, cy + 8, cz, PALETTE.bronzeDark, 'metal');
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 4, cz + 2, PALETTE.bronzeBright, 'metal');
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 2, cz + 2, PALETTE.bronzeDark, 'metal');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(cx + dx, cy - 1, cz + dz, cx + dx, cy + 3, cz + dz, PALETTE.bronzeDark, 'metal');
    }
  }
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 3, cz + 1, PALETTE.lampCrystal, 'emissive_lamp');
  g.box(cx, cy + 4, cz, cx, cy + 4, cz, PALETTE.amethystBright, 'glaze');
}

function buildCornerWardPrism(g, cx, cz) {
  // Grounded rough amethyst-rock corner pier
  buildStoneFooting(g, cx, cz, 0, FLOOR_Y + 2, 6);
  // Heavy cedar corner post behind prism
  g.box(cx - 3, FLOOR_Y, cz - 3, cx + 3, PLATE + 4, cz + 3, PALETTE.cedarDark, 'timber');
  // Faceted amethyst ward prism shaft embedded at the corner
  g.box(cx - 4, FLOOR_Y + 6, cz - 4, cx + 4, FLOOR_Y + 12, cz + 4, PALETTE.geodeStoneLight, 'stone');
  g.box(cx - 3, FLOOR_Y + 12, cz - 3, cx + 3, PLATE - 6, cz + 3, PALETTE.amethystDeep, 'glaze');
  g.box(cx - 2, FLOOR_Y + 16, cz - 2, cx + 2, PLATE - 2, cz + 2, PALETTE.amethystBright, 'glaze');
  g.box(cx - 1, PLATE - 2, cz - 1, cx + 1, PLATE + 6, cz + 1, PALETTE.amethystPale, 'glaze');
  // Three bronze rune rings encircling the prism
  for (const ry of [FLOOR_Y + 18, MID_Y, PLATE - 10]) {
    g.box(cx - 5, ry, cz - 5, cx + 5, ry + 1, cz + 5, PALETTE.bronzeDark, 'metal');
    g.box(cx - 5, ry + 1, cz - 2, cx + 5, ry + 1, cz + 2, PALETTE.bronzeBright, 'metal');
    g.box(cx - 2, ry + 1, cz - 5, cx + 2, ry + 1, cz + 5, PALETTE.bronzeBright, 'metal');
  }
}

function carveMullionedWindowZ(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clear(wx - halfW, wy - halfH, wz - 4, wx + halfW, wy + halfH, wz + 4);
  g.box(wx - halfW - 2, wy - halfH - 2, wz - 3, wx + halfW + 2, wy - halfH - 1, wz + 3, PALETTE.cedarDark, 'timber');
  g.box(wx - halfW - 3, wy - halfH - 3, wz + outDir * 2, wx + halfW + 3, wy - halfH - 2, wz + outDir * 5, PALETTE.geodeStoneLight, 'stone');
  g.box(wx - halfW - 2, wy + halfH + 1, wz - 3, wx + halfW + 2, wy + halfH + 3, wz + 3, PALETTE.cedarDark, 'timber');
  g.box(wx - halfW - 3, wy + halfH + 2, wz + outDir * 2, wx + halfW + 3, wy + halfH + 4, wz + outDir * 4, PALETTE.cedarMid, 'timber');
  g.box(wx - halfW - 2, wy - halfH, wz - 3, wx - halfW - 1, wy + halfH, wz + 3, PALETTE.cedarDark, 'timber');
  g.box(wx + halfW + 1, wy - halfH, wz - 3, wx + halfW + 2, wy + halfH, wz + 3, PALETTE.cedarDark, 'timber');
  g.box(wx - halfW - 2, wy + halfH + 1, wz + outDir * 3, wx - halfW, wy + halfH + 3, wz + outDir * 4, PALETTE.bronzeBright, 'metal');
  g.box(wx + halfW, wy + halfH + 1, wz + outDir * 3, wx + halfW + 2, wy + halfH + 3, wz + outDir * 4, PALETTE.bronzeBright, 'metal');
  g.box(wx, wy - halfH, wz - 1, wx, wy + halfH, wz + 1, PALETTE.cedarMid, 'timber');
  g.box(wx - halfW, wy, wz - 1, wx + halfW, wy, wz + 1, PALETTE.cedarMid, 'timber');

  paneRecords.push({
    x: wx,
    y: wy,
    z: wz - outDir * 2,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: 0,
    tint: 0xd8c8f2,
  });
}

function carveMullionedWindowX(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clear(wx - 4, wy - halfH, wz - halfW, wx + 4, wy + halfH, wz + halfW);
  g.box(wx - 3, wy - halfH - 2, wz - halfW - 2, wx + 3, wy - halfH - 1, wz + halfW + 2, PALETTE.cedarDark, 'timber');
  g.box(wx + outDir * 2, wy - halfH - 3, wz - halfW - 3, wx + outDir * 5, wy - halfH - 2, wz + halfW + 3, PALETTE.geodeStoneLight, 'stone');
  g.box(wx - 3, wy + halfH + 1, wz - halfW - 2, wx + 3, wy + halfH + 3, wz + halfW + 2, PALETTE.cedarDark, 'timber');
  g.box(wx + outDir * 2, wy + halfH + 2, wz - halfW - 3, wx + outDir * 4, wy + halfH + 4, wz + halfW + 3, PALETTE.cedarMid, 'timber');
  g.box(wx - 3, wy - halfH, wz - halfW - 2, wx + 3, wy + halfH, wz - halfW - 1, PALETTE.cedarDark, 'timber');
  g.box(wx - 3, wy - halfH, wz + halfW + 1, wx + 3, wy + halfH, wz + halfW + 2, PALETTE.cedarDark, 'timber');
  g.box(wx + outDir * 3, wy + halfH + 1, wz - halfW - 2, wx + outDir * 4, wy + halfH + 3, wz - halfW, PALETTE.bronzeBright, 'metal');
  g.box(wx + outDir * 3, wy + halfH + 1, wz + halfW, wx + outDir * 4, wy + halfH + 3, wz + halfW + 2, PALETTE.bronzeBright, 'metal');
  g.box(wx - 1, wy - halfH, wz, wx + 1, wy + halfH, wz, PALETTE.cedarMid, 'timber');
  g.box(wx - 1, wy, wz - halfW, wx + 1, wy, wz + halfW, PALETTE.cedarMid, 'timber');

  paneRecords.push({
    x: wx - outDir * 2,
    y: wy,
    z: wz,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: Math.PI * 0.5,
    tint: 0xd8c8f2,
  });
}

function buildCrate(g, x0, y0, z0, sx, sy, sz) {
  g.box(x0, y0, z0, x0 + sx, y0 + sy, z0 + sz, PALETTE.crateWood, 'timber');
  g.box(x0, y0, z0, x0 + sx, y0 + 1, z0 + sz, PALETTE.cedarDark, 'timber');
  g.box(x0, y0 + sy - 1, z0, x0 + sx, y0 + sy, z0 + sz, PALETTE.cedarDark, 'timber');
  g.box(x0, y0, z0, x0 + 1, y0 + sy, z0 + 1, PALETTE.cedarDark, 'timber');
  g.box(x0 + sx - 1, y0, z0, x0 + sx, y0 + sy, z0 + 1, PALETTE.cedarDark, 'timber');
  g.box(x0, y0, z0 + sz - 1, x0 + 1, y0 + sy, z0 + sz, PALETTE.cedarDark, 'timber');
  g.box(x0 + sx - 1, y0, z0 + sz - 1, x0 + sx, y0 + sy, z0 + sz, PALETTE.cedarDark, 'timber');
  g.box(x0, y0 + Math.floor(sy * 0.5), z0, x0 + sx, y0 + Math.floor(sy * 0.5), z0 + sz, PALETTE.bronzeDark, 'metal');
}


export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'south_geode_cabin_door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.1 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.7 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.3 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'geode_ward_cabin',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'geode_cabin_station',
      kind: 'station',
      domain: 'deepwell_camp',
      socket: 'south_geode_cabin_door',
      at: Object.freeze([0, 0, 3.7]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan_slot","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.69,8.57,10.25],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"geode_ward_cabin_hall","floorId":0,"floorY":0,"ceiling":3.2,"kind":"ward_cabin","x":0,"z":0,"hx":3,"hz":3}],"connectors":[],"targets":[{"id":"target_geode_cabin","kind":"shelter","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"geode_ward_cabin_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"geode_ward_cabin_hall","floorId":0,"floorY":0,"ceiling":3.2,"kind":"ward_cabin","x":-1.3825,"z":0,"hx":1.6175,"hz":3},{"roomId":"geode_ward_cabin_hall_alcove","floorId":0,"floorY":0,"ceiling":3.2,"kind":"alcove","x":1.7425,"z":0,"hx":1.2575,"hz":3}],"connectors":[{"id":"door_alt_geode_ward_cabin_hall_alcove","kind":"doorway","from":"geode_ward_cabin_hall","to":"geode_ward_cabin_hall_alcove","points":[[-0.412,0,0],[0.988,0,0]]}],"targets":[{"id":"target_geode_cabin","kind":"shelter","at":[-1.3825,0,0]},{"id":"geode_ward_cabin_hall_alcove_target","kind":"room","at":[1.7425,0,0]}],"parts":[{"id":"finish_trim","roomId":"geode_ward_cabin_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel) === 1;
  const g = grid(W, H, D, VS);
  const paneRecords = [];
  const clothRecords = [];

  // 1. Rough-Hewn Amethyst-Rock Plinth (100% solid down to gy = 0)
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D_WALL + 4, PALETTE.geodeStoneDark, 'stone');
  g.box(A - 3, GRADE + 1, C - 3, B + 3, FLOOR_Y - 1, D_WALL + 3, PALETTE.geodeStoneMid, 'stone');
  g.box(A - 5, FLOOR_Y - 2, C - 5, B + 5, FLOOR_Y, D_WALL + 5, PALETTE.geodeStoneLight, 'stone');
  for (let gx = A + 6; gx <= B - 6; gx += 14) {
    g.box(gx - 2, 0, C - 6, gx + 2, FLOOR_Y - 2, C - 4, PALETTE.geodeStoneMid, 'stone');
    g.box(gx - 2, 0, D_WALL + 4, gx + 2, FLOOR_Y - 2, D_WALL + 6, PALETTE.geodeStoneMid, 'stone');
    g.box(gx - 1, 6, C - 6, gx + 1, 13, C - 5, PALETTE.amethystDeep, 'glaze');
    g.box(gx - 1, 6, D_WALL + 5, gx + 1, 13, D_WALL + 6, PALETTE.amethystDeep, 'glaze');
  }
  for (let gz = C + 6; gz <= D_WALL - 6; gz += 14) {
    g.box(A - 6, 0, gz - 2, A - 4, FLOOR_Y - 2, gz + 2, PALETTE.geodeStoneMid, 'stone');
    g.box(B + 4, 0, gz - 2, B + 6, FLOOR_Y - 2, gz + 2, PALETTE.geodeStoneMid, 'stone');
    g.box(A - 6, 6, gz - 1, A - 5, 13, gz + 1, PALETTE.amethystDeep, 'glaze');
    g.box(B + 5, 6, gz - 1, B + 6, 13, gz + 1, PALETTE.amethystDeep, 'glaze');
  }

  // Interior cedar plank floor deck
  g.box(A + 2, FLOOR_Y - 1, C + 2, B - 2, FLOOR_Y, D_WALL - 2, PALETTE.plankDeck, 'timber');

  // 2. Front Supply Timber Gallery & Grounded Stone Entry Steps (gy = 0..FLOOR_Y)
  const PORCH_Z0 = D_WALL + 2;
  const PORCH_Z1 = D_WALL + 24;
  for (const px of [A + 4, A + 36, MID_X - 18, MID_X + 18, B - 36, B - 4]) {
    buildStoneFooting(g, px, PORCH_Z1 - 2, 0, FLOOR_Y - 1, 3);
  }
  g.box(A + 2, 0, PORCH_Z0, B - 2, GRADE + 1, PORCH_Z1 - 3, PALETTE.geodeStoneDark, 'stone');
  g.box(A + 1, FLOOR_Y - 2, PORCH_Z0, B - 1, FLOOR_Y, PORCH_Z1, PALETTE.cedarMid, 'timber');
  for (let s = 0; s < 5; s++) {
    const syTop = FLOOR_Y - s * 4;
    const szStart = PORCH_Z1 + 1 + s * 2;
    const szEnd = PORCH_Z1 + 3 + s * 2;
    g.box(MID_X - 15, 0, szStart, MID_X + 15, Math.max(2, syTop), szEnd, s % 2 === 0 ? PALETTE.geodeStoneMid : PALETTE.geodeStoneLight, 'stone');
  }
  g.box(MID_X - 17, 0, PORCH_Z1 + 1, MID_X - 15, FLOOR_Y + 2, PORCH_Z1 + 11, PALETTE.geodeStoneDark, 'stone');
  g.box(MID_X + 15, 0, PORCH_Z1 + 1, MID_X + 17, FLOOR_Y + 2, PORCH_Z1 + 11, PALETTE.geodeStoneDark, 'stone');

  for (const px of [A + 4, A + 36, MID_X - 18, MID_X + 18, B - 36, B - 4]) {
    g.box(px - 2, FLOOR_Y, PORCH_Z1 - 3, px + 2, PLATE - 4, PORCH_Z1, PALETTE.cedarDark, 'timber');
    g.box(px - 3, FLOOR_Y + 1, PORCH_Z1 - 4, px + 3, FLOOR_Y + 4, PORCH_Z1 + 1, PALETTE.bronzeDark, 'metal');
    for (let k = 0; k < 10; k++) {
      g.box(px - 1, PLATE - 16 + k, PORCH_Z1 - 3 - k, px + 1, PLATE - 14 + k, PORCH_Z1 - 1 - k, PALETTE.cedarMid, 'timber');
    }
  }
  g.box(A + 1, PLATE - 6, PORCH_Z1 - 4, B - 1, PLATE - 2, PORCH_Z1 + 1, PALETTE.cedarDark, 'timber');
  g.box(A + 4, FLOOR_Y + 12, PORCH_Z1 - 2, MID_X - 18, FLOOR_Y + 14, PORCH_Z1 - 1, PALETTE.cedarWarm, 'timber');
  g.box(MID_X + 18, FLOOR_Y + 12, PORCH_Z1 - 2, B - 4, FLOOR_Y + 14, PORCH_Z1 - 1, PALETTE.cedarWarm, 'timber');
  for (let bx = A + 10; bx <= B - 10; bx += 6) {
    if (bx > MID_X - 17 && bx < MID_X + 17) continue;
    g.box(bx, FLOOR_Y + 1, PORCH_Z1 - 2, bx + 1, FLOOR_Y + 12, PORCH_Z1 - 1, PALETTE.cedarMid, 'timber');
  }
  buildCrate(g, A + 10, FLOOR_Y + 1, PORCH_Z0 + 3, 12, 10, 10);
  buildCrate(g, A + 24, FLOOR_Y + 1, PORCH_Z0 + 4, 9, 8, 9);
  buildCrate(g, B - 24, FLOOR_Y + 1, PORCH_Z0 + 3, 12, 10, 10);

  // 3. Heavy Cedar Timber-Frame Cabin Walls (FLOOR_Y..PLATE, 4-voxel thick hollow shell)
  g.box(A, FLOOR_Y, C, B, PLATE, C + 3, PALETTE.cedarMid, 'timber');
  g.box(A, FLOOR_Y, D_WALL - 3, B, PLATE, D_WALL, PALETTE.cedarMid, 'timber');
  g.box(A, FLOOR_Y, C, A + 3, PLATE, D_WALL, PALETTE.cedarMid, 'timber');
  g.box(B - 3, FLOOR_Y, C, B, PLATE, D_WALL, PALETTE.cedarMid, 'timber');

  // Horizontal sill, mid belt course, wall plate, and bronze rivet strips
  for (const bandY of [FLOOR_Y + 1, MID_Y - 1, MID_Y + 1, PLATE - 2]) {
    g.box(A - 2, bandY, C - 2, B + 2, bandY + 2, C + 2, PALETTE.cedarDark, 'timber');
    g.box(A - 2, bandY, D_WALL - 2, B + 2, bandY + 2, D_WALL + 2, PALETTE.cedarDark, 'timber');
    g.box(A - 2, bandY, C - 2, A + 2, bandY + 2, D_WALL + 2, PALETTE.cedarDark, 'timber');
    g.box(B - 2, bandY, C - 2, B + 2, bandY + 2, D_WALL + 2, PALETTE.cedarDark, 'timber');
  }
  for (let gx = A + 8; gx <= B - 8; gx += 12) {
    g.box(gx - 1, MID_Y, C - 3, gx + 1, MID_Y + 1, C - 2, PALETTE.bronzeBright, 'metal');
    g.box(gx - 1, MID_Y, D_WALL + 2, gx + 1, MID_Y + 1, D_WALL + 3, PALETTE.bronzeBright, 'metal');
  }
  for (let gz = C + 8; gz <= D_WALL - 8; gz += 12) {
    g.box(A - 3, MID_Y, gz - 1, A - 2, MID_Y + 1, gz + 1, PALETTE.bronzeBright, 'metal');
    g.box(B + 2, MID_Y, gz - 1, B + 3, MID_Y + 1, gz + 1, PALETTE.bronzeBright, 'metal');
  }

  // Vertical cedar pilasters & decorative amethyst stone studs on all 4 facades
  for (const px of [A + 20, A + 42, MID_X - 16, MID_X + 16, B - 42, B - 20]) {
    g.box(px - 2, FLOOR_Y, C - 3, px + 2, PLATE, C + 1, PALETTE.cedarDark, 'timber');
    g.box(px - 2, FLOOR_Y, D_WALL - 1, px + 2, PLATE, D_WALL + 3, PALETTE.cedarDark, 'timber');
    g.box(px - 1, MID_Y - 3, C - 4, px + 1, MID_Y + 3, C - 3, PALETTE.amethystBright, 'glaze');
    g.box(px - 1, MID_Y - 3, D_WALL + 3, px + 1, MID_Y + 3, D_WALL + 4, PALETTE.amethystBright, 'glaze');
  }
  for (const pz of [C + 20, C + 44, MID_Z, D_WALL - 44, D_WALL - 20]) {
    g.box(A - 3, FLOOR_Y, pz - 2, A + 1, PLATE, pz + 2, PALETTE.cedarDark, 'timber');
    g.box(B - 1, FLOOR_Y, pz - 2, B + 3, PLATE, pz + 2, PALETTE.cedarDark, 'timber');
    g.box(A - 4, MID_Y - 3, pz - 1, A - 3, MID_Y + 3, pz + 1, PALETTE.amethystBright, 'glaze');
    g.box(B + 3, MID_Y - 3, pz - 1, B + 4, MID_Y + 3, pz + 1, PALETTE.amethystBright, 'glaze');
  }

  // Exterior diagonal cedar bracing in lower wall bays
  for (let d = 0; d < 12; d++) {
    g.box(A + 6 + d, FLOOR_Y + 4 + d * 2, D_WALL + 1, A + 8 + d, FLOOR_Y + 6 + d * 2, D_WALL + 2, PALETTE.cedarWarm, 'timber');
    g.box(B - 8 - d, FLOOR_Y + 4 + d * 2, D_WALL + 1, B - 6 - d, FLOOR_Y + 6 + d * 2, D_WALL + 2, PALETTE.cedarWarm, 'timber');
    g.box(A + 6 + d, FLOOR_Y + 4 + d * 2, C - 2, A + 8 + d, FLOOR_Y + 6 + d * 2, C - 1, PALETTE.cedarWarm, 'timber');
    g.box(B - 8 - d, FLOOR_Y + 4 + d * 2, C - 2, B - 6 - d, FLOOR_Y + 6 + d * 2, C - 1, PALETTE.cedarWarm, 'timber');
    g.box(A - 2, FLOOR_Y + 4 + d * 2, C + 6 + d, A - 1, FLOOR_Y + 6 + d * 2, C + 8 + d, PALETTE.cedarWarm, 'timber');
    g.box(A - 2, FLOOR_Y + 4 + d * 2, D_WALL - 8 - d, A - 1, FLOOR_Y + 6 + d * 2, D_WALL - 6 - d, PALETTE.cedarWarm, 'timber');
    g.box(B + 1, FLOOR_Y + 4 + d * 2, C + 6 + d, B + 2, FLOOR_Y + 6 + d * 2, C + 8 + d, PALETTE.cedarWarm, 'timber');
    g.box(B + 1, FLOOR_Y + 4 + d * 2, D_WALL - 8 - d, B + 2, FLOOR_Y + 6 + d * 2, D_WALL - 6 - d, PALETTE.cedarWarm, 'timber');
  }

  // 4. Four Corner Amethyst Ward Prisms with Bronze Rune Rings
  buildCornerWardPrism(g, A, C);
  buildCornerWardPrism(g, B, C);
  buildCornerWardPrism(g, A, D_WALL);
  buildCornerWardPrism(g, B, D_WALL);

  // 5. Front Arched Ward Doorway using wallFrame + steppedPier + archRing
  const frontStampRaw = wallFrame(g, 'front', D_WALL);
  const frontStamp = (u0, v0, d0, u1, v1, d1, c, k) => frontStampRaw(u0, v0, d0, u1, v1, d1, c, k || (c === PALETTE.bronzeBright ? 'brass' : 'ashlar'));
  const DOOR_HW = 10;
  const DOOR_SPRING = FLOOR_Y + 26;
  const DOOR_TOP = DOOR_SPRING + DOOR_HW;
  g.clear(MID_X - DOOR_HW, FLOOR_Y + 1, D_WALL - 5, MID_X + DOOR_HW, DOOR_TOP, D_WALL + 5);
  steppedPier(frontStamp, {
    center: MID_X - DOOR_HW - 2,
    base: FLOOR_Y,
    spring: DOOR_SPRING,
    half: 2,
    stone: PALETTE.geodeStoneMid,
    trim: PALETTE.geodeStoneLight,
  });
  steppedPier(frontStamp, {
    center: MID_X + DOOR_HW + 2,
    base: FLOOR_Y,
    spring: DOOR_SPRING,
    half: 2,
    stone: PALETTE.geodeStoneMid,
    trim: PALETTE.geodeStoneLight,
  });
  archRing(frontStamp, {
    center: MID_X,
    spring: DOOR_SPRING,
    radius: DOOR_HW,
    thickness: 4,
    depth: 4,
    stone: PALETTE.geodeStoneLight,
    joint: PALETTE.geodeStoneDark,
    key: PALETTE.bronzeBright,
  });
  // Amethyst ward gem set into arch keystone
  g.box(MID_X - 1, DOOR_TOP + 2, D_WALL + 4, MID_X + 1, DOOR_TOP + 5, D_WALL + 6, PALETTE.amethystBright, 'glaze');

  // 6. Pass-Through Mullioned Real Glass Windows on All 4 Facades (18 glassPanes)
  carveMullionedWindowZ(g, A + 31, FLOOR_Y + 24, D_WALL, 6, 9, 1, paneRecords);
  carveMullionedWindowZ(g, B - 31, FLOOR_Y + 24, D_WALL, 6, 9, 1, paneRecords);
  carveMullionedWindowZ(g, A + 31, PLATE - 15, D_WALL, 5, 6, 1, paneRecords);
  carveMullionedWindowZ(g, B - 31, PLATE - 15, D_WALL, 5, 6, 1, paneRecords);

  carveMullionedWindowZ(g, MID_X, FLOOR_Y + 24, C, 7, 9, -1, paneRecords);
  carveMullionedWindowZ(g, B - 31, FLOOR_Y + 24, C, 6, 9, -1, paneRecords);
  carveMullionedWindowZ(g, MID_X, PLATE - 15, C, 6, 6, -1, paneRecords);
  carveMullionedWindowZ(g, B - 31, PLATE - 15, C, 5, 6, -1, paneRecords);

  carveMullionedWindowX(g, A, FLOOR_Y + 24, C + 32, 6, 9, -1, paneRecords);
  carveMullionedWindowX(g, A, FLOOR_Y + 24, MID_Z + 12, 6, 9, -1, paneRecords);
  carveMullionedWindowX(g, A, FLOOR_Y + 24, D_WALL - 32, 5, 8, -1, paneRecords);
  carveMullionedWindowX(g, A, PLATE - 15, C + 32, 5, 6, -1, paneRecords);
  carveMullionedWindowX(g, A, PLATE - 15, D_WALL - 32, 5, 6, -1, paneRecords);

  carveMullionedWindowX(g, B, FLOOR_Y + 24, C + 32, 6, 9, 1, paneRecords);
  carveMullionedWindowX(g, B, FLOOR_Y + 24, MID_Z + 12, 6, 9, 1, paneRecords);
  carveMullionedWindowX(g, B, FLOOR_Y + 24, D_WALL - 32, 5, 8, 1, paneRecords);
  carveMullionedWindowX(g, B, PLATE - 15, C + 32, 5, 6, 1, paneRecords);
  carveMullionedWindowX(g, B, PLATE - 15, D_WALL - 32, 5, 6, 1, paneRecords);

  // 7. Steep Sloped Timber-Shingle Gable Roof with Anti-Rubble Front Overhang
  const ROOF_Z0 = C - 10;
  const ROOF_Z1 = PORCH_Z1 + 8;
  const HALF_SPAN = Math.floor((B - A) * 0.5) + 12;
  const ROOF_STEPS = 44;

  for (let rz = ROOF_Z0 + 2; rz <= ROOF_Z1 - 2; rz += 8) {
    g.box(A - 12, PLATE - 3, rz - 1, A + 2, PLATE, rz + 1, PALETTE.cedarDark, 'timber');
    g.box(B - 2, PLATE - 3, rz - 1, B + 12, PLATE, rz + 1, PALETTE.cedarDark, 'timber');
    if (rz >= C && rz <= D_WALL) {
      for (let k = 0; k < 6; k++) {
        g.box(A - 8 + k, PLATE - 9 + k, rz, A - 6 + k, PLATE - 8 + k, rz, PALETTE.cedarMid, 'timber');
        g.box(B + 6 - k, PLATE - 9 + k, rz, B + 8 - k, PLATE - 8 + k, rz, PALETTE.cedarMid, 'timber');
      }
    }
  }

  for (let step = 0; step <= ROOF_STEPS; step++) {
    const ry = PLATE + step;
    const inset = Math.round((step / ROOF_STEPS) * HALF_SPAN);
    const xL = MID_X - HALF_SPAN + inset;
    const xR = MID_X + HALF_SPAN - inset;
    const shingleCol = step % 3 === 0 ? PALETTE.shingleDark : PALETTE.shingleMid;
    g.box(xL, ry, ROOF_Z0, Math.min(xL + 4, MID_X), ry + 1, ROOF_Z1, shingleCol, 'tile');
    g.box(Math.max(xR - 4, MID_X), ry, ROOF_Z0, xR, ry + 1, ROOF_Z1, shingleCol, 'tile');
    g.box(xL - 1, ry, ROOF_Z0, Math.min(xL + 3, MID_X), ry + 2, ROOF_Z0 + 2, PALETTE.cedarDark, 'timber');
    g.box(Math.max(xR - 3, MID_X), ry, ROOF_Z0, xR + 1, ry + 2, ROOF_Z0 + 2, PALETTE.cedarDark, 'timber');
    g.box(xL - 1, ry, ROOF_Z1 - 2, Math.min(xL + 3, MID_X), ry + 2, ROOF_Z1, PALETTE.cedarDark, 'timber');
    g.box(Math.max(xR - 3, MID_X), ry, ROOF_Z1 - 2, xR + 1, ry + 2, ROOF_Z1, PALETTE.cedarDark, 'timber');
    if (xL + 4 < xR - 4) {
      const gxL = Math.max(A + 1, xL + 3);
      const gxR = Math.min(B - 1, xR - 3);
      if (gxL <= gxR) {
        const gCol = step % 4 === 0 ? PALETTE.cedarDark : PALETTE.cedarWarm;
        g.box(gxL, ry, C, gxR, ry, C + 3, gCol, 'timber');
        g.box(gxL, ry, D_WALL - 3, gxR, ry, D_WALL, gCol, 'timber');
      }
    }
  }

  const RIDGE_Y = PLATE + ROOF_STEPS;
  g.box(MID_X - 3, RIDGE_Y - 1, ROOF_Z0 - 2, MID_X + 3, RIDGE_Y + 3, ROOF_Z1 + 2, PALETTE.cedarDark, 'timber');
  g.box(MID_X - 2, RIDGE_Y + 3, ROOF_Z0, MID_X + 2, RIDGE_Y + 4, ROOF_Z1, PALETTE.bronzeDark, 'metal');
  for (const fz of [ROOF_Z0 + 1, ROOF_Z1 - 1]) {
    g.box(MID_X - 2, RIDGE_Y + 2, fz - 2, MID_X + 2, RIDGE_Y + 8, fz + 2, PALETTE.bronzeBright, 'metal');
    g.box(MID_X - 1, RIDGE_Y + 8, fz - 1, MID_X + 1, RIDGE_Y + 15, fz + 1, PALETTE.amethystBright, 'glaze');
    g.box(MID_X, RIDGE_Y + 15, fz, MID_X, RIDGE_Y + 18, fz, PALETTE.amethystPale, 'glaze');
  }
  for (const gz of [C - 1, D_WALL + 1]) {
    g.box(MID_X - 6, PLATE + 14, gz - 1, MID_X + 6, PLATE + 24, gz + 1, PALETTE.bronzeDark, 'metal');
    g.box(MID_X - 4, PLATE + 16, gz - 1, MID_X + 4, PLATE + 22, gz + 1, PALETTE.amethystDeep, 'glaze');
    g.box(MID_X - 2, PLATE + 18, gz - 1, MID_X + 2, PLATE + 20, gz + 1, PALETTE.amethystPale, 'glaze');
  }

  // 8. True Through-Flue Stone Hearth & Chimney (Empty Firebox, ZERO fire/smoke voxels)
  const HX0 = HEARTH_CX - 9;
  const HX1 = HEARTH_CX + 9;
  const HZ0 = HEARTH_CZ - 7;
  const HZ1 = HEARTH_CZ + 7;
  g.box(HX0, 0, HZ0, HX1, FLOOR_Y, HZ1, PALETTE.geodeStoneDark, 'stone');
  g.box(HX0 - 2, FLOOR_Y, HZ1, HX1 + 2, FLOOR_Y + 1, HZ1 + 6, PALETTE.geodeStoneLight, 'stone');
  g.box(HX0, FLOOR_Y + 1, HZ0, HX1, FLOOR_Y + 24, HZ1, PALETTE.geodeStoneMid, 'stone');
  g.box(HX0 - 2, FLOOR_Y + 23, HZ0 - 1, HX1 + 2, FLOOR_Y + 26, HZ1 + 3, PALETTE.cedarDark, 'timber');
  g.box(HX0 - 1, FLOOR_Y + 24, HZ1 + 3, HX1 + 1, FLOOR_Y + 25, HZ1 + 3, PALETTE.bronzeBright, 'metal');
  g.box(HEARTH_CX - 6, FLOOR_Y + 25, HEARTH_CZ - 5, HEARTH_CX + 6, 144, HEARTH_CZ + 5, PALETTE.geodeStoneMid, 'stone');
  g.box(HEARTH_CX - 7, 141, HEARTH_CZ - 6, HEARTH_CX + 7, 143, HEARTH_CZ + 6, PALETTE.geodeStoneLight, 'stone');
  for (const dx of [-5, 5]) {
    for (const dz of [-4, 4]) {
      g.box(HEARTH_CX + dx - 1, 144, HEARTH_CZ + dz - 1, HEARTH_CX + dx + 1, 147, HEARTH_CZ + dz + 1, PALETTE.geodeStoneDark, 'stone');
    }
  }
  g.box(HEARTH_CX - 7, 148, HEARTH_CZ - 6, HEARTH_CX + 7, 149, HEARTH_CZ + 6, PALETTE.geodeStoneDark, 'stone');
  g.clear(HEARTH_CX - 5, FLOOR_Y + 2, HEARTH_CZ - 3, HEARTH_CX + 5, FLOOR_Y + 17, HZ1 + 1);
  g.clear(HEARTH_CX - 3, FLOOR_Y + 17, HEARTH_CZ - 2, HEARTH_CX + 3, 147, HEARTH_CZ + 2);
  for (let gx = HEARTH_CX - 4; gx <= HEARTH_CX + 4; gx += 2) {
    g.box(gx, FLOOR_Y + 2, HEARTH_CZ - 1, gx, FLOOR_Y + 3, HZ1 - 1, PALETTE.ironDark, 'metal');
  }
  for (let row = 0; row < 3; row++) {
    g.box(HX1 + 3, FLOOR_Y + 1 + row * 2, C + 6, HX1 + 11, FLOOR_Y + 2 + row * 2, C + 14, row % 2 === 0 ? PALETTE.cedarDark : PALETTE.cedarWarm, 'timber');
  }

  // 9. Interior Furniture: Ward Instrument Table, Bunk Bed, Supply Crates & Ceiling Beams
  for (const bz of [C + 28, MID_Z, D_WALL - 28]) {
    g.box(A + 4, PLATE - 5, bz - 2, B - 4, PLATE - 1, bz + 2, PALETTE.cedarDark, 'timber');
  }
  const TX = MID_X + 16;
  const TZ = MID_Z + 4;
  for (const dx of [-10, 10]) {
    for (const dz of [-7, 7]) {
      g.box(TX + dx - 1, FLOOR_Y + 1, TZ + dz - 1, TX + dx + 1, FLOOR_Y + 12, TZ + dz + 1, PALETTE.cedarDark, 'timber');
    }
  }
  g.box(TX - 12, FLOOR_Y + 12, TZ - 9, TX + 12, FLOOR_Y + 14, TZ + 9, PALETTE.cedarWarm, 'timber');
  g.box(TX - 5, FLOOR_Y + 15, TZ - 5, TX + 5, FLOOR_Y + 15, TZ + 5, PALETTE.bronzeBright, 'metal');
  g.clear(TX - 3, FLOOR_Y + 15, TZ - 3, TX + 3, FLOOR_Y + 15, TZ + 3);
  g.box(TX - 1, FLOOR_Y + 15, TZ - 1, TX + 1, FLOOR_Y + 21, TZ + 1, PALETTE.amethystBright, 'glaze');
  g.box(TX, FLOOR_Y + 21, TZ, TX, FLOOR_Y + 23, TZ, PALETTE.lampCrystal, 'emissive_lamp');

  const BX0 = B - 38;
  const BX1 = B - 8;
  const BZ0 = C + 8;
  const BZ1 = C + 26;
  g.box(BX0, FLOOR_Y + 1, BZ0, BX1, FLOOR_Y + 7, BZ1, PALETTE.cedarDark, 'timber');
  g.box(BX0, FLOOR_Y + 1, BZ0, BX0 + 2, FLOOR_Y + 14, BZ1, PALETTE.cedarMid, 'timber');
  g.box(BX1 - 2, FLOOR_Y + 1, BZ0, BX1, FLOOR_Y + 18, BZ1, PALETTE.cedarMid, 'timber');
  g.box(BX0 + 2, FLOOR_Y + 7, BZ0 + 2, BX1 - 2, FLOOR_Y + 10, BZ1 - 2, PALETTE.bedBlanket, 'silk');
  g.box(BX1 - 9, FLOOR_Y + 10, BZ0 + 3, BX1 - 3, FLOOR_Y + 12, BZ1 - 3, PALETTE.bedLinen, 'fabric');

  buildCrate(g, A + 8, FLOOR_Y + 1, MID_Z - 10, 12, 11, 12);
  buildCrate(g, A + 8, FLOOR_Y + 1, MID_Z + 6, 12, 10, 12);
  buildCrate(g, A + 9, FLOOR_Y + 12, MID_Z - 8, 9, 8, 9);

  // 10. Crystal-Cluster Lanterns (emissive_lamp) inside cabin & flanking front porch
  for (const [lx, lz] of [
    [MID_X - 24, C + 36],
    [MID_X + 24, C + 36],
    [MID_X - 24, D_WALL - 34],
    [MID_X + 24, D_WALL - 34],
  ]) {
    buildCrystalLantern(g, lx, PLATE - 13, lz);
  }
  buildCrystalLantern(g, MID_X - 18, PLATE - 15, PORCH_Z1 + 1);
  buildCrystalLantern(g, MID_X + 18, PLATE - 15, PORCH_Z1 + 1);

  // 11. Deep Purple Dust Curtains & Ward Banners (14 clothParts, all pin: 'top')
  for (const cx of [A + 20, A + 52, B - 52, B - 20]) {
    clothRecords.push({
      x: cx,
      y: PLATE - 16,
      z: PORCH_Z1 - 4,
      w: 1.05,
      h: 1.55,
      tint: PALETTE.curtainDeep,
    });
  }
  clothRecords.push({
    x: MID_X - 14,
    y: FLOOR_Y + 26,
    z: D_WALL + 4,
    w: 0.72,
    h: 1.65,
    tint: PALETTE.bannerPlum,
  });
  clothRecords.push({
    x: MID_X + 14,
    y: FLOOR_Y + 26,
    z: D_WALL + 4,
    w: 0.72,
    h: 1.65,
    tint: PALETTE.bannerPlum,
  });
  for (const [bx, bz] of [
    [A - 6, C + 12],
    [B + 6, C + 12],
    [A - 6, D_WALL - 12],
    [B + 6, D_WALL - 12],
  ]) {
    g.box(bx - 1, PLATE - 8, bz - 1, bx + 1, PLATE - 7, bz + 1, PALETTE.bronzeBright, 'metal');
    clothRecords.push({
      x: bx,
      y: PLATE - 20,
      z: bz,
      w: 0.75,
      h: 1.85,
      tint: PALETTE.bannerGold,
    });
  }
  clothRecords.push({ x: A - 6, y: PLATE - 18, z: MID_Z, w: 0.70, h: 1.60, tint: PALETTE.bannerPlum });
  clothRecords.push({ x: B + 6, y: PLATE - 18, z: MID_Z, w: 0.70, h: 1.60, tint: PALETTE.bannerPlum });
  clothRecords.push({ x: MID_X - 24, y: PLATE - 18, z: C - 5, w: 0.70, h: 1.60, tint: PALETTE.curtainDeep });
  clothRecords.push({ x: MID_X + 24, y: PLATE - 18, z: C - 5, w: 0.70, h: 1.60, tint: PALETTE.curtainDeep });
  // Physical bronze/iron mounting brackets directly along each cloth part top pin edge
  for (const b of clothRecords) {
    const topY = Math.round(b.y + (b.h * 0.5) / VS);
    const halfW = Math.max(2, Math.round((b.w * 0.5) / VS));
    g.box(b.x - halfW, topY, b.z, b.x + halfW, topY, b.z, PALETTE.ironDark, 'metal');
    for (const t of [-0.4, 0, 0.4]) {
      const rx = Math.round(b.x + t * (b.w / VS));
      g.box(rx, topY, b.z - 1, rx, topY + 1, b.z + 1, PALETTE.ironDark, 'metal');
    }
    if (b.x <= A) g.box(b.x, topY, b.z, A + 1, topY, b.z, PALETTE.ironDark, 'metal');
    else if (b.x >= B) g.box(B - 1, topY, b.z, b.x, topY, b.z, PALETTE.ironDark, 'metal');
    if (b.z >= D_WALL) g.box(b.x, topY, D_WALL - 1, b.x, topY, b.z, PALETTE.ironDark, 'metal');
    else if (b.z <= C) g.box(b.x, topY, b.z, b.x, topY, C + 1, PALETTE.ironDark, 'metal');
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
        phase: idx * 0.52,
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
    skirtStyle: 'rough_hewn_amethyst_stone_plinth_and_porch_piers',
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
  handle.kineticParts = kineticParts;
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
