/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/p5f_luthier_steam_rib_bender.js
 * Phase 5 Standalone Pure Hard-Voxel Workshop Machine Module:
 * `c11_mch_luthier_steam_rib_bender` - Luthier Steam Rib-Bending Workbench (制琴蒸木弯台).
 *
 * Pure deterministic hard-surface micro-voxel craft (strictly solid walnut, maple, hammered copper,
 * cast iron, firebrick, and brass; zero fluid, cloth, or foliage channels):
 *  - Heavy mortise-and-tenon walnut & maple luthier workbench grounded at Y = 0.0m, with under-bench
 *    drying shelf holding quarter-sawn maple rib blanks and two half-bent violin rib frames.
 *  - Left-end firebrick & cast-iron boiler stove with 3-sided open grate revealing an incandescent
 *    `8x6x8` `emissive_glow` charcoal firebox core, topped by a riveted red-copper boiler kettle
 *    and arched pressurized copper steam pipe feeding the central chamber.
 *  - Central copper-hooped rectangular wooden steam softening box fitted with an articulated hinged
 *    lid (`steam_box_hinged_lid`, `mode: 'actuator'`, `travel: 'rotate'`, `axis: [1, 0, 0]`).
 *  - Right-end cast-iron figure-8 violin-waist rib mold, heated brass bending horn (`3x3x3` glow
 *    element), and overhead screw-clamp gantry with rotating handwheel (`clamp_screw_handwheel`,
 *    `mode: 'rotate'`, `axis: [0, 1, 0]`, zero double-offset).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mch_luthier_steam_rib_bender';

const VS = 0.02;
const NX = 92;
const NY = 74;
const NZ = 52;
const CX = NX / 2; // 46.0 (symmetric legs/benchtop span x: 2..89 -> center 46.0)
const CZ = NZ / 2; // 26.0 (symmetric legs/benchtop span z: 4..47 -> center 26.0)

const wx = (gx) => +((gx - CX) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - CZ) * VS).toFixed(4);

// Immediate-evaluated surface paints
const WALNUT = paint('timber', 0x543826);
const WALNUT_DARK = paint('timber', 0x3b2619);
const MAPLE_TOP = paint('timber', 0xc9a36b);
const SPRUCE_RIB = paint('timber', 0xe2c898);
const COPPER = paint('metal', 0xb8623b);
const COPPER_DARK = paint('metal', 0x7d3f26);
const CAST_IRON = paint('metal', 0x2c3038);
const BRASS = paint('metal', 0xcfa442);
const FIREBRICK = paint('ashlar', 0x78382c);
const SLATE_BASE = paint('ashlar', 0x3e444e);

const EMISSIVE_GLOW_HEX = 0xff8c36;

const MAT_STONE = 'stone';
const MAT_WOOD = 'wood';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';

const pSet = (g, x, y, z, fn, mat = MAT_WOOD) => {
  if (x < 0 || x >= g.dimX || y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
  const col = typeof fn === 'function' ? fn(x, y, z) : fn;
  if (!col) return;
  g.set(x, y, z, col, mat);
};

const pBox = (g, x0, y0, z0, x1, y1, z1, fn, mat = MAT_WOOD) => {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        const col = typeof fn === 'function' ? fn(x, y, z) : fn;
        if (col) g.set(x, y, z, col, mat);
      }
    }
  }
};

const clearBox = (g, x0, y0, z0, x1, y1, z1) => {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
};

// Sculpted violin figure-8 outline test in local (dx, dz) around mold center
function isInsideViolinShape(dx, dz, scale = 1.0) {
  const x = dx / scale;
  const z = dz / scale;
  // Upper bout (z < -2), lower bout (z > 2), pinched C-bout waist near z = 0
  const upper = Math.hypot(x * 1.15, (z + 6.0) * 1.05) <= 6.2;
  const lower = Math.hypot(x * 0.96, (z - 5.2) * 0.95) <= 7.4;
  const waist = Math.abs(z) <= 5.5 && Math.abs(x) <= 3.8 + 0.12 * z * z;
  return upper || lower || waist;
}

