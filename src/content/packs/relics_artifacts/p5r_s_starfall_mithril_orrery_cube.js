/**
 * @file src/content/packs/relics_artifacts/p5r_s_starfall_mithril_orrery_cube.js
 * Session 5 Phase 5 - Wave P5F31 Seat 4 (Starfall Mithril Self-Rotating Orrery Cube).
 *
 * Implements the V3.2 Mastercraft S-rank relic prop
 * `c2_relic_s_starfall_mithril_orrery_cube`
 * (`pack_c2_relics_artifacts_curios`):
 * - Stepped molded dark-indigo plinth grounded strictly flush at y = 0 across
 *   both LOD0 and LOD1 (`stone_obsidian`), cradling a plush star-blue velvet
 *   cushion (`cloth_velvet`) dusted with tiny gilt constellation pips.
 * - Openwork four-pillar Starfall Order mithril celestial cube frame
 *   (`metallic_forged`) with its entire interior chamber cleanly hollowed via
 *   `g.clear()`, reinforced at all eight corners with forged-brass hinge
 *   brackets and etched with glowing precession rune grooves (`emissive_glow`).
 * - Nested pierced mithril armillary meridian & ecliptic rings framing a
 *   suspended stepped multi-faceted astral crystal core (`translucent_crystal`)
 *   housing a radiant golden-cyan starfall nucleus (`emissive_glow`) that
 *   slowly rotates on its celestial axis.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c2_relic_s_starfall_mithril_orrery_cube';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c2_relics_artifacts_curios';
export const VOXEL_SIZE = 0.005;

const VS = VOXEL_SIZE;
const GRID_W = 54;
const GRID_H = 58;
const GRID_D = 54;
const CX = 27;
const CZ = 27;
const CORE_Y = 29;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '星陨秘银自转天球方匣',
  nameEn: 'Starfall Veinsilver Self-Rotating Orrery Cube',
  category: 'relic',
  subCategory: 'starfall_order_mithril_orrery_relic',
  voxelSizeMeters: VOXEL_SIZE,
  clue: Object.freeze({ role: 'starfall_order_precession_orrery_cube' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['orrery', 'mithril', 'starfall', 'celestial_cube', 'star_core', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.22, 0.27, 0.22]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.22, 0.27, 0.22]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'observe_starfall_orrery_precession',
      kind: 'inspect',
      offset: Object.freeze([0, 0.16, 0.18]),
    }),
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: 'starfall_faceted_core',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    pivot: Object.freeze([0, 0.145, 0]),
    speedRadPerSec: 0.65,
    description: 'Suspended stepped multi-faceted starfall crystal core rotating steadily inside the mithril cube',
  }),
]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

function setV(g, x, y, z, col, mat) {
  if (!inBounds(x, y, z)) return;
  const hex = typeof col === 'function' ? col(x & ~1, y & ~1, z & ~1) : col;
  if (hex) g.set(x, y, z, hex, mat);
}

/**
 * 1. Builds the stepped molded star-blue plinth grounded strictly flush at
 * gy = 0..8 (`stone_obsidian`) with glowing precession-groove waist trim and a
 * recessed star-blue velvet cushion (`gy = 7..10`).
 */
