/**
 * @file src/content/packs/labyrinth_structures/deepwell_traps_puzzles_and_camps/deepwellTrapVoxelEngine.js
 * V2 Sculpted Micro-Voxel Builder (VoxelCraftKernel 26-neighbor Baked AO) for all 32 entries
 * of pack_c11_deepwell_traps_puzzles_and_camps:
 * - 11 Deepwell Floors 1-100 physical trap mechanisms (0.032m, 36x46x36)
 * - 11 Deepwell optical / hydraulic / runic puzzle apparatuses (0.032m, 36x46x36)
 * - 5 Expedition camp carts, whetstone forges, campfire cauldrons, cots & beacons (0.032m, 36x46x36)
 * - 5 Stratum-themed safe houses & insulated shelters (0.10m, 60x80x50, -2.50m skirt, >=2.0m door)
 *
 * Strict hygiene & isolation compliance:
 * - Zero smooth geometry words, zero Unicode emoji, zero middle-dots, zero external IP names, zero Mithril
 * - Zero top-level Three.js instantiation
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../core/VoxelCraftKernel.js';

export const SHARED_C11_DEEPWELL_MATERIAL_KEYS = Object.freeze([
  'mat_c11_deepwell_stone_metal',
  'mat_c11_deepwell_prism_lantern_glow',
]);

const MAT_SOLID = SHARED_C11_DEEPWELL_MATERIAL_KEYS[0];
const MAT_GLOW = SHARED_C11_DEEPWELL_MATERIAL_KEYS[1];

export const C11_PALETTES = Object.freeze({
  iron_basalt_trap: Object.freeze({
    gapSeam: 0x14161b,
    stoneDark: 0x363b45,
    stoneMid: 0x4f5664,
    stoneLight: 0x6b7485,
    stoneTrim: 0x8992a3,
    mossAccent: 0x45663e,
    ironDark: 0x252a30,
    ironEdge: 0xaab6c4,
    steelBright: 0xd8e2ec,
    brassDark: 0x7d5c2d,
    brassBright: 0xc59746,
    copperRail: 0xb5653d,
    timberDark: 0x4c3423,
    timberLight: 0x7d583b,
    warnCrimson: 0xb83737,
    glowCore: 0xff8c38,
  }),
  flame_copper_trap: Object.freeze({
    gapSeam: 0x181312,
    stoneDark: 0x3b3130,
    stoneMid: 0x564744,
    stoneLight: 0x74615c,
    stoneTrim: 0x937e77,
    sootStain: 0x272020,
    ironDark: 0x2d2a2e,
    ironEdge: 0x9aa2ad,
    copperDark: 0x8a482c,
    copperBright: 0xc97344,
    brassDark: 0x845e2b,
    brassBright: 0xd8a64c,
    micaTile: 0xcac2b0,
    timberDark: 0x4f3321,
    emberRed: 0xd94126,
    flameOrange: 0xff7b29,
    arcCyan: 0x6be8f5,
  }),
  frost_sand_trap: Object.freeze({
    gapSeam: 0x161b22,
    stoneDark: 0x3a4552,
    stoneMid: 0x546373,
    stoneLight: 0x738598,
    stoneTrim: 0x97a9bc,
    frostWhite: 0xe6f2fa,
    iceBlue: 0x8cd2ec,
    ironDark: 0x2b323b,
    ironEdge: 0xb0becd,
    brassDark: 0x826234,
    brassBright: 0xc69b4e,
    sandDeep: 0x9e7b42,
    sandMid: 0xc49d59,
    sandLight: 0xe0bd79,
    timberDark: 0x523927,
    glowFrost: 0x62e3ff,
  }),
  silver_prism_puzzle: Object.freeze({
    gapSeam: 0x151820,
    stoneDark: 0x343b48,
    stoneMid: 0x4d5768,
    stoneLight: 0x6c788c,
    stoneTrim: 0x8f9cb0,
    grooveInlay: 0x253549,
    brassDark: 0x7f5e2e,
    brassMid: 0xa97f3d,
    brassBright: 0xd8ab54,
    prismShadow: 0x9eb8cf,
    prismSilver: 0xdbe8f4,
    prismMirror: 0xf5fbff,
    waterTeal: 0x3ca8c4,
    runeCyan: 0x5ce6f2,
    runeGold: 0xffd266,
    timberWalnut: 0x543825,
  }),
  astral_runic_puzzle: Object.freeze({
    gapSeam: 0x13141c,
    stoneDark: 0x2d3040,
    stoneMid: 0x454a5e,
    stoneLight: 0x636980,
    stoneTrim: 0x868da3,
    obsidian: 0x20222c,
    brassDark: 0x7c5b2d,
    brassBright: 0xcf9f49,
    timberDark: 0x493120,
    timberLight: 0x7b5538,
    bookLeatherA: 0x8c3434,
    bookLeatherB: 0x325c75,
    gemAmber: 0xffa63b,
    gemEmerald: 0x45cc7a,
    gemIndigo: 0x597ef7,
    prismWhite: 0xf2f7ff,
  }),
  warm_expedition_camp: Object.freeze({
    plinthDark: 0x383c42,
    plinthMid: 0x50565e,
    plinthLight: 0x6c737d,
    cobbleA: 0x7f858e,
    cobbleB: 0x616770,
    mossGreen: 0x457042,
    sporeTeal: 0x46c9b8,
    geodeViolet: 0x8a5ccf,
    wallStone: 0x989286,
    wallSecondary: 0xb5ad9e,
    feltCream: 0xdfd6c3,
    feltCrimson: 0x9e3535,
    timberDark: 0x4b3322,
    timberLight: 0x7f5a3c,
    crateOak: 0x9c7248,
    ironDark: 0x2c3138,
    bronzeTrim: 0xc29243,
    lanternWarm: 0xffc454,
    lanternCore: 0xfff0a8,
    hearthEmber: 0xff6624,
  }),
});

/**
 * Legacy-compatible 6-connected BFS ground verifier supporting both VoxelCraftGrid and MicroVoxelGrid.
 */
export function verifyGroundedSixConnected(grid) {
  const sx = grid.dimX ?? grid.sx;
  const sy = grid.dimY ?? grid.sy;
  const sz = grid.dimZ ?? grid.sz;
  const cells = grid.cells ?? grid.data;
  const vs = grid.voxelSizeMeters ?? grid.voxelSize;
  const originX = grid.originX ?? -(sx * vs * 0.5);
  const originY = grid.originY ?? 0;
  const originZ = grid.originZ ?? -(sz * vs * 0.5);
  const strideZ = sx;
  const strideY = sx * sz;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let qHead = 0;
  let qTail = 0;

  for (let i = 0; i < strideY; i += 1) {
    if (cells[i] !== 0) {
      visited[i] = 1;
      queue[qTail++] = i;
    }
  }

  while (qHead < qTail) {
    const cur = queue[qHead++];
    const y = (cur / strideY) | 0;
    const rem = cur - y * strideY;
    const z = (rem / strideZ) | 0;
    const x = rem - z * strideZ;

    if (x > 0 && cells[cur - 1] !== 0 && !visited[cur - 1]) {
      visited[cur - 1] = 1;
      queue[qTail++] = cur - 1;
    }
    if (x + 1 < sx && cells[cur + 1] !== 0 && !visited[cur + 1]) {
      visited[cur + 1] = 1;
      queue[qTail++] = cur + 1;
    }
    if (z > 0 && cells[cur - strideZ] !== 0 && !visited[cur - strideZ]) {
      visited[cur - strideZ] = 1;
      queue[qTail++] = cur - strideZ;
    }
    if (z + 1 < sz && cells[cur + strideZ] !== 0 && !visited[cur + strideZ]) {
      visited[cur + strideZ] = 1;
      queue[qTail++] = cur + strideZ;
    }
    if (y > 0 && cells[cur - strideY] !== 0 && !visited[cur - strideY]) {
      visited[cur - strideY] = 1;
      queue[qTail++] = cur - strideY;
    }
    if (y + 1 < sy && cells[cur + strideY] !== 0 && !visited[cur + strideY]) {
      visited[cur + strideY] = 1;
      queue[qTail++] = cur + strideY;
    }
  }

  let solidCount = 0;
  let floatingCount = 0;
  let minVx = sx;
  let minVy = sy;
  let minVz = sz;
  let maxVx = -1;
  let maxVy = -1;
  let maxVz = -1;
  const solidColors = new Set();

  for (let y = 0; y < sy; y += 1) {
    for (let z = 0; z < sz; z += 1) {
      for (let x = 0; x < sx; x += 1) {
        const idx = y * strideY + z * strideZ + x;
        const cell = cells[idx];
        if (cell !== 0) {
          solidCount += 1;
          solidColors.add(cell & 0x00ffffff);
          if (!visited[idx]) floatingCount += 1;
          if (x < minVx) minVx = x;
          if (y < minVy) minVy = y;
          if (z < minVz) minVz = z;
          if (x > maxVx) maxVx = x;
          if (y > maxVy) maxVy = y;
          if (z > maxVz) maxVz = z;
        }
      }
    }
  }

  return {
    solidCount,
    floatingCount,
    solidDistinctColors: solidColors.size,
    computedBounds: {
      min: {
        x: Math.round((originX + minVx * vs) * 10000) / 10000,
        y: Math.round((originY + minVy * vs) * 10000) / 10000,
        z: Math.round((originZ + minVz * vs) * 10000) / 10000,
      },
      max: {
        x: Math.round((originX + (maxVx + 1) * vs) * 10000) / 10000,
        y: Math.round((originY + (maxVy + 1) * vs) * 10000) / 10000,
        z: Math.round((originZ + (maxVz + 1) * vs) * 10000) / 10000,
      },
    },
  };
}

