/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/p5r_mhb_prt_firejet_lizard_flamesac.js
 * Session 5 Phase 5 - Wave P5F23 Seat 4 (Firejet Salamander Volatile Flame Sac).
 *
 * Implements the V3.2 Mastercraft monster-harvested relic prop
 * `c11_mhb_prt_firejet_lizard_flamesac`
 * (`pack_c11_mh_ecosystem_mid_tier_beasts`):
 * - Heavy forged-iron octagonal heat-containment tray grounded strictly flush
 *   at y = 0 across both LOD0 and LOD1 (`metallic_forged`), with four curved
 *   cradle prongs, twin riveted carry handles (openings carved via `g.clear()`),
 *   and an insulating volcanic-slate bed (`matte_organic`).
 * - Intact, carefully excised sub-mandibular flame gland sac of the Ashthroat
 *   Firejet Salamander: plump organic bilobed silhouette armored in charred
 *   obsidian-black and ember-crimson throat scales (`glazed_ceramic` +
 *   `matte_organic` leathery membrane).
 * - Branching incandescent molten-orange and crimson pyrophoric fire-oil veins
 *   (`emissive_glow`) pulsing through the stretched inter-scale fissures of the
 *   pressurized gland reservoir.
 * - Heavy forged iron-and-brass airtight compression clamp, wing-nut bolts,
 *   and domed pressure cap sealing the severed throat duct (`metallic_forged`)
 *   to keep the volatile fire-oil from igniting on air contact.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_mhb_prt_firejet_lizard_flamesac';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
export const VOXEL_SIZE = 0.005;

const VS = VOXEL_SIZE;
const GRID_W = 56;
const GRID_H = 44;
const GRID_D = 56;
const CX = 28;
const CZ = 28;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '喷火蜥炎喉囊',
  nameEn: 'Firejet Salamander Volatile Flame Sac',
  category: 'relic',
  subCategory: 'monster_harvested_flame_gland',
  voxelSizeMeters: VOXEL_SIZE,
  clue: Object.freeze({ role: 'fire_weapon_forging_catalyst_sac' }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['monster_part', 'flame_sac', 'salamander', 'fire_oil', 'forging_catalyst', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.24, 0.21, 0.22]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.24, 0.21, 0.22]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_volatile_flamesac',
      kind: 'inspect',
      offset: Object.freeze([0, 0.11, 0.17]),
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
 * 1. Builds the heat-resistant forged-iron octagonal containment tray grounded
 * strictly flush at gy = 0..4, with insulating volcanic-slate bed, four curved
 * iron cradle prongs, and twin riveted side carry handles (apertures cleared
 * cleanly via `g.clear()`).
 */
function buildContainmentCradleTray(g, pal) {
  const rOuter = 19;

  // Octagonal forged-iron base tray (gy = 0..4)
  for (let y = 0; y <= 4; y++) {
    const rad = y === 0 ? rOuter : (y <= 2 ? rOuter - 1 : rOuter);
    for (let dx = -rad; dx <= rad; dx++) {
      for (let dz = -rad; dz <= rad; dz++) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (oct > rad) continue;

        const x = CX + dx;
        const z = CZ + dz;
        const isRim = oct >= rad - 2.2;

        if (y <= 2) {
          // Solid heavy forged-iron base plate
          const isFootStud = y === 0 && oct >= rad - 3 && (Math.abs(dx) <= 2 || Math.abs(dz) <= 2);
          const col = isFootStud ? pal.ironHighlight : (y === 0 ? pal.ironDeep : pal.ironMid);
          setV(g, x, y, z, col, 'metallic_forged');
        } else if (isRim) {
          // Raised iron containment rim with brass rivets at the 8 corners
          const isRivet = y === 4 && Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1 && oct >= rad - 1.5;
          const col = isRivet ? pal.brassBright : (y === 4 ? pal.ironHighlight : pal.ironMid);
          setV(g, x, y, z, col, 'metallic_forged');
        } else {
          // Insulating volcanic basalt/ash-slate cushion inside the tray
          const hash = ((x * 13 + y * 7 + z * 19) >>> 0) % 11;
          const col = hash <= 2 ? pal.slateAsh : (hash <= 5 ? pal.slateMid : pal.slateDark);
          setV(g, x, y, z, col, 'matte_organic');
        }
      }
    }
  }

  // Twin side forged-iron carry handles at x = CX +/- (rOuter + 1..4), gy = 2..6
  for (const side of [-1, 1]) {
    for (let dz = -6; dz <= 6; dz++) {
      for (let d = 0; d <= 4; d++) {
        for (let y = 2; y <= 6; y++) {
          const x = CX + side * (rOuter + d);
          const z = CZ + dz;
          const isPost = Math.abs(dz) >= 5 && d <= 3 && y >= 2 && y <= 5;
          const isBar = Math.abs(dz) <= 5 && d >= 3 && y >= 3 && y <= 5;
          if (isPost || isBar) {
            const col = y === 5 || d === 4 ? pal.ironHighlight : pal.ironMid;
            setV(g, x, y, z, col, 'metallic_forged');
          } else if (Math.abs(dz) <= 4 && d >= 1 && d <= 2 && y >= 2 && y <= 6) {
            // Clear handle grip opening via g.clear()
            g.clear(x, y, z);
          }
        }
      }
    }
  }

  // Four curved forged-iron cradle prongs hugging the lower sac flanks (gy = 4..18)
  const prongAngles = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];
  for (const ang of prongAngles) {
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    for (let y = 4; y <= 18; y++) {
      const t = (y - 4) / 14;
      // Curves inward slightly as it rises to cradle the sac
      const rad = 16.5 - Math.sin(t * Math.PI * 0.75) * 2.2;
      const px = Math.round(CX + ca * rad);
      const pz = Math.round(CZ + sa * rad);
      for (let ox = -1; ox <= 1; ox++) {
        for (let oz = -1; oz <= 1; oz++) {
          if (Math.abs(ox) + Math.abs(oz) > 1 && y > 13) continue;
          const isBrassTip = y >= 17 || (y === 11 && ox === 0 && oz === 0);
          const col = isBrassTip ? pal.brassMid : (y % 4 === 0 ? pal.ironHighlight : pal.ironMid);
          setV(g, px + ox, y, pz + oz, col, 'metallic_forged');
        }
      }
    }
  }
}