export const spec = Object.freeze({
  id: entryId,
  name: '制琴蒸木弯台',
  nameEn: 'Luthier Steam Rib-Bending Workbench',
  lore: '制琴匠人软化并热弯提琴枫木侧板的专职木工机台。胡桃木与枫木重型案台左端立红铜蒸汽锅炉与耐压输气管，中段置铜箍木质蒸汽熏盒，右端配铸铁琴腰模具、黄铜弯木烫角与螺旋手轮压夹，台下架层叠放风干枫木薄板与半成品琴框。',
  category: 'furnishing',
  domain: 'premises',
  packId: 'pack_c11_artisan_workshops_and_machines',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['station']),
  tags: Object.freeze([
    'artisan_workshop',
    'luthier',
    'steam_bender',
    'woodworking_station',
    'copper_boiler',
    'phase5_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'steam_box_hinged_lid',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 1.15,
    cycleSeconds: 1.6,
  }),
  Object.freeze({
    node: 'clamp_screw_handwheel',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.65,
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  footprintMeters: Object.freeze({ width: 1.76, depth: 0.88, height: 1.48 }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_operator_front',
      role: 'station',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.05, y: 0, z: 0.86 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.05, y: 0.86, z: 0.34 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.05, y: 0, z: 0.96 }) }),
    }),
    Object.freeze({
      id: 'sock_steam_box',
      role: 'control',
      part: 'steam_box_hinged_lid',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.82 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 1.08, z: 0.08 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0, z: 0.92 }) }),
    }),
    Object.freeze({
      id: 'sock_clamp_right',
      role: 'control',
      part: 'clamp_screw_handwheel',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.62, y: 0, z: 0.82 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.62, y: 1.24, z: 0.14 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.62, y: 0, z: 0.92 }) }),
    }),
    Object.freeze({
      id: 'sock_boiler_left',
      role: 'light',
      approachLocal: Object.freeze({ position: Object.freeze({ x: -0.60, y: 0, z: 0.82 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: -0.60, y: 0.96, z: 0.18 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: -0.60, y: 0, z: 0.92 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'station_luthier_bending',
      kind: 'station',
      domain: 'woodworking',
      socket: 'sock_operator_front',
      at: Object.freeze([0.05, 0.86, 0.0]),
    }),
    Object.freeze({
      id: 'control_steam_box_lid',
      kind: 'control',
      socket: 'sock_steam_box',
      node: 'steam_box_hinged_lid',
      at: Object.freeze([wx(46), wy(54), wz(12)]),
    }),
    Object.freeze({
      id: 'control_clamp_handwheel',
      kind: 'control',
      socket: 'sock_clamp_right',
      node: 'clamp_screw_handwheel',
      at: Object.freeze([wx(77), wy(61), wz(33)]),
    }),
    Object.freeze({
      id: 'light_boiler_firebox',
      kind: 'light',
      socket: 'sock_boiler_left',
      at: Object.freeze([wx(16), wy(49), wz(26)]),
    }),
  ]),
});

function buildBenchGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });

  // 1. Heavy Mortise-and-Tenon Walnut Workbench Legs & Stretchers (x: 2..89, z: 4..47, y: 0..37)
  // Six stout legs (4 corners + 2 center supports under the heavy boiler/steam box)
  for (const lx of [3, 33, 83]) {
    for (const lz of [5, 41]) {
      pBox(g, lx, 0, lz, lx + 5, 37, lz + 5, WALNUT, MAT_WOOD);
      // Cast-iron leveling foot shoes at y=0..2
      pBox(g, lx - 1, 0, lz - 1, lx + 6, 2, lz + 6, CAST_IRON, MAT_METAL);
    }
  }
  // End & mid cross-stretchers (y: 10..13) + long front/back apron rails (y: 32..37)
  for (const lx of [3, 33, 83]) {
    pBox(g, lx + 1, 10, 10, lx + 4, 13, 41, WALNUT_DARK, MAT_WOOD);
  }
  pBox(g, 8, 10, 6, 83, 13, 9, WALNUT, MAT_WOOD);
  pBox(g, 8, 10, 42, 83, 13, 45, WALNUT, MAT_WOOD);
  pBox(g, 8, 32, 6, 83, 37, 9, WALNUT_DARK, MAT_WOOD);
  pBox(g, 8, 32, 42, 83, 37, 45, WALNUT_DARK, MAT_WOOD);

  // Lower Walnut Slatted Drying Shelf (y: 14..15, x: 6..85, z: 8..43)
  pBox(g, 6, 14, 8, 85, 15, 43, (x, y, z) => (z % 5 === 0 ? WALNUT_DARK(x, y, z) : WALNUT(x, y, z)), MAT_WOOD);

  // Under-Bench Shelf Contents:
  // Left bay (x: 11..29): Stacked split kiln firewood billets & brass ash-scoop
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      const bz = 14 + col * 6 + (row % 2);
      pBox(g, 11, 16 + row * 4, bz, 28, 19 + row * 4, bz + 4, (row + col) % 2 === 0 ? WALNUT : WALNUT_DARK, MAT_WOOD);
    }
  }
  // Right bay (x: 41..80): Stacked quarter-sawn maple thin rib blanks + two half-bent violin side frames
  // Stack of thin maple rib blanks with drying cleats (x: 41..62, z: 12..25)
  for (let layer = 0; layer < 4; layer += 1) {
    const by = 16 + layer * 3;
    pBox(g, 43, by, 13, 44, by, 24, WALNUT_DARK, MAT_WOOD);
    pBox(g, 58, by, 13, 59, by, 24, WALNUT_DARK, MAT_WOOD);
    pBox(g, 41, by + 1, 12, 61, by + 2, 25, SPRUCE_RIB, MAT_WOOD);
  }
  // Two sculpted half-bent violin figure-8 rib frames resting on lower shelf (x: 64..82, z: 14..40)
  for (const [fcx, fcz, fy] of [[73, 27, 16], [52, 34, 16]]) {
    for (let dz = -11; dz <= 11; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const outer = isInsideViolinShape(dx, dz, 0.85);
        const inner = isInsideViolinShape(dx, dz, 0.68);
        if (outer && !inner) {
          pBox(g, fcx + dx, fy, fcz + dz, fcx + dx, fy + 4, fcz + dz, SPRUCE_RIB, MAT_WOOD);
        }
      }
    }
  }

  // 2. Thick Butcher-Block Blonde Maple Benchtop (x: 2..89, y: 38..41, z: 4..47)
  pBox(g, 2, 38, 4, 89, 41, 47, MAPLE_TOP, MAT_WOOD);
  // Walnut end-caps & rear raised tool lip
  pBox(g, 2, 38, 4, 4, 41, 47, WALNUT, MAT_WOOD);
  pBox(g, 87, 38, 4, 89, 41, 47, WALNUT, MAT_WOOD);
  pBox(g, 2, 42, 4, 89, 44, 6, WALNUT_DARK, MAT_WOOD);
  // Front edge bench-dog holes & brass vise screw detail
  for (const dx of [38, 48, 58, 68]) {
    clearBox(g, dx, 41, 44, dx + 1, 41, 45);
  }

  // 3. Left End (x: 5..28): Firebrick Hearth, Cast-Iron Firebox Stove & Red-Copper Steam Boiler
  // Heatproof slate hearth pad on benchtop
  pBox(g, 5, 42, 12, 28, 43, 40, SLATE_BASE, MAT_STONE);
  // Refractory firebrick & cast-iron cylindrical firebox base (centered x=16, z=26, y: 44..55)
  for (let y = 44; y <= 55; y += 1) {
    for (let z = 16; z <= 36; z += 1) {
      for (let x = 6; x <= 26; x += 1) {
        const r = Math.hypot(x - 16, z - 26);
        if (r <= 9.5 && r >= 6.8) {
          const isGrateBand = y >= 46 && y <= 52;
          const isFrontOpen = isGrateBand && z >= 31 && Math.abs(x - 16) <= 4;
          const isBackOpen = isGrateBand && z <= 21 && Math.abs(x - 16) <= 4;
          const isLeftOpen = isGrateBand && x <= 11 && Math.abs(z - 26) <= 4;
          if (isFrontOpen || isBackOpen || isLeftOpen) {
            // Vertical iron grate bars every 2 voxels so glowing coals shine clearly through!
            if ((x + z) % 3 === 0) pSet(g, x, y, z, CAST_IRON, MAT_METAL);
          } else {
            pSet(g, x, y, z, y === 44 || y === 55 ? CAST_IRON : FIREBRICK, y === 44 || y === 55 ? MAT_METAL : MAT_STONE);
          }
        }
      }
    }
  }
  // Incandescent charcoal core inside firebox (8x6x8 emissive_glow visible front, back, and left!)
  pBox(g, 12, 46, 22, 20, 51, 30, EMISSIVE_GLOW_HEX, MAT_GLOW);

  // Riveted Red-Copper Dome Boiler Kettle (y: 56..68, centered x=16, z=26)
  for (let y = 56; y <= 68; y += 1) {
    const dy = Math.max(0, y - 62);
    const maxR = y <= 62 ? 8.8 : Math.sqrt(Math.max(0, 78 - dy * dy * 2.1));
    for (let z = 17; z <= 35; z += 1) {
      for (let x = 7; x <= 25; x += 1) {
        const r = Math.hypot(x - 16, z - 26);
        if (r <= maxR) {
          const isBand = y === 56 || y === 62;
          pSet(g, x, y, z, isBand ? BRASS : (y === 57 ? COPPER_DARK : COPPER), MAT_METAL);
        }
      }
    }
  }
  // Brass steam pressure gauge on front of boiler (x: 15..17, y: 58..61, z: 35..36)
  pBox(g, 15, 58, 35, 17, 61, 36, BRASS, MAT_METAL);
  pSet(g, 16, 59, 36, MAPLE_TOP, MAT_WOOD);

  // Curved Pressurized Copper Steam Pipe rising from boiler dome (x=16, y=68) -> right to steam box (x=36, y=52)
  pBox(g, 15, 68, 25, 17, 72, 27, COPPER, MAT_METAL);
  pBox(g, 16, 70, 25, 36, 72, 27, COPPER, MAT_METAL);
  pBox(g, 34, 52, 25, 36, 71, 27, COPPER, MAT_METAL);
  // Brass shutoff valve wheel on steam pipe elbow
  pBox(g, 25, 72, 24, 27, 73, 28, BRASS, MAT_METAL);
  pBox(g, 33, 52, 24, 37, 54, 28, BRASS, MAT_METAL);

  // 4. Central Copper-Hooped Rectangular Wooden Steam Softening Box (x: 32..60, y: 42..53, z: 12..34)
  // Raised wooden cradle feet
  pBox(g, 34, 42, 13, 37, 43, 33, WALNUT_DARK, MAT_WOOD);
  pBox(g, 55, 42, 13, 58, 43, 33, WALNUT_DARK, MAT_WOOD);
  // Steam box shell (open top cavity for hinged lid `steam_box_hinged_lid`)
  pBox(g, 32, 44, 12, 60, 53, 34, WALNUT, MAT_WOOD);
  clearBox(g, 35, 46, 15, 57, 53, 31);
  // Interior wooden steam slats & maple rib strip being steamed
  for (const sx of [38, 44, 50, 55]) {
    pBox(g, sx, 46, 15, sx + 1, 46, 31, WALNUT_DARK, MAT_WOOD);
  }
  pBox(g, 36, 47, 21, 56, 48, 25, SPRUCE_RIB, MAT_WOOD);
  // Three external copper clamping hoops around steam box
  for (const hx of [35, 46, 57]) {
    pBox(g, hx, 44, 11, hx + 1, 53, 12, COPPER, MAT_METAL);
    pBox(g, hx, 44, 34, hx + 1, 53, 35, COPPER, MAT_METAL);
  }
  // Rear brass hinge knuckles at z = 12, y = 53
  for (const kx of [37, 54]) {
    pBox(g, kx, 53, 11, kx + 2, 54, 13, BRASS, MAT_METAL);
  }

  // 5. Right End (x: 62..87): Heated Brass Bending Horn, Cast-Iron Violin Mold & Screw-Clamp Gantry
  // Heated teardrop brass rib-bending iron (x: 64..70, y: 42..56, z: 11..19)
  pBox(g, 64, 42, 11, 70, 44, 19, CAST_IRON, MAT_METAL);
  // Glowing 3x3x3 heating core visible inside open iron base collar (illuminates right side at night!)
  pBox(g, 66, 45, 14, 68, 47, 16, EMISSIVE_GLOW_HEX, MAT_GLOW);
  for (const [cx, cz] of [[65, 13], [69, 13], [65, 17], [69, 17]]) {
    pBox(g, cx, 45, cz, cx, 47, cz, CAST_IRON, MAT_METAL);
  }
  // Sculpted brass teardrop bending horn above heating collar (y: 48..56)
  for (let y = 48; y <= 56; y += 1) {
    for (let z = 12; z <= 18; z += 1) {
      for (let x = 65; x <= 69; x += 1) {
        if (Math.hypot((x - 67) * 1.1, (z - 15) * 0.85) <= 2.7) {
          pSet(g, x, y, z, BRASS, MAT_METAL);
        }
      }
    }
  }

  // Cast-iron figure-8 violin-waist rib mold (centered x=77, z=33, y: 42..52)
  for (let dz = -12; dz <= 12; dz += 1) {
    for (let dx = -8; dx <= 8; dx += 1) {
      if (isInsideViolinShape(dx, dz, 1.0)) {
        const isEdge = !isInsideViolinShape(dx, dz, 0.86);
        pBox(g, 77 + dx, 42, 33 + dz, 77 + dx, 50, 33 + dz, isEdge ? SPRUCE_RIB : CAST_IRON, isEdge ? MAT_WOOD : MAT_METAL);
      }
    }
  }
  // Overhead walnut & iron screw-clamp gantry straddling the violin mold waist (x: 68..86, z: 31..35)
  pBox(g, 68, 42, 31, 70, 58, 35, WALNUT_DARK, MAT_WOOD);
  pBox(g, 84, 42, 31, 86, 58, 35, WALNUT_DARK, MAT_WOOD);
  pBox(g, 68, 56, 31, 86, 59, 35, WALNUT, MAT_WOOD);
  // Central brass nut collar & vertical threaded iron screw shaft rising to kinetic handwheel at y=61
  pBox(g, 75, 55, 31, 79, 60, 35, BRASS, MAT_METAL);
  pBox(g, 76, 51, 32, 78, 60, 34, CAST_IRON, MAT_METAL);

  return g;
}

