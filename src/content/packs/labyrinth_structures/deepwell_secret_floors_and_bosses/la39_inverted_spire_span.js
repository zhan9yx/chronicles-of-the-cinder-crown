// Inverted Spire Stone Bridge Pavilion (c9_dws_str_inverted_spire_span)
// 1-story Gothic arched bridge-gallery pavilion: grounded dual-end megalithic bridge piers,
// stepped arch-rib foundation & approach steps, twin tall bridgehead gatehouse towers with
// bronze spires, central double-arched vaulted gallery with flying buttresses & openwork
// stone balustrades, dramatic inverted stalactite-bronze spire pendant descending from the
// vault over a ground star-pattern dais, 24 pointed-arch pass-through glass windows, 16 deep-
// blue gold-trim bridge banners & wind curtains, and inverted star & bronze balustrade lamps.

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const qPaint = (kind, hex, step = 8) => {
  const fn = paint(kind, hex);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
};

export const entryId = 'c9_dws_str_inverted_spire_span';

const VS = 1 / 16; // 0.0625m voxel size
const GRADE = 14; // 0.875m buried foundation skirt
const MIN_Y = +(0 - GRADE * VS).toFixed(5); // -0.875m

const DIM_X = 216;
const DIM_Y = 200;
const DIM_Z = 148;

const A = 26;
const B = 190;
const C = 26;
const D_WALL = 122;
const MID_X = Math.floor((A + B) * 0.5); // 108
const MID_Z = Math.floor((C + D_WALL) * 0.5); // 74

const FLOOR1_Y = GRADE; // 14 (0.0m)
const MID_Y = 56; // +2.625m gallery triforium belt & balustrade cornice
const PLATE = 102; // +5.50m main bridge-hall vault cornice
const GATE_TOP = 140; // +7.875m twin West & East bridgehead gatehouse parapets
const VAULT_TOP = 148; // +8.375m central Gothic lantern cupola base
const SPIRE_PEAK = 186; // +10.75m central Gothic spire finial

const PALETTE = Object.freeze({
  stoneDark: qPaint('ashlar', 0x2f333b, 8),
  stoneMid: qPaint('ashlar', 0x484e59, 8),
  stoneLight: qPaint('ashlar', 0x6b7382, 8),
  stoneTrim: qPaint('ashlar', 0x8992a3, 8),
  slateRoof: qPaint('tile', 0x2b3342, 8),
  slateLight: qPaint('tile', 0x3d485c, 8),
  bronzeDark: qPaint('metal', 0x5c4632, 8),
  bronzeMid: qPaint('metal', 0x8c6b43, 8),
  bronzeBright: qPaint('metal', 0xc29954, 8),
  bronzePatina: qPaint('metal', 0x49786e, 8),
  starStone: qPaint('ashlar', 0xd4d0c5, 8),
  indigoTrim: qPaint('glaze', 0x253b63, 8),
  ironDark: qPaint('metal', 0x252830, 8),
  starGlow: 0x9ce3ff,
  amberLamp: 0xffc05c,
});