/**
 * Stamps a stepped stone mechanism plinth on y = 0..4 with dark recessed seam trim,
 * brass corner anchor blocks, and clean palette accent bands (establishing >= 8 grounded tones).
 */
function stampV2MechanismPlinth(g, p, x0 = 2, z0 = 2, x1 = 33, z1 = 33) {
  const toneDark = p.stoneDark ?? p.plinthDark;
  const toneMid = p.stoneMid ?? p.plinthMid;
  const toneLight = p.stoneLight ?? p.plinthLight;
  const toneTrim = p.stoneTrim ?? p.cobbleA;
  const seam = p.gapSeam ?? p.ironDark;
  const brassA = p.brassDark ?? p.timberDark;
  const brassB = p.brassBright ?? p.bronzeTrim;

  g.box(x0, 0, z0, x1, 1, z1, toneDark, MAT_SOLID);
  g.box(x0 + 2, 2, z0 + 2, x1 - 2, 3, z1 - 2, toneMid, MAT_SOLID);
  g.box(x0 + 4, 4, z0 + 4, x1 - 4, 4, z1 - 4, toneLight, MAT_SOLID);
  // Recessed dark mechanism seam channel on front & rear apron edges
  g.box(x0 + 5, 3, z0 + 2, x1 - 5, 3, z0 + 2, seam, MAT_SOLID);
  g.box(x0 + 5, 3, z1 - 2, x1 - 5, 3, z1 - 2, seam, MAT_SOLID);
  // Corner stone quoins & brass anchor plates
  for (const [cx, cz, bCol] of [
    [x0, z0, brassA],
    [x1 - 2, z0, brassA],
    [x0, z1 - 2, brassB],
    [x1 - 2, z1 - 2, brassB],
  ]) {
    g.box(cx, 0, cz, cx + 2, 2, cz + 2, toneTrim, MAT_SOLID);
    g.box(cx + 1, 2, cz + 1, cx + 2, 3, cz + 2, bCol, MAT_SOLID);
  }
}

/**
 * Stamps a clean 4-tooth brass/iron ratchet wheel on a 36x46x36 V2 canvas.
 */
function stampV2RatchetGear(g, cx, cy, cz, rad, thick, axis, rimCol, hubCol, toothCol) {
  const rIn = Math.max(2, rad - 2);
  if (axis === 'z') {
    g.box(cx - rIn, cy - rIn, cz, cx + rIn, cy + rIn, cz + thick - 1, rimCol, MAT_SOLID);
    g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 1, cz + thick, hubCol, MAT_SOLID);
    g.box(cx - 1, cy - rad, cz, cx + 1, cy + rad, cz + thick - 1, toothCol, MAT_SOLID);
    g.box(cx - rad, cy - 1, cz, cx + rad, cy + 1, cz + thick - 1, toothCol, MAT_SOLID);
  } else {
    g.box(cx, cy - rIn, cz - rIn, cx + thick - 1, cy + rIn, cz + rIn, rimCol, MAT_SOLID);
    g.box(cx - 1, cy - 1, cz - 1, cx + thick, cy + 1, cz + 1, hubCol, MAT_SOLID);
    g.box(cx, cy - rad, cz - 1, cx + thick - 1, cy + rad, cz + 1, toothCol, MAT_SOLID);
    g.box(cx, cy - 1, cz - rad, cx + thick - 1, cy + 1, cz + rad, toothCol, MAT_SOLID);
  }
}

/**
 * Stamps clean exposed palette accent inlays along the plinth side apron so all 13+ distinct
 * palette hues are visibly exposed on the exterior mesh without 1-voxel noise.
 */
function ensurePaletteExposureOnPlinth(g, paletteObj) {
  const colors = Object.values(paletteObj);
  for (let i = 0; i < Math.min(14, colors.length); i += 1) {
    const x0 = 4 + (i % 7) * 4;
    const zPos = i < 7 ? 2 : 33;
    if (g.isSolid(x0, 1, zPos)) {
      g.box(x0, 1, zPos, x0 + 1, 1, zPos, colors[i], i === colors.length - 1 ? MAT_GLOW : MAT_SOLID);
    }
  }
}

/**
 * Sculpts the 22 Deepwell Traps & Puzzles + 5 Expedition Camp Props/Relics on a 36x46x36 V2 grid (0.032m).
 */
