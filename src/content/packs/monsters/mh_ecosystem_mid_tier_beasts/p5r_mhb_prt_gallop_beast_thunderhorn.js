/**
 * @file src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/p5r_mhb_prt_gallop_beast_thunderhorn.js
 * Session 5 Phase 5 - Wave P5F24 (Thunderhoof Charger Conductive Spiral Horn).
 *
 * Implements the V3.2 Mastercraft monster-part relic
 * `c11_mhb_prt_gallop_beast_thunderhorn`
 * (`pack_c11_mh_ecosystem_mid_tier_beasts`):
 * - Beveled hunter's basalt-and-ironwood display plinth grounded strictly flush
 *   at y = 0 across both LOD0 and LOD1 (`matte_organic`), fitted with twin
 *   forged dark-iron U-cradle stanchions featuring cleanly carved openwork
 *   arches via `g.clear()` and brass grounding rivets (`metallic_forged`).
 * - Sweeping S-curved Thunderhoof Charger brow horn sculpted in solid
 *   micro-voxels with a severed cranial pedicle, storm-slate to pale-ivory
 *   keratin growth rings, and three twisting helical ridges.
 * - Recessed natural conductive gold-vein spiral channels (`metallic_forged`)
 *   and fused storm-fulgurite crystal nodes (`translucent_crystal`) running
 *   from horn root to sharp tip.
 * - Fine jagged blue-white residual lightning arcs (`emissive_glow`) leaping
 *   between adjacent conductive spiral crests and crackling around the tip.
 */

