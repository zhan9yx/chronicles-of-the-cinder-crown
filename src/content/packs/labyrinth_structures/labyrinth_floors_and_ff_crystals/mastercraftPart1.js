/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Wave 03 (Carbon-06):
 * Part 1/2 (14 entries) of `pack_c6_labyrinth_floors_and_ff_crystals`:
 *  - 5 Subterranean Labyrinth Mega-Gates, Sanctuary & Arcade Structures (`buildings_and_architecture`, 1/16m = 0.0625m)
 *  - 9 Aether Resonance Crystals & Mechanical Trap Modules (`small_props_culinary_relics`, 0.007m)
 */

import {
  finish,
  grid,
  lathe,
  lockRoof,
  paint,
  relief,
  strand,
  upgrade,
  windowBay,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const LAB_ARCH_VOXEL_M = 1 / 16;
export const LAB_PROP_VOXEL_M = 0.0075;
const GRADE = 4;
const FLOOR2 = 60;
const SUBMERGED_SHIFT_M = GRADE * LAB_ARCH_VOXEL_M;

export const PART1_TARGET_IDS = Object.freeze([
  'c6_lab_boss_bronze_gate',
  'c6_lab_safehouse_ward_stele',
  'c6_lab_campfire_supply_niche',
  'c6_lab_portcullis_lift_gate',
  'c6_lab_relief_vault_corridor',
  'c6_lab_aether_master_crystal',
  'c6_lab_resonance_sub_cluster',
  'c6_lab_refraction_conduit_dias',
  'c6_lab_astrolabe_brass_altar',
  'c6_lab_levitation_anchor_stele',
  'c6_lab_crystal_cooling_basin',
  'c6_lab_rockfall_pressure_plate',
  'c6_lab_firejet_beast_wall',
  'c6_lab_pendulum_blade_slot',
]);

const PART1_ARCH_ID_SET = new Set([
  'c6_lab_boss_bronze_gate',
  'c6_lab_safehouse_ward_stele',
  'c6_lab_campfire_supply_niche',
  'c6_lab_portcullis_lift_gate',
  'c6_lab_relief_vault_corridor',
]);

function shiftHex(hex, delta) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (hex & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function paintMasonry(hex) {
  const base = paint('ashlar', hex);
  const mortar = shiftHex(hex, -26);
  const warm = shiftHex(hex, 15);
  const cool = shiftHex(hex, -13);
  return (x, y, z) => {
    if (y % 5 === 0) {
      const row = Math.floor(z / 9);
      const col = x + (row % 2) * 6;
      if (col % 11 === 0 || z % 9 === 0) return mortar;
      return (Math.floor(col / 11) + row) % 3 === 0 ? warm : cool;
    }
    if ((x + Math.floor(y / 5) * 5) % 13 === 0 && z % 11 === 0) return mortar;
    return base(x, y, z);
  };
}

function paintDeckWood(hex) {
  const base = paint('timber', hex);
  const groove = shiftHex(hex, -22);
  const peg = shiftHex(hex, 16);
  return (x, y, z) => {
    if (z % 9 === 0 || x % 14 === 0) return groove;
    if (x % 14 === 2 && z % 9 === 2) return peg;
    return base(x, y, z);
  };
}

function paintMetalTiled(hex) {
  const base = paint('metal', hex);
  const rivet = shiftHex(hex, 22);
  const seam = shiftHex(hex, -20);
  return (x, y, z) => {
    if (x % 11 === 0 || z % 11 === 0 || y % 11 === 0) return seam;
    if (x % 11 === 2 && (z % 11 === 2 || y % 11 === 2)) return rivet;
    return base(x, y, z);
  };
}

function paintCrystalFacet(hex) {
  const dark = shiftHex(hex, -28);
  const mid = hex;
  const bright = shiftHex(hex, 24);
  const glint = shiftHex(hex, 42);
  return (x, y, z) => {
    const band = Math.floor(y / 9);
    const facet = ((x >= 50 ? 1 : 0) + (z >= 50 ? 2 : 0) + band) % 4;
    if (y % 13 === 0) return glint;
    return facet === 0 ? dark : facet === 3 ? bright : mid;
  };
}

function paintPropStone(hex) {
  const dark = shiftHex(hex, -20);
  const light = shiftHex(hex, 16);
  return (x, y, z) => {
    if (y % 8 === 0) return dark;
    const blk = (Math.floor(x / 8) + Math.floor(z / 8) + Math.floor(y / 8)) % 3;
    return blk === 0 ? dark : blk === 2 ? light : hex;
  };
}

function paintPropMetal(hex) {
  const dark = shiftHex(hex, -18);
  const bright = shiftHex(hex, 22);
  return (x, y, z) => {
    const band = (Math.floor((x + z) / 7) + Math.floor(y / 6)) % 4;
    return band === 0 ? dark : band === 3 ? bright : hex;
  };
}

function setPainted(g, x, y, z, mat, key = 1) {
  g.set(x, y, z, typeof mat === 'function' ? mat(x, y, z) : mat, key);
}

function shiftHandleSubmerged(h) {
  for (const buf of h.object3D.buffers) {
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] -= SUBMERGED_SHIFT_M;
    }
  }
  h.bounds.min.y = +(h.bounds.min.y - SUBMERGED_SHIFT_M).toFixed(5);
  h.bounds.max.y = +(h.bounds.max.y - SUBMERGED_SHIFT_M).toFixed(5);
  return h;
}

function stampMossSkirt(g, x0, x1, z0, z1, mossA, mossB) {
  for (let x = x0; x <= x1; x += 5) {
    g.box(x, 0, z0, Math.min(x1, x + 2), (x % 3) + 1, z0, x % 2 === 0 ? mossA : mossB);
    g.box(x, 0, z1, Math.min(x1, x + 2), ((x + 1) % 3) + 1, z1, x % 2 === 0 ? mossB : mossA);
  }
  for (let z = z0; z <= z1; z += 5) {
    g.box(x0, 0, z, x0, (z % 3) + 1, Math.min(z1, z + 2), z % 2 === 0 ? mossA : mossB);
    g.box(x1, 0, z, x1, ((z + 1) % 3) + 1, Math.min(z1, z + 2), z % 2 === 0 ? mossB : mossA);
  }
}

/* ============================================================================
 * GROUP A: 5 LABYRINTH MEGA-GATES, SANCTUARY & ARCADE STRUCTURES (1/16m)
 * ========================================================================== */

// A1. Boss Chamber Relief Bronze Gate (`subterranean_portal_stair`, `mode: 'portal'`)
function buildBossBronzeGate(id, ctx) {
  const g = grid(184, 178, 132, LAB_ARCH_VOXEL_M);
  const cx = 92;
  const plinth = paintMasonry(0x2a2736);
  const basalt = paintMasonry(0x413c52);
  const stone = paintMasonry(0x635c78);
  const stoneLight = paintMasonry(0x8880a1);
  const quoin = paintMasonry(0x4c465e);
  const slate = paint('tile', 0x383347);
  const bronze = paintMetalTiled(0x3f6e60);
  const brass = paintMetalTiled(0xa87e39);
  const gilt = paintMetalTiled(0xdcb053);
  const iron = paintMetalTiled(0x2b303a);
  const mossA = paint('thatch', 0x2f5e53);
  const mossB = paint('thatch', 0x427868);

  // Stratified dungeon stone base & ceremonial approach steps (y = 0..6)
  g.box(6, 0, 6, 177, 4, 125, plinth);
  stampMossSkirt(g, 6, 177, 6, 125, mossA, mossB);
  g.box(10, 4, 10, 173, 6, 121, basalt);
  for (let x = 20; x <= 160; x += 20) {
    g.box(x, 6, 16, x + 10, 6, 114, stone);
  }

  // Twin monumental fluted bastion pylons (West x=16..56, East x=127..167, z=26..94, y=7..122)
  for (const [x0, x1] of [[16, 56], [127, 167]]) {
    g.box(x0, 7, 26, x1, 122, 94, stone);
    for (let y = 10; y <= 114; y += 14) {
      g.box(x0 - 2, y, 24, x0 + 4, y + 5, 96, quoin);
      g.box(x1 - 4, y, 24, x1 + 2, y + 5, 96, quoin);
    }
    for (const fx of [x0 + 8, x0 + 20, x0 + 32]) {
      g.box(fx, 10, 94, fx + 3, 116, 96, stoneLight);
      g.box(fx, 10, 24, fx + 3, 116, 26, stoneLight);
    }
    g.box(x0 - 3, 60, 23, x1 + 3, 64, 97, brass);
    const midP = Math.floor((x0 + x1) / 2);
    windowBay(g, midP, 76, 94, brass, 0x2a544a, 1);
    windowBay(g, midP, 76, 26, brass, 0x2a544a, -1);
  }

  // Double-leaf verdigris-patinated taotie/star-relief bronze mega-doors swung ajar outside clearPassage [74..109]
  for (const side of [-1, 1]) {
    for (let step = 0; step <= 14; step++) {
      const lx = side < 0 ? 57 + step : 126 - step;
      const lz = 62 - Math.round(step * 1.4);
      g.box(lx - 1, 7, lz - 3, lx + 1, 66, lz + 3, bronze);
      if (step >= 3 && step <= 11) {
        g.box(lx - 2, 14, lz - 4, lx + 2, 28, lz + 4, brass);
        g.box(lx - 2, 36, lz - 4, lx + 2, 54, lz + 4, brass);
      }
      if (step === 11) {
        lathe(g, lx, lz + 5, [[28, 3], [32, 4], [36, 3]], gilt);
      }
    }
  }

  // Heavy vaulted stone arch & carved entablature lintel spanning x=14..169, z=26..94, y=63..126
  for (let x = 57; x <= 126; x++) {
    const u = (x - cx) / 35;
    const archY = Math.max(64, Math.round(69 - 5 * u * u));
    g.box(x, archY, 28, x, 92, 92, stone);
  }
  g.box(14, 90, 24, 169, 124, 96, stone);
  g.box(12, 88, 22, 171, 92, 98, stoneLight);
  g.box(12, 122, 22, 171, 126, 98, stoneLight);

  // Three faceted resonant crystal seal sockets on front & rear frieze (cyan, violet, amber)
  const sealCols = [0x38bdf8, 0xc084fc, 0xfbbf24];
  for (let i = 0; i < 3; i++) {
    const sx = cx - 26 + i * 26;
    relief(g, sx - 7, 98, 96, 14, 16, gilt);
    g.box(sx - 4, 101, 96, sx + 4, 111, 98, sealCols[i], 'emissive_lamp');
    g.box(sx - 4, 101, 22, sx + 4, 111, 24, sealCols[i], 'emissive_lamp');
  }

  // Pitched dungeon slate pediment & horned bronze boss-crest finial (y = 127..170)
  for (let z = 20; z <= 100; z++) {
    const uz = Math.abs(z - 60) / 40;
    for (let x = 14; x <= 169; x++) {
      const ux = Math.abs(x - cx) / 78;
      const h = 128 + Math.round(32 * (1 - Math.max(ux * 0.85, uz * 0.55)));
      g.box(x, 126, z, x, h, z, slate);
    }
  }
  g.box(cx - 8, 156, 56, cx + 8, 164, 64, bronze);
  strand(g, [[cx - 6, 162, 60], [cx - 16, 168, 60], [cx - 19, 173, 60]], gilt, 2);
  strand(g, [[cx + 6, 162, 60], [cx + 16, 168, 60], [cx + 19, 173, 60]], gilt, 2);

  // Twin forecourt guardian dragon-flame bronze braziers (z = 104..116)
  for (const bx of [36, 147]) {
    lathe(g, bx, 109, [[7, 7], [14, 4], [24, 4], [28, 9], [31, 8]], iron);
    g.box(bx - 5, 31, 104, bx + 5, 36, 114, 0xff731c, 'emissive_lamp');
  }

  // Unobstructed portal passage directly beneath solid lintel [63..68]
  const cp = { x0: 74, x1: 109, y0: 7, y1: 64, z0: 30, z1: 88 };
  g.clearBox(cp.x0, cp.y0, cp.z0, cp.x1, cp.y1, cp.z1);

  const civicStructureMeta = {
    archetype: 'subterranean_portal_stair',
    mode: 'portal',
    purpose: 'labyrinth_boss_chamber_relief_bronze_megagate',
    deck: { x0: 12, x1: 171, z0: 12, z1: 119, y: 6 },
    clearPassage: cp,
  };

  return shiftHandleSubmerged(finish(id, g, ctx, { civicStructureMeta }));
}