function makeKineticChild(name, gridObj, worldPos, lodStep) {
  const meshed = gridObj.meshWithBakedAO({
    lodStep,
    aoStrength: 0.85,
    heightGroundShade: 0.04,
    pivotOrigin: 'feet_bottom_center',
  });
  const buffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_WOOD;
    return { ...b, name: mk, materialKey: mk };
  });
  return {
    isObject3D: true,
    isBone: true,
    type: 'Group',
    name,
    position: { x: worldPos.x, y: worldPos.y, z: worldPos.z },
    pivot: [0, 0, 0],
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    stats: meshed.stats,
    children: [],
  };
}

function buildSteamLidChild(lodStep) {
  // Rectangular copper-strapped hinged wooden lid (29 x 5 x 23 voxels)
  // Placed centered over steam box (x=46, z=23, y=54), localMinY = 0
  const g = new VoxelCraftGrid(29, 5, 23, { voxelSizeMeters: VS });
  pBox(g, 0, 0, 0, 28, 2, 22, WALNUT, MAT_WOOD);
  // Copper clamping straps & front brass lift handle
  for (const sx of [3, 14, 25]) {
    pBox(g, sx, 0, 0, sx + 1, 3, 22, COPPER, MAT_METAL);
  }
  pBox(g, 11, 3, 18, 17, 4, 20, BRASS, MAT_METAL);
  return makeKineticChild(
    'steam_box_hinged_lid',
    g,
    { x: wx(46), y: wy(54), z: wz(23) },
    lodStep
  );
}

