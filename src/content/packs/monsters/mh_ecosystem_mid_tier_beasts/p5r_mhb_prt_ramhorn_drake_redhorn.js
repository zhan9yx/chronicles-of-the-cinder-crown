/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/p5r_mhb_prt_ramhorn_drake_redhorn.js
 * Session 5 Phase 5 - Wave P5F24 Seat 4 (Ramhorn Drake Tempered Redrock Horn).
 *
 * Implements the V3.2 Mastercraft monster-harvested relic prop
 * `c11_mhb_prt_ramhorn_drake_redhorn`
 * (`pack_c11_mh_ecosystem_mid_tier_beasts`):
 * - Stepped dark-timber and basalt trophy pedestal grounded strictly flush at
 *   y = 0 across both LOD0 and LOD1 (`matte_organic`), bound with forged-iron
 *   corner straps, twin riveted U-cradle stanchions, and a front forged-brass
 *   specimen nameplate (`metallic_forged`).
 * - Massive, dense terracotta-brown sweeping ramhorn of the Redrock Ramhorn
 *   Drake, sculpted in solid micro-voxels with stacked annual growth annuli,
 *   impact-compressed mineral-glazed ramming crest (`glazed_ceramic`), pale
 *   redrock boulder-scrape scars, and a dense mineralized bone core exposed at
 *   the severed root face (`matte_organic`).
 * - Forged-iron root retaining band with twin rivets and an open measurement
 *   shackle ring carved cleanly via `g.clear()` (`metallic_forged`).
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_mhb_prt_ramhorn_drake_redhorn';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
export const VOXEL_SIZE = 0.005;