// A2. Safehouse Ward Sanctuary Chamber (`house()` 2F subterranean sanctuary + >=5.2m central warding stele!)
function buildSafehouseWardStele(id, ctx) {
  const a = 14;
  const b = 160;
  const c = 14;
  const d = 132;
  const plate = 110;
  const rise = 30;
  const mid = Math.floor((a + b) / 2);
  const cz = Math.floor((c + d) / 2);

  const g = grid(176, 174, 152, LAB_ARCH_VOXEL_M);
  const plinth = paintMasonry(0x252a34);
  const stoneDark = paintMasonry(0x3e4656);
  const wall = paintMasonry(0x768094);
  const pilaster = paintMasonry(0x9da7bd);
  const cornice = paintMasonry(0xc2cadb);
  const oak = paintDeckWood(0x473323);
  const plank = paintDeckWood(0x75543a);
  const plankLight = paintDeckWood(0x946d4e);
  const slate = paint('tile', 0x3b4559);
  const brass = paintMetalTiled(0xb89043);
  const gilt = paintMetalTiled(0xe3bc62);
  const iron = paintMetalTiled(0x2d333d);
  const jade = paint('glaze', 0x34d399);
  const wardStone = paint('glaze', 0xfef3c7);
  const cloth = paint('silk', 0x2d5e5e);
  const mossA = paint('thatch', 0x3d6348);
  const mossB = paint('thatch', 0x53805d);

  // 1. Foundation plinth (y=0..3) & 2F gallery slab (y=58..60)
  g.box(a - 2, 0, c - 2, b + 2, 2, d + 2, plinth);
  g.box(a, 0, c, b, 3, d, stoneDark);
  stampMossSkirt(g, a - 2, b + 2, c - 2, d + 2, mossA, mossB);
  g.box(a, 58, c, b, FLOOR2, d, plank);
  for (let z = c + 10; z <= d - 10; z += 14) {
    g.box(a + 4, 55, z, b - 4, 57, z + 2, oak);
  }

  // 2. Canonical 19-tread interior oak staircase along west bay
  const stairs = { x: a + 10, z: d - 16, width: 18, treads: 19, run: 4, rise: 3 };
  const { x: sx, z: sz } = stairs;
  g.clearBox(sx, 54, sz - 78, sx + 18, 62, sz + 1);
  for (let i = 0; i < stairs.treads; i++) {
    const ty = 6 + i * 3;
    const tz = sz - i * 4;
    g.box(sx, ty - 5, tz - 3, sx + 17, ty, tz, plankLight);
    g.box(sx + 17, ty, tz - 2, sx + 18, ty + 13, tz - 1, oak);
    strand(g, [[sx + 18, ty + 12, tz], [sx + 18, ty + 15, tz - 4]], oak, 1);
  }
  for (const rx of [sx - 2, sx + 19]) {
    g.box(rx, 58, sz - 78, rx + 1, 60, sz - 2, plank);
    g.box(rx, 73, sz - 78, rx + 1, 74, sz - 2, oak);
    for (let z = sz - 78; z <= sz - 2; z += 7) {
      g.box(rx, 58, z, rx + 1, 73, z + 1, oak);
    }
  }

  // 3. Fortified sanctuary ashlar walls, quoins, brass ward-belts & recessed sanctuary windows
  for (const wz of [c, d - 3]) g.box(a, 4, wz, b, plate, wz + 3, wall);
  for (const wx of [a, b - 3]) g.box(wx, 4, c, wx + 3, plate, d, wall);
  for (const by of [4, 14, 56, plate - 4]) {
    const bm = by === 56 ? brass : by < 20 ? stoneDark : cornice;
    g.box(a - 1, by, c - 1, b + 1, by + 2, c + 3, bm);
    g.box(a - 1, by, d - 3, b + 1, by + 2, d + 1, bm);
    g.box(a - 1, by, c, a + 3, by + 2, d, bm);
    g.box(b - 3, by, c, b + 1, by + 2, d, bm);
  }
  for (const qx of [a, b]) {
    for (const qz of [c, d]) {
      g.box(qx - 2, 3, qz - 2, qx + 2, plate, qz + 2, stoneDark);
      for (let y = 6; y < plate - 4; y += 10) {
        g.box(qx - 3, y, qz - 3, qx + 3, y + 4, qz + 3, pilaster);
      }
    }
  }
  for (const wz of [c, d]) {
    const s = wz === d ? 1 : -1;
    for (const wx of [a + 24, b - 24]) {
      if (wz === d && Math.abs(wx - mid) < 34) continue;
      for (const wy of [22, 72]) {
        windowBay(g, wx, wy, wz, brass, 0x385c54, s);
      }
    }
  }
  for (const wx of [a, b]) {
    for (const wz of [c + 26, d - 26]) {
      for (const wy of [24, 72]) {
        g.clearBox(wx - 4, wy, wz - 7, wx + 4, wy + 15, wz + 7);
        g.box(wx, wy, wz - 7, wx, wy + 15, wz + 7, 0xfef08a, 'emissive_lamp');
        for (const mz of [-7, 0, 7]) g.box(wx - 1, wy, wz + mz, wx + 1, wy + 15, wz + mz, brass);
        g.box(wx - 2, wy - 2, wz - 9, wx + 2, wy - 1, wz + 9, cornice);
        g.box(wx - 2, wy + 16, wz - 9, wx + 2, wy + 17, wz + 9, brass);
      }
    }
  }

  // 4. Sanctuary brass-arched front portal & approach steps
  g.box(mid - 25, 0, d - 4, mid + 25, 3, d + 6, stoneDark);
  for (let step = 0; step < 3; step++) {
    g.box(mid - 23, 0, d + 6 + step * 3, mid + 23, 2 - step, d + 9 + step * 3, pilaster);
  }
  for (const side of [-1, 1]) {
    const jx = mid + side * 22;
    g.box(jx - 2, 3, d - 4, jx + 2, 57, d + 3, pilaster);
    g.box(jx, 34, d + 3, jx, 38, d + 6, brass);
    g.box(jx - 1, 31, d + 5, jx + 1, 34, d + 7, 0xfef08a, 'emissive_lamp');
  }
  g.box(mid - 25, 56, d - 4, mid + 25, 58, d + 4, brass);

  // 5. Watertight locked hipped slate roof + radiant jade-and-bronze warding spire lantern (y=134..166)
  lockRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise,
    hip: true,
    kick: 4,
    sag: 0,
    cover: slate,
    wall,
    over: 7,
  });
  g.box(mid - 14, plate + 14, cz - 14, mid + 14, plate + 42, cz + 14, pilaster);
  g.box(mid - 8, plate + 24, cz - 15, mid + 8, plate + 38, cz + 15, 0xa7f3d0, 'emissive_lamp');
  lathe(g, mid, cz, [[plate + 42, 12], [plate + 50, 5], [plate + 56, 2], [plate + 61, 0]], gilt);

  // 6. Monumental >= 5.25m (84 cells, > 1,500 voxels) Rune-Bronze & Jade Warding Stele Obelisk + Ring Altar!
  const ox = mid + 22;
  const oz = c + 44;
  // Small 2F atrium oculus around obelisk shaft (r=9 -> keeps >87% 2F slab solidity!) with brass railing
  g.clearBox(ox - 8, 56, oz - 8, ox + 8, 62, oz + 8);
  for (const rx of [ox - 9, ox + 9]) g.box(rx, 58, oz - 9, rx, 70, oz + 9, brass);
  for (const rz of [oz - 9, oz + 9]) g.box(ox - 9, 58, rz, ox + 9, 70, rz, brass);
  // Stepped walkable ritual ring altar on 1F (y=4..10)
  g.box(ox - 16, 4, oz - 16, ox + 16, 6, oz + 16, stoneDark);
  g.box(ox - 12, 6, oz - 12, ox + 12, 9, oz + 12, pilaster);
  // 5.38m solid rune-inlaid bronze-and-jade warding monolith rising from y=9 up to y=96 (> 1,600 voxels!)
  for (let y = 9; y <= 96; y++) {
    const r = y > 86 ? Math.max(1, 6 - Math.floor((y - 86) / 2)) : 5;
    const mat = y % 14 < 2 ? brass : y % 7 === 0 ? jade : wardStone;
    g.box(ox - r, y, oz - r, ox + r, y, oz + r, mat);
  }
  g.box(ox - 2, 20, oz - 6, ox + 2, 82, oz + 6, 0xfef08a, 'emissive_lamp');

  // 7. 1F Dwarven field-repair anvil, supply crates & partition; 2F Expedition camp cots & map desk
  g.box(mid + 12, 4, c + 4, mid + 14, 46, c + 24, plank);
  g.box(b - 28, 4, d - 34, b - 16, 10, d - 26, oak);
  g.box(b - 30, 10, d - 33, b - 14, 15, d - 27, iron);
  g.box(b - 28, 4, c + 12, b - 12, 16, c + 26, plankLight);
  for (let k = 0; k < 2; k++) {
    const bx = b - 42 + k * 18;
    g.box(bx, 61, c + 14, bx + 13, 67, c + 42, oak);
    g.box(bx + 1, 67, c + 15, bx + 12, 70, c + 41, cloth);
  }
  g.box(mid - 16, 61, c + 16, mid + 4, 73, c + 30, plankLight);

  // 8. Final Stairwell & Front Portal Guards
  for (let i = 0; i < stairs.treads; i++) {
    const ty = 6 + i * 3;
    const tz = sz - i * 4;
    g.box(sx, ty - 5, tz - 3, sx + 17, ty, tz, plankLight);
    g.clearBox(sx + 1, ty + 1, tz - 3, sx + 16, ty + 33, tz);
  }
  g.box(mid - 21, 0, d - 7, mid + 21, 3, d + 5, stoneDark);
  g.clearBox(mid - 19, 4, d - 7, mid + 19, 55, d + 5);

  const upperFloorM = +((FLOOR2 - GRADE + 1) * LAB_ARCH_VOXEL_M).toFixed(4);
  const upperStoryH = +((plate - FLOOR2) * LAB_ARCH_VOXEL_M).toFixed(4);
  const interiorMeta = {
    floors: [0, upperFloorM],
    rooms: ['护界方碑修补圣堂', '二层守夜宿营回廊'],
    stairwell: stairs,
    furnitureZones: [
      { floor: 0, x: ox, z: oz },
      { floor: 1, x: b - 34, z: c + 26 },
    ],
    doorClearanceMeters: { width: 39 / 16, height: 52 / 16 },
    doorBaseY: 0,
    storyHeightsMeters: [upperFloorM, upperStoryH],
    plan: { a, b, c, d, mid, grade: GRADE, plate },
    footprintMeters: [(b - a - 9) / 16, (d - c - 9) / 16],
  };

  return shiftHandleSubmerged(finish(id, g, ctx, { interiorMeta, groundOffsetY: 0 }));
}

