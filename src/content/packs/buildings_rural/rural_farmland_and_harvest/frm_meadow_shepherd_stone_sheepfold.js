/**
 * @file src/content/packs/buildings_rural/rural_farmland_and_harvest/frm_meadow_shepherd_stone_sheepfold.js
 * Pastoral Farmland Landmark 3/4: `frm_meadow_shepherd_stone_sheepfold`
 * (Meadow Shepherd Stone Sheepfold / 草甸牧羊人干砌石羊圈)
 *
 * Curved dry-stone pastoral sheepfold enclosure (~6.2m x 5.4m x 3.2m tall)
 * sculpted at 0.04m micro-voxel precision:
 * - Compacted earth-and-meadow-turf ground pad ringed by lush grass tufts, wildflower
 *   specks, and worn limestone stepping stones leading through the front fold gate.
 * - Rounded dry-stone masonry enclosure wall crowned with upright cock-and-hen capstones
 *   and shaded mossy base courses.
 * - Cozy thatched-roof stone shepherd's corner hut nestled into the northwest wall curve:
 *   thick layered golden-straw eyebrow thatch with crossed timber ridge spars, fieldstone
 *   chimney stack, recessed oak doorway, warm amber shuttered peep-window, porch storm
 *   lantern, timber bench, and woven basket brimming with fluffy cream raw wool fleeces.
 * - Wide dressed-stone front gate piers supporting a pair of invitingly ajar five-bar
 *   timber hinged fold-gate leaves with diagonal braces and forged iron pintle hinges.
 * - Slatted oak A-frame hay manger stacked high with golden hay & spare bound bales.
 * - Dry glazed stoneware watering trough (`fluidContainers` closedShell: true,
 *   dryShell: true, initialMass: 0, zero static water voxels) cradled on stone blocks
 *   with a brass drain plug and clay shepherd's jug.
 *
 * Pure JS, zero `three` imports, zero `matte_voxel`, zero static baked fluid voxels.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'frm_meadow_shepherd_stone_sheepfold';

const VS = 0.04;
const DIM_X = 160;
const DIM_Y = 88;
const DIM_Z = 142;

const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'thatch',
  'foliage',
  'soil',
  'fur',
  'glaze',
  'iron',
  'brass',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '草甸牧羊人干砌石羊圈',
  nameEn: 'Meadow Shepherd Stone Sheepfold',
  lore: '弧形干砌毛石矮墙围合的草甸羊圈，西北角倚建厚茅草顶牧羊人石屋与石砌烟囱，正面配半掩铰链木栅门，圈内设金色干草木料槽与干涸釉陶饮水槽。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'kingdom_morningstar',
  stories: 1,
  footprintW: 6.2,
  footprintD: 5.4,
  wallHeightM: 1.5,
  totalHeightM: 3.2,
  roofStyle: 'rounded_eyebrow_thatch_shepherd_hut',
  massingTopology: 'curved_drystone_enclosure_corner_hut_open_gate',
  signatureFeature: 'thatched_corner_hut_hinged_timber_gate_hay_manger_and_dry_glazed_trough',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  biomeIds: Object.freeze([
    'dawncrest_alluvial_farmland',
    'windward_meadows',
    'alluvial',
  ]),
  tags: Object.freeze([
    'rural_farmland_and_harvest',
    'sheepfold',
    'shepherd',
    'thatch',
    'meadow',
    'drystone',
    'pastoral',
    'landmark',
  ]),
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'trough_sheepfold_water',
    kind: 'open_basin',
    fluidType: 'water',
    centerMeters: Object.freeze({ x: 1.48, y: 0.36, z: 0.44 }),
    rimY: 0.56,
    capacityLiters: 140,
    closedShell: true,
    dryShell: true,
    initialMass: 0,
  }),
]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_sheepfold_gate',
    role: 'door_entry',
    position: Object.freeze({ x: 0.24, y: 0.08, z: 2.16 }),
    normal: Object.freeze({ x: 0, y: 0, z: 1 }),
  }),
  Object.freeze({
    id: 'sock_sheepfold_trough',
    role: 'water_basin',
    position: Object.freeze({ x: 1.48, y: 0.56, z: 0.44 }),
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
  }),
]);

export const frontageSpec = Object.freeze({
  frontageWidthM: 6.2,
  depthM: 5.4,
  storeyHeightsM: Object.freeze([3.2]),
  streetNormal: Object.freeze([0, 0, 1]),
  joinEdges: Object.freeze([
    Object.freeze({ side: 'left', type: 'freestanding' }),
    Object.freeze({ side: 'right', type: 'freestanding' }),
    Object.freeze({ side: 'rear', type: 'freestanding' }),
  ]),
  entranceSockets: Object.freeze([
    Object.freeze({ id: 'sock_sheepfold_gate', offsetM: Object.freeze([0.24, 0.08, 2.16]), widthM: 1.6, heightM: 1.4 }),
  ]),
  foundationFootprint: Object.freeze([
    Object.freeze([-3.1, -2.7]),
    Object.freeze([3.1, -2.7]),
    Object.freeze([3.1, 2.7]),
    Object.freeze([-3.1, 2.7]),
  ]),
  wallSurfaceBindings: Object.freeze([
    Object.freeze({ zone: 'fold_wall', materialKey: 'stone' }),
    Object.freeze({ zone: 'capstones', materialKey: 'ashlar' }),
    Object.freeze({ zone: 'hut_roof', materialKey: 'thatch' }),
    Object.freeze({ zone: 'trough', materialKey: 'glaze' }),
  ]),
  fixtureSockets: Object.freeze([
    Object.freeze({ id: 'sock_sheepfold_trough', kind: 'trough', offsetM: Object.freeze([1.48, 0.56, 0.44]) }),
  ]),
  awningClearanceM: 1.85,
});

function hash3(x, y, z, seed = 53) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function evalCol(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

/** 6-connected tapered beam guaranteed solid at LOD0 and LOD1 when r >= 0.9. */
function drawBeam(g, p0, p1, r0, r1, colFn, matKey) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const span = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const steps = Math.max(1, Math.ceil(span * 2.0));
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(p0[0] + dx * t);
    const cy = Math.round(p0[1] + dy * t);
    const cz = Math.round(p0[2] + dz * t);
    const r = r0 + (r1 - r0) * t;
    if (prev && r < 1.2) {
      let [px, py, pz] = prev;
      while (px !== cx || py !== cy || pz !== cz) {
        if (px !== cx) px += Math.sign(cx - px);
        else if (py !== cy) py += Math.sign(cy - py);
        else if (pz !== cz) pz += Math.sign(cz - pz);
        if (g.inBounds(px, py, pz)) g.set(px, py, pz, evalCol(colFn, px, py, pz), matKey);
      }
    }
    const ir = Math.ceil(r + 0.3);
    for (let oy = -ir; oy <= ir; oy += 1) {
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          if (Math.hypot(ox, oy, oz) <= r + 0.16 && g.inBounds(cx + ox, cy + oy, cz + oz)) {
            g.set(cx + ox, cy + oy, cz + oz, evalCol(colFn, cx + ox, cy + oy, cz + oz), matKey);
          }
        }
      }
    }
    prev = [cx, cy, cz];
  }
}

