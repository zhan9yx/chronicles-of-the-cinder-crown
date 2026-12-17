/**
 * @file src/content/packs/relics_artifacts/p5r_c_greyharbor_black_pearl_astrolabe.js
 * Session 5 Phase 5 (Wave P5F30 / Seat neon02) standalone Part R relic module:
 * `c2_relic_c_greyharbor_black_pearl_astrolabe` (`pack_c2_relics_artifacts_curios`).
 *
 * Greyharbor Shipwreck Black-Pearl Maritime Astrolabe (南洋沉船黑珍珠航海星盘):
 * - Stepped molded dark-teak display pedestal grounded strictly flush at y = 0
 *   (`matte_voxel`) with horizontal molding grooves (`g.clear()`), a recessed
 *   deep-indigo velvet cushion pad, and a riveted front bronze salvage nameplate.
 * - Salvaged patinated shipwreck-bronze stepped maritime astrolabe (`metallic_forged`)
 *   supported by twin bronze cradle arms, featuring carved tide-degree calibration
 *   grooves (`g.clear()`) on both faces of the outer limb, open-worked star-pointer
 *   rete quadrants (`g.clear()`), diagonal alidade sight bar, and suspension thumb ring
 *   (`kineticParts`: `astrolabe_alidade_rete`, `mode: 'rotate'`).
 * - Iridescent South-Sea black pearl centerpiece (`glazed_ceramic`) clutched by four
 *   bronze hub claws at the central axis, accented by faint bioluminescent sea-chart
 *   cardinal rune markers (`emissive_glow`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c2_relic_c_greyharbor_black_pearl_astrolabe';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_relics_artifacts_curios';
export const VOXEL_SIZE = 0.008;

const VS = VOXEL_SIZE;
const GRID_W = 46;
const GRID_H = 52;
const GRID_D = 28;

const CX = 23;
const AY = 28;
const CZ = 14;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '南洋沉船黑珍珠航海星盘',
  nameEn: 'Greyharbor Shipwreck Black-Pearl Astrolabe',
  category: 'relic',
  subCategory: 'maritime_navigational_relic',
  voxelSizeMeters: VOXEL_SIZE,
  salvageOrigin: 'greyharbor_deep_wreck',
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'astrolabe_relic_inspect',
      kind: 'inspect_relic',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.56 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.34 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.64 }),
        yawRad: 0,
      }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'black_pearl_astrolabe_clue',
      kind: 'clue',
      socket: 'astrolabe_relic_inspect',
      at: Object.freeze([0, 0.224, 0.02]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'astrolabe_alidade_rete',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    pivot: Object.freeze([0, 0.224, 0]),
    speedRadPerSec: 0.28,
    description: 'Slowly rotating shipwreck-bronze maritime alidade sighting bar and star rete',
  }),
]);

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
 * Builds the stepped molded dark-teak pedestal strictly flush at y = 0, with
 * horizontal molding grooves (`g.clear()`), a recessed deep-indigo velvet
 * cushion pad, front bronze salvage nameplate, and twin bronze cradle arms.
 */