const VS = VOXEL_SIZE;
const GRID_W = 64;
const GRID_H = 44;
const GRID_D = 48;
const CX = 32;
const CZ = 24;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '撞角龙红岩角',
  nameEn: 'Ramhorn Drake Tempered Redrock Horn',
  category: 'relic',
  subCategory: 'monster_harvested_ramming_horn',
  voxelSizeMeters: VOXEL_SIZE,
  clue: Object.freeze({ role: 'heavy_warhammer_and_siege_bolt_horn_material' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['monster_part', 'redrock_horn', 'ramhorn_drake', 'forging_material', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.27, 0.20, 0.14]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.27, 0.20, 0.14]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_tempered_redrock_horn',
      kind: 'inspect',
      offset: Object.freeze([0, 0.11, 0.16]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

function setV(g, x, y, z, col, mat) {
  if (!inBounds(x, y, z)) return;
  const hex = typeof col === 'function' ? col(x, y, z) : col;
  if (hex) g.set(x, y, z, hex, mat);
}

/**
 * Evaluates the sweeping 3D centerline and cross-section radius of the
 * Ramhorn Drake's heavy redrock horn for parameter `t` in `[0, 1]`.
 */
function hornSpineAt(t) {
  // Sweeps from heavy severed root at left (-X) down into the cradle, then curls boldly upward to the right (+X)
  const x = CX - 20.5 + 42.5 * t + Math.sin(t * Math.PI) * 1.5;
  const y = 14.5 - 3.5 * Math.sin(t * Math.PI * 0.85) + 22.5 * Math.pow(t, 1.85);
  const z = CZ + 2.4 * Math.cos(t * Math.PI * 1.15) - 1.2 * t;
  // Massive base tapering gradually into a dense, blunt-tempered ramming tip
  const baseRadius = 8.4 * Math.pow(1 - t * 0.72, 0.92) + 1.1;
  return { x, y, z, baseRadius };
}

/**
 * 1. Builds the iron-banded timber and basalt trophy pedestal grounded strictly
 * flush at gy = 0..5, with forged-iron corner straps, front brass nameplate,
 * and twin riveted U-cradle stanchions supporting the heavy horn.
 */
function buildIronBandedTrophyStand(g, pal) {
  const hw = 21;
  const hd = 10;

  // Stepped trophy plinth base (gy = 0..5)
  for (let y = 0; y <= 5; y++) {
    const stepInset = y >= 4 ? 2 : (y >= 2 ? 1 : 0);
    const xLim = hw - stepInset;
    const zLim = hd - stepInset;

    for (let dx = -xLim; dx <= xLim; dx++) {
      for (let dz = -zLim; dz <= zLim; dz++) {
        // Chamfered plinth corners
        if (Math.abs(dx) === xLim && Math.abs(dz) === zLim) continue;
        const x = CX + dx;
        const z = CZ + dz;

        // Forged-iron corner straps wrapping all 4 corners of the plinth
        const isCornerIron =
          Math.abs(dx) >= xLim - 3 &&
          Math.abs(dz) >= zLim - 2 &&
          (y <= 3 || y === 5);

        // Center iron cross-brace band on the plinth sides
        const isCenterStrap = Math.abs(dx) <= 1 && Math.abs(dz) === zLim && y <= 4;

        if (isCornerIron || isCenterStrap) {
          const isRivet = y === 2 && (Math.abs(dx) === xLim || Math.abs(dz) === zLim);
          const col = isRivet ? pal.brassBright : (y === 5 || y === 3 ? pal.ironHighlight : pal.ironMid);
          setV(g, x, y, z, col, 'metallic_forged');
        } else if (y === 5 && Math.abs(dx) <= xLim - 3 && Math.abs(dz) <= zLim - 2) {
          // Dark volcanic basalt inlay slab atop the timber plinth
          const hash = ((x * 13 + z * 19) >>> 0) % 9;
          setV(g, x, y, z, hash <= 2 ? pal.basaltLight : pal.basaltDark, 'matte_organic');
        } else {
          // Heavy seasoned dark oak timber plinth
          let col = pal.timberMid;
          if (y === 0) col = pal.timberDark;
          else if (y === 5) col = pal.timberRim;
          else if (((x * 5 + y * 7 + z * 3) >>> 0) % 11 === 0) col = pal.timberDark;
          setV(g, x, y, z, col, 'matte_organic');
        }
      }
    }
  }

  // Front forged-brass specimen nameplate mounted on plinth front (z = CZ + hd, gy = 1..4)
  for (let dx = -7; dx <= 7; dx++) {
    for (let y = 1; y <= 4; y++) {
      if (Math.abs(dx) === 7 && (y === 1 || y === 4)) continue;
      const x = CX + dx;
      const z = CZ + hd + (y <= 2 ? 1 : 0);
      const isBorder = Math.abs(dx) >= 6 || y === 1 || y === 4;
      const isRivet = Math.abs(dx) === 5 && (y === 2 || y === 3);
      const isEtchLine = !isBorder && (y === 2 || y === 3) && Math.abs(dx) <= 4 && ((dx + y) % 2 === 0);
      let col = pal.brassMid;
      if (isRivet) col = pal.brassBright;
      else if (isBorder) col = pal.ironHighlight;
      else if (isEtchLine) col = pal.ironDeep;
      setV(g, x, y, z, col, 'metallic_forged');
    }
  }

  // Twin forged-iron U-cradle stanchions rising from plinth to hold the horn at t = 0.22 and t = 0.68
  for (const tPos of [0.22, 0.68]) {
    const sp = hornSpineAt(tPos);
    const sx = Math.round(sp.x);
    const sz = Math.round(sp.z);
    const saddleBottomY = Math.max(6, Math.round(sp.y - sp.baseRadius * 0.85));
    const saddleTopY = Math.round(sp.y + sp.baseRadius * 0.25);

    // Central forged-iron vertical stanchion pillar with decorative relief hole cleared via g.clear()
    for (let y = 5; y <= saddleBottomY + 1; y++) {
      for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -2; dz <= 2; dz++) {
          if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
          const isFlange = y === 5 || y === 6 || y === saddleBottomY;
          if (!isFlange && Math.abs(dx) === 2) continue;
          const col = isFlange ? pal.ironHighlight : pal.ironMid;
          setV(g, sx + dx, y, sz + dz, col, 'metallic_forged');
        }
      }
    }
    // Carve decorative weight-saving slot through the taller right stanchion via g.clear()
    if (saddleBottomY >= 11) {
      for (let y = 7; y <= saddleBottomY - 2; y++) {
        for (let dx = -1; dx <= 1; dx++) {
          g.clear(sx + dx, y, sz);
        }
      }
    }

    // Curved U-shaped forged-iron cradle arms embracing the underside of the horn
    const cradleR = sp.baseRadius + 1.3;
    for (let dz = -Math.ceil(cradleR) - 1; dz <= Math.ceil(cradleR) + 1; dz++) {
      for (let y = saddleBottomY; y <= saddleTopY; y++) {
        const dy = y - sp.y;
        const d = Math.hypot(dy, dz);
        if (d >= sp.baseRadius - 0.2 && d <= cradleR + 0.9 && dy <= 1.5) {
          for (let dx = -1; dx <= 1; dx++) {
            const isRivet = dx === 0 && Math.abs(dy) <= 1.0 && Math.abs(dz) >= cradleR - 0.5;
            const col = isRivet ? pal.brassBright : (dx === 0 ? pal.ironHighlight : pal.ironMid);
            setV(g, sx + dx, y, sz + dz, col, 'metallic_forged');
          }
        }
      }
    }
  }
}

