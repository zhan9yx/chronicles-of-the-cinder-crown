/**
 * @file src/content/packs/culinary_tableware/p4d_shellbowl_steamed_mimic_crab_roe.js
 * Session 5 Phase 4 (Wave P4F20 / Seat neon04) standalone culinary tableware module:
 * `c2_dish_shellbowl_steamed_mimic_crab_roe` (pack_c2_culinary_tableware_feasts).
 *
 * Shellbowl Steamed Mimic Crab Roe (贝壳碗清蒸拟态蟹黄):
 * - Shallow chiseled dark slate tray strictly grounded at y = 0 (`glazed_ceramic`)
 *   filled with a shimmering bed of coarse dark sea-salt crystals
 *   (`translucent_crystal`), cradling a large fluted pearlescent scallop-shell
 *   bowl (`glazed_ceramic`) brimming with velvety golden-orange steamed crab
 *   roe custard topped with sweet white-and-coral crab claw meat, fine ginger
 *   julienne, and green scallion slivers, accompanied by a forged brass tasting
 *   spoon (`metallic_forged`) and gentle rising translucent steam wisps
 *   (`translucent_crystal`).
 */

import { grid, paint, strand, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';
import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';

export const ASSET_ID = 'c2_dish_shellbowl_steamed_mimic_crab_roe';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_culinary_tableware_feasts';
export const VOXEL_SIZE = 0.006;

const VS = VOXEL_SIZE;
const GRID_W = 60;
const GRID_H = 26;
const GRID_D = 48;
const SH_CX = 25;
const SH_CZ = 25;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '贝壳碗清蒸拟态蟹黄',
  category: 'small_prop',
  subCategory: 'tavern_banquet_dish',
  voxelSizeMeters: VOXEL_SIZE,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.072 }),
  serving: Object.freeze({ portions: 1, style: 'scallop_shell_bowl' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['banquet', 'seafood', 'crab_roe', 'shell_bowl', 'custard', 'tray', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.14, 0.24]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.14, 0.24]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

function hash3D(x, y, z, seed) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 2147483647) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function roundedRectSDF(x, z, cx, cz, halfX, halfZ, cornerR) {
  const qx = Math.max(0, Math.abs(x - cx) - (halfX - cornerR));
  const qz = Math.max(0, Math.abs(z - cz) - (halfZ - cornerR));
  return Math.hypot(qx, qz) - cornerR;
}

/**
 * Downsamples a full-resolution voxel grid by 2x along all three axes into a
 * half-resolution grid preserving dominant material channel and color hex.
 */
function downsampleGrid2x(src) {
  const dw = Math.ceil(src.dimX / 2);
  const dh = Math.ceil(src.dimY / 2);
  const dd = Math.ceil(src.dimZ / 2);
  const dg = grid(dw, dh, dd, src.voxelSizeMeters * 2);

  for (let dy = 0; dy < dh; dy += 1) {
    const sy0 = dy * 2;
    for (let dz = 0; dz < dd; dz += 1) {
      const sz0 = dz * 2;
      for (let dx = 0; dx < dw; dx += 1) {
        const sx0 = dx * 2;
        let chosenHex = 0;
        let chosenMatKey = 1;
        let bestScore = -1;

        for (let oy = 0; oy < 2; oy += 1) {
          const sy = sy0 + oy;
          if (sy >= src.dimY) continue;
          for (let oz = 0; oz < 2; oz += 1) {
            const sz = sz0 + oz;
            if (sz >= src.dimZ) continue;
            for (let ox = 0; ox < 2; ox += 1) {
              const sx = sx0 + ox;
              if (sx >= src.dimX) continue;
              const cell = src.get(sx, sy, sz);
              if (!cell) continue;
              const hex = cell & 0xffffff;
              if (!hex) continue;
              const matId = cell >>> 24;
              const matKey = src.materialKeys[matId] || 1;
              const score = dy === 0 ? (2 - oy) : (oy + 1);
              if (score > bestScore) {
                bestScore = score;
                chosenHex = hex;
                chosenMatKey = matKey;
              }
            }
          }
        }

        if (chosenHex) {
          dg.set(dx, dy, dz, chosenHex, chosenMatKey);
        }
      }
    }
  }
  return dg;
}

/**
 * Stamps the shallow chiseled dark slate tray strictly grounded at gy = 0
 * (`glazed_ceramic`) and fills its well with coarse dark sea-salt crystals
 * (`translucent_crystal`).
 */