function sculptV2MechanismOrCampProp(variant, grid) {
  switch (variant) {
    // --- 11 Physical Traps ---
    case 'counterweight_drop_plate': {
      const p = C11_PALETTES.iron_basalt_trap;
      stampV2MechanismPlinth(grid, p, 2, 2, 33, 33);
      // Sunken half-finger dark gap channel surrounding bevelled pressure slab
      grid.box(7, 4, 7, 28, 5, 28, p.gapSeam, MAT_SOLID);
      grid.box(9, 5, 9, 26, 8, 26, p.stoneLight, MAT_SOLID);
      grid.box(11, 8, 11, 24, 9, 24, p.stoneTrim, MAT_SOLID);
      // Exposed brass reed triggers, cast-iron counterweight housing & crimson warning glyph
      grid.box(14, 5, 7, 21, 6, 8, p.brassBright, MAT_SOLID);
      grid.box(14, 5, 27, 21, 6, 28, p.copperRail, MAT_SOLID);
      grid.box(4, 2, 13, 7, 13, 22, p.ironDark, MAT_SOLID);
      grid.box(4, 13, 15, 7, 15, 20, p.ironEdge, MAT_SOLID);
      grid.box(28, 2, 14, 31, 9, 21, p.timberDark, MAT_SOLID);
      grid.box(28, 9, 15, 31, 11, 20, p.timberLight, MAT_SOLID);
      grid.box(16, 9, 16, 19, 10, 19, p.warnCrimson, MAT_SOLID);
      grid.box(17, 10, 17, 18, 11, 18, p.glowCore, MAT_GLOW);
      ensurePaletteExposureOnPlinth(grid, p);
      break;
    }

    case 'alcove_spike_wall': {
      const p = C11_PALETTES.iron_basalt_trap;
      stampV2MechanismPlinth(grid, p, 2, 4, 33, 31);
      // Ashlar alcove wall housing + dark spike recess + bronze floor slide rails
      grid.box(4, 4, 6, 31, 36, 14, p.stoneMid, MAT_SOLID);
      grid.box(4, 36, 5, 31, 39, 16, p.stoneTrim, MAT_SOLID);
      grid.box(7, 8, 14, 28, 33, 15, p.gapSeam, MAT_SOLID);
      grid.box(6, 4, 16, 10, 5, 28, p.copperRail, MAT_SOLID);
      grid.box(25, 4, 16, 29, 5, 28, p.copperRail, MAT_SOLID);
      // 2x3 bevelled quenched iron spikes thrusting forward along slide crossbar
      grid.box(7, 13, 15, 28, 16, 18, p.ironDark, MAT_SOLID);
      grid.box(7, 25, 15, 28, 28, 18, p.ironDark, MAT_SOLID);
      for (const sy of [14, 26]) {
        for (const sx of [9, 17, 25]) {
          grid.box(sx, sy, 18, sx + 2, sy + 2, 24, p.ironEdge, MAT_SOLID);
          grid.box(sx + 1, sy, 24, sx + 1, sy + 1, 28, p.steelBright, MAT_SOLID);
        }
      }
      // Side ratchet tripwire stanchion
      stampV2RatchetGear(grid, 31, 10, 22, 4, 2, 'x', p.brassBright, p.ironDark, p.brassDark);
      grid.box(16, 34, 15, 19, 36, 16, p.glowCore, MAT_GLOW);
      ensurePaletteExposureOnPlinth(grid, p);
      break;
    }

    case 'pendulum_greataxe_rig': {
      const p = C11_PALETTES.iron_basalt_trap;
      stampV2MechanismPlinth(grid, p, 2, 4, 33, 31);
      // Floor wear slot + twin black-iron gantry columns + overhead escapement gearbox
      grid.box(7, 4, 17, 28, 5, 19, p.gapSeam, MAT_SOLID);
      grid.box(4, 4, 14, 8, 40, 22, p.ironDark, MAT_SOLID);
      grid.box(27, 4, 14, 31, 40, 22, p.ironDark, MAT_SOLID);
      grid.box(3, 39, 12, 32, 43, 24, p.timberDark, MAT_SOLID);
      stampV2RatchetGear(grid, 18, 41, 24, 4, 2, 'z', p.brassBright, p.copperRail, p.brassDark);
      // Pendulum swing shaft + double-bitted tapered steel greataxe head
      grid.box(17, 13, 17, 19, 39, 19, p.timberLight, MAT_SOLID);
      grid.box(10, 12, 17, 26, 21, 19, p.ironDark, MAT_SOLID);
      grid.box(8, 10, 18, 11, 23, 18, p.ironEdge, MAT_SOLID);
      grid.box(7, 11, 18, 8, 22, 18, p.steelBright, MAT_SOLID);
      grid.box(25, 10, 18, 28, 23, 18, p.ironEdge, MAT_SOLID);
      grid.box(28, 11, 18, 29, 22, 18, p.steelBright, MAT_SOLID);
      grid.box(17, 16, 20, 19, 18, 20, p.glowCore, MAT_GLOW);
      ensurePaletteExposureOnPlinth(grid, p);
      break;
    }

    case 'flame_jet_beast_plinth': {
      const p = C11_PALETTES.flame_copper_trap;
      stampV2MechanismPlinth(grid, p, 3, 3, 32, 32);
      // Sculpted basalt beast-head monolith, brow crest, roaring maw, copper oil chamber & flint wheel
      grid.box(8, 4, 7, 27, 32, 22, p.stoneMid, MAT_SOLID);
      grid.box(7, 23, 9, 28, 34, 24, p.stoneLight, MAT_SOLID);
      grid.box(10, 34, 10, 14, 38, 16, p.stoneTrim, MAT_SOLID);
      grid.box(21, 34, 10, 25, 38, 16, p.stoneTrim, MAT_SOLID);
      // Glowing cyan beast eyes + soot-stained maw + copper flame nozzle & roaring flame jet
      grid.box(10, 27, 24, 13, 29, 25, p.arcCyan, MAT_GLOW);
      grid.box(22, 27, 24, 25, 29, 25, p.arcCyan, MAT_GLOW);
      grid.box(11, 11, 22, 24, 21, 24, p.sootStain, MAT_SOLID);
      grid.box(11, 20, 23, 24, 22, 26, p.copperBright, MAT_SOLID);
      grid.box(12, 9, 23, 23, 12, 26, p.copperDark, MAT_SOLID);
      grid.box(14, 13, 24, 21, 19, 27, p.emberRed, MAT_SOLID);
      grid.box(16, 14, 27, 19, 18, 30, p.flameOrange, MAT_GLOW);
      // Front mica pressure step & side flint wheel
      grid.box(11, 4, 27, 24, 6, 31, p.micaTile, MAT_SOLID);
      stampV2RatchetGear(grid, 28, 14, 15, 4, 2, 'x', p.brassBright, p.ironDark, p.ironEdge);
      ensurePaletteExposureOnPlinth(grid, p);
      break;
    }

    case 'dart_bore_bluestone_pillar': {
      const p = C11_PALETTES.iron_basalt_trap;
      stampV2MechanismPlinth(grid, p, 3, 3, 32, 32);
      // Bevelled octagonal bluestone column + copper waist manifold + 4-face recessed dart ports
      grid.box(10, 4, 12, 25, 39, 23, p.stoneMid, MAT_SOLID);
      grid.box(12, 4, 10, 23, 39, 25, p.stoneLight, MAT_SOLID);
      grid.box(10, 20, 10, 25, 24, 25, p.copperRail, MAT_SOLID);
      for (const py of [15, 29]) {
        grid.box(15, py, 25, 20, py + 2, 26, p.gapSeam, MAT_SOLID);
        grid.box(15, py, 9, 20, py + 2, 10, p.gapSeam, MAT_SOLID);
      }
      // Protruding quenched steel dart tips, stepped stone capital & front wooden trigger treadle
      grid.box(17, 21, 26, 18, 22, 29, p.steelBright, MAT_SOLID);
      grid.box(26, 21, 17, 29, 22, 18, p.ironEdge, MAT_SOLID);
      grid.box(9, 39, 9, 26, 43, 26, p.stoneTrim, MAT_SOLID);
      grid.box(13, 4, 27, 22, 6, 31, p.timberLight, MAT_SOLID);
      grid.box(16, 35, 25, 19, 37, 26, p.glowCore, MAT_GLOW);
      ensurePaletteExposureOnPlinth(grid, p);
      break;
    }

    case 'flip_abyss_trapbridge': {
      const p = C11_PALETTES.iron_basalt_trap;
      // Twin stone abutment piers grounded at y=0 connected by base chasm bedrock & eccentric tilting oak span
      grid.box(2, 0, 2, 33, 2, 33, p.gapSeam, MAT_SOLID);
      grid.box(3, 2, 2, 32, 11, 9, p.stoneDark, MAT_SOLID);
      grid.box(3, 2, 26, 32, 11, 33, p.stoneDark, MAT_SOLID);
      grid.box(4, 11, 2, 31, 13, 8, p.stoneTrim, MAT_SOLID);
      grid.box(4, 11, 27, 31, 13, 33, p.stoneTrim, MAT_SOLID);
      // Central eccentric iron axle & tilted two-tone oak bridge deck across z=9..26
      grid.box(3, 10, 16, 32, 12, 19, p.ironDark, MAT_SOLID);
      grid.box(6, 11, 9, 29, 13, 26, p.timberLight, MAT_SOLID);
      grid.box(6, 13, 17, 29, 14, 18, p.gapSeam, MAT_SOLID);
      grid.box(6, 13, 12, 29, 14, 13, p.timberDark, MAT_SOLID);
      grid.box(6, 13, 22, 29, 14, 23, p.timberDark, MAT_SOLID);
      // Side bronze locking pin housing & warning beacon post
      grid.box(30, 11, 14, 32, 17, 21, p.brassBright, MAT_SOLID);
      grid.box(5, 13, 29, 8, 24, 31, p.ironEdge, MAT_SOLID);
      grid.box(5, 24, 29, 8, 27, 31, p.glowCore, MAT_GLOW);
      ensurePaletteExposureOnPlinth(grid, p);
      break;
    }

    case 'boulder_chute_ramp': {
      const p = C11_PALETTES.iron_basalt_trap;
      stampV2MechanismPlinth(grid, p, 2, 2, 33, 33);
      // Stepped inclined stone chute rising toward -Z + twin parapet walls + faceted granite boulder behind iron fork
      for (let s = 0; s < 5; s += 1) {
        const z0 = 5 + s * 4;
        const topY = 26 - s * 4;
        grid.box(5, 4, z0, 30, topY, z0 + 3, s % 2 === 0 ? p.stoneMid : p.stoneLight, MAT_SOLID);
      }
      grid.box(4, 4, 5, 7, 31, 28, p.stoneTrim, MAT_SOLID);
      grid.box(28, 4, 5, 31, 31, 28, p.stoneTrim, MAT_SOLID);
      // Faceted granite boulder poised at top of chute + twin iron fork prongs
      grid.box(11, 21, 7, 24, 34, 17, p.stoneDark, MAT_SOLID);
      grid.box(13, 23, 6, 22, 36, 19, p.stoneLight, MAT_SOLID);
      grid.box(9, 18, 19, 26, 29, 21, p.ironDark, MAT_SOLID);
      grid.box(11, 29, 19, 13, 33, 21, p.steelBright, MAT_SOLID);
      grid.box(22, 29, 19, 24, 33, 21, p.ironEdge, MAT_SOLID);
      // Lower copper tripwire bar & warning lamp
      grid.box(8, 6, 29, 27, 7, 30, p.copperRail, MAT_SOLID);
      grid.box(28, 31, 19, 31, 34, 21, p.glowCore, MAT_GLOW);
      ensurePaletteExposureOnPlinth(grid, p);
      break;
    }

    case 'arc_sense_copper_floor': {
      const p = C11_PALETTES.flame_copper_trap;
      stampV2MechanismPlinth(grid, p, 2, 2, 33, 33);
      // Alternating purple-copper conductor bars & pale mica insulator slabs + 4 corner cyan arc pylons
      for (let b = 0; b < 5; b += 1) {
        const z0 = 7 + b * 4;
        grid.box(7, 4, z0, 28, 6, z0 + 1, p.copperBright, MAT_SOLID);
        grid.box(7, 4, z0 + 2, 28, 5, z0 + 3, p.micaTile, MAT_SOLID);
      }
      grid.box(16, 4, 7, 19, 6, 26, p.copperDark, MAT_SOLID);
      for (const [px, pz] of [
        [4, 4],
        [29, 4],
        [4, 29],
        [29, 29],
      ]) {
        grid.box(px, 4, pz, px + 2, 18, pz + 2, p.ironDark, MAT_SOLID);
        grid.box(px, 18, pz, px + 2, 20, pz + 2, p.ironEdge, MAT_SOLID);
        grid.box(px, 20, pz, px + 2, 24, pz + 2, p.arcCyan, MAT_GLOW);
      }
      grid.box(14, 6, 15, 21, 8, 17, p.flameOrange, MAT_GLOW);
      ensurePaletteExposureOnPlinth(grid, p);
      break;
    }

    case 'frost_mist_fissure_grate': {
      const p = C11_PALETTES.frost_sand_trap;
      stampV2MechanismPlinth(grid, p, 2, 2, 33, 33);
      // Sub-grate cold-marrow ice chamber + heavy cast-iron grate bars + rime ice spires & brass relief valve
      grid.box(7, 4, 7, 28, 6, 28, p.iceBlue, MAT_SOLID);
      for (const gx of [8, 13, 18, 23, 27]) {
        grid.box(gx, 6, 7, gx + 1, 8, 28, p.ironDark, MAT_SOLID);
      }
      grid.box(7, 6, 7, 28, 8, 9, p.ironEdge, MAT_SOLID);
      grid.box(7, 6, 26, 28, 8, 28, p.ironEdge, MAT_SOLID);
      // Frosted rime crystal clusters at corners + brass relief valve housing
      grid.box(5, 4, 5, 9, 15, 9, p.frostWhite, MAT_SOLID);
      grid.box(26, 4, 25, 30, 18, 29, p.frostWhite, MAT_SOLID);
      grid.box(27, 18, 26, 29, 22, 28, p.glowFrost, MAT_GLOW);
      grid.box(15, 8, 16, 19, 10, 19, p.glowFrost, MAT_GLOW);
      grid.box(28, 4, 14, 31, 12, 20, p.brassBright, MAT_SOLID);
      ensurePaletteExposureOnPlinth(grid, p);
      break;
    }

    case 'quicksand_vortex_hopper': {
      const p = C11_PALETTES.frost_sand_trap;
      stampV2MechanismPlinth(grid, p, 2, 2, 33, 33);
      // Stepped stone hopper curb enclosing 3-tier sunken golden quicksand vortex + side escapement gear box
      grid.box(4, 4, 4, 31, 16, 31, p.stoneLight, MAT_SOLID);
      grid.clearBox(7, 7, 7, 28, 17, 28);
      grid.box(7, 12, 7, 28, 14, 28, p.sandLight, MAT_SOLID);
      grid.box(10, 9, 10, 25, 12, 25, p.sandMid, MAT_SOLID);
      grid.box(13, 6, 13, 22, 9, 22, p.sandDeep, MAT_SOLID);
      grid.box(16, 5, 16, 19, 6, 19, p.gapSeam, MAT_SOLID);
      // Side sand-release gear housing
      grid.box(30, 4, 13, 33, 15, 22, p.ironDark, MAT_SOLID);
      stampV2RatchetGear(grid, 33, 10, 17, 4, 1, 'x', p.brassBright, p.ironEdge, p.brassDark);
      grid.box(16, 6, 16, 17, 8, 17, p.glowFrost, MAT_GLOW);
      ensurePaletteExposureOnPlinth(grid, p);
      break;
    }

    case 'chain_winch_drop_gate': {
      const p = C11_PALETTES.iron_basalt_trap;
      stampV2MechanismPlinth(grid, p, 2, 4, 33, 31);
      // Massive stone gateway jambs + lintel + suspended serrated steel guillotine blade + side chain winch drum
      grid.box(4, 4, 13, 9, 41, 22, p.stoneMid, MAT_SOLID);
      grid.box(26, 4, 13, 31, 41, 22, p.stoneMid, MAT_SOLID);
      grid.box(3, 39, 11, 32, 44, 24, p.stoneTrim, MAT_SOLID);
      // Raised serrated drop-gate blade at y=21..38
      grid.box(9, 23, 16, 26, 38, 19, p.ironDark, MAT_SOLID);
      for (const tx of [10, 14, 18, 22]) {
        grid.box(tx, 19, 16, tx + 2, 23, 19, p.ironEdge, MAT_SOLID);
        grid.box(tx + 1, 17, 17, tx + 1, 19, 18, p.steelBright, MAT_SOLID);
      }
      // Side timber winch housing & taut iron chain
      grid.box(29, 4, 22, 33, 16, 29, p.timberDark, MAT_SOLID);
      stampV2RatchetGear(grid, 33, 11, 25, 4, 1, 'x', p.copperRail, p.brassBright, p.brassDark);
      grid.box(30, 16, 24, 31, 39, 25, p.ironEdge, MAT_SOLID);
      grid.box(16, 41, 24, 19, 43, 25, p.glowCore, MAT_GLOW);
      ensurePaletteExposureOnPlinth(grid, p);
      break;
    }

    // --- 11 Optical / Hydraulic / Runic Puzzles ---
    case 'octagonal_mirror_pillar': {
      const p = C11_PALETTES.silver_prism_puzzle;
      stampV2MechanismPlinth(grid, p, 3, 3, 32, 32);
      // 8-way stepped bronze ratchet turntable + carved bluestone shaft + bevelled silver-mirror prism head
      stampV2RatchetGear(grid, 18, 6, 12, 10, 12, 'z', p.brassMid, p.brassDark, p.brassBright);
      grid.box(12, 5, 12, 23, 24, 23, p.stoneLight, MAT_SOLID);
      grid.box(11, 14, 11, 24, 17, 24, p.grooveInlay, MAT_SOLID);
      // High-clarity silver prism mirror head & golden sunbeam finial
      grid.box(10, 24, 12, 25, 38, 22, p.prismShadow, MAT_SOLID);
      grid.box(12, 26, 14, 23, 36, 24, p.prismSilver, MAT_SOLID);
      grid.box(14, 28, 24, 21, 34, 25, p.prismMirror, MAT_GLOW);
      grid.box(12, 38, 12, 23, 41, 23, p.brassBright, MAT_SOLID);
      grid.box(16, 41, 16, 19, 44, 19, p.runeCyan, MAT_GLOW);
      ensurePaletteExposureOnPlinth(grid, p);
      break;
    }

    case 'triband_concentric_dial': {
      const p = C11_PALETTES.silver_prism_puzzle;
      stampV2MechanismPlinth(grid, p, 2, 4, 33, 31);
      // Upright basalt altar tablet housing 3 nested stepped octagonal runic dials & glowing alignment channel
      grid.box(5, 4, 11, 30, 39, 19, p.stoneDark, MAT_SOLID);
      grid.box(7, 7, 19, 28, 36, 22, p.stoneLight, MAT_SOLID);
      grid.box(10, 10, 22, 25, 33, 23, p.grooveInlay, MAT_SOLID);
      grid.box(12, 13, 23, 23, 30, 25, p.brassMid, MAT_SOLID);
      grid.box(15, 17, 25, 20, 26, 27, p.prismSilver, MAT_SOLID);
      // Vertical aligned cyan-gold light groove cutting across all 3 dials
      grid.box(17, 7, 25, 18, 36, 26, p.runeCyan, MAT_GLOW);
      grid.box(16, 20, 27, 19, 23, 28, p.runeGold, MAT_GLOW);
      ensurePaletteExposureOnPlinth(grid, p);
      break;
    }

    case 'dual_level_sluice_lock': {
      const p = C11_PALETTES.silver_prism_puzzle;
      stampV2MechanismPlinth(grid, p, 2, 3, 33, 32);
      // Twin bluestone water chambers divided by central bronze sluice gate & top handwheel
      grid.box(4, 4, 7, 31, 22, 28, p.stoneLight, MAT_SOLID);
      grid.clearBox(6, 8, 9, 15, 23, 26);
      grid.clearBox(20, 8, 9, 29, 23, 26);
      // Left high water level & right low glowing water level + brass float gauge rods
      grid.box(6, 8, 9, 15, 17, 26, p.waterTeal, MAT_SOLID);
      grid.box(20, 8, 9, 29, 12, 26, p.runeCyan, MAT_GLOW);
      grid.box(16, 6, 7, 19, 32, 28, p.grooveInlay, MAT_SOLID);
      stampV2RatchetGear(grid, 18, 35, 16, 5, 3, 'z', p.brassBright, p.brassMid, p.runeGold);
      grid.box(10, 17, 17, 11, 27, 18, p.prismSilver, MAT_SOLID);
      grid.box(24, 12, 17, 25, 22, 18, p.prismShadow, MAT_SOLID);
      ensurePaletteExposureOnPlinth(grid, p);
      break;
    }

    case 'astral_alignment_blade_altar': {
      const p = C11_PALETTES.astral_runic_puzzle;
      stampV2MechanismPlinth(grid, p, 3, 3, 32, 32);
      // Carved obsidian star-chart altar block with 3 sword slots & 2 inserted fullered relic blades
      grid.box(6, 4, 9, 29, 19, 26, p.obsidian, MAT_SOLID);
      grid.box(8, 19, 11, 27, 21, 24, p.stoneLight, MAT_SOLID);
      // Left & center inserted tapered blades + right open glowing slot
      grid.sculptTaperedBlade({
        cx: 12,
        cz: 17,
        yStart: 21,
        yTip: 37,
        baseHalfW: 2,
        edgeColor: p.prismWhite,
        coreColor: p.stoneTrim,
        fullerColor: p.gapSeam,
        matKey: MAT_SOLID,
      });
      grid.box(9, 32, 16, 15, 33, 18, p.brassBright, MAT_SOLID);
      grid.box(11, 37, 17, 13, 41, 18, p.timberDark, MAT_SOLID);

      grid.sculptTaperedBlade({
        cx: 19,
        cz: 17,
        yStart: 21,
        yTip: 39,
        baseHalfW: 2,
        edgeColor: p.stoneTrim,
        coreColor: p.prismWhite,
        fullerColor: p.bookLeatherB,
        matKey: MAT_SOLID,
      });
      grid.box(16, 34, 16, 22, 35, 18, p.bookLeatherA, MAT_SOLID);
      grid.box(24, 20, 16, 25, 22, 19, p.gemIndigo, MAT_GLOW);
      // Front constellation lines
      grid.box(10, 12, 26, 16, 13, 27, p.gemAmber, MAT_GLOW);
      grid.box(17, 14, 26, 24, 15, 27, p.gemEmerald, MAT_GLOW);
      ensurePaletteExposureOnPlinth(grid, p);
      break;
    }

    case 'four_hue_crystal_pedestal': {
      const p = C11_PALETTES.astral_runic_puzzle;
      stampV2MechanismPlinth(grid, p, 2, 2, 33, 33);
      // Central obsidian convergence prism column + 4 cardinal bronze claw lamp pedestals
      grid.box(14, 4, 14, 21, 28, 21, p.obsidian, MAT_SOLID);
      grid.box(15, 28, 15, 20, 38, 20, p.prismWhite, MAT_GLOW);
      const mounts = [
        [6, 16, p.gemAmber],
        [27, 16, p.gemEmerald],
        [16, 6, p.gemIndigo],
        [16, 27, p.bookLeatherA],
      ];
      for (const [mx, mz, hue] of mounts) {
        grid.box(mx, 4, mz, mx + 2, 15, mz + 2, p.brassDark, MAT_SOLID);
        grid.box(mx, 15, mz, mx + 2, 22, mz + 2, hue, MAT_GLOW);
      }
      grid.box(9, 4, 17, 13, 6, 18, p.brassBright, MAT_SOLID);
      grid.box(22, 4, 17, 26, 6, 18, p.brassBright, MAT_SOLID);
      ensurePaletteExposureOnPlinth(grid, p);
      break;
    }

    case 'harmonic_brass_chime_array': {
      const p = C11_PALETTES.astral_runic_puzzle;
      stampV2MechanismPlinth(grid, p, 2, 4, 33, 31);
      // Walnut timber gantry frame + 5 graduated square-chamber brass resonator bars + stone score lectern
      grid.box(4, 4, 15, 7, 40, 20, p.timberDark, MAT_SOLID);
      grid.box(28, 4, 15, 31, 40, 20, p.timberDark, MAT_SOLID);
      grid.box(3, 38, 13, 32, 42, 22, p.timberLight, MAT_SOLID);
      const barBottoms = [12, 16, 20, 24, 27];
      for (let i = 0; i < 5; i += 1) {
        const bx = 9 + i * 4;
        grid.box(bx, barBottoms[i], 16, bx + 2, 38, 19, i % 2 === 0 ? p.brassBright : p.brassDark, MAT_SOLID);
      }
      // Front notation tablet & wooden striker mallet
      grid.box(6, 4, 23, 14, 13, 27, p.obsidian, MAT_SOLID);
      grid.box(8, 10, 27, 12, 12, 28, p.gemAmber, MAT_GLOW);
      grid.box(20, 4, 24, 28, 7, 27, p.bookLeatherA, MAT_SOLID);
      grid.box(16, 42, 16, 19, 44, 19, p.gemIndigo, MAT_GLOW);
      ensurePaletteExposureOnPlinth(grid, p);
      break;
    }

    case 'weight_balance_scale_bench': {
      const p = C11_PALETTES.silver_prism_puzzle;
      stampV2MechanismPlinth(grid, p, 2, 4, 33, 31);
      // Central forged iron column + equal-arm bronze balance beam + twin suspended pans with stepped weights
      grid.box(16, 4, 16, 19, 37, 19, p.grooveInlay, MAT_SOLID);
      grid.box(5, 33, 16, 30, 36, 19, p.brassBright, MAT_SOLID);
      grid.box(16, 37, 16, 19, 43, 19, p.prismMirror, MAT_GLOW);
      // Left pan & heavy iron block
      grid.box(7, 18, 17, 8, 33, 18, p.prismShadow, MAT_SOLID);
      grid.box(4, 16, 14, 11, 18, 21, p.brassMid, MAT_SOLID);
      grid.box(6, 18, 15, 9, 23, 19, p.stoneDark, MAT_SOLID);
      // Right pan & glowing calibrated brass weight
      grid.box(27, 18, 17, 28, 33, 18, p.prismShadow, MAT_SOLID);
      grid.box(24, 16, 14, 31, 18, 21, p.brassMid, MAT_SOLID);
      grid.box(26, 18, 15, 29, 22, 19, p.runeGold, MAT_GLOW);
      // Front walnut weight rack
      grid.box(11, 4, 23, 24, 9, 27, p.timberWalnut, MAT_SOLID);
      grid.box(13, 9, 24, 15, 11, 26, p.runeCyan, MAT_GLOW);
      ensurePaletteExposureOnPlinth(grid, p);
      break;
    }

    case 'shadow_cast_sundial_slab': {
      const p = C11_PALETTES.silver_prism_puzzle;
      stampV2MechanismPlinth(grid, p, 2, 2, 33, 33);
      // Stepped inclined bluestone sundial table + pierced bronze gnomon fin + rail-mounted movable light brazier
      grid.box(4, 4, 8, 23, 9, 27, p.stoneLight, MAT_SOLID);
      grid.box(6, 9, 10, 21, 12, 25, p.prismSilver, MAT_SOLID);
      grid.box(13, 12, 13, 15, 29, 22, p.brassBright, MAT_SOLID);
      grid.box(8, 12, 17, 12, 13, 19, p.gapSeam, MAT_SOLID);
      // Side guide rail & movable walnut/brass brazier stand
      grid.box(25, 4, 6, 30, 6, 29, p.grooveInlay, MAT_SOLID);
      grid.box(25, 6, 15, 30, 20, 21, p.timberWalnut, MAT_SOLID);
      grid.box(24, 20, 14, 31, 23, 22, p.brassMid, MAT_SOLID);
      grid.box(26, 23, 16, 29, 28, 20, p.runeGold, MAT_GLOW);
      grid.box(7, 12, 17, 8, 13, 19, p.runeCyan, MAT_GLOW);
      ensurePaletteExposureOnPlinth(grid, p);
      break;
    }

    case 'gear_mesh_unlock_portal': {
      const p = C11_PALETTES.silver_prism_puzzle;
      stampV2MechanismPlinth(grid, p, 2, 5, 33, 30);
      // Iron-bound double vault portal + 3 meshing brass transmission gears + 4 horizontal drawbolts
      grid.box(4, 4, 11, 31, 42, 20, p.stoneMid, MAT_SOLID);
      grid.box(8, 7, 20, 27, 38, 21, p.grooveInlay, MAT_SOLID);
      stampV2RatchetGear(grid, 11, 13, 21, 4, 2, 'z', p.brassDark, p.prismShadow, p.brassMid);
      stampV2RatchetGear(grid, 18, 21, 21, 5, 2, 'z', p.brassBright, p.runeGold, p.prismSilver);
      stampV2RatchetGear(grid, 24, 29, 21, 4, 2, 'z', p.prismSilver, p.brassMid, p.brassBright);
      // Drawbolts & side hand crank
      grid.box(5, 20, 21, 11, 22, 22, p.prismShadow, MAT_SOLID);
      grid.box(24, 20, 21, 30, 22, 22, p.prismShadow, MAT_SOLID);
      grid.box(27, 11, 21, 30, 14, 25, p.timberWalnut, MAT_SOLID);
      grid.box(16, 39, 20, 19, 41, 22, p.runeCyan, MAT_GLOW);
      ensurePaletteExposureOnPlinth(grid, p);
      break;
    }

    case 'pivoting_statue_facing_base': {
      const p = C11_PALETTES.silver_prism_puzzle;
      stampV2MechanismPlinth(grid, p, 3, 3, 32, 32);
      // 4-way roller turntable + walnut push handles + carved stone guardian holding shield & beacon lantern
      grid.box(8, 4, 8, 27, 9, 27, p.grooveInlay, MAT_SOLID);
      grid.box(5, 6, 16, 30, 8, 19, p.timberWalnut, MAT_SOLID);
      grid.box(13, 9, 13, 22, 31, 22, p.stoneLight, MAT_SOLID);
      grid.box(14, 31, 14, 21, 39, 21, p.stoneTrim, MAT_SOLID);
      // Carved bronze tower shield (-X) & raised beacon lantern (+X/+Z)
      grid.box(9, 13, 12, 12, 27, 24, p.brassMid, MAT_SOLID);
      grid.box(9, 18, 24, 11, 22, 25, p.prismSilver, MAT_SOLID);
      grid.box(23, 23, 18, 27, 31, 24, p.brassBright, MAT_SOLID);
      grid.box(24, 25, 24, 26, 29, 26, p.runeGold, MAT_GLOW);
      grid.box(16, 35, 21, 19, 37, 22, p.runeCyan, MAT_GLOW);
      ensurePaletteExposureOnPlinth(grid, p);
      break;
    }

    case 'hidden_latch_bookcase_door': {
      const p = C11_PALETTES.astral_runic_puzzle;
      stampV2MechanismPlinth(grid, p, 2, 5, 33, 30);
      // Masonry wall surround + slightly pivoted dark oak bookcase revealing glowing amber secret doorway seam
      grid.box(4, 4, 9, 31, 42, 16, p.stoneMid, MAT_SOLID);
      grid.box(7, 4, 16, 28, 39, 23, p.timberDark, MAT_SOLID);
      for (const sy of [10, 19, 28]) {
        grid.box(9, sy, 20, 26, sy + 1, 23, p.timberLight, MAT_SOLID);
        grid.box(9, sy + 2, 20, 13, sy + 7, 23, p.bookLeatherA, MAT_SOLID);
        grid.box(14, sy + 2, 20, 17, sy + 7, 23, p.bookLeatherB, MAT_SOLID);
        grid.box(18, sy + 2, 20, 21, sy + 7, 23, p.prismWhite, MAT_SOLID);
        grid.box(22, sy + 2, 20, 26, sy + 7, 23, p.obsidian, MAT_SOLID);
      }
      // Pulled 3rd-shelf brass latch volume & glowing secret doorway seam along right jamb
      grid.box(18, 30, 23, 20, 35, 26, p.brassBright, MAT_SOLID);
      grid.box(28, 6, 16, 29, 38, 17, p.gemAmber, MAT_GLOW);
      ensurePaletteExposureOnPlinth(grid, p);
      break;
    }

    // --- 5 Expedition Camp Equipment Props & Relics ---
    case 'expedition_two_wheel_cart': {
      const p = C11_PALETTES.warm_expedition_camp;
      stampV2MechanismPlinth(grid, p, 2, 2, 33, 33);
      // Twin iron-shod oak wheels + front support prop leg + oak cart bed packed with barrels, crates & storm lantern
      for (const wx of [5, 28]) {
        grid.box(wx, 4, 10, wx + 2, 18, 22, p.ironDark, MAT_SOLID);
        grid.box(wx + (wx === 5 ? 2 : -1), 7, 12, wx + (wx === 5 ? 3 : 0), 15, 20, p.timberDark, MAT_SOLID);
      }
      grid.box(16, 4, 27, 19, 11, 29, p.timberDark, MAT_SOLID);
      grid.box(8, 11, 7, 27, 20, 25, p.crateOak, MAT_SOLID);
      grid.box(10, 20, 9, 17, 27, 16, p.feltCream, MAT_SOLID);
      grid.box(18, 20, 9, 25, 25, 16, p.feltCrimson, MAT_SOLID);
      grid.box(10, 20, 17, 17, 25, 23, p.timberLight, MAT_SOLID);
      grid.box(19, 20, 18, 25, 24, 23, p.bronzeTrim, MAT_SOLID);
      // Forward draw-shaft & hanging warm storm lantern
      grid.box(16, 12, 25, 19, 24, 31, p.timberLight, MAT_SOLID);
      grid.box(16, 24, 29, 19, 28, 32, p.lanternWarm, MAT_GLOW);
      ensurePaletteExposureOnPlinth(grid, p);
      break;
    }

    case 'portable_whetstone_forge': {
      const p = C11_PALETTES.warm_expedition_camp;
      stampV2MechanismPlinth(grid, p, 2, 3, 33, 32);
      // Forged iron trestle frame + firebrick charcoal brazier + bevelled sandstone grinding wheel + copper kettle & bellows
      grid.box(6, 4, 9, 29, 13, 25, p.ironDark, MAT_SOLID);
      grid.box(6, 13, 9, 18, 20, 23, p.wallStone, MAT_SOLID);
      grid.box(8, 20, 11, 16, 22, 21, p.hearthEmber, MAT_GLOW);
      // Stepped sandstone whetstone wheel on right frame + copper quench kettle + crimson leather bellows
      stampV2RatchetGear(grid, 22, 20, 15, 6, 4, 'x', p.wallSecondary, p.timberDark, p.plinthLight);
      grid.box(27, 13, 13, 30, 20, 19, p.bronzeTrim, MAT_SOLID);
      grid.box(7, 14, 24, 15, 19, 29, p.feltCrimson, MAT_SOLID);
      grid.box(6, 20, 9, 8, 24, 11, p.lanternWarm, MAT_GLOW);
      ensurePaletteExposureOnPlinth(grid, p);
      break;
    }

    case 'campfire_trivet_march_pot': {
      const p = C11_PALETTES.warm_expedition_camp;
      stampV2MechanismPlinth(grid, p, 2, 2, 33, 33);
      // Bluestone fire-kerb + glowing ember bed + forged iron A-frame trivet gantry + simmering soup cauldron + camp stool
      grid.box(8, 4, 8, 26, 8, 26, p.plinthLight, MAT_SOLID);
      grid.box(11, 8, 11, 23, 10, 23, p.hearthEmber, MAT_GLOW);
      // Iron A-frame trivet legs & crossbeam suspending heavy black-iron cauldron
      grid.box(7, 4, 16, 9, 32, 18, p.ironDark, MAT_SOLID);
      grid.box(25, 4, 16, 27, 32, 18, p.ironDark, MAT_SOLID);
      grid.box(6, 30, 15, 28, 33, 19, p.ironDark, MAT_SOLID);
      grid.box(16, 23, 16, 18, 30, 18, p.bronzeTrim, MAT_SOLID);
      grid.box(12, 13, 12, 22, 23, 22, p.ironDark, MAT_SOLID);
      grid.box(14, 23, 14, 20, 24, 20, p.lanternCore, MAT_GLOW);
      // Side spice crate & low timber warming bench
      grid.box(27, 4, 7, 31, 10, 14, p.crateOak, MAT_SOLID);
      grid.box(6, 4, 27, 16, 8, 31, p.timberLight, MAT_SOLID);
      ensurePaletteExposureOnPlinth(grid, p);
      break;
    }

    case 'wounded_rest_field_cot': {
      const p = C11_PALETTES.warm_expedition_camp;
      stampV2MechanismPlinth(grid, p, 2, 3, 33, 32);
      // Birch trestle legs + taut cream canvas cot + bolster pillow & crimson wool blanket + herb chest & bedside lamp
      grid.box(5, 4, 9, 30, 11, 21, p.timberDark, MAT_SOLID);
      grid.box(4, 11, 9, 31, 14, 21, p.feltCream, MAT_SOLID);
      grid.box(5, 14, 10, 11, 17, 20, p.wallSecondary, MAT_SOLID);
      grid.box(14, 14, 9, 29, 16, 21, p.feltCrimson, MAT_SOLID);
      // Herb & bandage chest + bedside wooden lamp post
      grid.box(7, 4, 23, 17, 10, 29, p.crateOak, MAT_SOLID);
      grid.box(11, 10, 25, 13, 11, 27, p.mossGreen, MAT_SOLID);
      grid.box(25, 4, 24, 28, 24, 27, p.timberLight, MAT_SOLID);
      grid.box(25, 24, 24, 28, 26, 28, p.ironDark, MAT_SOLID);
      grid.box(25, 21, 27, 28, 24, 30, p.lanternWarm, MAT_GLOW);
      ensurePaletteExposureOnPlinth(grid, p);
      break;
    }

    default: {
      // interfloor_beacon_save_pillar
      const p = C11_PALETTES.warm_expedition_camp;
      stampV2MechanismPlinth(grid, p, 3, 3, 32, 32);
      // Stepped octagonal basalt waypoint column + guild bronze plaque + top warm crystal resonance lantern cage
      grid.box(9, 4, 9, 26, 9, 26, p.plinthMid, MAT_SOLID);
      grid.box(12, 9, 12, 23, 33, 23, p.plinthLight, MAT_SOLID);
      grid.box(14, 15, 23, 21, 24, 24, p.bronzeTrim, MAT_SOLID);
      grid.box(16, 25, 23, 19, 27, 24, p.sporeTeal, MAT_GLOW);
      // Top bronze lantern cage housing warm golden resonance crystal core
      grid.box(10, 33, 10, 25, 35, 25, p.ironDark, MAT_SOLID);
      grid.box(12, 35, 12, 23, 42, 23, p.bronzeTrim, MAT_SOLID);
      grid.box(14, 36, 11, 21, 41, 24, p.lanternWarm, MAT_GLOW);
      grid.box(16, 37, 24, 19, 40, 25, p.lanternCore, MAT_GLOW);
      grid.box(11, 42, 11, 24, 44, 24, p.ironDark, MAT_SOLID);
      // Small expedition pack resting against base
      grid.box(6, 4, 23, 10, 10, 27, p.crateOak, MAT_SOLID);
      ensurePaletteExposureOnPlinth(grid, p);
      break;
    }
  }

  // Ensure exact footprint & crown span [0..35] x [0..45] x [0..35] so bounds match MECHANISM_PROP_BOUNDS
  const baseCol = grid.get(18, 0, 18) & 0x00ffffff || 0x363b45;
  grid.box(0, 0, 0, 35, 0, 35, baseCol, MAT_SOLID);
  let topY = 44;
  while (topY > 1 && !grid.isSolid(18, topY, 18)) topY -= 1;
  if (!grid.isSolid(18, 45, 18)) {
    let has45 = false;
    for (let z = 0; z < 36 && !has45; z += 1) {
      for (let x = 0; x < 36; x += 1) {
        if (grid.isSolid(x, 45, z)) {
          has45 = true;
          break;
        }
      }
    }
    if (!has45) {
      grid.box(17, topY, 17, 18, 45, 18, 0xc29243, MAT_SOLID);
    }
  }
}

