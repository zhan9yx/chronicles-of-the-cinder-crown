/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/p5r_mhb_prt_boulder_armadillo_rimeshell.js
 * Session 5 Phase 5 (Wave P5F23 / Seat neon02) standalone Part R relic module:
 * `c11_mhb_prt_boulder_armadillo_rimeshell` (`pack_c11_mh_ecosystem_mid_tier_beasts`).
 *
 * Rimeplate Armadillo Glacial Carapace (霜甲犰冰棱壳):
 * - Chamfered charred-oak armorer's specimen plinth grounded strictly flush at y = 0
 *   (`matte_voxel`) with forged-iron corner brackets and a front riveted bronze
 *   specimen nameplate (`metallic_forged`).
 * - Twin curved forged-iron display cradle prongs and rear support strut holding the
 *   pried dorsal carapace at a showcase angle (`metallic_forged`).
 * - Curved three-band slate-blue keratinous armadillo bone-plate shell (`matte_voxel`)
 *   with pale rime-frost mottling, hollowed inner underside (`g.clear()`), and pried
 *   rim notches.
 * - Tessellated hexagonal glacial rime-crystal facets (`translucent_crystal`) crowned
 *   with a central dorsal ice-prism ridge, accented by cold glacial frost veins
 *   glowing subtly inside the hexagonal plate seams (`emissive_glow`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_mhb_prt_boulder_armadillo_rimeshell';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
export const VOXEL_SIZE = 0.012;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 38;
const GRID_D = 44;

const CX = 27;
const CZ = 22;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '霜甲犰冰棱壳',
  nameEn: 'Rimeplate Armadillo Glacial Carapace',
  category: 'relic',
  subCategory: 'monster_part_trophy',
  voxelSizeMeters: VOXEL_SIZE,
  sourceMonster: 'rimeplate_boulder_armadillo',
  materialGrade: 'quenched_frost_plate',
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'rimeshell_inspect',
      kind: 'inspect_trophy',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.68 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.44 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.76 }),
        yawRad: 0,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'rimeshell_carapace_specimen',
      kind: 'clue',
      socket: 'rimeshell_inspect',
      at: Object.freeze([0, 0.24, 0.04]),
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

/**
 * Returns normalized hexagonal cell distance in [0..1] for a 2D point (u, v)
 * on a staggered hexagonal tile grid of cell radius `scale`.
 */
function hexCellDist(u, v, scale) {
  const q = u / scale;
  const r = v / (scale * 0.8660254);
  const row = Math.round(r);
  const colOffset = (row & 1) !== 0 ? 0.5 : 0;
  const col = Math.round(q - colOffset) + colOffset;
  const dx = Math.abs(q - col);
  const dy = Math.abs(r - row) * 0.8660254;
  return Math.max(dx, dx * 0.5 + dy * 0.8660254) * 2;
}

/**
 * Builds the chamfered charred-oak armorer's display plinth strictly flush at
 * y = 0, reinforced with forged-iron corner brackets, twin curved display
 * cradle arms, a rear support strut, and a front riveted bronze nameplate.
 */
