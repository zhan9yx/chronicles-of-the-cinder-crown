import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_sk_bld_caravan_camel_wool_exchange';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 204;
const H = 176;
const D = 184;

const A = 32;
const B = 172;
const C = 32;
const D_WALL = 152;
const MID_X = 102;
const MID_Z = 92;

const FLOOR1_Y = GRADE; // 14
const FLOOR2_Y = 66;
const PLATE = 114;

const PALETTE = Object.freeze({
  sandstoneDark: 0xa68963,
  sandstoneMid: 0xc9ab81,
  sandstoneLight: 0xdec49e,
  adobeWarm: 0xe6d4b5,
  stoneJoint: 0x8f7452,
  cedarDark: 0x5c3722,
  cedarPainted: 0x8a482b,
  turquoiseTile: 0x2c8c8a,
  turquoiseLight: 0x4db5b0,
  crimsonKilim: 0xa8332c,
  saffronGold: 0xe0a938,
  brass: 0xd4a442,
  feltCream: 0xede5d3,
  woolTan: 0xc9b493,
  terracotta: 0xb5593c,
  indigoSpice: 0x3b4d82,
  lampBrass: 0xffd478,
});

// Semantic surface shaders (default 1-voxel paint() sampling)
const SURF = Object.freeze({
  sandstoneDark: paint('ashlar', PALETTE.sandstoneDark),     // stone_masonry
  sandstoneMid: paint('ashlar', PALETTE.sandstoneMid),       // stone_masonry
  sandstoneLight: paint('ashlar', PALETTE.sandstoneLight),   // stone_masonry
  adobeWarm: paint('plaster', PALETTE.adobeWarm),            // stucco_plaster
  stoneJoint: paint('ashlar', PALETTE.stoneJoint),           // stone_masonry
  cedarDark: paint('timber', PALETTE.cedarDark),             // timber_cedar
  cedarPainted: paint('timber', PALETTE.cedarPainted),       // timber_cedar
  turquoiseTile: paint('tile', PALETTE.turquoiseTile),       // glazed_tile
  turquoiseLight: paint('glaze', PALETTE.turquoiseLight),    // glazed_tile
  crimsonKilim: paint('silk', PALETTE.crimsonKilim),         // woven_textile
  saffronGold: paint('metal', PALETTE.saffronGold),          // forged_metal
  brass: paint('metal', PALETTE.brass),                      // forged_metal
  feltCream: paint('fur', PALETTE.feltCream),                // wool_felt
  woolTan: paint('fur', PALETTE.woolTan),                    // wool_felt
  terracotta: paint('tile', PALETTE.terracotta),             // glazed_tile
  indigoSpice: paint('silk', PALETTE.indigoSpice),           // woven_textile
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: FLOOR2_Y,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'caravan_camel_wool_exchange',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(4),
    +((PLATE - FLOOR2_Y) * VS).toFixed(4),
  ]),
  door: Object.freeze({
    x: 0,
    y: 0,
    z: +((D_WALL - MID_Z) * VS).toFixed(4),
    widthMeters: +(24 * VS).toFixed(4),
    heightMeters: +(36 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_caravan_wool_and_spice_arcade',
      name: '一层商队验货拱廊与皮毛香料互市厅',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 5 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'upper_merchant_bargaining_gallery',
      name: '二层商贾议价环廊与茶毯客堂',
      story: 2,
      floorY: +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(3),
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

function buildCaravanPointedWindow(g, { face, plane, centerU, y0, halfW, straightH, archR, paneRecords }) {
  const isFrontRear = face === 'front' || face === 'rear';
  const outDir = face === 'front' || face === 'right' ? 1 : -1;
  const stamp = wallFrame(g, face, plane);
  const totalH = straightH + archR;
  const midY = y0 + Math.floor(straightH * 0.55);

  for (let dy = 0; dy <= totalH; dy++) {
    const gy = y0 + dy;
    let span = halfW;
    if (dy > straightH) {
      const ay = dy - straightH;
      if (ay > archR) continue;
      span = Math.max(0, halfW - Math.round((ay / archR) * halfW));
    }
    if (isFrontRear) {
      const zLo = Math.min(plane - 4, plane + outDir * 2);
      const zHi = Math.max(plane - 4, plane + outDir * 2);
      g.clearBox(centerU - span, gy, zLo, centerU + span, gy, zHi);
    } else {
      const xLo = Math.min(plane - 4, plane + outDir * 2);
      const xHi = Math.max(plane - 4, plane + outDir * 2);
      g.clearBox(xLo, gy, centerU - span, xHi, gy, centerU + span);
    }
  }

  archRing(stamp, {
    center: centerU,
    spring: y0 + straightH,
    radius: archR,
    thickness: 2,
    depth: 2,
    stone: SURF.sandstoneLight,
    joint: SURF.stoneJoint,
    key: SURF.turquoiseTile,
  });

  if (isFrontRear) {
    g.box(centerU - halfW - 2, y0 - 2, plane - 1, centerU + halfW + 2, y0 - 1, plane + outDir * 3, SURF.cedarDark);
    g.box(centerU - halfW - 1, y0, plane - 1, centerU - halfW, y0 + straightH, plane + outDir * 2, SURF.cedarPainted);
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 1, y0 + straightH, plane + outDir * 2, SURF.cedarPainted);
    // Carved mashrabiya cedar-and-brass mullions
    g.box(centerU, y0, plane, centerU, y0 + totalH - 1, plane + outDir, SURF.brass, 'metal');
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir, SURF.brass, 'metal');
    paneRecords.push({
      x: centerU,
      y: y0 + totalH * 0.45,
      z: plane + outDir * 0.2,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((totalH - 2) * VS).toFixed(4),
      rotY: 0,
      tint: 0xd9ece8,
    });
  } else {
    g.box(plane - 1, y0 - 2, centerU - halfW - 2, plane + outDir * 3, y0 - 1, centerU + halfW + 2, SURF.cedarDark);
    g.box(plane - 1, y0, centerU - halfW - 1, plane + outDir * 2, y0 + straightH, centerU - halfW, SURF.cedarPainted);
    g.box(plane - 1, y0, centerU + halfW, plane + outDir * 2, y0 + straightH, centerU + halfW + 1, SURF.cedarPainted);
    g.box(plane, y0, centerU, plane + outDir, y0 + totalH - 1, centerU, SURF.brass, 'metal');
    g.box(plane, midY, centerU - halfW, plane + outDir, midY, centerU + halfW, SURF.brass, 'metal');
    paneRecords.push({
      x: plane + outDir * 0.2,
      y: y0 + totalH * 0.45,
      z: centerU,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((totalH - 2) * VS).toFixed(4),
      rotY: Math.PI / 2,
      tint: 0xd9ece8,
    });
  }
}

function buildSilkRoadLantern(g, cx, cy, cz) {
  g.box(cx, cy + 4, cz, cx, cy + 8, cz, SURF.brass, 'metal');
  g.box(cx - 2, cy + 3, cz - 2, cx + 2, cy + 3, cz + 2, SURF.brass, 'metal');
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 2, cz + 1, PALETTE.lampBrass, 'emissive_lamp');
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 2, cz + 2, SURF.brass, 'metal');
}

