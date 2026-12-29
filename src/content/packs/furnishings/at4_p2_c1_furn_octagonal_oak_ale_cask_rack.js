/**
 * @file src/content/packs/furnishings/at4_p2_c1_furn_octagonal_oak_ale_cask_rack.js
 * Phase 2 (S2_PHASE2) Wave P2A06 Seat neon03 Standalone Atomic Furnishing Module:
 * `c1_furn_octagonal_oak_ale_cask_rack` - 八角橡木麦酒桶架 (Octagonal Oak Ale Cask Rack).
 *
 * Phase 2 Atomic Asset (Skill 16 + 18) decoupled architecture:
 *  1. Pure empty host structure only: tavern-cellar octagonal anti-damp dressed-stone and
 *     iron-banded oak base plinth resting flush on Y = 0, central fluted octagonal oak
 *     load-bearing pillar with forged-iron radial cantilever support arms, lower and upper tiers
 *     of concave curved empty horizontal cask cradle saddles, mid-tier octagonal dry cup
 *     drip-catch ledge (`surfaceTopY = 0.704m`), and top brass brewery crest plaque.
 *  2. Strictly zero baked pickupable goods or drinkware (no baked ale casks, kegs, tankards,
 *     copper pitchers, wooden bungs, or bar cloths); all cask racking, display, cellar storage,
 *     mug staging, and plaque reading bind dynamically via `atomicSpec` (`cargo`, `display`,
 *     `storage`, `surface`, `text`) ports.
 *  3. Strict Phase 2 schema compliance: exact 5 lazy named exports (`entryId`, `spec`,
 *     `furnishingMeta`, `atomicSpec`, `build`), `storageProfile.kind = 'octagonal_cask_rack'`
 *     with `slots === 16`, single-mesh discipline (zero `articulations`, zero `socket.part`,
 *     zero `port.node`, `kineticParts: []`), and flush floor grounding (`bufMinY === bounds.min.y
 *     === 0`, `groundOffsetY = 0`).
 */

import {
  finish,
  grid,
  paint,
} from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c1_furn_octagonal_oak_ale_cask_rack';

const VS = 0.016; // 16mm cellar masonry, chamfered oak staves, curved cradles & iron straps
const DIM_X = 76; // 1.216m octagonal span
const DIM_Y = 96; // 1.536m height including top brewery brass crest plaque
const DIM_Z = 76; // 1.216m octagonal span

const CX = 38;
const CZ = 38;
const MID_LEDGE_TOP_GY = 44;
const SURFACE_TOP_Y = +(MID_LEDGE_TOP_GY * VS).toFixed(4); // 0.704m mid-tier octagonal cup drip ledge

function toLocalX(gx) {
  return +((gx - DIM_X * 0.5) * VS).toFixed(4);
}
function toLocalY(gy) {
  return +(gy * VS).toFixed(4);
}
function toLocalZ(gz) {
  return +((gz - DIM_Z * 0.5) * VS).toFixed(4);
}

function inOctagon(dx, dz, radius) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= radius && az <= radius && ax + az <= Math.round(radius * 1.42);
}

const ARTICULATION_METADATA = Object.freeze([]);

export const spec = Object.freeze({
  id: entryId,
  name: '八角橡木麦酒桶架',
  nameEn: 'Octagonal Oak Ale Cask Rack',
  lore: '酒馆地窖专用的八角防潮石木基座承托中心八棱橡木主柱与锻铁辐射支撑臂，上下双层排布弧形空置卧桶摇篮托槽，中层设环形空置杯具沥水托沿，顶嵌酒庄黄铜铭牌。',
  category: 'furnishing',
  domain: 'furnishings',
  functionalSlotType: 'storage_chest',
  voxelSizeMeters: VS,
  footprintW: 2,
  footprintD: 2,
  heightM: 1.504,
  requiresFrontAccessClearance: true,
  tags: Object.freeze([
    'furnishing',
    'storage_chest',
    'octagonal_cask',
    'ale_rack',
    'tavern',
    'cellar',
    'atomic_host',
    'p2a06',
  ]),
});