function buildStarBlueVelvetPlinth(g, pal) {
  // Stepped square-chamfered molded plinth (gy = 0..8)
  for (let y = 0; y <= 8; y++) {
    let lim = 21;
    if (y === 2) lim = 20;
    else if (y === 3 || y === 4) lim = 19;
    else if (y === 5 || y === 6) lim = 20;
    else if (y >= 7) lim = 20;

    for (let dx = -lim; dx <= lim; dx++) {
      for (let dz = -lim; dz <= lim; dz++) {
        // Chamfered architectural plinth corners
        if (Math.abs(dx) + Math.abs(dz) > lim * 2 - 4) continue;
        const x = CX + dx;
        const z = CZ + dz;

        // Carve recessed top velvet well via g.clear()
        if (y >= 7 && Math.abs(dx) <= 17 && Math.abs(dz) <= 17) {
          g.clear(x, y, z);
          continue;
        }

        const onOuterEdge = Math.abs(dx) === lim || Math.abs(dz) === lim;

        // Luminous precession rune waist groove at gy = 4
        if (y === 4 && onOuterEdge && ((dx + dz) % 3 !== 0)) {
          setV(g, x, y, z, ((dx + dz) % 6 === 0) ? pal.starGoldGlow : pal.starCyanGlow, 'emissive_glow');
          continue;
        }

        // Forged-brass plinth corner rivets at gy = 2 & gy = 7
        if ((y === 2 || y === 7) && Math.abs(dx) >= lim - 2 && Math.abs(dz) >= lim - 2) {
          setV(g, x, y, z, pal.brassBright, 'metallic_forged');
          continue;
        }

        let col = pal.plinthMid;
        if (y === 0) col = pal.plinthDeep;
        else if (y === 7 || y === 8) col = pal.plinthHighlight;
        else if (((x * 5 + y * 7 + z * 3) >>> 0) % 11 === 0) col = pal.plinthDeep;
        setV(g, x, y, z, col, 'stone_obsidian');
      }
    }
  }

  // Star-blue velvet cushion nested inside the plinth well (gy = 7..10)
  for (let y = 7; y <= 10; y++) {
    const lim = y === 10 ? 16 : 17;
    for (let dx = -lim; dx <= lim; dx++) {
      for (let dz = -lim; dz <= lim; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > lim * 2 - 3) continue;
        const x = CX + dx;
        const z = CZ + dz;

        // Embroidered golden star pips along the upper velvet border
        const isStarPip =
          y === 10 &&
          (Math.abs(dx) === lim - 1 || Math.abs(dz) === lim - 1) &&
          ((dx + dz) % 4 === 0);
        if (isStarPip) {
          setV(g, x, y, z, pal.brassBright, 'metallic_forged');
          continue;
        }

        const hash = ((x * 13 + y * 7 + z * 19) >>> 0) % 11;
        let col = pal.velvetBlueMid;
        if (y === 10 && hash <= 3) col = pal.velvetBlueBright;
        else if (hash <= 2 || Math.abs(dx) >= lim - 1 || Math.abs(dz) >= lim - 1) col = pal.velvetBlueDeep;
        setV(g, x, y, z, col, 'cloth_velvet');
      }
    }
  }
}

/**
 * 2. Builds the openwork four-pillar mithril celestial cube frame
 * (`gy = 10..48`, `metallic_forged`) with hollowed interior (`g.clear()`),
 * forged-brass corner hinge brackets, precession inscription grooves
 * (`emissive_glow`), and a miniature celestial zenith capstone (`gy = 48..53`).
 */