function buildTeakBaseAndVelvetCushion(g, pal) {
  // 1. Stepped molded teak plinth (y = 0..5)
  for (let y = 0; y <= 5; y += 1) {
    const shrink = y <= 1 ? 0 : (y <= 3 ? 2 : 3);
    const xMin = 6 + shrink;
    const xMax = 40 - shrink;
    const zMin = 6 + Math.floor(shrink * 0.6);
    const zMax = 22 - Math.floor(shrink * 0.6);

    for (let x = xMin; x <= xMax; x += 1) {
      for (let z = zMin; z <= zMax; z += 1) {
        const corner = Math.min(x - xMin, xMax - x) + Math.min(z - zMin, zMax - z);
        if (corner < 2) continue;
        const isEdge = x === xMin || x === xMax || z === zMin || z === zMax || corner === 2;
        const p = y === 0
          ? pal.teakDark
          : isEdge
            ? pal.teakHighlight
            : pal.teakMid;
        setSafe(g, x, y, z, p(x, y, z), 'matte_voxel');
      }
    }
  }

  // Horizontal decorative molding groove around y = 2 via g.clear()
  for (let x = 9; x <= 37; x += 1) {
    clearSafe(g, x, 2, 7);
    clearSafe(g, x, 2, 21);
  }
  for (let z = 8; z <= 20; z += 1) {
    clearSafe(g, 8, 2, z);
    clearSafe(g, 38, 2, z);
  }

  // 2. Plush deep-indigo velvet cushion pad inlaid into the top of the plinth (y = 5..6)
  for (let x = 11; x <= 35; x += 1) {
    for (let z = 9; z <= 19; z += 1) {
      const corner = Math.min(x - 11, 35 - x) + Math.min(z - 9, 19 - z);
      if (corner < 2) continue;
      const isCrown = x >= 12 && x <= 34 && z >= 10 && z <= 18;
      const h = hash3(x, 6, z);
      const pVel = h > 0.65 ? pal.indigoHighlight : (h < 0.25 ? pal.indigoDeep : pal.indigoVelvet);
      setSafe(g, x, 5, z, pal.indigoDeep(x, 5, z), 'matte_voxel');
      if (isCrown) {
        setSafe(g, x, 6, z, pVel(x, 6, z), 'matte_voxel');
      }
    }
  }

  // Front riveted patinated-bronze salvage nameplate on the pedestal front (y = 1..3, z = 22)
  for (let x = 16; x <= 30; x += 1) {
    for (let y = 1; y <= 3; y += 1) {
      const isBorder = x === 16 || x === 30 || y === 1 || y === 3;
      const isRivet = (x === 17 || x === 29) && y === 2;
      const isGlyph = y === 2 && x >= 19 && x <= 27 && x % 2 === 1;
      const p = isRivet
        ? pal.bronzeGold
        : isBorder
          ? pal.bronzeAged
          : isGlyph
            ? pal.teakDark
            : pal.bronzeBright;
      setSafe(g, x, y, 22, p(x, y, 22), 'metallic_forged');
    }
  }

  // 3. Forged-bronze central mounting stem & twin curved cradle arms gripping the lower limb
  for (let y = 6; y <= 12; y += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (Math.abs(dx) === 2 && Math.abs(dz) === 1) continue;
        const p = dx === 0 ? pal.bronzeBright : pal.bronzeAged;
        setSafe(g, CX + dx, y, CZ + dz, p(CX + dx, y, CZ + dz), 'metallic_forged');
      }
    }
  }
  for (const side of [-1, 1]) {
    for (let step = 0; step <= 8; step += 1) {
      const t = step / 8;
      const ax = Math.round(CX + side * (2 + t * 8.5));
      const ay = Math.round(8 + t * 6.5);
      for (let dz = -1; dz <= 1; dz += 1) {
        const p = dz === 0 ? pal.bronzeBright : pal.bronzePatina;
        setSafe(g, ax, ay, CZ + dz, p(ax, ay, CZ + dz), 'metallic_forged');
        setSafe(g, ax, ay + 1, CZ + dz, pal.bronzeMid(ax, ay + 1, CZ + dz), 'metallic_forged');
      }
    }
  }
}

/**
 * Sculpts the salvaged patinated-bronze stepped maritime astrolabe with carved
 * tide-degree grooves (`g.clear()`), open-worked star rete, diagonal alidade
 * sight rule, top suspension throne & thumb ring, iridescent South-Sea black
 * pearl hub (`glazed_ceramic`), and bioluminescent sea-chart rune accents.
 */