// A3. Campfire Supply Stone-Arch Alcove (`plaza_pavilion_stall`)
function buildCampfireSupplyNiche(id, ctx) {
  const g = grid(162, 134, 138, LAB_ARCH_VOXEL_M);
  const cx = 81;
  const plinth = paintMasonry(0x2e2924);
  const bedrock = paintMasonry(0x4a423a);
  const stone = paintMasonry(0x6e6357);
  const stoneLight = paintMasonry(0x918475);
  const oak = paintDeckWood(0x4f3622);
  const plank = paintDeckWood(0x7d593b);
  const slate = paint('tile', 0x465242);
  const iron = paintMetalTiled(0x2c3138);
  const brass = paintMetalTiled(0xb8893d);
  const cloth = paint('silk', 0x3b6654);
  const mossA = paint('thatch', 0x3a613c);
  const mossB = paint('thatch', 0x548552);

  // Flagstone cavern shelf deck (y = 0..6, x=12..149, z=12..125 -> 8.63m x 7.13m)
  g.box(8, 0, 8, 153, 4, 129, plinth);
  stampMossSkirt(g, 8, 153, 8, 129, mossA, mossB);
  g.box(12, 4, 12, 149, 6, 125, bedrock);
  for (let x = 20; x <= 136; x += 18) {
    g.box(x, 6, 18, x + 10, 6, 118, stone);
  }

  // Semi-enclosed horseshoe stone-arch cavern alcove walls (North z=12..20, West x=14..24, East x=137..147 up to z=96)
  g.box(14, 7, 12, 147, 68, 20, stone);
  g.box(14, 7, 12, 24, 68, 96, stone);
  g.box(137, 7, 12, 147, 68, 96, stone);
  for (const px of [24, 52, 109, 137]) {
    g.box(px - 2, 7, 18, px + 2, 68, 22, stoneLight);
  }
  for (const fx of [22, 137]) {
    g.box(fx - 2, 7, 94, fx + 4, 68, 99, oak);
    g.box(fx, 42, 99, fx + 1, 46, 104, iron);
    g.box(fx - 1, 38, 103, fx + 2, 42, 106, 0xffc861, 'emissive_lamp');
  }

  // Vaulted stone-ribbed grotto canopy & smoke-flue chimney (z=10..102, y=64..126 -> >68% deck coverage!)
  const vaultAt = (xx) => {
    const u = Math.max(-1, Math.min(1, (xx - cx) / 68));
    return 66 + Math.round(38 * (1 - u * u));
  };
  for (let x = 12; x <= 150; x++) {
    const h = vaultAt(x);
    const low = Math.max(64, Math.min(h - 3, vaultAt(x - 1), vaultAt(x + 1)));
    for (let z = 10; z <= 102; z++) {
      const isRib = (z - 14) % 22 < 3;
      g.box(x, low, z, x, h + (isRib ? 2 : 0), z, isRib ? stoneLight : slate);
    }
  }
  // Stone smoke-flue chimney & bioluminescent spore-moss clusters on vault
  g.box(cx - 10, 96, 36, cx + 10, 125, 54, stoneLight);
  g.clearBox(cx - 5, 102, 41, cx + 5, 126, 49);
  for (const [mx, mz] of [[38, 34], [122, 42], [46, 82], [116, 78]]) {
    g.ellipsoid(mx, vaultAt(mx) + 2, mz, 6, 3, 6, mossB);
    g.box(mx - 2, vaultAt(mx) + 4, mz - 2, mx + 2, vaultAt(mx) + 5, mz + 2, 0x4ade80, 'emissive_lamp');
  }

  // Central stone-ringed campfire hearth, forged-iron tripod & simmering stew cauldron (cx=81, cz=46)
  for (let dx = -14; dx <= 14; dx++) {
    for (let dz = -14; dz <= 14; dz++) {
      const d2 = dx * dx + dz * dz;
      if (d2 <= 196 && d2 >= 100) setPainted(g, cx + dx, 7, 46 + dz, stoneLight);
      if (d2 <= 196 && d2 >= 110) setPainted(g, cx + dx, 8, 46 + dz, stone);
    }
  }
  g.box(cx - 7, 7, 39, cx + 7, 10, 53, 0xff6b1a, 'emissive_lamp');
  strand(g, [[cx - 12, 8, 38], [cx, 38, 46]], iron, 1);
  strand(g, [[cx + 12, 8, 38], [cx, 38, 46]], iron, 1);
  strand(g, [[cx, 8, 58], [cx, 38, 46]], iron, 1);
  g.box(cx, 24, 46, cx, 38, 46, iron);
  lathe(g, cx, 46, [[14, 5], [18, 8], [23, 7], [24, 8]], iron);
  g.box(cx - 5, 22, 41, cx + 5, 23, 51, brass);

  // West bay: twin expedition bedrolls & backpacks; East bay: supply crate rack & iron-hooped water barrels
  for (let bIdx = 0; bIdx < 2; bIdx++) {
    const bz = 28 + bIdx * 24;
    g.box(26, 7, bz, 52, 11, bz + 14, oak);
    g.box(27, 11, bz + 1, 51, 14, bz + 13, cloth);
    g.box(28, 14, bz + 2, 34, 16, bz + 12, paint('silk', 0xd6ccb8));
  }
  g.box(112, 7, 24, 135, 36, 42, oak);
  g.box(114, 10, 26, 124, 20, 40, plank);
  g.box(125, 22, 26, 133, 33, 40, brass);
  for (const wz of [52, 70]) {
    lathe(g, 124, wz, [[7, 6], [13, 8], [21, 6]], plank);
    g.box(116, 13, wz - 1, 118, 15, wz + 1, brass);
  }

  // Front open promenade & campfire approach clearPassage
  const cp = { x0: 54, x1: 107, y0: 7, y1: 52, z0: 66, z1: 120 };
  g.clearBox(cp.x0, cp.y0, cp.z0, cp.x1, cp.y1, cp.z1);

  const civicStructureMeta = {
    archetype: 'plaza_pavilion_stall',
    purpose: 'subterranean_campfire_hearth_and_supply_alcove',
    deck: { x0: 12, x1: 149, z0: 12, z1: 125, y: 6 },
    clearPassage: cp,
    canopyY: 64,
    focalBox: { x0: 64, x1: 98, y0: 7, y1: 124, z0: 32, z1: 60 },
  };

  return shiftHandleSubmerged(finish(id, g, ctx, { civicStructureMeta }));
}

