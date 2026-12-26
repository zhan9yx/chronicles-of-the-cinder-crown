/**
 * Palace Precinct South Portcullis Gate Span (宫城南闸门洞底层跨)
 * Skill 19 Complex Prototype — 8m x 4m x 8m ground-level monumental gatehouse module.
 *
 * Architectural features:
 * - Heavy rusticated granite plinth and warm sandstone ashlar gate piers spanning 8m x 4m x 8m
 * - Through-passage barrel-vaulted archway linking +Z street and -Z precinct_approach portals (4.0m x 3.2m)
 * - Dressed flagstone carriageway with parallel stone wheel ruts and protective pier curbstones
 * - Recessed vertical stone drop-grooves housing a half-raised forged-iron spiked portcullis
 * - Recessed West & East guard alcoves with timber weapon racks, benches, and splayed arrow slits
 * - Ceremonial bronze heraldic shields mounted symmetrically on the outer gate piers
 * - True 3-tier LODs (0.10m / 0.20m / 0.25m) preserving exact 8x4x8m outer envelope
 */

import { paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { wallFrame, steppedPier } from '../../../core/ArchitecturalRelief.js';

const ENTRY_ID = 'cx_palace_precinct_gate';

const COMPLEX_META = Object.freeze({
  planId: 'palace_precinct',
  revision: 1,
  moduleId: 'gate',
  interfaceId: 'gate',
  sizeM: Object.freeze([8, 4, 8]),
  portals: Object.freeze([
    Object.freeze({
      face: '+Z',
      centerM: Object.freeze([0, 1.6, 4]),
      widthM: 4.0,
      heightM: 3.2,
      role: 'street',
    }),
    Object.freeze({
      face: '-Z',
      centerM: Object.freeze([0, 1.6, -4]),
      widthM: 4.0,
      heightM: 3.2,
      role: 'precinct_approach',
    }),
  ]),
  walkSurfaces: Object.freeze(['gate_vault_cobble_road']),
});

function clampVoxel(v, maxIdx) {
  return Math.max(0, Math.min(maxIdx, v));
}

function makeMeterHelpers(g, vs, dimX, dimY, dimZ) {
  const toVX = (mx) => Math.round((mx + 4.0) / vs);
  const toVY = (my) => Math.round(my / vs);
  const toVZ = (mz) => Math.round((mz + 4.0) / vs);

  function boxM(x0, y0, z0, x1, y1, z1, brush, mat = 'ashlar') {
    const vx0 = clampVoxel(toVX(Math.min(x0, x1)), dimX - 1);
    const vx1 = clampVoxel(toVX(Math.max(x0, x1)) - 1, dimX - 1);
    const vy0 = clampVoxel(toVY(Math.min(y0, y1)), dimY - 1);
    const vy1 = clampVoxel(toVY(Math.max(y0, y1)) - 1, dimY - 1);
    const vz0 = clampVoxel(toVZ(Math.min(z0, z1)), dimZ - 1);
    const vz1 = clampVoxel(toVZ(Math.max(z0, z1)) - 1, dimZ - 1);
    if (vx1 < vx0 || vy1 < vy0 || vz1 < vz0) return;
    g.box(vx0, vy0, vz0, vx1, vy1, vz1, brush, mat);
  }

  function clearM(x0, y0, z0, x1, y1, z1) {
    const vx0 = clampVoxel(toVX(Math.min(x0, x1)), dimX - 1);
    const vx1 = clampVoxel(toVX(Math.max(x0, x1)) - 1, dimX - 1);
    const vy0 = clampVoxel(toVY(Math.min(y0, y1)), dimY - 1);
    const vy1 = clampVoxel(toVY(Math.max(y0, y1)) - 1, dimY - 1);
    const vz0 = clampVoxel(toVZ(Math.min(z0, z1)), dimZ - 1);
    const vz1 = clampVoxel(toVZ(Math.max(z0, z1)) - 1, dimZ - 1);
    if (vx1 < vx0 || vy1 < vy0 || vz1 < vz0) return;
    g.clearBox(vx0, vy0, vz0, vx1, vy1, vz1);
  }

  return { boxM, clearM };
}

/**
 * Builds the 8m x 8m granite foundation and flagstone carriageway with parallel
 * carriage wheel ruts and protective stone curbstones.
 */
function buildFlagstoneCarriageway(m, pal, lod) {
  const { boxM } = m;
  const vs = lod === 0 ? 0.1 : 0.2;
  const yRoadTop = 0.2;
  const yPaveBot = Math.max(0.0, yRoadTop - vs);

  // Solid granite foundation slab (y = 0..0.2, flush with court and stair apron on LOD0/1)
  boxM(-4.0, 0.0, -4.0, 4.0, yRoadTop, 4.0, pal.graniteDark, 'stone');

  // Dressed sandstone & slate flagstone roadway on the top road voxel layer
  boxM(-4.0, yPaveBot, -4.0, 4.0, yRoadTop, 4.0, (x, y, z) => {
    const slabX = Math.floor(x / 5);
    const slabZ = Math.floor((z + (slabX & 1) * 2) / 4);
    const seam = x % 5 === 0 || (z + (slabX & 1) * 2) % 4 === 0;
    if (seam) return pal.graniteDark(x, y, z);
    return ((slabX + slabZ) & 1) === 0 ? pal.roadStoneLight(x, y, z) : pal.roadSlate(x, y, z);
  }, 'tile');

  // Two parallel carriage wheel-rut stone tracks running North-South (x = -1.1..-0.75 and +0.75..+1.1)
  boxM(-1.1, yPaveBot, -4.0, -0.75, yRoadTop, 4.0, pal.graniteWorn, 'stone');
  boxM(0.75, yPaveBot, -4.0, 1.1, yRoadTop, 4.0, pal.graniteWorn, 'stone');

  // Protective raised granite wheel-guard curbstones along the base of both gate piers
  boxM(-2.15, yRoadTop, -4.0, -1.95, 0.45, 4.0, pal.graniteMid, 'stone');
  boxM(1.95, yRoadTop, -4.0, 2.15, 0.45, 4.0, pal.graniteMid, 'stone');
  if (lod === 0) {
    // Beveled stone bollards at the +Z street corners of the gate passage
    boxM(-2.1, 0.45, 3.6, -1.9, 0.75, 3.9, pal.graniteDark, 'stone');
    boxM(1.9, 0.45, 3.6, 2.1, 0.75, 3.9, pal.graniteDark, 'stone');
  }
}

/**
 * Builds the monumental granite-and-sandstone gatehouse massing, barrel-vaulted
 * through-passage (4.0m x 3.2m), transverse ribs, voussoir arch rings, and top deck.
 */
function buildVaultedGatehouseMassing(m, pal, lod) {
  const { boxM, clearM } = m;

  // 1. Solid outer masonry block (x = -4..+4, y = 0.2..4.0, z = -4..+4)
  // Lower rusticated dark granite plinth (y = 0.2..1.1)
  boxM(-4.0, 0.2, -4.0, 4.0, 1.1, 4.0, pal.graniteMid, 'stone');
  // Plinth cap molding ledge
  boxM(-4.0, 1.0, -4.0, 4.0, 1.15, 4.0, pal.sandstoneLight, 'ashlar');
  // Mid warm sandstone ashlar body (y = 1.15..3.6) with orthogonal courses
  boxM(-4.0, 1.15, -4.0, 4.0, 3.6, 4.0, pal.sandstoneAshlar, 'ashlar');
  // Side flank stone courses (ZY-aligned so +/-X elevations read crisp running bond)
  boxM(-4.0, 1.15, -3.6, -3.85, 3.6, 3.6, pal.sandstoneSide, 'ashlar');
  boxM(3.85, 1.15, -3.6, 4.0, 3.6, 3.6, pal.sandstoneSide, 'ashlar');
  // Upper stone cornice & stackable dressed-flagstone deck (y = 3.6..4.0)
  boxM(-4.0, 3.6, -4.0, 4.0, 4.0, 4.0, pal.deckSandstone, 'ashlar');
  boxM(-4.0, 3.7, 3.6, 4.0, 4.0, 4.0, pal.sandstoneLight, 'ashlar');
  boxM(-4.0, 3.7, -4.0, 4.0, 4.0, -3.6, pal.sandstoneLight, 'ashlar');

  // Corner rusticated granite quoins at all 4 vertical outer edges
  const quoinCorners = [
    [-4.0, -3.5, -4.0, -3.5],
    [3.5, 4.0, -4.0, -3.5],
    [-4.0, -3.5, 3.5, 4.0],
    [3.5, 4.0, 3.5, 4.0],
  ];
  for (const [x0, x1, z0, z1] of quoinCorners) {
    for (let yq = 1.15; yq < 3.5; yq += 0.6) {
      boxM(x0, yq, z0, x1, yq + 0.3, z1, pal.graniteDark, 'stone');
    }
  }

  // Horizontal granite & sandstone stringcourse belt across all 4 facades (y = 2.0..2.2)
  boxM(-4.0, 2.0, 3.85, 4.0, 2.2, 4.0, pal.sandstoneLight, 'ashlar');
  boxM(-4.0, 2.0, -4.0, 4.0, 2.2, -3.85, pal.sandstoneLight, 'ashlar');
  boxM(-4.0, 2.0, -3.6, -3.85, 2.2, 3.6, pal.sandstoneLight, 'ashlar');
  boxM(3.85, 2.0, -3.6, 4.0, 2.2, 3.6, pal.sandstoneLight, 'ashlar');

  if (lod === 0) {
    // Corbeled cornice dentils along +Z and -Z eaves (y = 3.5..3.7)
    for (let dx = -3.6; dx <= 3.6; dx += 0.6) {
      boxM(dx - 0.1, 3.5, 3.88, dx + 0.1, 3.7, 4.0, pal.graniteDark, 'stone');
      boxM(dx - 0.1, 3.5, -4.0, dx + 0.1, 3.7, -3.88, pal.graniteDark, 'stone');
    }
    // Recessed blind-arch relief bays on +/-X side flanks so side elevations look crafted
    for (const side of [-1, 1]) {
      const fx0 = side < 0 ? -4.0 : 3.88;
      const fx1 = side < 0 ? -3.88 : 4.0;
      for (const [bz0, bz1] of [[-2.6, -0.5], [0.5, 2.6]]) {
        clearM(fx0, 1.25, bz0, fx1, 3.25, bz1);
        boxM(fx0, 1.15, bz0 - 0.1, fx1, 1.3, bz1 + 0.1, pal.sandstoneLight, 'ashlar');
        boxM(fx0, 3.2, bz0 - 0.1, fx1, 3.38, bz1 + 0.1, pal.sandstoneLight, 'ashlar');
      }
      // Subtle plinth weathering & moss seam near ground line on flanks
      boxM(fx0, 0.2, -2.8, fx1, 0.4, -1.8, pal.plinthMoss, 'foliage');
      boxM(fx0, 0.2, 1.8, fx1, 0.4, 2.8, pal.plinthMoss, 'foliage');
    }
  }

  // 2. Carve the main barrel-vaulted North-South gate passage (width 4.0m, height 3.2m)
  const archHalfW = 2.0;
  const springY = 2.0;
  const archRise = 1.45; // Crown at y = 3.45 (clear 3.15m above y=0.3 road)

  // Clear rectangular lower passage completely through +/-Z
  clearM(-archHalfW, 0.2, -4.0, archHalfW, springY, 4.0);

  // Carve smooth vaulted arch ceiling through +/-Z
  const vaultSteps = lod === 0 ? 14 : lod === 1 ? 8 : 6;
  for (let i = 0; i < vaultSteps; i += 1) {
    const t0 = i / vaultSteps;
    const t1 = (i + 1) / vaultSteps;
    const yA = springY + t0 * archRise;
    const yB = springY + t1 * archRise;
    const normY = Math.min(0.98, ((yA + yB) * 0.5 - springY) / archRise);
    const halfW = archHalfW * Math.sqrt(Math.max(0.02, 1 - normY * normY));
    clearM(-halfW, yA, -4.0, halfW, yB, 4.0);
  }

  // 3. Carved voussoir stone arch surround & proud keystones on both +Z and -Z faces
  for (const [zf0, zf1] of [
    [3.75, 4.0],
    [-4.0, -3.75],
  ]) {
    // Impost capitals at arch springing height
    boxM(-2.35, 1.9, zf0, -1.95, 2.2, zf1, pal.sandstoneLight, 'ashlar');
    boxM(1.95, 1.9, zf0, 2.35, 2.2, zf1, pal.sandstoneLight, 'ashlar');
    // Prominent carved keystone at the arch crown
    boxM(-0.3, 3.35, zf0, 0.3, 3.85, zf1, pal.sandstoneLight, 'ashlar');
    if (lod <= 1) {
      // Flanking granite voussoir accent blocks
      boxM(-1.2, 3.15, zf0, -0.7, 3.55, zf1, pal.graniteMid, 'stone');
      boxM(0.7, 3.15, zf0, 1.2, 3.55, zf1, pal.graniteMid, 'stone');
      boxM(-1.85, 2.75, zf0, -1.5, 3.15, zf1, pal.graniteMid, 'stone');
      boxM(1.5, 2.75, zf0, 1.85, 3.15, zf1, pal.graniteMid, 'stone');
    }
  }

  // 4. Interior transverse granite vault ribs reinforcing the passage ceiling
  if (lod <= 1) {
    for (const rz of [-2.2, 0.0]) {
      boxM(-2.15, 0.45, rz - 0.15, -1.98, 2.05, rz + 0.15, pal.graniteDark, 'stone');
      boxM(1.98, 0.45, rz - 0.15, 2.15, 2.05, rz + 0.15, pal.graniteDark, 'stone');
    }
  }
}

/**
 * Carves the vertical stone portcullis drop-grooves and builds the half-raised
 * forged-iron spiked portcullis suspended at z = +2.3..+2.5.
 */
function buildPortcullisAndGrooves(m, pal, lod) {
  const { boxM, clearM } = m;

  // Vertical recessed stone drop-grooves cut into both gate piers (z = 2.2..2.6, 0.30m reveal depth)
  clearM(-2.3, 0.2, 2.25, -1.95, 3.3, 2.55);
  clearM(1.95, 0.2, 2.25, 2.3, 3.3, 2.55);
  // Overhead timber-lined portcullis slot in the vault crown
  boxM(-2.0, 3.45, 2.15, 2.0, 3.65, 2.65, pal.walnutDark, 'timber');

  // Half-raised forged-iron portcullis (bottom spikes hang at y >= 2.05m for >= 1.85m clearance)
  const barCount = lod === 2 ? 5 : 9;
  for (let i = 0; i < barCount; i += 1) {
    const bx = -1.75 + (i / (barCount - 1)) * 3.5;
    const normX = Math.abs(bx) / 2.0;
    const yTop = Math.min(3.45, 2.0 + 1.45 * Math.sqrt(Math.max(0.05, 1 - normX * normX)));
    const yBot = 2.2;
    if (yTop > yBot + 0.15) {
      boxM(bx - 0.06, yBot, 2.34, bx + 0.06, yTop, 2.46, pal.ironPortcullis, 'blackiron');
      if (lod === 0) {
        // Tapered forged-iron lower pike tip
        boxM(bx - 0.04, yBot - 0.15, 2.36, bx + 0.04, yBot, 2.44, pal.ironPortcullis, 'blackiron');
      }
    }
  }

  // Horizontal forged-iron crossbars bracing the portcullis lattice
  const crossYs = lod === 2 ? [2.35, 2.85] : [2.3, 2.75, 3.15];
  for (const cy of crossYs) {
    const normY = Math.max(0, (cy - 2.0) / 1.45);
    const halfSpan = Math.min(2.05, 2.0 * Math.sqrt(Math.max(0.08, 1 - normY * normY)) + 0.1);
    boxM(-halfSpan, cy - 0.06, 2.32, halfSpan, cy + 0.06, 2.48, pal.ironPortcullis, 'blackiron');
  }

  // Bronze/gilded rivet bosses at central portcullis intersections (LOD0/1)
  if (lod <= 1) {
    for (const bx of [-0.88, 0.0, 0.88]) {
      boxM(bx - 0.08, 2.68, 2.3, bx + 0.08, 2.82, 2.5, pal.bronzeTrim, 'bronze');
    }
  }
}

/**
 * Carves the flanking West and East guard alcoves into the thick gate piers,
 * furnishing them with stone benches, walnut weapon racks, and +Z arrow slits.
 */
function buildGuardAlcoves(m, pal, lod) {
  const { boxM, clearM } = m;

  for (const side of [-1, 1]) {
    const xInner = side * 2.0;
    const xOuter = side * 3.5;
    const xMin = Math.min(xInner, xOuter);
    const xMax = Math.max(xInner, xOuter);

    // Interior guard chamber cavity (z = -1.6..+1.4, y = 0.2..2.6)
    clearM(xMin, 0.2, -1.6, xMax, 2.6, 1.4);
    // Arched entry opening connecting alcove to the gate carriageway (z = -0.9..+0.9, y = 0.2..2.3)
    const xDoorMin = side < 0 ? -2.2 : 1.9;
    const xDoorMax = side < 0 ? -1.9 : 2.2;
    clearM(xDoorMin, 0.2, -0.9, xDoorMax, 2.3, 0.9);
    // Stone lintel over the guard alcove doorway
    boxM(xDoorMin, 2.25, -1.0, xDoorMax, 2.45, 1.0, pal.sandstoneLight, 'ashlar');

    // Guard stone bench along the back wall of each alcove
    const bx0 = side < 0 ? -3.45 : 3.05;
    const bx1 = side < 0 ? -3.05 : 3.45;
    boxM(bx0, 0.2, -1.3, bx1, 0.72, 0.2, pal.graniteMid, 'stone');
    // Walnut weapon & shield rack on the South side of the alcove
    boxM(bx0, 0.2, 0.4, bx1, 1.9, 1.2, pal.walnutDark, 'timber');
    if (lod <= 1) {
      // Iron spear/halberd shafts resting in the rack
      boxM(bx0 + 0.1, 0.4, 0.55, bx1 - 0.1, 2.1, 0.7, pal.ironPortcullis, 'steel');
      boxM(bx0 + 0.1, 0.4, 0.9, bx1 - 0.1, 2.1, 1.05, pal.ironPortcullis, 'steel');
    }

    // Defensive arrow-slit embrasure looking out toward the +Z street facade
    const sx = side * 3.0;
    clearM(sx - 0.25, 1.3, 1.4, sx + 0.25, 2.3, 3.3);
    clearM(sx - 0.1, 1.35, 3.3, sx + 0.1, 2.25, 4.0);
  }
}

/**
 * Mounts ceremonial bronze heraldic shields and unlit wrought-iron sconce brackets
 * symmetrically on the +Z street facade and -Z precinct approach piers.
 */
function buildHeraldicShieldsAndSconces(m, pal, lod) {
  const { boxM } = m;

  // 1. Large bronze heraldic shields on the +Z street-facing piers (x = +/-3.0, y = 2.45..3.35)
  for (const sx of [-3.0, 3.0]) {
    // Outer bronze shield rim
    boxM(sx - 0.42, 2.55, 3.85, sx + 0.42, 3.35, 4.0, pal.bronzeTrim, 'bronze');
    // Tapered lower shield point
    boxM(sx - 0.26, 2.38, 3.85, sx + 0.26, 2.55, 4.0, pal.bronzeTrim, 'bronze');
    // Deep crimson royal heraldic field inset
    boxM(sx - 0.3, 2.58, 3.9, sx + 0.3, 3.22, 4.0, pal.royalCrimson, 'silk');
    if (lod <= 1) {
      // Raised central bronze crown boss
      boxM(sx - 0.12, 2.78, 3.92, sx + 0.12, 3.05, 4.0, pal.bronzeTrim, 'bronze');
    }
  }

  // 2. Smaller bronze emblem medallions on the -Z precinct approach piers
  for (const sx of [-3.0, 3.0]) {
    boxM(sx - 0.3, 2.55, -4.0, sx + 0.3, 3.15, -3.88, pal.bronzeTrim, 'bronze');
    if (lod <= 1) {
      boxM(sx - 0.18, 2.67, -4.0, sx + 0.18, 3.03, -3.92, pal.royalCrimson, 'silk');
    }
  }

  // 3. Forged-iron gatehouse sconce brackets & warm brass lantern cages flanking +/-Z archways (LOD0/1)
  if (lod <= 1) {
    for (const sx of [-2.35, 2.35]) {
      // +Z street sconces
      boxM(sx - 0.1, 2.25, 3.85, sx + 0.1, 2.55, 4.0, pal.ironPortcullis, 'blackiron');
      boxM(sx - 0.12, 2.55, 3.82, sx + 0.12, 2.8, 4.0, pal.lanternWarm, 'bronze');
      // -Z precinct sconces
      boxM(sx - 0.1, 2.25, -4.0, sx + 0.1, 2.55, -3.85, pal.ironPortcullis, 'blackiron');
      boxM(sx - 0.12, 2.55, -4.0, sx + 0.12, 2.8, -3.82, pal.lanternWarm, 'bronze');
    }
  }
}

function build(options = {}) {
  const lod = Math.max(0, Math.min(2, Math.round(options?.lod ?? options?.lodLevel ?? 0)));
  // Native 3-tier LODs within VoxelCraftGrid's 0.25m ceiling:
  // LOD0=0.10m (80x40x80), LOD1=0.20m (40x20x40), LOD2=0.25m (32x16x32), exact 8x4x8m span.
  const vs = lod === 0 ? 0.1 : lod === 1 ? 0.2 : 0.25;
  const dimX = Math.round(8.0 / vs);
  const dimY = Math.round(4.0 / vs);
  const dimZ = Math.round(8.0 / vs);

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, { voxelSizeMeters: vs, materialKeys: ['ashlar'] });

  const pal = {
    graniteDark: paint('ashlar', 0x4e4c49, { plane: 'xy', courseH: 3, blockW: 8 }),
    graniteMid: paint('ashlar', 0x6b6863, { plane: 'xy', courseH: 4, blockW: 10 }),
    graniteWorn: paint('tile', 0x575450, { plane: 'xz' }),
    sandstoneAshlar: paint('ashlar', 0xc2aa88, { plane: 'xy', courseH: 4, blockW: 10 }),
    sandstoneSide: paint('ashlar', 0xbca482, { plane: 'zy', courseH: 4, blockW: 10 }),
    deckSandstone: paint('ashlar', 0xc8b596, { plane: 'xz', blockW: 8, blockD: 8 }),
    sandstoneLight: paint('plaster', 0xd9c7a9, { plane: 'xy' }),

    roadStoneLight: paint('tile', 0x998c78, { plane: 'xz' }),
    roadSlate: paint('tile', 0x73716e, { plane: 'xz' }),

    walnutDark: paint('timber', 0x4f321e, { plane: 'xy' }),
    royalCrimson: paint('silk', 0x852026),
    plinthMoss: paint('plaster', 0x4e5c3e, { variance: 0.08 }),

    ironPortcullis: paint('metal', 0x292d33),
    bronzeTrim: paint('metal', 0xc7983e),
    lanternWarm: paint('metal', 0xeec665),
  };

  const m = makeMeterHelpers(g, vs, dimX, dimY, dimZ);

  if (lod === 2) {
    // Lean LOD2 vaulted gatehouse silhouette at 0.25m (32x16x32, exact 8x4x8m, single channel)
    const { boxM, clearM } = m;
    boxM(-4.0, 0.0, -4.0, 4.0, 0.25, 4.0, 0x73716e, 'tile');
    boxM(-4.0, 0.25, -4.0, 4.0, 4.0, 4.0, 0xc2aa88, 'ashlar');
    boxM(-4.0, 0.25, -4.0, 4.0, 1.0, 4.0, 0x6b6863, 'stone');
    boxM(-4.0, 3.5, -4.0, 4.0, 4.0, 4.0, 0xd9c7a9, 'ashlar');
    // Clear +/-Z carriageway tunnel (4.0m wide x 3.0m tall above y = 0.25m road)
    clearM(-2.0, 0.25, -4.0, 2.0, 3.25, 4.0);
    // Stepped portcullis header bar (y >= 2.75m, clear 2.50m)
    boxM(-2.0, 2.75, 2.25, 2.0, 3.25, 2.75, 0x292d33, 'blackiron');
    // Heraldic shield silhouette accents on +Z piers
    boxM(-3.5, 2.5, 3.75, -2.5, 3.25, 4.0, 0x852026, 'silk');
    boxM(2.5, 2.5, 3.75, 3.5, 3.25, 4.0, 0x852026, 'silk');
  } else {
    // 1. Flagstone carriageway with parallel carriage wheel ruts & curbstones
    buildFlagstoneCarriageway(m, pal, lod);

    // 2. Monumental granite & sandstone barrel-vaulted gatehouse (+/-Z portals)
    buildVaultedGatehouseMassing(m, pal, lod);

    // 3. Recessed stone drop-grooves & half-raised forged-iron spiked portcullis
    buildPortcullisAndGrooves(m, pal, lod);

    // 4. Flanking West & East guard alcoves with benches, racks & arrow slits
    buildGuardAlcoves(m, pal, lod);

    // 5. Ceremonial bronze heraldic shields & iron sconce brackets
    buildHeraldicShieldsAndSconces(m, pal, lod);

    // LOD0 portal-safe ArchitecturalRelief pilasters flanking the +/-Z gate portals
    if (lod === 0) {
      const rawFront = wallFrame(g, 'front', 75);
      const rawRear = wallFrame(g, 'rear', 4);
      const frontStamp = (u0, v0, d0, u1, v1, d1, col, mat) => rawFront(u0, v0, d0, u1, v1, d1, col, mat || 'ashlar');
      const rearStamp = (u0, v0, d0, u1, v1, d1, col, mat) => rawRear(u0, v0, d0, u1, v1, d1, col, mat || 'ashlar');
      for (const c of [14, 66]) {
        steppedPier(frontStamp, { center: c, base: 2, spring: 22, half: 2, stone: pal.sandstoneAshlar, trim: pal.sandstoneLight });
        steppedPier(rearStamp, { center: c, base: 2, spring: 22, half: 2, stone: pal.sandstoneAshlar, trim: pal.sandstoneLight });
      }
    }
  }

  options?.inspectGrid?.(g, 'root');

  const handle = buildCraftAssetHandle(ENTRY_ID, g, { lodLevel: 0 });
  handle.groundOffsetY = 0;
  handle.complexMeta = COMPLEX_META;
  handle.kineticParts = [];
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  if (handle.object3D) {
    handle.object3D.name = ENTRY_ID;
  }
  return handle;
}

