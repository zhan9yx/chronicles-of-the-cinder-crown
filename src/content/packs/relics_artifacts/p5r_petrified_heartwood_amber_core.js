/**
 * @file src/content/packs/relics_artifacts/p5r_petrified_heartwood_amber_core.js
 * Session 5 Phase 5 (Wave P5F33 / Seat neon02) standalone Part R relic module:
 * `c5_rel_petrified_heartwood_amber_core` (`pack_c2_relics_artifacts_curios`).
 *
 * Millennial Petrified-Heartwood Amber Entombed Crystal-Beetle Core
 * (千年古树琥珀封存虫晶核):
 * - Stepped petrified ancient-tree gnarled root display plinth grounded strictly
 *   flush at y = 0 (`matte_voxel`), sculpted with six twisting silicified roots,
 *   recessed waist molding grooves (`g.clear()`), and a deep emerald velvet cushion.
 * - Front riveted forged-brass chronicle nameplate accented with a vermilion wax
 *   seal, plus four curved forged-brass cradling prongs gripping the amber stone
 *   (`metallic_forged` + `matte_voxel`).
 * - Large multifaceted raw golden-amber boulder (`translucent_crystal`) hollowed
 *   through its center (`g.clear()`) with tiny ancient air-bubble inclusions.
 * - Spread-winged ancient star-crystal beetle matriarch entombed at the heart of
 *   the amber, sculpted with twin horns, parted elytra, and sweeping luminous
 *   star-cyan and astral-violet wings (`emissive_glow`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c5_rel_petrified_heartwood_amber_core';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_relics_artifacts_curios';
export const VOXEL_SIZE = 0.008;

const VS = VOXEL_SIZE;
const GRID_W = 44;
const GRID_H = 50;
const GRID_D = 44;

const CX = 22;
const CZ = 22;
const AMBER_Y = 28;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '千年古树琥珀封存虫晶核',
  nameEn: 'Millennial Petrified-Heartwood Amber Crystal-Beetle Core',
  category: 'relic',
  subCategory: 'ancient_amber_relic',
  voxelSizeMeters: VOXEL_SIZE,
  entombedSpecimen: 'ancient_star_crystal_beetle',
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'amber_core_inspect',
      kind: 'inspect_relic',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.58 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.36 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.66 }),
        yawRad: 0,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'petrified_amber_core_clue',
      kind: 'clue',
      socket: 'amber_core_inspect',
      at: Object.freeze([0, 0.22, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function hash3(x, y, z) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function setSafe(g, x, y, z, col, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= GRID_W || iy < 0 || iy >= GRID_H || iz < 0 || iz >= GRID_D) return;
  if (col != null && col !== 0) {
    g.set(ix, iy, iz, col, mat);
  }
}

function clearSafe(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= GRID_W || iy < 0 || iy >= GRID_H || iz < 0 || iz >= GRID_D) return;
  g.clear(ix, iy, iz);
}

function octDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678);
}

/**
 * Builds the stepped petrified ancient-tree gnarled root plinth strictly flush
 * at y = 0, inlaid with a deep emerald velvet pad, front riveted brass chronicle
 * nameplate with vermilion wax seal, and four forged-brass cradling prongs.
 */
