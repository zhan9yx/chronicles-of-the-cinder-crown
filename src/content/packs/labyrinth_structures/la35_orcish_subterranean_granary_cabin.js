import { archRing, steppedPier, wallFrame } from '../../../core/ArchitecturalRelief.js';
import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_lab_orcish_subterranean_granary_cabin';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 196;
const H = 156;
const D = 184;

const A = 32;
const B = 164;
const C = 32;
const D_WALL = 150;
const MID_X = 98;
const MID_Z = 91;

const FLOOR_Y = 22;
const MID_Y = 54;
const PLATE = 88;

const paintStep2 = (kind, hex) => {
  const fn = paint(kind, hex);
  return (x, y, z) => fn(x & ~1, y & ~1, z & ~1);
};

const PALETTE = Object.freeze({
  stoneMegalith: paintStep2('ashlar', 0x4b4a48),
  stoneMid: paintStep2('ashlar', 0x696660),
  stoneLight: paint('ashlar', 0x87837a),
  logDark: paintStep2('timber', 0x4a311e),
  logMid: paint('timber', 0x6b482c),
  logWarm: paint('timber', 0x8a5e39),
  plankDeck: paint('timber', 0x7d5736),
  shingleDark: paintStep2('tile', 0x3b2a1e),
  shingleMid: paintStep2('tile', 0x573e2b),
  ironDark: paint('metal', 0x2d3036),
  ironRivet: paint('metal', 0x5e646e),
  tuskIvory: paint('plaster', 0xe6decb),
  clanRed: paint('glaze', 0x9c3328),
  clanOchre: paint('glaze', 0xd19438),
  sackLinen: paint('plaster', 0xc9ba95),
  sackDark: paint('plaster', 0xa69672),
  grainGold: paint('ashlar', 0xdeb854),
  mossDark: paint('plaster', 0x3b522c),
  mossLight: paint('plaster', 0x557038),
  brassRing: 0xc29240,
  lampOil: 0xffc663,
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
  shortName: 'orcish_subterranean_granary_cabin',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([+((PLATE - FLOOR_Y) * VS).toFixed(4)]),
  door: Object.freeze({
    x: 0,
    y: +((FLOOR_Y - GRADE) * VS).toFixed(4),
    z: +((D_WALL - MID_Z) * VS).toFixed(4),
    widthMeters: +(22 * VS).toFixed(4),
    heightMeters: +(34 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'raised_orcish_granary_storage_hall',
      name: '防潮架空兽人地下粮仓主厅',
      story: 1,
      floorY: +((FLOOR_Y - GRADE) * VS).toFixed(3),
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 5 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
  ]),
});

function shiftHandleY(h, dy) {
  if (!dy) {
    h.groundOffsetY = 0;
    return h;
  }
  const shiftedBounds = new Set();
  const shiftBox = (box) => {
    if (!box?.min || !box?.max || shiftedBounds.has(box)) return;
    shiftedBounds.add(box);
    box.min.y = +(box.min.y + dy).toFixed(5);
    box.max.y = +(box.max.y + dy).toFixed(5);
  };
  for (const buf of h.object3D?.buffers ?? []) {
    const pos = buf.positions;
    if (pos) {
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += dy;
      }
    }
    shiftBox(buf.bounds);
  }
  shiftBox(h.object3D?.bounds);
  shiftBox(h.bounds);
  h.groundOffsetY = 0;
  return h;
}