function buildHandwheelChild(lodStep) {
  // Cast-iron & brass spoke handwheel (13 x 5 x 13 voxels), localMinY = 0
  // Placed atop clamp leadscrew at x=77, y=61, z=33
  const g = new VoxelCraftGrid(13, 5, 13, { voxelSizeMeters: VS });
  // Center hub
  pBox(g, 5, 0, 5, 7, 3, 7, BRASS, MAT_METAL);
  // Four spokes
  pBox(g, 1, 1, 6, 11, 2, 6, CAST_IRON, MAT_METAL);
  pBox(g, 6, 1, 1, 6, 2, 11, CAST_IRON, MAT_METAL);
  // Circular outer rim
  for (let z = 0; z < 13; z += 1) {
    for (let x = 0; x < 13; x += 1) {
      const r = Math.hypot(x - 6, z - 6);
      if (r >= 4.4 && r <= 5.8) {
        pBox(g, x, 1, z, x, 2, z, CAST_IRON, MAT_METAL);
      }
    }
  }
  // Wooden crank knob on rim
  pBox(g, 10, 3, 5, 11, 4, 7, MAPLE_TOP, MAT_WOOD);
  return makeKineticChild(
    'clamp_screw_handwheel',
    g,
    { x: wx(77), y: wy(61), z: wz(33) },
    lodStep
  );
}