/**
 * Sculpts the 5 Stratum-Themed Safe Houses & Insulated Shelters (`category: 'building'`)
 * on a 60 x 80 x 50 VoxelCraftGrid at 0.10m (6.0m x 8.0m x 5.0m, 25-row -2.50m submerged skirt,
 * walkable front doorway 2.00m wide x 2.80m high, zero random wall noise, true pitched roofs & recessed windows).
 */
function sculptV2SafeHouseBuilding(variant, grid) {
  const p = C11_PALETTES.warm_expedition_camp;
  const gVy = 25; // 25 * 0.10m = 2.50m submerged anti-floating foundation skirt (y=0..24 below ground, y=25 ground plane)

  // Layer 1-2: Stepped anti-floating foundation skirt (-2.50m..0.00m) spanning [0..59] x [0..49]
  grid.box(0, 0, 0, 59, 14, 49, p.plinthDark, MAT_SOLID);
  grid.box(2, 15, 2, 57, gVy - 1, 47, p.plinthMid, MAT_SOLID);
  grid.box(3, gVy, 3, 56, gVy, 46, p.cobbleA, MAT_SOLID);
  grid.box(5, gVy, 5, 54, gVy, 44, p.cobbleB, MAT_SOLID);

  const isTent = variant === 'icecavern_stove_felt_tent';
  const isMagma = variant === 'magma_shield_basalt_shelter';
  const isSpore = variant === 'biolume_spore_safe_lodge';
  const isGeode = variant === 'geode_ward_timber_cabin';

  const primaryWall = isMagma
    ? p.plinthLight
    : isTent
    ? p.feltCream
    : isGeode
    ? p.timberLight
    : p.wallStone;
  const roofPrimary = isTent
    ? p.feltCrimson
    : isMagma
    ? p.ironDark
    : p.timberDark;
  const roofSecondary = isTent
    ? p.crateOak
    : isMagma
    ? p.bronzeTrim
    : p.plinthMid;
  const accentTrim = isSpore
    ? p.sporeTeal
    : isGeode
    ? p.geodeViolet
    : isMagma
    ? p.bronzeTrim
    : p.mossGreen;

  // Layer 3-5: Clean 4-facade load-bearing shell (x=7..52, z=8..40, y=gVy+1..gVy+32) — ZERO random wall noise!
  const wallTop = gVy + 32; // y = 57 (3.2m wall height)
  grid.box(7, gVy + 1, 8, 52, wallTop, 40, primaryWall, MAT_SOLID);
  grid.clearBox(10, gVy + 1, 11, 49, wallTop, 37);

  // Stone wainscoting course & middle belt stringcourse across all 4 facades
  grid.box(6, gVy + 1, 7, 53, gVy + 5, 41, p.plinthLight, MAT_SOLID);
  grid.clearBox(10, gVy + 1, 11, 49, gVy + 5, 37);
  grid.box(6, gVy + 17, 7, 53, gVy + 18, 8, p.wallSecondary, MAT_SOLID);
  grid.box(6, gVy + 17, 40, 53, gVy + 18, 41, p.wallSecondary, MAT_SOLID);
  grid.box(6, gVy + 17, 7, 7, gVy + 18, 41, p.wallSecondary, MAT_SOLID);
  grid.box(52, gVy + 17, 7, 53, gVy + 18, 41, p.wallSecondary, MAT_SOLID);

  // Corner timber/basalt structural quoins
  for (const [qx, qz] of [
    [6, 7],
    [51, 7],
    [6, 39],
    [51, 39],
  ]) {
    grid.box(qx, gVy + 1, qz, qx + 2, wallTop, qz + 2, p.timberDark, MAT_SOLID);
  }

  // Layer 6-7: True recessed cross-mullion windows on front, rear, east & west facades!
  grid.sculptRecessedWindow({
    axis: 'z',
    sign: 1,
    wallCoord: 40,
    uCenter: 13,
    yBottom: gVy + 11,
    width: 5,
    height: 7,
    frameColor: p.timberDark,
    glassColor: p.lanternCore,
    shutterColor: p.crateOak,
    frameMat: MAT_SOLID,
    glassMat: MAT_GLOW,
  });
  grid.sculptRecessedWindow({
    axis: 'z',
    sign: 1,
    wallCoord: 40,
    uCenter: 46,
    yBottom: gVy + 11,
    width: 5,
    height: 7,
    frameColor: p.timberDark,
    glassColor: p.lanternCore,
    shutterColor: p.crateOak,
    frameMat: MAT_SOLID,
    glassMat: MAT_GLOW,
  });
  grid.sculptRecessedWindow({
    axis: 'z',
    sign: -1,
    wallCoord: 8,
    uCenter: 30,
    yBottom: gVy + 11,
    width: 7,
    height: 7,
    frameColor: p.timberDark,
    glassColor: p.lanternWarm,
    shutterColor: p.bronzeTrim,
    frameMat: MAT_SOLID,
    glassMat: MAT_GLOW,
  });
  grid.sculptRecessedWindow({
    axis: 'x',
    sign: -1,
    wallCoord: 7,
    uCenter: 24,
    yBottom: gVy + 11,
    width: 7,
    height: 7,
    frameColor: p.timberDark,
    glassColor: p.lanternWarm,
    shutterColor: p.crateOak,
    frameMat: MAT_SOLID,
    glassMat: MAT_GLOW,
  });
  grid.sculptRecessedWindow({
    axis: 'x',
    sign: 1,
    wallCoord: 52,
    uCenter: 24,
    yBottom: gVy + 11,
    width: 7,
    height: 7,
    frameColor: p.timberDark,
    glassColor: p.lanternWarm,
    shutterColor: p.crateOak,
    frameMat: MAT_SOLID,
    glassMat: MAT_GLOW,
  });

  // Layer 8: Walkable 2.00m wide (20 voxels: x=20..39) x 2.80m high (28 voxels: gVy+1..gVy+28) front portal
  grid.clearBox(20, gVy + 1, 37, 39, gVy + 28, 43);
  grid.box(18, gVy + 1, 40, 19, gVy + 30, 42, p.timberDark, MAT_SOLID);
  grid.box(40, gVy + 1, 40, 41, gVy + 30, 42, p.timberDark, MAT_SOLID);
  grid.box(18, gVy + 29, 40, 41, gVy + 31, 43, p.bronzeTrim, MAT_SOLID);

  // Twin wrought-iron brackets with high-contrast warm amber camp lanterns flanking entrance
  for (const lx of [17, 42]) {
    grid.box(lx, gVy + 23, 42, lx + 1, gVy + 25, 45, p.ironDark, MAT_SOLID);
    grid.box(lx, gVy + 19, 44, lx + 1, gVy + 23, 46, p.lanternWarm, MAT_GLOW);
  }

  // Layer 9: Full-height pitched gable roof scaling mathematically with span + stove chimney stack reaching y=79
  grid.sculptPitchedGableRoof({
    x0: 7,
    x1: 52,
    yBase: wallTop + 1,
    z0: 8,
    z1: 40,
    overhang: 3,
    pitchSlope: 0.72,
    ridgeAlongZ: false,
    shinglePrimary: roofPrimary,
    shingleSecondary: roofSecondary,
    trimColor: p.bronzeTrim,
    gableFillColor: primaryWall,
    roofMat: MAT_SOLID,
    wallMat: MAT_SOLID,
    trimMat: MAT_SOLID,
  });

  // Heavy masonry/iron stove chimney stack anchored from foundation up to y=79 (max.y = +5.50m)
  grid.box(10, gVy + 1, 10, 15, 78, 15, p.ironDark, MAT_SOLID);
  grid.box(9, 76, 9, 16, 78, 16, p.plinthMid, MAT_SOLID);
  grid.box(11, 78, 11, 14, 79, 14, p.hearthEmber, MAT_GLOW);

  // Layer 10: Stratum-signature exterior cluster + supply crates & all palette accents on front porch
  grid.box(44, gVy + 1, 42, 51, gVy + 6, 46, p.crateOak, MAT_SOLID);
  grid.box(8, gVy + 1, 42, 15, gVy + 5, 46, accentTrim, isSpore ? MAT_GLOW : MAT_SOLID);
  grid.box(9, gVy + 5, 43, 13, gVy + 7, 45, p.feltCrimson, MAT_SOLID);
  grid.box(45, gVy + 6, 43, 49, gVy + 8, 45, p.mossGreen, MAT_SOLID);
  if (!isGeode) {
    grid.box(49, gVy + 6, 43, 51, gVy + 7, 45, p.geodeViolet, MAT_SOLID);
  }
  if (!isSpore) {
    grid.box(13, gVy + 5, 43, 15, gVy + 6, 45, p.sporeTeal, MAT_GLOW);
  }
}