function buildPetrifiedRootPlinth(g, pal) {
  // 1. Stepped octagonal petrified heartwood plinth (y = 0..10)
  for (let y = 0; y <= 10; y += 1) {
    let rOct;
    if (y <= 1) rOct = 15.8;
    else if (y <= 4) rOct = 14.4;
    else if (y <= 7) rOct = 13.0;
    else rOct = 13.6; // flared root-bowl rim

    for (let dx = -16; dx <= 16; dx += 1) {
      for (let dz = -16; dz <= 16; dz += 1) {
        const od = octDist(dx, dz);
        if (od > rOct) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const isEdge = od > rOct - 1.3;
        const h = hash3(x, y, z);
        const p = y === 0
          ? pal.petriDark
          : isEdge
            ? pal.petriFossil
            : h > 0.75
              ? pal.petriMineral
              : pal.petriWood;
        setSafe(g, x, y, z, p(x, y, z), 'timber_petrified');
      }
    }
  }

  // Carve recessed horizontal waist molding groove at y = 5 via g.clear()
  for (let dx = -14; dx <= 14; dx += 1) {
    for (let dz = -14; dz <= 14; dz += 1) {
      const od = octDist(dx, dz);
      if (od >= 12.2 && od <= 13.6) {
        clearSafe(g, CX + dx, 5, CZ + dz);
      }
    }
  }

  // 2. Six gnarled, twisting petrified ancient-tree roots arching up to cradle the amber stone
  for (let k = 0; k < 6; k += 1) {
    const baseAng = (k * Math.PI) / 3 + 0.25;
    for (let step = 0; step <= 14; step += 1) {
      const t = step / 14;
      const twistAng = baseAng + Math.sin(t * Math.PI) * 0.28;
      const rad = 14.8 - t * 3.8 + Math.sin(t * Math.PI) * 1.1;
      const ry = Math.round(2 + t * 13);
      const rx = Math.round(CX + Math.cos(twistAng) * rad);
      const rz = Math.round(CZ + Math.sin(twistAng) * rad);

      const thick = step <= 10 ? 1 : 0;
      for (let dx = -thick; dx <= thick; dx += 1) {
        for (let dz = -thick; dz <= thick; dz += 1) {
          if (Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
          const pRoot = (dx === 0 && dz === 0) ? pal.petriFossil : pal.petriBark;
          setSafe(g, rx + dx, ry, rz + dz, pRoot(rx + dx, ry, rz + dz), 'timber_petrified');
        }
      }
    }
  }

  // 3. Deep emerald velvet cushion pad recessed into the top root-cradle bowl (y = 9..11)
  for (let dx = -11; dx <= 11; dx += 1) {
    for (let dz = -11; dz <= 11; dz += 1) {
      const od = octDist(dx, dz);
      if (od > 10.6) continue;
      const x = CX + dx;
      const z = CZ + dz;
      clearSafe(g, x, 10, z);
      const h = hash3(x, 10, z);
      const pVel = h > 0.65 ? pal.emeraldBright : (h < 0.25 ? pal.emeraldDeep : pal.emeraldVelvet);
      setSafe(g, x, 9, z, pal.emeraldDeep(x, 9, z), 'cloth_velvet');
      setSafe(g, x, 10, z, pVel(x, 10, z), 'cloth_velvet');
      if (od <= 9.2) {
        setSafe(g, x, 11, z, pVel(x, 11, z), 'cloth_velvet');
      }
    }
  }

  // 4. Front riveted forged-brass chronicle nameplate with vermilion wax seal (z = CZ + 15, y = 2..6)
  for (let dx = -6; dx <= 6; dx += 1) {
    for (let y = 2; y <= 6; y += 1) {
      const x = CX + dx;
      const isBorder = Math.abs(dx) === 6 || y === 2 || y === 6;
      const isRivet = Math.abs(dx) === 5 && (y === 3 || y === 5);
      const isDateStroke = y === 4 && dx >= -4 && dx <= 2 && dx % 2 === 0;
      const p = isRivet
        ? pal.brassGold
        : isBorder
          ? pal.brassAged
          : isDateStroke
            ? pal.petriDark
            : pal.brassBright;
      const mat = isDateStroke ? 'timber_petrified' : 'metallic_forged';
      setSafe(g, x, y, CZ + 15, p(x, y, CZ + 15), mat);
    }
  }
  // Vermilion chronicle wax seal stamped onto lower-right corner of the brass nameplate
  for (let dx = 3; dx <= 5; dx += 1) {
    for (let y = 2; y <= 4; y += 1) {
      const isCenter = dx === 4 && y === 3;
      const pWax = isCenter ? pal.waxBright : pal.waxVermilion;
      setSafe(g, CX + dx, y, CZ + 16, pWax(CX + dx, y, CZ + 16), 'wax_seal');
    }
  }

  // 5. Four curved forged-brass cradling prongs gripping the lower amber facets (y = 10..24)
  const prongDirs = [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ];
  for (const [sx, sz] of prongDirs) {
    for (let step = 0; step <= 14; step += 1) {
      const t = step / 14;
      const rad = 9.4 + Math.sin(t * Math.PI) * 3.1 - t * 0.9;
      const py = Math.round(10 + t * 14);
      const px = Math.round(CX + sx * rad * 0.72);
      const pz = Math.round(CZ + sz * rad * 0.72);
      const p = step >= 11 ? pal.brassGold : pal.brassMid;
      setSafe(g, px, py, pz, p(px, py, pz), 'metallic_forged');
      if (step <= 10) {
        setSafe(g, px, py, pz - sz, pal.brassAged(px, py, pz - sz), 'metallic_forged');
      }
    }
  }
}

/**
 * Sculpts the large multifaceted raw golden-amber boulder (`translucent_crystal`)
 * hollowed through its center (`g.clear()`) to showcase the spread-winged ancient
 * star-crystal beetle matriarch (`emissive_glow` + dark chitin outline accents).
 */
function buildAmberRawStoneAndCrystalBeetle(g, pal) {
  // 1. Large multifaceted raw golden-amber stone (y = 12..46)
  for (let y = 12; y <= 46; y += 1) {
    const dy = y - AMBER_Y; // -16..18
    // Organic asymmetric raw amber crystal profile: wide belly around y = 26..30, jagged crown at y = 46
    const normY = dy / (dy >= 0 ? 18.2 : 16.2);
    const rBase = Math.max(1.8, 12.2 * (1 - Math.pow(Math.abs(normY), 1.55) * 0.86));
    const rInner = Math.max(0, rBase - 2.3);

    for (let dx = -13; dx <= 13; dx += 1) {
      for (let dz = -13; dz <= 13; dz += 1) {
        // Asymmetric mineral cleavage facet distortion
        const ang = Math.atan2(dz, dx);
        const facetMod = 1 + Math.cos(ang * 5 + dy * 0.08) * 0.09;
        const dFacet = (octDist(dx, dz) * 0.85 + Math.hypot(dx, dz) * 0.15) / facetMod;
        if (dFacet > rBase) continue;

        const x = CX + dx;
        const z = CZ + dz;

        if (dFacet < rInner && dy >= -10 && dy <= 11) {
          // Hollow central amber chamber via g.clear() so the entombed beetle glows clearly
          clearSafe(g, x, y, z);
          continue;
        }

        const h = hash3(x, y, z);
        const isEdgeFacet = dFacet > rBase - 1.15;
        let pAmber = pal.amberGold;
        if (y <= 16 || (isEdgeFacet && h < 0.45)) {
          pAmber = pal.amberCognac;
        } else if (y >= 40 || (isEdgeFacet && dy > 4)) {
          pAmber = pal.amberSun;
        } else if (h > 0.65) {
          pAmber = pal.amberHoney;
        } else if (h < 0.22) {
          pAmber = pal.amberDeep;
        }
        setSafe(g, x, y, z, pAmber(x, y, z), 'translucent_crystal');
      }
    }
  }

  // Three tiny ancient trapped air-bubble voids near the amber margins via g.clear()
  clearSafe(g, CX - 7, AMBER_Y + 9, CZ + 3);
  clearSafe(g, CX + 8, AMBER_Y - 6, CZ + 2);
  clearSafe(g, CX - 5, AMBER_Y - 8, CZ - 5);

  // 2. Entombed Spread-Winged Ancient Star-Crystal Beetle Matriarch (`emissive_glow`)
  //    Centered at (CX, AMBER_Y, CZ), facing upward (+Y) and slightly forward (+Z)
  // 2a. Sculpted elongated star-crystal abdomen & domed thorax (dy = -7..+4)
  for (let dy = -7; dy <= 4; dy += 1) {
    const rx = dy >= 1 ? 2.4 : (dy >= -3 ? 2.9 : Math.max(1.2, 2.8 - (-3 - dy) * 0.45));
    const rz = 2.0;
    for (let dx = -3; dx <= 3; dx += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) > 1.0) continue;
        const x = CX + dx;
        const y = AMBER_Y + dy;
        const z = CZ + dz;
        const isSegmentLine = dy === 0 || dy === -3 || dy === -5;
        const pBody = isSegmentLine
          ? pal.beetleViolet
          : Math.abs(dx) <= 1 && dz >= 0
            ? pal.beetleCoreWhite
            : pal.beetleCyan;
        setSafe(g, x, y, z, pBody(x, y, z), 'emissive_glow');
      }
    }
  }

  // 2b. Head & dramatic twin-pronged star-crystal stag horns (dy = +5..+10)
  for (let dx = -1; dx <= 1; dx += 1) {
    setSafe(g, CX + dx, AMBER_Y + 5, CZ, pal.beetleViolet(CX + dx, AMBER_Y + 5, CZ), 'emissive_glow');
    setSafe(g, CX + dx, AMBER_Y + 5, CZ + 1, pal.beetleCyan(CX + dx, AMBER_Y + 5, CZ + 1), 'emissive_glow');
  }
  for (const side of [-1, 1]) {
    const hornPts = [
      [CX + side * 2, AMBER_Y + 6, CZ + 1],
      [CX + side * 3, AMBER_Y + 7, CZ + 1],
      [CX + side * 3, AMBER_Y + 8, CZ + 2],
      [CX + side * 2, AMBER_Y + 9, CZ + 2],
      [CX + side * 1, AMBER_Y + 10, CZ + 2],
    ];
    for (const [hx, hy, hz] of hornPts) {
      setSafe(g, hx, hy, hz, pal.beetleCoreWhite(hx, hy, hz), 'emissive_glow');
    }
  }

  // 2c. Parted glowing elytra wing-cases angling up at +-38 deg & sweeping spread gossamer underwings
  for (const side of [-1, 1]) {
    // Parted armored elytra shells curving outward & upward (step 0..7)
    for (let s = 1; s <= 7; s += 1) {
      const ex = Math.round(CX + side * (1.8 + s * 0.85));
      const ey = Math.round(AMBER_Y + 1.5 + s * 0.72);
      const ez = CZ + 1;
      setSafe(g, ex, ey, ez, pal.beetleViolet(ex, ey, ez), 'emissive_glow');
      setSafe(g, ex, ey - 1, ez, pal.beetleCyan(ex, ey - 1, ez), 'emissive_glow');
    }

    // Sweeping spread translucent-glowing underwings fanning out to dx = +-9, dy = -4..+5
    for (let u = 2; u <= 9; u += 1) {
      const yTop = Math.round(AMBER_Y + 3.5 + (u - 2) * 0.28);
      const yBot = Math.round(AMBER_Y - 3.2 + (u - 2) * 0.45);
      for (let y = yBot; y <= yTop; y += 1) {
        const wx = CX + side * u;
        const wz = CZ;
        const isWingEdge = y === yTop || y === yBot || u >= 8;
        const pWing = isWingEdge
          ? pal.beetleCoreWhite
          : (u + y) % 3 === 0
            ? pal.beetleViolet
            : pal.beetleCyan;
        setSafe(g, wx, y, wz, pWing(wx, y, wz), 'emissive_glow');
      }
    }

    // Three delicate tucked legs on each side of the thorax
    for (const ly of [-4, -1, 2]) {
      setSafe(g, CX + side * 3, AMBER_Y + ly, CZ - 2, pal.beetleViolet(CX + side * 3, AMBER_Y + ly, CZ - 2), 'emissive_glow');
      setSafe(g, CX + side * 4, AMBER_Y + ly - 1, CZ - 2, pal.beetleCyan(CX + side * 4, AMBER_Y + ly - 1, CZ - 2), 'emissive_glow');
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = Number(ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const g = grid(GRID_W, GRID_H, GRID_D, VS);

  const pal = {
    petriDark: paint('timber', 0x2a2420),
    petriBark: paint('timber', 0x423830),
    petriWood: paint('timber', 0x574b40),
    petriFossil: paint('plaster', 0x7a7064),
    petriMineral: paint('plaster', 0x998e7e),

    emeraldDeep: paint('silk', 0x0b2e1d),
    emeraldVelvet: paint('silk', 0x145234),
    emeraldBright: paint('silk', 0x22784d),

    waxVermilion: paint('plaster', 0xc4201c),
    waxBright: paint('plaster', 0xe83b2e),

    brassAged: paint('metal', 0x735424),
    brassMid: paint('metal', 0xa67e36),
    brassBright: paint('metal', 0xd1a448),
    brassGold: paint('metal', 0xf0c960),

    amberCognac: paint('glaze', 0x9c420a),
    amberDeep: paint('glaze', 0xbf5c12),
    amberGold: paint('glaze', 0xe0861c),
    amberHoney: paint('glaze', 0xf2ad32),
    amberSun: paint('glaze', 0xffd666),

    beetleViolet: paint('glaze', 0x7e5cff),
    beetleCyan: paint('glaze', 0x3ce4ff),
    beetleCoreWhite: paint('glaze', 0xd8fcff),
  };

  buildPetrifiedRootPlinth(g, pal);
  buildAmberRawStoneAndCrystalBeetle(g, pal);

  const handle = finish(id, g, { ...ctx, lod: lodLevel, lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
  handle.kineticParts = [];
  return handle;
}

export function buildVisual(ctx = {}) {
  return build(ASSET_ID, ctx);
}

export function createInstance(ctx = {}) {
  return buildVisual(ctx);
}

const DEFAULT_BOUNDS = Object.freeze({
  min: Object.freeze({ x: -0.132, y: 0, z: -0.132 }),
  max: Object.freeze({ x: 0.132, y: 0.376, z: 0.132 }),
});

const COLLIDERS = Object.freeze([
  Object.freeze({
    id: `col_${ASSET_ID}`,
    kind: 'aabb',
    layerMask: 2,
    isTrigger: false,
    ownerId: ASSET_ID,
    floorId: 0,
    revision: 1,
    tag: 'relic_curio',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '千年古树琥珀封存虫晶核',
  nameEn: 'Millennial Petrified-Heartwood Amber Crystal-Beetle Core',
  lore: '由硅化古树盘根阶梯展座与深翠天鹅绒软垫托举的硕大金珀多面原石，底座前嵌黄铜火漆纪年铭牌与四角托爪，通透琥珀深处完整封存着一只展翅流光的远古星晶甲虫母体。',
  category: 'relic',
  domain: 'relics_artifacts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'amber_core', 'petrified_wood', 'crystal_beetle', 'ancient_fossil']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'relic',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 4,
    maxVertices: 45000,
    declaredVertices: 28000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['timber_petrified', 'translucent_crystal', 'metallic_forged', 'emissive_glow', 'cloth_velvet', 'wax_seal']),
    instanced: true,
    voxelSizeMeters: VOXEL_SIZE,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads']),
  }),
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
  createInstance,
});

export const ENTRIES = Object.freeze([ASSET_ENTRY]);
export default ASSET_ENTRY;
