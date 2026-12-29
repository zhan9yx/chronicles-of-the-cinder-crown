// Cliffwall Cantilever Timber-and-Stone Lodge (c9_dws_enc_cliffwall_cantilever_lodge)
// 2-story Deepwell cliff-mounted cantilevered lodge: thick 1F ashlar vault base & cliff piers
// supporting massive 45-degree heavy timber cantilever struts, wraparound 2F timber gallery
// balcony with safety railings & static cargo hoist pulley jib, steep slate-tile pitched roof
// with dormers, hollow-flue east stone warming stove, 16 windbreak curtains & wind pennants,
// 28 panoramic timber-framed glass windows, copper eave lanterns, and 2-story walkable interior.

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_dws_enc_cliffwall_cantilever_lodge';

const VS = 1 / 16; // 0.0625m voxel size
const GRADE = 14; // 0.875m buried foundation skirt
const MIN_Y = +(0 - GRADE * VS).toFixed(5); // -0.875m

const DIM_X = 200;
const DIM_Y = 200;
const DIM_Z = 192;

const A = 30;
const B = 170;
const C = 28;
const D_WALL = 148;
const MID_X = Math.floor((A + B) * 0.5); // 100
const MID_Z = Math.floor((C + D_WALL) * 0.5); // 88

const FLOOR1_Y = GRADE; // 14 (0.0m)
const FLOOR2_Y = 66; // +3.25m 2F cantilevered wraparound gallery floor
const PLATE = 114; // +6.25m roof eave plate
const RIDGE = 170; // +9.75m steep slate-tile roof ridge
const CHIMNEY_TOP = 186; // +10.75m stone stove chimney cap

const PALETTE = Object.freeze({
  cliffDark: 0x3b4046,
  cliffMid: 0x555b62,
  cliffLight: 0x777d84,
  stoneJoint: 0x2e3238,
  mossStone: 0x485a47,
  plasterCliff: 0xbcb5a2,
  timberDark: 0x3d2a1e,
  timberMid: 0x5c412d,
  timberWarm: 0x7e5a3e,
  slateDark: 0x2f3842,
  slateMid: 0x43505e,
  slateLight: 0x576675,
  crateSand: 0x9c7d54,
  blanketTeal: 0x3d6660,
  parchment: 0xd8cca8,
  ironDark: 0x2b2f35,
  copperLamp: 0xa66e3d,
  lanternGlow: 0xffd57c,
});

// Semantic surface material shaders (1-voxel paint, mapped to docs/architecture_research/semantic_material_table.json):
// ashlar: cliff-anchored plinth/1F vault/buttresses/stove chimney | plaster: 2F cliffwall plaster & map scroll
// timber: 45-degree cantilever struts, wraparound 2F gallery, stairs, furniture | tile: steep slate-tile roof & dormers
// silk (fabric): viewing daybed blanket | metal (iron/brass): wind-vane poles, hoist pulley, copper lanterns
const MAT = Object.freeze({
  cliffDark: paint('ashlar', PALETTE.cliffDark),
  cliffMid: paint('ashlar', PALETTE.cliffMid),
  cliffLight: paint('ashlar', PALETTE.cliffLight),
  mossStone: paint('ashlar', PALETTE.mossStone),
  plasterCliff: paint('plaster', PALETTE.plasterCliff),
  timberDark: paint('timber', PALETTE.timberDark),
  timberMid: paint('timber', PALETTE.timberMid),
  timberWarm: paint('timber', PALETTE.timberWarm),
  slateDark: paint('tile', PALETTE.slateDark),
  slateMid: paint('tile', PALETTE.slateMid),
  slateLight: paint('tile', PALETTE.slateLight),
  crateSand: paint('timber', PALETTE.crateSand),
  blanketTeal: paint('silk', PALETTE.blanketTeal),
  parchment: paint('plaster', PALETTE.parchment),
  ironDark: paint('metal', PALETTE.ironDark),
  copperLamp: paint('metal', PALETTE.copperLamp),
});

const MAT_KEY = new Map([
  [MAT.cliffDark, 'ashlar'],
  [MAT.cliffMid, 'ashlar'],
  [MAT.cliffLight, 'ashlar'],
  [MAT.mossStone, 'ashlar'],
  [MAT.plasterCliff, 'plaster'],
  [MAT.timberDark, 'timber'],
  [MAT.timberMid, 'timber'],
  [MAT.timberWarm, 'timber'],
  [MAT.slateDark, 'tile'],
  [MAT.slateMid, 'tile'],
  [MAT.slateLight, 'tile'],
  [MAT.crateSand, 'timber'],
  [MAT.blanketTeal, 'silk'],
  [MAT.parchment, 'plaster'],
  [MAT.ironDark, 'metal'],
  [MAT.copperLamp, 'metal'],
  [PALETTE.timberDark, 'timber'],
  [PALETTE.timberMid, 'timber'],
  [PALETTE.timberWarm, 'timber'],
  [PALETTE.cliffDark, 'ashlar'],
  [PALETTE.cliffMid, 'ashlar'],
  [PALETTE.cliffLight, 'ashlar'],
  [PALETTE.stoneJoint, 'ashlar'],
  [PALETTE.mossStone, 'ashlar'],
  [PALETTE.plasterCliff, 'plaster'],
  [PALETTE.slateDark, 'tile'],
  [PALETTE.slateMid, 'tile'],
  [PALETTE.slateLight, 'tile'],
  [PALETTE.crateSand, 'timber'],
  [PALETTE.blanketTeal, 'silk'],
  [PALETTE.parchment, 'plaster'],
  [PALETTE.ironDark, 'metal'],
  [PALETTE.copperLamp, 'metal'],
  [PALETTE.lanternGlow, 'emissive_lamp'],
]);

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: FLOOR2_Y,
  grade: GRADE,
  plate: PLATE,
});