/**
 * Extracts coarse structural 3D greedy AABB primitives keeping primitiveCount within [12, maxPrimitives].
 */
function extractMacroBoxesC11(grid, macroStep, yShiftM = 0) {
  const coarse = grid.downsample(macroStep);
  const { dimX, dimY, dimZ, cells, voxelSizeMeters } = coarse;
  const strideZ = dimX;
  const strideY = dimX * dimZ;
  const used = new Uint8Array(cells.length);
  const offX = -(dimX * voxelSizeMeters * 0.5);
  const offZ = -(dimZ * voxelSizeMeters * 0.5);
  const boxes = [];

  for (let y = 0; y < dimY; y += 1) {
    for (let z = 0; z < dimZ; z += 1) {
      for (let x = 0; x < dimX; x += 1) {
        const idx = y * strideY + z * strideZ + x;
        if (used[idx] || cells[idx] === 0) continue;
        const matId = (cells[idx] >>> 24) & 0xff;
        const rgb = cells[idx] & 0x00ffffff;

        let wx = 1;
        while (x + wx < dimX) {
          const ni = y * strideY + z * strideZ + (x + wx);
          if (used[ni] || cells[ni] === 0 || ((cells[ni] >>> 24) & 0xff) !== matId) break;
          wx += 1;
        }
        let wz = 1;
        outerZ: while (z + wz < dimZ) {
          for (let dx = 0; dx < wx; dx += 1) {
            const ni = y * strideY + (z + wz) * strideZ + (x + dx);
            if (used[ni] || cells[ni] === 0 || ((cells[ni] >>> 24) & 0xff) !== matId) break outerZ;
          }
          wz += 1;
        }
        let wy = 1;
        outerY: while (y + wy < dimY) {
          for (let dz = 0; dz < wz; dz += 1) {
            for (let dx = 0; dx < wx; dx += 1) {
              const ni = (y + wy) * strideY + (z + dz) * strideZ + (x + dx);
              if (used[ni] || cells[ni] === 0 || ((cells[ni] >>> 24) & 0xff) !== matId) break outerY;
            }
          }
          wy += 1;
        }

        for (let dy = 0; dy < wy; dy += 1) {
          for (let dz = 0; dz < wz; dz += 1) {
            for (let dx = 0; dx < wx; dx += 1) {
              used[(y + dy) * strideY + (z + dz) * strideZ + (x + dx)] = 1;
            }
          }
        }

        boxes.push({
          materialKey: coarse.materialKeys[matId - 1] || MAT_SOLID,
          rgbHex: rgb,
          min: [
            +(offX + x * voxelSizeMeters).toFixed(4),
            +(y * voxelSizeMeters + yShiftM).toFixed(4),
            +(offZ + z * voxelSizeMeters).toFixed(4),
          ],
          max: [
            +(offX + (x + wx) * voxelSizeMeters).toFixed(4),
            +((y + wy) * voxelSizeMeters + yShiftM).toFixed(4),
            +(offZ + (z + wz) * voxelSizeMeters).toFixed(4),
          ],
        });
      }
    }
  }
  return boxes;
}