function buildMithrilCelestialCubeFrame(g, pal) {
  const half = 15;
  const yBot = 10;
  const yTop = 48;

  // Clear entire interior cube volume first via g.clear() to guarantee crisp openwork
  for (let y = yBot + 4; y <= yTop - 4; y++) {
    for (let dx = -half + 3; dx <= half - 3; dx++) {
      for (let dz = -half + 3; dz <= half - 3; dz++) {
        g.clear(CX + dx, y, CZ + dz);
      }
    }
  }

  // Four vertical fluted mithril corner pillars + top/bottom horizontal entablature rails
  for (let y = yBot; y <= yTop; y++) {
    const inBotRail = y <= yBot + 3;
    const inTopRail = y >= yTop - 3;

    for (let dx = -half; dx <= half; dx++) {
      for (let dz = -half; dz <= half; dz++) {
        const adx = Math.abs(dx);
        const adz = Math.abs(dz);

        const inPillar = adx >= half - 3 && adz >= half - 3;
        const inRail = (inBotRail || inTopRail) && (adx >= half - 3 || adz >= half - 3);
        if (!inPillar && !inRail) continue;

        // Chamfer outermost corner edge of pillars for jewel-box silhouette
        if (adx === half && adz === half && y > yBot + 3 && y < yTop - 3) continue;

        const x = CX + dx;
        const z = CZ + dz;

        // Forged-brass corner hinge brackets & corner clasps wrapping all 8 cube corners
        const isCornerBracket =
          (y <= yBot + 5 || y >= yTop - 5) &&
          ((adx >= half - 4 && adz >= half - 2) || (adz >= half - 4 && adx >= half - 2));
        const isHingeKnuckle =
          (y === yBot + 4 || y === yTop - 4) && adx >= half - 1 && adz >= half - 1;

        // Recessed precession inscription rune grooves along the rails & mid-pillars
        const onRailRune =
          (y === yBot + 2 || y === yTop - 2) &&
          (adx === half || adz === half) &&
          Math.abs(dx) <= half - 5 &&
          Math.abs(dz) <= half - 5 &&
          ((dx + dz) % 2 === 0);
        const onPillarRune =
          inPillar &&
          !isCornerBracket &&
          y >= yBot + 8 &&
          y <= yTop - 8 &&
          (adx === half || adz === half) &&
          (y % 3 === 0);

        if (onRailRune || onPillarRune) {
          setV(g, x, y, z, (y % 2 === 0) ? pal.starCyanGlow : pal.starGoldGlow, 'emissive_glow');
        } else if (isCornerBracket || isHingeKnuckle) {
          const col = isHingeKnuckle || y === yTop || y === yBot ? pal.brassBright : pal.brassMid;
          setV(g, x, y, z, col, 'metallic_forged');
        } else {
          // Polished silver-blue Starfall mithril pillars & rails
          const isOuterEdge = adx === half || adz === half;
          let col = pal.mithrilMid;
          if (isOuterEdge && (y === yTop || y === yBot || (y % 4 === 0))) col = pal.mithrilBright;
          else if (adx === half - 3 || adz === half - 3) col = pal.mithrilShadow;
          setV(g, x, y, z, col, 'metallic_forged');
        }
      }
    }
  }

  // Four slender mithril diagonal corner brackets arching at top & bottom corners (gy = 14..18 & 40..44)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      for (let i = 0; i <= 5; i++) {
        setV(g, CX + sx * (half - 2 - i), yBot + 3 + i, CZ + sz * (half - 2), pal.mithrilBright, 'metallic_forged');
        setV(g, CX + sx * (half - 2), yBot + 3 + i, CZ + sz * (half - 2 - i), pal.mithrilBright, 'metallic_forged');
        setV(g, CX + sx * (half - 2 - i), yTop - 3 - i, CZ + sz * (half - 2), pal.mithrilBright, 'metallic_forged');
        setV(g, CX + sx * (half - 2), yTop - 3 - i, CZ + sz * (half - 2 - i), pal.mithrilBright, 'metallic_forged');
      }
    }
  }

  // Celestial zenith cross-bars & miniature spire capstone atop the cube (gy = 48..53)
  for (let s = -half + 2; s <= half - 2; s++) {
    setV(g, CX + s, yTop, CZ, pal.mithrilMid, 'metallic_forged');
    setV(g, CX, yTop, CZ + s, pal.mithrilMid, 'metallic_forged');
    setV(g, CX + s, yBot + 1, CZ, pal.mithrilShadow, 'metallic_forged');
    setV(g, CX, yBot + 1, CZ + s, pal.mithrilShadow, 'metallic_forged');
  }
  for (let y = 49; y <= 53; y++) {
    const r = y === 49 ? 3.2 : (y === 50 ? 2.2 : (y === 51 ? 1.4 : 0.7));
    const rCeil = Math.ceil(r);
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        if (Math.hypot(dx, dz) > r) continue;
        const isTipStar = y >= 52;
        setV(
          g,
          CX + dx,
          y,
          CZ + dz,
          isTipStar ? pal.starGoldGlow : (y === 50 ? pal.brassBright : pal.mithrilBright),
          isTipStar ? 'emissive_glow' : 'metallic_forged'
        );
      }
    }
  }
}