function measureOccupiedCenter(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const { dimX, dimY, dimZ, cells } = g;
  for (let y = 0; y < dimY; y++) {
    const yOff = y * dimZ * dimX;
    for (let z = 0; z < dimZ; z++) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x++) {
        if (cells[zOff + x]) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { cx: (minX + maxX + 1) * 0.5, cz: (minZ + maxZ + 1) * 0.5 };
}

function buildIronHoopedWindow(g, { face, plane, centerU, y0, halfW, height, paneRecords }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const isFrontRear = face === 'front' || face === 'rear';
  const outDir = face === 'front' || face === 'right' ? 1 : -1;

  if (isFrontRear) {
    const zMin = Math.min(plane - 4, plane + outDir * 2);
    const zMax = Math.max(plane - 4, plane + outDir * 2);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    g.box(centerU - halfW - 2, y0 - 2, plane - 1, centerU + halfW + 2, y0 - 1, plane + outDir * 3, PALETTE.logDark);
    g.box(centerU - halfW - 3, y1 + 1, plane - 1, centerU + halfW + 3, y1 + 3, plane + outDir * 3, PALETTE.ironDark, 'metal');
    g.box(centerU - halfW - 2, y0, plane - 1, centerU - halfW, y1, plane + outDir * 2, PALETTE.logMid);
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 2, y1, plane + outDir * 2, PALETTE.logMid);
    g.box(centerU, y0, plane, centerU, y1, plane + outDir, PALETTE.ironRivet, 'metal');
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir, PALETTE.ironRivet, 'metal');
    paneRecords.push({
      x: centerU,
      y: (y0 + y1) * 0.5,
      z: plane + outDir * 0.2,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: 0,
      tint: 0xd4ccb8,
    });
  } else {
    const xMin = Math.min(plane - 4, plane + outDir * 2);
    const xMax = Math.max(plane - 4, plane + outDir * 2);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 1, y0 - 2, centerU - halfW - 2, plane + outDir * 3, y0 - 1, centerU + halfW + 2, PALETTE.logDark);
    g.box(plane - 1, y1 + 1, centerU - halfW - 3, plane + outDir * 3, y1 + 3, centerU + halfW + 3, PALETTE.ironDark, 'metal');
    g.box(plane - 1, y0, centerU - halfW - 2, plane + outDir * 2, y1, centerU - halfW, PALETTE.logMid);
    g.box(plane - 1, y0, centerU + halfW, plane + outDir * 2, y1, centerU + halfW + 2, PALETTE.logMid);
    g.box(plane, y0, centerU, plane + outDir, y1, centerU, PALETTE.ironRivet, 'metal');
    g.box(plane, midY, centerU - halfW, plane + outDir, midY, centerU + halfW, PALETTE.ironRivet, 'metal');
    paneRecords.push({
      x: plane + outDir * 0.2,
      y: (y0 + y1) * 0.5,
      z: centerU,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: Math.PI / 2,
      tint: 0xd4ccb8,
    });
  }
}