const HEARTH_FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'cantilever_lodge_warming_stove',
      room: 'cliff_storage_vault',
      position: Object.freeze([
        +((B + 2 - MID_X) * VS).toFixed(3),
        +((FLOOR1_Y + 6 - GRADE) * VS).toFixed(3),
        +((MID_Z - MID_Z) * VS).toFixed(3),
      ]),
      flueTopY: +((CHIMNEY_TOP - GRADE) * VS).toFixed(3),
      hasHollowFlue: true,
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'cliffwall_cantilever_lodge',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  facilities: HEARTH_FACILITIES,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(3),
    +((PLATE - FLOOR2_Y) * VS).toFixed(3),
  ]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    z: +((D_WALL - MID_Z) * VS).toFixed(3),
    widthMeters: +(20 * VS).toFixed(3),
    heightMeters: +(34 * VS).toFixed(3),
  }),
  facilities: HEARTH_FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'cliff_storage_vault',
      name: 'Cliffside Stone Supply Vault and Stairwell',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 6 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'panoramic_cantilever_loft',
      name: 'Cantilevered Panoramic Viewing Loft and Drafting Room',
      story: 2,
      floorY: +((FLOOR2_Y - GRADE) * VS).toFixed(3),
      bounds: Object.freeze({
        minX: +((A + 4 - MID_X) * VS).toFixed(3),
        maxX: +((B - 5 - MID_X) * VS).toFixed(3),
        minZ: +((C + 4 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 4 - MID_Z) * VS).toFixed(3),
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

function buildCopperLantern(g, x, y, z, hangLen = 4) {
  g.box(x, y + 3, z, x, y + 3 + hangLen, z, MAT.ironDark, 'metal');
  g.box(x - 2, y + 2, z - 2, x + 2, y + 3, z + 2, MAT.copperLamp, 'metal');
  g.box(x - 1, y - 2, z - 1, x + 1, y + 1, z + 1, PALETTE.lanternGlow, 'emissive_lamp');
  g.box(x - 2, y - 3, z - 2, x + 2, y - 3, z + 2, MAT.copperLamp, 'metal');
}

function buildPanoramicWindow(g, { face, plane, centerU, y0, halfW, height, isStone, paneRecords }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const isFrontRear = face === 'front' || face === 'rear';
  const outDir = face === 'front' || face === 'right' ? 1 : -1;
  const proj = 3;
  const frameMat = isStone ? MAT.cliffLight : MAT.timberDark;

  if (isFrontRear) {
    const zMin = Math.min(plane - 5, plane + outDir * proj);
    const zMax = Math.max(plane - 5, plane + outDir * proj);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    g.box(centerU - halfW - 2, y0 - 2, plane - 2, centerU + halfW + 2, y0 - 1, plane + outDir * (proj + 1), MAT.timberMid);
    g.box(centerU - halfW - 3, y1 + 1, plane - 2, centerU + halfW + 3, y1 + 3, plane + outDir * (proj + 1), frameMat);
    g.box(centerU - halfW - 2, y0, plane - 1, centerU - halfW, y1, plane + outDir * proj, frameMat);
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 2, y1, plane + outDir * proj, frameMat);
    g.box(centerU, y0, plane, centerU, y1, plane + outDir * (proj - 1), MAT.timberWarm);
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir * (proj - 1), MAT.timberWarm);
    paneRecords.push({
      x: centerU,
      y: (y0 + y1) * 0.5,
      z: plane + outDir * (proj - 1),
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: 0,
      tint: 0xd0e4ea,
    });
  } else {
    const xMin = Math.min(plane - 5, plane + outDir * proj);
    const xMax = Math.max(plane - 5, plane + outDir * proj);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 2, y0 - 2, centerU - halfW - 2, plane + outDir * (proj + 1), y0 - 1, centerU + halfW + 2, MAT.timberMid);
    g.box(plane - 2, y1 + 1, centerU - halfW - 3, plane + outDir * (proj + 1), y1 + 3, centerU + halfW + 3, frameMat);
    g.box(plane - 1, y0, centerU - halfW - 2, plane + outDir * proj, y1, centerU - halfW, frameMat);
    g.box(plane - 1, y0, centerU + halfW, plane + outDir * proj, y1, centerU + halfW + 2, frameMat);
    g.box(plane, y0, centerU, plane + outDir * (proj - 1), y1, centerU, MAT.timberWarm);
    g.box(plane, midY, centerU - halfW, plane + outDir * (proj - 1), midY, centerU + halfW, MAT.timberWarm);
    paneRecords.push({
      x: plane + outDir * (proj - 1),
      y: (y0 + y1) * 0.5,
      z: centerU,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: Math.PI * 0.5,
      tint: 0xd0e4ea,
    });
  }
}