const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_south_gate_portal',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 2.2 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 3.8 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 1.8 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_north_gate_portal',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: -2.2 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: -3.8 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: -1.8 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_west_guard_bench',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.3, y: 0.2, z: -0.5 }), yaw: -Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -3.2, y: 0.2, z: -0.5 }), yaw: -Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.1, y: 0.2, z: -0.5 }), yaw: Math.PI / 2 }),
  }),
  Object.freeze({
    id: 'sock_east_guard_bench',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.3, y: 0.2, z: -0.5 }), yaw: Math.PI / 2 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 3.2, y: 0.2, z: -0.5 }), yaw: Math.PI / 2 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.1, y: 0.2, z: -0.5 }), yaw: -Math.PI / 2 }),
  }),
]);

const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'south_gate_portal', kind: 'door', socket: 'sock_south_gate_portal', at: Object.freeze([0.0, 0.2, 3.8]) }),
    Object.freeze({ id: 'north_gate_portal', kind: 'door', socket: 'sock_north_gate_portal', at: Object.freeze([0.0, 0.2, -3.8]) }),
    Object.freeze({ id: 'west_guard_bench', kind: 'seat', socket: 'sock_west_guard_bench', at: Object.freeze([-3.2, 0.2, -0.5]) }),
    Object.freeze({ id: 'east_guard_bench', kind: 'seat', socket: 'sock_east_guard_bench', at: Object.freeze([3.2, 0.2, -0.5]) }),
  ]),
});

const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([8, 4, 8]), options: Object.freeze(['gate_vault_plan']) }),
    Object.freeze({ id: 'gate_pier_trim', kind: 'wall', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([2, 2, 0.25]), options: Object.freeze(['sandstone_voussoir', 'granite_rusticated']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'gate_vault_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'gate_vault', floorId: 0, kind: 'gate', x: 0, z: 0, hx: 3.5, hz: 3.5, floorY: 0, ceiling: 3.6 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'target_gate_vault', kind: 'gate', at: Object.freeze([0, 0, 0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'gate_pier_trim', roomId: 'gate_vault' }),
      ]),
    }),
    Object.freeze({ id: 'sandstone_voussoir', kind: 'wall', material: 'sandstone_voussoir' }),
    Object.freeze({ id: 'granite_rusticated', kind: 'wall', material: 'granite_rusticated' }),
  ]),
});

export default Object.freeze({
  id: ENTRY_ID,
  name: '宫城南闸门洞底层跨',
  pack: 'pack_cx_complex_prototypes',
  category: 'complex_prototype',
  groundOffsetY: 0,
  complexMeta: COMPLEX_META,
  interactionSockets,
  atomicSpec,
  roomKit,
  build,
});