export const furnishingMeta = Object.freeze({
  entryId,
  surfaceTopY: SURFACE_TOP_Y,
  storageProfile: Object.freeze({
    kind: 'octagonal_cask_rack',
    slots: 16,
    capacityKg: 180,
  }),
  articulationMetadata: ARTICULATION_METADATA,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_rack_south',
      role: 'cask_rack_front',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(88) }),
        facingRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(76) }),
        facingRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(CX), y: 0, z: toLocalZ(92) }),
        facingRad: Math.PI,
      }),
    }),
    Object.freeze({
      id: 'sock_rack_east',
      role: 'cask_rack_side',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(88), y: 0, z: toLocalZ(CZ) }),
        facingRad: -Math.PI * 0.5,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(76), y: 0, z: toLocalZ(CZ) }),
        facingRad: -Math.PI * 0.5,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: toLocalX(92), y: 0, z: toLocalZ(CZ) }),
        facingRad: -Math.PI * 0.5,
      }),
    }),
  ]),
  supportRects: Object.freeze([
    Object.freeze({
      x: toLocalX(CX),
      z: toLocalZ(56),
      hx: +(14 * VS).toFixed(4),
      hz: +(7 * VS).toFixed(4),
    }),
    Object.freeze({
      x: toLocalX(56),
      z: toLocalZ(CZ),
      hx: +(7 * VS).toFixed(4),
      hz: +(14 * VS).toFixed(4),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'cargo_lower_cask_cradle',
      kind: 'cargo',
      socket: 'sock_rack_south',
      at: Object.freeze([toLocalX(CX), toLocalY(24), toLocalZ(58)]),
      accepts: Object.freeze([
        'ale_cask',
        'wine_barrel',
        'keg',
        'cider_cask',
      ]),
      clearanceM: Object.freeze([0.56, 0.48, 0.44]),
    }),
    Object.freeze({
      id: 'display_upper_cask_cradle',
      kind: 'display',
      socket: 'sock_rack_south',
      at: Object.freeze([toLocalX(CX), toLocalY(62), toLocalZ(56)]),
      accepts: Object.freeze([
        'ale_cask',
        'vintage_keg',
        'wine_barrel',
        'mead_cask',
      ]),
      clearanceM: Object.freeze([0.52, 0.44, 0.40]),
    }),
    Object.freeze({
      id: 'storage_cask_cellar_rack',
      kind: 'storage',
      socket: 'sock_rack_south',
      at: Object.freeze([toLocalX(CX), SURFACE_TOP_Y, toLocalZ(CZ)]),
      accepts: Object.freeze([
        'ale_cask',
        'wine_barrel',
        'keg',
        'tankard',
        'wine_bottle',
        'wooden_bung',
      ]),
      slots: 16,
    }),
    Object.freeze({
      id: 'surface_mid_drip_ledge_south',
      kind: 'surface',
      socket: 'sock_rack_south',
      at: Object.freeze([toLocalX(CX), SURFACE_TOP_Y, toLocalZ(56)]),
      accepts: Object.freeze([
        'tankard',
        'pewter_mug',
        'copper_pitcher',
        'wooden_bung',
        'bar_cloth',
      ]),
      clearanceM: Object.freeze([0.44, 0.30, 0.24]),
    }),
    Object.freeze({
      id: 'surface_mid_drip_ledge_east',
      kind: 'surface',
      socket: 'sock_rack_east',
      at: Object.freeze([toLocalX(56), SURFACE_TOP_Y, toLocalZ(CZ)]),
      accepts: Object.freeze([
        'tankard',
        'pewter_mug',
        'copper_pitcher',
        'wooden_bung',
        'bar_cloth',
      ]),
      clearanceM: Object.freeze([0.24, 0.30, 0.44]),
    }),
    Object.freeze({
      id: 'text_brewery_brass_plaque',
      kind: 'text',
      socket: 'sock_rack_south',
      at: Object.freeze([toLocalX(CX), toLocalY(88), toLocalZ(41)]),
    }),
  ]),
});