/**
 * 2. Sculpts the massive terracotta-brown Ramhorn Drake horn with stacked
 * annual growth annuli, impact-compressed mineral-glazed outer ramming surface
 * (`glazed_ceramic`), pale redrock boulder-scrape scars, and dense exposed
 * cancellous bone core at the severed root face (`matte_organic`).
 */
function buildTemperedRedrockHorn(g, pal) {
  const steps = 110;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const sp = hornSpineAt(t);
    const spNext = hornSpineAt(Math.min(1, t + 0.015));

    // Tangent vector along horn spine
    let tx = spNext.x - sp.x;
    let ty = spNext.y - sp.y;
    let tz = spNext.z - sp.z;
    const tLen = Math.hypot(tx, ty, tz) || 1;
    tx /= tLen;
    ty /= tLen;
    tz /= tLen;

    // Local orthonormal frame (N, B) perpendicular to tangent
    let nx = -ty;
    let ny = tx;
    let nz = 0;
    const nLen = Math.hypot(nx, ny, nz) || 1;
    nx /= nLen;
    ny /= nLen;
    nz /= nLen;

    const bx = ty * nz - tz * ny;
    const by = tz * nx - tx * nz;
    const bz = tx * ny - ty * nx;

    // Stacked annual growth annuli (prominent ribbed rings along the horn)
    const ringWave = Math.sin(t * Math.PI * 26.0);
    const ringRelief = t < 0.88 ? 0.62 * ringWave : 0.2 * ringWave;
    const rMax = sp.baseRadius + ringRelief;
    const scanR = Math.ceil(rMax) + 1;

    for (let u = -scanR; u <= scanR; u++) {
      for (let v = -scanR; v <= scanR; v++) {
        // Slightly D-shaped flattened ramming cross-section (wider along N, tougher keel on front/bottom)
        const ang = Math.atan2(v, u);
        const keelFactor = 1.0 + 0.11 * Math.cos(ang * 2.0) + 0.06 * Math.sin(ang * 3.0);
        const rad = rMax * keelFactor;
        const d = Math.hypot(u, v);
        if (d > rad) continue;

        const vx = Math.round(sp.x + u * nx + v * bx);
        const vy = Math.round(sp.y + u * ny + v * by);
        const vz = Math.round(sp.z + u * nz + v * bz);
        if (!inBounds(vx, vy, vz)) continue;

        // Exposed mineralized bone core at the severed root face (t <= 0.028)
        if (t <= 0.028) {
          const normR = d / rad;
          if (normR < 0.72) {
            const pore = ((vx * 7 + vy * 11 + vz * 13) >>> 0) % 7;
            const col = pore <= 1 ? pal.bonePore : (pore <= 4 ? pal.boneCore : pal.boneIvory);
            setV(g, vx, vy, vz, col, 'matte_organic');
          } else {
            setV(g, vx, vy, vz, pal.hornDark, 'matte_organic');
          }
          continue;
        }

        // Solid dense interior prevents LOD1 surface gaps
        if (d < rad - 1.5) {
          setV(g, vx, vy, vz, pal.hornDark, 'matte_organic');
          continue;
        }

        // Outer horn surface detail:
        // 1. Redrock boulder-impact scrapes & mineral dust streaks along the convex impact brow
        const onImpactBrow = u < 0.25 * rad && t > 0.16 && t < 0.94;
        const scrapePattern = Math.sin(t * 42.0 + ang * 3.5) * Math.cos(t * 17.0 - ang * 2.0);
        const isRedrockScar = onImpactBrow && scrapePattern > 0.56;
        const isTemperedTip = t >= 0.78;
        const isAnnulusGroove = ringWave < -0.45 && t < 0.88;
        const isAnnulusCrest = ringWave > 0.45 && t < 0.88;

        if (isRedrockScar) {
          const col = scrapePattern > 0.76 ? pal.scarDustPale : pal.scarRedrock;
          setV(g, vx, vy, vz, col, 'matte_organic');
        } else if (isTemperedTip || (onImpactBrow && isAnnulusCrest)) {
          // Impact-tempered mineral-glazed dense redrock bone surface
          let col = pal.glazeRedrock;
          if (t >= 0.90) col = pal.glazeTipObsidian;
          else if (isAnnulusCrest) col = pal.glazeRustBright;
          setV(g, vx, vy, vz, col, 'glazed_ceramic');
        } else if (isAnnulusGroove) {
          setV(g, vx, vy, vz, pal.hornGroove, 'matte_organic');
        } else {
          const hash = ((vx * 11 + vy * 7 + vz * 17) >>> 0) % 13;
          let col = pal.hornTerracotta;
          if (isAnnulusCrest) col = pal.hornRidgeLight;
          else if (hash <= 2) col = pal.hornDark;
          else if (hash === 3) col = pal.hornRust;
          setV(g, vx, vy, vz, col, 'matte_organic');
        }
      }
    }
  }
}