function createPalettes() {
  const meadowPalette = [0x507d32, 0x628e39, 0x456f2a, 0x769f44];
  return {
    soil: paint('plaster', 0x6f5a40, { plane: 'xz', variance: 0.11 }),
    soilPath: paint('plaster', 0x877256, { plane: 'xz', variance: 0.10 }),
    meadow: (x, y, z) => {
      const n = hash3(Math.floor(x / 2), 0, Math.floor(z / 2), 11);
      if (n > 0.96) return 0xe5ca4b; // tiny buttercup speck
      return meadowPalette[Math.floor(n * meadowPalette.length)];
    },
    moss: (x, y, z) => (hash3(x, y, z, 29) > 0.4 ? 0x486b2d : 0x3b5c25),
    dryStone: paint('ashlar', 0x878074, { plane: 'xy', courseH: 4, blockW: 7, mortar: true, variance: 0.13 }),
    dryStoneSide: paint('ashlar', 0x7d766b, { plane: 'zy', courseH: 4, blockW: 7, mortar: true, variance: 0.13 }),
    capStone: paint('ashlar', 0xa69d8c, { plane: 'xz', blockW: 6, blockD: 5, mortar: true, variance: 0.10 }),
    flagstone: paint('ashlar', 0xb2a58e, { plane: 'xz', blockW: 8, blockD: 7, mortar: true, variance: 0.08 }),
    quoin: paint('ashlar', 0xbfb29c, { plane: 'xy', courseH: 5, blockW: 7, mortar: true, variance: 0.06 }),
    oak: paint('timber', 0x5d3e23, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.09 }),
    oakLight: paint('timber', 0x855d37, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.09 }),
    endgrain: paint('endgrain', 0xb38756, { variance: 0.08 }),
    thatch: paint('thatch', 0xcfa94e, { plane: 'xy', courseH: 3, blockW: 5, variance: 0.10 }),
    thatchDark: paint('thatch', 0x9e7d34, { plane: 'xz', courseH: 3, blockW: 5, variance: 0.10 }),
    hay: paint('thatch', 0xdcc062, { plane: 'xz', courseH: 2, blockW: 4, variance: 0.10 }),
    wool: paint('fur', 0xe2dac6, { variance: 0.07 }),
    glazeTrough: paint('glaze', 0x8f6448, { variance: 0.08 }),
    glazeRim: paint('glaze', 0xb08666, { variance: 0.07 }),
    glazeFloor: paint('glaze', 0x5c4230, { variance: 0.08 }),
    jugClay: paint('glaze', 0xc2764c, { variance: 0.08 }),
    iron: paint('metal', 0x363b42, { variance: 0.08 }),
    brass: paint('metal', 0xc9993c, { variance: 0.06 }),
    lanternGlow: (x, y, z) => (((x + y + z) & 1) === 0 ? 0xffbb4e : 0xffe494),
  };
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });
  const pal = createPalettes();

  const cx = 80;
  const cz = 72;
  const rx = 68;
  const rz = 56;

  // 1. Organic pastoral meadow turf & compacted sheepfold floor pad (y = 0..2, solid LOD1 grounding!)
  for (let z = 6; z <= 136; z += 1) {
    for (let x = 6; x <= 154; x += 1) {
      const dx = (x - cx) / (rx + 9);
      const dz = (z - cz) / (rz + 9);
      const wobble = Math.sin(Math.atan2(dz, dx) * 5) * 0.04;
      const d = Math.hypot(dx, dz) + wobble;
      if (d > 1.0) continue;

      const insideNorm = Math.hypot((x - cx) / rx, (z - cz) / rz);
      const isGatePath = Math.abs(x - (cx + 6)) <= 14 && z >= 82 && z <= 132;
      const isGrass = insideNorm > 0.88 && !isGatePath;
      for (let y = 0; y <= 1; y += 1) {
        if (y === 0) {
          g.set(x, y, z, pal.soil(x, y, z), 'soil');
        } else if (isGrass) {
          g.set(x, y, z, pal.meadow(x, y, z), 'foliage');
        } else {
          g.set(x, y, z, insideNorm < 0.72 ? pal.soil(x, y, z) : pal.soilPath(x, y, z), 'soil');
        }
      }
      // Subtle limestone stepping stones through gate toward hut door
      if (yStepStone(x, z)) {
        g.set(x, 2, z, pal.flagstone(x, 2, z), 'ashlar');
      } else if (isGrass && hash3(x, 2, z, 41) > 0.78) {
        g.set(x, 2, z, pal.meadow(x, 2, z), 'foliage');
      }
    }
  }

  // 2. Curved dry-stone pastoral sheepfold enclosure wall (y = 0..27 + edge-set capstones!)
  const gateX0 = cx - 12;
  const gateX1 = cx + 24;
  for (let z = cz - rz - 5; z <= cz + rz + 5; z += 1) {
    for (let x = cx - rx - 5; x <= cx + rx + 5; x += 1) {
      const ang = Math.atan2((z - cz) / rz, (x - cx) / rx);
      const norm = Math.hypot((x - cx) / rx, (z - cz) / rz);
      if (norm < 0.90 || norm > 1.02) continue;
      // Leave clean entrance opening at front (+Z)
      if (z > cz + 25 && x > gateX0 && x < gateX1) continue;

      const isSideFace = Math.abs(Math.cos(ang)) > Math.abs(Math.sin(ang));
      for (let y = 0; y <= 26; y += 1) {
        const col = isSideFace ? pal.dryStoneSide(x, y, z) : pal.dryStone(x, y, z);
        g.set(x, y, z, col, 'stone');
      }
      // Irregular cock-and-hen upright ashlar capstones along wall crown (y = 27..30)
      const capSlot = Math.floor((ang + Math.PI) * 28);
      const capH = 29 + (capSlot % 2);
      for (let y = 27; y <= capH; y += 1) {
        g.set(x, y, z, pal.capStone(x, y, z), 'ashlar');
      }
      // Moss cushions along shaded outer base courses
      if (norm > 0.99 && hash3(x, 3, z, 89) > 0.65) {
        g.box(x, 2, z, x, 4 + Math.floor(hash3(x, 4, z, 13) * 4), z, pal.moss, 'foliage');
      }
    }
  }

  // 3. Cozy Thatched-Roof Stone Shepherd's Corner Hut (nestled in NW arc: x = 18..72, z = 18..64)
  const hx0 = 22;
  const hx1 = 68;
  const hz0 = 20;
  const hz1 = 62;
  const hcx = Math.floor((hx0 + hx1) / 2); // 45
  const hcz = Math.floor((hz0 + hz1) / 2); // 41
  const hWallY = 40;

  // Hut interior flagstone floor pad
  for (let z = hz0; z <= hz1; z += 1) {
    for (let x = hx0; x <= hx1; x += 1) {
      g.box(x, 0, z, x, 3, z, pal.flagstone, 'ashlar');
    }
  }
  // Stone cottage walls with corner quoins (5 vox thick)
  for (let y = 3; y <= hWallY; y += 1) {
    for (let z = hz0; z <= hz1; z += 1) {
      for (let x = hx0; x <= hx1; x += 1) {
        const isWall = x <= hx0 + 5 || x >= hx1 - 5 || z <= hz0 + 5 || z >= hz1 - 5;
        if (!isWall) continue;
        const isQuoin =
          (x <= hx0 + 7 || x >= hx1 - 7) &&
          (z <= hz0 + 7 || z >= hz1 - 7) &&
          ((Math.floor(y / 5) & 1) === 0 || x <= hx0 + 5 || x >= hx1 - 5);
        const col = isQuoin ? pal.quoin : (x <= hx0 + 5 || x >= hx1 - 5 ? pal.dryStoneSide : pal.dryStone);
        g.set(x, y, z, col(x, y, z), isQuoin ? 'ashlar' : 'stone');
      }
    }
  }
  // Triangular stone gable end walls up to roof peak (along X)
  for (let y = hWallY + 1; y <= hWallY + 26; y += 1) {
    const t = (y - hWallY) / 26;
    const hw = Math.floor(((hz1 - hz0) / 2) * (1 - t));
    if (hw < 1) continue;
    for (let z = hcz - hw; z <= hcz + hw; z += 1) {
      for (const x of [hx0, hx0 + 1, hx0 + 2, hx0 + 3, hx0 + 4, hx1 - 4, hx1 - 3, hx1 - 2, hx1 - 1, hx1]) {
        g.set(x, y, z, pal.dryStoneSide(x, y, z), 'stone');
      }
    }
  }

  // Recessed oak cottage door facing SE into the sheepfold yard (+Z wall)
  const hDoorX = hcx + 4;
  g.clearBox(hDoorX - 7, 4, hz1 - 6, hDoorX + 7, 30, hz1 + 1);
  g.box(hDoorX - 10, 4, hz1 - 5, hDoorX - 8, 31, hz1 + 1, pal.quoin, 'ashlar');
  g.box(hDoorX + 8, 4, hz1 - 5, hDoorX + 10, 31, hz1 + 1, pal.quoin, 'ashlar');
  g.box(hDoorX - 10, 31, hz1 - 5, hDoorX + 10, 34, hz1 + 1, pal.oak, 'timber');
  for (let x = hDoorX - 7; x <= hDoorX + 7; x += 1) {
    for (let y = 4; y <= 30; y += 1) {
      const isStrap = y === 10 || y === 24;
      g.set(x, y, hz1 - 2, isStrap ? pal.iron(x, y, hz1 - 2) : pal.oakLight(x, y, hz1 - 2), isStrap ? 'iron' : 'timber');
      g.set(x, y, hz1 - 3, pal.oak(x, y, hz1 - 3), 'timber');
    }
  }
  g.box(hDoorX + 3, 16, hz1 - 1, hDoorX + 5, 18, hz1 - 1, pal.brass, 'brass');
  g.box(hDoorX - 11, 0, hz1 + 1, hDoorX + 11, 3, hz1 + 5, pal.flagstone, 'ashlar');

  // Warm shuttered cottage peep-window facing east (+X) into the fold
  g.clearBox(hx1 - 6, 17, hcz - 5, hx1 + 1, 29, hcz + 5);
  g.box(hx1 - 3, 18, hcz - 4, hx1 - 2, 28, hcz + 4, pal.lanternGlow, 'emissive_rune');
  g.box(hx1 - 1, 17, hcz - 1, hx1, 29, hcz, pal.oak, 'timber');
  g.box(hx1 - 1, 23, hcz - 5, hx1, 24, hcz + 5, pal.oak, 'timber');
  g.box(hx1 - 6, 15, hcz - 7, hx1 + 2, 17, hcz + 7, pal.quoin, 'ashlar');
  g.box(hx1 - 6, 29, hcz - 7, hx1 + 1, 31, hcz + 7, pal.oak, 'timber');
  // Open oak shutter wings
  g.box(hx1, 17, hcz - 10, hx1 + 1, 29, hcz - 6, pal.oakLight, 'timber');
  g.box(hx1, 17, hcz + 6, hx1 + 1, 29, hcz + 10, pal.oakLight, 'timber');

  // Hanging storm lantern beside hut door post
  drawBeam(g, [hDoorX - 11, 34, hz1 + 1], [hDoorX - 11, 34, hz1 + 6], 0.95, 0.95, pal.iron, 'iron');
  drawBeam(g, [hDoorX - 11, 34, hz1 + 6], [hDoorX - 11, 29, hz1 + 6], 0.9, 0.9, pal.iron, 'iron');
  g.box(hDoorX - 13, 28, hz1 + 4, hDoorX - 9, 29, hz1 + 8, pal.iron, 'iron');
  g.box(hDoorX - 12, 23, hz1 + 5, hDoorX - 10, 27, hz1 + 7, pal.lanternGlow, 'emissive_rune');
  g.box(hDoorX - 13, 22, hz1 + 4, hDoorX - 9, 22, hz1 + 8, pal.iron, 'iron');

  // Thick lush rounded eyebrow-thatch cottage roof (y = 36..72, 6 vox overhanging brow!)
  const rX0 = hx0 - 7;
  const rX1 = hx1 + 7;
  const rZ0 = hz0 - 8;
  const rZ1 = hz1 + 8;
  const rHalfZ = (hz1 - hz0) / 2 + 8;
  for (let x = rX0; x <= rX1; x += 1) {
    const endRound = Math.max(0, 1 - Math.min(x - rX0, rX1 - x) / 6) * 2.5;
    for (let z = rZ0; z <= rZ1; z += 1) {
      const u = Math.abs(z - hcz) / rHalfZ;
      if (u > 1.0) continue;
      // Eyebrow rise slightly lifting over cottage doorway (+Z)!
      const eyebrow = z > hz1 - 2 && Math.abs(x - hDoorX) < 12 ? 3.5 * Math.cos(((x - hDoorX) / 12) * Math.PI * 0.5) : 0;
      const yBase = Math.round(hWallY + 26 * (1 - Math.pow(u, 1.15)) - 2 - endRound + eyebrow);
      const thick = 6;
      const isNorthMoss = z < hcz - 5 && (Math.sin(x * 0.14 + z * 0.08) + Math.cos(x * 0.09 - z * 0.15) > 0.65);
      for (let t = 0; t <= thick; t += 1) {
        const yy = yBase + t;
        if (!g.inBounds(x, yy, z)) continue;
        const isTrim = t === thick && ((Math.floor(z / 5) & 1) === 0);
        const col = isNorthMoss && t >= thick - 1
          ? pal.moss(x, yy, z)
          : isTrim
            ? pal.thatchDark(x, yy, z)
            : pal.thatch(x, yy, z);
        g.set(x, yy, z, col, isNorthMoss && t >= thick - 1 ? 'foliage' : 'thatch');
      }
    }
  }
  // Rolled ridge bolster & thick crossed timber hazel spars holding down the straw ridge (LOD1-safe!)
  for (let x = rX0 + 2; x <= rX1 - 2; x += 1) {
    g.box(x, hWallY + 29, hcz - 3, x, hWallY + 32, hcz + 3, pal.thatchDark, 'thatch');
  }
  for (const sx of [rX0 + 9, hcx - 6, hcx + 8, rX1 - 9]) {
    drawBeam(g, [sx, hWallY + 26, hcz - 7], [sx, hWallY + 35, hcz + 3], 1.38, 1.25, pal.oak, 'timber');
    drawBeam(g, [sx, hWallY + 26, hcz + 7], [sx, hWallY + 35, hcz - 3], 1.38, 1.25, pal.oak, 'timber');
  }

  // Tapered fieldstone chimney anchored cleanly on west end of hut (y = 0..79)
  const chX = hx0 + 3;
  const chZ = hcz - 10;
  for (let y = 0; y <= 78; y += 1) {
    const hw = y < 44 ? 6 : 5;
    for (let dx = -hw; dx <= hw; dx += 1) {
      for (let dz = -hw; dz <= hw; dz += 1) {
        const isTopRim = y >= 76 && Math.abs(dx) <= 2 && Math.abs(dz) <= 2;
        if (isTopRim) continue;
        g.set(chX + dx, y, chZ + dz, y >= 74 ? pal.quoin(chX + dx, y, chZ + dz) : pal.dryStone(chX + dx, y, chZ + dz), y >= 74 ? 'ashlar' : 'stone');
      }
    }
  }
  g.box(chX - 6, 73, chZ - 6, chX + 6, 75, chZ + 6, pal.quoin, 'ashlar');

  // 4. Dressed stone gate piers & invitingly ajar hinged five-bar timber fold-gate leaves!
  for (const gx of [gateX0 - 3, gateX1 + 3]) {
    g.box(gx - 4, 0, cz + 46, gx + 4, 34, cz + 56, pal.dryStone, 'stone');
    g.box(gx - 5, 32, cz + 45, gx + 5, 36, cz + 57, pal.quoin, 'ashlar');
    // Pyramid ashlar cap
    g.box(gx - 3, 37, cz + 47, gx + 3, 39, cz + 55, pal.capStone, 'ashlar');
  }
  // Left gate leaf swung slightly inward (28 deg)
  buildGateLeaf(g, gateX0 + 1, cz + 51, 17, -0.45, pal);
  // Right gate leaf swung inward wider (18 deg)
  buildGateLeaf(g, gateX1 - 1, cz + 51, 17, Math.PI + 0.30, pal);

  // 5. Slatted oak A-frame hay manger stacked high with golden straw (tucked cleanly inside E-NE curve!)
  const mgX = 104;
  const mgZ = 52;
  // Sturdy oak frame legs
  for (const dz of [-13, 13]) {
    drawBeam(g, [mgX - 8, 1, mgZ + dz], [mgX - 10, 26, mgZ + dz], 1.35, 1.3, pal.oak, 'timber');
    drawBeam(g, [mgX + 8, 1, mgZ + dz], [mgX + 10, 26, mgZ + dz], 1.35, 1.3, pal.oak, 'timber');
    drawBeam(g, [mgX - 8, 9, mgZ + dz], [mgX + 8, 9, mgZ + dz], 1.25, 1.25, pal.oak, 'timber');
  }
  // Longitudinal rails & slatted crib trough
  g.box(mgX - 9, 9, mgZ - 13, mgX + 9, 12, mgZ + 13, pal.oakLight, 'timber');
  g.box(mgX - 11, 24, mgZ - 14, mgX - 9, 27, mgZ + 14, pal.oak, 'timber');
  g.box(mgX + 9, 24, mgZ - 14, mgX + 11, 27, mgZ + 14, pal.oak, 'timber');
  for (let dz = -11; dz <= 11; dz += 5.5) {
    drawBeam(g, [mgX - 8, 11, mgZ + dz], [mgX - 10, 25, mgZ + dz], 0.95, 0.95, pal.oakLight, 'timber');
    drawBeam(g, [mgX + 8, 11, mgZ + dz], [mgX + 10, 25, mgZ + dz], 0.95, 0.95, pal.oakLight, 'timber');
  }
  // Golden mounded hay filling crib & spilling generously over top!
  for (let dy = 0; dy <= 16; dy += 1) {
    const spread = dy > 8 ? 1 - (dy - 8) / 10 : 0.72 + dy * 0.04;
    const rxH = 10 * spread;
    const rzH = 12.5 * spread;
    for (let dx = -11; dx <= 11; dx += 1) {
      for (let dz = -14; dz <= 14; dz += 1) {
        if ((dx * dx) / (rxH * rxH + 0.1) + (dz * dz) / (rzH * rzH + 0.1) <= 1.05) {
          g.set(mgX + dx, 12 + dy, mgZ + dz, pal.hay(mgX + dx, 12 + dy, mgZ + dz), 'thatch');
        }
      }
    }
  }
  // Spare stacked bound hay bales nestled cleanly INSIDE north-east wall curve!
  g.box(74, 2, 27, 90, 10, 38, pal.hay, 'thatch');
  g.box(74, 2, 31, 90, 10, 32, pal.oak, 'timber');
  g.box(78, 11, 28, 89, 18, 36, pal.thatch, 'thatch');

  // 6. Dry terracotta-stoneware glazed watering trough (`closedShell: true, dryShell: true, initialMass: 0`!)
  const trX = 108;
  const trZ = 88;
  // Two dressed stone cradle chock blocks grounded at y = 0..5
  g.box(trX - 13, 0, trZ - 6, trX - 7, 5, trZ + 6, pal.quoin, 'ashlar');
  g.box(trX + 7, 0, trZ - 6, trX + 13, 5, trZ + 6, pal.quoin, 'ashlar');
  // Hollow warm stoneware ceramic watering trough (y = 5..14, deep completely DRY interior!)
  for (let y = 5; y <= 14; y += 1) {
    for (let dx = -17; dx <= 17; dx += 1) {
      for (let dz = -9; dz <= 9; dz += 1) {
        const corner = Math.hypot(Math.max(0, Math.abs(dx) - 12), Math.max(0, Math.abs(dz) - 4));
        if (corner > 5.2) continue;
        const isRim = y === 14;
        const isWall = corner >= 2.1 || Math.abs(dx) >= 14 || Math.abs(dz) >= 6;
        if (y <= 6) {
          g.set(trX + dx, y, trZ + dz, y === 6 && !isWall ? pal.glazeFloor(trX + dx, y, trZ + dz) : pal.glazeTrough(trX + dx, y, trZ + dz), 'glaze');
        } else if (isWall || isRim) {
          g.set(trX + dx, y, trZ + dz, isRim ? pal.glazeRim(trX + dx, y, trZ + dz) : pal.glazeTrough(trX + dx, y, trZ + dz), 'glaze');
        }
      }
    }
  }
  // Brass drain plug spigot near trough foot
  g.box(trX + 17, 6, trZ - 1, trX + 19, 8, trZ + 1, pal.brass, 'brass');
  // Little terracotta shepherd's water jug resting beside trough chock
  g.box(trX - 23, 2, trZ + 2, trX - 19, 8, trZ + 6, pal.jugClay, 'glaze');
  g.box(trX - 22, 9, trZ + 3, trX - 20, 11, trZ + 5, pal.jugClay, 'glaze');

  // 7. Cozy shepherd touches: timber bench (with cut endgrain ends!), wool-fleece basket & leaning crook!
  // Bench tucked against front hut wall
  g.box(hx0 + 4, 2, hz1 + 3, hx0 + 21, 8, hz1 + 6, pal.oak, 'timber');
  g.box(hx0 + 2, 8, hz1 + 2, hx0 + 23, 10, hz1 + 9, pal.oakLight, 'timber');
  g.box(hx0 + 2, 8, hz1 + 2, hx0 + 3, 10, hz1 + 9, pal.endgrain, 'endgrain');
  g.box(hx0 + 22, 8, hz1 + 2, hx0 + 23, 10, hz1 + 9, pal.endgrain, 'endgrain');
  // Woven basket brimming with fluffy cream raw sheep's wool (`fur`!)
  const wX = hDoorX + 17;
  const wZ = hz1 + 8;
  for (let y = 2; y <= 10; y += 1) {
    const r = 5.5 + (y - 2) * 0.18;
    for (let dx = -7; dx <= 7; dx += 1) {
      for (let dz = -7; dz <= 7; dz += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r && (y <= 3 || d >= r - 1.3)) {
          g.set(wX + dx, y, wZ + dz, pal.oakLight(wX + dx, y, wZ + dz), 'timber');
        }
      }
    }
  }
  for (let dy = 0; dy <= 5; dy += 1) {
    const rr = 5.8 * Math.sqrt(Math.max(0, 1 - (dy / 5.5) ** 2));
    for (let dx = -6; dx <= 6; dx += 1) {
      for (let dz = -6; dz <= 6; dz += 1) {
        if (Math.hypot(dx, dz) <= rr) {
          g.set(wX + dx, 9 + dy, wZ + dz, pal.wool(wX + dx, 9 + dy, wZ + dz), 'fur');
        }
      }
    }
  }
  // Curved wooden shepherd's crook leaning against right gate pier!
  drawBeam(g, [gateX1 + 2, 2, cz + 57], [gateX1 - 3, 36, cz + 54], 0.95, 0.9, pal.oakLight, 'timber');
  drawBeam(g, [gateX1 - 3, 36, cz + 54], [gateX1 - 7, 40, cz + 54], 0.9, 0.9, pal.oakLight, 'timber');
  drawBeam(g, [gateX1 - 7, 40, cz + 54], [gateX1 - 8, 35, cz + 54], 0.9, 0.85, pal.oakLight, 'timber');

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