function buildDisplayPlinthAndCradle(g, pal) {
  // 1. Stepped chamfered dark-oak plinth (y = 0..4)
  for (let y = 0; y <= 4; y += 1) {
    const shrink = y <= 2 ? 0 : 2;
    const xMin = 9 + shrink;
    const xMax = 45 - shrink;
    const zMin = 9 + shrink;
    const zMax = 35 - shrink;

    for (let x = xMin; x <= xMax; x += 1) {
      for (let z = zMin; z <= zMax; z += 1) {
        const corner = Math.min(x - xMin, xMax - x) + Math.min(z - zMin, zMax - z);
        if (corner < 3) continue;

        const isEdge = x === xMin || x === xMax || z === zMin || z === zMax || corner === 3;
        const p = y === 0
          ? pal.oakDark
          : isEdge
            ? pal.oakWarm
            : pal.oakMid;
        setSafe(g, x, y, z, p(x, y, z), 'timber_oak');
      }
    }
  }

  // Hollow subtle recessed molding groove on plinth top at y = 4 via g.clear()
  for (let x = 13; x <= 41; x += 1) {
    clearSafe(g, x, 4, 13);
    clearSafe(g, x, 4, 31);
  }

  // 2. Forged-iron corner brackets on lower plinth corners (y = 1..2)
  const brackets = [
    [10, 10],
    [44, 10],
    [10, 34],
    [44, 34],
  ];
  for (const [bx, bz] of brackets) {
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > 1) continue;
        setSafe(g, bx + dx, 1, bz + dz, pal.ironDark(bx + dx, 1, bz + dz), 'metallic_forged');
        setSafe(g, bx + dx, 2, bz + dz, pal.ironMid(bx + dx, 2, bz + dz), 'metallic_forged');
      }
    }
  }

  // 3. Riveted forged-bronze specimen nameplate on the front bevel (z = 35..36, y = 1..3)
  for (let x = 20; x <= 34; x += 1) {
    for (let y = 1; y <= 3; y += 1) {
      const isBorder = x === 20 || x === 34 || y === 1 || y === 3;
      const isRivet = (x === 21 || x === 33) && y === 2;
      const isTextStroke = y === 2 && x >= 23 && x <= 31 && x % 2 === 1;
      const p = isRivet
        ? pal.bronzeGold
        : isBorder
          ? pal.bronzeAged
          : isTextStroke
            ? pal.ironDark
            : pal.bronzeMid;
      setSafe(g, x, y, 35, p(x, y, 35), 'metallic_forged');
      if (y === 2 && x >= 21 && x <= 33) {
        setSafe(g, x, y, 36, (isRivet ? pal.bronzeGold : pal.bronzeBright)(x, y, 36), 'metallic_forged');
      }
    }
  }

  // 4. Forged-iron central mounting socket & twin curved cradle arms (y = 4..18)
  for (let y = 4; y <= 8; y += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        if (Math.abs(dx) === 3 && Math.abs(dz) === 2) continue;
        setSafe(g, CX + dx, y, CZ + dz, pal.ironDark(CX + dx, y, CZ + dz), 'metallic_forged');
      }
    }
  }

  // Twin curved cradle arms flaring out to left & right flanks of the carapace
  for (const side of [-1, 1]) {
    for (let step = 0; step <= 12; step += 1) {
      const t = step / 12;
      const ax = Math.round(CX + side * (2 + t * 10));
      const ay = Math.round(7 + t * 10);
      const az = Math.round(CZ + 2 - t * 3);
      for (let dx = -1; dx <= 1; dx += 1) {
        const p = dx === 0 ? pal.ironBright : pal.ironDark;
        setSafe(g, ax + dx, ay, az, p(ax + dx, ay, az), 'metallic_forged');
        setSafe(g, ax, ay + 1, az, pal.ironMid(ax, ay + 1, az), 'metallic_forged');
      }
    }
  }

  // Rear angled forged-iron support strut gripping the upper-back shell curvature
  for (let step = 0; step <= 16; step += 1) {
    const t = step / 16;
    const sy = Math.round(5 + t * 17);
    const sz = Math.round(CZ - 5 - t * 3);
    for (let dx = -1; dx <= 1; dx += 1) {
      setSafe(g, CX + dx, sy, sz, pal.ironMid(CX + dx, sy, sz), 'metallic_forged');
      setSafe(g, CX + dx, sy, sz + 1, pal.ironDark(CX + dx, sy, sz + 1), 'metallic_forged');
    }
  }
}