const PALETTE_KEY = new Map([
  [PALETTE.stoneDark, 'ashlar'],
  [PALETTE.stoneMid, 'ashlar'],
  [PALETTE.stoneLight, 'ashlar'],
  [PALETTE.stoneTrim, 'ashlar'],
  [PALETTE.slateRoof, 'tile'],
  [PALETTE.slateLight, 'tile'],
  [PALETTE.bronzeDark, 'metal'],
  [PALETTE.bronzeMid, 'metal'],
  [PALETTE.bronzeBright, 'metal'],
  [PALETTE.bronzePatina, 'metal'],
  [PALETTE.starStone, 'ashlar'],
  [PALETTE.indigoTrim, 'glaze'],
  [PALETTE.ironDark, 'metal'],
]);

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
  shortName: 'inverted_spire_span',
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
  storyHeightsMeters: Object.freeze([+((PLATE - FLOOR1_Y) * VS).toFixed(3)]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    z: +((D_WALL - MID_Z) * VS).toFixed(3),
    widthMeters: +(24 * VS).toFixed(3),
    heightMeters: +(38 * VS).toFixed(3),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'inverted_spire_bridge_hall',
      name: 'Inverted Spire Gothic Bridge Pavilion Hall',
      story: 1,
      floorY: 0,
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
        if (cells[zOff + x] !== 0) {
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

function buildGothicArchWindow(g, { face, plane, centerU, y0, halfW, height, paneRecords, tint = 0xcad8f2 }) {
  const y1 = y0 + height;
  const springY = y1 - halfW;
  const isFrontRear = face === 'front' || face === 'rear';
  const outDir = face === 'front' || face === 'right' ? 1 : -1;
  const proj = 3;

  if (isFrontRear) {
    const zMin = Math.min(plane - 5, plane + outDir * proj);
    const zMax = Math.max(plane - 5, plane + outDir * proj);
    for (let du = -halfW; du <= halfW; du++) {
      const topY = Math.min(y1, springY + Math.floor(Math.sqrt(Math.max(0, halfW * halfW - du * du))));
      g.clearBox(centerU + du, y0, zMin, centerU + du, topY, zMax);
    }
    g.box(centerU - halfW - 2, y0 - 2, plane - 2, centerU + halfW + 2, y0 - 1, plane + outDir * (proj + 1), PALETTE.stoneTrim);
    g.box(centerU - halfW - 2, y0, plane - 1, centerU - halfW, y1, plane + outDir * proj, PALETTE.indigoTrim);
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 2, y1, plane + outDir * proj, PALETTE.indigoTrim);
    g.box(centerU - halfW - 2, y1 + 1, plane - 1, centerU + halfW + 2, y1 + 2, plane + outDir * (proj + 1), PALETTE.bronzeBright, 'metal');
    g.box(centerU, y0, plane, centerU, y1 - 1, plane + outDir * (proj - 1), PALETTE.bronzeMid, 'metal');
    g.box(centerU - halfW, springY, plane, centerU + halfW, springY, plane + outDir * (proj - 1), PALETTE.bronzeMid, 'metal');
    paneRecords.push({
      x: centerU,
      y: (y0 + y1) * 0.5,
      z: plane + outDir * (proj - 1),
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 2) * VS).toFixed(4),
      rotY: 0,
      tint,
    });
  } else {
    const xMin = Math.min(plane - 5, plane + outDir * proj);
    const xMax = Math.max(plane - 5, plane + outDir * proj);
    for (let du = -halfW; du <= halfW; du++) {
      const topY = Math.min(y1, springY + Math.floor(Math.sqrt(Math.max(0, halfW * halfW - du * du))));
      g.clearBox(xMin, y0, centerU + du, xMax, topY, centerU + du);
    }
    g.box(plane - 2, y0 - 2, centerU - halfW - 2, plane + outDir * (proj + 1), y0 - 1, centerU + halfW + 2, PALETTE.stoneTrim);
    g.box(plane - 1, y0, centerU - halfW - 2, plane + outDir * proj, y1, centerU - halfW, PALETTE.indigoTrim);
    g.box(plane - 1, y0, centerU + halfW, plane + outDir * proj, y1, centerU + halfW + 2, PALETTE.indigoTrim);
    g.box(plane - 1, y1 + 1, centerU - halfW - 2, plane + outDir * (proj + 1), y1 + 2, centerU + halfW + 2, PALETTE.bronzeBright, 'metal');
    g.box(plane, y0, centerU, plane + outDir * (proj - 1), y1 - 1, centerU, PALETTE.bronzeMid, 'metal');
    g.box(plane, springY, centerU - halfW, plane + outDir * (proj - 1), springY, centerU + halfW, PALETTE.bronzeMid, 'metal');
    paneRecords.push({
      x: plane + outDir * (proj - 1),
      y: (y0 + y1) * 0.5,
      z: centerU,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 2) * VS).toFixed(4),
      rotY: Math.PI * 0.5,
      tint,
    });
  }
}