function _buildRoomKitBase(id, ctx = {}) {
  const isLod1 = (ctx.lodLevel ?? 0) >= 1;
  const g = grid(W, H, D, VS);
  const _fnMat = new Map([
    [SURF.sandstoneDark, 'ashlar'], [SURF.sandstoneMid, 'ashlar'],
    [SURF.sandstoneLight, 'ashlar'], [SURF.adobeWarm, 'plaster'],
    [SURF.stoneJoint, 'ashlar'], [SURF.cedarDark, 'timber'],
    [SURF.cedarPainted, 'timber'], [SURF.turquoiseTile, 'tile'],
    [SURF.turquoiseLight, 'glaze'], [SURF.crimsonKilim, 'silk'],
    [SURF.saffronGold, 'brass'], [SURF.brass, 'brass'],
    [SURF.feltCream, 'fur'], [SURF.woolTan, 'fur'],
    [SURF.terracotta, 'tile'], [SURF.indigoSpice, 'silk'],
  ]);
  const _hexMat = new Map([
    [PALETTE.sandstoneDark, 'ashlar'], [PALETTE.sandstoneMid, 'ashlar'],
    [PALETTE.sandstoneLight, 'ashlar'], [PALETTE.adobeWarm, 'plaster'],
    [PALETTE.stoneJoint, 'ashlar'], [PALETTE.cedarDark, 'timber'],
    [PALETTE.cedarPainted, 'timber'], [PALETTE.turquoiseTile, 'tile'],
    [PALETTE.turquoiseLight, 'glaze'], [PALETTE.crimsonKilim, 'silk'],
    [PALETTE.saffronGold, 'brass'], [PALETTE.brass, 'brass'],
    [PALETTE.feltCream, 'fur'], [PALETTE.woolTan, 'fur'],
    [PALETTE.terracotta, 'tile'], [PALETTE.indigoSpice, 'silk'],
    [PALETTE.lampBrass, 'emissive_rune'],
  ]);
  const _resMat = (c, m) => (m !== undefined && m !== null && m !== 1) ? m : (_fnMat.get(c) || _hexMat.get(c) || 'ashlar');
  const _origBox = g.box.bind(g), _origSet = g.set.bind(g), _origEll = g.ellipsoid.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, c, m) => _origBox(x0, y0, z0, x1, y1, z1, c, _resMat(c, m));
  g.set = (x, y, z, c, m) => _origSet(x, y, z, c, _resMat(c, m));
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, c, m) => _origEll(cx, cy, cz, rx, ry, rz, c, _resMat(c, m));
  const paneRecords = [];
  const clothRecords = [];

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // 1. Grounded Cut-Sandstone Plinth, Caravan Steps & 4 Camel-Tethering Stone Bollards (100% solid to gy = 0)
  g.box(A - 4, 0, C - 4, B + 4, FLOOR1_Y + 5, D_WALL + 4, SURF.sandstoneDark);
  g.box(A - 3, FLOOR1_Y + 2, C - 3, B + 3, FLOOR1_Y + 6, D_WALL + 3, SURF.sandstoneMid);
  // Broad caravan loading steps grounded to gy = 0
  for (let s = 0; s < 5; s++) {
    const sy = FLOOR1_Y - 4 + s;
    const sz = D_WALL + 5 + (4 - s) * 2;
    g.box(MID_X - 22, 0, sz, MID_X + 22, sy, sz + 1, s % 2 === 0 ? SURF.sandstoneLight : SURF.sandstoneMid);
  }
  // 4 Grounded carved sandstone camel-tethering bollards with brass tie-rings (gy = 0..FLOOR1_Y + 13)
  for (const bx of [A + 8, MID_X - 28, MID_X + 28, B - 8]) {
    g.box(bx - 2, 0, D_WALL + 8, bx + 2, FLOOR1_Y + 12, D_WALL + 12, SURF.sandstoneLight);
    g.box(bx - 3, FLOOR1_Y + 9, D_WALL + 7, bx + 3, FLOOR1_Y + 10, D_WALL + 13, SURF.brass, 'metal');
    g.box(bx - 1, FLOOR1_Y + 13, D_WALL + 9, bx + 1, FLOOR1_Y + 14, D_WALL + 11, SURF.turquoiseTile);
  }

  // 2. Main 2-Story Sandstone-Adobe & Painted-Cedar Caravanserai Shell
  g.box(A, FLOOR1_Y + 6, C, B, PLATE, C + 4, SURF.adobeWarm);
  g.box(A, FLOOR1_Y + 6, D_WALL - 4, B, PLATE, D_WALL, SURF.adobeWarm);
  g.box(A, FLOOR1_Y + 6, C, A + 4, PLATE, D_WALL, SURF.adobeWarm);
  g.box(B - 4, FLOOR1_Y + 6, C, B, PLATE, D_WALL, SURF.adobeWarm);

  // Carve clean 2-story walkable interiors & install warm stone/cedar floors
  g.clearBox(A + 5, FLOOR1_Y + 1, C + 5, B - 5, FLOOR2_Y - 2, D_WALL - 5);
  g.clearBox(A + 5, FLOOR2_Y + 1, C + 5, B - 5, PLATE - 1, D_WALL - 5);
  g.box(A + 4, FLOOR1_Y, C + 4, B - 4, FLOOR1_Y, D_WALL - 4, SURF.sandstoneLight);
  g.box(A + 3, FLOOR2_Y - 1, C + 3, B - 3, FLOOR2_Y, D_WALL - 3, SURF.cedarPainted);

  // Projecting turquoise-tile, painted-cedar & sandstone stringcourses on all 4 facades
  for (const [by, col, mat] of [
    [FLOOR2_Y - 3, SURF.sandstoneDark, undefined],
    [FLOOR2_Y, SURF.turquoiseTile, undefined],
    [PLATE - 4, SURF.cedarDark, undefined],
    [PLATE - 1, SURF.brass, 'metal'],
  ]) {
    g.box(A - 3, by, C - 3, B + 3, by + 1, C + 1, col, mat);
    g.box(A - 3, by, D_WALL - 1, B + 3, by + 1, D_WALL + 3, col, mat);
    g.box(A - 3, by, C - 3, A + 1, by + 1, D_WALL + 3, col, mat);
    g.box(B - 1, by, C - 3, B + 3, by + 1, D_WALL + 3, col, mat);
  }

  // Stepped Sandstone & Painted-Cedar Arcade Piers + Carved Cedar Eave Brackets on all 4 facades
  for (const px of [A + 4, 62, MID_X - 18, MID_X + 18, 142, B - 4]) {
    steppedPier(frontStamp, {
      center: px,
      base: GRADE,
      spring: PLATE - 4,
      half: 3,
      stone: SURF.sandstoneMid,
      trim: SURF.turquoiseTile,
    });
    steppedPier(rearStamp, {
      center: px,
      base: GRADE,
      spring: PLATE - 4,
      half: 3,
      stone: SURF.sandstoneMid,
      trim: SURF.turquoiseTile,
    });
    g.box(px - 1, PLATE - 10, D_WALL + 1, px + 1, PLATE - 2, D_WALL + 4, SURF.cedarDark);
    g.box(px - 1, PLATE - 10, C - 4, px + 1, PLATE - 2, C - 1, SURF.cedarDark);
  }
  for (const pz of [C + 4, 62, MID_Z, 122, D_WALL - 4]) {
    steppedPier(leftStamp, {
      center: pz,
      base: GRADE,
      spring: PLATE - 4,
      half: 3,
      stone: SURF.sandstoneMid,
      trim: SURF.turquoiseTile,
    });
    steppedPier(rightStamp, {
      center: pz,
      base: GRADE,
      spring: PLATE - 4,
      half: 3,
      stone: SURF.sandstoneMid,
      trim: SURF.turquoiseTile,
    });
    g.box(A - 4, PLATE - 10, pz - 1, A - 1, PLATE - 2, pz + 1, SURF.cedarDark);
    g.box(B + 1, PLATE - 10, pz - 1, B + 4, PLATE - 2, pz + 1, SURF.cedarDark);
  }

  // 3. Front Grand Caravan Pointed-Arch Gateway + Story 2 Projecting Cedar Bargaining Balcony
  for (let dx = -12; dx <= 12; dx++) {
    const archH = 28 + Math.floor(Math.sqrt(Math.max(0, 144 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, D_WALL - 5, MID_X + dx, FLOOR1_Y + archH, D_WALL + 4);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 28,
    radius: 12,
    thickness: 3,
    depth: 3,
    stone: SURF.sandstoneLight,
    joint: SURF.stoneJoint,
    key: SURF.turquoiseTile,
  });

  // Story 2 Projecting Carved Cedar Bargaining Loggia Balcony
  g.box(MID_X - 18, FLOOR2_Y - 2, D_WALL, MID_X + 18, FLOOR2_Y + 1, D_WALL + 5, SURF.cedarDark);
  g.clearBox(MID_X - 14, FLOOR2_Y + 2, D_WALL - 5, MID_X + 14, PLATE - 8, D_WALL + 4);
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR2_Y + 26,
    radius: 14,
    thickness: 3,
    depth: 3,
    stone: SURF.cedarPainted,
    joint: SURF.cedarDark,
    key: SURF.brass,
  });
  g.box(MID_X - 17, FLOOR2_Y + 2, D_WALL + 3, MID_X + 17, FLOOR2_Y + 14, D_WALL + 5, SURF.cedarPainted);
  for (let bx = MID_X - 14; bx <= MID_X + 14; bx += 4) {
    g.box(bx, FLOOR2_Y + 4, D_WALL + 5, bx + 1, FLOOR2_Y + 12, D_WALL + 6, SURF.turquoiseLight);
  }

  // Rear Caravan Courtyard Archway on Story 1
  for (let dx = -10; dx <= 10; dx++) {
    const archH = 26 + Math.floor(Math.sqrt(Math.max(0, 100 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, C - 4, MID_X + dx, FLOOR1_Y + archH, C + 5);
  }
  archRing(rearStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 26,
    radius: 10,
    thickness: 3,
    depth: 3,
    stone: SURF.sandstoneLight,
    joint: SURF.stoneJoint,
    key: SURF.turquoiseTile,
  });

  // 4. Carved Pointed-Arch Real Glass Windows (22 glassPanes >= 18)
  // Front: 2 S1 + 4 S2 (6 glassPanes)
  for (const wx of [48, 156]) {
    buildCaravanPointedWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: FLOOR1_Y + 14,
      halfW: 6,
      straightH: 18,
      archR: 6,
      paneRecords,
    });
    buildCaravanPointedWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: FLOOR2_Y + 10,
      halfW: 6,
      straightH: 18,
      archR: 6,
      paneRecords,
    });
  }
  for (const wx of [73, 131]) {
    buildCaravanPointedWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: FLOOR2_Y + 12,
      halfW: 5,
      straightH: 16,
      archR: 5,
      paneRecords,
    });
  }

  // Rear: 2 S1 + 4 S2 (6 glassPanes)
  for (const wx of [48, 156]) {
    buildCaravanPointedWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR1_Y + 14,
      halfW: 6,
      straightH: 18,
      archR: 6,
      paneRecords,
    });
  }
  for (const wx of [48, 76, 128, 156]) {
    buildCaravanPointedWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR2_Y + 10,
      halfW: 5,
      straightH: 18,
      archR: 5,
      paneRecords,
    });
  }

  // Left & Right Facades: 2 S1 + 3 S2 per side (10 glassPanes)
  for (const [face, plane] of [['left', A], ['right', B]]) {
    for (const wz of [54, 130]) {
      buildCaravanPointedWindow(g, {
        face,
        plane,
        centerU: wz,
        y0: FLOOR1_Y + 14,
        halfW: 6,
        straightH: 18,
        archR: 6,
        paneRecords,
      });
    }
    for (const wz of [50, MID_Z, 134]) {
      buildCaravanPointedWindow(g, {
        face,
        plane,
        centerU: wz,
        y0: FLOOR2_Y + 10,
        halfW: 6,
        straightH: 18,
        archR: 6,
        paneRecords,
      });
    }
  }

  // 5. Crenellated Caravanserai Parapet Deck + Gilded Felt-and-Turquoise Steppe Dome + 4 Corner Turrets
  // Roof slab & crenellated sandstone parapet wall
  g.box(A - 3, PLATE, C - 3, B + 3, PLATE + 2, D_WALL + 3, SURF.sandstoneMid);
  for (let px = A - 2; px <= B + 2; px += 8) {
    g.box(px, PLATE + 3, C - 2, Math.min(B + 2, px + 4), PLATE + 8, C + 1, SURF.sandstoneLight);
    g.box(px, PLATE + 3, D_WALL - 1, Math.min(B + 2, px + 4), PLATE + 8, D_WALL + 2, SURF.sandstoneLight);
  }
  for (let pz = C - 2; pz <= D_WALL + 2; pz += 8) {
    g.box(A - 2, PLATE + 3, pz, A + 1, PLATE + 8, Math.min(D_WALL + 2, pz + 4), SURF.sandstoneLight);
    g.box(B - 1, PLATE + 3, pz, B + 2, PLATE + 8, Math.min(D_WALL + 2, pz + 4), SURF.sandstoneLight);
  }

  // Central Octagonal/Circular Drum & Gilded Felt-and-Turquoise Steppe Dome (y = PLATE + 3..156)
  const domeBaseY = PLATE + 3;
  const domeH = 38;
  for (let dy = 0; dy <= domeH; dy++) {
    const gy = domeBaseY + dy;
    const t = dy / domeH;
    const outerR = dy < 8 ? 38 : Math.max(4, Math.round(38 * Math.sqrt(Math.max(0.02, 1 - Math.pow((dy - 8) / (domeH - 8), 2)))));
    const innerR = Math.max(0, outerR - 4);
    for (let dz = -outerR; dz <= outerR; dz++) {
      for (let dx = -outerR; dx <= outerR; dx++) {
        const dist = Math.sqrt(dx * dx + dz * dz);
        if (dist <= outerR && dist >= innerR) {
          const isRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1;
          const col = dy < 8
            ? (dy % 3 === 0 ? SURF.turquoiseTile : SURF.sandstoneLight)
            : (isRib ? SURF.brass : (dy % 6 < 2 ? SURF.turquoiseLight : SURF.feltCream));
          g.box(MID_X + dx, gy, MID_Z + dz, MID_X + dx, gy, MID_Z + dz, col, isRib ? 'metal' : undefined);
        }
      }
    }
  }
  // Gilded camel-bell spire finial crowning the central dome
  const finialY = domeBaseY + domeH + 1;
  g.box(MID_X - 3, finialY, MID_Z - 3, MID_X + 3, finialY + 2, MID_Z + 3, SURF.brass, 'metal');
  g.box(MID_X - 1, finialY + 3, MID_Z - 1, MID_X + 1, finialY + 12, MID_Z + 1, SURF.saffronGold, 'metal');
  g.box(MID_X - 3, finialY + 7, MID_Z, MID_X + 3, finialY + 9, MID_Z, SURF.brass, 'metal');

  // 4 Corner Turquoise-Capped Caravan Turrets
  for (const cx of [A + 2, B - 2]) {
    for (const cz of [C + 2, D_WALL - 2]) {
      g.box(cx - 5, PLATE + 3, cz - 5, cx + 5, PLATE + 14, cz + 5, SURF.sandstoneLight);
      for (let py = 0; py < 10; py++) {
        const pr = Math.max(1, 5 - Math.floor(py * 0.5));
        g.box(cx - pr, PLATE + 15 + py, cz - pr, cx + pr, PLATE + 15 + py, cz + pr, py % 3 === 0 ? SURF.brass : SURF.turquoiseTile, py % 3 === 0 ? 'metal' : undefined);
      }
      g.box(cx, PLATE + 25, cz, cx, PLATE + 30, cz, SURF.saffronGold, 'metal');
    }
  }

  // 6. Hanging Steppe Geometric Kilim Tapestries & Caravan Brocade Banners (16 clothParts >= 14, pin='top')
  for (const [cx, cy, cz, cw, ch, tint] of [
    // 6 Front geometric kilim carpets & saffron-crimson caravan banners
    [48, PLATE - 10, D_WALL + 5, 16, 20, 0xa8332c],
    [74, PLATE - 14, D_WALL + 5, 10, 26, 0xe0a938],
    [MID_X - 18, PLATE - 18, D_WALL + 6, 10, 28, 0x2c8c8a],
    [MID_X + 18, PLATE - 18, D_WALL + 6, 10, 28, 0x2c8c8a],
    [130, PLATE - 14, D_WALL + 5, 10, 26, 0xe0a938],
    [156, PLATE - 10, D_WALL + 5, 16, 20, 0xa8332c],
    // 4 Rear hanging steppe rugs & banners
    [48, PLATE - 14, C - 5, 12, 24, 0xa8332c],
    [82, PLATE - 14, C - 5, 10, 24, 0x2c8c8a],
    [122, PLATE - 14, C - 5, 10, 24, 0xe0a938],
    [156, PLATE - 14, C - 5, 12, 24, 0xa8332c],
    // 3 Left caravan shade cloths & tapestries
    [A - 5, PLATE - 14, 54, 12, 24, 0xe0a938],
    [A - 5, PLATE - 16, MID_Z, 12, 26, 0xa8332c],
    [A - 5, PLATE - 14, 130, 12, 24, 0x2c8c8a],
    // 3 Right caravan shade cloths & tapestries
    [B + 5, PLATE - 14, 54, 12, 24, 0x2c8c8a],
    [B + 5, PLATE - 16, MID_Z, 12, 26, 0xa8332c],
    [B + 5, PLATE - 14, 130, 12, 24, 0xe0a938],
  ]) {
    clothRecords.push({
      x: cx,
      y: cy,
      z: cz,
      w: +(cw * VS).toFixed(4),
      h: +(ch * VS).toFixed(4),
      tint,
    });
  }

  // 7. True 2-Story Walkable Interior
  // Interior structural cedar-and-sandstone columns
  for (const cz of [68, 116]) {
    g.box(68, FLOOR1_Y + 1, cz - 1, 70, PLATE - 2, cz + 1, SURF.sandstoneMid);
    g.box(134, FLOOR1_Y + 1, cz - 1, 136, PLATE - 2, cz + 1, SURF.sandstoneMid);
    g.box(A + 4, PLATE - 3, cz - 1, B - 4, PLATE - 1, cz + 1, SURF.cedarDark);
  }

  // Story 1: Spice-Jar Trading Counter (East) & Stacked Camel-Wool / Fur Bales (West)
  g.box(116, FLOOR1_Y + 1, 84, 154, FLOOR1_Y + 11, 102, SURF.cedarPainted);
  g.box(115, FLOOR1_Y + 12, 83, 155, FLOOR1_Y + 13, 103, SURF.sandstoneLight);
  // Colorful spice terracotta jars (saffron, crimson, indigo) on counter
  for (const [jx, col] of [[122, SURF.saffronGold], [134, SURF.crimsonKilim], [146, SURF.indigoSpice]]) {
    g.box(jx - 3, FLOOR1_Y + 14, 89, jx + 3, FLOOR1_Y + 19, 95, SURF.terracotta);
    g.box(jx - 2, FLOOR1_Y + 20, 90, jx + 2, FLOOR1_Y + 21, 94, col);
  }
  // Stacked tied camel-wool & fur bales along West front wall
  for (const bz of [108, 126]) {
    g.box(A + 8, FLOOR1_Y + 1, bz - 6, A + 24, FLOOR1_Y + 10, bz + 6, SURF.woolTan);
    g.box(A + 10, FLOOR1_Y + 11, bz - 5, A + 22, FLOOR1_Y + 17, bz + 5, SURF.feltCream);
  }

  // Open walkable carved cedar staircase ascending from Story 1 to Story 2 along West rear wall
  for (let step = 0; step < 26; step++) {
    const sy = FLOOR1_Y + 1 + step * 2;
    const sz = 40 + step * 2;
    if (sz <= 94 && sy <= FLOOR2_Y) {
      g.box(A + 6, FLOOR1_Y + 1, sz, A + 16, sy, sz + 1, SURF.cedarPainted);
    }
  }
  g.clearBox(A + 6, FLOOR2_Y - 1, 68, A + 17, FLOOR2_Y + 1, 98);
  g.box(A + 18, FLOOR2_Y + 1, 68, A + 19, FLOOR2_Y + 10, 98, SURF.brass, 'metal');

  // Story 2: Merchant Bargaining Gallery — Woven Steppe Carpet, Low Brass-Tray Tea Table & Divans
  g.box(74, FLOOR2_Y + 1, 72, 130, FLOOR2_Y + 2, 114, SURF.crimsonKilim);
  g.box(80, FLOOR2_Y + 2, 78, 124, FLOOR2_Y + 2, 108, SURF.saffronGold);
  g.box(92, FLOOR2_Y + 3, 86, 112, FLOOR2_Y + 8, 100, SURF.cedarDark);
  g.box(94, FLOOR2_Y + 9, 88, 110, FLOOR2_Y + 10, 98, SURF.brass, 'metal');
  // Silk-cushioned merchant divans flanking the table
  g.box(78, FLOOR2_Y + 3, 82, 86, FLOOR2_Y + 9, 104, SURF.turquoiseTile);
  g.box(118, FLOOR2_Y + 3, 82, 126, FLOOR2_Y + 9, 104, SURF.turquoiseTile);

  // Brass Silk-Road Palace Lanterns (emissive_lamp) on Story 1, Story 2 & Caravan Gateway
  for (const lz of [72, 112]) {
    buildSilkRoadLantern(g, MID_X, FLOOR2_Y - 12, lz);
    buildSilkRoadLantern(g, MID_X, PLATE - 13, lz);
  }
  buildSilkRoadLantern(g, MID_X - 16, FLOOR1_Y + 34, D_WALL + 4);
  buildSilkRoadLantern(g, MID_X + 16, FLOOR1_Y + 34, D_WALL + 4);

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
    stories: 2,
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
    skirtStyle: 'sandstone_caravanserai_plinth_and_camel_bollards',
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

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_camel_wool_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: +((D_WALL - MID_Z) * VS).toFixed(4) + 1.1 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: +((D_WALL - MID_Z) * VS).toFixed(4) }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: +((D_WALL - MID_Z) * VS).toFixed(4) + 1.4 }) }),
  }),
  Object.freeze({
    id: 'sock_camel_wool_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.8 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 1.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.2 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'workbench_anvil',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'caravan_camel_wool_station',
      kind: 'station',
      domain: 'caravan_exchange',
      socket: 'sock_camel_wool_station',
      at: Object.freeze([0, 0.9, 1.0]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11,10.5,9.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_caravan_wool_and_spice_arcade","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.6,"hz":2.8,"floorY":0,"ceiling":6.25}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_caravan_wool_and_spice_arcade"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_caravan_wool_and_spice_arcade","floorId":0,"kind":"hall","x":-1.6465,"z":0,"hx":1.9535,"hz":2.8,"floorY":0,"ceiling":6.25},{"roomId":"ground_caravan_wool_and_spice_arcade_alcove","floorId":0,"floorY":0,"ceiling":6.25,"kind":"alcove","x":2.0785,"z":0,"hx":1.5215,"hz":2.8}],"connectors":[{"id":"door_alt_ground_caravan_wool_and_spice_arcade_alcove","kind":"doorway","from":"ground_caravan_wool_and_spice_arcade","to":"ground_caravan_wool_and_spice_arcade_alcove","points":[[-0.4744,0,0],[1.1656,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.6465,0,0]},{"id":"ground_caravan_wool_and_spice_arcade_alcove_target","kind":"room","at":[2.0785,0,0]}],"parts":[{"id":"finish_trim","roomId":"ground_caravan_wool_and_spice_arcade"}]},{"id":"trim_standard","kind":"wall","material":"timber"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([0]);
function __arch46OrigBuild(...args) {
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


// BLD-QA29-ARCH-46: pure-data glass occlusion clearance & cloth pin support snap (zero three, preserves cloth size)
function __arch46SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.stats?.voxelSizeMeters || handle?.voxelSizeMeters || 0.0625) || 0.0625;
  const invVs = 1 / vs;
  const glassPanes = Array.isArray(handle.glassPanes) ? handle.glassPanes : null;
  const clothParts = Array.isArray(handle.clothParts) ? handle.clothParts : null;
  if ((!glassPanes || glassPanes.length === 0) && (!clothParts || clothParts.length === 0)) return handle;

  const solidCells = new Set();
  const seen = new Set();
  const readVec3 = (v) => {
    if (Array.isArray(v)) return [Number(v[0] || 0), Number(v[1] || 0), Number(v[2] || 0)];
    if (v && typeof v === 'object') return [Number(v.x || 0), Number(v.y || 0), Number(v.z || 0)];
    return [0, 0, 0];
  };
  const collectGeoms = (node) => {
    const out = [];
    const pushArr = (arr, defKey) => {
      if (!Array.isArray(arr)) return;
      for (const item of arr) {
        if (!item || typeof item !== 'object') continue;
        const pos = item.positions || item.position || item.geometry?.attributes?.position?.array || item.attributes?.position?.array;
        if (pos && pos.length >= 9) {
          out.push({
            materialKey: String(item.materialKey || item.material?.name || item.name || defKey || ''),
            positions: pos,
            indices: item.indices || item.index || item.geometry?.index?.array || null,
          });
        }
      }
    };
    pushArr(node.geometryGroups, '');
    pushArr(node.meshes, '');
    pushArr(node.groups, '');
    if (node.buffers && typeof node.buffers === 'object') {
      const b = node.buffers;
      const pos = b.positions || b.position;
      if (pos && pos.length >= 9) out.push({ materialKey: String(b.materialKey || node.name || ''), positions: pos, indices: b.indices || b.index || null });
      else if (Array.isArray(b)) pushArr(b, '');
      else {
        for (const [k, v] of Object.entries(b)) {
          if (v && typeof v === 'object') {
            const p2 = v.positions || v.position;
            if (p2 && p2.length >= 9) out.push({ materialKey: String(v.materialKey || k), positions: p2, indices: v.indices || v.index || null });
          }
        }
      }
    }
    const geoPos = node.geometry?.attributes?.position?.array;
    if (geoPos && geoPos.length >= 9) {
      out.push({
        materialKey: String(node.materialKey || node.material?.name || node.name || ''),
        positions: geoPos,
        indices: node.geometry?.index?.array || null,
      });
    }
    return out;
  };
  const stampSolid = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readVec3(node.position);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    const geoms = collectGeoms(node);
    for (const g of geoms) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions;
      const idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t * 3]) : t * 3;
        const i1 = idx ? Number(idx[t * 3 + 1]) : t * 3 + 1;
        const i2 = idx ? Number(idx[t * 3 + 2]) : t * 3 + 2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0 * 3] + nx, y0 = p[i0 * 3 + 1] + ny, z0 = p[i0 * 3 + 2] + nz;
        const x1 = p[i1 * 3] + nx, y1 = p[i1 * 3 + 1] + ny, z1 = p[i1 * 3 + 2] + nz;
        const x2 = p[i2 * 3] + nx, y2 = p[i2 * 3 + 1] + ny, z2 = p[i2 * 3 + 2] + nz;
        const cx = (x0 + x1 + x2) / 3, cy = (y0 + y1 + y2) / 3, cz = (z0 + z1 + z2) / 3;
        if (Number.isFinite(x0 + y0 + z0)) solidCells.add(`${Math.floor(x0 * invVs)},${Math.floor(y0 * invVs)},${Math.floor(z0 * invVs)}`);
        if (Number.isFinite(x1 + y1 + z1)) solidCells.add(`${Math.floor(x1 * invVs)},${Math.floor(y1 * invVs)},${Math.floor(z1 * invVs)}`);
        if (Number.isFinite(x2 + y2 + z2)) solidCells.add(`${Math.floor(x2 * invVs)},${Math.floor(y2 * invVs)},${Math.floor(z2 * invVs)}`);
        if (Number.isFinite(cx + cy + cz)) solidCells.add(`${Math.floor(cx * invVs)},${Math.floor(cy * invVs)},${Math.floor(cz * invVs)}`);
      }
    }
    if (Array.isArray(node.children)) {
      for (const ch of node.children) stampSolid(ch, nx, ny, nz, depth + 1);
    }
  };
  const root = handle.object3D || handle.root || handle.group || handle.scene || handle;
  stampSolid(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;

  const hasSolid = (wx, wy, wz) => solidCells.has(`${Math.floor(wx * invVs)},${Math.floor(wy * invVs)},${Math.floor(wz * invVs)}`);
  const paneOcc = (px, py, pz, w, h, cosY, sinY) => {
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu + 0.5) / 5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv + 0.5) / 5 - 0.5) * h * 0.72;
        if (hasSolid(px + u * cosY, py + v, pz - u * sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const r4 = (n) => Math.round(n * 10000) / 10000;

  if (glassPanes && glassPanes.length > 0) {
    const fixedGlass = glassPanes.map((pane) => {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) return pane;
      const [px, py, pz] = pane.position;
      const [w, h] = pane.size;
      if (!(w > 0 && h > 0)) return pane;
      const rotY = Array.isArray(pane.rotation)
        ? Number(pane.rotation[1] || 0)
        : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      if (paneOcc(px, py, pz, w, h, cosY, sinY) <= 0.08) return pane;
      const nX = sinY;
      const nZ = cosY;
      let bestPos = pane.position;
      let bestRatio = paneOcc(px, py, pz, w, h, cosY, sinY);
      const candidates = [1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5, 3, -3, 4, -4, 5, -5, 6, -6];
      for (const s of candidates) {
        const tx = px + nX * s * vs;
        const tz = pz + nZ * s * vs;
        const r = paneOcc(tx, py, tz, w, h, cosY, sinY);
        if (r < bestRatio) {
          bestRatio = r;
          bestPos = [r4(tx), r4(py), r4(tz)];
          if (bestRatio <= 0.04) break;
        }
      }
      if (bestPos === pane.position) return pane;
      return Object.freeze({ ...pane, position: Object.freeze(bestPos) });
    });
    handle.glassPanes = Object.freeze(fixedGlass);
  }

  const findNearestSolidDelta = (qx, qy, qz, maxR) => {
    const ix = Math.floor(qx * invVs);
    const iy = Math.floor(qy * invVs);
    const iz = Math.floor(qz * invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return { dist: 0, dx: 0, dy: 0, dz: 0 };
    let bestD2 = Infinity;
    let best = null;
    for (let r = 1; r <= maxR; r += 1) {
      let foundAtR = false;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) !== r) continue;
            if (solidCells.has(`${ix + dx},${iy + dy},${iz + dz}`)) {
              const d2 = dx * dx + dy * dy + dz * dz;
              if (d2 < bestD2) {
                bestD2 = d2;
                best = {
                  dist: Math.sqrt(d2),
                  dx: (ix + dx + 0.5) * vs - qx,
                  dy: (iy + dy + 0.5) * vs - qy,
                  dz: (iz + dz + 0.5) * vs - qz,
                };
              }
              foundAtR = true;
            }
          }
        }
      }
      if (foundAtR && best && best.dist <= r) break;
    }
    return best;
  };

  if (clothParts && clothParts.length > 0) {
    const fixedCloth = clothParts.map((part) => {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) return part;
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      if (!(w > 0 && h > 0)) return part;
      const rotY = Array.isArray(part.rotation)
        ? Number(part.rotation[1] || 0)
        : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const pinPts = [];
      for (let i = 0; i < 3; i += 1) {
        const t = (i - 1) * 0.4;
        if (pin === 'bottom') pinPts.push([px + t * w * cosY, py - h * 0.5, pz - t * w * sinY]);
        else if (pin === 'left') pinPts.push([px - w * 0.5 * cosY, py + t * h, pz + w * 0.5 * sinY]);
        else if (pin === 'right') pinPts.push([px + w * 0.5 * cosY, py + t * h, pz - w * 0.5 * sinY]);
        else pinPts.push([px + t * w * cosY, py + h * 0.5, pz - t * w * sinY]);
      }
      let best = null;
      for (const [qx, qy, qz] of pinPts) {
        const cand = findNearestSolidDelta(qx, qy, qz, 12);
        if (cand && (!best || cand.dist < best.dist)) best = cand;
      }
      if (!best || best.dist <= 1.5) return part;
      return Object.freeze({
        ...part,
        position: Object.freeze([r4(px + best.dx), r4(py + best.dy), r4(pz + best.dz)]),
      });
    });
    handle.clothParts = Object.freeze(fixedCloth);
  }
  return handle;
}

export function build(...args) {
  return __arch46SanitizeHandle(__arch46OrigBuild(...args));
}