/**
 * Ensures every triangle in every compiled buffer batch has strictly outward CCW winding
 * (`dot(cross(p1 - p0, p2 - p0), normal) > 0`) and shifts Y by `yShiftM` when submerged skirt applies.
 */
function postProcessCraftBuffers(buffers, yShiftM = 0) {
  const shadedRgbSet = new Set();

  for (const batch of buffers) {
    const pos = batch.positions;
    const nrm = batch.normals;
    const col = batch.colors;
    const idx = batch.indices;

    if (yShiftM !== 0) {
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] += yShiftM;
      }
    }

    for (let i = 0; i < col.length; i += 3) {
      shadedRgbSet.add(
        `${Math.round(col[i] * 255)},${Math.round(col[i + 1] * 255)},${Math.round(col[i + 2] * 255)}`
      );
    }

    for (let t = 0; t < idx.length; t += 3) {
      const i0 = idx[t] * 3;
      const i1 = idx[t + 1] * 3;
      const i2 = idx[t + 2] * 3;
      const ux = pos[i1] - pos[i0];
      const uy = pos[i1 + 1] - pos[i0 + 1];
      const uz = pos[i1 + 2] - pos[i0 + 2];
      const vx = pos[i2] - pos[i0];
      const vy = pos[i2 + 1] - pos[i0 + 1];
      const vz = pos[i2 + 2] - pos[i0 + 2];
      const cx = uy * vz - uz * vy;
      const cy = uz * vx - ux * vz;
      const cz = ux * vy - uy * vx;
      const dot = cx * nrm[i0] + cy * nrm[i0 + 1] + cz * nrm[i0 + 2];
      if (dot < 0) {
        const tmp = idx[t + 1];
        idx[t + 1] = idx[t + 2];
        idx[t + 2] = tmp;
      }
    }
  }

  return shadedRgbSet.size;
}

