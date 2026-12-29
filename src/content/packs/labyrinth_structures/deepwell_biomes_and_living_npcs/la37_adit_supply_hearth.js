import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_dw_camp_adit_supply_hearth';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 196;
const H = 160;
const D = 184;

const A = 32;
const B = 164;
const C = 32;
const D_WALL = 148;
const MID_X = 98;
const MID_Z = 90;

const FLOOR_Y = 20;
const MID_Y = 54;
const PLATE = 88;

const HEARTH_CX = A + 22;
const HEARTH_CZ = C + 4;

const PALETTE = Object.freeze({
  oreStoneDark: 0x3b3d42,
  oreStoneMid: 0x575a61,
  oreStoneLight: 0x767a82,
  oreCopperFleck: 0x996b45,
  aditTimberDark: 0x3f2a1c,
  aditTimberMid: 0x61412b,
  aditTimberWarm: 0x82593a,
  plankDeck: 0x755236,
  ironSheetDark: 0x39404a,
  ironSheetMid: 0x525b66,
  shingleBrown: 0x4d3627,
  ironDark: 0x26292e,
  ironRivet: 0x6b727d,
  canvasDust: 0x9c8e73,
  canvasDark: 0x6e634f,
  signalAmber: 0xd9922b,
  signalRust: 0xa63c29,
  crateWood: 0x966e44,
  lampMiner: 0xffcf6e,
});

// Semantic surface shaders (default 1-voxel paint() sampling)
const SURF = Object.freeze({
  oreStoneDark: paint('ashlar', PALETTE.oreStoneDark),       // stone_masonry
  oreStoneMid: paint('ashlar', PALETTE.oreStoneMid),         // stone_masonry
  oreStoneLight: paint('ashlar', PALETTE.oreStoneLight),     // stone_masonry
  oreCopperFleck: paint('glaze', PALETTE.oreCopperFleck),    // mineral_vein
  aditTimberDark: paint('timber', PALETTE.aditTimberDark),   // timber_frame
  aditTimberMid: paint('timber', PALETTE.aditTimberMid),     // timber_plank
  aditTimberWarm: paint('timber', PALETTE.aditTimberWarm),   // timber_plank
  plankDeck: paint('timber', PALETTE.plankDeck),             // timber_deck
  ironSheetDark: paint('tile', PALETTE.ironSheetDark),       // corrugated_iron_roof
  ironSheetMid: paint('tile', PALETTE.ironSheetMid),         // corrugated_iron_roof
  shingleBrown: paint('tile', PALETTE.shingleBrown),         // wood_shingle_roof
  ironDark: paint('metal', PALETTE.ironDark),                // forged_metal
  ironRivet: paint('metal', PALETTE.ironRivet),              // forged_metal
  crateWood: paint('timber', PALETTE.crateWood),             // supply_crate_wood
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
  shortName: 'adit_supply_hearth',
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
        id: 'adit_supply_stone_hearth',
        roomId: 'adit_supply_hearth_hall',
        gridCenter: Object.freeze([HEARTH_CX, FLOOR_Y + 6, HEARTH_CZ]),
        hasThroughFlue: true,
        flueTopGridY: 148,
      }),
    ]),
  }),
  style: 'deepwell_adit_miner_supply_hearth_camp',
  features: Object.freeze([
    'ore_cut_stone_plinth_and_adit_timber_footings_grounded_to_gy0',
    'coarse_stone_wainscot_guard_wall_and_bolted_mine_timber_frame',
    'front_supply_crate_deck_and_miners_pickaxe_rack',
    'pitched_corrugated_iron_and_wood_shingle_roof',
    'projecting_stone_hearth_and_tall_through_flue_chimney',
    'dust_proof_canvas_curtains_and_mining_signal_flags',
    'mullioned_pass_through_real_glass_windows',
    'miners_warm_lamps_soup_cauldron_counter_supply_racks_and_benches',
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
      id: 'adit_supply_hearth_hall',
      name: 'Adit Supply Hearth Hall',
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

function buildStoneFooting(g, cx, cz, y0, y1, halfW) {
  g.box(cx - halfW - 1, y0, cz - halfW - 1, cx + halfW + 1, y0 + 5, cz + halfW + 1, SURF.oreStoneDark, 'ashlar');
  g.box(cx - halfW, y0 + 5, cz - halfW, cx + halfW, y1 - 2, cz + halfW, SURF.oreStoneMid, 'ashlar');
  g.box(cx - halfW - 1, y1 - 2, cz - halfW - 1, cx + halfW + 1, y1, cz + halfW + 1, SURF.oreStoneLight, 'ashlar');
}

function buildMinerLamp(g, cx, cy, cz) {
  g.box(cx, cy + 5, cz, cx, cy + 8, cz, SURF.ironDark, 'metal');
  g.box(cx - 2, cy + 4, cz - 2, cx + 2, cy + 4, cz + 2, SURF.ironRivet, 'metal');
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 2, cz + 2, SURF.ironDark, 'metal');
  for (const dx of [-2, 2]) {
    for (const dz of [-2, 2]) {
      g.box(cx + dx, cy - 1, cz + dz, cx + dx, cy + 3, cz + dz, SURF.ironDark, 'metal');
    }
  }
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 3, cz + 1, PALETTE.lampMiner, 'emissive_lamp');
}