export function build(id = entryId, ctx = {}) {
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildBenchGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.92,
    heightGroundShade: 0.06,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_WOOD;
    return { ...b, name: mk, materialKey: mk };
  });

  const children = [
    buildSteamLidChild(lodStep),
    buildHandwheelChild(lodStep),
  ];

  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: `${id}_p5_root`,
    assetId: id,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    buffers: rootBuffers,
    stats: meshed.stats,
    children,
  };

  const allNodes = [object3D, ...children];
  let vertexCount = 0;
  let drawCalls = 0;
  for (const node of allNodes) {
    if (node?.stats && Number.isFinite(node.stats.vertexCount) && Number.isFinite(node.stats.drawCalls)) {
      vertexCount += node.stats.vertexCount;
      drawCalls += node.stats.drawCalls;
    } else {
      const bufs = node?.buffers ?? [];
      drawCalls += bufs.length;
      for (const buf of bufs) {
        if (buf?.positions?.length) vertexCount += Math.floor(buf.positions.length / 3);
      }
    }
  }

  return {
    id,
    entryId: id,
    craftTier: 'v3_mastercraft',
    lod,
    groundOffsetY: 0,
    bounds: meshed.bounds,
    stats: {
      voxelSizeMeters: VS * lodStep,
      vertexCount,
      drawCalls,
    },
    spec,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    object3D,
    dispose() {},
  };
}

export default {
  entryId,
  spec,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
};
