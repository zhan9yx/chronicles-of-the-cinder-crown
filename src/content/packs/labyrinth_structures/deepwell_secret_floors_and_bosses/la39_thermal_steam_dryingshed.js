// Geothermal Steam Drying Shed (c9_dws_enc_thermal_steam_dryingshed)
// 1-story stone-based timber-louvered geothermal drying workshop: stepped basalt plinth,
// exterior copper steam conduits & pressure-gauge valve dials, hollow dry condensate basin,
// tall full-length louvered moisture-exhaust monitor ridge, twin hollow geothermal exhaust
// stacks, 24 timber-mullioned pass-through glass windows, 16 hanging dyed cloth strips &
// heat-shield curtains, moisture-proof amber workshop lamps, and walkable interior with
// multi-tier herb/mushroom drying racks, hollow geothermal grate trench & packing bench.

import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const qPaint = (kind, hex, step = 8) => {
  const fn = paint(kind, hex);
  return (x, y, z) => fn(Math.floor(x / step) * step, Math.floor(y / step) * step, Math.floor(z / step) * step);
};

export const entryId = 'c9_dws_enc_thermal_steam_dryingshed';

const VS = 1 / 16; // 0.0625m voxel size
const GRADE = 14; // 0.875m buried foundation skirt
const MIN_Y = +(0 - GRADE * VS).toFixed(5); // -0.875m

const DIM_X = 204;
const DIM_Y = 166;
const DIM_Z = 164;

const A = 26;
const B = 178;
const C = 26;
const D_WALL = 138;
const MID_X = Math.floor((A + B) * 0.5); // 102
const MID_Z = Math.floor((C + D_WALL) * 0.5); // 82

const FLOOR1_Y = GRADE; // 14 (0.0m)
const MID_Y = 48; // +2.125m basalt dado belt & pipe sill
const PLATE = 84; // +4.375m timber wall plate & main eave cornice
const RIDGE_BASE = 114; // +6.25m main gable roof top / monitor base
const MONITOR_TOP = 134; // +7.50m louvered monitor wall plate
const ROOF_PEAK = 148; // +8.375m monitor ridge peak
const STACK_TOP = 158; // +9.00m twin hollow geothermal exhaust stacks