function carveMullionedWindowZ(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clear(wx - halfW, wy - halfH, wz - 4, wx + halfW, wy + halfH, wz + 4);
  g.box(wx - halfW - 2, wy - halfH - 2, wz - 3, wx + halfW + 2, wy - halfH - 1, wz + 3, SURF.aditTimberDark, 'timber');
  g.box(wx - halfW - 3, wy - halfH - 3, wz + outDir * 2, wx + halfW + 3, wy - halfH - 2, wz + outDir * 5, SURF.oreStoneLight, 'ashlar');
  g.box(wx - halfW - 2, wy + halfH + 1, wz - 3, wx + halfW + 2, wy + halfH + 3, wz + 3, SURF.aditTimberDark, 'timber');
  g.box(wx - halfW - 3, wy + halfH + 2, wz + outDir * 2, wx + halfW + 3, wy + halfH + 4, wz + outDir * 4, SURF.aditTimberMid, 'timber');
  g.box(wx - halfW - 2, wy - halfH, wz - 3, wx - halfW - 1, wy + halfH, wz + 3, SURF.aditTimberDark, 'timber');
  g.box(wx + halfW + 1, wy - halfH, wz - 3, wx + halfW + 2, wy + halfH, wz + 3, SURF.aditTimberDark, 'timber');
  g.box(wx - halfW - 2, wy + halfH + 1, wz + outDir * 3, wx - halfW, wy + halfH + 3, wz + outDir * 4, SURF.ironRivet, 'metal');
  g.box(wx + halfW, wy + halfH + 1, wz + outDir * 3, wx + halfW + 2, wy + halfH + 3, wz + outDir * 4, SURF.ironRivet, 'metal');
  g.box(wx, wy - halfH, wz - 1, wx, wy + halfH, wz + 1, SURF.aditTimberMid, 'timber');
  g.box(wx - halfW, wy, wz - 1, wx + halfW, wy, wz + 1, SURF.aditTimberMid, 'timber');

  paneRecords.push({
    x: wx,
    y: wy,
    z: wz,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: 0,
    tint: 0xdce4e8,
  });
}

function carveMullionedWindowX(g, wx, wy, wz, halfW, halfH, outDir, paneRecords) {
  g.clear(wx - 4, wy - halfH, wz - halfW, wx + 4, wy + halfH, wz + halfW);
  g.box(wx - 3, wy - halfH - 2, wz - halfW - 2, wx + 3, wy - halfH - 1, wz + halfW + 2, SURF.aditTimberDark, 'timber');
  g.box(wx + outDir * 2, wy - halfH - 3, wz - halfW - 3, wx + outDir * 5, wy - halfH - 2, wz + halfW + 3, SURF.oreStoneLight, 'ashlar');
  g.box(wx - 3, wy + halfH + 1, wz - halfW - 2, wx + 3, wy + halfH + 3, wz + halfW + 2, SURF.aditTimberDark, 'timber');
  g.box(wx + outDir * 2, wy + halfH + 2, wz - halfW - 3, wx + outDir * 4, wy + halfH + 4, wz + halfW + 3, SURF.aditTimberMid, 'timber');
  g.box(wx - 3, wy - halfH, wz - halfW - 2, wx + 3, wy + halfH, wz - halfW - 1, SURF.aditTimberDark, 'timber');
  g.box(wx - 3, wy - halfH, wz + halfW + 1, wx + 3, wy + halfH, wz + halfW + 2, SURF.aditTimberDark, 'timber');
  g.box(wx + outDir * 3, wy + halfH + 1, wz - halfW - 2, wx + outDir * 4, wy + halfH + 3, wz - halfW, SURF.ironRivet, 'metal');
  g.box(wx + outDir * 3, wy + halfH + 1, wz + halfW, wx + outDir * 4, wy + halfH + 3, wz + halfW + 2, SURF.ironRivet, 'metal');
  g.box(wx - 1, wy - halfH, wz, wx + 1, wy + halfH, wz, SURF.aditTimberMid, 'timber');
  g.box(wx - 1, wy, wz - halfW, wx + 1, wy, wz + halfW, SURF.aditTimberMid, 'timber');

  paneRecords.push({
    x: wx,
    y: wy,
    z: wz,
    w: +((halfW * 2) * VS).toFixed(4),
    h: +((halfH * 2) * VS).toFixed(4),
    rotY: Math.PI * 0.5,
    tint: 0xdce4e8,
  });
}

function buildCrate(g, x0, y0, z0, sx, sy, sz) {
  g.box(x0, y0, z0, x0 + sx, y0 + sy, z0 + sz, SURF.crateWood, 'timber');
  g.box(x0, y0, z0, x0 + sx, y0 + 1, z0 + sz, SURF.aditTimberDark, 'timber');
  g.box(x0, y0 + sy - 1, z0, x0 + sx, y0 + sy, z0 + sz, SURF.aditTimberDark, 'timber');
  g.box(x0, y0, z0, x0 + 1, y0 + sy, z0 + 1, SURF.aditTimberDark, 'timber');
  g.box(x0 + sx - 1, y0, z0, x0 + sx, y0 + sy, z0 + 1, SURF.aditTimberDark, 'timber');
  g.box(x0, y0, z0 + sz - 1, x0 + 1, y0 + sy, z0 + sz, SURF.aditTimberDark, 'timber');
  g.box(x0 + sx - 1, y0, z0 + sz - 1, x0 + sx, y0 + sy, z0 + sz, SURF.aditTimberDark, 'timber');
  g.box(x0, y0 + Math.floor(sy * 0.5), z0, x0 + sx, y0 + Math.floor(sy * 0.5), z0 + sz, SURF.ironDark, 'metal');
}