function buildCradleTier(g, baseY, armReach, pal) {
  // Four radial forged-iron cantilever arms (+X, -X, +Z, -Z) with curved scroll brackets
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  for (const [dx, dz] of dirs) {
    for (let step = 7; step <= armReach; step += 1) {
      const gx = CX + dx * step;
      const gz = CZ + dz * step;
      // Main horizontal iron support arm
      if (dx !== 0) {
        g.box(gx, baseY - 2, CZ - 2, gx + 1, baseY + 1, CZ + 3, pal.ironDark, 'iron');
        g.set(gx, baseY, CZ, pal.ironMid, 'iron');
      } else {
        g.box(CX - 2, baseY - 2, gz, CX + 3, baseY + 1, gz + 1, pal.ironDark, 'iron');
        g.set(CX, baseY, gz, pal.ironMid, 'iron');
      }

      // Curved diagonal under-brace strut from pillar up to mid-arm
      if (step <= armReach - 6) {
        const t = (step - 7) / Math.max(1, armReach - 13);
        const by = Math.round(baseY - 9 + t * 7);
        if (dx !== 0) {
          g.box(gx, by, CZ - 1, gx + 1, by + 2, CZ + 2, pal.ironMid, 'iron');
        } else {
          g.box(CX - 1, by, gz, CX + 2, by + 2, gz + 1, pal.ironMid, 'iron');
        }
      }
    }

    // Twin concave U-curved oak cradle saddle chocks mounted across each radial arm
    for (const offset of [13, armReach - 3]) {
      const cx0 = CX + dx * offset;
      const cz0 = CZ + dz * offset;
      for (let side = -8; side <= 8; side += 1) {
        // Concave parabolic U-cradle profile (higher outer cheeks, smooth low saddle center)
        const rise = Math.round((side * side) / 14);
        const topY = baseY + 2 + rise;
        const gx = dx !== 0 ? cx0 : CX + side;
        const gz = dz !== 0 ? cz0 : CZ + side;
        for (let gy = baseY + 1; gy <= topY; gy += 1) {
          const isTopStrap = gy === topY;
          const col = isTopStrap
            ? (Math.abs(side) >= 7 ? pal.ironMid : pal.ironDark)
            : (gy === baseY + 1 ? pal.oakDark : pal.oakMain);
          const mat = isTopStrap ? 'iron' : 'timber';
          if (dx !== 0) {
            g.box(gx - 1, gy, gz, gx + 2, gy + 1, gz + 1, col, mat);
          } else {
            g.box(gx, gy, gz - 1, gx + 1, gy + 1, gz + 2, col, mat);
          }
        }
      }
    }
  }

  // Octagonal carved oak perimeter tie-ring bracing all four cradle ends
  const outerR = armReach;
  const innerR = armReach - 3;
  for (let gx = CX - outerR; gx <= CX + outerR; gx += 1) {
    for (let gz = CZ - outerR; gz <= CZ + outerR; gz += 1) {
      const rx = gx - CX;
      const rz = gz - CZ;
      if (inOctagon(rx, rz, outerR) && !inOctagon(rx, rz, innerR)) {
        const isCorner = Math.abs(rx) >= outerR - 2 || Math.abs(rz) >= outerR - 2;
        g.set(gx, baseY - 2, gz, isCorner ? pal.ironDark : pal.oakDark, isCorner ? 'iron' : 'timber');
        g.set(gx, baseY - 1, gz, isCorner ? pal.ironMid : pal.oakMain, isCorner ? 'iron' : 'timber');
        g.set(gx, baseY, gz, pal.oakDark, 'timber');
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);

  const pal = {
    stoneDark: paint('ashlar', 0x4c5158),
    stoneMain: paint('ashlar', 0x676d75),
    stoneLight: paint('ashlar', 0x828890),
    oakMain: paint('timber', 0x875933),
    oakLight: paint('timber', 0xa36e42),
    oakDark: paint('timber', 0x57361d),
    ironDark: paint('metal', 0x252a33),
    ironMid: paint('metal', 0x454e5d),
    ironRivet: paint('metal', 0x6d788a),
    brassGold: paint('metal', 0xd6a642),
    brassDeep: paint('metal', 0x946b22),
    brassBright: paint('metal', 0xecc464),
  };

  // 1. Octagonal anti-damp dressed cellar-stone and oak base plinth flush on Y = 0
  for (let gy = 0; gy <= 8; gy += 1) {
    const r = gy <= 2 ? 33 : (gy <= 5 ? 31 : 29);
    for (let gx = CX - r; gx <= CX + r; gx += 1) {
      for (let gz = CZ - r; gz <= CZ + r; gz += 1) {
        const dx = gx - CX;
        const dz = gz - CZ;
        if (!inOctagon(dx, dz, r)) continue;

        if (gy <= 5) {
          const isRim = !inOctagon(dx, dz, r - 2);
          const isJoint = ((gx + gz + gy * 3) % 7) === 0;
          g.set(
            gx,
            gy,
            gz,
            gy === 0 ? pal.stoneDark : (isRim ? pal.stoneLight : (isJoint ? pal.stoneDark : pal.stoneMain)),
            'ashlar',
          );
        } else {
          const isIronHoop = (gy === 6 || gy === 7) && !inOctagon(dx, dz, r - 1);
          const isRivet = isIronHoop && gy === 7 && ((dx + dz) % 6 === 0);
          g.set(
            gx,
            gy,
            gz,
            isRivet ? pal.ironRivet : (isIronHoop ? pal.ironDark : (gy === 8 ? pal.oakLight : pal.oakDark)),
            isRivet || isIronHoop ? 'iron' : 'timber',
          );
        }
      }
    }
  }

  // 2. Central octagonal heavy oak load-bearing pillar with forged-iron & brass collar hoops
  for (let gy = 8; gy <= 84; gy += 1) {
    const isPlinthCollar = gy >= 8 && gy <= 11;
    const isCapital = gy >= 80 && gy <= 84;
    const isIronBand = (gy >= 20 && gy <= 22) || (gy >= 44 && gy <= 46) || (gy >= 68 && gy <= 70);
    const r = isPlinthCollar || isCapital ? 10 : (isIronBand ? 9 : 8);

    for (let gx = CX - r; gx <= CX + r; gx += 1) {
      for (let gz = CZ - r; gz <= CZ + r; gz += 1) {
        const dx = gx - CX;
        const dz = gz - CZ;
        if (!inOctagon(dx, dz, r)) continue;

        if (isIronBand && !inOctagon(dx, dz, r - 2)) {
          const isBrassStud = gy === 21 || gy === 45 || gy === 69
            ? (Math.abs(dx) <= 1 || Math.abs(dz) <= 1)
            : false;
          g.set(gx, gy, gz, isBrassStud ? pal.brassGold : pal.ironDark, isBrassStud ? 'brass' : 'iron');
        } else if (isCapital || isPlinthCollar) {
          g.set(gx, gy, gz, gy === 84 || gy === 8 ? pal.oakDark : pal.oakMain, 'timber');
        } else {
          const isFlute = (Math.abs(dx) === 3 || Math.abs(dz) === 3) && !inOctagon(dx, dz, r - 1);
          g.set(gx, gy, gz, isFlute ? pal.oakDark : (((dx + dz) & 1) === 0 ? pal.oakMain : pal.oakLight), 'timber');
        }
      }
    }
  }

  // 3. Lower & upper tiers of concave empty horizontal cask cradle saddles
  buildCradleTier(g, 20, 29, pal);
  buildCradleTier(g, 58, 26, pal);

  // 4. Mid-tier octagonal dry cup drip-catch & staging ledge (`SURFACE_TOP_Y = 0.704m`, gy = 41..44)
  for (let gy = 40; gy <= 44; gy += 1) {
    const outerR = gy === 40 ? 22 : 25;
    const innerR = 8;
    for (let gx = CX - outerR; gx <= CX + outerR; gx += 1) {
      for (let gz = CZ - outerR; gz <= CZ + outerR; gz += 1) {
        const dx = gx - CX;
        const dz = gz - CZ;
        if (!inOctagon(dx, dz, outerR) || inOctagon(dx, dz, innerR)) continue;

        const isOuterEdge = !inOctagon(dx, dz, outerR - 1);
        if (gy === 44) {
          // Low raised brass-trimmed outer drip curb only along perimeter
          if (isOuterEdge) {
            const isStud = (dx + dz) % 4 === 0;
            g.set(gx, gy, gz, isStud ? pal.brassGold : pal.oakDark, isStud ? 'brass' : 'timber');
          }
        } else if (gy === 43) {
          const isDrainGroove = !isOuterEdge && (Math.abs(dx) === 15 || Math.abs(dz) === 15);
          g.set(gx, gy, gz, isOuterEdge ? pal.oakDark : (isDrainGroove ? pal.oakDark : pal.oakLight), 'timber');
        } else {
          g.set(gx, gy, gz, gy === 40 ? pal.ironDark : pal.oakMain, gy === 40 ? 'iron' : 'timber');
        }
      }
    }
  }

  // 5. Top brewery brass crest plaque & turned brass finial (`text` port target, gy = 84..94)
  // Forged-iron scrolled plaque frame atop octagonal capital
  g.box(27, 84, 36, 49, 92, 40, pal.ironDark, 'iron');
  g.box(28, 85, 36, 48, 91, 40, pal.brassDeep, 'brass');
  // Front & rear burnished brass emblem faces
  g.box(29, 86, 36, 47, 90, 41, pal.brassGold, 'brass');
  g.box(30, 86, 35, 46, 90, 36, pal.brassGold, 'brass');
  // Corner bright rivets & embossed central brewery cask-and-barley crest
  for (const rx of [29, 46]) {
    for (const ry of [86, 89]) {
      g.set(rx, ry, 40, pal.brassBright, 'brass');
    }
  }
  g.box(35, 87, 40, 41, 89, 41, pal.oakDark, 'timber');
  g.box(36, 87, 40, 40, 89, 41, pal.brassBright, 'brass');
  // Turned brass crown finial knob
  g.box(36, 92, 37, 40, 94, 39, pal.brassDeep, 'brass');
  g.box(37, 93, 37, 39, 95, 39, pal.brassBright, 'brass');

  ctx.inspectGrid?.(g, 'root');
  const effectiveCtx = { ...ctx, lodLevel: ctx.lodLevel ?? ctx.lod ?? 0 };
  const handle = finish(id, g, effectiveCtx, {
    roughness: 0.74,
    metalness: 0.22,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  return handle;
}

export const fluidContainers = Object.freeze([
  Object.freeze({
    "id": "c1_furn_octagonal_oak_ale_cask_rack_vessel",
    "kind": "ale_vessel",
    "closedShell": true,
    "initialMass": 0,
    "capacityLiters": 240,
    "floorY": 0.276,
    "rimY": 1.306,
    "innerBoundsM": {
      "min": [
        -0.386,
        0.276,
        -0.386
      ],
      "max": [
        0.386,
        1.306,
        0.386
      ]
    },
    "fillPort": {
      "localPos": [
        0,
        1.306,
        0
      ],
      "normal": [
        0,
        1,
        0
      ],
      "radiusM": 0.328
    },
    "pourPort": {
      "localPos": [
        0.347,
        1.306,
        0
      ],
      "normal": [
        0.707,
        0.707,
        0
      ],
      "radiusM": 0.135
    }
  }),
]);