/**
 * 2. Sculpts the intact sub-mandibular flame gland sac of the Ashthroat Firejet
 * Salamander (gy = 5..30):
 * - Plump organic bilobed gland body tapering into a slightly tilted severed
 *   throat duct at the top.
 * - Armored in charred obsidian-black & ember-crimson salamander throat scales
 *   (`glazed_ceramic`) set over tough heat-resistant leathery membrane (`matte_organic`).
 * - Glowing molten-orange & crimson pyrophoric fire-oil veins (`emissive_glow`)
 *   pulsing through the stretched translucent inter-scale fissures.
 */
function buildVolatileFlameSac(g, pal) {
  for (let y = 5; y <= 30; y++) {
    const ny = (y - 5) / 25; // 0 at base -> 1 at duct neck

    // Organic pear/bilobed profile: plump reservoir at ny = 0.28, narrowing to throat duct at ny >= 0.8
    let rx;
    let rz;
    let shiftZ = 0;
    if (ny < 0.78) {
      const u = ny / 0.78;
      const bulge = Math.sin(u * Math.PI * 0.88 + 0.28);
      rx = 6.0 + 9.2 * bulge;
      rz = 5.8 + 8.6 * bulge;
      // Slight organic forward-belly / rear-neck curvature
      shiftZ = Math.sin(u * Math.PI) * 1.4 - u * 1.6;
    } else {
      const u = (ny - 0.78) / 0.22;
      rx = 6.2 - u * 1.1;
      rz = 6.0 - u * 1.0;
      shiftZ = -1.6 - u * 0.8;
    }

    const rMax = Math.ceil(Math.max(rx, rz)) + 2;
    for (let dx = -rMax; dx <= rMax; dx++) {
      for (let dz = -rMax; dz <= rMax; dz++) {
        const localZ = dz - shiftZ;
        const ang = Math.atan2(localZ, dx);

        // Subtle organic bilobed rib-fluting along the sac circumference
        const lobeRipple = 1.0 + 0.065 * Math.cos(ang * 2.0) + 0.035 * Math.sin(ang * 5.0 + y * 0.35);
        const normD = Math.hypot(dx / (rx * lobeRipple), localZ / (rz * lobeRipple));
        if (normD > 1.0) continue;

        const x = CX + dx;
        const z = CZ + dz;

        // Interior core is solid opaque membrane so LOD1 never leaks holes
        if (normD < 0.78) {
          setV(g, x, y, z, pal.membraneDeep, 'matte_organic');
          continue;
        }

        // Branching pyrophoric fire-oil vein network along the outer gland surface
        const veinWaveA = Math.sin(ang * 4.0 + ny * 7.5 + Math.cos(ang * 2.0) * 0.9);
        const veinWaveB = Math.cos(ang * 3.0 - ny * 9.0 + Math.sin(ny * 5.0));
        const isMajorVein =
          ny >= 0.10 &&
          ny <= 0.76 &&
          (Math.abs(veinWaveA) < 0.16 || (Math.abs(veinWaveB) < 0.13 && ny < 0.62));
        const isVeinNode =
          isMajorVein && Math.abs(veinWaveA) < 0.08 && Math.abs(veinWaveB) < 0.22;

        // Overlapping charred-obsidian & ember-crimson salamander throat scales
        const scaleRow = Math.floor(y / 3);
        const scalePhase = Math.sin(ang * 8.0 + (scaleRow % 2) * 1.57);
        const isScalePlate =
          !isMajorVein &&
          (ny > 0.62 || scalePhase > -0.15) &&
          ((y % 3 !== 0) || scalePhase > 0.35);

        if (isMajorVein) {
          // Incandescent molten-orange / amber / magma-red fire-oil浆脉络
          let col = pal.flameOrange;
          if (isVeinNode) col = pal.flameCoreGold;
          else if (Math.abs(veinWaveA) < 0.08) col = pal.flameBrightAmber;
          else if (ny < 0.35) col = pal.flameCrimson;
          setV(g, x, y, z, col, 'emissive_glow');
        } else if (isScalePlate) {
          // Glossy heat-tempered charcoal-black & ember-red salamander scales
          const nearVeinGlow = Math.abs(veinWaveA) < 0.30 || Math.abs(veinWaveB) < 0.26;
          let col = pal.scaleCharcoal;
          if (nearVeinGlow) col = pal.scaleEmberRed;
          else if (scalePhase > 0.65 && y % 3 === 1) col = pal.scaleSootHighlight;
          else if (ny < 0.25) col = pal.scaleObsidian;
          setV(g, x, y, z, col, 'glazed_ceramic');
        } else {
          // Matte heat-resistant leathery gland tissue between scales
          const hash = ((x * 11 + y * 17 + z * 5) >>> 0) % 9;
          const col = hash <= 2 ? pal.membraneWarm : (hash <= 5 ? pal.membraneMid : pal.membraneDeep);
          setV(g, x, y, z, col, 'matte_organic');
        }
      }
    }
  }
}