function _buildRoomKitBase(id = entryId, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel) === 1;
  const g = grid(W, H, D, VS);
  const paneRecords = [];
  const clothRecords = [];

  // 1. Ore-Bearing Cut-Stone Plinth (100% solid down to gy = 0)
  g.box(A - 4, 0, C - 4, B + 4, GRADE, D_WALL + 4, SURF.oreStoneDark, 'ashlar');
  g.box(A - 3, GRADE + 1, C - 3, B + 3, FLOOR_Y - 1, D_WALL + 3, SURF.oreStoneMid, 'ashlar');
  g.box(A - 5, FLOOR_Y - 2, C - 5, B + 5, FLOOR_Y, D_WALL + 5, SURF.oreStoneLight, 'ashlar');
  for (let gx = A + 6; gx <= B - 6; gx += 14) {
    g.box(gx - 2, 0, C - 6, gx + 2, FLOOR_Y - 2, C - 4, SURF.oreStoneMid, 'ashlar');
    g.box(gx - 2, 0, D_WALL + 4, gx + 2, FLOOR_Y - 2, D_WALL + 6, SURF.oreStoneMid, 'ashlar');
    g.box(gx - 1, 8, C - 6, gx + 1, 12, C - 5, SURF.oreCopperFleck, 'glaze');
    g.box(gx - 1, 8, D_WALL + 5, gx + 1, 12, D_WALL + 6, SURF.oreCopperFleck, 'glaze');
  }
  for (let gz = C + 6; gz <= D_WALL - 6; gz += 14) {
    g.box(A - 6, 0, gz - 2, A - 4, FLOOR_Y - 2, gz + 2, SURF.oreStoneMid, 'ashlar');
    g.box(B + 4, 0, gz - 2, B + 6, FLOOR_Y - 2, gz + 2, SURF.oreStoneMid, 'ashlar');
    g.box(A - 6, 8, gz - 1, A - 5, 12, gz + 1, SURF.oreCopperFleck, 'glaze');
    g.box(B + 5, 8, gz - 1, B + 6, 12, gz + 1, SURF.oreCopperFleck, 'glaze');
  }

  // Interior timber plank floor deck
  g.box(A + 2, FLOOR_Y - 1, C + 2, B - 2, FLOOR_Y, D_WALL - 2, SURF.plankDeck, 'timber');

  // 2. Front Supply Crate Loading Deck, Miners' Pickaxe Rack & Grounded Steps
  const PORCH_Z0 = D_WALL + 2;
  const PORCH_Z1 = D_WALL + 24;
  for (const px of [A + 4, A + 36, MID_X - 18, MID_X + 18, B - 36, B - 4]) {
    buildStoneFooting(g, px, PORCH_Z1 - 2, 0, FLOOR_Y - 1, 3);
  }
  g.box(A + 2, 0, PORCH_Z0, B - 2, GRADE + 1, PORCH_Z1 - 3, SURF.oreStoneDark, 'ashlar');
  g.box(A + 1, FLOOR_Y - 2, PORCH_Z0, B - 1, FLOOR_Y, PORCH_Z1, SURF.aditTimberMid, 'timber');
  // Front entry steps grounded down to gy = 0
  for (let s = 0; s < 5; s++) {
    const syTop = FLOOR_Y - s * 4;
    const szStart = PORCH_Z1 + 1 + s * 2;
    const szEnd = PORCH_Z1 + 3 + s * 2;
    g.box(MID_X - 15, 0, szStart, MID_X + 15, Math.max(2, syTop), szEnd, s % 2 === 0 ? SURF.oreStoneMid : SURF.oreStoneLight, 'ashlar');
  }
  g.box(MID_X - 17, 0, PORCH_Z1 + 1, MID_X - 15, FLOOR_Y + 2, PORCH_Z1 + 11, SURF.oreStoneDark, 'ashlar');
  g.box(MID_X + 15, 0, PORCH_Z1 + 1, MID_X + 17, FLOOR_Y + 2, PORCH_Z1 + 11, SURF.oreStoneDark, 'ashlar');

  // Heavy mine-timber porch posts, knee braces & railings
  for (const px of [A + 4, A + 36, MID_X - 18, MID_X + 18, B - 36, B - 4]) {
    g.box(px - 2, FLOOR_Y, PORCH_Z1 - 3, px + 2, PLATE - 4, PORCH_Z1, SURF.aditTimberDark, 'timber');
    g.box(px - 3, FLOOR_Y + 1, PORCH_Z1 - 4, px + 3, FLOOR_Y + 4, PORCH_Z1 + 1, SURF.ironDark, 'metal');
    for (let k = 0; k < 10; k++) {
      g.box(px - 1, PLATE - 16 + k, PORCH_Z1 - 3 - k, px + 1, PLATE - 14 + k, PORCH_Z1 - 1 - k, SURF.aditTimberMid, 'timber');
    }
  }
  g.box(A + 1, PLATE - 6, PORCH_Z1 - 4, B - 1, PLATE - 2, PORCH_Z1 + 1, SURF.aditTimberDark, 'timber');
  g.box(A + 4, FLOOR_Y + 12, PORCH_Z1 - 2, MID_X - 18, FLOOR_Y + 14, PORCH_Z1 - 1, SURF.aditTimberWarm, 'timber');
  g.box(MID_X + 18, FLOOR_Y + 12, PORCH_Z1 - 2, B - 4, FLOOR_Y + 14, PORCH_Z1 - 1, SURF.aditTimberWarm, 'timber');
  for (let bx = A + 10; bx <= B - 10; bx += 6) {
    if (bx > MID_X - 17 && bx < MID_X + 17) continue;
    g.box(bx, FLOOR_Y + 1, PORCH_Z1 - 2, bx + 1, FLOOR_Y + 12, PORCH_Z1 - 1, SURF.aditTimberMid, 'timber');
  }

  // Supply crates stacked on left side of front deck
  buildCrate(g, A + 8, FLOOR_Y + 1, PORCH_Z0 + 3, 12, 10, 10);
  buildCrate(g, A + 22, FLOOR_Y + 1, PORCH_Z0 + 4, 10, 8, 9);
  buildCrate(g, A + 10, FLOOR_Y + 12, PORCH_Z0 + 4, 8, 7, 8);
  // Miners' Pickaxe Rack on right side of front deck
  const PRX = B - 26;
  const PRZ = PORCH_Z0 + 5;
  g.box(PRX, FLOOR_Y + 1, PRZ, PRX + 2, FLOOR_Y + 18, PRZ + 2, SURF.aditTimberDark, 'timber');
  g.box(PRX + 16, FLOOR_Y + 1, PRZ, PRX + 18, FLOOR_Y + 18, PRZ + 2, SURF.aditTimberDark, 'timber');
  g.box(PRX, FLOOR_Y + 14, PRZ, PRX + 18, FLOOR_Y + 16, PRZ + 2, SURF.aditTimberMid, 'timber');
  for (let px = PRX + 4; px <= PRX + 14; px += 5) {
    // Pickaxe handle & iron head
    g.box(px, FLOOR_Y + 1, PRZ + 2, px + 1, FLOOR_Y + 17, PRZ + 3, SURF.aditTimberWarm, 'timber');
    g.box(px - 2, FLOOR_Y + 16, PRZ + 2, px + 3, FLOOR_Y + 17, PRZ + 3, SURF.ironRivet, 'metal');
  }

  // 3. Coarse Stone Wainscot Guard Wall + Bolted Adit-Timber Walls (FLOOR_Y..PLATE)
  const WAINSCOT_TOP = FLOOR_Y + 16;
  // Lower coarse stone guard wall
  g.box(A, FLOOR_Y, C, B, WAINSCOT_TOP, C + 3, SURF.oreStoneMid, 'ashlar');
  g.box(A, FLOOR_Y, D_WALL - 3, B, WAINSCOT_TOP, D_WALL, SURF.oreStoneMid, 'ashlar');
  g.box(A, FLOOR_Y, C, A + 3, WAINSCOT_TOP, D_WALL, SURF.oreStoneMid, 'ashlar');
  g.box(B - 3, FLOOR_Y, C, B, WAINSCOT_TOP, D_WALL, SURF.oreStoneMid, 'ashlar');
  // Upper mine-timber plank wall
  g.box(A, WAINSCOT_TOP + 1, C, B, PLATE, C + 3, SURF.aditTimberMid, 'timber');
  g.box(A, WAINSCOT_TOP + 1, D_WALL - 3, B, PLATE, D_WALL, SURF.aditTimberMid, 'timber');
  g.box(A, WAINSCOT_TOP + 1, C, A + 3, PLATE, D_WALL, SURF.aditTimberMid, 'timber');
  g.box(B - 3, WAINSCOT_TOP + 1, C, B, PLATE, D_WALL, SURF.aditTimberMid, 'timber');

  // Horizontal stone wainscot cap, mid timber girt, and wall plate
  for (const [bandY, bandCol] of [
    [WAINSCOT_TOP - 1, SURF.oreStoneLight],
    [MID_Y - 1, SURF.aditTimberDark],
    [PLATE - 2, SURF.aditTimberDark],
  ]) {
    g.box(A - 2, bandY, C - 2, B + 2, bandY + 2, C + 2, bandCol, (bandY === WAINSCOT_TOP - 1 ? 'ashlar' : 'timber'));
    g.box(A - 2, bandY, D_WALL - 2, B + 2, bandY + 2, D_WALL + 2, bandCol, (bandY === WAINSCOT_TOP - 1 ? 'ashlar' : 'timber'));
    g.box(A - 2, bandY, C - 2, A + 2, bandY + 2, D_WALL + 2, bandCol, (bandY === WAINSCOT_TOP - 1 ? 'ashlar' : 'timber'));
    g.box(B - 2, bandY, C - 2, B + 2, bandY + 2, D_WALL + 2, bandCol, (bandY === WAINSCOT_TOP - 1 ? 'ashlar' : 'timber'));
  }

  // Heavy bolted adit-timber pilasters & iron tie-plates on all 4 facades
  for (const px of [A + 20, A + 42, MID_X - 16, MID_X + 16, B - 42, B - 20]) {
    g.box(px - 2, FLOOR_Y, C - 3, px + 2, PLATE, C + 1, SURF.aditTimberDark, 'timber');
    g.box(px - 2, FLOOR_Y, D_WALL - 1, px + 2, PLATE, D_WALL + 3, SURF.aditTimberDark, 'timber');
    g.box(px - 2, MID_Y - 2, C - 4, px + 2, MID_Y + 2, C - 3, SURF.ironRivet, 'metal');
    g.box(px - 2, MID_Y - 2, D_WALL + 3, px + 2, MID_Y + 2, D_WALL + 4, SURF.ironRivet, 'metal');
  }
  for (const pz of [C + 20, C + 44, MID_Z, D_WALL - 44, D_WALL - 20]) {
    g.box(A - 3, FLOOR_Y, pz - 2, A + 1, PLATE, pz + 2, SURF.aditTimberDark, 'timber');
    g.box(B - 1, FLOOR_Y, pz - 2, B + 3, PLATE, pz + 2, SURF.aditTimberDark, 'timber');
    g.box(A - 4, MID_Y - 2, pz - 2, A - 3, MID_Y + 2, pz + 2, SURF.ironRivet, 'metal');
    g.box(B + 3, MID_Y - 2, pz - 2, B + 4, MID_Y + 2, pz + 2, SURF.ironRivet, 'metal');
  }

  // Grounded corner stone piers & iron-strapped mine-timber corner posts
  for (const [cx, cz] of [
    [A, C],
    [B, C],
    [A, D_WALL],
    [B, D_WALL],
  ]) {
    buildStoneFooting(g, cx, cz, 0, FLOOR_Y + 4, 6);
    g.box(cx - 4, FLOOR_Y + 4, cz - 4, cx + 4, PLATE + 2, cz + 4, SURF.aditTimberDark, 'timber');
    for (const ry of [WAINSCOT_TOP, MID_Y, PLATE - 8]) {
      g.box(cx - 5, ry, cz - 5, cx + 5, ry + 2, cz + 5, SURF.ironDark, 'metal');
    }
  }

  // Diagonal timber knee-bracing on exterior wall bays
  for (let d = 0; d < 10; d++) {
    g.box(A + 6 + d, WAINSCOT_TOP + 2 + d * 2, D_WALL + 1, A + 8 + d, WAINSCOT_TOP + 4 + d * 2, D_WALL + 2, SURF.aditTimberWarm, 'timber');
    g.box(B - 8 - d, WAINSCOT_TOP + 2 + d * 2, D_WALL + 1, B - 6 - d, WAINSCOT_TOP + 4 + d * 2, D_WALL + 2, SURF.aditTimberWarm, 'timber');
    g.box(A + 6 + d, WAINSCOT_TOP + 2 + d * 2, C - 2, A + 8 + d, WAINSCOT_TOP + 4 + d * 2, C - 1, SURF.aditTimberWarm, 'timber');
    g.box(B - 8 - d, WAINSCOT_TOP + 2 + d * 2, C - 2, B - 6 - d, WAINSCOT_TOP + 4 + d * 2, C - 1, SURF.aditTimberWarm, 'timber');
    g.box(A - 2, WAINSCOT_TOP + 2 + d * 2, C + 6 + d, A - 1, WAINSCOT_TOP + 4 + d * 2, C + 8 + d, SURF.aditTimberWarm, 'timber');
    g.box(A - 2, WAINSCOT_TOP + 2 + d * 2, D_WALL - 8 - d, A - 1, WAINSCOT_TOP + 4 + d * 2, D_WALL - 6 - d, SURF.aditTimberWarm, 'timber');
    g.box(B + 1, WAINSCOT_TOP + 2 + d * 2, C + 6 + d, B + 2, WAINSCOT_TOP + 4 + d * 2, C + 8 + d, SURF.aditTimberWarm, 'timber');
    g.box(B + 1, WAINSCOT_TOP + 2 + d * 2, D_WALL - 8 - d, B + 2, WAINSCOT_TOP + 4 + d * 2, D_WALL - 6 - d, SURF.aditTimberWarm, 'timber');
  }

  // 4. Front Arched Stone-and-Timber Entrance using wallFrame + steppedPier + archRing
  const typedStamp = (s, def) => (u0, v0, d0, u1, v1, d1, col, key) => s(u0, v0, d0, u1, v1, d1, col, key ?? def);
  const frontStamp = typedStamp(wallFrame(g, 'front', D_WALL), 'ashlar');
  const DOOR_HW = 10;
  const DOOR_SPRING = FLOOR_Y + 26;
  const DOOR_TOP = DOOR_SPRING + DOOR_HW;
  g.clear(MID_X - DOOR_HW, FLOOR_Y + 1, D_WALL - 5, MID_X + DOOR_HW, DOOR_TOP, D_WALL + 5);
  steppedPier(frontStamp, {
    center: MID_X - DOOR_HW - 2,
    base: FLOOR_Y,
    spring: DOOR_SPRING,
    half: 2,
    stone: SURF.oreStoneMid,
    trim: SURF.oreStoneLight,
  });
  steppedPier(frontStamp, {
    center: MID_X + DOOR_HW + 2,
    base: FLOOR_Y,
    spring: DOOR_SPRING,
    half: 2,
    stone: SURF.oreStoneMid,
    trim: SURF.oreStoneLight,
  });
  archRing(frontStamp, {
    center: MID_X,
    spring: DOOR_SPRING,
    radius: DOOR_HW,
    thickness: 4,
    depth: 4,
    stone: SURF.oreStoneLight,
    joint: SURF.oreStoneDark,
    key: SURF.oreCopperFleck,
  });

  // 5. Pass-Through Mullioned Real Glass Windows on All 4 Facades (18 glassPanes)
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

  // 6. Pitched Corrugated-Iron & Wood-Shingle Roof with Deep Supply-Deck Overhang
  const ROOF_Z0 = C - 10;
  const ROOF_Z1 = PORCH_Z1 + 7;
  const HALF_SPAN = Math.floor((B - A) * 0.5) + 12;
  const ROOF_STEPS = 44;

  for (let rz = ROOF_Z0 + 2; rz <= ROOF_Z1 - 2; rz += 8) {
    g.box(A - 12, PLATE - 3, rz - 1, A + 2, PLATE, rz + 1, SURF.aditTimberDark, 'timber');
    g.box(B - 2, PLATE - 3, rz - 1, B + 12, PLATE, rz + 1, SURF.aditTimberDark, 'timber');
    if (rz >= C && rz <= D_WALL) {
      for (let k = 0; k < 6; k++) {
        g.box(A - 8 + k, PLATE - 9 + k, rz, A - 6 + k, PLATE - 8 + k, rz, SURF.aditTimberMid, 'timber');
        g.box(B + 6 - k, PLATE - 9 + k, rz, B + 8 - k, PLATE - 8 + k, rz, SURF.aditTimberMid, 'timber');
      }
    }
  }

  for (let step = 0; step <= ROOF_STEPS; step++) {
    const ry = PLATE + step;
    const inset = Math.round((step / ROOF_STEPS) * HALF_SPAN);
    const xL = MID_X - HALF_SPAN + inset;
    const xR = MID_X + HALF_SPAN - inset;
    const roofCol = step % 4 === 0 ? SURF.shingleBrown : step % 2 === 0 ? SURF.ironSheetDark : SURF.ironSheetMid;
    const matKey = step % 4 === 0 ? 'tile' : 'metal';
    g.box(xL, ry, ROOF_Z0, Math.min(xL + 4, MID_X), ry + 1, ROOF_Z1, roofCol, matKey);
    g.box(Math.max(xR - 4, MID_X), ry, ROOF_Z0, xR, ry + 1, ROOF_Z1, roofCol, matKey);
    // Heavy adit-timber vergeboards at front & rear gables
    g.box(xL - 1, ry, ROOF_Z0, Math.min(xL + 3, MID_X), ry + 2, ROOF_Z0 + 2, SURF.aditTimberDark, 'timber');
    g.box(Math.max(xR - 3, MID_X), ry, ROOF_Z0, xR + 1, ry + 2, ROOF_Z0 + 2, SURF.aditTimberDark, 'timber');
    g.box(xL - 1, ry, ROOF_Z1 - 2, Math.min(xL + 3, MID_X), ry + 2, ROOF_Z1, SURF.aditTimberDark, 'timber');
    g.box(Math.max(xR - 3, MID_X), ry, ROOF_Z1 - 2, xR + 1, ry + 2, ROOF_Z1, SURF.aditTimberDark, 'timber');
    if (xL + 4 < xR - 4) {
      const gxL = Math.max(A + 1, xL + 3);
      const gxR = Math.min(B - 1, xR - 3);
      if (gxL <= gxR) {
        const gCol = step % 4 === 0 ? SURF.aditTimberDark : SURF.aditTimberWarm;
        g.box(gxL, ry, C, gxR, ry, C + 3, gCol, 'timber');
        g.box(gxL, ry, D_WALL - 3, gxR, ry, D_WALL, gCol, 'timber');
      }
    }
  }

  const RIDGE_Y = PLATE + ROOF_STEPS;
  g.box(MID_X - 3, RIDGE_Y - 1, ROOF_Z0 - 2, MID_X + 3, RIDGE_Y + 3, ROOF_Z1 + 2, SURF.ironDark, 'metal');
  // Gable ventilation slats & mine district emblem
  for (const gz of [C - 1, D_WALL + 1]) {
    g.box(MID_X - 8, PLATE + 12, gz - 1, MID_X + 8, PLATE + 24, gz + 1, SURF.aditTimberDark, 'timber');
    for (let ly = PLATE + 14; ly <= PLATE + 22; ly += 3) {
      g.box(MID_X - 6, ly, gz - 1, MID_X + 6, ly + 1, gz + 1, SURF.ironSheetMid, 'metal');
    }
  }

  // 7. Projecting Stone Hearth & Tall Through-Flue Chimney (Empty Firebox, ZERO fire/smoke voxels)
  const HX0 = HEARTH_CX - 10;
  const HX1 = HEARTH_CX + 10;
  const HZ0 = HEARTH_CZ - 10;
  const HZ1 = HEARTH_CZ + 10;
  // Grounded projecting stone hearth base down to gy = 0
  g.box(HX0, 0, HZ0, HX1, FLOOR_Y, HZ1, SURF.oreStoneDark, 'ashlar');
  g.box(HX0 - 2, FLOOR_Y, HZ1, HX1 + 2, FLOOR_Y + 1, HZ1 + 6, SURF.oreStoneLight, 'ashlar');
  g.box(HX0, FLOOR_Y + 1, HZ0, HX1, FLOOR_Y + 25, HZ1, SURF.oreStoneMid, 'ashlar');
  g.box(HX0 - 2, FLOOR_Y + 24, HZ0 - 1, HX1 + 2, FLOOR_Y + 27, HZ1 + 3, SURF.aditTimberDark, 'timber');
  // Tall tapered exterior/interior stone chimney rising cleanly to gy = 148
  g.box(HEARTH_CX - 7, FLOOR_Y + 26, HEARTH_CZ - 7, HEARTH_CX + 7, 144, HEARTH_CZ + 6, SURF.oreStoneMid, 'ashlar');
  g.box(HEARTH_CX - 8, 141, HEARTH_CZ - 8, HEARTH_CX + 8, 143, HEARTH_CZ + 7, SURF.oreStoneLight, 'ashlar');
  for (const dx of [-6, 6]) {
    for (const dz of [-6, 5]) {
      g.box(HEARTH_CX + dx - 1, 144, HEARTH_CZ + dz - 1, HEARTH_CX + dx + 1, 147, HEARTH_CZ + dz + 1, SURF.oreStoneDark, 'ashlar');
    }
  }
  g.box(HEARTH_CX - 8, 148, HEARTH_CZ - 8, HEARTH_CX + 8, 149, HEARTH_CZ + 7, SURF.oreStoneDark, 'ashlar');
  // Carve empty firebox opening facing +Z and TRUE vertical through-flue all the way to chimney top
  g.clear(HEARTH_CX - 5, FLOOR_Y + 2, HEARTH_CZ - 3, HEARTH_CX + 5, FLOOR_Y + 18, HZ1 + 1);
  g.clear(HEARTH_CX - 3, FLOOR_Y + 18, HEARTH_CZ - 3, HEARTH_CX + 3, 147, HEARTH_CZ + 2);
  // Iron grate bars inside empty firebox (no fire or smoke)
  for (let gx = HEARTH_CX - 4; gx <= HEARTH_CX + 4; gx += 2) {
    g.box(gx, FLOOR_Y + 2, HEARTH_CZ - 1, gx, FLOOR_Y + 3, HZ1 - 1, SURF.ironDark, 'metal');
  }

  // 8. Interior Furnishings: Hot-Soup Cauldron Counter, Supply Timber Shelves & Mess Benches
  for (const bz of [C + 28, MID_Z, D_WALL - 28]) {
    g.box(A + 4, PLATE - 5, bz - 2, B - 4, PLATE - 1, bz + 2, SURF.aditTimberDark, 'timber');
  }
  // Hot-soup cauldron stone hob & cast-iron kettle right beside the hearth (no static fire)
  const CX0 = HX1 + 4;
  const CZ0 = C + 6;
  g.box(CX0, FLOOR_Y + 1, CZ0, CX0 + 18, FLOOR_Y + 11, CZ0 + 14, SURF.oreStoneMid, 'ashlar');
  g.box(CX0 - 1, FLOOR_Y + 11, CZ0 - 1, CX0 + 19, FLOOR_Y + 12, CZ0 + 15, SURF.oreStoneLight, 'ashlar');
  g.box(CX0 + 5, FLOOR_Y + 12, CZ0 + 3, CX0 + 13, FLOOR_Y + 18, CZ0 + 11, SURF.ironDark, 'metal');
  g.clear(CX0 + 7, FLOOR_Y + 14, CZ0 + 5, CX0 + 11, FLOOR_Y + 18, CZ0 + 9);

  // Multi-tier supply shelves along left interior wall
  const RX0 = A + 7;
  const RX1 = A + 19;
  const RZ0 = MID_Z - 16;
  const RZ1 = MID_Z + 18;
  for (const rz of [RZ0, MID_Z, RZ1]) {
    g.box(RX0, FLOOR_Y + 1, rz - 1, RX0 + 2, FLOOR_Y + 32, rz + 1, SURF.aditTimberDark, 'timber');
    g.box(RX1 - 2, FLOOR_Y + 1, rz - 1, RX1, FLOOR_Y + 32, rz + 1, SURF.aditTimberDark, 'timber');
  }
  for (const sy of [FLOOR_Y + 10, FLOOR_Y + 20, FLOOR_Y + 30]) {
    g.box(RX0, sy, RZ0, RX1, sy + 1, RZ1, SURF.aditTimberWarm, 'timber');
  }
  buildCrate(g, RX0 + 2, FLOOR_Y + 1, RZ0 + 3, 8, 8, 9);
  buildCrate(g, RX0 + 2, FLOOR_Y + 12, RZ0 + 5, 8, 7, 8);
  buildCrate(g, RX0 + 2, FLOOR_Y + 22, MID_Z + 3, 8, 7, 9);

  // Miners' long mess table & twin timber benches on right side of hall
  const TX = B - 30;
  const TZ = MID_Z + 4;
  for (const dx of [-12, 12]) {
    for (const dz of [-6, 6]) {
      g.box(TX + dx - 1, FLOOR_Y + 1, TZ + dz - 1, TX + dx + 1, FLOOR_Y + 12, TZ + dz + 1, SURF.aditTimberDark, 'timber');
    }
  }
  g.box(TX - 15, FLOOR_Y + 12, TZ - 8, TX + 15, FLOOR_Y + 14, TZ + 8, SURF.aditTimberWarm, 'timber');
  // Twin benches flanking the table
  for (const bz of [TZ - 14, TZ + 12]) {
    g.box(TX - 13, FLOOR_Y + 1, bz, TX - 11, FLOOR_Y + 6, bz + 3, SURF.aditTimberDark, 'timber');
    g.box(TX + 11, FLOOR_Y + 1, bz, TX + 13, FLOOR_Y + 6, bz + 3, SURF.aditTimberDark, 'timber');
    g.box(TX - 15, FLOOR_Y + 6, bz - 1, TX + 15, FLOOR_Y + 8, bz + 4, SURF.aditTimberMid, 'timber');
  }

  // 9. Miners' Warm Lamps (emissive_lamp) inside hall & flanking front supply deck
  for (const [lx, lz] of [
    [MID_X - 24, C + 36],
    [MID_X + 24, C + 36],
    [MID_X - 24, D_WALL - 34],
    [MID_X + 24, D_WALL - 34],
  ]) {
    buildMinerLamp(g, lx, PLATE - 13, lz);
  }
  buildMinerLamp(g, MID_X - 18, PLATE - 15, PORCH_Z1 + 1);
  buildMinerLamp(g, MID_X + 18, PLATE - 15, PORCH_Z1 + 1);

  // 10. Dust-Proof Canvas Curtains & Mining District Signal Flags (14 clothParts, all pin: 'top')
  for (const cx of [A + 20, A + 52, B - 52, B - 20]) {
    clothRecords.push({
      x: cx,
      y: PLATE - 16,
      z: PORCH_Z1 + 2,
      w: 1.05,
      h: 1.55,
      tint: PALETTE.canvasDust,
    });
  }
  clothRecords.push({
    x: MID_X - 14,
    y: FLOOR_Y + 26,
    z: D_WALL + 4,
    w: 0.72,
    h: 1.65,
    tint: PALETTE.canvasDark,
  });
  clothRecords.push({
    x: MID_X + 14,
    y: FLOOR_Y + 26,
    z: D_WALL + 4,
    w: 0.72,
    h: 1.65,
    tint: PALETTE.canvasDark,
  });
  for (const [bx, bz, col] of [
    [A - 6, C + 12, PALETTE.signalAmber],
    [B + 6, C + 12, PALETTE.signalRust],
    [A - 6, D_WALL - 12, PALETTE.signalRust],
    [B + 6, D_WALL - 12, PALETTE.signalAmber],
  ]) {
    g.box(bx - 1, PLATE - 8, bz - 1, bx + 1, PLATE - 7, bz + 1, SURF.ironDark, 'metal');
    clothRecords.push({
      x: bx,
      y: PLATE - 20,
      z: bz,
      w: 0.75,
      h: 1.85,
      tint: col,
    });
  }
  clothRecords.push({ x: A - 6, y: PLATE - 18, z: MID_Z, w: 0.70, h: 1.60, tint: PALETTE.canvasDust });
  clothRecords.push({ x: B + 6, y: PLATE - 18, z: MID_Z, w: 0.70, h: 1.60, tint: PALETTE.canvasDust });
  clothRecords.push({ x: MID_X - 24, y: PLATE - 18, z: C - 5, w: 0.70, h: 1.60, tint: PALETTE.signalAmber });
  clothRecords.push({ x: MID_X + 24, y: PLATE - 18, z: C - 5, w: 0.70, h: 1.60, tint: PALETTE.signalRust });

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
        phase: idx * 0.53,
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
    skirtStyle: 'ore_cut_stone_plinth_and_adit_timber_footings',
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
  handle.furnishingMeta = furnishingMeta;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;

  return shiftHandleY(handle, MIN_Y);
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_adit_supply_hearth',
    role: 'warm_at_hearth',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.25 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([10.0, 9.0]),
  heightM: 8.0,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'adit_hearth_station',
      kind: 'station',
      domain: 'heating',
      socket: 'sock_adit_supply_hearth',
      at: Object.freeze([0, 0, 0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10,8,9],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0,3.5],"yaw":0,"sizeM":[1.75,2.25,0.5],"options":["adit_portal"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"adit_supply_hearth_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":4,"hz":3.5,"floorY":0,"ceiling":4.5}],"connectors":[],"targets":[{"id":"hearth_hall_target","kind":"room","at":[0,0,0]}],"parts":[{"id":"entry_door","roomId":"adit_supply_hearth_hall"},{"id":"finish_trim","roomId":"adit_supply_hearth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"adit_supply_hearth_hall","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.875,"hz":3.5,"floorY":0,"ceiling":4.5}],"connectors":[],"targets":[{"id":"hearth_hall_target","kind":"room","at":[0.25,0,0]}],"parts":[{"id":"entry_door","roomId":"adit_supply_hearth_hall"},{"id":"finish_trim","roomId":"adit_supply_hearth_hall"}]},{"id":"adit_portal","kind":"door","frame":"timber_arch","sizeM":[1.75,2.25,0.5]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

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