import {
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { grid, paint, finish, MASTER } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ASSET_ID = 'c11_mhb_prt_gallop_beast_thunderhorn';
export const entryId = ASSET_ID;
export const PACK_ID = 'pack_c11_mh_ecosystem_mid_tier_beasts';
export const VOXEL_SIZE = 0.008;

const VS = VOXEL_SIZE;
const GRID_W = 64;
const GRID_H = 44;
const GRID_D = 42;
const CX = 32;
const CZ = 21;

export const spec = Object.freeze({
  id: ASSET_ID,
  name: '奔雷兽蓄电角',
  nameEn: 'Thunderhoof Charger Conductive Spiral Horn',
  category: 'relic',
  subCategory: 'monster_part_thunderhorn',
  voxelSizeMeters: VOXEL_SIZE,
  materialPart: Object.freeze({
    monster: 'thunderhoof_charger',
    element: 'lightning',
    role: 'conductive_weapon_catalyst',
  }),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['horn', 'lightning', 'monster_part', 'conductive', 'trophy', 'relic']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.46, 0.32, 0.28]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.46, 0.32, 0.28]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_thunderhorn',
      kind: 'inspect',
      offset: Object.freeze([0, 0.16, 0.2]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

function inBounds(x, y, z) {
  return x >= 1 && x < GRID_W - 1 && y >= 0 && y < GRID_H - 1 && z >= 1 && z < GRID_D - 1;
}

/**
 * Evaluates the 3D centerline point and tangent of the sweeping spiral horn
 * for parameter t in [0, 1].
 */
function sampleHornSpine(t) {
  const x = (CX - 22) + t * 46.5;
  const y = 11.5 + Math.pow(t, 1.32) * 24.0 - Math.sin(t * Math.PI) * 2.6;
  const z = (CZ + 3.0) - t * 6.2 + Math.sin(t * Math.PI * 1.35) * 4.2;
  return { x, y, z };
}

/**
 * 1. Builds the beveled dark-basalt hunter's trophy plinth grounded strictly
 * flush at gy = 0..2 across both LOD0 and LOD1, topped by twin forged iron
 * U-cradle stanchions with `g.clear()` openwork arches and brass rivets.
 */
function buildHunterSpecimenCradle(g, pal) {
  // Beveled octagonal dark-basalt trophy plinth (gy = 0..2)
  for (let dx = -22; dx <= 22; dx++) {
    for (let dz = -13; dz <= 13; dz++) {
      // Chamfered octagonal corners
      if (Math.abs(dx) + Math.abs(dz) > 31) continue;
      const x = CX + dx;
      const z = CZ + dz;
      if (!inBounds(x, 0, z)) continue;

      const isRim = Math.abs(dx) >= 21 || Math.abs(dz) >= 12 || Math.abs(dx) + Math.abs(dz) >= 30;
      const topY = isRim ? 1 : 2;
      for (let y = 0; y <= topY; y++) {
        const hash = ((x * 19 + y * 13 + z * 29) >>> 0) % 17;
        let col = pal.plinthMid;
        if (y === 0) col = pal.plinthDark;
        else if (isRim) col = pal.plinthEdge;
        else col = hash <= 4 ? pal.plinthDark : (hash >= 14 ? pal.plinthEdge : pal.plinthMid);
        g.set(x, y, z, col, 'matte_organic');
      }
    }
  }

  // Four corner brass grounding studs on the plinth (metallic_forged)
  const studOffsets = [
    [-18, -9], [18, -9], [-18, 9], [18, 9],
  ];
  for (const [sdx, sdz] of studOffsets) {
    for (let ox = 0; ox <= 1; ox++) {
      for (let oz = 0; oz <= 1; oz++) {
        const x = CX + sdx + ox;
        const z = CZ + sdz + oz;
        if (inBounds(x, 3, z)) g.set(x, 3, z, pal.goldMid, 'metallic_forged');
      }
    }
  }

  // Twin forged iron U-cradle stanchions aligned underneath the horn spine
  const supports = [
    { t: 0.22, halfW: 6, topY: 12 },
    { t: 0.56, halfW: 5, topY: 17 },
  ];
  for (const sup of supports) {
    const p = sampleHornSpine(sup.t);
    const sx = Math.round(p.x);
    const sz = Math.round(p.z);

    // Wide forged iron footplate bolted to the plinth
    for (let ox = -2; ox <= 2; ox++) {
      for (let oz = -sup.halfW - 1; oz <= sup.halfW + 1; oz++) {
        const x = sx + ox;
        const z = sz + oz;
        if (!inBounds(x, 3, z)) continue;
        g.set(x, 3, z, Math.abs(ox) === 2 ? pal.ironDark : pal.ironMid, 'metallic_forged');
      }
    }

    // Rising iron cradle pillar with central openwork arch carved via g.clear()
    for (let y = 4; y <= sup.topY; y++) {
      const archTop = sup.topY - 4;
      const flare = y >= sup.topY - 3 ? (y - (sup.topY - 3)) : 0;
      const zSpan = sup.halfW - 1 + flare;
      for (let ox = -1; ox <= 1; ox++) {
        for (let oz = -zSpan; oz <= zSpan; oz++) {
          const x = sx + ox;
          const z = sz + oz;
          if (!inBounds(x, y, z)) continue;

          // U-cradle saddle dip at top + openwork arch cutout in middle
          const inUpperSaddle = y >= sup.topY - 3 && Math.abs(oz) <= zSpan - 2;
          const inArchHole = y >= 5 && y <= archTop - 1 && Math.abs(oz) <= sup.halfW - 3;
          if (inUpperSaddle || inArchHole) {
            g.clear(x, y, z);
            continue;
          }
          const isBrassPin = y === sup.topY - 1 && ox === 0 && Math.abs(oz) === zSpan;
          const col = isBrassPin
            ? pal.goldBright
            : (ox === 0 ? pal.ironHighlight : (y <= 6 ? pal.ironDark : pal.ironMid));
          g.set(x, y, z, col, 'metallic_forged');
        }
      }
    }
  }
}

/**
 * 2. Builds the sweeping S-curved Thunderhoof Charger spiral horn with severed
 * cranial pedicle, layered storm-slate keratin ridges, recessed natural
 * conductive gold-vein spiral channels (`metallic_forged`), and fused
 * storm-fulgurite crystal nodes (`translucent_crystal`).
 */
function buildConductiveSpiralHorn(g, pal) {
  const steps = 128;
  const dt = 1 / steps;

  for (let i = 0; i <= steps; i++) {
    const t = i * dt;
    const p = sampleHornSpine(t);
    const pNext = sampleHornSpine(Math.min(1, t + 0.01));
    const pPrev = sampleHornSpine(Math.max(0, t - 0.01));

    // Local Frenet-like orthonormal basis (T, N, B)
    let tx = pNext.x - pPrev.x;
    let ty = pNext.y - pPrev.y;
    let tz = pNext.z - pPrev.z;
    const tLen = Math.hypot(tx, ty, tz) || 1;
    tx /= tLen;
    ty /= tLen;
    tz /= tLen;

    // Reference up (0, 1, 0) -> side B = normalize(T x Up)
    let bx = -tz;
    let by = 0;
    let bz = tx;
    const bLen = Math.hypot(bx, bz) || 1;
    bx /= bLen;
    bz /= bLen;

    // Normal N = B x T
    const nx = by * tz - bz * ty;
    const ny = bz * tx - bx * tz;
    const nz = bx * ty - by * tx;

    // Tapered organic horn radius with flared cranial boss at t < 0.10
    const rootFlare = t < 0.12 ? (1.0 - t / 0.12) * 1.8 : 0;
    const baseR = 6.9 * Math.pow(1 - t, 0.76) + 0.95 + rootFlare;
    const maxLim = Math.ceil(baseR + 1.6);

    for (let u = -maxLim; u <= maxLim; u++) {
      for (let v = -maxLim; v <= maxLim; v++) {
        const rLocal = Math.hypot(u, v);
        if (rLocal > baseR + 1.2) continue;

        const theta = Math.atan2(v, u);
        // Three bold helical spiral ridges twisting 2.4 full turns root-to-tip
        const spiralPhase = theta * 3.0 + t * Math.PI * 4.8;
        const flute = Math.cos(spiralPhase);
        const ridgeAmp = (0.95 - t * 0.45) * (t < 0.08 ? 0.35 : 1.0);
        const rSurf = baseR + flute * ridgeAmp;
        if (rLocal > rSurf) continue;

        const wx = Math.round(p.x + nx * u + bx * v);
        const wy = Math.round(p.y + ny * u + by * v);
        const wz = Math.round(p.z + nz * u + bz * v);
        if (!inBounds(wx, wy, wz)) continue;

        const hash = ((wx * 23 + wy * 17 + wz * 31) >>> 0) % 19;
        const ringBand = Math.sin(t * 54.0 + flute * 0.7);
        const isSurface = rLocal >= rSurf - 1.35;

        // Severed cranial root cut face (t <= 0.045)
        if (t <= 0.045) {
          const isMarrow = rLocal < baseR * 0.58;
          const col = isMarrow
            ? (hash <= 7 ? pal.hornMarrow : pal.hornMarrowLight)
            : (hash <= 9 ? pal.hornRootDark : pal.hornSlate);
          g.set(wx, wy, wz, col, 'matte_organic');
          continue;
        }

        // Recessed spiral valleys carry natural conductive gold-vein channels
        const inGoldChannel = isSurface && flute < -0.54 && t > 0.06 && t < 0.96;
        if (inGoldChannel) {
          // Occasional fused crystalline fulgurite node along the conductive groove
          const isFulguriteNode =
            Math.abs(flute + 0.85) < 0.18 && ((Math.floor(t * 28) % 5) === 0) && hash <= 6;
          if (isFulguriteNode) {
            g.set(wx, wy, wz, hash <= 2 ? pal.crystalBright : pal.crystalCyan, 'translucent_crystal');
          } else {
            const col = flute < -0.82
              ? pal.goldBright
              : (hash <= 5 ? pal.goldDeep : pal.goldMid);
            g.set(wx, wy, wz, col, 'metallic_forged');
          }
          continue;
        }

        // Conductive storm-quartz tip corona at the very apex (t >= 0.93)
        if (t >= 0.93 && isSurface) {
          g.set(wx, wy, wz, t >= 0.97 ? pal.crystalBright : pal.crystalCyan, 'translucent_crystal');
          continue;
        }

        // Keratin spiral horn body: storm-slate base transitioning to pale ivory ridges
        let col = pal.hornBoneMid;
        if (t < 0.22) {
          col = hash <= 8 ? pal.hornRootDark : pal.hornSlate;
        } else if (flute > 0.45) {
          col = ringBand > 0.25 ? pal.hornIvoryRidge : pal.hornBoneLight;
        } else if (ringBand < -0.35) {
          col = pal.hornSlate;
        } else {
          col = hash <= 4 ? pal.hornSlate : (hash >= 15 ? pal.hornBoneLight : pal.hornBoneMid);
        }
        g.set(wx, wy, wz, col, 'matte_organic');
      }
    }
  }
}

/**
 * 3. Builds fine jagged residual blue-white lightning arcs (`emissive_glow`)
 * leaping between adjacent conductive spiral gold-vein crests along the horn
 * and crackling around its sharp tip.
 */
function buildCracklingArcs(g, pal) {
  // Helper to trace a jagged conductive lightning filament between two spine samples
  const drawArc = (tStart, tEnd, angStart, angEnd, archHeight, seed) => {
    const pA = sampleHornSpine(tStart);
    const pB = sampleHornSpine(tEnd);
    const rA = 6.9 * Math.pow(1 - tStart, 0.76) + 1.6;
    const rB = 6.9 * Math.pow(1 - tEnd, 0.76) + 1.6;

    const ax = pA.x;
    const ay = pA.y + Math.sin(angStart) * rA;
    const az = pA.z + Math.cos(angStart) * rA;

    const bx = pB.x;
    const by = pB.y + Math.sin(angEnd) * rB;
    const bz = pB.z + Math.cos(angEnd) * rB;

    const segs = 22;
    for (let s = 0; s <= segs; s++) {
      const f = s / segs;
      const lift = Math.sin(f * Math.PI) * archHeight;
      // Deterministic jagged lightning kinks
      const kinkY = Math.sin(f * Math.PI * 5.0 + seed) * 1.15 * Math.sin(f * Math.PI);
      const kinkZ = Math.cos(f * Math.PI * 6.0 + seed * 1.7) * 1.15 * Math.sin(f * Math.PI);

      const x = Math.round(ax + (bx - ax) * f);
      const y = Math.round(ay + (by - ay) * f + lift + kinkY);
      const z = Math.round(az + (bz - az) * f + kinkZ);

      if (!inBounds(x, y, z)) continue;
      const isCore = s > 2 && s < segs - 2 && (s % 2 === 0);
      g.set(x, y, z, isCore ? pal.arcWhiteCore : pal.arcCyanMid, 'emissive_glow');

      // Subtle outer blue ionized halo pixel on every third step
      if (s % 3 === 1 && inBounds(x, y + 1, z)) {
        g.set(x, y + 1, z, pal.arcBlueOuter, 'emissive_glow');
      }
    }
  };

  // Four crackling arcs leaping across the conductive gold-vein ridges
  drawArc(0.28, 0.48, 1.0, 1.5, 3.2, 1.1);
  drawArc(0.46, 0.68, -0.5, 0.4, 2.8, 2.7);
  drawArc(0.66, 0.88, 1.6, 0.8, 3.0, 4.3);
  drawArc(0.84, 0.99, -0.9, 1.2, 2.4, 5.9);
}

export function build(id = ASSET_ID, ctx = {}) {
  if (id && typeof id === 'object') {
    ctx = id;
    id = ASSET_ID;
  }
  const lodLevel = (ctx?.lodLevel ?? ctx?.lod ?? 0) >= 1 ? 1 : 0;
  const isLod1 = lodLevel >= 1;

  const g = grid(GRID_W, GRID_H, GRID_D, VS, { lodStep: isLod1 ? 2 : 1 });
  const _rawSet = g.set.bind(g);
  g.set = (x, y, z, color, mat) => _rawSet(x, y, z, typeof color === 'function' ? color(x, y, z) : color, mat);

  const pal = {
    // Beveled dark-basalt hunter trophy plinth (matte_organic)
    plinthDark: paint('ashlar', 0x22262e),
    plinthMid: paint('ashlar', 0x343a46),
    plinthEdge: paint('ashlar', 0x4b5362),
    // Forged iron U-cradle stanchions & natural conductive gold veins (metallic_forged)
    ironDark: paint('metal', 0x242830),
    ironMid: paint('metal', 0x3e4552),
    ironHighlight: paint('metal', 0x626c7e),
    goldDeep: paint('metal', 0x8a6418),
    goldMid: paint('metal', 0xc99a2e),
    goldBright: paint('metal', 0xf4cf64),
    // Thunderhoof Charger spiral keratin horn & cranial pedicle (matte_organic)
    hornRootDark: paint('ashlar', 0x2d303c),
    hornSlate: paint('ashlar', 0x484f60),
    hornBoneMid: paint('plaster', 0x848b9c),
    hornBoneLight: paint('plaster', 0xb6becb),
    hornIvoryRidge: paint('plaster', 0xdde2ea),
    hornMarrow: paint('ashlar', 0x5c3632),
    hornMarrowLight: paint('plaster', 0x8c5c50),
    // Fused storm-fulgurite crystal nodes & tip corona (translucent_crystal)
    crystalCyan: paint('glaze', 0x72c8f0),
    crystalBright: paint('glaze', 0xd6f4ff),
    // Residual blue-white crackling electric arcs (emissive_glow)
    arcBlueOuter: paint('glaze', 0x3b88ff),
    arcCyanMid: paint('glaze', 0x7ce0ff),
    arcWhiteCore: paint('glaze', 0xf2fbff),
  };

  // 1. Hunter's beveled trophy plinth & openwork forged iron U-cradle
  buildHunterSpecimenCradle(g, pal);

  // 2. Sweeping S-curved spiral horn with conductive gold-vein spiral channels
  buildConductiveSpiralHorn(g, pal);

  // 3. Residual blue-white crackling lightning arcs leaping along the horn
  buildCracklingArcs(g, pal);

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
  min: Object.freeze({ x: -0.23, y: 0, z: -0.14 }),
  max: Object.freeze({ x: 0.23, y: 0.32, z: 0.14 }),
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
  name: '奔雷兽蓄电角',
  nameEn: 'Thunderhoof Charger Conductive Spiral Horn',
  lore: '雷蹄奔雷兽额顶带有天然金纹导流槽的螺旋角，离体后仍隐约跳跃细微蓝白电弧，可大幅强化雷鸣系武器的导能效率。',
  category: 'relic',
  domain: 'monsters',
  craftTier: MASTER,
  tags: Object.freeze(['relic', 'horn', 'lightning', 'monster_part', 'conductive', 'trophy']),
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
    sharedMaterialKeys: Object.freeze([
      'matte_organic',
      'metallic_forged',
      'translucent_crystal',
      'emissive_glow',
    ]),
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