/**
 * 3. Builds the heavy forged iron-and-brass airtight duct compression collar,
 * twin tightening wing-bolts, domed brass pressure seal cap, and hanging
 * smithing-guild specimen tag (`gy = 28..39`, `metallic_forged`).
 */
function buildAirtightMetalSealCollar(g, pal) {
  const neckZ = CZ - 2;

  // Heavy ribbed forged-iron clamping collar gripping the upper throat duct (gy = 28..35)
  for (let y = 28; y <= 35; y++) {
    const isFlange = y === 28 || y === 31 || y === 35;
    const rad = isFlange ? 7.6 : 6.4;
    for (let dx = -8; dx <= 8; dx++) {
      for (let dz = -8; dz <= 8; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > rad) continue;
        const x = CX + dx;
        const z = neckZ + dz;

        if (d < 4.2 && y >= 33) continue; // Center reserved for domed brass pressure plug

        const isBrassBand = y === 31 && d >= 6.4;
        const isBoltStud = isFlange && d >= 6.8 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1);
        let col = pal.ironMid;
        if (isBrassBand || isBoltStud) col = pal.brassBright;
        else if (isFlange) col = pal.ironHighlight;
        else if (d > 5.8) col = pal.ironDeep;
        setV(g, x, y, z, col, 'metallic_forged');
      }
    }
  }

  // Twin forged-brass wing-nut clamp bolts projecting left/right (dx = +/- 8..11, gy = 30..33)
  for (const side of [-1, 1]) {
    for (let d = 8; d <= 11; d++) {
      const x = CX + side * d;
      setV(g, x, 31, neckZ, pal.brassMid, 'metallic_forged');
      setV(g, x, 32, neckZ, pal.brassBright, 'metallic_forged');
      if (d >= 10) {
        // Wing-nut ears
        for (let oz = -2; oz <= 2; oz++) {
          if (Math.abs(oz) === 2 && d === 10) continue;
          setV(g, x, 31, neckZ + oz, pal.brassMid, 'metallic_forged');
          setV(g, x, 32, neckZ + oz, pal.brassBright, 'metallic_forged');
        }
      }
    }
  }

  // Domed brass airtight pressure-seal cap & glowing safety sight-slit (gy = 33..39)
  for (let y = 33; y <= 39; y++) {
    const t = (y - 33) / 6;
    const rad = Math.max(1.5, 5.2 * Math.cos(t * Math.PI * 0.46));
    for (let dx = -6; dx <= 6; dx++) {
      for (let dz = -6; dz <= 6; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > rad) continue;
        const x = CX + dx;
        const z = neckZ + dz;

        // Tiny glowing pressure-gauge slit on the front of the brass cap
        if (y === 36 && Math.abs(dx) <= 1 && dz >= Math.floor(rad) - 1) {
          setV(g, x, y, z, pal.flameBrightAmber, 'emissive_glow');
        } else {
          const col = y >= 38 ? pal.brassBright : (d >= rad - 1.0 ? pal.brassMid : pal.brassDark);
          setV(g, x, y, z, col, 'metallic_forged');
        }
      }
    }
  }

  // Top forged-iron lifting shackle ring atop the cap (gy = 39..42, inner hole cleared via g.clear())
  for (let dx = -3; dx <= 3; dx++) {
    for (let dy = 0; dy <= 3; dy++) {
      const dist = Math.hypot(dx, dy - 1.2);
      const x = CX + dx;
      const y = 39 + dy;
      if (dist <= 1.2 && dy >= 1) {
        g.clear(x, y, neckZ);
      } else if (dist <= 2.6) {
        setV(g, x, y, neckZ, dy >= 2 ? pal.ironHighlight : pal.ironMid, 'metallic_forged');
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
    // Forged heat-resistant iron cradle, handles & compression collar (`metallic_forged`)
    ironDeep: paint('metal', 0x1d2025),
    ironMid: paint('metal', 0x343942),
    ironHighlight: paint('metal', 0x58606d),
    // Aged bronze / brass rivets, seal bands, wing-nuts & pressure cap (`metallic_forged`)
    brassDark: paint('metal', 0x7a5724),
    brassMid: paint('metal', 0xb38236),
    brassBright: paint('metal', 0xddb058),
    // Insulating volcanic basalt/slate tray bed & leathery gland membrane (`matte_organic`)
    slateDark: paint('ashlar', 0x262528),
    slateMid: paint('ashlar', 0x3b383d),
    slateAsh: paint('ashlar', 0x575256),
    membraneDeep: paint('silk', 0x301412),
    membraneMid: paint('silk', 0x4f1e18),
    membraneWarm: paint('silk', 0x732b1c),
    // Charred obsidian-black & ember-crimson salamander throat scales (`glazed_ceramic`)
    scaleObsidian: paint('scale', 0x1a171c),
    scaleCharcoal: paint('scale', 0x2c2428),
    scaleSootHighlight: paint('scale', 0x4a3d42),
    scaleEmberRed: paint('scale', 0x7e2518),
    // Incandescent pyrophoric fire-oil veins (`emissive_glow`)
    flameCrimson: paint('glaze', 0xd92b14),
    flameOrange: paint('glaze', 0xff6212),
    flameBrightAmber: paint('glaze', 0xffa824),
    flameCoreGold: paint('glaze', 0xffe67a),
  };

  // 1. Heat-resistant forged-iron containment tray, volcanic slate pad & cradle prongs
  buildContainmentCradleTray(g, pal);

  // 2. Intact charred-scale salamander flame gland sac with incandescent fire-oil veins
  buildVolatileFlameSac(g, pal);

  // 3. Airtight forged iron-and-brass duct clamp, wing-bolts & pressure seal cap
  buildAirtightMetalSealCollar(g, pal);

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
  min: Object.freeze({ x: -0.12, y: 0, z: -0.10 }),
  max: Object.freeze({ x: 0.12, y: 0.215, z: 0.10 }),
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
  name: '喷火蜥炎喉囊',
  nameEn: 'Firejet Salamander Volatile Flame Sac',
  lore: '小心避开破裂才从灰烬喷火蜥颔下完整剥离的耐热腺囊，囊内贮存遇空气即燃的火油浆，是锻造火属性兵刃的核心媒质。',
  category: 'relic',
  domain: 'monsters',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'monster_part', 'flame_sac', 'salamander', 'fire_oil', 'forging_catalyst']),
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
    maxVertices: 40000,
    declaredVertices: 24000,
    maxDrawCalls: 4,
    declaredDrawCalls: 4,
    sharedMaterialKeys: Object.freeze(['matte_organic', 'metallic_forged', 'glazed_ceramic', 'emissive_glow']),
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