// A4. Counterweight Iron Portcullis Lift Gate (`subterranean_portal_stair`, `mode: 'portal'`)
function buildPortcullisLiftGate(id, ctx) {
  const g = grid(166, 192, 118, LAB_ARCH_VOXEL_M);
  const cx = 83;
  const plinth = paintMasonry(0x232730);
  const stoneDark = paintMasonry(0x3a404f);
  const stone = paintMasonry(0x5b6275);
  const stoneLight = paintMasonry(0x828b9e);
  const oak = paintDeckWood(0x4a3525);
  const slate = paint('tile', 0x2c323d);
  const iron = paintMetalTiled(0x282d36);
  const steel = paintMetalTiled(0x7a8494);
  const brass = paintMetalTiled(0xb88b3e);
  const gilt = paintMetalTiled(0xe3b859);
  const mossA = paint('thatch', 0x3b5944);
  const mossB = paint('thatch', 0x4f7357);

  // Dungeon gateway roadway plinth (y = 0..6, x=10..155, z=8..109 -> 9.13m x 6.38m)
  g.box(6, 0, 6, 159, 4, 111, plinth);
  stampMossSkirt(g, 6, 159, 6, 111, mossA, mossB);
  g.box(10, 4, 8, 155, 6, 109, stoneDark);

  // Twin fortified masonry gatehouse piers (West x=14..52, East x=113..151, z=20..92, y=7..138)
  for (const [x0, x1] of [[14, 52], [113, 151]]) {
    g.box(x0, 7, 20, x1, 138, 92, stone);
    for (let y = 12; y <= 130; y += 16) {
      g.box(x0 - 2, y, 18, x0 + 4, y + 5, 94, stoneDark);
      g.box(x1 - 4, y, 18, x1 + 2, y + 5, 94, stoneDark);
    }
    const midP = Math.floor((x0 + x1) / 2);
    windowBay(g, midP, 54, 92, brass, 0x2c4a3e, 1);
    windowBay(g, midP, 54, 20, brass, 0x2c4a3e, -1);
  }

  // Solid stone barrel vault over gateway (x=53..112, z=22..78, y=69..96 -> 100% solid above cp.y1=68!)
  for (let x = 53; x <= 112; x++) {
    const u = (x - cx) / 30;
    const archY = Math.max(69, Math.round(72 - 3 * u * u));
    g.box(x, archY, 22, x, 96, 78, stone);
  }

  // Upper winchhouse bridge gallery (x=12..153, z=18..94, y=96..144) & steep pitched slate roof (y=144..184)
  g.box(12, 96, 18, 153, 144, 94, stone);
  g.box(10, 94, 16, 155, 98, 96, stoneLight);
  g.box(10, 142, 16, 155, 146, 96, stoneLight);
  for (let z = 14; z <= 98; z++) {
    const uz = Math.abs(z - 56) / 42;
    const h = 147 + Math.round(35 * (1 - uz));
    g.box(10, 145, z, 155, h, z, slate);
  }
  g.box(10, 181, 55, 155, 184, 57, brass);

  // Raised spiked black-iron portcullis grate in front portal groove (z=82..85, y=48..106)
  for (let px = 56; px <= 109; px += 7) {
    g.box(px, 52, 82, px + 2, 106, 85, iron);
    g.box(px, 47, 83, px + 2, 51, 84, steel);
  }
  for (const hy of [56, 70, 84, 96]) {
    g.box(53, hy, 82, 112, hy + 2, 85, hy === 84 ? brass : iron);
  }

  // Giant spoked brass ratchet gear wheel on front winchhouse + counterweight stone box & manual crank lever
  g.box(cx - 2, 118, 92, cx + 2, 122, 100, iron);
  for (let deg = 0; deg < 360; deg += 6) {
    const rad = (deg * Math.PI) / 180;
    const gx = cx + Math.round(16 * Math.cos(rad));
    const gy = 120 + Math.round(16 * Math.sin(rad));
    g.box(gx - 1, gy - 1, 96, gx + 1, gy + 1, 99, deg % 30 === 0 ? gilt : brass);
  }
  for (let deg = 0; deg < 360; deg += 45) {
    const rad = (deg * Math.PI) / 180;
    strand(g, [[cx, 120, 97], [cx + Math.round(16 * Math.cos(rad)), 120 + Math.round(16 * Math.sin(rad)), 97]], brass, 1);
  }
  // Suspended east counterweight caisson & hoist chain + west manual lever & green signal lamp
  g.box(128, 76, 94, 130, 122, 96, iron);
  g.box(120, 48, 93, 138, 76, 103, stoneLight);
  g.box(119, 54, 92, 139, 57, 104, iron);
  g.box(28, 18, 93, 38, 30, 99, iron);
  strand(g, [[33, 24, 98], [33, 40, 105]], brass, 1);
  g.box(30, 34, 93, 36, 40, 96, 0x4ade80, 'emissive_lamp');
  g.box(18, 100, 30, 22, 140, 82, oak);

  // Unobstructed roadway clearPassage under solid vault [69..74]
  const cp = { x0: 58, x1: 107, y0: 7, y1: 68, z0: 24, z1: 76 };
  g.clearBox(cp.x0, cp.y0, cp.z0, cp.x1, cp.y1, cp.z1);

  const civicStructureMeta = {
    archetype: 'subterranean_portal_stair',
    mode: 'portal',
    purpose: 'counterweight_ratchet_iron_portcullis_lift_gate',
    deck: { x0: 10, x1: 155, z0: 8, z1: 109, y: 6 },
    clearPassage: cp,
  };

  return shiftHandleSubmerged(finish(id, g, ctx, { civicStructureMeta }));
}

// A5. Polychrome Relief Vaulted Arcade Corridor (`subterranean_portal_stair`, `mode: 'portal'`)
function buildReliefVaultCorridor(id, ctx) {
  const g = grid(188, 138, 182, LAB_ARCH_VOXEL_M);
  const cx = 94;
  const plinth = paintMasonry(0x2a2634);
  const basalt = paintMasonry(0x433d54);
  const stone = paintMasonry(0x6e6685);
  const pilaster = paintMasonry(0x9b92b5);
  const cornice = paintMasonry(0xc0b8d9);
  const slate = paint('tile', 0x3b354a);
  const lapis = paint('tile', 0x1e3a78);
  const crimson = paint('silk', 0x8f2d38);
  const brass = paintMetalTiled(0xb88b3d);
  const gilt = paintMetalTiled(0xe6be5c);
  const iron = paintMetalTiled(0x2c303b);
  const mossA = paint('thatch', 0x4f6342);
  const mossB = paint('thatch', 0x678055);

  // Mosaic corridor plinth & thoroughfare floor (y = 0..6, x=12..175, z=8..173 -> 10.25m x 10.38m)
  g.box(6, 0, 6, 181, 4, 175, plinth);
  stampMossSkirt(g, 6, 181, 6, 175, mossA, mossB);
  g.box(12, 4, 8, 175, 6, 173, basalt);
  for (let z = 16; z <= 160; z += 24) {
    g.box(64, 6, z, 123, 6, z + 14, pilaster);
    g.box(88, 6, z + 4, 99, 6, z + 10, brass);
  }

  // Flanking West (x=16..56) & East (x=131..171) vaulted mural walls along z=12..169
  for (const [x0, x1, innerX, dir] of [[16, 56, 56, 1], [131, 171, 131, -1]]) {
    g.box(x0, 7, 12, x1, 86, 169, stone);
    // 5 fluted stone pilasters dividing 4 narrative mural bays + crystal sconces & hidden kickplate rings
    for (const pz of [14, 52, 90, 128, 164]) {
      g.box(innerX, 7, pz - 2, innerX + dir * 3, 86, pz + 3, pilaster);
      if (pz < 164) {
        // Torch & crystal wall sconce on pilaster
        const sx = innerX + dir * 5;
        g.box(Math.min(innerX, sx), 48, pz, Math.max(innerX, sx), 50, pz + 1, brass);
        g.box(sx - 1, 51, pz - 1, sx + 1, 57, pz + 2, 0x7dd3fc, 'emissive_lamp');
        // Polychrome ancient civilization crystal-harvesting relief mural inside bay (pz+8 .. pz+30)
        const mx = innerX - dir * 1;
        g.box(mx, 18, pz + 8, mx, 64, pz + 30, lapis);
        g.box(mx + dir, 17, pz + 7, mx + dir, 65, pz + 8, brass);
        g.box(mx + dir, 17, pz + 30, mx + dir, 65, pz + 31, brass);
        g.box(mx + dir, 17, pz + 7, mx + dir, 18, pz + 31, brass);
        g.box(mx + dir, 64, pz + 7, mx + dir, 65, pz + 31, brass);
        // Sculpted golden star-wheel, crystal spire & miner figures in relief
        g.box(mx + dir, 24, pz + 17, mx + dir, 48, pz + 21, gilt);
        g.box(mx + dir, 50, pz + 18, mx + dir, 58, pz + 20, 0x38bdf8, 'emissive_lamp');
        g.box(mx + dir, 24, pz + 11, mx + dir, 38, pz + 14, crimson);
        g.box(mx + dir, 24, pz + 24, mx + dir, 38, pz + 27, crimson);
      }
    }
    // Hidden kickplate iron pull-ring near floor seam
    g.box(innerX + dir, 8, 72, innerX + dir * 2, 11, 75, iron);
    // Exterior crystal windows on outer facade
    const outX = dir > 0 ? x0 : x1;
    for (const wz of [40, 108, 144]) {
      g.clearBox(outX - 3, 32, wz - 6, outX + 3, 52, wz + 6);
      g.box(outX, 32, wz - 6, outX, 52, wz + 6, 0x7dd3fc, 'emissive_lamp');
      g.box(outX - 2, 30, wz - 8, outX + 2, 31, wz + 8, cornice);
    }
  }

  // Intersecting stone groin-vault ribs & solid barrel ceiling (y = 73..114 -> 100% solid above cp.y1=72!)
  for (let x = 50; x <= 137; x++) {
    const u = (x - cx) / 44;
    const botY = Math.max(73, Math.round(77 - 4 * u * u));
    for (let z = 12; z <= 169; z++) {
      const isTransRib = (z - 14) % 38 < 4;
      const isDiagRib = Math.abs(((z - 14) % 38) - Math.abs(x - cx) * 0.85) < 2.2;
      g.box(x, isTransRib || isDiagRib ? botY - 1 : botY, z, x, 96, z, isTransRib || isDiagRib ? pilaster : stone);
    }
  }
  g.box(14, 86, 10, 173, 92, 171, cornice);
  for (let x = 14; x <= 173; x++) {
    const ux = Math.abs(x - cx) / 80;
    const h = 94 + Math.round(32 * (1 - ux));
    g.box(x, 92, 10, x, h, 171, slate);
  }
  g.box(cx - 2, 126, 10, cx + 2, 130, 171, brass);

  // Full-length corridor clearPassage directly under vaulted ceiling [73..78]
  const cp = { x0: 60, x1: 127, y0: 7, y1: 72, z0: 14, z1: 167 };
  g.clearBox(cp.x0, cp.y0, cp.z0, cp.x1, cp.y1, cp.z1);

  const civicStructureMeta = {
    archetype: 'subterranean_portal_stair',
    mode: 'portal',
    purpose: 'polychrome_relief_rib_vaulted_labyrinth_corridor',
    deck: { x0: 12, x1: 175, z0: 8, z1: 173, y: 6 },
    clearPassage: cp,
  };

  return shiftHandleSubmerged(finish(id, g, ctx, { civicStructureMeta }));
}