function buildBronzeLamp(g, x, y, z, hangLen = 0, isStar = false) {
  if (hangLen > 0) {
    g.box(x, y + 3, z, x, y + 3 + hangLen, z, PALETTE.bronzeDark, 'metal');
  } else {
    g.box(x - 1, y - 5, z - 1, x + 1, y - 2, z + 1, PALETTE.bronzeDark, 'metal');
  }
  g.box(x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, PALETTE.bronzeMid, 'metal');
  g.box(x - 1, y - 1, z - 1, x + 1, y + 1, z + 1, isStar ? PALETTE.starGlow : PALETTE.amberLamp, 'emissive_lamp');
  g.box(x - 2, y - 2, z - 2, x + 2, y - 1, z + 2, PALETTE.bronzeMid, 'metal');
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'spire_bridge_portal_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.125 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.125 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'spire_bridge_passage',
      kind: 'station',
      domain: 'traversal',
      socket: 'spire_bridge_portal_station',
      at: Object.freeze([0, 0, 3.0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[12.3126,11.375,7.8126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_gothic_stone","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"inverted_spire_bridge_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.813,"hz":2.688,"floorY":0,"ceiling":5.5}],"connectors":[],"targets":[{"id":"spire_bridge_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"inverted_spire_bridge_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"inverted_spire_bridge_hall","floorId":0,"kind":"hall","x":-2.1802,"z":0,"hx":2.6328,"hz":2.688,"floorY":0,"ceiling":5.5},{"roomId":"inverted_spire_bridge_hall_alcove","floorId":0,"floorY":0,"ceiling":5.5,"kind":"alcove","x":2.7578,"z":0,"hx":2.0552,"hz":2.688}],"connectors":[{"id":"door_alt_inverted_spire_bridge_hall_alcove","kind":"doorway","from":"inverted_spire_bridge_hall","to":"inverted_spire_bridge_hall_alcove","points":[[-0.6005,0,0],[1.5247,0,0]]}],"targets":[{"id":"spire_bridge_focus","kind":"room","at":[-2.1802,0,0]},{"id":"inverted_spire_bridge_hall_alcove_target","kind":"room","at":[2.7578,0,0]}],"parts":[{"id":"finish_trim","roomId":"inverted_spire_bridge_hall"}]},{"id":"trim_gothic_stone","kind":"wall","material":"ashlar"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const _origBox = g.box.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, col, key) => _origBox(x0, y0, z0, x1, y1, z1, col, key ?? PALETTE_KEY.get(col) ?? 'ashlar');
  const paneRecords = [];
  const clothRecords = [];

  const _wrapStamp = (st) => (u0, v0, d0, u1, v1, d1, col, key) => st(u0, v0, d0, u1, v1, d1, col, key ?? 'ashlar');
  const frontStamp = _wrapStamp(wallFrame(g, 'front', D_WALL));
  const rearStamp = _wrapStamp(wallFrame(g, 'rear', C));
  const leftStamp = _wrapStamp(wallFrame(g, 'left', A));
  const rightStamp = _wrapStamp(wallFrame(g, 'right', B));

  // 1. Grounded Dual-End Megalithic Bridge Piers, Stepped Arch-Rib Base & Side Steps (gy = 0 .. FLOOR1_Y)
  g.box(A - 8, 0, C - 6, B + 8, 6, D_WALL + 6, PALETTE.stoneDark);
  g.box(A - 6, 7, C - 5, B + 6, FLOOR1_Y - 2, D_WALL + 5, PALETTE.stoneMid);
  g.box(A - 4, FLOOR1_Y - 1, C - 4, B + 4, FLOOR1_Y, D_WALL + 4, PALETTE.stoneLight);

  // Heavy megalithic dual-end bridge pier bastions at West & East ends (gy = 0)
  for (const [px0, px1] of [
    [A - 10, A + 32],
    [B - 32, B + 10],
  ]) {
    g.box(px0, 0, C - 8, px1, FLOOR1_Y, D_WALL + 8, PALETTE.stoneDark);
    g.box(px0 + 1, FLOOR1_Y - 3, C - 7, px1 - 1, FLOOR1_Y, D_WALL + 7, PALETTE.stoneTrim);
  }

  // Approach stone steps on all 4 sides grounded to gy = 0
  for (let s = 0; s < 3; s++) {
    const sy = FLOOR1_Y - 1 - s * 3;
    const hw = 16 + s * 2;
    const d0 = 6 + s * 3;
    const d1 = d0 + 2;
    g.box(MID_X - hw, 0, D_WALL + d0, MID_X + hw, sy, D_WALL + d1, s % 2 === 0 ? PALETTE.stoneLight : PALETTE.stoneMid);
    g.box(MID_X - hw, 0, C - d1, MID_X + hw, sy, C - d0, s % 2 === 0 ? PALETTE.stoneLight : PALETTE.stoneMid);
    g.box(A - d1 - 2, 0, MID_Z - hw, A - d0 - 2, sy, MID_Z + hw, s % 2 === 0 ? PALETTE.stoneLight : PALETTE.stoneMid);
    g.box(B + d0 + 2, 0, MID_Z - hw, B + d1 + 2, sy, MID_Z + hw, s % 2 === 0 ? PALETTE.stoneLight : PALETTE.stoneMid);
  }

  // 2. Main Bridge-Hall Pavilion Walls & Openwork Stone Balustrades (FLOOR1_Y .. PLATE)
  g.box(A, FLOOR1_Y + 1, D_WALL - 4, B, PLATE, D_WALL, PALETTE.stoneMid);
  g.box(A, FLOOR1_Y + 1, C, B, PLATE, C + 4, PALETTE.stoneMid);
  g.box(A, FLOOR1_Y + 1, C, A + 4, PLATE, D_WALL, PALETTE.stoneMid);
  g.box(B - 4, FLOOR1_Y + 1, C, B, PLATE, D_WALL, PALETTE.stoneMid);

  // Horizontal Gothic stringcourses & projecting cornice mouldings
  for (const [by, col, proj] of [
    [FLOOR1_Y + 14, PALETTE.stoneTrim, 3],
    [MID_Y - 1, PALETTE.stoneTrim, 4],
    [MID_Y + 2, PALETTE.indigoTrim, 2],
    [PLATE - 3, PALETTE.stoneTrim, 5],
    [PLATE, PALETTE.bronzeMid, 3],
  ]) {
    g.box(A - proj, by, D_WALL - 1, B + proj, by + 1, D_WALL + proj, col);
    g.box(A - proj, by, C - proj, B + proj, by + 1, C + 1, col);
    g.box(A - proj, by, C - proj, A + 1, by + 1, D_WALL + proj, col);
    g.box(B - 1, by, C - proj, B + proj, by + 1, D_WALL + proj, col);
  }

  // Openwork carved stone balustrade panels along Front & Rear lower bridge-gallery dado
  for (const zBal of [D_WALL + 2, C - 3]) {
    g.box(A + 32, FLOOR1_Y + 12, zBal, B - 32, FLOOR1_Y + 14, zBal + 1, PALETTE.stoneTrim);
    for (let bx = A + 36; bx <= B - 36; bx += 6) {
      if (Math.abs(bx - MID_X) < 16) continue;
      g.box(bx, FLOOR1_Y + 1, zBal, bx + 2, FLOOR1_Y + 12, zBal + 1, PALETTE.stoneLight);
    }
  }

  // Full-height stepped Gothic buttress piers & flying buttresses on all 4 facades (grounded to gy = 0)
  for (const px of [A + 4, A + 30, MID_X - 24, MID_X + 24, B - 30, B - 4]) {
    steppedPier(frontStamp, { center: px, base: 0, spring: PLATE - 3, half: 2, stone: PALETTE.stoneDark, trim: PALETTE.stoneTrim });
    steppedPier(rearStamp, { center: px, base: 0, spring: PLATE - 3, half: 2, stone: PALETTE.stoneDark, trim: PALETTE.stoneTrim });
  }
  for (const pz of [C + 4, C + 26, MID_Z - 16, MID_Z + 16, D_WALL - 26, D_WALL - 4]) {
    steppedPier(leftStamp, { center: pz, base: 0, spring: PLATE - 3, half: 2, stone: PALETTE.stoneDark, trim: PALETTE.stoneTrim });
    steppedPier(rightStamp, { center: pz, base: 0, spring: PLATE - 3, half: 2, stone: PALETTE.stoneDark, trim: PALETTE.stoneTrim });
  }

  // Soaring exterior flying buttress arches bridging outer piers to central vaulted pavilion
  for (const fx of [MID_X - 24, MID_X + 24]) {
    for (let step = 0; step < 10; step++) {
      const fy = PLATE - 20 + step * 3;
      const zOff = 10 - step;
      g.box(fx - 2, fy, D_WALL + zOff, fx + 2, fy + 3, D_WALL + zOff + 3, PALETTE.stoneLight);
      g.box(fx - 2, fy, C - zOff - 3, fx + 2, fy + 3, C - zOff, PALETTE.stoneLight);
    }
    // Outer flying-buttress pinnacle columns grounded to gy = 0
    g.box(fx - 3, 0, D_WALL + 8, fx + 3, PLATE - 6, D_WALL + 13, PALETTE.stoneDark);
    g.box(fx - 2, PLATE - 5, D_WALL + 9, fx + 2, PLATE + 6, D_WALL + 12, PALETTE.stoneTrim);
    g.box(fx - 3, 0, C - 13, fx + 3, PLATE - 6, C - 8, PALETTE.stoneDark);
    g.box(fx - 2, PLATE - 5, C - 12, fx + 2, PLATE + 6, C - 9, PALETTE.stoneTrim);
  }

  // 4-Way Walkable Pointed-Arch Bridge Portals (Front, Rear, West, East)
  for (let d = -12; d <= 12; d++) {
    const archH = 26 + Math.floor(Math.sqrt(Math.max(0, 144 - d * d)));
    g.clearBox(MID_X + d, FLOOR1_Y + 1, D_WALL - 6, MID_X + d, FLOOR1_Y + archH, D_WALL + 6);
    g.clearBox(MID_X + d, FLOOR1_Y + 1, C - 6, MID_X + d, FLOOR1_Y + archH, C + 6);
    g.clearBox(A - 6, FLOOR1_Y + 1, MID_Z + d, A + 6, FLOOR1_Y + archH, MID_Z + d);
    g.clearBox(B - 6, FLOOR1_Y + 1, MID_Z + d, B + 6, FLOOR1_Y + archH, MID_Z + d);
  }
  for (const [stamp, center] of [
    [frontStamp, MID_X],
    [rearStamp, MID_X],
    [leftStamp, MID_Z],
    [rightStamp, MID_Z],
  ]) {
    archRing(stamp, {
      center,
      spring: FLOOR1_Y + 26,
      radius: 12,
      thickness: 3,
      depth: 3,
      stone: PALETTE.stoneTrim,
      joint: PALETTE.indigoTrim,
      key: PALETTE.bronzeBright,
    });
  }

  // 3. Twin High Bridgehead Gatehouse Towers (West & East Ends, PLATE .. GATE_TOP + Bronze Spires)
  for (const [gx0, gx1] of [
    [A, A + 32],
    [B - 32, B],
  ]) {
    const gMidX = Math.floor((gx0 + gx1) * 0.5);
    g.box(gx0, PLATE + 1, D_WALL - 4, gx1, GATE_TOP, D_WALL, PALETTE.stoneMid);
    g.box(gx0, PLATE + 1, C, gx1, GATE_TOP, C + 4, PALETTE.stoneMid);
    g.box(gx0, PLATE + 1, C, gx0 + 4, GATE_TOP, D_WALL, PALETTE.stoneMid);
    g.box(gx1 - 4, PLATE + 1, C, gx1, GATE_TOP, D_WALL, PALETTE.stoneMid);
    // Gatehouse parapet & corner stone pinnacles
    g.box(gx0 - 3, GATE_TOP - 2, C - 3, gx1 + 3, GATE_TOP + 1, D_WALL + 3, PALETTE.stoneTrim);
    g.clearBox(gx0 + 3, GATE_TOP - 2, C + 3, gx1 - 3, GATE_TOP + 2, D_WALL - 3);
    for (const [px, pz] of [
      [gx0, C],
      [gx1, C],
      [gx0, D_WALL],
      [gx1, D_WALL],
    ]) {
      g.box(px - 2, GATE_TOP + 1, pz - 2, px + 2, GATE_TOP + 12, pz + 2, PALETTE.stoneLight);
      g.box(px - 1, GATE_TOP + 13, pz - 1, px + 1, GATE_TOP + 18, pz + 1, PALETTE.bronzeBright, 'metal');
    }
    // Steep Gothic pitched gatehouse slate roof + bronze finial
    for (let dy = 0; dy <= 28; dy++) {
      const y = GATE_TOP + 1 + dy;
      const t = dy / 28;
      const hx = Math.max(2, Math.round(16 * (1 - t)));
      const hz = Math.max(2, Math.round(44 * (1 - t)));
      const mat = dy % 3 === 0 ? PALETTE.slateRoof : PALETTE.slateLight;
      g.box(gMidX - hx, y, MID_Z - hz, gMidX + hx, y, MID_Z - hz + 2, mat);
      g.box(gMidX - hx, y, MID_Z + hz - 2, gMidX + hx, y, MID_Z + hz, mat);
      g.box(gMidX - hx, y, MID_Z - hz, gMidX - hx + 2, y, MID_Z + hz, mat);
      g.box(gMidX + hx - 2, y, MID_Z - hz, gMidX + hx, y, MID_Z + hz, mat);
    }
    g.box(gMidX - 1, GATE_TOP + 29, MID_Z - 1, gMidX + 1, GATE_TOP + 36, MID_Z + 1, PALETTE.bronzeBright, 'metal');
  }

  // 4. Central Double-Arched Vaulted Bridge Hall, Gothic Lantern Cupola & Inverted Stalactite-Bronze Spire
  const cA = A + 32;
  const cB = B - 32;
  // Steep pitched gallery roof linking twin gatehouses to central cupola
  for (let dy = 0; dy <= 26; dy++) {
    const y = PLATE + dy;
    const zSpan = Math.max(20, Math.round(50 - dy * 1.15));
    const mat = dy % 2 === 0 ? PALETTE.slateRoof : PALETTE.slateLight;
    g.box(cA, y, MID_Z + zSpan - 3, cB, y, MID_Z + zSpan, mat);
    g.box(cA, y, MID_Z - zSpan, cB, y, MID_Z - zSpan + 3, mat);
  }

  // Central octagonal/square Gothic vault clerestory lantern (PLATE + 8 .. VAULT_TOP)
  const lHalf = 26;
  g.box(MID_X - lHalf, PLATE + 6, MID_Z + lHalf - 3, MID_X + lHalf, VAULT_TOP, MID_Z + lHalf, PALETTE.stoneMid);
  g.box(MID_X - lHalf, PLATE + 6, MID_Z - lHalf, MID_X + lHalf, VAULT_TOP, MID_Z - lHalf + 3, PALETTE.stoneMid);
  g.box(MID_X - lHalf, PLATE + 6, MID_Z - lHalf, MID_X - lHalf + 3, VAULT_TOP, MID_Z + lHalf, PALETTE.stoneMid);
  g.box(MID_X + lHalf - 3, PLATE + 6, MID_Z - lHalf, MID_X + lHalf, VAULT_TOP, MID_Z + lHalf, PALETTE.stoneMid);
  g.box(MID_X - lHalf - 3, VAULT_TOP - 2, MID_Z - lHalf - 3, MID_X + lHalf + 3, VAULT_TOP + 1, MID_Z + lHalf + 3, PALETTE.stoneTrim);

  // Upper Gothic spire crowning the central lantern (VAULT_TOP .. SPIRE_PEAK)
  const spireRise = SPIRE_PEAK - VAULT_TOP; // 38
  for (let dy = 0; dy <= spireRise; dy++) {
    const y = VAULT_TOP + dy;
    const half = Math.max(2, Math.round(28 * (1 - dy / spireRise)));
    const mat = dy % 3 === 0 ? PALETTE.bronzePatina : PALETTE.slateRoof;
    g.box(MID_X - half, y, MID_Z - half, MID_X + half, y, MID_Z - half + 2, mat, dy % 3 === 0 ? 'metal' : undefined);
    g.box(MID_X - half, y, MID_Z + half - 2, MID_X + half, y, MID_Z + half, mat, dy % 3 === 0 ? 'metal' : undefined);
    g.box(MID_X - half, y, MID_Z - half, MID_X - half + 2, y, MID_Z + half, mat, dy % 3 === 0 ? 'metal' : undefined);
    g.box(MID_X + half - 2, y, MID_Z - half, MID_X + half, y, MID_Z + half, mat, dy % 3 === 0 ? 'metal' : undefined);
  }
  g.box(MID_X - 1, SPIRE_PEAK, MID_Z - 1, MID_X + 1, SPIRE_PEAK + 9, MID_Z + 1, PALETTE.bronzeBright, 'metal');

  // Signature Centerpiece: Inverted Stalactite-Bronze Spire Pendant hanging down from central vault ceiling
  const invTop = VAULT_TOP - 4; // 144
  const invTip = FLOOR1_Y + 38; // 52 (leaves 2.375m clear walkable headroom above ground star dais)
  const invLen = invTop - invTip; // 92
  for (let k = 0; k <= invLen; k++) {
    const y = invTop - k;
    const t = k / invLen; // 0 at ceiling, 1 at downward tip
    const r = Math.max(1, Math.round(16 * Math.pow(1 - t, 1.35)));
    const col = k % 8 === 0 ? PALETTE.bronzeBright : k % 3 === 0 ? PALETTE.bronzeMid : PALETTE.stoneDark;
    const mat = k % 8 === 0 || k % 3 === 0 ? 'metal' : undefined;
    g.box(MID_X - r, y, MID_Z - r, MID_X + r, y, MID_Z + r, col, mat);
  }
  // Glowing star crystal core at the downward tip of the inverted bronze spire
  g.box(MID_X - 2, invTip - 4, MID_Z - 2, MID_X + 2, invTip - 1, MID_Z + 2, PALETTE.starGlow, 'emissive_lamp');
  g.box(MID_X - 1, invTip - 6, MID_Z - 1, MID_X + 1, invTip - 5, MID_Z + 1, PALETTE.bronzeBright, 'metal');

  // Ground Star-Pattern Dais directly mirroring the inverted spire tip
  g.box(MID_X - 15, FLOOR1_Y, MID_Z - 15, MID_X + 15, FLOOR1_Y + 2, MID_Z + 15, PALETTE.stoneDark);
  g.box(MID_X - 12, FLOOR1_Y + 2, MID_Z - 12, MID_X + 12, FLOOR1_Y + 3, MID_Z + 12, PALETTE.starStone);
  // Inlaid bronze 8-point star cross on the dais floor
  g.box(MID_X - 11, FLOOR1_Y + 3, MID_Z - 1, MID_X + 11, FLOOR1_Y + 3, MID_Z + 1, PALETTE.bronzeBright, 'metal');
  g.box(MID_X - 1, FLOOR1_Y + 3, MID_Z - 11, MID_X + 1, FLOOR1_Y + 3, MID_Z + 11, PALETTE.bronzeBright, 'metal');
  g.box(MID_X - 3, FLOOR1_Y + 3, MID_Z - 3, MID_X + 3, FLOOR1_Y + 4, MID_Z + 3, PALETTE.indigoTrim);

  // 5. Pointed-Arch Stained-Frame Pass-Through Real Glass Windows (24 panes >= 18)
  // 8 Main gallery Front & Rear pointed-arch windows (4 Front, 4 Rear)
  for (const [face, plane] of [
    ['front', D_WALL],
    ['rear', C],
  ]) {
    for (const wx of [A + 16, MID_X - 40, MID_X + 40, B - 16]) {
      buildGothicArchWindow(g, { face, plane, centerU: wx, y0: FLOOR1_Y + 18, halfW: 6, height: 28, paneRecords, tint: 0xc2d4f5 });
      buildGothicArchWindow(g, { face, plane, centerU: wx, y0: MID_Y + 8, halfW: 6, height: 28, paneRecords, tint: 0xd8c8f2 });
    }
  }
  // 4 Twin Gatehouse Upper West & East lancet windows (2 West, 2 East)
  for (const [face, plane] of [
    ['left', A],
    ['right', B],
  ]) {
    for (const wz of [C + 20, D_WALL - 20]) {
      buildGothicArchWindow(g, { face, plane, centerU: wz, y0: MID_Y + 10, halfW: 6, height: 28, paneRecords, tint: 0xd8c8f2 });
    }
  }
  // 4 Central Gothic Vault Clerestory Windows (Front, Rear, Left, Right)
  buildGothicArchWindow(g, { face: 'front', plane: MID_Z + lHalf, centerU: MID_X, y0: PLATE + 12, halfW: 7, height: 22, paneRecords, tint: 0xc8eef8 });
  buildGothicArchWindow(g, { face: 'rear', plane: MID_Z - lHalf, centerU: MID_X, y0: PLATE + 12, halfW: 7, height: 22, paneRecords, tint: 0xc8eef8 });
  buildGothicArchWindow(g, { face: 'left', plane: MID_X - lHalf, centerU: MID_Z, y0: PLATE + 12, halfW: 7, height: 22, paneRecords, tint: 0xc8eef8 });
  buildGothicArchWindow(g, { face: 'right', plane: MID_X + lHalf, centerU: MID_Z, y0: PLATE + 12, halfW: 7, height: 22, paneRecords, tint: 0xc8eef8 });

  // 6. Hanging Deep-Blue Gold-Trim Bridge Banners & Wind-Screen Curtains (16 clothParts >= 12, all pin: 'top')
  for (const [cx, cy, cz, clothW, clothH, tint] of [
    // 8 Long deep-blue & gold-trim bridge-gallery banners along Front & Rear arcades
    [A + 28, PLATE - 8, D_WALL + 6, 10, 32, 0x1f3a66],
    [MID_X - 24, PLATE - 8, D_WALL + 6, 10, 34, 0xc79b3b],
    [MID_X + 24, PLATE - 8, D_WALL + 6, 10, 34, 0x1f3a66],
    [B - 28, PLATE - 8, D_WALL + 6, 10, 32, 0xc79b3b],
    [A + 28, PLATE - 8, C - 6, 10, 32, 0xc79b3b],
    [MID_X - 24, PLATE - 8, C - 6, 10, 34, 0x1f3a66],
    [MID_X + 24, PLATE - 8, C - 6, 10, 34, 0xc79b3b],
    [B - 28, PLATE - 8, C - 6, 10, 32, 0x1f3a66],
    // 4 Heavy wind-screen curtains flanking West & East bridgehead gatehouse portals
    [A - 4, FLOOR1_Y + 36, MID_Z - 14, 9, 28, 0x263552],
    [A - 4, FLOOR1_Y + 36, MID_Z + 14, 9, 28, 0x263552],
    [B + 4, FLOOR1_Y + 36, MID_Z - 14, 9, 28, 0x263552],
    [B + 4, FLOOR1_Y + 36, MID_Z + 14, 9, 28, 0x263552],
    // 4 Interior ceremonial banners framing the central inverted spire & star dais
    [MID_X - 28, PLATE - 10, MID_Z - 18, 10, 34, 0x1f3a66],
    [MID_X + 28, PLATE - 10, MID_Z - 18, 10, 34, 0xc79b3b],
    [MID_X - 28, PLATE - 10, MID_Z + 18, 10, 34, 0xc79b3b],
    [MID_X + 28, PLATE - 10, MID_Z + 18, 10, 34, 0x1f3a66],
  ]) {
    clothRecords.push({
      x: cx,
      y: cy,
      z: cz,
      w: +(clothW * VS).toFixed(4),
      h: +(clothH * VS).toFixed(4),
      tint,
    });
  }

  // 7. Inverted Star-Lanterns & Bridge-Balustrade Bronze Lamps (emissive_lamp)
  // 4 Satellite inverted star-lanterns suspended around the central inverted spire
  buildBronzeLamp(g, MID_X - 20, PLATE - 24, MID_Z - 16, 16, true);
  buildBronzeLamp(g, MID_X + 20, PLATE - 24, MID_Z - 16, 16, true);
  buildBronzeLamp(g, MID_X - 20, PLATE - 24, MID_Z + 16, 16, true);
  buildBronzeLamp(g, MID_X + 20, PLATE - 24, MID_Z + 16, 16, true);
  // Bridge balustrade & gatehouse portal bronze lamps
  buildBronzeLamp(g, MID_X - 16, FLOOR1_Y + 19, D_WALL + 4, 0, false);
  buildBronzeLamp(g, MID_X + 16, FLOOR1_Y + 19, D_WALL + 4, 0, false);
  buildBronzeLamp(g, MID_X - 16, FLOOR1_Y + 19, C - 4, 0, false);
  buildBronzeLamp(g, MID_X + 16, FLOOR1_Y + 19, C - 4, 0, false);
  buildBronzeLamp(g, A - 4, FLOOR1_Y + 19, MID_Z - 15, 0, false);
  buildBronzeLamp(g, B + 4, FLOOR1_Y + 19, MID_Z + 15, 0, false);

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
        amplitude: 0.052,
        phase: idx * 0.49,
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
    skirtStyle: 'dual_end_megalithic_bridge_piers_and_stepped_arch_rib_base',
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