/**
 * 3. Builds the nested mithril armillary rings, slender polar rotation axis,
 * and the suspended stepped multi-faceted astral crystal core (`CORE_Y = 29`)
 * enclosing a radiant golden-cyan starfall nucleus (`translucent_crystal` +
 * `emissive_glow`).
 */
function buildArmillaryRingsAndStarfallCore(g, pal) {
  // Slender mithril vertical celestial rotation spindle connecting top/bottom crossbars to the star core
  for (let y = 11; y <= 48; y++) {
    setV(g, CX, y, CZ, y % 3 === 0 ? pal.brassBright : pal.mithrilBright, 'metallic_forged');
  }

  // Horizontal equatorial mithril armillary ring (gy = 28..30, r = 11.4..12.8)
  for (let y = CORE_Y - 1; y <= CORE_Y + 1; y++) {
    for (let dx = -13; dx <= 13; dx++) {
      for (let dz = -13; dz <= 13; dz++) {
        const d = Math.hypot(dx, dz);
        if (d < 11.4 || d > 12.8) continue;
        const ang = Math.atan2(dz, dx);
        const isDegreePip = y === CORE_Y && Math.abs(Math.sin(ang * 8.0)) > 0.94;
        if (isDegreePip) {
          setV(g, CX + dx, y, CZ + dz, pal.starGoldGlow, 'emissive_glow');
        } else {
          setV(g, CX + dx, y, CZ + dz, y === CORE_Y ? pal.brassBright : pal.mithrilMid, 'metallic_forged');
        }
      }
    }
  }

  // Tilted ecliptic armillary ring passing through the XY/YZ diagonal plane (r = 10.6..11.8)
  for (let step = 0; step < 72; step++) {
    const a = (step / 72) * Math.PI * 2;
    const r = 11.2;
    const rx = Math.cos(a) * r;
    const ry = Math.sin(a) * r * 0.82;
    const rz = Math.sin(a) * r * 0.57;
    const vx = Math.round(CX + rx);
    const vy = Math.round(CORE_Y + ry);
    const vz = Math.round(CZ + rz);
    const isNode = step % 9 === 0;
    for (let oy = 0; oy <= 1; oy++) {
      setV(
        g,
        vx,
        vy + oy,
        vz,
        isNode ? pal.starCyanGlow : (oy === 0 ? pal.mithrilBright : pal.mithrilMid),
        isNode ? 'emissive_glow' : 'metallic_forged'
      );
    }
  }

  // Suspended stepped multi-faceted starfall crystal core (centered at CX, CORE_Y, CZ, r ~ 7.8)
  for (let dy = -8; dy <= 8; dy++) {
    for (let dx = -8; dx <= 8; dx++) {
      for (let dz = -8; dz <= 8; dz++) {
        // Stepped octahedral + rhombicubeoctahedral faceted silhouette
        const adx = Math.abs(dx);
        const ady = Math.abs(dy);
        const adz = Math.abs(dz);
        const octD = adx + ady + adz;
        const chebD = Math.max(adx, ady, adz);
        const euclidD = Math.hypot(dx, dy, dz);

        if (octD > 10.5 || chebD > 7 || euclidD > 8.1) continue;

        const x = CX + dx;
        const y = CORE_Y + dy;
        const z = CZ + dz;

        // Blazing golden-cyan starfall nucleus inside & shining through 6 axial crystal windows
        const inCoreNucleus = euclidD <= 4.1;
        const inAxialBeam =
          (adx <= 1 && adz <= 1 && ady <= 7) ||
          (adx <= 1 && ady <= 1 && adz <= 7) ||
          (ady <= 1 && adz <= 1 && adx <= 7);

        if (inCoreNucleus) {
          const col = euclidD <= 2.3 ? pal.starCoreWhiteGold : pal.starGoldGlow;
          setV(g, x, y, z, col, 'emissive_glow');
        } else if (inAxialBeam) {
          setV(g, x, y, z, pal.starCyanGlow, 'emissive_glow');
        } else {
          // Stepped translucent astral-sapphire crystal facets
          const isFacetEdge = octD >= 9.5 || chebD === 7;
          let col = pal.crystalAstralMid;
          if (isFacetEdge && dy >= 0) col = pal.crystalIceBright;
          else if (dy < -2 || octD <= 6.5) col = pal.crystalSapphireDeep;
          setV(g, x, y, z, col, 'translucent_crystal');
        }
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
    // Stepped molded plinth (`stone_obsidian`)
    plinthDeep: paint('ashlar', 0x161a2c),
    plinthMid: paint('ashlar', 0x252c46),
    plinthHighlight: paint('ashlar', 0x3b4568),
    // Star-blue velvet cushion (`cloth_velvet`)
    velvetBlueDeep: paint('silk', 0x101d42),
    velvetBlueMid: paint('silk', 0x1e3674),
    velvetBlueBright: paint('silk', 0x3356a6),
    // Openwork Starfall mithril cube & armillary rings (`metallic_forged`)
    mithrilShadow: paint('metal', 0x76849c),
    mithrilMid: paint('metal', 0xa6b6cc),
    mithrilBright: paint('metal', 0xd8e6f6),
    // Forged-brass corner hinge brackets & degree accents (`metallic_forged`)
    brassMid: paint('metal', 0xbe9034),
    brassBright: paint('metal', 0xf2cd66),
    // Stepped multi-faceted astral crystal core shell (`translucent_crystal`)
    crystalSapphireDeep: paint('glaze', 0x2456a6),
    crystalAstralMid: paint('glaze', 0x4ea0e8),
    crystalIceBright: paint('glaze', 0xb6ecff),
    // Radiant golden-cyan starfall nucleus & precession rune grooves (`emissive_glow`)
    starCyanGlow: paint('glaze', 0x5ce6ff),
    starGoldGlow: paint('glaze', 0xffd252),
    starCoreWhiteGold: paint('glaze', 0xfff8c4),
  };

  // 1. Star-blue velvet stepped molded plinth
  buildStarBlueVelvetPlinth(g, pal);

  // 2. Openwork four-pillar mithril celestial cube frame & brass corner hinge brackets
  buildMithrilCelestialCubeFrame(g, pal);

  // 3. Nested armillary rings & suspended stepped multi-faceted starfall crystal core
  buildArmillaryRingsAndStarfallCore(g, pal);

  const handle = finish(id, g, { ...ctx, lodLevel }, {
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
  min: Object.freeze({ x: -0.105, y: 0, z: -0.105 }),
  max: Object.freeze({ x: 0.105, y: 0.27, z: 0.105 }),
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
  name: '星陨秘银自转天球方匣',
  nameEn: 'Starfall Veinsilver Self-Rotating Orrery Cube',
  lore: '安奉于星蓝天鹅绒阶梯线脚基座上的星陨修会镂空秘银四柱天体方匣，四角镶黄铜合页包角与岁差铭文凹槽，匣心悬托一颗阶梯多面星核徐徐自转。',
  category: 'relic',
  domain: 'relics_artifacts',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'orrery', 'mithril', 'starfall', 'celestial_cube', 'star_core']),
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
    declaredPrimitives: 4,
    maxVertices: 60000,
    declaredVertices: 36000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['stone_obsidian', 'cloth_velvet', 'metallic_forged', 'translucent_crystal', 'emissive_glow']),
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