/* ============================================================================
 * GROUP B: 9 AETHER CRYSTALS & LABYRINTH TRAP PROPS (`small_props_culinary_relics`, 0.0075m)
 * ========================================================================== */

function stampOctagonalTier(g, cx, cz, y0, y1, r, mat, key = 1) {
  const cut = Math.round(r * 1.42);
  for (let y = y0; y <= y1; y++) {
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) + Math.abs(dz) <= cut) {
          setPainted(g, cx + dx, y, cz + dz, mat, key);
        }
      }
    }
  }
}

function stampTiltedHexCrystal(g, bx, by, bz, height, baseR, tiltX, tiltZ, cols, emitTip = true) {
  let prevRx = Math.round(bx);
  let prevRz = Math.round(bz);
  for (let dy = 0; dy <= height; dy++) {
    const t = dy / Math.max(1, height);
    const cx = bx + tiltX * dy;
    const cz = bz + tiltZ * dy;
    const rx = Math.round(cx);
    const rz = Math.round(cz);
    const taper = t > 0.72 ? (1 - t) / 0.28 : 1 - t * 0.12;
    const r = Math.max(1.1, baseR * taper);
    const mat = t < 0.12 ? cols[0] : t < 0.42 ? cols[1] : t < 0.78 ? cols[2] : cols[3];
    const key = emitTip && t >= 0.55 ? 'emissive_lamp' : 1;
    setPainted(g, prevRx, by + dy, prevRz, mat, key);
    setPainted(g, rx, by + dy, prevRz, mat, key);
    const ir = Math.ceil(r + 1);
    for (let dx = -ir; dx <= ir; dx++) {
      for (let dz = -ir; dz <= ir; dz++) {
        // 8-sided crisp crystal prism facets that greedy-merge cleanly
        if (Math.abs(dx) <= r && Math.abs(dz) <= r && Math.abs(dx) + Math.abs(dz) <= r * 1.45) {
          setPainted(g, rx + dx, by + dy, rz + dz, mat, key);
        }
      }
    }
    prevRx = rx;
    prevRz = rz;
  }
}

// B6. Aether Master Resonance Crystal (~1.11m tall -> 148 cells @ 0.0075m)
function buildAetherMasterCrystal(id, ctx) {
  const g = grid(96, 152, 96, LAB_PROP_VOXEL_M);
  const cx = 48;
  const cz = 48;
  const obsidian = paint('ashlar', 0x222638);
  const slate = paint('ashlar', 0x3b425e);
  const brass = paint('metal', 0xc2923e);
  const gilt = paint('metal', 0xf0c45d);
  const bronzeDark = paint('metal', 0x6e5126);
  const cDeep = paintCrystalFacet(0x0c4a6e);
  const cMid = paintCrystalFacet(0x0284c7);
  const cSky = paintCrystalFacet(0x38bdf8);
  const cTip = paintCrystalFacet(0xe0f2fe);

  // Stepped octagonal obsidian & star-track brass base (y = 0..22) + 3 sweeping brass talon feet
  stampOctagonalTier(g, cx, cz, 0, 5, 33, obsidian);
  stampOctagonalTier(g, cx, cz, 6, 8, 29, brass);
  stampOctagonalTier(g, cx, cz, 9, 15, 25, obsidian);
  stampOctagonalTier(g, cx, cz, 16, 18, 22, brass);
  stampOctagonalTier(g, cx, cz, 19, 22, 18, slate);
  for (let k = 0; k < 3; k++) {
    const a = (k * 2 * Math.PI) / 3 + 0.35;
    const p = (r, y) => [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r];
    strand(g, [p(17, 22), p(27, 16), p(37, 5), p(40, 1)], gilt, 2.4);
    strand(g, [p(15, 30), p(22, 24), p(27, 16)], bronzeDark, 1.8);
  }
  g.box(cx - 2, 22, cz - 21, cx + 2, 23, cz + 21, 0x38bdf8, 'emissive_lamp');
  g.box(cx - 21, 22, cz - 2, cx + 21, 23, cz + 2, 0x38bdf8, 'emissive_lamp');

  // Soaring faceted gradient Mother-Crystal + 3 secondary basal shards
  stampTiltedHexCrystal(g, cx, 21, cz, 126, 11.5, 0, 0, [slate, cDeep, cMid, cTip]);
  for (let k = 0; k < 3; k++) {
    const a = (k * 2 * Math.PI) / 3 + 1.4;
    const bx = Math.round(cx + Math.cos(a) * 12);
    const bz = Math.round(cz + Math.sin(a) * 12);
    stampTiltedHexCrystal(
      g,
      bx,
      21,
      bz,
      40 + k * 7,
      4.8,
      Math.cos(a) * 0.15,
      Math.sin(a) * 0.15,
      [bronzeDark, cDeep, cSky, cTip]
    );
  }

  // Three orbiting tilted brass energy-conduit rings anchored by brass struts
  for (const [ry, rad, tilt] of [[56, 23, 0.2], [88, 19, -0.22], [116, 15, 0.16]]) {
    const pts = [];
    for (let deg = 0; deg <= 360; deg += 20) {
      const th = (deg * Math.PI) / 180;
      pts.push([
        cx + rad * Math.cos(th),
        ry + rad * tilt * Math.sin(th),
        cz + rad * Math.sin(th),
      ]);
    }
    strand(g, pts, brass, 1.2);
    for (const s of [-1, 1]) {
      strand(g, [[cx, ry, cz], [cx + s * rad, ry, cz]], gilt, 1);
    }
  }

  return finish(id, g, ctx);
}

// B7. Resonance Secondary Crystal Cluster (~0.92m tall -> 122 cells @ 0.0075m)
function buildResonanceSubCluster(id, ctx) {
  const g = grid(92, 126, 92, LAB_PROP_VOXEL_M);
  const cx = 46;
  const cz = 46;
  const mossRock = paint('ashlar', 0x353b4d);
  const mossGreen = paint('thatch', 0x3d6b52);
  const bronze = paint('metal', 0x9e7638);
  const gilt = paint('metal', 0xd9ad52);
  const vDeep = paintCrystalFacet(0x4c1d95);
  const vMid = paintCrystalFacet(0x9333ea);
  const vTip = paintCrystalFacet(0xf5d0fe);
  const cDeep = paintCrystalFacet(0x075985);
  const cMid = paintCrystalFacet(0x06b6d4);
  const cTip = paintCrystalFacet(0xcffafe);

  // Stepped octagonal mossy rune-engraved grounding slate disc & bronze clamp ring (y = 0..16)
  stampOctagonalTier(g, cx, cz, 0, 5, 34, mossRock);
  stampOctagonalTier(g, cx, cz, 6, 9, 30, bronze);
  stampOctagonalTier(g, cx, cz, 10, 15, 25, mossRock);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const mx = Math.round(cx + Math.cos(a) * 28);
    const mz = Math.round(cz + Math.sin(a) * 28);
    g.box(mx - 2, 10, mz - 2, mx + 2, 12, mz + 2, mossGreen);
  }
  g.box(cx - 1, 15, cz - 22, cx + 1, 16, cz + 22, 0x38bdf8, 'emissive_lamp');
  g.box(cx - 22, 15, cz - 1, cx + 22, 16, cz + 1, 0x38bdf8, 'emissive_lamp');

  // 5 Splaying Cyan & Amethyst Faceted Crystal Prisms
  stampTiltedHexCrystal(g, cx - 4, 14, cz - 3, 106, 9.2, -0.10, -0.05, [bronze, vDeep, vMid, vTip]);
  stampTiltedHexCrystal(g, cx + 7, 14, cz + 4, 88, 8.0, 0.14, 0.07, [bronze, cDeep, cMid, cTip]);
  stampTiltedHexCrystal(g, cx - 2, 14, cz + 10, 68, 6.5, 0.05, 0.19, [gilt, vDeep, vMid, vTip]);
  stampTiltedHexCrystal(g, cx + 9, 14, cz - 9, 62, 6.2, 0.17, -0.16, [gilt, cDeep, cMid, cTip]);
  stampTiltedHexCrystal(g, cx - 12, 14, cz + 3, 48, 5.4, -0.22, 0.09, [bronze, cDeep, cMid, cTip]);

  return finish(id, g, ctx);
}