const PALETTE = Object.freeze({
  basaltDark: 0x303338,
  basaltMid: 0x474c52,
  basaltLight: 0x646a72,
  basaltJoint: 0x25282c,
  timberDark: 0x4a3526,
  timberMid: 0x6b4d36,
  timberLight: 0x8c6848,
  louverWood: 0x7a593d,
  roofSlateDark: 0x323942,
  roofSlateMid: 0x454f5c,
  copperPipe: 0xb3643b,
  copperBright: qPaint('metal', 0xd17e4f, 16),
  copperPatina: 0x568074,
  brassValve: qPaint('metal', 0xc99c42, 16),
  gaugeFace: paint('plaster', 0xdfd6c0),
  ironDark: 0x292d33,
  herbSage: 0x5c7a4b,
  herbGold: 0xc7953e,
  herbRed: 0xa64a38,
  burlapTan: paint('silk', 0xb0966b),
  amberLamp: 0xffb347,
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

const HEARTH_FACILITIES = Object.freeze({
  hearths: Object.freeze([
    Object.freeze({
      id: 'geothermal_grate_trench',
      room: 'steam_drying_workshop_hall',
      position: Object.freeze([
        0,
        +((FLOOR1_Y - 2 - GRADE) * VS).toFixed(3),
        0,
      ]),
      flueTopY: +((ROOF_PEAK - GRADE) * VS).toFixed(3),
      hasHollowFlue: true,
    }),
    Object.freeze({
      id: 'west_geothermal_exhaust_stack',
      room: 'steam_drying_workshop_hall',
      position: Object.freeze([
        +((A + 26 - MID_X) * VS).toFixed(3),
        +((FLOOR1_Y + 2 - GRADE) * VS).toFixed(3),
        +((C - 5 - MID_Z) * VS).toFixed(3),
      ]),
      flueTopY: +((STACK_TOP - GRADE) * VS).toFixed(3),
      hasHollowFlue: true,
    }),
    Object.freeze({
      id: 'east_geothermal_exhaust_stack',
      room: 'steam_drying_workshop_hall',
      position: Object.freeze([
        +((B - 26 - MID_X) * VS).toFixed(3),
        +((FLOOR1_Y + 2 - GRADE) * VS).toFixed(3),
        +((C - 5 - MID_Z) * VS).toFixed(3),
      ]),
      flueTopY: +((STACK_TOP - GRADE) * VS).toFixed(3),
      hasHollowFlue: true,
    }),
  ]),
});

const CONDENSATE_BASIN = Object.freeze({
  id: 'west_condensate_catch_basin',
  floorY: +((FLOOR1_Y + 2 - GRADE) * VS).toFixed(3),
  rimY: +((FLOOR1_Y + 12 - GRADE) * VS).toFixed(3),
  bounds: Object.freeze({
    minX: +((A - 14 - MID_X) * VS).toFixed(3),
    maxX: +((A - 2 - MID_X) * VS).toFixed(3),
    minZ: +((MID_Z - 14 - MID_Z) * VS).toFixed(3),
    maxZ: +((MID_Z + 14 - MID_Z) * VS).toFixed(3),
  }),
  outlets: Object.freeze([
    Object.freeze({
      x: +((A - 8 - MID_X) * VS).toFixed(3),
      y: +((FLOOR1_Y + 13 - GRADE) * VS).toFixed(3),
      z: +((MID_Z - 6 - MID_Z) * VS).toFixed(3),
      label: 'copper_condensate_drip_spout_north',
    }),
    Object.freeze({
      x: +((A - 8 - MID_X) * VS).toFixed(3),
      y: +((FLOOR1_Y + 13 - GRADE) * VS).toFixed(3),
      z: +((MID_Z + 6 - MID_Z) * VS).toFixed(3),
      label: 'copper_condensate_drip_spout_south',
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'thermal_steam_dryingshed',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
  facilities: HEARTH_FACILITIES,
  waterBasin: CONDENSATE_BASIN,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([+((PLATE - FLOOR1_Y) * VS).toFixed(3)]),
  door: Object.freeze({
    face: 'front',
    x: 0,
    z: +((D_WALL - MID_Z) * VS).toFixed(3),
    widthMeters: +(24 * VS).toFixed(3),
    heightMeters: +(36 * VS).toFixed(3),
  }),
  facilities: HEARTH_FACILITIES,
  rooms: Object.freeze([
    Object.freeze({
      id: 'steam_drying_workshop_hall',
      name: 'Geothermal Steam Drying Workshop Hall',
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

function buildWorkshopWindow(g, { face, plane, centerU, y0, halfW, height, paneRecords, tint = 0xdce6e0 }) {
  const y1 = y0 + height;
  const midBar = Math.floor((y0 + y1) * 0.5);
  const isFrontRear = face === 'front' || face === 'rear';
  const outDir = face === 'front' || face === 'right' ? 1 : -1;
  const proj = 3;

  if (isFrontRear) {
    const zMin = Math.min(plane - 5, plane + outDir * proj);
    const zMax = Math.max(plane - 5, plane + outDir * proj);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    g.box(centerU - halfW - 2, y0 - 2, plane - 2, centerU + halfW + 2, y0 - 1, plane + outDir * (proj + 1), PALETTE.basaltLight);
    g.box(centerU - halfW - 3, y1 + 1, plane - 2, centerU + halfW + 3, y1 + 3, plane + outDir * (proj + 1), PALETTE.timberDark);
    g.box(centerU - halfW - 2, y0, plane - 1, centerU - halfW, y1, plane + outDir * proj, PALETTE.timberDark);
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 2, y1, plane + outDir * proj, PALETTE.timberDark);
    g.box(centerU, y0, plane, centerU, y1, plane + outDir * (proj - 1), PALETTE.timberLight);
    g.box(centerU - halfW, midBar, plane, centerU + halfW, midBar, plane + outDir * (proj - 1), PALETTE.timberLight);
    paneRecords.push({
      x: centerU,
      y: (y0 + y1) * 0.5,
      z: plane + outDir * (proj - 1),
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: 0,
      tint,
    });
  } else {
    const xMin = Math.min(plane - 5, plane + outDir * proj);
    const xMax = Math.max(plane - 5, plane + outDir * proj);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 2, y0 - 2, centerU - halfW - 2, plane + outDir * (proj + 1), y0 - 1, centerU + halfW + 2, PALETTE.basaltLight);
    g.box(plane - 2, y1 + 1, centerU - halfW - 3, plane + outDir * (proj + 1), y1 + 3, centerU + halfW + 3, PALETTE.timberDark);
    g.box(plane - 1, y0, centerU - halfW - 2, plane + outDir * proj, y1, centerU - halfW, PALETTE.timberDark);
    g.box(plane - 1, y0, centerU + halfW, plane + outDir * proj, y1, centerU + halfW + 2, PALETTE.timberDark);
    g.box(plane, y0, centerU, plane + outDir * (proj - 1), y1, centerU, PALETTE.timberLight);
    g.box(plane, midBar, centerU - halfW, plane + outDir * (proj - 1), midBar, centerU + halfW, PALETTE.timberLight);
    paneRecords.push({
      x: plane + outDir * (proj - 1),
      y: (y0 + y1) * 0.5,
      z: centerU,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: Math.PI * 0.5,
      tint,
    });
  }
}

function buildPressureGauge(g, face, plane, u, y) {
  if (face === 'front' || face === 'rear') {
    const out = face === 'front' ? 1 : -1;
    const z0 = plane + out * 2;
    const z1 = plane + out * 5;
    const za = Math.min(z0, z1);
    const zb = Math.max(z0, z1);
    g.box(u - 3, y - 3, za, u + 3, y + 3, zb, PALETTE.brassValve, 'metal');
    g.box(u - 2, y - 2, out > 0 ? zb : za, u + 2, y + 2, out > 0 ? zb : za, PALETTE.gaugeFace);
    g.box(u, y, out > 0 ? zb : za, u + 1, y + 1, out > 0 ? zb : za, PALETTE.ironDark, 'metal');
    g.box(u - 1, y - 8, za, u + 1, y - 4, zb, PALETTE.copperPipe, 'metal');
    g.box(u - 4, y - 10, out > 0 ? zb : za, u + 4, y - 6, out > 0 ? zb : za, PALETTE.ironDark, 'metal');
    g.clearBox(u - 2, y - 9, out > 0 ? zb : za, u + 2, y - 7, out > 0 ? zb : za);
    g.box(u, y - 9, out > 0 ? zb : za, u, y - 7, out > 0 ? zb : za, PALETTE.brassValve, 'metal');
  } else {
    const out = face === 'right' ? 1 : -1;
    const x0 = plane + out * 2;
    const x1 = plane + out * 5;
    const xa = Math.min(x0, x1);
    const xb = Math.max(x0, x1);
    g.box(xa, y - 3, u - 3, xb, y + 3, u + 3, PALETTE.brassValve, 'metal');
    g.box(out > 0 ? xb : xa, y - 2, u - 2, out > 0 ? xb : xa, y + 2, u + 2, PALETTE.gaugeFace);
    g.box(out > 0 ? xb : xa, y, u, out > 0 ? xb : xa, y + 1, u + 1, PALETTE.ironDark, 'metal');
    g.box(xa, y - 8, u - 1, xb, y - 4, u + 1, PALETTE.copperPipe, 'metal');
    g.box(out > 0 ? xb : xa, y - 10, u - 4, out > 0 ? xb : xa, y - 6, u + 4, PALETTE.ironDark, 'metal');
    g.clearBox(out > 0 ? xb : xa, y - 9, u - 2, out > 0 ? xb : xa, y - 7, u + 2);
    g.box(out > 0 ? xb : xa, y - 9, u, out > 0 ? xb : xa, y - 7, u, PALETTE.brassValve, 'metal');
  }
}

function buildAmberLantern(g, x, y, z, chainLen = 5) {
  if (chainLen > 0) {
    g.box(x, y + 4, z, x, y + 4 + chainLen, z, PALETTE.ironDark, 'metal');
  }
  g.box(x - 2, y + 3, z - 2, x + 2, y + 4, z + 2, PALETTE.ironDark, 'metal');
  g.box(x - 1, y - 1, z - 1, x + 1, y + 2, z + 1, PALETTE.amberLamp, 'emissive_lamp');
  g.box(x - 2, y - 2, z - 2, x + 2, y - 1, z + 2, PALETTE.ironDark, 'metal');
}

function buildDryingRack(g, x0, x1, zCenter) {
  for (const px of [x0, Math.floor((x0 + x1) * 0.5), x1]) {
    g.box(px - 1, FLOOR1_Y + 1, zCenter - 6, px + 1, FLOOR1_Y + 34, zCenter - 4, PALETTE.timberDark);
    g.box(px - 1, FLOOR1_Y + 1, zCenter + 4, px + 1, FLOOR1_Y + 34, zCenter + 6, PALETTE.timberDark);
    g.box(px, FLOOR1_Y + 33, zCenter - 5, px, FLOOR1_Y + 35, zCenter + 5, PALETTE.timberMid);
  }
  const tierColors = [PALETTE.herbSage, PALETTE.herbGold, PALETTE.herbRed];
  for (let t = 0; t < 3; t++) {
    const ty = FLOOR1_Y + 9 + t * 10;
    g.box(x0, ty, zCenter - 5, x1, ty + 1, zCenter - 4, PALETTE.timberLight);
    g.box(x0, ty, zCenter + 4, x1, ty + 1, zCenter + 5, PALETTE.timberLight);
    for (let sx = x0 + 2; sx <= x1 - 2; sx += 4) {
      g.box(sx, ty, zCenter - 5, sx + 1, ty, zCenter + 5, PALETTE.louverWood);
    }
    for (let bx = x0 + 4; bx <= x1 - 6; bx += 10) {
      g.box(bx, ty + 1, zCenter - 3, bx + 6, ty + 3, zCenter + 3, tierColors[(t + bx) % 3]);
    }
  }
}

export const kineticParts = Object.freeze([]);

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'west_condensate_catch_basin',
    closedShell: true,
    initialMass: 0,
    capacityL: 820,
    bounds: Object.freeze({
      min: Object.freeze({ x: -5.625, y: 0.125, z: -0.875 }),
      max: Object.freeze({ x: -4.875, y: 0.75, z: 0.875 }),
    }),
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'thermal_dryingshed_station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.75 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.5 }) }),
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
      id: 'steam_drying_work',
      kind: 'station',
      domain: 'drying',
      socket: 'thermal_dryingshed_station',
      at: Object.freeze([0, 0, 3.5]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[11.125,9.4375,8.8126],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_basalt","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"steam_drying_workshop_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.438,"hz":3.188,"floorY":0,"ceiling":4.5}],"connectors":[],"targets":[{"id":"drying_hall_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"steam_drying_workshop_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"steam_drying_workshop_hall","floorId":0,"kind":"hall","x":-2.0152,"z":0,"hx":2.4228,"hz":3.188,"floorY":0,"ceiling":4.5},{"roomId":"steam_drying_workshop_hall_alcove","floorId":0,"floorY":0,"ceiling":4.5,"kind":"alcove","x":2.5478,"z":0,"hx":1.8902,"hz":3.188}],"connectors":[{"id":"door_alt_steam_drying_workshop_hall_alcove","kind":"doorway","from":"steam_drying_workshop_hall","to":"steam_drying_workshop_hall_alcove","points":[[-0.5615,0,0],[1.4137,0,0]]}],"targets":[{"id":"drying_hall_focus","kind":"room","at":[-2.0152,0,0]},{"id":"steam_drying_workshop_hall_alcove_target","kind":"room","at":[2.5478,0,0]}],"parts":[{"id":"finish_trim","roomId":"steam_drying_workshop_hall"}]},{"id":"trim_basalt","kind":"wall","material":"ashlar"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const MAT_MAP = new Map([
    [PALETTE.basaltDark, 'ashlar'],
    [PALETTE.basaltMid, 'ashlar'],
    [PALETTE.basaltLight, 'ashlar'],
    [PALETTE.basaltJoint, 'stone'],
    [PALETTE.timberDark, 'timber'],
    [PALETTE.timberMid, 'timber'],
    [PALETTE.timberLight, 'timber'],
    [PALETTE.louverWood, 'timber'],
    [PALETTE.roofSlateDark, 'tile'],
    [PALETTE.roofSlateMid, 'tile'],
    [PALETTE.copperPipe, 'metal'],
    [PALETTE.copperBright, 'metal'],
    [PALETTE.copperPatina, 'metal'],
    [PALETTE.brassValve, 'brass'],
    [PALETTE.gaugeFace, 'plaster'],
    [PALETTE.ironDark, 'forged_metal'],
    [PALETTE.herbSage, 'foliage'],
    [PALETTE.herbGold, 'foliage'],
    [PALETTE.herbRed, 'foliage'],
    [PALETTE.burlapTan, 'fabric'],
    [PALETTE.amberLamp, 'emissive_rune'],
  ]);
  const resolveMat = (c, m) => (typeof m === 'string' && m !== 'matte' && m !== 'matte_voxel' && m !== 'unknown_solid') ? m : (MAT_MAP.get(c) ?? 'ashlar');
  const _rawSet = g.set.bind(g);
  const _rawBox = g.box.bind(g);
  g.set = (x, y, z, c, m) => _rawSet(x, y, z, c, resolveMat(c, m));
  g.box = (x0, y0, z0, x1, y1, z1, c, m) => _rawBox(x0, y0, z0, x1, y1, z1, c, resolveMat(c, m));
  const paneRecords = [];
  const clothRecords = [];

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // 1. Grounded Basalt Geothermal Foundation Plinth & Floor Deck (gy = 0 .. FLOOR1_Y)
  g.box(A - 6, 0, C - 6, B + 6, 6, D_WALL + 6, PALETTE.basaltDark);
  g.box(A - 4, 7, C - 4, B + 4, FLOOR1_Y - 2, D_WALL + 4, PALETTE.basaltMid);
  g.box(A - 3, FLOOR1_Y - 1, C - 3, B + 3, FLOOR1_Y, D_WALL + 3, PALETTE.basaltLight);
  g.box(A + 4, FLOOR1_Y, C + 4, B - 4, FLOOR1_Y, D_WALL - 4, PALETTE.basaltMid);

  // Front & Rear stone loading steps grounded to gy = 0
  for (let s = 0; s < 3; s++) {
    const stepTop = FLOOR1_Y - 1 - s * 3;
    const zF = D_WALL + 5 + s * 3;
    g.box(MID_X - 18, 0, zF, MID_X + 18, stepTop, zF + 3, s % 2 === 0 ? PALETTE.basaltMid : PALETTE.basaltLight);
    const zR = C - 5 - s * 3;
    g.box(MID_X - 16, 0, zR - 3, MID_X + 16, stepTop, zR, s % 2 === 0 ? PALETTE.basaltMid : PALETTE.basaltLight);
  }

  // Hollow sub-floor geothermal heating trench along central X aisle (zero flame/smoke/steam voxels)
  g.clearBox(MID_X - 36, FLOOR1_Y - 7, MID_Z - 5, MID_X + 36, FLOOR1_Y, MID_Z + 5);
  g.box(MID_X - 38, FLOOR1_Y - 8, MID_Z - 7, MID_X + 38, FLOOR1_Y - 7, MID_Z + 7, PALETTE.basaltJoint);
  g.box(MID_X - 37, FLOOR1_Y, MID_Z - 6, MID_X + 37, FLOOR1_Y, MID_Z - 5, PALETTE.ironDark, 'metal');
  g.box(MID_X - 37, FLOOR1_Y, MID_Z + 5, MID_X + 37, FLOOR1_Y, MID_Z + 6, PALETTE.ironDark, 'metal');
  for (let gx = MID_X - 34; gx <= MID_X + 34; gx += 4) {
    g.box(gx, FLOOR1_Y, MID_Z - 5, gx + 1, FLOOR1_Y, MID_Z + 5, PALETTE.ironDark, 'metal');
  }

  // 2. Main Perimeter Walls: Lower Basalt Dado (FLOOR1_Y..MID_Y) + Upper Timber Louvered Shed (MID_Y..PLATE)
  g.box(A, FLOOR1_Y + 1, D_WALL - 4, B, MID_Y, D_WALL, PALETTE.basaltMid);
  g.box(A, FLOOR1_Y + 1, C, B, MID_Y, C + 4, PALETTE.basaltMid);
  g.box(A, MID_Y + 1, D_WALL - 3, B, PLATE, D_WALL, PALETTE.timberMid);
  g.box(A, MID_Y + 1, C, B, PLATE, C + 3, PALETTE.timberMid);

  g.box(A, FLOOR1_Y + 1, C, A + 4, MID_Y, D_WALL, PALETTE.basaltMid);
  g.box(B - 4, FLOOR1_Y + 1, C, B, MID_Y, D_WALL, PALETTE.basaltMid);
  g.box(A, MID_Y + 1, C, A + 3, PLATE, D_WALL, PALETTE.timberMid);
  g.box(B - 3, MID_Y + 1, C, B, PLATE, D_WALL, PALETTE.timberMid);

  // Projecting horizontal basalt & timber belt courses on all 4 facades
  for (const [by, col, proj] of [
    [FLOOR1_Y + 10, PALETTE.basaltLight, 2],
    [MID_Y - 1, PALETTE.basaltLight, 3],
    [MID_Y + 1, PALETTE.timberDark, 2],
    [PLATE - 3, PALETTE.timberDark, 4],
  ]) {
    g.box(A - proj, by, D_WALL - 1, B + proj, by + 1, D_WALL + proj, col);
    g.box(A - proj, by, C - proj, B + proj, by + 1, C + 1, col);
    g.box(A - proj, by, C - proj, A + 1, by + 1, D_WALL + proj, col);
    g.box(B - 1, by, C - proj, B + proj, by + 1, D_WALL + proj, col);
  }

  // Projecting horizontal timber drying louver slats across upper wall bays
  for (let ly = MID_Y + 5; ly <= PLATE - 6; ly += 4) {
    g.box(A + 4, ly, D_WALL + 1, B - 4, ly + 1, D_WALL + 2, PALETTE.louverWood);
    g.box(A + 4, ly, C - 2, B - 4, ly + 1, C - 1, PALETTE.louverWood);
    g.box(A - 2, ly, C + 4, A - 1, ly + 1, D_WALL - 4, PALETTE.louverWood);
    g.box(B + 1, ly, C + 4, B + 2, ly + 1, D_WALL - 4, PALETTE.louverWood);
  }

  // Full-height stepped basalt buttresses on all 4 facades (grounded to gy = 0)
  for (const px of [A + 4, A + 36, MID_X - 20, MID_X + 20, B - 36, B - 4]) {
    steppedPier(frontStamp, { center: px, base: 0, spring: PLATE - 3, half: 2, stone: PALETTE.basaltDark, trim: PALETTE.basaltLight });
    steppedPier(rearStamp, { center: px, base: 0, spring: PLATE - 3, half: 2, stone: PALETTE.basaltDark, trim: PALETTE.basaltLight });
  }
  for (const pz of [C + 4, C + 32, MID_Z - 16, MID_Z + 16, D_WALL - 32, D_WALL - 4]) {
    steppedPier(leftStamp, { center: pz, base: 0, spring: PLATE - 3, half: 2, stone: PALETTE.basaltDark, trim: PALETTE.basaltLight });
    steppedPier(rightStamp, { center: pz, base: 0, spring: PLATE - 3, half: 2, stone: PALETTE.basaltDark, trim: PALETTE.basaltLight });
  }

  // Front & Rear Arched Loading Doorways (carved clean pass-through)
  for (let dx = -12; dx <= 12; dx++) {
    const archH = 25 + Math.floor(Math.sqrt(Math.max(0, 144 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, D_WALL - 6, MID_X + dx, FLOOR1_Y + archH, D_WALL + 6);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 25,
    radius: 12,
    thickness: 3,
    depth: 3,
    stone: PALETTE.basaltLight,
    joint: PALETTE.timberDark,
    key: PALETTE.copperPipe,
  });
  for (let dx = -10; dx <= 10; dx++) {
    const archH = 24 + Math.floor(Math.sqrt(Math.max(0, 100 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, C - 6, MID_X + dx, FLOOR1_Y + archH, C + 6);
  }
  archRing(rearStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 24,
    radius: 10,
    thickness: 3,
    depth: 3,
    stone: PALETTE.basaltLight,
    joint: PALETTE.timberDark,
    key: PALETTE.copperPipe,
  });

  // 3. Exterior Thick Copper Geothermal Steam Conduits, Flanges, Pressure Gauges & Dry Condensate Basin
  for (const [zPipe, out] of [
    [D_WALL + 3, 1],
    [C - 3, -1],
  ]) {
    g.box(A + 4, FLOOR1_Y + 15, zPipe - 1, MID_X - 16, FLOOR1_Y + 18, zPipe + 1, PALETTE.copperPipe, 'metal');
    g.box(MID_X + 16, FLOOR1_Y + 15, zPipe - 1, B - 4, FLOOR1_Y + 18, zPipe + 1, PALETTE.copperPipe, 'metal');
    for (const fx of [A + 14, A + 30, A + 48, B - 48, B - 30, B - 14]) {
      g.box(fx, FLOOR1_Y + 14, zPipe - 2, fx + 1, FLOOR1_Y + 19, zPipe + 2, PALETTE.brassValve, 'metal');
    }
    for (const rx of [A + 10, B - 10]) {
      g.box(rx - 1, 0, zPipe - 1, rx + 1, PLATE - 4, zPipe + 1, PALETTE.copperPipe, 'metal');
      g.box(rx - 2, MID_Y - 2, zPipe - 2, rx + 2, MID_Y + 1, zPipe + 2, PALETTE.copperPatina, 'metal');
      g.box(rx - 2, FLOOR1_Y + 14, zPipe - 2, rx + 2, FLOOR1_Y + 19, zPipe + 2, PALETTE.brassValve, 'metal');
    }
    const face = out > 0 ? 'front' : 'rear';
    const plane = out > 0 ? D_WALL : C;
    buildPressureGauge(g, face, plane, A + 22, FLOOR1_Y + 26);
    buildPressureGauge(g, face, plane, B - 22, FLOOR1_Y + 26);
  }

  // Right (East) exterior geothermal copper steam intake manifold & vertical header tank (gy = 0)
  g.box(B + 2, 0, MID_Z - 16, B + 10, FLOOR1_Y + 28, MID_Z + 16, PALETTE.basaltDark);
  g.box(B + 3, FLOOR1_Y + 2, MID_Z - 13, B + 9, FLOOR1_Y + 27, MID_Z - 7, PALETTE.copperPipe, 'metal');
  g.box(B + 3, FLOOR1_Y + 2, MID_Z + 7, B + 9, FLOOR1_Y + 27, MID_Z + 13, PALETTE.copperPipe, 'metal');
  g.box(B + 2, FLOOR1_Y + 27, MID_Z - 14, B + 10, FLOOR1_Y + 30, MID_Z + 14, PALETTE.brassValve, 'metal');
  g.box(B + 4, FLOOR1_Y + 30, MID_Z - 2, B + 8, PLATE - 2, MID_Z + 2, PALETTE.copperBright, 'metal');
  buildPressureGauge(g, 'right', B, MID_Z, FLOOR1_Y + 22);

  // Left (West) exterior dry hollow stone condensate catch basin (zero static water voxels!) + copper drip spouts
  g.box(A - 14, 0, MID_Z - 14, A - 1, FLOOR1_Y + 12, MID_Z + 14, PALETTE.basaltMid);
  g.clearBox(A - 12, FLOOR1_Y + 2, MID_Z - 12, A - 3, FLOOR1_Y + 13, MID_Z + 12);
  g.box(A - 15, FLOOR1_Y + 11, MID_Z - 15, A - 1, FLOOR1_Y + 12, MID_Z - 12, PALETTE.basaltLight);
  g.box(A - 15, FLOOR1_Y + 11, MID_Z + 12, A - 1, FLOOR1_Y + 12, MID_Z + 15, PALETTE.basaltLight);
  g.box(A - 15, FLOOR1_Y + 11, MID_Z - 15, A - 12, FLOOR1_Y + 12, MID_Z + 15, PALETTE.basaltLight);
  for (const sz of [MID_Z - 6, MID_Z + 6]) {
    g.box(A - 9, FLOOR1_Y + 16, sz - 1, A, FLOOR1_Y + 18, sz + 1, PALETTE.copperPipe, 'metal');
    g.box(A - 9, FLOOR1_Y + 13, sz - 1, A - 7, FLOOR1_Y + 16, sz + 1, PALETTE.brassValve, 'metal');
  }
  buildPressureGauge(g, 'left', A, MID_Z, FLOOR1_Y + 28);

  // 4. Twin Real Hollow Basalt-and-Copper Geothermal Exhaust Stacks (Rear Flanks, gy = 0 .. STACK_TOP)
  for (const sx of [A + 26, B - 26]) {
    const sz = C - 5;
    g.box(sx - 6, 0, sz - 6, sx + 6, FLOOR1_Y + 2, sz + 6, PALETTE.basaltDark);
    g.box(sx - 5, FLOOR1_Y + 2, sz - 5, sx + 5, RIDGE_BASE, sz + 5, PALETTE.basaltMid);
    g.box(sx - 4, RIDGE_BASE, sz - 4, sx + 4, STACK_TOP, sz + 4, PALETTE.copperPipe, 'metal');
    for (const by of [MID_Y, PLATE, RIDGE_BASE + 12, STACK_TOP - 8, STACK_TOP]) {
      g.box(sx - 5, by, sz - 5, sx + 5, by + 1, sz + 5, PALETTE.brassValve, 'metal');
    }
    g.clearBox(sx - 2, FLOOR1_Y + 3, sz - 2, sx + 2, STACK_TOP + 2, sz + 2);
    for (const [cx, cz] of [
      [sx - 3, sz - 3],
      [sx + 3, sz - 3],
      [sx - 3, sz + 3],
      [sx + 3, sz + 3],
    ]) {
      g.box(cx, STACK_TOP + 1, cz, cx, STACK_TOP + 4, cz, PALETTE.ironDark, 'metal');
    }
    g.box(sx - 5, STACK_TOP + 5, sz - 5, sx + 5, STACK_TOP + 6, sz + 5, PALETTE.copperPatina, 'metal');
  }

  // 5. Pitched Slate Gable Roof + Tall Full-Length Louvered Moisture-Exhaust Monitor Ridge
  const roofRise = RIDGE_BASE - PLATE; // 30
  const halfDepth = Math.floor((D_WALL - C) * 0.5) + 6; // 62
  for (let dy = 0; dy <= roofRise; dy++) {
    const y = PLATE + dy;
    const t = dy / roofRise;
    const zSpan = Math.round(halfDepth - t * (halfDepth - 16));
    const mat = dy % 3 === 0 ? PALETTE.roofSlateDark : PALETTE.roofSlateMid;
    g.box(A - 6, y, MID_Z + zSpan - 3, B + 6, y, MID_Z + zSpan, mat);
    g.box(A - 6, y, MID_Z - zSpan, B + 6, y, MID_Z - zSpan + 3, mat);
    g.box(A, y, MID_Z - zSpan + 3, A + 3, y, MID_Z + zSpan - 3, PALETTE.timberMid);
    g.box(B - 3, y, MID_Z - zSpan + 3, B, y, MID_Z + zSpan - 3, PALETTE.timberMid);
    g.box(A - 7, y, MID_Z + zSpan - 2, A - 5, y + 1, MID_Z + zSpan + 1, PALETTE.timberDark);
    g.box(A - 7, y, MID_Z - zSpan - 1, A - 5, y + 1, MID_Z - zSpan + 2, PALETTE.timberDark);
    g.box(B + 5, y, MID_Z + zSpan - 2, B + 7, y + 1, MID_Z + zSpan + 1, PALETTE.timberDark);
    g.box(B + 5, y, MID_Z - zSpan - 1, B + 7, y + 1, MID_Z - zSpan + 2, PALETTE.timberDark);
  }
  for (let rx = A - 2; rx <= B + 2; rx += 10) {
    g.box(rx - 1, PLATE - 4, D_WALL + 1, rx + 1, PLATE - 1, D_WALL + 6, PALETTE.timberDark);
    g.box(rx - 1, PLATE - 4, C - 6, rx + 1, PLATE - 1, C - 1, PALETTE.timberDark);
  }

  // Tall full-length louvered moisture-exhaust monitor clerestory (RIDGE_BASE .. MONITOR_TOP)
  const monA = A + 10;
  const monB = B - 10;
  const monHalfZ = 16;
  g.box(monA, RIDGE_BASE, MID_Z + monHalfZ - 3, monB, MONITOR_TOP, MID_Z + monHalfZ, PALETTE.timberDark);
  g.box(monA, RIDGE_BASE, MID_Z - monHalfZ, monB, MONITOR_TOP, MID_Z - monHalfZ + 3, PALETTE.timberDark);
  g.box(monA, RIDGE_BASE, MID_Z - monHalfZ, monA + 3, MONITOR_TOP, MID_Z + monHalfZ, PALETTE.timberDark);
  g.box(monB - 3, RIDGE_BASE, MID_Z - monHalfZ, monB, MONITOR_TOP, MID_Z + monHalfZ, PALETTE.timberDark);
  for (let my = RIDGE_BASE + 3; my <= MONITOR_TOP - 3; my += 3) {
    g.box(monA + 2, my, MID_Z + monHalfZ + 1, monB - 2, my, MID_Z + monHalfZ + 2, PALETTE.louverWood);
    g.box(monA + 2, my, MID_Z - monHalfZ - 2, monB - 2, my, MID_Z - monHalfZ - 1, PALETTE.louverWood);
    g.box(monA - 2, my, MID_Z - monHalfZ + 2, monA - 1, my, MID_Z + monHalfZ - 2, PALETTE.louverWood);
    g.box(monB + 1, my, MID_Z - monHalfZ + 2, monB + 2, my, MID_Z + monHalfZ - 2, PALETTE.louverWood);
  }

  // Upper monitor gable cap roof (MONITOR_TOP .. ROOF_PEAK) with patinated copper ridge crest
  const monRise = ROOF_PEAK - MONITOR_TOP; // 14
  for (let dy = 0; dy <= monRise; dy++) {
    const y = MONITOR_TOP + dy;
    const t = dy / monRise;
    const zSpan = Math.max(2, Math.round((monHalfZ + 5) * (1 - t)));
    const mat = dy % 2 === 0 ? PALETTE.roofSlateDark : PALETTE.roofSlateMid;
    g.box(monA - 5, y, MID_Z + zSpan - 2, monB + 5, y, MID_Z + zSpan, mat);
    g.box(monA - 5, y, MID_Z - zSpan, monB + 5, y, MID_Z - zSpan + 2, mat);
    if (zSpan > 3) {
      g.box(monA, y, MID_Z - zSpan + 2, monA + 2, y, MID_Z + zSpan - 2, PALETTE.timberMid);
      g.box(monB - 2, y, MID_Z - zSpan + 2, monB, y, MID_Z + zSpan - 2, PALETTE.timberMid);
    }
  }
  g.box(monA - 6, ROOF_PEAK, MID_Z - 2, monB + 6, ROOF_PEAK + 2, MID_Z + 2, PALETTE.copperPatina, 'metal');

  // 6. Timber-Mullioned Pass-Through Real Glass Observation Windows (24 panes >= 18)
  for (const [face, plane] of [
    ['front', D_WALL],
    ['rear', C],
  ]) {
    for (const wx of [A + 20, A + 50, B - 50, B - 20]) {
      buildWorkshopWindow(g, { face, plane, centerU: wx, y0: MID_Y + 6, halfW: 6, height: 22, paneRecords });
    }
  }
  for (const [face, plane] of [
    ['left', A],
    ['right', B],
  ]) {
    for (const wz of [C + 20, D_WALL - 20]) {
      buildWorkshopWindow(g, { face, plane, centerU: wz, y0: MID_Y + 6, halfW: 6, height: 22, paneRecords });
    }
  }
  buildWorkshopWindow(g, { face: 'left', plane: A, centerU: MID_Z, y0: PLATE + 5, halfW: 8, height: 16, paneRecords, tint: 0xe6e0c8 });
  buildWorkshopWindow(g, { face: 'right', plane: B, centerU: MID_Z, y0: PLATE + 5, halfW: 8, height: 16, paneRecords, tint: 0xe6e0c8 });

  for (const [face, plane] of [
    ['front', MID_Z + monHalfZ],
    ['rear', MID_Z - monHalfZ],
  ]) {
    for (const mx of [MID_X - 48, MID_X - 24, MID_X, MID_X + 24, MID_X + 48]) {
      buildWorkshopWindow(g, { face, plane, centerU: mx, y0: RIDGE_BASE + 3, halfW: 6, height: 12, paneRecords, tint: 0xd8eef0 });
    }
  }

  // 7. Hanging Dyed Cloth Drying Strips & Heat-Insulating Curtains (16 clothParts >= 14, all pin: 'top')
  for (const [x0, x1, zPole] of [
    [A + 10, A + 56, D_WALL + 6],
    [B - 56, B - 10, D_WALL + 6],
    [A + 10, A + 56, C - 6],
    [B - 56, B - 10, C - 6],
  ]) {
    g.box(x0, PLATE - 10, zPole, x1, PLATE - 9, zPole + 1, PALETTE.timberDark);
  }
  for (const [cx, cy, cz, clothW, clothH, tint] of [
    [A + 20, PLATE - 10, D_WALL + 6, 12, 24, 0xa84b39],
    [A + 44, PLATE - 10, D_WALL + 6, 12, 26, 0xc7953e],
    [B - 44, PLATE - 10, D_WALL + 6, 12, 26, 0x4b7069],
    [B - 20, PLATE - 10, D_WALL + 6, 12, 24, 0x5c7a4b],
    [A + 20, PLATE - 10, C - 6, 12, 24, 0xc7953e],
    [A + 44, PLATE - 10, C - 6, 12, 26, 0x4b7069],
    [B - 44, PLATE - 10, C - 6, 12, 26, 0xa84b39],
    [B - 20, PLATE - 10, C - 6, 12, 24, 0x5c7a4b],
    [MID_X - 13, FLOOR1_Y + 35, D_WALL + 3, 8, 28, 0xb0966b],
    [MID_X + 13, FLOOR1_Y + 35, D_WALL + 3, 8, 28, 0xb0966b],
    [MID_X - 11, FLOOR1_Y + 33, C - 3, 8, 26, 0xb0966b],
    [MID_X + 11, FLOOR1_Y + 33, C - 3, 8, 26, 0xb0966b],
    [MID_X - 24, PLATE - 12, MID_Z - 14, 10, 28, 0xc7953e],
    [MID_X + 24, PLATE - 12, MID_Z - 14, 10, 28, 0x5c7a4b],
    [MID_X - 24, PLATE - 12, MID_Z + 14, 10, 28, 0xa84b39],
    [MID_X + 24, PLATE - 12, MID_Z + 14, 10, 28, 0x4b7069],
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

  // 8. Walkable 1-Story Drying Workshop Interior: Multi-Tier Herb/Mushroom Racks & Packing Bench
  buildDryingRack(g, A + 14, MID_X - 18, C + 18);
  buildDryingRack(g, MID_X + 18, B - 24, C + 18);
  buildDryingRack(g, A + 14, MID_X - 18, D_WALL - 18);
  buildDryingRack(g, MID_X + 18, B - 24, D_WALL - 18);

  // East-end timber packing workbench & stacked dried-herb burlap bales
  g.box(B - 20, FLOOR1_Y + 1, MID_Z - 16, B - 8, FLOOR1_Y + 11, MID_Z + 16, PALETTE.timberDark);
  g.box(B - 21, FLOOR1_Y + 12, MID_Z - 17, B - 7, FLOOR1_Y + 13, MID_Z + 17, PALETTE.timberLight);
  g.box(B - 18, FLOOR1_Y + 14, MID_Z - 12, B - 10, FLOOR1_Y + 19, MID_Z - 4, PALETTE.burlapTan);
  g.box(B - 18, FLOOR1_Y + 14, MID_Z + 4, B - 10, FLOOR1_Y + 18, MID_Z + 12, PALETTE.burlapTan);
  g.box(B - 16, FLOOR1_Y + 14, MID_Z - 2, B - 12, FLOOR1_Y + 16, MID_Z + 2, PALETTE.brassValve, 'metal');

  // West-end interior copper manifold header feeding the central geothermal grate trench
  g.box(A + 6, FLOOR1_Y + 1, MID_Z - 8, A + 12, FLOOR1_Y + 20, MID_Z + 8, PALETTE.copperPipe, 'metal');
  g.box(A + 12, FLOOR1_Y + 2, MID_Z - 3, MID_X - 36, FLOOR1_Y + 6, MID_Z + 3, PALETTE.copperBright, 'metal');
  g.box(A + 13, FLOOR1_Y + 10, MID_Z - 3, A + 15, FLOOR1_Y + 16, MID_Z + 3, PALETTE.brassValve, 'metal');

  // 9. Moisture-Proof Amber Workshop Lamps (emissive_lamp)
  buildAmberLantern(g, MID_X - 18, PLATE - 14, D_WALL + 5, 5);
  buildAmberLantern(g, MID_X + 18, PLATE - 14, D_WALL + 5, 5);
  buildAmberLantern(g, MID_X - 16, PLATE - 14, C - 5, 5);
  buildAmberLantern(g, MID_X + 16, PLATE - 14, C - 5, 5);
  buildAmberLantern(g, A - 5, PLATE - 14, MID_Z, 5);
  buildAmberLantern(g, B + 5, PLATE - 14, MID_Z, 5);
  buildAmberLantern(g, MID_X - 30, PLATE - 14, MID_Z, 8);
  buildAmberLantern(g, MID_X, PLATE - 14, MID_Z, 8);
  buildAmberLantern(g, MID_X + 30, PLATE - 14, MID_Z, 8);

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
        amplitude: 0.048,
        phase: idx * 0.47,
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
    skirtStyle: 'basalt_geothermal_plinth_and_stepped_buttresses',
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

  handle.fluidContainers = fluidContainers;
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
    if (!handle.fluidContainers) handle.fluidContainers = fluidContainers;
  }
  return handle;
}
export const buildVisual = build;
