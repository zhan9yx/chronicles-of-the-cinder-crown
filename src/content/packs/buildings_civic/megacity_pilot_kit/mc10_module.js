/**
 * @file src/content/packs/buildings_civic/megacity_pilot_kit/mc10_module.js
 * MC-10: Ceremonial Switchback Overlook Platform and Vaulted Underpass (Tier 1-3, Zone D/E).
 *
 * Nominal envelope: 16m (W) x 16m (D) x 8m (H) -> exact 256 x 128 x 256 voxels at 0.0625m.
 * Bottom-center origin: x in [-8, +8], y in [0, 8], z in [-8, +8].
 * Strictly dry hydraulic shell: empty carved stone overlook drinking basin and perimeter
 * rainwater gutter channels with zero static water voxels.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, archRing, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'mc10_switchback_overlook_platform';
export const kitId = 'MC-10';

const VS = 0.0625;
const DIM_X = 256; // 16.0m
const DIM_Y = 128; // 8.0m
const DIM_Z = 256; // 16.0m

const NAME_ZH = '仪仗折返观景平台与拱底通道';
const NAME_EN = 'Ceremonial Switchback Overlook Platform and Vaulted Underpass';

const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'stone',
  'timber',
  'iron',
  'brass',
  'emissive_rune',
]);

export const hydraulicSlots = Object.freeze({
  fluidContainers: Object.freeze([
    Object.freeze({
      id: 'fc_overlook_drinking_basin',
      closedShell: true,
      initialMass: 0,
      capacityL: 1600,
      spillRimY: 7.1,
      allowedKinds: Object.freeze(['water']),
      ports: Object.freeze(['rim', 'spout_in', 'overflow_out']),
    }),
    Object.freeze({
      id: 'fc_overlook_perimeter_gutter',
      closedShell: true,
      initialMass: 0,
      capacityL: 2400,
      spillRimY: 6.4,
      allowedKinds: Object.freeze(['water']),
      ports: Object.freeze(['terrace_runoff_in', 'downspout_out']),
    }),
  ]),
  fluidSources: Object.freeze([]),
  hydroRotors: Object.freeze([]),
});

export const kineticParts = Object.freeze([]);

export const megacitySpec = Object.freeze({
  moduleId: entryId,
  kitId,
  entryId,
  tierRange: Object.freeze(['Tier 1', 'Tier 2', 'Tier 3']),
  structuralBayM: 4.0,
  nominalFootprintM: Object.freeze({ width: 16, depth: 16, height: 8 }),
  origin: 'bottom_center',
  dryHydraulic: true,
  hasKineticParts: false,
  hasStaticWaterVoxels: false,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_overlook_drinking_basin',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 6.25, z: 2.75 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 6.25, z: 3.5 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 6.25, z: 2.5 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_perimeter_gutter_drain',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 6.25, z: -5.5 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 6.25, z: -6.25 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 6.25, z: -5.25 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_corner_lantern_nw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -6.0, y: 6.25, z: -6.0 }), yaw: -Math.PI * 0.75 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -6.625, y: 6.25, z: -6.625 }), yaw: -Math.PI * 0.75 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -5.75, y: 6.25, z: -5.75 }), yaw: Math.PI * 0.25 }),
  }),
  Object.freeze({
    id: 'sock_corner_lantern_ne',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 6.0, y: 6.25, z: -6.0 }), yaw: Math.PI * 0.75 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 6.625, y: 6.25, z: -6.625 }), yaw: Math.PI * 0.75 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 5.75, y: 6.25, z: -5.75 }), yaw: -Math.PI * 0.25 }),
  }),
  Object.freeze({
    id: 'sock_corner_lantern_sw',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -6.0, y: 6.25, z: 6.0 }), yaw: -Math.PI * 0.25 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -6.625, y: 6.25, z: 6.625 }), yaw: -Math.PI * 0.25 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -5.75, y: 6.25, z: 5.75 }), yaw: Math.PI * 0.75 }),
  }),
  Object.freeze({
    id: 'sock_corner_lantern_se',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 6.0, y: 6.25, z: 6.0 }), yaw: Math.PI * 0.25 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 6.625, y: 6.25, z: 6.625 }), yaw: Math.PI * 0.25 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 5.75, y: 6.25, z: 5.75 }), yaw: -Math.PI * 0.75 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'mc10_overlook_drinking_basin',
      kind: 'water',
      socket: 'sock_overlook_drinking_basin',
      at: Object.freeze([0.0, 7.1, 4.75]),
    }),
    Object.freeze({
      id: 'mc10_perimeter_gutter_drain',
      kind: 'water',
      socket: 'sock_perimeter_gutter_drain',
      at: Object.freeze([0.0, 6.25, -6.875]),
    }),
    Object.freeze({
      id: 'mc10_corner_lantern_nw',
      kind: 'light',
      socket: 'sock_corner_lantern_nw',
      at: Object.freeze([-7.375, 7.75, -7.375]),
    }),
    Object.freeze({
      id: 'mc10_corner_lantern_ne',
      kind: 'light',
      socket: 'sock_corner_lantern_ne',
      at: Object.freeze([7.375, 7.75, -7.375]),
    }),
    Object.freeze({
      id: 'mc10_corner_lantern_sw',
      kind: 'light',
      socket: 'sock_corner_lantern_sw',
      at: Object.freeze([-7.375, 7.75, 7.375]),
    }),
    Object.freeze({
      id: 'mc10_corner_lantern_se',
      kind: 'light',
      socket: 'sock_corner_lantern_se',
      at: Object.freeze([7.375, 7.75, 7.375]),
    }),
  ]),
});

export const moduleMeta = Object.freeze({
  kitId,
  entryId,
  nameZh: NAME_ZH,
  nameEn: NAME_EN,
  tierRange: Object.freeze(['Tier 1', 'Tier 2', 'Tier 3']),
  nominalSizeM: Object.freeze([16, 16, 8]),
  voxelSizeMeters: VS,
  structuralBayM: 4.0,
  dryHydraulic: true,
  hasKineticParts: false,
  semanticMaterials: Object.freeze({
    ashlar: Object.freeze({
      key: 'ashlar',
      role: 'warm_sandstone_terrace_vaults_balustrades_and_mosaic',
      paletteHex: Object.freeze([0x9c8e78, 0xa89a83, 0xb5a68e, 0xc7baa4]),
    }),
    stone: Object.freeze({
      key: 'stone',
      role: 'weathered_plinth_carriageway_and_gutter_liner',
      paletteHex: Object.freeze([0x6a645a, 0x7a7368]),
    }),
    timber: Object.freeze({
      key: 'timber',
      role: 'oak_terrace_viewing_benches',
      paletteHex: Object.freeze([0x594230]),
    }),
    iron: Object.freeze({
      key: 'iron',
      role: 'wrought_iron_lantern_cages_and_gutter_grates',
      paletteHex: Object.freeze([0x2f343a]),
    }),
    brass: Object.freeze({
      key: 'brass',
      role: 'obelisk_finials_fountain_spouts_and_compass_medallion',
      paletteHex: Object.freeze([0xb58d46]),
    }),
    emissive_rune: Object.freeze({
      key: 'emissive_rune',
      role: 'corner_obelisk_lantern_cores',
      paletteHex: Object.freeze([0xffa83c, 0xffcf6e]),
    }),
  }),
  mateSockets: Object.freeze([
    Object.freeze({
      id: 'mate_underpass_west',
      axis: '-x',
      at: Object.freeze([-8.0, 0.0, 0.0]),
      normal: Object.freeze([-1, 0, 0]),
      clearWidthM: 4.5,
      clearHeightM: 4.3125,
    }),
    Object.freeze({
      id: 'mate_underpass_east',
      axis: '+x',
      at: Object.freeze([8.0, 0.0, 0.0]),
      normal: Object.freeze([1, 0, 0]),
      clearWidthM: 4.5,
      clearHeightM: 4.3125,
    }),
    Object.freeze({
      id: 'mate_underpass_north',
      axis: '-z',
      at: Object.freeze([0.0, 0.0, -8.0]),
      normal: Object.freeze([0, 0, -1]),
      clearWidthM: 4.5,
      clearHeightM: 4.3125,
    }),
    Object.freeze({
      id: 'mate_underpass_south',
      axis: '+z',
      at: Object.freeze([0.0, 0.0, 8.0]),
      normal: Object.freeze([0, 0, 1]),
      clearWidthM: 4.5,
      clearHeightM: 4.3125,
    }),
    Object.freeze({
      id: 'mate_terrace_north_entry',
      axis: '-z',
      at: Object.freeze([0.0, 6.25, -8.0]),
      normal: Object.freeze([0, 0, -1]),
      widthM: 5.0,
    }),
    Object.freeze({
      id: 'mate_terrace_west_entry',
      axis: '-x',
      at: Object.freeze([-8.0, 6.25, 0.0]),
      normal: Object.freeze([-1, 0, 0]),
      widthM: 4.0,
    }),
    Object.freeze({
      id: 'mate_terrace_east_entry',
      axis: '+x',
      at: Object.freeze([8.0, 6.25, 0.0]),
      normal: Object.freeze([1, 0, 0]),
      widthM: 4.0,
    }),
  ]),
  hydraulicSlots,
  kineticParts,
  interactionSockets,
  megacitySpec,
  atomicSpec,
});

export const spec = moduleMeta;

function bindFrameMaterial(frameStamp, defaultMatKey) {
  return (u0, v0, d0, u1, v1, d1, color, key = defaultMatKey) => {
    frameStamp(u0, v0, d0, u1, v1, d1, color, key);
  };
}

function makePainters() {
  const plinthStone = paint('ashlar', 0x6a645a);
  const darkSlate = paint('ashlar', 0x5c574f);
  const sandstoneBase = paint('ashlar', 0x9c8e78);
  const sandstoneMid = paint('ashlar', 0xa89a83);
  const sandstoneLight = paint('ashlar', 0xb5a68e);
  const sandstoneCream = paint('ashlar', 0xc7baa4);
  const mortarJoint = paint('ashlar', 0x635b50);
  const oakTimber = paint('timber', 0x594230);
  const wroughtIron = paint('metal', 0x2f343a);
  const castBrass = paint('metal', 0xb58d46);

  const wallAshlar = (x, y, z) => {
    if (y < 16) {
      const t = y / 16;
      return lerpColorHex(plinthStone(x, y, z), sandstoneBase(x, y, z), t * 0.5);
    }
    const t = Math.max(0, Math.min(1, (y - 16) / 84));
    return lerpColorHex(sandstoneBase(x, y, z), sandstoneMid(x, y, z), t);
  };

  const pavingAshlar = (x, y, z) => {
    const seam = x % 12 === 0 || z % 12 === 0;
    const base = sandstoneLight(x, y, z);
    return seam ? shadeColorHex(base, 0.82) : base;
  };

  return {
    plinthStone,
    darkSlate,
    sandstoneBase,
    sandstoneMid,
    sandstoneLight,
    sandstoneCream,
    mortarJoint,
    wallAshlar,
    pavingAshlar,
    oakTimber,
    wroughtIron,
    castBrass,
  };
}

function stampCompassRoseMosaic(g, cx, cz, deckY, P) {
  const outerR = 66;
  for (let z = cz - outerR; z <= cz + outerR; z += 1) {
    const dz = z - cz;
    for (let x = cx - outerR; x <= cx + outerR; x += 1) {
      const dx = x - cx;
      const r = Math.hypot(dx, dz);
      if (r > outerR) continue;

      let col = null;
      let mat = 'ashlar';

      if (r <= 6.2) {
        // Central cast-brass compass medallion
        col = P.castBrass;
        mat = 'brass';
      } else if (r <= 9.0) {
        col = P.darkSlate;
        mat = 'stone';
      } else if (r >= outerR - 3.5) {
        col = P.darkSlate;
        mat = 'stone';
      } else if (r >= outerR - 8.0 && r <= outerR - 5.5) {
        col = P.sandstoneCream;
      } else if (r >= 36.5 && r <= 39.5) {
        col = P.darkSlate;
        mat = 'stone';
      } else {
        // 8-pointed compass rose star rays (4 cardinal + 4 intercardinal)
        const ang = Math.atan2(dz, dx);
        const cardinalDist = Math.abs(Math.sin(2 * ang));
        const interDist = Math.abs(Math.cos(2 * ang));
        const cardinalWidth = Math.max(0.03, (1 - r / 60) * 0.28);
        const interWidth = Math.max(0.02, (1 - r / 46) * 0.22);

        if (r <= 59 && cardinalDist < cardinalWidth) {
          // Alternating light/dark half-rays for classic beveled compass star
          const halfSide = Math.sin(4 * ang) >= 0;
          col = halfSide ? P.sandstoneCream : P.sandstoneBase;
        } else if (r <= 45 && interDist < interWidth) {
          const halfSide = Math.sin(4 * ang + Math.PI * 0.5) >= 0;
          col = halfSide ? P.sandstoneCream : P.darkSlate;
          if (!halfSide) mat = 'stone';
        } else if (r <= 36) {
          col = P.sandstoneLight;
        }
      }

      if (col) {
        g.set(x, deckY, z, col, mat);
      }
    }
  }
}

function stampBalustradeRun(g, x0, z0, x1, z1, baseY, P) {
  const horizontalX = Math.abs(x1 - x0) >= Math.abs(z1 - z0);
  // Lower plinth curb (baseY+1..baseY+3)
  g.box(x0, baseY + 1, z0, x1, baseY + 3, z1, P.sandstoneMid, 'ashlar');
  // Upper handrail coping (baseY+14..baseY+16)
  g.box(
    horizontalX ? x0 : x0 - 1,
    baseY + 14,
    horizontalX ? z0 - 1 : z0,
    horizontalX ? x1 : x1 + 1,
    baseY + 16,
    horizontalX ? z1 + 1 : z1,
    P.sandstoneLight,
    'ashlar'
  );

  // Turned stone balusters spaced every 8 voxels (0.5m)
  if (horizontalX) {
    const midZ = Math.floor((z0 + z1) * 0.5);
    for (let x = x0 + 4; x <= x1 - 4; x += 8) {
      g.box(x - 1, baseY + 4, midZ - 1, x + 1, baseY + 13, midZ + 1, P.sandstoneLight, 'ashlar');
      g.box(x - 2, baseY + 7, midZ - 2, x + 2, baseY + 10, midZ + 2, P.sandstoneCream, 'ashlar');
    }
  } else {
    const midX = Math.floor((x0 + x1) * 0.5);
    for (let z = z0 + 4; z <= z1 - 4; z += 8) {
      g.box(midX - 1, baseY + 4, z - 1, midX + 1, baseY + 13, z + 1, P.sandstoneLight, 'ashlar');
      g.box(midX - 2, baseY + 7, z - 2, midX + 2, baseY + 10, z + 2, P.sandstoneCream, 'ashlar');
    }
  }
}

function stampCornerObeliskLantern(g, cx, cz, deckY, P) {
  // Heavy ashlar corner pedestal (y = 101..116)
  g.box(cx - 6, deckY + 1, cz - 6, cx + 6, deckY + 14, cz + 6, P.sandstoneMid, 'ashlar');
  g.box(cx - 7, deckY + 15, cz - 7, cx + 7, deckY + 16, cz + 7, P.sandstoneLight, 'ashlar');

  // Tapered obelisk collar (y = 117..119)
  g.box(cx - 5, deckY + 17, cz - 5, cx + 5, deckY + 19, cz + 5, P.sandstoneCream, 'ashlar');

  // Wrought-iron lantern cage corners & frame (y = 120..124)
  g.box(cx - 4, deckY + 20, cz - 4, cx + 4, deckY + 20, cz + 4, P.wroughtIron, 'iron');
  g.box(cx - 4, deckY + 24, cz - 4, cx + 4, deckY + 24, cz + 4, P.wroughtIron, 'iron');
  for (const sx of [-4, 4]) {
    for (const sz of [-4, 4]) {
      g.box(cx + sx, deckY + 20, cz + sz, cx + sx, deckY + 24, cz + sz, P.wroughtIron, 'iron');
    }
  }

  // Warm beacon glow core inside lantern (emissive_rune, y = 121..123)
  g.box(cx - 2, deckY + 21, cz - 2, cx + 2, deckY + 23, cz + 2, 0xffa83c, 'emissive_rune');
  g.box(cx - 1, deckY + 21, cz - 1, cx + 1, deckY + 23, cz + 1, 0xffcf6e, 'emissive_rune');

  // Cast-brass pyramidal obelisk cap peaking at exact y = 127 (8.0m)
  g.box(cx - 3, deckY + 25, cz - 3, cx + 3, deckY + 25, cz + 3, P.castBrass, 'brass');
  g.box(cx - 2, deckY + 26, cz - 2, cx + 2, deckY + 26, cz + 2, P.castBrass, 'brass');
  g.box(cx - 1, deckY + 27, cz - 1, cx + 1, deckY + 27, cz + 1, P.castBrass, 'brass');
}

function stampDryDrinkingBasin(g, cx, cz, deckY, P) {
  // Stepped circular ashlar dais (y = 101..103)
  const daisR = 20;
  const outerR = 16;
  const innerR = 12;

  for (let z = cz - daisR; z <= cz + daisR; z += 1) {
    const dz = z - cz;
    for (let x = cx - daisR; x <= cx + daisR; x += 1) {
      const dx = x - cx;
      const r = Math.hypot(dx, dz);
      if (r <= daisR) {
        g.box(x, deckY + 1, z, x, deckY + 2, z, P.sandstoneMid, 'ashlar');
      }
      if (r <= outerR + 1.5) {
        g.set(x, deckY + 3, z, P.sandstoneLight, 'ashlar');
      }
      // Thick closed-shell stone basin walls (y = 104..114 -> spillRimY = 7.125m ~ 7.1m)
      if (r <= outerR) {
        // Waterproof basin bottom floor (y = 104..106)
        g.box(x, deckY + 4, z, x, deckY + 6, z, P.plinthStone, 'stone');
        // Outer basin wall ring (r > innerR) rising to y = 113
        if (r > innerR) {
          g.box(x, deckY + 7, z, x, deckY + 12, z, P.sandstoneLight, 'ashlar');
        }
      }
      // Molded overhanging basin rim at y = 113..114 (outerR + 1.2)
      if (r <= outerR + 1.2 && r >= innerR - 0.5) {
        g.box(x, deckY + 13, z, x, deckY + 14, z, P.sandstoneCream, 'ashlar');
      }
    }
  }

  // Strictly guarantee interior basin cavity (y = 107..114, r <= innerR - 0.6) is 100% empty dry air
  for (let z = cz - innerR; z <= cz + innerR; z += 1) {
    const dz = z - cz;
    for (let x = cx - innerR; x <= cx + innerR; x += 1) {
      const dx = x - cx;
      if (Math.hypot(dx, dz) < innerR - 0.5) {
        g.clearBox(x, deckY + 7, z, x, deckY + 16, z);
      }
    }
  }

  // Central carved stone drinking-spout column & 4 cast-brass spouts
  g.box(cx - 3, deckY + 7, cz - 3, cx + 3, deckY + 18, cz + 3, P.sandstoneLight, 'ashlar');
  g.box(cx - 4, deckY + 15, cz - 4, cx + 4, deckY + 17, cz + 4, P.sandstoneCream, 'ashlar');
  // Brass cap finial on fountain column
  g.box(cx - 2, deckY + 19, cz - 2, cx + 2, deckY + 20, cz + 2, P.castBrass, 'brass');
  g.box(cx - 1, deckY + 21, cz - 1, cx + 1, deckY + 22, cz + 1, P.castBrass, 'brass');
  // Four projecting brass water spouts pointing into the dry basin
  g.box(cx - 6, deckY + 15, cz - 1, cx - 4, deckY + 16, cz + 1, P.castBrass, 'brass');
  g.box(cx + 4, deckY + 15, cz - 1, cx + 6, deckY + 16, cz + 1, P.castBrass, 'brass');
  g.box(cx - 1, deckY + 15, cz - 6, cx + 1, deckY + 16, cz - 4, P.castBrass, 'brass');
  g.box(cx - 1, deckY + 15, cz + 4, cx + 1, deckY + 16, cz + 6, P.castBrass, 'brass');
}

function stampTerraceBench(g, x0, z0, x1, z1, deckY, P) {
  // Stone bench legs
  g.box(x0 + 1, deckY + 1, z0 + 1, x0 + 4, deckY + 6, z1 - 1, P.sandstoneMid, 'ashlar');
  g.box(x1 - 4, deckY + 1, z0 + 1, x1 - 1, deckY + 6, z1 - 1, P.sandstoneMid, 'ashlar');
  // Oak seat planks
  g.box(x0, deckY + 7, z0, x1, deckY + 8, z1, P.oakTimber, 'timber');
}

function buildPlatformGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });

  const P = makePainters();
  const DECK_Y = 100; // 6.25m

  // -------------------------------------------------------------------------
  // 1. MONUMENTAL PLATFORM BASE & STEPPED PLINTH (y = 0..100, 16m x 16m)
  // -------------------------------------------------------------------------
  // Full 256 x 256 weathered stone plinth base at y = 0..11
  g.box(0, 0, 0, 255, 11, 255, P.plinthStone, 'stone');
  g.box(3, 12, 3, 252, 15, 252, P.sandstoneLight, 'ashlar');

  // Main dressed sandstone terrace core (y = 16..95, x = 6..249, z = 6..249)
  g.box(6, 16, 6, 249, 95, 249, P.wallAshlar, 'ashlar');

  // -------------------------------------------------------------------------
  // 2. LOWER VAULTED CROSS-STREET UNDERPASS (y = 0..72, 4.5m wide x 4.3m clear)
  // Intersecting East-West and North-South barrel vaults forming a groin vault.
  // -------------------------------------------------------------------------
  const ARCH_C = 128;
  const ARCH_R = 36;     // 4.5m clear width (>= 4.0m)
  const SPRING_Y = 36;   // 2.25m springline -> crown at y=72 (4.5m)
  const ROAD_Y = 2;      // Carriageway floor at y=0..2 (clear height 4.3125m >= 3.75m)

  // Carve North-South vaulted passage (along Z, centered on x = 128)
  g.clearBox(ARCH_C - ARCH_R, ROAD_Y + 1, 0, ARCH_C + ARCH_R, SPRING_Y, 255);
  for (let dx = -ARCH_R; dx <= ARCH_R; dx += 1) {
    const h = Math.floor(Math.sqrt(Math.max(0, ARCH_R * ARCH_R - dx * dx)));
    g.clearBox(ARCH_C + dx, SPRING_Y, 0, ARCH_C + dx, SPRING_Y + h, 255);
  }

  // Carve East-West vaulted passage (along X, centered on z = 128)
  g.clearBox(0, ROAD_Y + 1, ARCH_C - ARCH_R, 255, SPRING_Y, ARCH_C + ARCH_R);
  for (let dz = -ARCH_R; dz <= ARCH_R; dz += 1) {
    const h = Math.floor(Math.sqrt(Math.max(0, ARCH_R * ARCH_R - dz * dz)));
    g.clearBox(0, SPRING_Y, ARCH_C + dz, 255, SPRING_Y + h, ARCH_C + dz);
  }

  // Carriageway cobblestone/flagstone paving across both underpass floors
  g.box(ARCH_C - ARCH_R, 0, 0, ARCH_C + ARCH_R, ROAD_Y, 255, P.darkSlate, 'stone');
  g.box(0, 0, ARCH_C - ARCH_R, 255, ROAD_Y, ARCH_C + ARCH_R, P.darkSlate, 'stone');

  // Raised stone pedestrian curbs along underpass pier flanks
  for (const s of [-1, 1]) {
    const edge = ARCH_C + s * (ARCH_R - 4);
    const e0 = Math.min(edge, ARCH_C + s * ARCH_R);
    const e1 = Math.max(edge, ARCH_C + s * ARCH_R);
    g.box(e0, ROAD_Y + 1, 0, e1, ROAD_Y + 3, ARCH_C - ARCH_R, P.sandstoneLight, 'ashlar');
    g.box(e0, ROAD_Y + 1, ARCH_C + ARCH_R, e1, ROAD_Y + 3, 255, P.sandstoneLight, 'ashlar');
    g.box(0, ROAD_Y + 1, e0, ARCH_C - ARCH_R, ROAD_Y + 3, e1, P.sandstoneLight, 'ashlar');
    g.box(ARCH_C + ARCH_R, ROAD_Y + 1, e0, 255, ROAD_Y + 3, e1, P.sandstoneLight, 'ashlar');
  }

  // -------------------------------------------------------------------------
  // 3. FOUR-FACE ARCHITECTURAL RELIEF: archRing + steppedPier (wallFrame)
  // -------------------------------------------------------------------------
  const faces = [
    ['front', 249],
    ['rear', 6],
    ['right', 249],
    ['left', 6],
  ];

  for (const [faceName, plane] of faces) {
    const ashlarFrame = bindFrameMaterial(wallFrame(g, faceName, plane), 'ashlar');

    // Deep moulded semicircular arch ring framing the vaulted underpass opening
    archRing(ashlarFrame, {
      center: ARCH_C,
      spring: SPRING_Y,
      radius: ARCH_R,
      thickness: 6,
      depth: 8,
      stone: P.sandstoneLight,
      joint: P.mortarJoint,
      key: P.sandstoneCream,
    });

    // Stepped buttress pilasters flanking the arch and at corners (4.0m rhythm)
    for (const pu of [16, 76, 180, 239]) {
      steppedPier(ashlarFrame, {
        center: pu,
        base: 14,
        spring: 90,
        half: 4,
        stone: P.sandstoneMid,
        trim: P.sandstoneLight,
      });
    }
  }

  // Horizontal springline impost bands on all four faces (y = 33..36)
  for (const [a, b] of [[6, 91], [165, 249]]) {
    g.box(a, 33, 3, b, 36, 7, P.sandstoneLight, 'ashlar');
    g.box(a, 33, 248, b, 36, 252, P.sandstoneLight, 'ashlar');
    g.box(3, 33, a, 7, 36, b, P.sandstoneLight, 'ashlar');
    g.box(248, 33, a, 252, 36, b, P.sandstoneLight, 'ashlar');
  }

  // -------------------------------------------------------------------------
  // 4. TERRACE CORNICE, DECK PAVING (y = 100 = 6.25m) & COMPASS ROSE MOSAIC
  // -------------------------------------------------------------------------
  // Projecting dentil corbels around all four sides (y = 90..95)
  for (let u = 8; u <= 248; u += 8) {
    g.box(u - 2, 90, 2, u + 2, 95, 6, P.sandstoneLight, 'ashlar');
    g.box(u - 2, 90, 249, u + 2, 95, 253, P.sandstoneLight, 'ashlar');
    g.box(2, 90, u - 2, 6, 95, u + 2, P.sandstoneLight, 'ashlar');
    g.box(249, 90, u - 2, 253, 95, u + 2, P.sandstoneLight, 'ashlar');
  }

  // Full 256 x 256 overhanging terrace cornice slab & flagstone paving at y = 96..100
  g.box(0, 96, 0, 255, 99, 255, P.sandstoneLight, 'ashlar');
  g.box(0, DECK_Y, 0, 255, DECK_Y, 255, P.pavingAshlar, 'ashlar');

  // Recessed mosaic compass rose centered on the overlook plaza
  stampCompassRoseMosaic(g, 128, 128, DECK_Y, P);

  // -------------------------------------------------------------------------
  // 5. PERIMETER DRY RAINWATER GUTTER CHANNEL (fc_overlook_perimeter_gutter)
  // Recessed closed-shell stone gutter inside balustrade (zero water voxels).
  // -------------------------------------------------------------------------
  // Carve perimeter gutter trough (width 4 vox, depth 3 vox: y = 98..100)
  g.clearBox(16, 98, 16, 239, DECK_Y, 19);
  g.clearBox(16, 98, 236, 239, DECK_Y, 239);
  g.clearBox(16, 98, 16, 19, DECK_Y, 239);
  g.clearBox(236, 98, 16, 239, DECK_Y, 239);

  // Waterproof stone liner bed under gutter trough (y = 97)
  g.box(16, 97, 16, 239, 97, 19, P.plinthStone, 'stone');
  g.box(16, 97, 236, 239, 97, 239, P.plinthStone, 'stone');
  g.box(16, 97, 16, 19, 97, 239, P.plinthStone, 'stone');
  g.box(236, 97, 16, 239, 97, 239, P.plinthStone, 'stone');

  // Raised stone gutter curb lip (y = 101..102 -> spillRimY = 6.375m ~ 6.4m) along balustrade side
  g.box(13, 101, 13, 242, 102, 15, P.sandstoneMid, 'ashlar');
  g.box(13, 101, 240, 242, 102, 242, P.sandstoneMid, 'ashlar');
  g.box(13, 101, 13, 15, 102, 242, P.sandstoneMid, 'ashlar');
  g.box(240, 101, 13, 242, 102, 242, P.sandstoneMid, 'ashlar');

  // Slotted wrought-iron drainage grates bridging the perimeter gutter at terrace entries
  for (let gx = 92; gx <= 164; gx += 4) {
    g.box(gx, DECK_Y, 16, gx + 1, DECK_Y, 19, P.wroughtIron, 'iron');
  }
  for (let gz = 100; gz <= 156; gz += 4) {
    g.box(16, DECK_Y, gz, 19, DECK_Y, gz + 1, P.wroughtIron, 'iron');
    g.box(236, DECK_Y, gz, 239, DECK_Y, gz + 1, P.wroughtIron, 'iron');
  }
  // Corner catch-basin iron grates on south overlook gutter
  for (const gx of [48, 128, 208]) {
    for (let dx = -4; dx <= 4; dx += 2) {
      g.box(gx + dx, DECK_Y, 236, gx + dx, DECK_Y, 239, P.wroughtIron, 'iron');
    }
  }

  // -------------------------------------------------------------------------
  // 6. STONE BALUSTRADES, CORNER OBELISK LANTERN PIERS (y = 127 = 8.0m) & BENCHES
  // -------------------------------------------------------------------------
  // South panoramic overlook balustrade (continuous from west to east corner piers)
  stampBalustradeRun(g, 18, 244, 237, 250, DECK_Y, P);
  // North balustrade flanking 5.0m ceremonial approach opening (x = 88..167 open)
  stampBalustradeRun(g, 18, 5, 87, 11, DECK_Y, P);
  stampBalustradeRun(g, 168, 5, 237, 11, DECK_Y, P);
  // West balustrade flanking 4.0m switchback stair opening (z = 96..159 open)
  stampBalustradeRun(g, 5, 18, 11, 95, DECK_Y, P);
  stampBalustradeRun(g, 5, 160, 11, 237, DECK_Y, P);
  // East balustrade flanking 4.0m switchback stair opening (z = 96..159 open)
  stampBalustradeRun(g, 244, 18, 250, 95, DECK_Y, P);
  stampBalustradeRun(g, 244, 160, 250, 237, DECK_Y, P);

  // Intermediate balustrade newel piers flanking entry openings
  for (const [nx, nz] of [
    [87, 8], [168, 8],
    [8, 95], [8, 160],
    [247, 95], [247, 160],
  ]) {
    g.box(nx - 4, DECK_Y + 1, nz - 4, nx + 4, DECK_Y + 16, nz + 4, P.sandstoneMid, 'ashlar');
    g.box(nx - 5, DECK_Y + 17, nz - 5, nx + 5, DECK_Y + 18, nz + 5, P.sandstoneCream, 'ashlar');
  }

  // Four corner obelisk lantern piers peaking at exact y = 127 (8.0m)
  stampCornerObeliskLantern(g, 10, 10, DECK_Y, P);
  stampCornerObeliskLantern(g, 245, 10, DECK_Y, P);
  stampCornerObeliskLantern(g, 10, 245, DECK_Y, P);
  stampCornerObeliskLantern(g, 245, 245, DECK_Y, P);

  // Oak-and-stone viewing benches flanking the overlook focal basin
  stampTerraceBench(g, 42, 224, 78, 233, DECK_Y, P);
  stampTerraceBench(g, 177, 224, 213, 233, DECK_Y, P);

  // -------------------------------------------------------------------------
  // 7. DRY CARVED STONE OVERLOOK DRINKING BASIN (fc_overlook_drinking_basin)
  // Focal overlook feature at (128, 204), spillRimY = 7.1m, zero water voxels.
  // -------------------------------------------------------------------------
  stampDryDrinkingBasin(g, 128, 204, DECK_Y, P);

  return g;
}

function _buildRoomKitBase(idOrCtx = {}, maybeCtx) {
  const options = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = buildPlatformGrid();
  const handle = finish(entryId, g, options, {
    kitId,
    voxelSizeMeters: VS,
    metadata: moduleMeta,
    hydraulicSlots,
    kineticParts,
    interactionSockets,
    megacitySpec,
    atomicSpec,
    glassPanes: [],
    clothParts: [],
  });

  const object3D = handle.object3D;
  const parts = Object.freeze([
    Object.freeze({
      name: 'switchback_overlook_main',
      localOffset: Object.freeze({ x: 0, y: 0, z: 0 }),
      bounds: handle.bounds,
      stats: handle.stats,
    }),
  ]);

  return {
    assetId: entryId,
    kitId,
    craftTier: handle.craftTier,
    voxelSizeMeters: VS,
    object3D,
    parts,
    bounds: handle.bounds,
    stats: handle.stats,
    metadata: moduleMeta,
    hydraulicSlots,
    kineticParts,
    interactionSockets,
    megacitySpec,
    atomicSpec,
    glassPanes: [],
    clothParts: [],
    get disposed() {
      return handle.disposed;
    },
    isDisposed() {
      return handle.isDisposed();
    },
    dispose() {
      handle.dispose();
    },
  };
}

export const buildVisual = build;
export default build;

// [roomKit] Measured pure-data architectural roomKit & deterministic ctx.layout consumer
const _ROOMKIT_FLOORS = Object.freeze([0]);
const _ROOMKIT_STATUS = "shell";
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[16,8,16],"options":["primary_plan"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"primary_plan","kind":"plan","use":"landmark","rooms":[{"roomId":"main_zone","floorId":0,"kind":"shell","x":0,"z":0,"hx":6.4,"hz":6.4,"floorY":0,"ceiling":6.8}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"main_zone"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
    if (altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          b.colors[0] = Math.max(0, b.colors[0] * 0.94);
          b.colors[1] = Math.max(0, b.colors[1] * 0.96);
          b.colors[2] = Math.min(1, b.colors[2] * 1.02);
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: _ROOMKIT_STATUS });
    if (!handle.roomKit) handle.roomKit = roomKit;
  }
  return handle;
}