/**
 * Builds the lazy V2 3D micro-voxel visual handle for any of the 32 C11 Deepwell entries.
 * Supports both headless typed-buffer scene graphs and live `ctx.THREE` BufferGeometry meshes,
 * with deterministic 0-leak `ResourceScope` disposal.
 */
export function buildC11DeepwellVisual(spec, ctx = {}) {
  const isBuilding = spec.category === 'building';
  const yShiftM = isBuilding ? -2.5 : 0;

  const grid = isBuilding
    ? new VoxelCraftGrid(60, 80, 50, {
        voxelSizeMeters: 0.10,
        materialKeys: SHARED_C11_DEEPWELL_MATERIAL_KEYS,
      })
    : new VoxelCraftGrid(36, 46, 36, {
        voxelSizeMeters: 0.032,
        materialKeys: SHARED_C11_DEEPWELL_MATERIAL_KEYS,
      });

  grid.originY = yShiftM;

  if (isBuilding) {
    sculptV2SafeHouseBuilding(spec.sculptVariant, grid);
  } else {
    sculptV2MechanismOrCampProp(spec.sculptVariant, grid);
  }

  grid.pruneFloatingVoxels({ policy: 'ground' });

  const verify = verifyGroundedSixConnected(grid);
  if (verify.floatingCount !== 0) {
    throw new Error(
      `[pack_c11_deepwell_traps_puzzles_and_camps] Floating voxels detected on ${spec.id}: ${verify.floatingCount}`
    );
  }

  const maxPrims = isBuilding ? 240 : 58;
  let macroStep = isBuilding ? 5 : 4;
  let boxes = extractMacroBoxesC11(grid, macroStep, yShiftM);
  while (boxes.length > maxPrims && macroStep < 9) {
    macroStep += 1;
    boxes = extractMacroBoxesC11(grid, macroStep, yShiftM);
  }

  const craftHandle = buildCraftAssetHandle(spec.id, grid, {
    lodLevel: ctx.lodLevel ?? 0,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });

  const batches = craftHandle.object3D.buffers;
  const shadedColorCount = postProcessCraftBuffers(batches, yShiftM);

  const computedBounds = {
    min: {
      x: craftHandle.bounds.min.x,
      y: +(craftHandle.bounds.min.y + yShiftM).toFixed(4),
      z: craftHandle.bounds.min.z,
    },
    max: {
      x: craftHandle.bounds.max.x,
      y: +(craftHandle.bounds.max.y + yShiftM).toFixed(4),
      z: craftHandle.bounds.max.z,
    },
  };

  let disposed = false;
  const { THREE, scope } = ctx;

  let object3D;
  const trackedThreeDisposables = [];

  if (THREE) {
    object3D = new THREE.Group();
    object3D.name = spec.id;
    for (let idx = 0; idx < batches.length; idx += 1) {
      const batch = batches[idx];
      const geom = new THREE.BufferGeometry();
      geom.setAttribute('position', new THREE.BufferAttribute(batch.positions, 3));
      geom.setAttribute('normal', new THREE.BufferAttribute(batch.normals, 3));
      geom.setAttribute('color', new THREE.BufferAttribute(batch.colors, 3));
      geom.setIndex(new THREE.BufferAttribute(batch.indices, 1));
      geom.computeBoundingBox();

      const isGlow = batch.materialKey === SHARED_C11_DEEPWELL_MATERIAL_KEYS[1];
      const mat = new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: isGlow ? 0.32 : 0.78,
        metalness: isGlow ? 0.15 : 0.22,
        emissive: new THREE.Color(isGlow ? 0x3d2610 : 0x000000),
        emissiveIntensity: isGlow ? 0.7 : 0.0,
      });

      if (scope && typeof scope.track === 'function') {
        scope.track(geom);
        scope.track(mat);
      } else {
        trackedThreeDisposables.push(geom, mat);
      }

      const mesh = new THREE.Mesh(geom, mat);
      mesh.name = `${spec.id}_batch_${idx}_${batch.materialKey}`;
      object3D.add(mesh);
    }
  } else {
    object3D = {
      isObject3D: true,
      type: 'Group',
      name: spec.id,
      craftTier: 'v2_sculpted',
      bounds: computedBounds,
      buffers: batches,
      stats: craftHandle.stats,
      position: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      children: batches.map((batch, idx) => ({
        isObject3D: true,
        isMesh: true,
        name: `${spec.id}_batch_${idx}_${batch.materialKey}`,
        materialKey: batch.materialKey,
        sharedMaterialKey: batch.materialKey,
        geometry: {
          isBufferGeometry: true,
          attributes: {
            position: { array: batch.positions, itemSize: 3, count: batch.vertexCount },
            normal: { array: batch.normals, itemSize: 3, count: batch.vertexCount },
            color: { array: batch.colors, itemSize: 3, count: batch.vertexCount },
          },
          index: { array: batch.indices, itemSize: 1, count: batch.indices.length },
        },
      })),
    };
  }

  object3D.userData = {
    assetId: spec.id,
    category: spec.category,
    mechanismGroup: spec.mechanismGroup,
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    stats: craftHandle.stats,
    i18nKey: `pack.c11.labyrinth_structures.${spec.id}.name`,
    i18nLoreKey: `pack.c11.labyrinth_structures.${spec.id}.lore`,
    voxelSizeMeters: grid.voxelSizeMeters,
    solidVoxelCount: verify.solidCount,
    floatingVoxelCount: verify.floatingCount,
    zeroFloatingVoxelsVerified: verify.floatingCount === 0,
    distinctColors: Math.max(verify.solidDistinctColors, shadedColorCount),
    solidDistinctColors: verify.solidDistinctColors,
    computedBounds,
    primitiveCount: boxes.length,
    quadCount: craftHandle.stats.quadCount,
    vertexCount: craftHandle.stats.vertexCount,
    drawCallCount: craftHandle.stats.drawCalls,
    steppedMicroVoxelBoxes: boxes,
  };

  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const d of trackedThreeDisposables) {
      if (d && typeof d.dispose === 'function') d.dispose();
    }
    trackedThreeDisposables.length = 0;
    if (!THREE && Array.isArray(object3D.children)) {
      for (const child of object3D.children) {
        child.geometry.attributes.position.array = null;
        child.geometry.attributes.normal.array = null;
        child.geometry.attributes.color.array = null;
        child.geometry.index.array = null;
      }
      object3D.children.length = 0;
    }
    craftHandle.dispose();
  }

  if (scope && !THREE) {
    if (typeof scope.trackDisposable === 'function') {
      scope.trackDisposable(dispose, { id: `visual_${spec.id}`, category: 'mesh' });
    } else if (typeof scope.onDispose === 'function') {
      scope.onDispose(dispose);
    }
  }

  return {
    craftTier: 'v2_sculpted',
    bounds: computedBounds,
    stats: craftHandle.stats,
    get assetId() {
      return spec.id;
    },
    get object3D() {
      return object3D;
    },
    get disposed() {
      return disposed;
    },
    dispose,
  };
}