function yStepStone(x, z) {
  const stones = [
    [84, 124, 5], [80, 112, 5], [72, 100, 6], [62, 88, 5], [52, 76, 5],
  ];
  return stones.some(([sx, sz, r]) => Math.hypot(x - sx, z - sz) <= r);
}

/** Hinged five-bar oak gate leaf swung open along angleRad (`r >= 0.9` for LOD1!). */
function buildGateLeaf(g, hx, hz, len, angleRad, pal) {
  const ux = Math.cos(angleRad);
  const uz = Math.sin(angleRad);
  // Hinge post & iron pintles welded to stone gate pier
  drawBeam(g, [hx, 2, hz], [hx, 27, hz], 1.35, 1.35, pal.oak, 'timber');
  g.box(hx - 1, 7, hz - 1, hx + 1, 9, hz + 1, pal.iron, 'iron');
  g.box(hx - 1, 22, hz - 1, hx + 1, 24, hz + 1, pal.iron, 'iron');
  // Tip stile
  const tx = hx + ux * len;
  const tz = hz + uz * len;
  drawBeam(g, [tx, 5, tz], [tx, 27, tz], 1.15, 1.15, pal.oak, 'timber');
  // Four horizontal oak rails
  for (const ry of [6, 12, 18, 25]) {
    drawBeam(g, [hx, ry, hz], [tx, ry, tz], 0.95, 0.95, pal.oakLight, 'timber');
  }
  // Diagonal anti-sag timber brace
  drawBeam(g, [hx, 6, hz], [tx, 25, tz], 0.95, 0.95, pal.oak, 'timber');
}

export function buildAtomicBuffers(ctx = {}) {
  const g = buildGrid();
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 1.0,
    heightGroundShade: 0.08,
    pivotOrigin: 'feet_bottom_center',
  });
  return {
    buffers: meshed.buffers,
    bounds: meshed.bounds,
    stats: meshed.stats,
    voxelGrid: g,
  };
}

export function build(idOrCtx = entryId, ctxArg = {}) {
  const ctx = (idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) ? idOrCtx : (ctxArg || {});
  const g = buildGrid();
  const handle = finish(entryId, g, ctx, {
    frontageSpec,
    interactionSockets,
    fluidContainers,
    groundOffsetY: 0,
  });
  handle.object3D.userData.frontageSpec = frontageSpec;
  handle.buildAtomicBuffers = () => buildAtomicBuffers(ctx);
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  frontageSpec,
  interactionSockets,
  fluidContainers,
  build,
  buildVisual,
  buildAtomicBuffers,
});