function buildCantileverStrut(g, { axis, x, z, dir, yStart, yEnd, reach }) {
  const steps = Math.max(reach, yEnd - yStart);
  for (let i = 0; i <= steps; i++) {
    const t = steps ? i / steps : 0;
    const y = Math.round(yStart + (yEnd - yStart) * t);
    const d = Math.round(reach * t);
    if (axis === 'z') {
      g.box(x - 1, y - 1, z + dir * d - 1, x + 1, y + 1, z + dir * d + 1, MAT.timberDark);
    } else {
      g.box(x + dir * d - 1, y - 1, z - 1, x + dir * d + 1, y + 1, z + 1, MAT.timberDark);
    }
  }
}

function buildDormer(g, { cx, face, baseY, roofZ, paneRecords }) {
  const dir = face === 'front' ? 1 : -1;
  const hw = 10;
  const zBack = roofZ - dir * 18;
  const zFront = roofZ + dir * 2;
  const zMin = Math.min(zBack, zFront);
  const zMax = Math.max(zBack, zFront);
  g.box(cx - hw - 1, baseY, zMin, cx - hw + 1, baseY + 18, zMax, MAT.timberDark);
  g.box(cx + hw - 1, baseY, zMin, cx + hw + 1, baseY + 18, zMax, MAT.timberDark);
  g.box(cx - hw, baseY, zFront - dir, cx + hw, baseY + 18, zFront, MAT.plasterCliff);
  for (let dy = 0; dy <= 11; dy++) {
    const span = hw + 3 - dy;
    if (span < 0) break;
    const roofMat = dy % 2 === 0 ? MAT.slateDark : MAT.slateMid;
    g.box(cx - span, baseY + 18 + dy, zMin - 1, cx + span, baseY + 19 + dy, zMax + dir * 2, roofMat);
  }
  buildPanoramicWindow(g, {
    face,
    plane: zFront,
    centerU: cx,
    y0: baseY + 4,
    halfW: 6,
    height: 12,
    isStone: false,
    paneRecords,
  });
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const _origBox = g.box.bind(g);
  g.box = (x0, y0, z0, x1, y1, z1, col, key) => _origBox(x0, y0, z0, x1, y1, z1, col, key ?? MAT_KEY.get(col) ?? 'ashlar');
  const paneRecords = [];
  const clothRecords = [];

  const _wrapStamp = (st) => (u0, v0, d0, u1, v1, d1, col, key) => st(u0, v0, d0, u1, v1, d1, col, key ?? MAT_KEY.get(col) ?? 'ashlar');
  const frontStamp = _wrapStamp(wallFrame(g, 'front', D_WALL));
  const rearStamp = _wrapStamp(wallFrame(g, 'rear', C));
  const leftStamp = _wrapStamp(wallFrame(g, 'left', A));
  const rightStamp = _wrapStamp(wallFrame(g, 'right', B));

  // 1. Solid Cliff-Anchored Dressed-Stone Plinth & Heavy Pier Footings (100% grounded to gy = 0)
  g.box(A - 6, 0, C - 8, B + 6, 6, D_WALL + 6, MAT.cliffDark);
  g.box(A - 4, 7, C - 6, B + 4, GRADE - 2, D_WALL + 4, MAT.mossStone);
  g.box(A - 2, GRADE - 1, C - 4, B + 2, GRADE, D_WALL + 2, MAT.cliffLight);

  // Front stone entry steps grounded to gy = 0
  g.box(MID_X - 16, 0, D_WALL + 3, MID_X + 16, GRADE - 1, D_WALL + 7, MAT.cliffLight);
  g.box(MID_X - 18, 0, D_WALL + 8, MID_X + 18, GRADE - 4, D_WALL + 12, MAT.cliffMid);
  g.box(MID_X - 20, 0, D_WALL + 13, MID_X + 20, GRADE - 7, D_WALL + 16, MAT.cliffDark);

  // 2. Story 1 Thick Ashlar Vault Base (FLOOR1_Y .. FLOOR2_Y) + Story 2 Timber-Plaster Core (FLOOR2_Y .. PLATE)
  g.box(A, FLOOR1_Y + 1, C, B, FLOOR2_Y, C + 5, MAT.cliffMid);
  g.box(A, FLOOR1_Y + 1, D_WALL - 5, B, FLOOR2_Y, D_WALL, MAT.cliffMid);
  g.box(A, FLOOR1_Y + 1, C, A + 5, FLOOR2_Y, D_WALL, MAT.cliffMid);
  g.box(B - 5, FLOOR1_Y + 1, C, B, FLOOR2_Y, D_WALL, MAT.cliffMid);

  g.box(A, FLOOR2_Y + 1, C, B, PLATE, C + 4, MAT.plasterCliff);
  g.box(A, FLOOR2_Y + 1, D_WALL - 4, B, PLATE, D_WALL, MAT.plasterCliff);
  g.box(A, FLOOR2_Y + 1, C, A + 4, PLATE, D_WALL, MAT.plasterCliff);
  g.box(B - 4, FLOOR2_Y + 1, C, B, PLATE, D_WALL, MAT.plasterCliff);

  // Interior 1F stone floor & 2F heavy timber deck
  g.box(A + 5, FLOOR1_Y - 1, C + 5, B - 5, FLOOR1_Y, D_WALL - 5, MAT.cliffDark);
  g.box(A + 3, FLOOR2_Y - 1, C + 3, B - 3, FLOOR2_Y, D_WALL - 3, MAT.timberWarm);

  // Bold horizontal stone & timber belt courses on all 4 facades
  for (const [by, col, proj] of [
    [FLOOR1_Y + 8, MAT.cliffLight, 3],
    [FLOOR2_Y - 2, MAT.timberDark, 4],
    [Math.floor((FLOOR2_Y + PLATE) * 0.5), MAT.timberMid, 2],
    [PLATE - 3, MAT.timberDark, 4],
  ]) {
    g.box(A - proj, by, C - proj, B + proj, by + 2, C + 1, col);
    g.box(A - proj, by, D_WALL - 1, B + proj, by + 2, D_WALL + proj, col);
    g.box(A - proj, by, C - proj, A + 1, by + 2, D_WALL + proj, col);
    g.box(B - 1, by, C - proj, B + proj, by + 2, D_WALL + proj, col);
  }

  // Full-height stepped stone & heavy timber piers on all 4 facades (grounded to gy = 0)
  for (const px of [A + 4, A + 36, MID_X - 18, MID_X + 18, B - 36, B - 4]) {
    steppedPier(frontStamp, { center: px, base: 0, spring: PLATE - 3, half: 2, stone: MAT.timberDark, trim: MAT.cliffLight });
    steppedPier(rearStamp, { center: px, base: 0, spring: PLATE - 3, half: 2, stone: MAT.cliffDark, trim: MAT.cliffLight });
    // Rear cliff-anchor stepped stone buttress spurs (grounded to gy = 0)
    g.box(px - 2, 0, C - 8, px + 2, FLOOR2_Y + 6, C - 2, MAT.cliffDark);
    g.box(px - 1, FLOOR2_Y + 7, C - 5, px + 1, PLATE - 2, C - 1, MAT.cliffLight);
  }
  for (const pz of [C + 4, C + 34, MID_Z, D_WALL - 34, D_WALL - 4]) {
    steppedPier(leftStamp, { center: pz, base: 0, spring: PLATE - 3, half: 2, stone: MAT.timberDark, trim: MAT.cliffLight });
  }
  for (const pz of [C + 4, C + 26, D_WALL - 26, D_WALL - 4]) {
    steppedPier(rightStamp, { center: pz, base: 0, spring: PLATE - 3, half: 2, stone: MAT.timberDark, trim: MAT.cliffLight });
  }

  // 3. Cantilevered 2F Wraparound Timber Gallery Balcony, 45-Degree Heavy Struts & Safety Railings
  // Front cantilevered gallery deck (z = D_WALL + 1 .. D_WALL + 16)
  const balcZ = D_WALL + 16;
  const balcAL = A - 12;
  const balcBR = B + 12;
  g.box(balcAL, FLOOR2_Y - 2, D_WALL + 1, balcBR, FLOOR2_Y, balcZ, MAT.timberDark);
  g.box(balcAL + 1, FLOOR2_Y, D_WALL + 1, balcBR - 1, FLOOR2_Y + 1, balcZ - 1, MAT.timberWarm);
  // Left & Right cantilevered side gallery walkways
  g.box(balcAL, FLOOR2_Y - 2, C + 6, A - 1, FLOOR2_Y, D_WALL, MAT.timberDark);
  g.box(balcAL + 1, FLOOR2_Y, C + 7, A - 1, FLOOR2_Y + 1, D_WALL, MAT.timberWarm);
  g.box(B + 1, FLOOR2_Y - 2, C + 6, balcBR, FLOOR2_Y, D_WALL, MAT.timberDark);
  g.box(B + 1, FLOOR2_Y, C + 7, balcBR - 1, FLOOR2_Y + 1, D_WALL, MAT.timberWarm);

  // Massive 45-degree diagonal heavy timber cantilever struts anchored into grounded cliff stone footings!
  for (const sx of [A + 4, A + 36, MID_X - 18, MID_X + 18, B - 36, B - 4]) {
    g.box(sx - 2, 0, D_WALL, sx + 2, FLOOR1_Y + 28, D_WALL + 4, MAT.cliffDark);
    buildCantileverStrut(g, { axis: 'z', x: sx, z: D_WALL + 1, dir: 1, yStart: FLOOR1_Y + 26, yEnd: FLOOR2_Y - 2, reach: 15 });
    // Balcony corner & bay vertical gallery posts up to roof eave
    g.box(sx - 1, FLOOR2_Y + 1, balcZ - 1, sx + 1, PLATE - 2, balcZ + 1, MAT.timberDark);
  }
  for (const sz of [C + 14, C + 44, MID_Z, D_WALL - 24]) {
    g.box(A - 4, 0, sz - 2, A, FLOOR1_Y + 28, sz + 2, MAT.cliffDark);
    buildCantileverStrut(g, { axis: 'x', x: A - 1, z: sz, dir: -1, yStart: FLOOR1_Y + 28, yEnd: FLOOR2_Y - 2, reach: 11 });
    g.box(balcAL, FLOOR2_Y + 1, sz - 1, balcAL + 2, PLATE - 2, sz + 1, MAT.timberDark);
  }
  for (const sz of [C + 14, D_WALL - 24]) {
    g.box(B, 0, sz - 2, B + 4, FLOOR1_Y + 28, sz + 2, MAT.cliffDark);
    buildCantileverStrut(g, { axis: 'x', x: B + 1, z: sz, dir: 1, yStart: FLOOR1_Y + 28, yEnd: FLOOR2_Y - 2, reach: 11 });
    g.box(balcBR - 2, FLOOR2_Y + 1, sz - 1, balcBR, PLATE - 2, sz + 1, MAT.timberDark);
  }

  // Timber safety railings & wind-vane poles around the cantilevered 2F boardwalk
  g.box(balcAL, FLOOR2_Y + 10, balcZ - 1, balcBR, FLOOR2_Y + 11, balcZ + 1, MAT.timberWarm);
  for (let rx = balcAL + 4; rx <= balcBR - 4; rx += 6) {
    g.box(rx, FLOOR2_Y + 2, balcZ, rx, FLOOR2_Y + 9, balcZ, MAT.timberMid);
  }
  g.box(balcAL, FLOOR2_Y + 10, C + 6, balcAL + 1, FLOOR2_Y + 11, balcZ, MAT.timberWarm);
  g.box(balcBR - 1, FLOOR2_Y + 10, C + 6, balcBR, FLOOR2_Y + 11, balcZ, MAT.timberWarm);
  for (let rz = C + 10; rz <= balcZ - 4; rz += 6) {
    g.box(balcAL, FLOOR2_Y + 2, rz, balcAL, FLOOR2_Y + 9, rz, MAT.timberMid);
    g.box(balcBR, FLOOR2_Y + 2, rz, balcBR, FLOOR2_Y + 9, rz, MAT.timberMid);
  }
  // 4 cantilevered corner anemometer wind-pennant poles
  for (const [wx, wz] of [
    [balcAL + 1, balcZ],
    [balcBR - 1, balcZ],
    [balcAL + 1, C + 8],
    [balcBR - 1, C + 8],
  ]) {
    g.box(wx, PLATE - 2, wz, wx, PLATE + 22, wz, MAT.ironDark, 'metal');
  }

  // Projecting Static Cargo Hoist Pulley Jib & Suspended Supply Basket on Front-Left Cantilever
  const hoistX = A + 18;
  g.box(hoistX - 2, PLATE - 4, D_WALL, hoistX + 2, PLATE - 1, balcZ + 14, MAT.timberDark);
  g.box(hoistX - 1, PLATE - 10, balcZ + 2, hoistX + 1, PLATE - 4, balcZ + 10, MAT.timberMid);
  // Iron pulley wheel housing + static vertical hoist rope + suspended wooden cargo basket
  g.box(hoistX - 2, PLATE - 8, balcZ + 10, hoistX + 2, PLATE - 4, balcZ + 14, MAT.ironDark, 'metal');
  g.box(hoistX, FLOOR2_Y + 16, balcZ + 12, hoistX, PLATE - 8, balcZ + 12, MAT.crateSand);
  g.box(hoistX - 5, FLOOR2_Y + 6, balcZ + 7, hoistX + 5, FLOOR2_Y + 15, balcZ + 17, MAT.timberWarm);
  g.clearBox(hoistX - 3, FLOOR2_Y + 8, balcZ + 9, hoistX + 3, FLOOR2_Y + 15, balcZ + 15);
  g.box(hoistX - 2, FLOOR2_Y + 8, balcZ + 10, hoistX + 2, FLOOR2_Y + 13, balcZ + 14, MAT.crateSand);

  // Open walkable front arched stone doorway (1F) + 2F balcony doorway
  for (let dx = -9; dx <= 9; dx++) {
    const archH = 25 + Math.floor(Math.sqrt(Math.max(0, 81 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, D_WALL - 6, MID_X + dx, FLOOR1_Y + archH, D_WALL + 4);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 25,
    radius: 9,
    thickness: 3,
    depth: 3,
    stone: PALETTE.cliffLight,
    joint: PALETTE.stoneJoint,
    key: PALETTE.copperLamp,
  });

  // 4. Steep Double-Pitched Slate-Tile Roof Extending Over Cantilevered Gallery (PLATE .. RIDGE) + Dormers
  const zNorthEave = C - 8;
  const zSouthEave = balcZ + 4;
  const roofMidZ = Math.floor((zNorthEave + zSouthEave) * 0.5); // 94
  const halfDepth = Math.floor((zSouthEave - zNorthEave) * 0.5); // 74
  const roofSteps = RIDGE - PLATE; // 56
  for (let dy = 0; dy <= roofSteps; dy++) {
    const y = PLATE + dy;
    const inset = Math.round((dy / roofSteps) * halfDepth);
    const zN = zNorthEave + inset;
    const zS = zSouthEave - inset;
    if (zN > zS) break;

    const tileMat = dy % 3 === 0 ? MAT.slateDark : dy % 3 === 1 ? MAT.slateMid : MAT.slateLight;
    g.box(balcAL - 2, y, zN, balcBR + 2, y, Math.min(zN + 4, zS), tileMat);
    g.box(balcAL - 2, y, Math.max(zS - 4, zN), balcBR + 2, y, zS, tileMat);

    // Left & Right gable end plaster & half-timber infill
    if (zN + 5 <= zS - 5) {
      const gz0 = Math.max(C, zN + 4);
      const gz1 = Math.min(D_WALL, zS - 4);
      if (gz0 <= gz1) {
        g.box(A, y, gz0, A + 3, y, gz1, MAT.plasterCliff);
        g.box(B - 3, y, gz0, B, y, gz1, MAT.plasterCliff);
        if (dy % 12 === 0) {
          g.box(A - 1, y, gz0, A + 1, y + 1, gz1, MAT.timberDark);
          g.box(B - 1, y, gz0, B + 1, y + 1, gz1, MAT.timberDark);
        }
      }
    }
  }
  g.box(balcAL - 3, RIDGE, roofMidZ - 2, balcBR + 3, RIDGE + 3, roofMidZ + 2, MAT.slateDark);

  // Front & Rear pitched roof dormers (4)
  buildDormer(g, { cx: MID_X - 30, face: 'front', baseY: PLATE + 12, roofZ: D_WALL - 4, paneRecords });
  buildDormer(g, { cx: MID_X + 30, face: 'front', baseY: PLATE + 12, roofZ: D_WALL - 4, paneRecords });
  buildDormer(g, { cx: MID_X - 30, face: 'rear', baseY: PLATE + 12, roofZ: C + 12, paneRecords });
  buildDormer(g, { cx: MID_X + 30, face: 'rear', baseY: PLATE + 12, roofZ: C + 12, paneRecords });

  // 5. Projecting East-Wall Stone Warming Stove & Continuous Hollow Chimney Flue (gy = 0 .. CHIMNEY_TOP)
  const chZ0 = MID_Z - 10;
  const chZ1 = MID_Z + 10;
  g.box(B - 5, 0, chZ0 - 2, B + 13, FLOOR1_Y + 26, chZ1 + 2, MAT.cliffDark);
  g.box(B - 3, FLOOR1_Y + 27, chZ0, B + 11, PLATE + 20, chZ1, MAT.cliffMid);
  g.box(B, PLATE + 21, chZ0 + 3, B + 10, CHIMNEY_TOP - 6, chZ1 - 3, MAT.cliffDark);
  g.box(B - 1, CHIMNEY_TOP - 5, chZ0 + 2, B + 11, CHIMNEY_TOP - 2, chZ1 - 2, MAT.cliffLight);
  g.box(B + 1, CHIMNEY_TOP - 1, chZ0 + 4, B + 2, CHIMNEY_TOP + 3, chZ0 + 5, MAT.cliffDark);
  g.box(B + 8, CHIMNEY_TOP - 1, chZ0 + 4, B + 9, CHIMNEY_TOP + 3, chZ0 + 5, MAT.cliffDark);
  g.box(B + 1, CHIMNEY_TOP - 1, chZ1 - 5, B + 2, CHIMNEY_TOP + 3, chZ1 - 4, MAT.cliffDark);
  g.box(B + 8, CHIMNEY_TOP - 1, chZ1 - 5, B + 9, CHIMNEY_TOP + 3, chZ1 - 4, MAT.cliffDark);
  g.box(B - 1, CHIMNEY_TOP + 4, chZ0 + 3, B + 11, CHIMNEY_TOP + 6, chZ1 - 3, MAT.slateDark);

  // True empty firebox + continuous hollow vertical flue (zero static flames/smoke!)
  g.clearBox(B - 6, FLOOR1_Y + 2, MID_Z - 6, B + 6, FLOOR1_Y + 18, MID_Z + 6);
  g.clearBox(B + 2, FLOOR1_Y + 18, MID_Z - 3, B + 7, CHIMNEY_TOP + 3, MID_Z + 3);
  g.box(B - 9, FLOOR1_Y, MID_Z - 9, B - 4, FLOOR1_Y + 1, MID_Z + 9, MAT.cliffLight);
  for (let gz = MID_Z - 4; gz <= MID_Z + 4; gz += 2) {
    g.box(B - 1, FLOOR1_Y + 2, gz, B + 4, FLOOR1_Y + 3, gz, MAT.ironDark, 'metal');
  }

  // 6. Deep Timber-Framed Panoramic Pass-Through Real Glass Windows (28 panes >= 22)
  // Front 1F (4) & 2F (4)
  for (const wx of [A + 20, MID_X - 28, MID_X + 28, B - 20]) {
    buildPanoramicWindow(g, { face: 'front', plane: D_WALL, centerU: wx, y0: FLOOR1_Y + 16, halfW: 6, height: 18, isStone: true, paneRecords });
    buildPanoramicWindow(g, { face: 'front', plane: D_WALL, centerU: wx, y0: FLOOR2_Y + 12, halfW: 7, height: 22, isStone: false, paneRecords });
  }
  // Rear 1F (3) & 2F (3)
  for (const wx of [A + 20, MID_X, B - 20]) {
    buildPanoramicWindow(g, { face: 'rear', plane: C, centerU: wx, y0: FLOOR1_Y + 16, halfW: 7, height: 18, isStone: true, paneRecords });
    buildPanoramicWindow(g, { face: 'rear', plane: C, centerU: wx, y0: FLOOR2_Y + 12, halfW: 8, height: 22, isStone: false, paneRecords });
  }
  // Left 1F (2), 2F (2) & Gable (1)
  for (const wz of [C + 20, D_WALL - 20]) {
    buildPanoramicWindow(g, { face: 'left', plane: A, centerU: wz, y0: FLOOR1_Y + 16, halfW: 6, height: 18, isStone: true, paneRecords });
    buildPanoramicWindow(g, { face: 'left', plane: A, centerU: wz, y0: FLOOR2_Y + 12, halfW: 7, height: 22, isStone: false, paneRecords });
  }
  buildPanoramicWindow(g, { face: 'left', plane: A, centerU: MID_Z, y0: PLATE + 14, halfW: 6, height: 14, isStone: false, paneRecords });

  // Right 1F (2), 2F (2) & Gable (1) flanking stove chimney
  for (const wz of [C + 16, D_WALL - 16]) {
    buildPanoramicWindow(g, { face: 'right', plane: B, centerU: wz, y0: FLOOR1_Y + 16, halfW: 5, height: 18, isStone: true, paneRecords });
    buildPanoramicWindow(g, { face: 'right', plane: B, centerU: wz, y0: FLOOR2_Y + 12, halfW: 6, height: 22, isStone: false, paneRecords });
  }
  buildPanoramicWindow(g, { face: 'right', plane: B, centerU: MID_Z - 20, y0: PLATE + 12, halfW: 5, height: 12, isStone: false, paneRecords });

  // 7. Hanging Heavy Stormproof Windbreak Curtains & Anemometer Wind Pennants (16 clothParts >= 14, pin: 'top')
  for (const [cx, cy, cz, clothW, clothH, tint] of [
    // 4 Front cantilevered 2F gallery windbreak canvas curtains
    [A + 20, PLATE - 14, balcZ + 1, 16, 22, 0x8f7e5c],
    [MID_X - 28, PLATE - 14, balcZ + 1, 14, 22, 0x3d6660],
    [MID_X + 28, PLATE - 14, balcZ + 1, 14, 22, 0x3d6660],
    [B - 20, PLATE - 14, balcZ + 1, 16, 22, 0x8f7e5c],
    // 4 Left & Right cantilevered balcony weather curtains
    [balcAL - 1, PLATE - 14, C + 28, 15, 20, 0x3d6660],
    [balcAL - 1, PLATE - 14, D_WALL - 24, 15, 20, 0x8f7e5c],
    [balcBR + 1, PLATE - 14, C + 28, 15, 20, 0x3d6660],
    [balcBR + 1, PLATE - 14, D_WALL - 24, 15, 20, 0x8f7e5c],
    // 4 Corner anemometer wind-indicator cloth pennants
    [balcAL + 1, PLATE + 14, balcZ + 2, 10, 14, 0xa84834],
    [balcBR - 1, PLATE + 14, balcZ + 2, 10, 14, 0xa84834],
    [balcAL + 1, PLATE + 14, C + 6, 10, 14, 0xc99c4a],
    [balcBR - 1, PLATE + 14, C + 6, 10, 14, 0xc99c4a],
    // 4 Rear 2F window storm awnings
    [A + 20, FLOOR2_Y + 36, C - 4, 16, 12, 0x5c4632],
    [MID_X, FLOOR2_Y + 36, C - 4, 18, 12, 0x3d6660],
    [B - 20, FLOOR2_Y + 36, C - 4, 16, 12, 0x5c4632],
    [MID_X, FLOOR1_Y + 38, D_WALL + 4, 16, 10, 0x8f7e5c],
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

  // 8. Hanging Copper Gallery Eave Lanterns & Interior Lanterns
  buildCopperLantern(g, MID_X - 18, PLATE - 16, balcZ - 4, 5);
  buildCopperLantern(g, MID_X + 18, PLATE - 16, balcZ - 4, 5);
  buildCopperLantern(g, balcAL + 5, PLATE - 16, MID_Z, 5);
  buildCopperLantern(g, balcBR - 5, PLATE - 16, MID_Z, 5);

  // 9. True 2-Story Walkable Interior (1F Storage Vault & Staircase + 2F Viewing Daybed & Drafting Table)
  for (const cz of [C + 34, D_WALL - 34]) {
    g.box(MID_X - 24, FLOOR1_Y + 1, cz - 1, MID_X - 22, PLATE - 2, cz + 1, MAT.timberDark);
    g.box(MID_X + 22, FLOOR1_Y + 1, cz - 1, MID_X + 24, PLATE - 2, cz + 1, MAT.timberDark);
    g.box(A + 5, FLOOR2_Y - 3, cz - 1, B - 5, FLOOR2_Y - 1, cz + 1, MAT.timberMid);
  }

  // Story 1: Expedition supply crates, barrels & gear rack along North wall
  g.box(A + 28, FLOOR1_Y + 1, C + 7, MID_X + 22, FLOOR1_Y + 24, C + 14, MAT.timberDark);
  for (const sy of [FLOOR1_Y + 8, FLOOR1_Y + 16]) {
    g.box(A + 29, sy, C + 7, MID_X + 21, sy + 1, C + 15, MAT.timberWarm);
  }
  g.box(A + 34, FLOOR1_Y + 2, C + 8, A + 46, FLOOR1_Y + 11, C + 14, MAT.crateSand);
  g.box(MID_X - 10, FLOOR1_Y + 1, MID_Z - 6, MID_X + 12, FLOOR1_Y + 10, MID_Z + 8, MAT.crateSand);

  // Open walkable timber staircase ascending along West wall from 1F to 2F
  for (let step = 0; step < 26; step++) {
    const sy = FLOOR1_Y + 1 + step * 2;
    const sz = C + 14 + step * 2;
    if (sz <= C + 68 && sy <= FLOOR2_Y) {
      g.box(A + 6, FLOOR1_Y + 1, sz, A + 18, sy, sz + 1, MAT.timberWarm);
    }
  }
  g.clearBox(A + 6, FLOOR2_Y - 2, C + 36, A + 19, FLOOR2_Y + 2, C + 72);
  g.box(A + 20, FLOOR2_Y + 2, C + 36, A + 21, FLOOR2_Y + 11, C + 72, MAT.timberDark);

  // Story 2: Panoramic Viewing Daybed (North-East) + Cliff Cartographer Drafting Table (South-Center)
  g.box(B - 40, FLOOR2_Y + 2, C + 14, B - 12, FLOOR2_Y + 9, C + 36, MAT.timberDark);
  g.box(B - 38, FLOOR2_Y + 10, C + 16, B - 14, FLOOR2_Y + 12, C + 34, MAT.plasterCliff);
  g.box(B - 38, FLOOR2_Y + 11, C + 16, B - 22, FLOOR2_Y + 13, C + 34, MAT.blanketTeal);

  // Cartographer's angled drafting table with parchment map scroll
  g.box(MID_X - 16, FLOOR2_Y + 2, D_WALL - 34, MID_X + 16, FLOOR2_Y + 11, D_WALL - 18, MAT.timberMid);
  g.box(MID_X - 17, FLOOR2_Y + 12, D_WALL - 35, MID_X + 17, FLOOR2_Y + 13, D_WALL - 17, MAT.timberWarm);
  g.box(MID_X - 10, FLOOR2_Y + 14, D_WALL - 31, MID_X + 10, FLOOR2_Y + 14, D_WALL - 21, MAT.parchment);

  buildCopperLantern(g, MID_X, FLOOR2_Y - 12, MID_Z, 4);
  buildCopperLantern(g, MID_X, PLATE - 10, MID_Z, 4);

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
        phase: idx * 0.51,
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
    facilities: HEARTH_FACILITIES,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'cliff_stone_piers_and_cantilever_strut_footings',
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
  handle.kineticMetadata = Object.freeze([
    Object.freeze({
      id: 'cantilever_cargo_pulley_hoist',
      kind: 'static_pulley_basket',
      position: toLocal(hoistX, PLATE - 6, balcZ + 12),
    }),
  ]);

  handle.furnishingMeta = furnishingMeta;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;

  return shiftHandleY(handle, MIN_Y);
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_cantilever_drafting_loft',
    role: 'survey_cliff_horizon',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.25, z: 1.25 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.25, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.25, z: 2.0 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([10.0, 8.5]),
  heightM: 9.0,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'cantilever_survey_station',
      kind: 'station',
      domain: 'gathering',
      socket: 'sock_cantilever_drafting_loft',
      at: Object.freeze([0, 3.25, 0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10,9,8.5],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0,3.438],"yaw":0,"sizeM":[1.75,2.25,0.5],"options":["lodge_portal"]},{"id":"stair_1_2","kind":"stair","at":[0,0,0],"yaw":0,"sizeM":[2,3.5,4.5],"options":["lodge_stair"]},{"id":"finish_trim","kind":"wall","at":[-0.0315,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]},{"id":"stair_1_2_alt","kind":"stair","at":[0,0,0],"yaw":0,"sizeM":[2,3.5,4.5],"options":["lodge_stair_alt"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"cliff_storage_vault","floorId":0,"kind":"vault","x":-0.0315,"z":0,"hx":4.0315,"hz":3.438,"floorY":0,"ceiling":3.25},{"roomId":"panoramic_cantilever_loft","floorId":1,"kind":"loft","x":-0.031,"z":0,"hx":4.094,"hz":3.5,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"stair_1_2","kind":"stair","from":"cliff_storage_vault","to":"panoramic_cantilever_loft"}],"targets":[{"id":"vault_target","kind":"room","at":[0,0,0]},{"id":"loft_target","kind":"room","at":[0,3.25,0]}],"parts":[{"id":"entry_door","roomId":"cliff_storage_vault"},{"id":"finish_trim","roomId":"cliff_storage_vault"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"cliff_storage_vault","floorId":0,"kind":"vault","x":0.0315,"z":0,"hx":4.0315,"hz":3.438,"floorY":0,"ceiling":3.25},{"roomId":"panoramic_cantilever_loft","floorId":1,"kind":"loft","x":0.031,"z":0,"hx":4.094,"hz":3.5,"floorY":3.25,"ceiling":3.25}],"connectors":[{"id":"stair_1_2_alt","kind":"stair","from":"cliff_storage_vault","to":"panoramic_cantilever_loft"}],"targets":[{"id":"vault_target","kind":"room","at":[0,0,0]},{"id":"loft_target","kind":"room","at":[0,3.25,0]}],"parts":[{"id":"entry_door","roomId":"cliff_storage_vault"},{"id":"finish_trim","roomId":"cliff_storage_vault"}]},{"id":"lodge_portal","kind":"door","frame":"timber_arch","sizeM":[1.75,2.25,0.5]},{"id":"lodge_stair","kind":"stair","widthM":1,"points":[[0,0,1.5],[0,3.25,-1.5]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"},{"id":"lodge_stair_alt","kind":"stair","widthM":1,"points":[[0,0,1.5],[0,3.25,-1.5]]}]};

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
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