function buildSlateTrayAndSeaSalt(g, pal) {
  const cx = 30;
  const cz = 24;

  for (let y = 0; y <= 3; y += 1) {
    const hx = y === 0 ? 25.5 : 26.2;
    const hz = y === 0 ? 17.5 : 18.2;
    for (let z = 4; z <= GRID_D - 5; z += 1) {
      for (let x = 2; x <= GRID_W - 3; x += 1) {
        const d = roundedRectSDF(x, z, cx, cz, hx, hz, 2.2);
        if (d > 0) continue;

        const isRim = d >= -2.0;
        if (y === 3 && !isRim) {
          // Bed of coarse dark sea-salt crystals inside the shallow slate well
          const n = hash3D(x, y, z, 19);
          const col = n > 0.72
            ? pal.saltBright(x, y, z)
            : (n > 0.35 ? pal.saltMid(x, y, z) : pal.saltDark(x, y, z));
          g.set(x, 2, z, col, 'translucent_crystal');
          if (n > 0.42) {
            g.set(x, 3, z, n > 0.78 ? pal.saltBright(x, 3, z) : pal.saltMid(x, 3, z), 'translucent_crystal');
          }
          continue;
        }

        if (y <= 1 || isRim) {
          const n = hash3D(x, y, z, 11);
          let col = pal.slateMid(x, y, z);
          if (y === 0 || n < 0.35) col = pal.slateDark(x, y, z);
          else if (y === 3 && d >= -0.9) col = pal.slateEdge(x, y, z);
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * Stamps the large fluted pearlescent scallop-shell bowl with hinged shell ears
 * and radiating fluted ribs (`glazed_ceramic`), brimming with velvety
 * golden-orange steamed crab roe custard.
 */
function buildScallopShellAndCrabRoe(g, pal) {
  const hingeZ = SH_CZ - 11.5;

  // 1. Fluted pearlescent scallop-shell bowl (gy = 3..12)
  for (let y = 3; y <= 12; y += 1) {
    const t = (y - 3) / 9;
    const scale = 0.52 + Math.sin(t * Math.PI * 0.5) * 0.48;

    for (let z = 9; z <= 40; z += 1) {
      for (let x = 7; x <= 43; x += 1) {
        const dx = x - SH_CX;
        const dz = z - SH_CZ;
        const fanAng = Math.atan2(dx, z - hingeZ);
        const flute = Math.cos(fanAng * 11);

        // Fan-shaped scallop contour with subtle scalloped rib wave on the +Z rim
        const rx = (15.4 + 0.65 * flute) * scale;
        const rz = (13.4 + 0.65 * flute) * scale;
        const ell = Math.hypot(dx / rx, dz / rz);

        // Hinged scallop shell wings/ears at the back (-Z)
        const inEar = y >= 5 && y <= 9 && z >= 11 && z <= 15 && Math.abs(dx) <= 8.2 * scale + 1.5;

        if (ell > 1.0 && !inEar) continue;

        const isShellWall = y <= 5 || ell >= 0.84 || inEar;
        if (isShellWall) {
          let col;
          if (y <= 5 || ell >= 0.94) {
            col = flute > 0.25 ? pal.shellBlush(x, y, z) : pal.shellShadow(x, y, z);
          } else if (flute > 0.35) {
            col = pal.shellPearl(x, y, z);
          } else {
            col = hash3D(x, y, z, 31) > 0.55 ? pal.shellIridescent(x, y, z) : pal.shellBlush(x, y, z);
          }
          g.set(x, y, z, col, 'glazed_ceramic');
        } else if (y >= 6 && y <= 11) {
          // Velvety golden-orange steamed crab roe custard filling the shell well
          const swirl = Math.sin(dx * 0.35 + dz * 0.28) * Math.cos(dz * 0.4 - dx * 0.2);
          const n = hash3D(x, y, z, 41);
          let col = pal.roeGold(x, y, z);
          if (swirl > 0.45 || n > 0.82) col = pal.roeDeep(x, y, z);
          else if (swirl > 0.1 || y <= 8) col = pal.roeOrange(x, y, z);
          else if (y === 11 && n > 0.45) col = pal.roeBright(x, y, z);
          g.set(x, y, z, col, 'glazed_ceramic');
        }
      }
    }
  }
}

/**
 * Stamps sweet white-and-coral crab claw meat, fine golden ginger julienne,
 * crisp green scallion slivers (`glazed_ceramic`), and continuous rising
 * translucent steam wisps (`translucent_crystal`).
 */
function buildCrabGarnishAndSteam(g, pal) {
  // 1. Two plump sweet white crab claw meat pieces with coral-red tips atop the custard
  const claws = [
    { cx: SH_CX - 3.2, cy: 12.2, cz: SH_CZ - 1.0, yaw: 0.45 },
    { cx: SH_CX + 3.5, cy: 12.1, cz: SH_CZ + 2.2, yaw: -2.55 },
  ];
  for (const c of claws) {
    const cosY = Math.cos(c.yaw);
    const sinY = Math.sin(c.yaw);
    for (let u = -4; u <= 4; u += 1) {
      const wMax = u > 1 ? 1.5 : 2.3;
      for (let v = -3; v <= 3; v += 1) {
        if (Math.hypot(u / 4.2, v / wMax) > 1.0) continue;
        for (let dy = 0; dy <= 2; dy += 1) {
          if (dy === 2 && Math.hypot(u / 3.2, v / (wMax * 0.7)) > 1.0) continue;
          const gx = Math.round(c.cx + u * cosY - v * sinY);
          const gy = Math.round(c.cy + dy);
          const gz = Math.round(c.cz + u * sinY + v * cosY);
          if (gy >= GRID_H - 1) continue;

          let col = pal.crabWhite(gx, gy, gz);
          if (u >= 2) col = pal.crabRedTip(gx, gy, gz);
          else if (u >= 0 && dy >= 1) col = pal.crabPink(gx, gy, gz);
          g.set(gx, gy, gz, col, 'glazed_ceramic');
        }
      }
    }
  }

  // 2. Fine golden ginger julienne strands & bright green scallion slivers
  const gingerStrands = [
    [[SH_CX - 1, 12, SH_CZ - 5], [SH_CX + 2, 12, SH_CZ - 2]],
    [[SH_CX - 5, 12, SH_CZ + 3], [SH_CX - 1, 12, SH_CZ + 5]],
    [[SH_CX + 3, 12, SH_CZ - 4], [SH_CX + 6, 12, SH_CZ - 1]],
  ];
  for (const pts of gingerStrands) {
    strand(g, pts, (x, y, z) => pal.gingerPale(x, y, z), 0, 'glazed_ceramic');
  }

  const scallions = [
    [[SH_CX - 4, 12, SH_CZ - 4], [SH_CX - 1, 12, SH_CZ - 3]],
    [[SH_CX + 1, 12, SH_CZ + 5], [SH_CX + 5, 12, SH_CZ + 4]],
    [[SH_CX - 2, 13, SH_CZ + 1], [SH_CX + 1, 13, SH_CZ + 2]],
    [[SH_CX + 4, 12, SH_CZ - 2], [SH_CX + 7, 12, SH_CZ]],
  ];
  for (const pts of scallions) {
    strand(
      g,
      pts,
      (x, y, z) => ((x + z) % 2 === 0 ? pal.scallionBright(x, y, z) : pal.scallionDeep(x, y, z)),
      0,
      'glazed_ceramic'
    );
  }

  // 3. Light continuous translucent steam wisps rising gently from the hot roe custard
  const steamWisps = [
    [
      [SH_CX - 1, 12, SH_CZ - 2],
      [SH_CX - 2, 15, SH_CZ - 1],
      [SH_CX, 18, SH_CZ - 2],
      [SH_CX - 1, 22, SH_CZ - 1],
    ],
    [
      [SH_CX + 3, 12, SH_CZ + 1],
      [SH_CX + 4, 15, SH_CZ + 2],
      [SH_CX + 2, 18, SH_CZ + 1],
      [SH_CX + 3, 21, SH_CZ + 2],
    ],
  ];
  for (const pts of steamWisps) {
    strand(
      g,
      pts,
      (x, y, z) => (y >= 19 ? pal.steamTip(x, y, z) : pal.steamCore(x, y, z)),
      0,
      'translucent_crystal'
    );
  }
}

/**
 * Stamps the small forged brass tasting spoon resting along the right side of
 * the dark slate tray (`metallic_forged`).
 */
function buildBrassSpoon(g, pal) {
  const sx = 47;
  // Rounded forged brass spoon bowl at z = 27..35, gy = 3..4
  for (let z = 26; z <= 36; z += 1) {
    for (let x = sx - 3; x <= sx + 3; x += 1) {
      const ell = Math.hypot((x - sx) / 2.7, (z - 31) / 4.1);
      if (ell > 1.0) continue;
      if (ell >= 0.56) {
        g.set(x, 4, z, pal.brassBright(x, 4, z), 'metallic_forged');
        g.set(x, 3, z, pal.brassDark(x, 3, z), 'metallic_forged');
      } else {
        g.set(x, 3, z, pal.brassMid(x, 3, z), 'metallic_forged');
      }
    }
  }

  // Slender forged brass handle running along z = 11..26
  for (let z = 11; z <= 26; z += 1) {
    const t = (26 - z) / 15;
    const hy = Math.round(3.5 + t * 1.4);
    const halfW = z <= 13 ? 1 : 0;
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      g.set(sx + dx, hy, z, pal.brassBright(sx + dx, hy, z), 'metallic_forged');
      g.set(sx + dx, Math.max(3, hy - 1), z, pal.brassDark(sx + dx, Math.max(3, hy - 1), z), 'metallic_forged');
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    slateDark: paint('ashlar', 0x22262b),
    slateMid: paint('ashlar', 0x343a42),
    slateEdge: paint('ashlar', 0x4d5661),

    saltDark: paint('glaze', 0x5c646e),
    saltMid: paint('glaze', 0x8f99a3),
    saltBright: paint('glaze', 0xc9d3dc),

    shellPearl: paint('glaze', 0xf7efe6),
    shellBlush: paint('glaze', 0xedd2c5),
    shellShadow: paint('glaze', 0xc7b0a5),
    shellIridescent: paint('glaze', 0xdbe8ed),

    roeGold: paint('glaze', 0xf0a624),
    roeOrange: paint('glaze', 0xe37417),
    roeBright: paint('glaze', 0xffcc52),
    roeDeep: paint('glaze', 0xc94812),

    crabWhite: paint('plaster', 0xfaf6f0),
    crabPink: paint('plaster', 0xf2a38a),
    crabRedTip: paint('glaze', 0xd93621),

    gingerPale: paint('plaster', 0xf2dc88),
    scallionBright: paint('glaze', 0x3ba834),
    scallionDeep: paint('glaze', 0x226e22),

    steamCore: paint('glaze', 0xe3f2fa),
    steamTip: paint('glaze', 0xffffff),

    brassDark: paint('metal', 0x8a641c),
    brassMid: paint('metal', 0xba8f32),
    brassBright: paint('metal', 0xe8c45e),
  };

  // 1. Shallow dark slate tray grounded at gy = 0 & dark sea-salt crystal bed
  buildSlateTrayAndSeaSalt(g, pal);

  // 2. Large fluted pearlescent scallop-shell bowl & velvety golden crab roe custard
  buildScallopShellAndCrabRoe(g, pal);

  // 3. Sweet white crab claw meat, ginger julienne, scallion slivers & rising steam wisps
  buildCrabGarnishAndSteam(g, pal);

  // 4. Small forged brass tasting spoon resting beside the shell bowl
  buildBrassSpoon(g, pal);

  // Explicit 2x downsampling for LOD1 so lod1Vertices is ~25%-38% of lod0Vertices
  const targetGrid = isLod1 ? downsampleGrid2x(g) : g;
  const finishCtx = isLod1 ? { ...ctx, lodLevel: 0, lod: 0 } : ctx;

  const handle = finish(id || ASSET_ID, targetGrid, finishCtx, {
    spec,
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts,
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.kineticParts = kineticParts;
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.162, y: 0, z: -0.114 }),
  max: Object.freeze({ x: 0.162, y: 0.138, z: 0.114 }),
});

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  packId: PACK_ID,
  name: '贝壳碗清蒸拟态蟹黄',
  nameEn: 'Shellbowl Steamed Mimic Crab Roe',
  lore: '浅口深灰页岩托盘稳贴桌面，盘内铺满粗粒海盐晶床，托起一只硕大珠光棱纹扇贝碗，碗中盛满绵密金橙的清蒸拟态蟹黄羹，顶层点缀洁白蟹钳肉、细姜丝与翠绿葱丝，袅袅热气升腾，旁配黄铜小匙。',
  category: 'small_prop',
  domain: 'culinary_tableware',
  craftTier: MASTER,
  tags: Object.freeze(['culinary', 'banquet', 'seafood', 'crab_roe', 'shell_bowl', 'custard', 'tray', 'small_prop']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  voxelSizeMeters: VOXEL_SIZE,
  groundOffsetY: 0,
  bounds: DEFAULT_BOUNDS,
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  buildVisual,
  build,
  createInstance,
  dispose: (visual) => {
    visual?.dispose?.();
  },
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