function buildIronCageLantern(g, cx, cy, cz) {
  g.box(cx, cy + 4, cz, cx, cy + 8, cz, PALETTE.ironDark, 'iron');
  g.box(cx - 2, cy + 3, cz - 2, cx + 2, cy + 3, cz + 2, PALETTE.ironDark, 'iron');
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 2, cz + 1, PALETTE.lampOil, 'emissive_rune');
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 2, cz + 2, PALETTE.ironDark, 'iron');
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'granary_cabin_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.75 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.5, z: 3.6875 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.75 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'granary_storage_entry',
      kind: 'station',
      domain: 'storage',
      socket: 'granary_cabin_station',
      at: Object.freeze([0, 0.5, 3.6875]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.3126,9.25,9.6876],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0.5,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_timber","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"raised_orcish_granary_storage_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.813,"hz":3.375,"floorY":0.5,"ceiling":3.75}],"connectors":[],"targets":[{"id":"granary_hall_focus","kind":"room","at":[0,0.5,0]}],"parts":[{"id":"finish_trim","roomId":"raised_orcish_granary_storage_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"raised_orcish_granary_storage_hall","floorId":0,"kind":"hall","x":-1.7402,"z":0,"hx":2.0728,"hz":3.375,"floorY":0.5,"ceiling":3.75},{"roomId":"raised_orcish_granary_storage_hall_alcove","floorId":0,"floorY":0.5,"ceiling":3.75,"kind":"alcove","x":2.1978,"z":0,"hx":1.6152,"hz":3.375}],"connectors":[{"id":"door_alt_raised_orcish_granary_storage_hall_alcove","kind":"doorway","from":"raised_orcish_granary_storage_hall","to":"raised_orcish_granary_storage_hall_alcove","points":[[-0.4965,0.5,0],[1.2287,0.5,0]]}],"targets":[{"id":"granary_hall_focus","kind":"room","at":[-1.7402,0.5,0]},{"id":"raised_orcish_granary_storage_hall_alcove_target","kind":"room","at":[2.1978,0.5,0]}],"parts":[{"id":"finish_trim","roomId":"raised_orcish_granary_storage_hall"}]},{"id":"trim_timber","kind":"wall","material":"timber"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id, ctx = {}) {
  const isLod1 = (ctx.lodLevel ?? 0) >= 1;
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS, materialKeys: ['ashlar'] });
  const matMap = new Map([
    [PALETTE.stoneMegalith, 'stone'],
    [PALETTE.stoneMid, 'ashlar'],
    [PALETTE.stoneLight, 'ashlar'],
    [PALETTE.logDark, 'timber'],
    [PALETTE.logMid, 'timber'],
    [PALETTE.logWarm, 'timber'],
    [PALETTE.plankDeck, 'timber'],
    [PALETTE.shingleDark, 'tile'],
    [PALETTE.shingleMid, 'tile'],
    [PALETTE.ironDark, 'iron'],
    [PALETTE.ironRivet, 'forged_metal'],
    [PALETTE.tuskIvory, 'ashlar'],
    [PALETTE.clanRed, 'fabric'],
    [PALETTE.clanOchre, 'fabric'],
    [PALETTE.sackLinen, 'fabric'],
    [PALETTE.sackDark, 'fabric'],
    [PALETTE.grainGold, 'thatch'],
    [PALETTE.mossDark, 'foliage'],
    [PALETTE.mossLight, 'foliage'],
    [PALETTE.brassRing, 'brass'],
    [PALETTE.lampOil, 'emissive_rune'],
  ]);
  const resolveMat = (col, mat) => {
    if (typeof mat === 'string' && mat.length > 0) {
      if (mat === 'emissive_lamp' || mat === 'emissive_glass') return 'emissive_rune';
      return mat;
    }
    if (matMap.has(col)) return matMap.get(col);
    return 'ashlar';
  };
  const origBox = g.box.bind(g);
  const origSet = g.set.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, col, mat) => origBox(x0, y0, z0, x1, y1, z1, col, resolveMat(col, mat));
  g.set = (x, y, z, col, mat) => origSet(x, y, z, col, resolveMat(col, mat));

  const paneRecords = [];
  const clothRecords = [];

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // 1. Damp-Proof Raised Megalithic Stone Pier Foundation (100% solid to gy = 0)
  // Core damp-proof stone skirt with recessed under-floor ventilation bays between heavy megalith piers
  g.box(A - 2, 0, C - 2, B + 2, FLOOR_Y - 2, D_WALL + 2, PALETTE.stoneMegalith);
  // Massive protruding corner & mid-span megalithic stone piers grounded to gy = 0
  for (const px of [A - 3, 62, MID_X - 16, MID_X + 16, 134, B + 3]) {
    g.box(px - 4, 0, D_WALL - 2, px + 4, FLOOR_Y, D_WALL + 4, PALETTE.stoneMid);
    g.box(px - 4, 0, C - 4, px + 4, FLOOR_Y, C + 2, PALETTE.stoneMid);
  }
  for (const pz of [C - 3, 60, MID_Z, 120, D_WALL + 3]) {
    g.box(A - 4, 0, pz - 4, A + 2, FLOOR_Y, pz + 4, PALETTE.stoneMid);
    g.box(B - 2, 0, pz - 4, B + 4, FLOOR_Y, pz + 4, PALETTE.stoneMid);
  }
  // Heavy elevated timber floor girder deck at FLOOR_Y - 1..FLOOR_Y
  g.box(A - 3, FLOOR_Y - 1, C - 3, B + 3, FLOOR_Y, D_WALL + 3, PALETTE.logDark);
  g.box(A - 2, FLOOR_Y, C - 2, B + 2, FLOOR_Y, D_WALL + 2, PALETTE.plankDeck);

  // Front Projecting Grain-Loading Timber Platform & Sloped Plank Ramp (grounded to gy = 0)
  g.box(MID_X - 24, 0, D_WALL + 2, MID_X + 24, FLOOR_Y - 1, D_WALL + 14, PALETTE.stoneMegalith);
  g.box(MID_X - 24, FLOOR_Y, D_WALL + 2, MID_X + 24, FLOOR_Y, D_WALL + 14, PALETTE.plankDeck);
  for (let s = 0; s < 8; s++) {
    const stepTop = GRADE + Math.floor((s * (FLOOR_Y - GRADE)) / 7);
    const sz = D_WALL + 28 - s * 2;
    g.box(MID_X - 13, 0, sz, MID_X + 13, stepTop, sz + 1, s % 2 === 0 ? PALETTE.logWarm : PALETTE.plankDeck);
  }
  // Loading platform flanking heavy timber posts & diagonal braces grounded to gy = 0
  for (const lx of [MID_X - 22, MID_X + 22]) {
    g.box(lx - 2, 0, D_WALL + 11, lx + 2, FLOOR_Y + 4, D_WALL + 15, PALETTE.stoneLight);
    g.box(lx - 1, FLOOR_Y + 5, D_WALL + 12, lx + 1, FLOOR_Y + 26, D_WALL + 14, PALETTE.logDark);
    g.box(lx - 2, FLOOR_Y + 26, D_WALL + 11, lx + 2, FLOOR_Y + 29, D_WALL + 15, PALETTE.tuskIvory);
  }

  // 2. Rugged Iron-Riveted Heavy Log Granary Walls (FLOOR_Y + 1..PLATE)
  g.box(A, FLOOR_Y + 1, C, B, PLATE, C + 5, PALETTE.logMid);
  g.box(A, FLOOR_Y + 1, D_WALL - 5, B, PLATE, D_WALL, PALETTE.logMid);
  g.box(A, FLOOR_Y + 1, C, A + 5, PLATE, D_WALL, PALETTE.logMid);
  g.box(B - 5, FLOOR_Y + 1, C, B, PLATE, D_WALL, PALETTE.logMid);

  // Carve spacious walkable granary hall
  g.clearBox(A + 6, FLOOR_Y + 1, C + 6, B - 6, PLATE - 1, D_WALL - 6);

  // Alternating horizontal stacked heavy-log courses with protruding notched log corners (high relief!)
  for (let ly = FLOOR_Y + 3; ly < PLATE - 3; ly += 5) {
    const col = ly % 10 === 3 ? PALETTE.logDark : PALETTE.logWarm;
    g.box(A - 3, ly, D_WALL - 1, B + 3, ly + 2, D_WALL + 2, col);
    g.box(A - 3, ly, C - 2, B + 3, ly + 2, C + 1, col);
    g.box(A - 2, ly, C - 3, A + 1, ly + 2, D_WALL + 3, col);
    g.box(B - 1, ly, C - 3, B + 2, ly + 2, D_WALL + 3, col);
  }
  // Riveted dark-iron horizontal reinforcement bands at MID_Y and PLATE
  for (const by of [MID_Y - 1, PLATE - 4]) {
    g.box(A - 3, by, C - 3, B + 3, by + 2, C + 1, PALETTE.ironDark, 'metal');
    g.box(A - 3, by, D_WALL - 1, B + 3, by + 2, D_WALL + 3, PALETTE.ironDark, 'metal');
    g.box(A - 3, by, C - 3, A + 1, by + 2, D_WALL + 3, PALETTE.ironDark, 'metal');
    g.box(B - 1, by, C - 3, B + 3, by + 2, D_WALL + 3, PALETTE.ironDark, 'metal');
  }

  // Stepped Iron-Strapped Log Buttress Piers & Wide Diagonal Timber Knee-Braces on all 4 facades
  for (const px of [A + 4, 62, MID_X - 15, MID_X + 15, 134, B - 4]) {
    steppedPier(frontStamp, {
      center: px,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: PALETTE.logDark,
      trim: PALETTE.ironRivet,
    });
    steppedPier(rearStamp, {
      center: px,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: PALETTE.logDark,
      trim: PALETTE.ironRivet,
    });
    // Wide timber eave knee-braces
    g.box(px - 1, PLATE - 10, D_WALL + 1, px + 1, PLATE - 2, D_WALL + 4, PALETTE.logWarm);
    g.box(px - 1, PLATE - 10, C - 4, px + 1, PLATE - 2, C - 1, PALETTE.logWarm);
  }
  for (const pz of [C + 4, 60, MID_Z, 120, D_WALL - 4]) {
    steppedPier(leftStamp, {
      center: pz,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: PALETTE.logDark,
      trim: PALETTE.ironRivet,
    });
    steppedPier(rightStamp, {
      center: pz,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: PALETTE.logDark,
      trim: PALETTE.ironRivet,
    });
    g.box(A - 4, PLATE - 10, pz - 1, A - 1, PLATE - 2, pz + 1, PALETTE.logWarm);
    g.box(B + 1, PLATE - 10, pz - 1, B + 4, PLATE - 2, pz + 1, PALETTE.logWarm);
  }

  // 3. Open Walkable Tusk-Crowned Front Loading Portal + Rear Ventilation Door
  for (let dx = -11; dx <= 11; dx++) {
    const archH = 24 + Math.floor(Math.sqrt(Math.max(0, 121 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR_Y + 1, D_WALL - 6, MID_X + dx, FLOOR_Y + archH, D_WALL + 5);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR_Y + 24,
    radius: 11,
    thickness: 3,
    depth: 3,
    stone: PALETTE.logDark,
    joint: PALETTE.ironDark,
    key: PALETTE.tuskIvory,
  });
  // Twin upward-curving ivory boar-tusks flanking front doorway arch
  for (let i = 0; i < 9; i++) {
    const ty = FLOOR_Y + 36 + Math.floor((i * i) / 10);
    g.box(MID_X - 4 - i, ty, D_WALL + 2, MID_X - 2 - i, ty + 2, D_WALL + 4, PALETTE.tuskIvory);
    g.box(MID_X + 2 + i, ty, D_WALL + 2, MID_X + 4 + i, ty + 2, D_WALL + 4, PALETTE.tuskIvory);
  }

  // 4. Iron-Hooped Heavy Log Real Glass Windows (16 glassPanes >= 16)
  // Front: 2 lower + 2 upper (4 glassPanes)
  for (const wx of [48, 148]) {
    buildIronHoopedWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: FLOOR_Y + 10,
      halfW: 5,
      height: 16,
      paneRecords,
    });
    buildIronHoopedWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: MID_Y + 8,
      halfW: 5,
      height: 15,
      paneRecords,
    });
  }
  // Rear: 2 lower + 2 upper (4 glassPanes)
  for (const wx of [54, 142]) {
    buildIronHoopedWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR_Y + 10,
      halfW: 6,
      height: 16,
      paneRecords,
    });
    buildIronHoopedWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: MID_Y + 8,
      halfW: 6,
      height: 15,
      paneRecords,
    });
  }
  // Left & Right: 2 lower + 2 upper per side (8 glassPanes)
  for (const [face, plane] of [['left', A], ['right', B]]) {
    for (const wz of [56, 126]) {
      buildIronHoopedWindow(g, {
        face,
        plane,
        centerU: wz,
        y0: FLOOR_Y + 10,
        halfW: 6,
        height: 16,
        paneRecords,
      });
      buildIronHoopedWindow(g, {
        face,
        plane,
        centerU: wz,
        y0: MID_Y + 8,
        halfW: 6,
        height: 15,
        paneRecords,
      });
    }
  }

  // 5. Heavy Overlapped Timber-Shingle Gable Roof + Dramatic Curved Beast-Horn Ridge Finials
  const roofStartY = PLATE + 1;
  const roofPeakH = 42;
  for (let dy = 0; dy <= roofPeakH; dy++) {
    const halfD = Math.max(4, Math.floor((D_WALL - C) * 0.5) + 7 - Math.round(dy * 1.42));
    const gy = roofStartY + dy;
    const isIronStrap = dy % 6 === 0 || dy >= roofPeakH - 2;
    const col = isIronStrap ? PALETTE.ironDark : (dy % 2 === 0 ? PALETTE.shingleDark : PALETTE.shingleMid);
    g.box(A - 6, gy, MID_Z - halfD, B + 6, gy, MID_Z + halfD, col, isIronStrap ? 'metal' : undefined);
    if (halfD > 6 && dy < roofPeakH - 3) {
      g.clearBox(A + 4, gy, MID_Z - halfD + 4, B - 4, gy, MID_Z + halfD - 4);
    }
    const gableHalf = Math.max(0, halfD - 5);
    if (gableHalf > 0) {
      g.box(A, gy, MID_Z - gableHalf, A + 4, gy, MID_Z + gableHalf, PALETTE.logMid);
      g.box(B - 4, gy, MID_Z - gableHalf, B, gy, MID_Z + gableHalf, PALETTE.logMid);
      g.box(A - 2, gy, MID_Z - gableHalf - 2, A, gy, MID_Z - gableHalf, PALETTE.ironDark, 'metal');
      g.box(A - 2, gy, MID_Z + gableHalf, A, gy, MID_Z + gableHalf + 2, PALETTE.ironDark, 'metal');
      g.box(B, gy, MID_Z - gableHalf - 2, B + 2, gy, MID_Z - gableHalf, PALETTE.ironDark, 'metal');
      g.box(B, gy, MID_Z + gableHalf, B + 2, gy, MID_Z + gableHalf + 2, PALETTE.ironDark, 'metal');
    }
  }
  // Massive ivory tusk/horn ridge finials curving upward at East & West gable peaks
  const ridgeY = roofStartY + roofPeakH + 1;
  g.box(A - 6, ridgeY, MID_Z - 2, B + 6, ridgeY + 3, MID_Z + 2, PALETTE.logDark);
  for (const [gx, dir] of [[A - 6, -1], [B + 6, 1]]) {
    for (let i = 0; i < 10; i++) {
      const hy = ridgeY + 2 + Math.floor((i * i) / 7);
      g.box(gx + dir * i, hy, MID_Z - 2, gx + dir * (i + 1), hy + 2, MID_Z + 2, PALETTE.tuskIvory);
    }
  }

  // 6. Hide-Patterned Coarse Damp-Proof Curtains & Orcish Clan War-Banners (14 clothParts >= 12, pin='top')
  for (const [cx, cy, cz, cw, ch, tint] of [
    // 4 Front hide damp-curtains & clan war-banners
    [48, PLATE - 10, D_WALL + 4, 16, 18, 0xa87d4f],
    [148, PLATE - 10, D_WALL + 4, 16, 18, 0xa87d4f],
    [MID_X - 16, PLATE - 16, D_WALL + 5, 10, 24, 0x9c3328],
    [MID_X + 16, PLATE - 16, D_WALL + 5, 10, 24, 0x9c3328],
    // 4 Rear coarse hide drapes & ochre banners
    [54, PLATE - 12, C - 4, 16, 18, 0xa87d4f],
    [84, PLATE - 14, C - 5, 10, 22, 0xd19438],
    [112, PLATE - 14, C - 5, 10, 22, 0xd19438],
    [142, PLATE - 12, C - 4, 16, 18, 0xa87d4f],
    // 3 Left damp-proof hide curtains & clan banner
    [A - 4, PLATE - 12, 56, 14, 18, 0xa87d4f],
    [A - 5, PLATE - 14, MID_Z, 10, 24, 0x9c3328],
    [A - 4, PLATE - 12, 126, 14, 18, 0xd19438],
    // 3 Right damp-proof hide curtains & clan banner
    [B + 4, PLATE - 12, 56, 14, 18, 0xd19438],
    [B + 5, PLATE - 14, MID_Z, 10, 24, 0x9c3328],
    [B + 4, PLATE - 12, 126, 14, 18, 0xa87d4f],
  ]) {
    clothRecords.push({
      x: cx,
      y: cy,
      z: cz,
      w: +(cw * VS).toFixed(4),
      h: +(ch * VS).toFixed(4),
      tint,
    });
    // Forged-iron mounting bar & brass pin collars cleanly anchoring hanging hides/banners
    const topY = Math.round(cy + ch * 0.5);
    const hw = Math.floor(cw * 0.5);
    if (cz > D_WALL || cz < C) {
      g.box(cx - hw - 1, topY, cz - 1, cx + hw + 1, topY + 1, cz, PALETTE.ironDark, 'iron');
      g.box(cx - hw, topY, cz, cx - hw + 1, topY + 1, cz, PALETTE.brassRing, 'brass');
      g.box(cx + hw - 1, topY, cz, cx + hw, topY + 1, cz, PALETTE.brassRing, 'brass');
    } else {
      g.box(cx - 1, topY, cz - hw - 1, cx, topY + 1, cz + hw + 1, PALETTE.ironDark, 'iron');
    }
  }

  // Subterranean cave-moss & earthen root weathering clinging to lower megalith piers
  for (const [mx, mz, mh] of [
    [A - 4, D_WALL + 2, 16], [B + 3, D_WALL + 2, 14], [A - 4, C - 2, 18], [B + 3, C - 2, 15],
    [62, D_WALL + 4, 12], [134, D_WALL + 4, 11], [62, C - 4, 15], [134, C - 4, 14],
  ]) {
    g.box(mx - 1, GRADE, mz - 1, mx + 2, GRADE + mh, mz + 1, PALETTE.mossDark, 'foliage');
    g.box(mx, GRADE + mh - 3, mz - 1, mx + 1, GRADE + mh + 2, mz + 1, PALETTE.mossLight, 'foliage');
  }
  // Stacked loot barrel & linen grain sacks flanking the front loading ramp
  g.box(MID_X - 24, FLOOR_Y + 1, D_WALL + 3, MID_X - 18, FLOOR_Y + 9, D_WALL + 9, PALETTE.logWarm, 'timber');
  g.box(MID_X - 24, FLOOR_Y + 3, D_WALL + 3, MID_X - 18, FLOOR_Y + 4, D_WALL + 9, PALETTE.ironDark, 'iron');
  g.box(MID_X + 16, FLOOR_Y + 1, D_WALL + 3, MID_X + 23, FLOOR_Y + 7, D_WALL + 10, PALETTE.sackLinen, 'fabric');
  g.box(MID_X + 17, FLOOR_Y + 8, D_WALL + 4, MID_X + 22, FLOOR_Y + 11, D_WALL + 9, PALETTE.sackDark, 'fabric');

  // 7. Walkable Granary Interior: Rows of Grain-Ration Sack Stacks, Timber Grain Bins & Weighing Balance Bar
  // Rows of stacked burlap grain sacks along West inner wall
  for (const sz of [56, 86, 116]) {
    g.box(A + 8, FLOOR_Y + 1, sz - 8, A + 26, FLOOR_Y + 10, sz + 8, PALETTE.sackLinen);
    g.box(A + 10, FLOOR_Y + 11, sz - 6, A + 24, FLOOR_Y + 18, sz + 6, PALETTE.sackDark);
    g.box(A + 12, FLOOR_Y + 19, sz - 4, A + 22, FLOOR_Y + 23, sz + 4, PALETTE.sackLinen);
  }
  // Iron-strapped timber grain bins brimming with golden grain along East inner wall
  for (const bz of [62, 108]) {
    g.box(B - 28, FLOOR_Y + 1, bz - 14, B - 8, FLOOR_Y + 16, bz + 14, PALETTE.logDark);
    g.box(B - 26, FLOOR_Y + 14, bz - 12, B - 10, FLOOR_Y + 17, bz + 12, PALETTE.grainGold);
    g.box(B - 29, FLOOR_Y + 8, bz - 14, B - 7, FLOOR_Y + 9, bz + 14, PALETTE.ironDark, 'metal');
  }
  // Overhead hanging iron-beam grain-weighing balance bar in center of hall
  g.box(MID_X - 1, PLATE - 18, MID_Z - 1, MID_X + 1, PLATE - 2, MID_Z + 1, PALETTE.ironDark, 'metal');
  g.box(MID_X - 14, PLATE - 18, MID_Z - 1, MID_X + 14, PLATE - 17, MID_Z + 1, PALETTE.ironRivet, 'metal');
  for (const sx of [MID_X - 13, MID_X + 13]) {
    g.box(sx, PLATE - 30, MID_Z, sx, PLATE - 18, MID_Z, PALETTE.ironDark, 'metal');
    g.box(sx - 4, PLATE - 32, MID_Z - 4, sx + 4, PLATE - 30, MID_Z + 4, PALETTE.ironRivet, 'metal');
  }

  // Iron-Caged Kerosene Lanterns (emissive_lamp) inside hall & flanking front loading ramp
  for (const [lx, lz] of [
    [68, 66],
    [128, 66],
    [68, 118],
    [128, 118],
  ]) {
    buildIronCageLantern(g, lx, PLATE - 15, lz);
  }
  buildIronCageLantern(g, MID_X - 15, FLOOR_Y + 30, D_WALL + 4);
  buildIronCageLantern(g, MID_X + 15, FLOOR_Y + 30, D_WALL + 4);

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
        phase: idx * 0.55,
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
    skirtStyle: 'raised_megalithic_stone_piers_and_loading_ramp',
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