/**
 * 3. Adds a forged-iron retaining collar band clamped near the horn root
 * (`t = 0.085`) with brass locking rivets and a small forged measurement/tether
 * loop whose center aperture is cleanly carved via `g.clear()`.
 */
function buildRootIronCollar(g, pal) {
  const sp = hornSpineAt(0.085);
  const rx = Math.round(sp.x);
  const ry = Math.round(sp.y);
  const rz = Math.round(sp.z);
  const collarR = sp.baseRadius + 1.0;

  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = -Math.ceil(collarR) - 1; dy <= Math.ceil(collarR) + 1; dy++) {
      for (let dz = -Math.ceil(collarR) - 1; dz <= Math.ceil(collarR) + 1; dz++) {
        const d = Math.hypot(dy, dz);
        if (d < sp.baseRadius - 0.3 || d > collarR + 0.6) continue;
        const isRivet = dx === 0 && (Math.abs(dy) <= 1 || Math.abs(dz) <= 1) && d >= collarR - 0.2;
        const col = isRivet ? pal.brassBright : (dx === 0 ? pal.ironHighlight : pal.ironMid);
        setV(g, rx + dx, ry + dy, rz + dz, col, 'metallic_forged');
      }
    }
  }

  // Small forged-iron guild tag ring hanging at the front of the root collar (aperture cleared via g.clear())
  const ringZ = rz + Math.round(collarR) + 2;
  for (let dx = -2; dx <= 2; dx++) {
    for (let dy = -2; dy <= 2; dy++) {
      const dist = Math.hypot(dx, dy);
      if (dist <= 0.95) {
        g.clear(rx + dx, ry + dy, ringZ);
      } else if (dist <= 2.1) {
        setV(g, rx + dx, ry + dy, ringZ, dy > 0 ? pal.brassBright : pal.brassMid, 'metallic_forged');
      }
    }
  }
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;

  const g = grid(GRID_W, GRID_H, GRID_D, VS, { lodStep: isLod1 ? 2 : 1 });

  const pal = {
    // Seasoned dark timber & volcanic basalt trophy plinth (`matte_organic`)
    timberDark: paint('timber', 0x2a1d15),
    timberMid: paint('timber', 0x453022),
    timberRim: paint('timber', 0x5f432f),
    basaltDark: paint('ashlar', 0x2a292d),
    basaltLight: paint('ashlar', 0x444248),
    // Forged-iron straps, U-cradles, collar & brass nameplate/rivets (`metallic_forged`)
    ironDeep: paint('metal', 0x1e2126),
    ironMid: paint('metal', 0x363b44),
    ironHighlight: paint('metal', 0x5c6472),
    brassMid: paint('metal', 0xb08436),
    brassBright: paint('metal', 0xddb25c),
    // Ramhorn Drake terracotta-brown horn body, annual ridges & redrock scars (`matte_organic`)
    hornGroove: paint('ashlar', 0x381912),
    hornDark: paint('ashlar', 0x542318),
    hornTerracotta: paint('ashlar', 0x7c3422),
    hornRust: paint('ashlar', 0x994228),
    hornRidgeLight: paint('ashlar', 0xb35938),
    scarRedrock: paint('plaster', 0xc87452),
    scarDustPale: paint('plaster', 0xdfab88),
    // Exposed dense mineralized bone core at severed root (`matte_organic`)
    bonePore: paint('plaster', 0x8e7258),
    boneCore: paint('plaster', 0xc2a886),
    boneIvory: paint('plaster', 0xdfd0b4),
    // Impact-tempered mineral-glazed ramming crest & hardened tip (`glazed_ceramic`)
    glazeRedrock: paint('glaze', 0x8c2f1d),
    glazeRustBright: paint('glaze', 0xb84a2a),
    glazeTipObsidian: paint('glaze', 0x3d1c16),
  };

  // 1. Iron-banded timber & basalt trophy stand with U-cradle stanchions & brass nameplate
  buildIronBandedTrophyStand(g, pal);

  // 2. Massive sweeping terracotta-redrock horn with annual annuli & boulder-impact scars
  buildTemperedRedrockHorn(g, pal);

  // 3. Forged-iron root retaining collar & open guild tag ring
  buildRootIronCollar(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel }, {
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
  min: Object.freeze({ x: -0.14, y: 0, z: -0.07 }),
  max: Object.freeze({ x: 0.14, y: 0.205, z: 0.07 }),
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
    tag: 'prop_relic',
    bounds: DEFAULT_BOUNDS,
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  id: ASSET_ID,
  itemId: ASSET_ID,
  entryId: ASSET_ID,
  packId: PACK_ID,
  name: '撞角龙红岩角',
  nameEn: 'Ramhorn Drake Tempered Redrock Horn',
  lore: '红岩撞角龙额顶历经千百次碎石冲撞而不裂的赤褐重角，骨质致密沉重，最宜车削成重型战锤锤头或攻城弩箭簇。',
  category: 'relic',
  domain: 'monsters',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'monster_part', 'redrock_horn', 'ramhorn_drake', 'forging_material']),
  units: CANONICAL_UNITS.length,
  upAxis: CANONICAL_COORDINATES.up,
  forwardAxis: CANONICAL_COORDINATES.characterForward,
  pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
  pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
  bounds: DEFAULT_BOUNDS,
  colliders: COLLIDERS,
  budget: Object.freeze({
    category: 'small_prop',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 64,
    declaredPrimitives: 3,
    maxVertices: 40000,
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 3,
    sharedMaterialKeys: Object.freeze(['matte_organic', 'metallic_forged', 'glazed_ceramic']),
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