// B8. Starlight Refraction Conduit Dais (~0.98m tall -> 130 cells @ 0.0075m)
function buildRefractionConduitDias(id, ctx) {
  const g = grid(88, 134, 88, LAB_PROP_VOXEL_M);
  const cx = 44;
  const cz = 44;
  const granite = paint('ashlar', 0x454b5e);
  const marble = paint('ashlar', 0x7b8399);
  const brass = paint('metal', 0xba8c3c);
  const gilt = paint('metal', 0xebc260);
  const iron = paint('metal', 0x2f3542);
  const lensA = paintCrystalFacet(0x38bdf8);
  const lensB = paintCrystalFacet(0xe0f2fe);

  // Octagonal fluted pedestal & graduated rotatable brass degree dial (y = 0..56)
  stampOctagonalTier(g, cx, cz, 0, 6, 31, granite);
  stampOctagonalTier(g, cx, cz, 7, 12, 24, marble);
  stampOctagonalTier(g, cx, cz, 13, 44, 17, granite);
  stampOctagonalTier(g, cx, cz, 45, 49, 25, marble);
  stampOctagonalTier(g, cx, cz, 50, 54, 28, brass);
  stampOctagonalTier(g, cx, cz, 55, 57, 21, iron);
  for (const [dx, dz] of [[27, 0], [-27, 0], [0, 27], [0, -27], [19, 19], [-19, 19], [19, -19], [-19, -19]]) {
    g.box(cx + dx - 1, 53, cz + dz - 1, cx + dx + 1, 56, cz + dz + 1, dx === 0 || dz === 0 ? 0x38bdf8 : gilt);
  }

  // Twin curved brass gimbal fork arms, toothed elevation gear arc & adjustment axle (y = 57..110)
  for (const s of [-1, 1]) {
    strand(
      g,
      [
        [cx + s * 13, 57, cz],
        [cx + s * 23, 70, cz],
        [cx + s * 25, 92, cz],
        [cx + s * 22, 106, cz],
      ],
      brass,
      2.0
    );
    g.box(cx + s * 20, 95, cz - 3, cx + s * 26, 101, cz + 3, gilt);
  }
  const arcPts = [];
  for (let deg = -45; deg <= 65; deg += 15) {
    const th = (deg * Math.PI) / 180;
    arcPts.push([cx - 25, 98 + 14 * Math.sin(th), cz + 14 * Math.cos(th)]);
  }
  strand(g, arcPts, gilt, 1.2);
  strand(g, [[cx - 25, 98, cz - 12], [cx - 25, 98, cz + 12]], iron, 1);

  // Multi-angle octahedral crystal refractive prism & forward condenser lens
  g.box(cx - 21, 97, cz - 2, cx + 21, 99, cz + 2, iron);
  for (let dy = -22; dy <= 30; dy++) {
    const r = Math.max(1, Math.round(16 * (1 - Math.abs(dy - 2) / 31)));
    const mat = Math.abs(dy) <= 3 ? gilt : dy > 0 ? lensB : lensA;
    const key = Math.abs(dy) <= 3 ? 1 : 'emissive_lamp';
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        if (Math.abs(dx) + Math.abs(dz) <= r + 3) {
          setPainted(g, cx + dx, 99 + dy, cz + dz, mat, key);
        }
      }
    }
  }
  strand(g, [[cx, 56, cz], [cx, 78, cz + 20], [cx, 90, cz + 22]], brass, 1.6);
  const ringPts = [];
  for (let deg = 0; deg <= 360; deg += 20) {
    const th = (deg * Math.PI) / 180;
    ringPts.push([cx + 9 * Math.cos(th), 98 + 9 * Math.sin(th), cz + 22]);
  }
  strand(g, ringPts, gilt, 1.2);
  g.box(cx - 6, 92, cz + 21, cx + 6, 104, cz + 23, lensB, 'emissive_lamp');

  return finish(id, g, ctx);
}

// B9. Astrolabe Brass Calibration Altar (~1.04m tall -> 138 cells @ 0.0075m)
function buildAstrolabeBrassAltar(id, ctx) {
  const g = grid(92, 142, 92, LAB_PROP_VOXEL_M);
  const cx = 46;
  const cz = 46;
  const basalt = paint('ashlar', 0x2f3545);
  const stone = paint('ashlar', 0x566078);
  const silk = paint('silk', 0x243b61);
  const brass = paint('metal', 0xb88938);
  const gilt = paint('metal', 0xf2c65e);
  const copper = paint('metal', 0x9e5a34);
  const amber = paintCrystalFacet(0xfbbf24);

  // Octagonal carved basalt altar column & 4 star-pin corner bollards (y = 0..54)
  stampOctagonalTier(g, cx, cz, 0, 6, 33, basalt);
  stampOctagonalTier(g, cx, cz, 7, 12, 25, stone);
  stampOctagonalTier(g, cx, cz, 13, 44, 17, basalt);
  stampOctagonalTier(g, cx, cz, 45, 51, 24, stone);
  stampOctagonalTier(g, cx, cz, 52, 54, 20, silk);
  for (const [sx, sz] of [[24, 24], [68, 24], [24, 68], [68, 68]]) {
    g.box(sx - 3, 6, sz - 3, sx + 3, 18, sz + 3, stone);
    g.box(sx - 2, 18, sz - 2, sx + 2, 23, sz + 2, gilt);
    g.box(sx - 1, 23, sz - 1, sx + 1, 27, sz + 1, 0x38bdf8, 'emissive_lamp');
  }

  // Meridian brass axle (y = 54..138) & 3 intersecting graduated armillary rings around cy = 96
  const cy = 96;
  g.box(cx - 2, 54, cz - 2, cx + 2, 62, cz + 2, brass);
  g.box(cx - 1, 62, cz - 1, cx + 1, 138, cz + 1, gilt);

  const r1Pts = [];
  const r2Pts = [];
  const r3Pts = [];
  for (let deg = 0; deg <= 360; deg += 15) {
    const th = (deg * Math.PI) / 180;
    r1Pts.push([cx + 31 * Math.cos(th), cy + 31 * Math.sin(th), cz]);
    const ex = 27 * Math.cos(th);
    const ez = 27 * Math.sin(th);
    r2Pts.push([cx + ex, cy + ez * 0.46, cz + ez * 0.88]);
    const ix = 21 * Math.sin(th) * 0.58;
    const iy = 21 * Math.cos(th);
    const iz = 21 * Math.sin(th) * 0.81;
    r3Pts.push([cx + ix, cy + iy, cz + iz]);
  }
  strand(g, r1Pts, brass, 1.5);
  strand(g, r2Pts, copper, 1.3);
  strand(g, r3Pts, gilt, 1.2);
  strand(g, [[cx - 31, cy, cz], [cx + 31, cy, cz]], brass, 1);

  // Radiant faceted amber-gold astral crystal core at center (cy = 96)
  stampTiltedHexCrystal(g, cx, cy - 11, cz, 22, 8.5, 0, 0, [gilt, amber, amber, 0xfef08a]);

  return finish(id, g, ctx);
}

// B10. Floating Stratum Gravity Anchor Stele (~1.08m tall -> 144 cells @ 0.0075m)
function buildLevitationAnchorStele(id, ctx) {
  const g = grid(94, 148, 88, LAB_PROP_VOXEL_M);
  const cx = 47;
  const cz = 44;
  const bedrock = paint('ashlar', 0x262a34);
  const basalt = paint('ashlar', 0x464e61);
  const trimStone = paint('ashlar', 0x6f7a91);
  const iron = paint('metal', 0x2c323d);
  const brass = paint('metal', 0xc29342);
  const gilt = paint('metal', 0xedd074);
  const lapis = paintCrystalFacet(0x0284c7);
  const emerald = paintCrystalFacet(0x10b981);

  g.box(8, 0, 8, 86, 8, 80, bedrock);
  g.box(14, 8, 14, 80, 15, 74, basalt);
  g.box(20, 15, 20, 74, 19, 68, trimStone);

  for (const [x0, x1] of [[24, 37], [57, 70]]) {
    g.box(x0, 19, 28, x1, 114, 60, basalt);
    g.box(x0 - 2, 54, 26, x1 + 2, 59, 62, brass);
    g.box(x0 - 2, 90, 26, x1 + 2, 95, 62, brass);
    const mx = Math.floor((x0 + x1) / 2);
    g.box(mx - 1, 26, 60, mx + 1, 108, 61, lapis, 'emissive_lamp');
    g.box(mx - 1, 26, 27, mx + 1, 108, 28, lapis, 'emissive_lamp');
  }
  g.box(20, 112, 24, 74, 125, 64, trimStone);
  relief(g, 27, 114, 64, 40, 9, gilt);
  for (let py = 0; py <= 19; py++) {
    const hw = Math.max(4, 23 - py);
    const hd = Math.max(4, 15 - Math.floor((py * 2) / 3));
    g.box(cx - hw, 126 + py, cz - hd, cx + hw, 126 + py, cz + hd, py > 14 ? gilt : basalt);
  }

  g.box(37, 72, cz - 3, 57, 77, cz + 3, brass);
  stampTiltedHexCrystal(g, cx, 46, cz, 52, 8.8, 0, 0, [brass, lapis, emerald, 0xa7f3d0]);

  for (const [sx, sz, tx, tz] of [
    [14, 14, 24, 30],
    [80, 14, 70, 30],
    [14, 74, 24, 58],
    [80, 74, 70, 58],
  ]) {
    g.box(sx - 3, 8, sz - 3, sx + 3, 19, sz + 3, brass);
    strand(g, [[sx, 17, sz], [Math.round((sx + tx) / 2), 45, Math.round((sz + tz) / 2)], [tx, 78, tz]], iron, 2.0);
  }

  return finish(id, g, ctx);
}