function buildBlackPearlAstrolabe(g, pal) {
  const rOuter = 16.5;
  const rStep = 14.5;
  const rInner = 12.6;

  // 1. Stepped bronze outer mater limb with tide-degree calibration grooves (y = 11..45)
  for (let dx = -17; dx <= 17; dx += 1) {
    for (let dy = -17; dy <= 17; dy += 1) {
      const r = Math.hypot(dx, dy);
      if (r > rOuter || r < rInner) continue;

      const x = CX + dx;
      const y = AY + dy;
      const ang = Math.atan2(dy, dx);
      const deg = ((ang * 180) / Math.PI + 360) % 360;
      const isTideGroove = (Math.abs((deg % 15) - 7.5) < 1.8) && r >= rInner + 0.7 && r <= rStep;
      const isVerdigris = hash3(x, y, CZ) > 0.72;

      // Stepped profile: outer rim thicker (z = CZ - 2 .. CZ + 2), inner degree step (z = CZ - 1 .. CZ + 1)
      const zHalf = r >= rStep ? 2 : 1;
      for (let dz = -zHalf; dz <= zHalf; dz += 1) {
        const z = CZ + dz;
        if (isTideGroove && Math.abs(dz) === zHalf) {
          // Carve engraved tide-degree calibration grooves on both front & rear faces via g.clear()
          clearSafe(g, x, y, z);
          continue;
        }
        const p = isVerdigris
          ? pal.bronzePatina
          : r >= rOuter - 1.1
            ? pal.bronzeGold
            : Math.abs(dz) === zHalf
              ? pal.bronzeBright
              : pal.bronzeAged;
        setSafe(g, x, y, z, p(x, y, z), 'metallic_forged');
      }
    }
  }

  // 2. Open-worked mariner's cross arms & offset ecliptic star rete inside the limb
  //    (Interior quadrants remain cleanly open via g.clear())
  for (let dx = -12; dx <= 12; dx += 1) {
    for (let dy = -12; dy <= 12; dy += 1) {
      const r = Math.hypot(dx, dy);
      if (r >= rInner || r <= 3.6) continue;
      const x = CX + dx;
      const y = AY + dy;

      // Cardinal horizontal & vertical structural spokes
      const onCross = Math.abs(dx) <= 1 || Math.abs(dy) <= 1;
      // Offset circular ecliptic zodiac ring centered slightly above hub at (CX, AY + 2.6)
      const rEcl = Math.hypot(dx, dy - 2.6);
      const onEcliptic = rEcl >= 6.8 && rEcl <= 8.4;
      // Curved star-pointer arcs reaching inward from the rim
      const rInnerRing = Math.abs(r - 7.5) <= 0.7 && Math.abs(dx) > 3 && Math.abs(dy) > 3;

      if (onCross || onEcliptic || rInnerRing) {
        const p = onEcliptic
          ? pal.bronzeGold
          : hash3(x, y, CZ) > 0.74
            ? pal.bronzePatina
            : pal.bronzeMid;
        setSafe(g, x, y, CZ, p(x, y, CZ), 'metallic_forged');
        if (onCross && (Math.abs(dx) === 0 || Math.abs(dy) === 0)) {
          setSafe(g, x, y, CZ + 1, pal.bronzeBright(x, y, CZ + 1), 'metallic_forged');
          setSafe(g, x, y, CZ - 1, pal.bronzeAged(x, y, CZ - 1), 'metallic_forged');
        }
      }
    }
  }

  // 3. Diagonal rotatable alidade sighting bar (`照准游标尺`) angled at ~38 deg on front face (z = CZ + 2)
  const cosAl = Math.cos((38 * Math.PI) / 180);
  const sinAl = Math.sin((38 * Math.PI) / 180);
  for (let s = -14; s <= 14; s += 1) {
    if (Math.abs(s) <= 3) continue; // clears the central black pearl dome
    const ax = Math.round(CX + s * cosAl);
    const ay = Math.round(AY + s * sinAl);
    const isPointer = Math.abs(s) >= 12;
    const p = isPointer ? pal.bronzeGold : pal.bronzeBright;
    setSafe(g, ax, ay, CZ + 2, p(ax, ay, CZ + 2), 'metallic_forged');
    if (Math.abs(s) <= 11) {
      setSafe(g, ax, ay + 1, CZ + 2, pal.bronzeMid(ax, ay + 1, CZ + 2), 'metallic_forged');
    }
    // Twin raised pinhole sight vanes projecting forward at s = +-9
    if (Math.abs(s) === 9) {
      setSafe(g, ax, ay, CZ + 3, pal.bronzeGold(ax, ay, CZ + 3), 'metallic_forged');
      setSafe(g, ax, ay, CZ + 4, pal.bronzeBright(ax, ay, CZ + 4), 'metallic_forged');
    }
  }

  // 4. Ornate triangular suspension throne & forged-bronze thumb ring at 12 o'clock (y = 44..50)
  for (let y = 44; y <= 46; y += 1) {
    const hw = 4 - (y - 44);
    for (let dx = -hw; dx <= hw; dx += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        const p = Math.abs(dx) === hw ? pal.bronzeGold : pal.bronzeMid;
        setSafe(g, CX + dx, y, CZ + dz, p(CX + dx, y, CZ + dz), 'metallic_forged');
      }
    }
  }
  // Open circular suspension thumb ring (y = 46..50, hollowed center via g.clear())
  for (let dx = -2; dx <= 2; dx += 1) {
    for (let dy = 0; dy <= 4; dy += 1) {
      const r = Math.hypot(dx, dy - 2);
      const x = CX + dx;
      const y = 46 + dy;
      if (r >= 1.2 && r <= 2.3) {
        setSafe(g, x, y, CZ, pal.bronzeGold(x, y, CZ), 'metallic_forged');
      } else if (r < 1.2) {
        clearSafe(g, x, y, CZ);
      }
    }
  }

  // 5. Four sculpted bronze hub claws clasping the South-Sea black pearl centerpiece
  const hubClaws = [
    [CX - 4, AY],
    [CX + 4, AY],
    [CX, AY - 4],
    [CX, AY + 4],
  ];
  for (const [hx, hy] of hubClaws) {
    for (let dz = -2; dz <= 2; dz += 1) {
      setSafe(g, hx, hy, CZ + dz, pal.bronzeGold(hx, hy, CZ + dz), 'metallic_forged');
    }
  }

  // 6. Iridescent South-Sea Black Pearl centerpiece (`glazed_ceramic`, r = 3.3 sphere at CX, AY, CZ)
  for (let dx = -3; dx <= 3; dx += 1) {
    for (let dy = -3; dy <= 3; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        const r = Math.hypot(dx, dy, dz);
        if (r > 3.35) continue;
        const x = CX + dx;
        const y = AY + dy;
        const z = CZ + dz;

        // Multi-tone nacre orient: specular cyan-silver crown, peacock teal flank, aubergine shadow
        let p = pal.pearlObsidian;
        if (dx <= -1 && dy >= 1 && dz >= 1) {
          p = pal.pearlSpecular;
        } else if (dy >= 0 && dz >= 0) {
          p = pal.pearlPeacock;
        } else if (dx >= 1 && dy <= 0) {
          p = pal.pearlViolet;
        }
        setSafe(g, x, y, z, p(x, y, z), 'glazed_ceramic');
      }
    }
  }

  // 7. Faint bioluminescent sea-chart cardinal rune accents (`emissive_glow`) on the limb
  const cardinalRunes = [
    [CX, AY + 15, CZ + 2],
    [CX, AY - 15, CZ + 2],
    [CX - 15, AY, CZ + 2],
    [CX + 15, AY, CZ + 2],
    [CX, AY + 15, CZ - 2],
    [CX, AY - 15, CZ - 2],
    [CX - 15, AY, CZ - 2],
    [CX + 15, AY, CZ - 2],
    // Four tiny tide-star index pips on the inner ecliptic ring
    [CX - 5, AY + 8, CZ + 1],
    [CX + 5, AY + 8, CZ + 1],
    [CX - 6, AY - 3, CZ + 1],
    [CX + 6, AY - 3, CZ + 1],
  ];
  for (const [rx, ry, rz] of cardinalRunes) {
    const p = rz === CZ + 2 ? pal.seaGlowBright : pal.seaGlowSoft;
    setSafe(g, rx, ry, rz, p(rx, ry, rz), 'emissive_glow');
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
    teakDark: paint('timber', 0x291a10),
    teakMid: paint('timber', 0x452b19),
    teakHighlight: paint('timber', 0x633f24),

    indigoDeep: paint('silk', 0x101c3d),
    indigoVelvet: paint('silk', 0x1a2e63),
    indigoHighlight: paint('silk', 0x2b4588),

    bronzeAged: paint('metal', 0x695026),
    bronzeMid: paint('metal', 0x967336),
    bronzeBright: paint('metal', 0xc29848),
    bronzeGold: paint('metal', 0xe2ba5e),
    bronzePatina: paint('metal', 0x477a6c),

    pearlObsidian: paint('glaze', 0x181c26),
    pearlPeacock: paint('glaze', 0x22586e),
    pearlViolet: paint('glaze', 0x4c2e60),
    pearlSpecular: paint('glaze', 0x8ed4e6),

    seaGlowSoft: paint('glaze', 0x2cc8e6),
    seaGlowBright: paint('glaze', 0x8cf4ff),
  };

  buildTeakBaseAndVelvetCushion(g, pal);
  buildBlackPearlAstrolabe(g, pal);

  const handle = finish(id, g, { ...ctx, lod: lodLevel, lodLevel }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts,
  });
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  handle.furnishingMeta = furnishingMeta;
  handle.groundOffsetY = 0;
  handle.lodLevel = lodLevel;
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
  min: Object.freeze({ x: -0.144, y: 0, z: -0.072 }),
  max: Object.freeze({ x: 0.144, y: 0.408, z: 0.072 }),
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
  name: '南洋沉船黑珍珠航海星盘',
  nameEn: 'Greyharbor Shipwreck Black-Pearl Astrolabe',
  lore: '灰港深水打捞队自远洋沉船残骸寻获的斑驳青铜阶梯航海星盘，立于柚木线脚与靛蓝天鹅绒衬垫底座之上，中轴四爪镶嵌虹彩南洋黑珍珠，盘缘双面阴刻潮汐度数凹槽并隐现海图微光。',
  category: 'relic',
  domain: 'relics_artifacts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'astrolabe', 'black_pearl', 'greyharbor', 'shipwreck', 'maritime']),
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
    declaredVertices: 20000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_voxel', 'metallic_forged', 'glazed_ceramic', 'emissive_glow']),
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