/**
 * Sculpts the curved three-band Rimeplate Boulder Armadillo glacial carapace:
 * - Slate-blue keratinous bone-plate shell (`matte_voxel`) with frost mottling
 *   and pried rim battle notches (`g.clear()`).
 * - Tessellated hexagonal glacial crystal facets (`translucent_crystal`) with
 *   raised dorsal ice-prism spine ridges.
 * - Cryo-frost micro-veins glowing softly within the hexagonal seams (`emissive_glow`).
 */
function buildGlacialCarapace(g, pal) {
  for (let u = -17; u <= 17; u += 1) {
    for (let v = -13; v <= 13; v += 1) {
      // Organic shield-oval armadillo dorsal carapace silhouette
      const nu = u / 17.2;
      const nv = v / 13.4;
      const rad2 = nu * nu + nv * nv;
      if (rad2 > 1.0) continue;

      // Slight scalloped edge wave around perimeter
      const edgeWave = Math.sin(Math.atan2(v, u) * 8) * 0.04;
      if (rad2 > 0.96 + edgeWave) continue;

      // Three overlapping dorsal armor bands (lower: v < -4, mid: -4..4, upper: v > 4)
      const bandStep = v > 4 ? 1.1 : (v < -4 ? -0.9 : 0);
      const isBandSeam = Math.abs(v - 4) <= 0.65 || Math.abs(v + 4) <= 0.65;

      // Curved shell surface tilted toward viewer (+Z, +Y)
      const archDepth = -(u * u) / 46;
      const longCurve = -(v * v) / 68;
      const baseX = CX + u;
      const baseY = 21.5 + v * 0.72 + (archDepth + longCurve) * 0.30;
      const baseZ = 21.5 - v * 0.56 + (archDepth + longCurve) * 0.82 + bandStep * 0.65;

      // Outward normal direction (approx pointing toward +Y, +Z)
      const ny = 0.58;
      const nz = 0.81;

      const hCell = hexCellDist(u, v, 5.2);
      const hNoise = hash3(Math.round(baseX), Math.round(baseY), Math.round(baseZ));

      // 1. Inner keratinous bone-plate backing (t = 0..1)
      for (let t = 0; t <= 1; t += 1) {
        const px = baseX;
        const py = baseY + ny * t;
        const pz = baseZ + nz * t;
        const pBone = t === 0
          ? pal.boneInner
          : isBandSeam
            ? pal.frostSnow
            : hNoise > 0.78
              ? pal.boneFrost
              : pal.boneSlate;
        setSafe(g, px, py, pz, pBone(px, py, pz), 'bone_antler');
      }

      // 2. Mid bone-plate armor & hexagonal socket rim (t = 2)
      const mx = baseX;
      const my = baseY + ny * 2;
      const mz = baseZ + nz * 2;

      if (isBandSeam) {
        // Frost-packed overlap seam between armadillo dorsal segments
        setSafe(g, mx, my, mz, pal.frostSnow(mx, my, mz), 'snow_frost');
        continue;
      }

      const isOuterMargin = rad2 > 0.78;
      if (isOuterMargin) {
        const pMargin = hNoise > 0.62 ? pal.boneFrost : pal.boneLight;
        setSafe(g, mx, my, mz, pMargin(mx, my, mz), 'bone_antler');
        continue;
      }

      // Hexagonal rimeplate facet vs cryo-frost seam vs keratinous ridge
      if (hCell > 0.86) {
        // Keratinous slate-blue bone bezel framing each hex crystal plate
        const pBezel = hNoise > 0.65 ? pal.frostSnow : pal.boneSlate;
        setSafe(g, mx, my, mz, pBezel(mx, my, mz), 'bone_antler');
      } else if (hCell > 0.72) {
        // Subtle glowing frost seam nestled between hexagonal crystal plates
        const pGlow = hNoise > 0.5 ? pal.rimeGlowCore : pal.rimeGlowDeep;
        setSafe(g, mx, my, mz, pGlow(mx, my, mz), 'emissive_glow');
      } else {
        // Solid translucent hexagonal glacial crystal facet (`translucent_crystal`)
        setSafe(g, mx, my, mz, pal.iceDeep(mx, my, mz), 'translucent_crystal');

        // Stepped crystal bevel (t = 3)
        if (hCell < 0.58) {
          const cx3 = baseX;
          const cy3 = baseY + ny * 3;
          const cz3 = baseZ + nz * 3;
          setSafe(g, cx3, cy3, cz3, pal.iceMid(cx3, cy3, cz3), 'translucent_crystal');
        }

        // Raised glacial prism crest along central dorsal spine & center of each hex plate (t = 4..5)
        const onDorsalSpine = Math.abs(u) <= 5.5;
        if (hCell < 0.34) {
          const cx4 = baseX;
          const cy4 = baseY + ny * 4;
          const cz4 = baseZ + nz * 4;
          setSafe(g, cx4, cy4, cz4, pal.iceBright(cx4, cy4, cz4), 'translucent_crystal');
          if (onDorsalSpine && hCell < 0.22) {
            const cx5 = baseX;
            const cy5 = baseY + ny * 5;
            const cz5 = baseZ + nz * 5;
            setSafe(g, cx5, cy5, cz5, pal.iceSpark(cx5, cy5, cz5), 'translucent_crystal');
          }
        }
      }
    }
  }

  // Carve two small realistic pry-tool chip notches along the lower carapace rim via g.clear()
  const pryNotches = [
    [CX - 7, 13, 27],
    [CX - 6, 13, 27],
    [CX + 8, 14, 26],
  ];
  for (const [nx, ny, nz] of pryNotches) {
    clearSafe(g, nx, ny, nz);
    clearSafe(g, nx, ny, nz + 1);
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
    oakDark: paint('timber', 0x261d17),
    oakMid: paint('timber', 0x3b2c22),
    oakWarm: paint('timber', 0x4f3b2c),

    ironDark: paint('metal', 0x353b42),
    ironMid: paint('metal', 0x525a64),
    ironBright: paint('metal', 0x76808c),

    bronzeAged: paint('metal', 0x6e542a),
    bronzeMid: paint('metal', 0x9c7838),
    bronzeBright: paint('metal', 0xc29848),
    bronzeGold: paint('metal', 0xdfb85c),

    boneInner: paint('scale', 0x323b47),
    boneSlate: paint('scale', 0x4b5c6e),
    boneLight: paint('scale', 0x6a7f94),
    boneFrost: paint('scale', 0x9bb2c4),
    frostSnow: paint('plaster', 0xddebf5),

    iceDeep: paint('glaze', 0x46a2cc),
    iceMid: paint('glaze', 0x76cef0),
    iceBright: paint('glaze', 0xb2eaff),
    iceSpark: paint('glaze', 0xe2f8ff),

    rimeGlowDeep: paint('glaze', 0x2cb4f2),
    rimeGlowCore: paint('glaze', 0x7ceeff),
  };

  buildDisplayPlinthAndCradle(g, pal);
  buildGlacialCarapace(g, pal);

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
  min: Object.freeze({ x: -0.228, y: 0, z: -0.174 }),
  max: Object.freeze({ x: 0.228, y: 0.42, z: 0.174 }),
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
    tag: 'relic_trophy',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '霜甲犰冰棱壳',
  nameEn: 'Rimeplate Armadillo Glacial Carapace',
  lore: '自霜甲滚石犰背部完整撬下的三叠六棱冻晶骨板，供奉于锻铁托架与焦橡木标牌座上；灰蓝角质骨壳覆满寒霜肌理，六棱透蓝冻晶间隐现幽寒霜纹微光，质地堪比淬火重甲钢片。',
  category: 'relic',
  domain: 'mh_ecosystem_mid_tier_beasts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'monster_part', 'carapace', 'frost_crystal', 'armadillo', 'armor_material']),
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
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['metallic_forged', 'bone_antler', 'timber_oak', 'translucent_crystal', 'snow_frost', 'emissive_glow']),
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