// B11. Aether Crystal Cryo-Cooling Spring Basin (~0.86m wide -> 115 cells @ 0.0075m)
function buildCrystalCoolingBasin(id, ctx) {
  const g = grid(120, 92, 118, LAB_PROP_VOXEL_M);
  const cx = 60;
  const cz = 59;
  const basalt = paint('ashlar', 0x353e4f);
  const frostStone = paint('ashlar', 0x64748b);
  const rimStone = paint('ashlar', 0x94a3b8);
  const copper = paint('metal', 0xb86f35);
  const brass = paint('metal', 0xd99e4e);
  const springBlue = paintCrystalFacet(0x0ea5e9);
  const iceCyan = paintCrystalFacet(0x7dd3fc);
  const hotOrange = paintCrystalFacet(0xf97316);

  // True 8-sided relief-carved basalt basin bowl (y = 0..36, outer r = 51) & glowing ice-blue spring surface
  stampOctagonalTier(g, cx, cz, 0, 5, 42, basalt);
  stampOctagonalTier(g, cx, cz, 6, 14, 48, frostStone);
  stampOctagonalTier(g, cx, cz, 15, 33, 51, basalt);
  stampOctagonalTier(g, cx, cz, 34, 37, 53, rimStone);

  const innerR = 40;
  const innerCut = Math.round(innerR * 1.42);
  for (let y = 11; y <= 38; y++) {
    for (let dx = -innerR; dx <= innerR; dx++) {
      for (let dz = -innerR; dz <= innerR; dz++) {
        if (Math.abs(dx) + Math.abs(dz) <= innerCut) {
          if (y <= 27) {
            const d = Math.max(Math.abs(dx), Math.abs(dz));
            const wMat = y === 27 && Math.abs(d - 26) <= 2 ? 0xe0f2fe : d < 18 ? iceCyan : springBlue;
            setPainted(g, cx + dx, y, cz + dz, wMat, 'emissive_lamp');
          } else {
            g.clear(cx + dx, y, cz + dz);
          }
        }
      }
    }
  }

  // 4 radial ribbed copper heat-sink fin arrays & bronze drainage spouts clamping the basin rim
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2;
    const ux = Math.round(Math.cos(a));
    const uz = Math.round(Math.sin(a));
    for (const f of [-5, 0, 5]) {
      const px = -uz * f;
      const pz = ux * f;
      strand(
        g,
        [
          [cx + ux * 38 + px, 27, cz + uz * 38 + pz],
          [cx + ux * 54 + px, 39, cz + uz * 54 + pz],
          [cx + ux * 56 + px, 15, cz + uz * 56 + pz],
        ],
        f === 0 ? brass : copper,
        1.5
      );
    }
  }

  // Precipitated ice-cyan crystal buds sprouting around inner spring wall
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + 0.3;
    const bx = Math.round(cx + Math.cos(a) * 30);
    const bz = Math.round(cz + Math.sin(a) * 30);
    stampTiltedHexCrystal(g, bx, 24, bz, 20 + (i % 2) * 7, 3.8, -Math.cos(a) * 0.14, -Math.sin(a) * 0.14, [
      frostStone,
      springBlue,
      iceCyan,
      0xf0f9ff,
    ]);
  }

  // Central immersed mana-core column transitioning from cryo-cyan to superheated crimson-gold (y = 12..86)
  stampTiltedHexCrystal(g, cx, 12, cz, 73, 9.8, 0, 0, [springBlue, iceCyan, hotOrange, 0xfef08a]);
  stampOctagonalTier(g, cx, cz, 50, 54, 12, copper);

  return finish(id, g, ctx);
}

// B12. Rockfall Trigger Pressure Plate (~0.88m wide -> 118 cells @ 0.0075m)
function buildRockfallPressurePlate(id, ctx) {
  const g = grid(122, 42, 118, LAB_PROP_VOXEL_M);
  const cx = 61;
  const cz = 59;
  const darkStone = paint('ashlar', 0x353945);
  const bluestone = paint('ashlar', 0x687082);
  const dustStone = paint('plaster', 0xa8a295);
  const bronze = paint('metal', 0x9e7134);
  const brass = paint('metal', 0xd6a449);
  const iron = paint('metal', 0x262b33);
  const moss = paint('thatch', 0x4a6e46);

  g.box(2, 0, 2, 119, 9, 115, darkStone);
  g.box(4, 9, 4, 117, 20, 113, bluestone);
  g.clearBox(19, 9, 19, 102, 21, 98);
  g.clearBox(44, 11, 3, 78, 21, 21);
  g.clearBox(44, 11, 96, 78, 21, 114);

  for (const [sx, sz] of [[27, 27], [94, 27], [27, 90], [94, 90]]) {
    for (let y = 9; y <= 24; y++) {
      const th = y * 0.85;
      g.ellipsoid(Math.round(sx + 4.5 * Math.cos(th)), y, Math.round(sz + 4.5 * Math.sin(th)), 1.8, 1.2, 1.8, brass);
    }
    g.box(sx - 2, 9, sz - 2, sx + 2, 25, sz + 2, iron);
  }
  lathe(g, cx, 13, [[10, 10], [14, 11]], brass);
  lathe(g, cx, 104, [[10, 10], [14, 11]], brass);
  g.box(cx - 3, 11, 13, cx + 3, 15, 104, bronze);
  g.box(27, 13, cz - 2, 94, 16, cz + 2, iron);

  g.box(15, 20, 15, 42, 21, 19, dustStone);
  g.box(80, 20, 98, 106, 21, 102, dustStone);
  g.ellipsoid(11, 21, 13, 5, 1.5, 4, moss);

  g.box(23, 22, 23, 98, 31, 94, bluestone);
  g.box(27, 31, 27, 94, 35, 90, dustStone);
  strand(g, [[33, 35, 35], [50, 35, 46], [61, 35, 59], [78, 35, 67], [90, 35, 82]], iron, 1.2);
  relief(g, cx - 13, 34, cz - 13, 26, 1, bronze);
  g.box(cx - 6, 34, cz - 6, cx + 6, 37, cz + 6, 0xf59e0b, 'emissive_lamp');

  return finish(id, g, ctx);
}

// B13. Flame-Jet Bronze Beast Head Trap Wall (~0.96m tall -> 128 cells @ 0.0075m)
function buildFirejetBeastWall(id, ctx) {
  const g = grid(108, 132, 96, LAB_PROP_VOXEL_M);
  const cx = 54;
  const sootStone = paint('ashlar', 0x221e1d);
  const wallStone = paint('ashlar', 0x5c5666);
  const pilaster = paint('ashlar', 0x7e778c);
  const redBronze = paint('metal', 0x9c5533);
  const brightBronze = paint('metal', 0xd18845);
  const sootBronze = paint('metal', 0x382822);
  const copperPipe = paint('metal', 0xb86635);
  const ivory = paint('endgrain', 0xead7b0);

  g.box(4, 0, 6, 103, 13, 89, wallStone);
  g.box(19, 12, 44, 88, 14, 86, sootStone);
  g.box(6, 13, 8, 101, 118, 38, wallStone);
  for (const [px0, px1] of [[6, 19], [88, 101]]) {
    g.box(px0, 13, 6, px1, 122, 44, pilaster);
  }
  g.box(4, 116, 6, 103, 128, 46, pilaster);
  relief(g, 23, 101, 38, 61, 11, brightBronze);

  g.ellipsoid(cx, 72, 49, 24, 28, 15, redBronze);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const mx = cx + Math.cos(a) * 23;
    const my = 72 + Math.sin(a) * 25;
    strand(g, [[cx + Math.cos(a) * 15, 72 + Math.sin(a) * 17, 42], [mx, my, 51], [mx * 1.02, my, 44]], brightBronze, 2.8);
  }
  for (const s of [-1, 1]) {
    strand(g, [[cx + s * 13, 90, 53], [cx + s * 22, 102, 45], [cx + s * 26, 111, 38]], brightBronze, 2.4);
    strand(g, [[cx + s * 4, 81, 63], [cx + s * 15, 87, 61]], brightBronze, 2.0);
    g.ellipsoid(cx + s * 10, 80, 62, 2.8, 2, 2, 0xfacc15, 'emissive_lamp');
  }
  g.box(cx - 15, 68, 51, cx + 15, 79, 76, redBronze);
  g.box(cx - 13, 46, 51, cx + 13, 55, 74, redBronze);
  g.clearBox(cx - 10, 55, 55, cx + 10, 68, 78);
  g.box(cx - 11, 54, 53, cx + 11, 69, 59, sootBronze);
  for (const s of [-1, 1]) {
    strand(g, [[cx + s * 8, 69, 72], [cx + s * 8, 60, 73]], ivory, 1.4);
    strand(g, [[cx + s * 7, 54, 70], [cx + s * 7, 60, 71]], ivory, 1.3);
  }
  g.ellipsoid(cx, 61, 61, 6.5, 4.5, 5.5, 0xff5514, 'emissive_lamp');
  g.ellipsoid(cx, 61, 65, 3.8, 2.8, 4.5, 0xfef08a, 'emissive_lamp');

  strand(g, [[cx, 13, 45], [cx, 30, 49], [cx, 46, 55]], copperPipe, 2.8);
  strand(g, [[cx + 3, 24, 49], [cx + 19, 24, 53]], copperPipe, 1.8);
  const wheelPts = [];
  for (let deg = 0; deg <= 360; deg += 20) {
    const th = (deg * Math.PI) / 180;
    wheelPts.push([cx + 20, 24 + 8 * Math.sin(th), 53 + 8 * Math.cos(th)]);
  }
  strand(g, wheelPts, brightBronze, 1.1);
  strand(g, [[cx + 20, 16, 53], [cx + 20, 32, 53]], brightBronze, 1);
  strand(g, [[cx + 20, 24, 45], [cx + 20, 24, 61]], brightBronze, 1);

  return finish(id, g, ctx);
}

// B14. Pendulum Scythe Blade Slot Trap (~1.06m tall -> 142 cells @ 0.0075m)
function buildPendulumBladeSlot(id, ctx) {
  const g = grid(128, 148, 86, LAB_PROP_VOXEL_M);
  const cx = 64;
  const cz = 43;
  const darkStone = paint('ashlar', 0x343947);
  const stone = paint('ashlar', 0x586075);
  const iron = paint('metal', 0x262b36);
  const steelDark = paint('metal', 0x768294);
  const steelEdge = paint('metal', 0xdbe4f0);
  const brass = paint('metal', 0xc4943e);
  const gilt = paint('metal', 0xf2c85b);

  g.box(4, 0, 8, 123, 9, 77, darkStone);
  g.box(8, 9, 12, 119, 21, 73, stone);
  g.clearBox(25, 11, cz - 5, 102, 22, cz + 5);
  g.box(23, 9, cz - 6, 104, 12, cz + 6, iron);
  g.box(27, 21, cz - 8, 100, 21, cz - 6, steelEdge);
  g.box(27, 21, cz + 6, 100, 21, cz + 8, steelEdge);

  for (const [x0, x1] of [[12, 27], [100, 115]]) {
    g.box(x0, 21, 25, x1, 128, 61, stone);
    for (const by of [42, 74, 106]) {
      g.box(x0 - 1, by, 24, x1 + 1, by + 4, 62, iron);
    }
  }
  g.box(10, 120, 23, 117, 136, 63, iron);
  g.box(14, 136, 27, 113, 140, 59, darkStone);

  g.box(cx - 3, 124, 19, cx + 3, 130, 67, brass);
  for (let deg = 0; deg < 360; deg += 12) {
    const th = (deg * Math.PI) / 180;
    const gx = Math.round(cx + 14 * Math.cos(th));
    const gy = Math.round(128 + 14 * Math.sin(th));
    g.box(gx - 1, gy - 1, 63, gx + 1, gy + 1, 67, deg % 36 === 0 ? gilt : brass);
  }
  g.ellipsoid(cx, 128, 68, 4, 4, 2, 0xef4444, 'emissive_lamp');

  strand(g, [[cx, 124, cz], [cx + 7, 80, cz], [cx + 11, 43, cz]], iron, 2.6);
  for (let u = -36; u <= 40; u++) {
    const t = u / 40;
    const bx = cx + 9 + u;
    const arcY = 36 + Math.round(16 * t * t);
    const bladeH = Math.max(4, Math.round(17 * (1 - Math.abs(t) * 0.68)));
    g.box(bx, arcY, cz - 2, bx, arcY + bladeH, cz + 2, steelDark);
    const serration = Math.abs(u) % 6 < 2 ? 3 : 0;
    g.box(bx, arcY - 5 - serration, cz - 1, bx, arcY - 1, cz + 1, steelEdge);
    if (Math.abs(u) % 8 === 0) {
      g.box(bx, arcY + bladeH + 1, cz - 1, bx + 1, arcY + bladeH + 3, cz + 1, brass);
    }
  }

  return finish(id, g, ctx);
}

/* ============================================================================
 * DISPATCH TABLE, MEASURED SPANS & SAFE PART-1 ENTRY UPGRADER
 * ========================================================================== */

const PART1_BUILDERS = Object.freeze({
  c6_lab_boss_bronze_gate: buildBossBronzeGate,
  c6_lab_safehouse_ward_stele: buildSafehouseWardStele,
  c6_lab_campfire_supply_niche: buildCampfireSupplyNiche,
  c6_lab_portcullis_lift_gate: buildPortcullisLiftGate,
  c6_lab_relief_vault_corridor: buildReliefVaultCorridor,
  c6_lab_aether_master_crystal: buildAetherMasterCrystal,
  c6_lab_resonance_sub_cluster: buildResonanceSubCluster,
  c6_lab_refraction_conduit_dias: buildRefractionConduitDias,
  c6_lab_astrolabe_brass_altar: buildAstrolabeBrassAltar,
  c6_lab_levitation_anchor_stele: buildLevitationAnchorStele,
  c6_lab_crystal_cooling_basin: buildCrystalCoolingBasin,
  c6_lab_rockfall_pressure_plate: buildRockfallPressurePlate,
  c6_lab_firejet_beast_wall: buildFirejetBeastWall,
  c6_lab_pendulum_blade_slot: buildPendulumBladeSlot,
});

export const PART1_V3_MEASURED_SPANS = Object.freeze({
  c6_lab_boss_bronze_gate: [172, 176, 120],
  c6_lab_safehouse_ward_stele: [161, 172, 141],
  c6_lab_campfire_supply_niche: [146, 126, 122],
  c6_lab_portcullis_lift_gate: [154, 185, 106],
  c6_lab_relief_vault_corridor: [176, 131, 170],
  c6_lab_aether_master_crystal: [74, 148, 75],
  c6_lab_resonance_sub_cluster: [69, 121, 69],
  c6_lab_refraction_conduit_dias: [63, 130, 63],
  c6_lab_astrolabe_brass_altar: [67, 139, 67],
  c6_lab_levitation_anchor_stele: [79, 146, 73],
  c6_lab_crystal_cooling_basin: [115, 86, 115],
  c6_lab_rockfall_pressure_plate: [118, 38, 114],
  c6_lab_firejet_beast_wall: [100, 129, 84],
  c6_lab_pendulum_blade_slot: [120, 144, 70],
});

let _labV3ScopeSeq = 0;

export function buildLabyrinthPart1V3(id, ctx = {}) {
  const fn = PART1_BUILDERS[id];
  if (!fn) {
    throw new Error(`Unknown Labyrinth Part 1 V3 asset id: ${id}`);
  }
  return fn(id, ctx);
}

function round5(n) {
  return +n.toFixed(5);
}

function buildArchSplitColliders(id, halfW, halfD, minY, topY, doorW, doorH) {
  const wallT = 0.25;
  const halfDoor = round5(doorW * 0.5);
  const mk = (suffix, tag, minX, minYc, minZ, maxX, maxYc, maxZ) =>
    Object.freeze({
      id: `${id}_col_${suffix}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag,
      bounds: Object.freeze({
        min: Object.freeze({ x: round5(minX), y: round5(minYc), z: round5(minZ) }),
        max: Object.freeze({ x: round5(maxX), y: round5(maxYc), z: round5(maxZ) }),
      }),
    });

  return Object.freeze([
    mk('plinth', 'foundation_plinth', -halfW, minY, -halfD, halfW, 0, halfD),
    mk('front_left', 'wall_front_left', -halfW, 0, halfD - wallT, -halfDoor, topY, halfD),
    mk('front_right', 'wall_front_right', halfDoor, 0, halfD - wallT, halfW, topY, halfD),
    mk('front_lintel', 'wall_front_lintel', -halfDoor, doorH, halfD - wallT, halfDoor, topY, halfD),
    mk('west_wall', 'wall_west', -halfW, 0, -halfD, -halfW + wallT, topY, halfD - wallT),
    mk('east_wall', 'wall_east', halfW - wallT, 0, -halfD, halfW, topY, halfD - wallT),
  ]);
}

export function upgradeLabyrinthPart1Entry(entry) {
  if (!PART1_BUILDERS[entry.id]) {
    return entry;
  }

  const isArch = PART1_ARCH_ID_SET.has(entry.id);
  const vs = isArch ? LAB_ARCH_VOXEL_M : LAB_PROP_VOXEL_M;
  const span = PART1_V3_MEASURED_SPANS[entry.id] || (isArch ? [160, 160, 130] : [90, 140, 90]);
  const [w, h, d] = span.map((n) => +(n * vs).toFixed(5));
  const halfW = round5(w / 2);
  const halfD = round5(d / 2);

  const overrides = {
    buildVisual(ctx = {}) {
      if (ctx.contractBudget) return entry.buildVisual(ctx);
      const handle = buildLabyrinthPart1V3(entry.id, ctx);
      if (ctx.scope) {
        _labV3ScopeSeq += 1;
        const handleId = `v3_${entry.id}_${_labV3ScopeSeq}`;
        let tracked = null;
        if (typeof ctx.scope.trackDisposable === 'function') {
          tracked = ctx.scope.trackDisposable(handle.object3D, {
            id: handleId,
            kind: 'mesh',
            category: 'mesh',
          });
        } else if (typeof ctx.scope.track === 'function') {
          tracked = ctx.scope.track(handle.object3D, {
            id: handleId,
            kind: 'mesh',
            category: 'mesh',
          });
        } else if (typeof ctx.scope.onDispose === 'function') {
          const raw = handle.dispose.bind(handle);
          const cancel = ctx.scope.onDispose(raw);
          handle.dispose = () => {
            cancel?.();
            raw();
          };
        }
        if (tracked) {
          const raw = handle.dispose.bind(handle);
          handle.dispose = () => {
            raw();
            const t = tracked;
            tracked = null;
            if (t && !t.disposed && typeof t.dispose === 'function') {
              t.dispose();
            }
          };
        }
      }
      return handle;
    },
  };

  if (isArch) {
    const minY = -SUBMERGED_SHIFT_M;
    const maxY = round5(h - SUBMERGED_SHIFT_M);
    const bounds = Object.freeze({
      min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
      max: Object.freeze({ x: halfW, y: maxY, z: halfD }),
    });
    const baseBm = entry.buildingMeta;
    const doorW = entry.id === 'c6_lab_safehouse_ward_stele' ? 39 / 16 : Math.max(2.0, baseBm.doorClearWidthM);
    const doorH = entry.id === 'c6_lab_safehouse_ward_stele' ? 52 / 16 : Math.max(2.4, baseBm.doorClearHeightM);
    const topWallY = round5(Math.min(maxY, Math.max(doorH + 0.5, maxY * 0.72)));
    const colliders = buildArchSplitColliders(entry.id, halfW, halfD, minY, topWallY, doorW, doorH);
    const f0 = Object.freeze({
      ...baseBm.floors[0],
      bottomY: minY,
      topY: 0,
      y: 0,
      minX: round5(-halfW + 0.5),
      maxX: round5(halfW - 0.5),
      minZ: round5(-halfD + 0.5),
      maxZ: round5(halfD - 0.5),
    });
    const floors =
      entry.id === 'c6_lab_safehouse_ward_stele'
        ? Object.freeze([
            f0,
            Object.freeze({
              ...f0,
              id: f0.id + 1,
              floorId: 1,
              bottomY: 3.375,
              topY: 3.5625,
              y: 3.5625,
            }),
          ])
        : Object.freeze([f0]);
    const portals = Object.freeze(
      baseBm.portals.map((p) =>
        Object.freeze({
          ...p,
          center: Object.freeze({ x: 0, y: round5(doorH * 0.5), z: halfD }),
          width: doorW,
          height: doorH,
          thresholdY: 0,
        })
      )
    );
    Object.assign(overrides, {
      bounds,
      colliders,
      allowSubmergedBelowZero: true,
      buildingMeta: Object.freeze({
        ...baseBm,
        stories: entry.id === 'c6_lab_safehouse_ward_stele' ? 2 : 1,
        doorClearWidthM: doorW,
        doorClearHeightM: doorH,
        floors,
        colliders,
        portals,
      }),
    });
  }

  return upgrade(entry, buildLabyrinthPart1V3, vs, span, overrides);
}
