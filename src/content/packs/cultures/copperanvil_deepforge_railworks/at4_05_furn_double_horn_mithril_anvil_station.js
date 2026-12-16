/**
 * @file src/content/packs/cultures/copperanvil_deepforge_railworks/at4_05_furn_double_horn_mithril_anvil_station.js
 * Stage 2 Atomic Asset Session 4 AT4-05 #3: `c4_ca_furn_double_horn_mithril_anvil_station` (秘银嵌面双角重型铁砧锻台).
 * Master-grade Copperanvil Deepforge double-horned mithril-inlaid anvil station (`VS = 0.02`,
 * grounded cleanly at `minY = 0`) featuring an octagonal basalt and iron-hooped hardwood anvil
 * pedestal, a massive forged-steel double-horned anvil (left conical round horn, right square
 * pyramidal horn) topped with a gleaming silver-blue mithril inlaid face plate and square hardy
 * hole (`mithril_anvil_station`), a left forged-iron tool rack holding graduated smithing hammers
 * and tongs, a right-side iron-bound oak tool table (`anvil_tool_surface`), and spark-proof heavy
 * leather blacksmith aprons (`clothParts: 2`, `pin: 'top'`). Zero static water or baked fire/smoke.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c4_ca_furn_double_horn_mithril_anvil_station';

const VS = 0.02; // 0.02 m/voxel (50 voxels = 1.0m)
const W = 86;
const H = 56;
const D = 44;

export const spec = Object.freeze({
  id: entryId,
  name: '秘银嵌面双角重型铁砧锻台',
  category: 'furnishing',
  voxelSizeMeters: VS,
  signals: Object.freeze(['station']),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_c4_ca_furn_double_horn_mithril_anvil_station_front',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.94 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.86, z: 0.34 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.02 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  {
    id: 'mithril_anvil_station',
    kind: 'station',
    domain: 'master_smithing',
    socket: 'sock_c4_ca_furn_double_horn_mithril_anvil_station_front',
    at: [0, 0.86, 0],
  },
  {
    id: 'anvil_tool_surface',
    kind: 'surface',
    socket: 'sock_c4_ca_furn_double_horn_mithril_anvil_station_front',
    at: [0.46, 0.78, 0],
    clearanceM: [0.42, 0.28, 0.38],
    accepts: ['smith_hammer', 'mithril_ingot', 'forged_blade', 'tongs'],
  },
);

function basaltBlockShader(baseHex, darkHex) {
  const hi = shadeColorHex(baseHex, 1.08);
  return (x, y, z) => {
    const block = ((x >> 2) + (y >> 2) + (z >> 2)) & 1;
    if ((y & 3) === 0 && ((x + z) & 3) === 0) return darkHex;
    return block ? baseHex : hi;
  };
}

function measureOccupied(g) {
  const { cells, dimX, dimY, dimZ } = g;
  const strideY = dimX * dimZ;
  let minX = dimX;
  let maxX = -1;
  let minY = dimY;
  let maxY = -1;
  let minZ = dimZ;
  let maxZ = -1;
  for (let y = 0; y < dimY; y += 1) {
    const yOff = y * strideY;
    for (let z = 0; z < dimZ; z += 1) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x += 1) {
        if (cells[zOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { minX, maxX, minY, maxY, minZ, maxZ };
}

export function build(id = entryId, ctx = {}) {
  const detail = (ctx.lodLevel ?? 0) === 0;
  const g = grid(W, H, D, VS);

  // Master Mithril Anvil Palette (strictly 2 voxel materials: default basalt/hardwood + forged_metal steel/mithril/copper)
  const BASALT_MID = 0x3b4048;
  const BASALT_DARK = 0x262a30;
  const WOOD_DARK = 0x452d1a;
  const WOOD_MID = 0x694628;
  const WOOD_LIGHT = 0x875e38;
  const IRON_DARK = 0x22262d;
  const STEEL_BODY = 0x3e4652;
  const STEEL_TRIM = 0x555f6e;
  const MITHRIL_FACE = 0xb8d4e8;
  const MITHRIL_EDGE = 0x8bb2d1;
  const COPPER_MID = 0xb86d3b;
  const BRASS_BOLT = 0xc99c3e;

  const basalt = basaltBlockShader(BASALT_MID, BASALT_DARK);

  // Coordinate anchors: occupied X = 8..78 (cx = 43.5), Z = 11..33 (cz = 22.5), Y = 0..48
  const ANVIL_CX = 43;
  const ANVIL_CZ = 22;

  // =========================================================================
  // 1. OCTAGONAL BASALT PLINTH & IRON-HOOPED HARDWOOD ANVIL PEDESTAL (minY = 0)
  // =========================================================================
  // Stepped octagonal basalt foundation plinth (gy = 0..8, radius 11)
  for (let y = 0; y <= 8; y += 1) {
    const r = y <= 2 ? 11 : 10;
    const oct = y <= 2 ? 15 : 14;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > oct) continue;
        const isCap = y === 8 && (Math.abs(dx) === r || Math.abs(dz) === r || Math.abs(dx) + Math.abs(dz) === oct);
        g.set(ANVIL_CX + dx, y, ANVIL_CZ + dz, isCap ? COPPER_MID : basalt(ANVIL_CX + dx, y, ANVIL_CZ + dz), isCap ? 'forged_metal' : undefined);
      }
    }
  }
  // Heavy octagonal ironwood/oak anvil stump block bound with twin iron hoops (gy = 9..25, radius 9)
  for (let y = 9; y <= 25; y += 1) {
    const isHoop = y === 12 || y === 13 || y === 21 || y === 22;
    for (let dz = -9; dz <= 9; dz += 1) {
      for (let dx = -9; dx <= 9; dx += 1) {
        const manh = Math.abs(dx) + Math.abs(dz);
        if (manh > 12) continue;
        const onShell = Math.abs(dx) === 9 || Math.abs(dz) === 9 || manh === 12;
        if (isHoop && onShell) {
          const isRivet = detail && ((dx + dz) & 3) === 0;
          g.set(ANVIL_CX + dx, y, ANVIL_CZ + dz, isRivet ? BRASS_BOLT : IRON_DARK, 'forged_metal');
        } else {
          g.set(ANVIL_CX + dx, y, ANVIL_CZ + dz, onShell ? WOOD_DARK : WOOD_MID);
        }
      }
    }
  }
  // Front forged-iron tool loop bracket bolted to pedestal face (z = ANVIL_CZ+10, y = 17..19)
  for (let dx = -5; dx <= 5; dx += 1) {
    g.set(ANVIL_CX + dx, 18, ANVIL_CZ + 10, IRON_DARK, 'forged_metal');
  }
  g.set(ANVIL_CX - 5, 18, ANVIL_CZ + 9, COPPER_MID, 'forged_metal');
  g.set(ANVIL_CX + 5, 18, ANVIL_CZ + 9, COPPER_MID, 'forged_metal');

  // =========================================================================
  // 2. MASSIVE DOUBLE-HORNED FORGED-STEEL ANVIL WITH MITHRIL INLAID FACE
  // =========================================================================
  // Splayed forged-iron anvil feet & hold-down clamps (y = 26..29)
  for (let y = 26; y <= 29; y += 1) {
    const shrink = y - 26;
    for (let x = ANVIL_CX - 10 + shrink; x <= ANVIL_CX + 10 - shrink; x += 1) {
      for (let z = ANVIL_CZ - 6 + Math.floor(shrink * 0.5); z <= ANVIL_CZ + 6 - Math.floor(shrink * 0.5); z += 1) {
        const isClamp = y === 26 && (Math.abs(x - ANVIL_CX) === 10 || Math.abs(z - ANVIL_CZ) === 6);
        g.set(x, y, z, isClamp ? COPPER_MID : IRON_DARK, 'forged_metal');
      }
    }
  }
  // Sculpted hourglass waist with copper guild-band accent (y = 30..35)
  for (let y = 30; y <= 35; y += 1) {
    const narrow = y >= 32 && y <= 33 ? 1 : 0;
    for (let x = ANVIL_CX - 6 + narrow; x <= ANVIL_CX + 6 - narrow; x += 1) {
      for (let z = ANVIL_CZ - 4 + narrow; z <= ANVIL_CZ + 4 - narrow; z += 1) {
        const isBelt = y === 33 && (x === ANVIL_CX - 5 || x === ANVIL_CX + 5 || z === ANVIL_CZ - 3 || z === ANVIL_CZ + 3);
        g.set(x, y, z, isBelt ? COPPER_MID : STEEL_BODY, 'forged_metal');
      }
    }
  }
  // Broad heavy anvil working table (x = ANVIL_CX-8..ANVIL_CX+8, z = ANVIL_CZ-5..ANVIL_CZ+5, y = 36..42 -> 0.86m)
  for (let y = 36; y <= 42; y += 1) {
    for (let x = ANVIL_CX - 8; x <= ANVIL_CX + 8; x += 1) {
      for (let z = ANVIL_CZ - 5; z <= ANVIL_CZ + 5; z += 1) {
        // Square hardy hole (2x2) & round pritchel hole pierced cleanly into mithril face
        const inHardy = y >= 39 && x >= ANVIL_CX + 4 && x <= ANVIL_CX + 5 && z >= ANVIL_CZ - 1 && z <= ANVIL_CZ;
        const inPritchel = y >= 40 && x === ANVIL_CX + 2 && z === ANVIL_CZ + 2;
        if (inHardy || inPritchel) continue;
        let hex = STEEL_BODY;
        if (y === 42) {
          const isRim = x === ANVIL_CX - 8 || x === ANVIL_CX + 8 || z === ANVIL_CZ - 5 || z === ANVIL_CZ + 5;
          hex = isRim ? MITHRIL_EDGE : MITHRIL_FACE;
        } else if (y === 41) {
          hex = MITHRIL_EDGE;
        } else if (y === 40) {
          hex = STEEL_TRIM;
        }
        g.set(x, y, z, hex, 'forged_metal');
      }
    }
  }
  // Left conical round horn (x = ANVIL_CX-18..ANVIL_CX-9, y = 37..41)
  for (let i = 1; i <= 10; i += 1) {
    const r = Math.max(0.6, 4.2 - i * 0.36);
    const cyHorn = 38.5 + i * 0.22;
    for (let y = 36; y <= 41; y += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        const dy = y - cyHorn;
        if (dy * dy + dz * dz <= r * r) {
          const hex = y >= 40 ? MITHRIL_EDGE : STEEL_BODY;
          g.set(ANVIL_CX - 8 - i, y, ANVIL_CZ + dz, hex, 'forged_metal');
        }
      }
    }
  }
  // Right square pyramidal horn (x = ANVIL_CX+9..ANVIL_CX+15, y = 37..42)
  for (let i = 1; i <= 7; i += 1) {
    const halfZ = Math.max(1, Math.round(4 - i * 0.45));
    const yBot = 37 + Math.floor(i * 0.55);
    for (let y = yBot; y <= 42; y += 1) {
      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        const hex = y === 42 ? MITHRIL_FACE : y === 41 ? MITHRIL_EDGE : STEEL_TRIM;
        g.set(ANVIL_CX + 8 + i, y, ANVIL_CZ + dz, hex, 'forged_metal');
      }
    }
  }

  // =========================================================================
  // 3. LEFT FORGED-IRON HAMMER & TONGS RACK WITH GRADUATED SMITHING HAMMERS
  // =========================================================================
  // Grounded forged-iron A-frame tool rack (x = 8..22, z = 14..30, gy = 0..48)
  for (const rz of [15, 29]) {
    for (let y = 0; y <= 46; y += 1) {
      g.set(11, y, rz, IRON_DARK, 'forged_metal');
      g.set(12, y, rz, STEEL_BODY, 'forged_metal');
    }
    // Splayed base feet grounded at gy = 0..2
    for (let x = 8; x <= 16; x += 1) {
      g.set(x, 0, rz, IRON_DARK, 'forged_metal');
      g.set(x, 1, rz, STEEL_BODY, 'forged_metal');
    }
  }
  // Horizontal tool-hanger rails & arched iron top bar (z = 15..29)
  for (let z = 15; z <= 29; z += 1) {
    g.set(11, 14, z, IRON_DARK, 'forged_metal');
    g.set(11, 36, z, COPPER_MID, 'forged_metal');
    g.set(12, 36, z, IRON_DARK, 'forged_metal');
    g.set(11, 46, z, IRON_DARK, 'forged_metal');
    g.set(12, 46, z, COPPER_MID, 'forged_metal');
  }
  // Row of 3 graduated smithing hammers hung vertically along rack (z = 18, 22, 26)
  const hammers = [
    { hz: 18, yBot: 20, yHead: 38, headHalf: 2, headColor: STEEL_TRIM }, // Heavy sledge
    { hz: 22, yBot: 23, yHead: 38, headHalf: 2, headColor: MITHRIL_EDGE }, // Cross-peen mithril hammer
    { hz: 26, yBot: 26, yHead: 38, headHalf: 1, headColor: STEEL_BODY }, // Precision ball-peen
  ];
  for (const hm of hammers) {
    for (let y = hm.yBot; y <= hm.yHead; y += 1) {
      g.set(13, y, hm.hz, WOOD_LIGHT);
    }
    for (let dx = -hm.headHalf; dx <= hm.headHalf; dx += 1) {
      g.set(13 + dx, hm.yHead, hm.hz, hm.headColor, 'forged_metal');
      g.set(13 + dx, hm.yHead + 1, hm.hz, hm.headColor, 'forged_metal');
    }
  }
  // Forging tongs hanging at front rack side (z = 28, y = 21..39)
  if (detail) {
    for (let y = 21; y <= 37; y += 1) {
      g.set(14, y, 28, IRON_DARK, 'forged_metal');
      g.set(15, y, 28, IRON_DARK, 'forged_metal');
    }
    g.set(14, 34, 28, BRASS_BOLT, 'forged_metal');
  }

  // =========================================================================
  // 4. RIGHT-SIDE IRON-BOUND OAK TOOL TABLE (anvil_tool_surface, y = 0.78m)
  // =========================================================================
  // Four grounded iron-shod legs (x = 60..77, z = 12..32, gy = 0..37)
  for (const lx of [60, 76]) {
    for (const lz of [12, 31]) {
      for (let y = 0; y <= 37; y += 1) {
        for (let dx = 0; dx <= 1; dx += 1) {
          for (let dz = 0; dz <= 1; dz += 1) {
            const isMetal = y <= 2 || y >= 36;
            g.set(lx + dx, y, lz + dz, isMetal ? IRON_DARK : WOOD_DARK, isMetal ? 'forged_metal' : undefined);
          }
        }
      }
    }
  }
  // Lower ingot shelf (y = 12..13) & clean unobstructed tabletop (y = 37..38 -> 0.78m)
  for (let z = 11; z <= 33; z += 1) {
    for (let x = 59; x <= 78; x += 1) {
      if (x >= 60 && x <= 77 && z >= 13 && z <= 31) {
        g.set(x, 12, z, WOOD_DARK);
        g.set(x, 13, z, WOOD_MID);
      }
      const isEdge = x === 59 || x === 78 || z === 11 || z === 33;
      g.set(x, 37, z, IRON_DARK, 'forged_metal');
      g.set(x, 38, z, isEdge ? COPPER_MID : WOOD_LIGHT, isEdge ? 'forged_metal' : undefined);
    }
  }
  // Stacked mithril & steel bar blanks stored neatly on lower shelf (y = 14..16, x = 64..73, z = 18..26)
  for (const iz of [19, 23]) {
    for (let x = 64; x <= 73; x += 1) {
      g.set(x, 14, iz, STEEL_TRIM, 'forged_metal');
      g.set(x, 14, iz + 1, STEEL_TRIM, 'forged_metal');
      g.set(x, 15, iz, MITHRIL_FACE, 'forged_metal');
      g.set(x, 15, iz + 1, MITHRIL_EDGE, 'forged_metal');
    }
  }
  // Copper side peg for hanging spark-proof leather apron (x = 79, y = 35, z = 22)
  g.set(79, 35, 22, COPPER_MID, 'forged_metal');

  // =========================================================================
  // 5. SPARK-PROOF HEAVY LEATHER BLACKSMITH APRONS (2 CLOTH PARTS, PIN: 'top')
  // =========================================================================
  const occ = measureOccupied(g);
  const cx = (occ.minX + occ.maxX + 1) * 0.5;
  const cz = (occ.minZ + occ.maxZ + 1) * 0.5;
  const toX = (gx) => +((gx + 0.5 - cx) * VS).toFixed(4);
  const toY = (gy) => +((gy + 0.5) * VS).toFixed(4);
  const toZ = (gz) => +((gz + 0.5 - cz) * VS).toFixed(4);

  const clothParts = Object.freeze([
    // Heavy spark-proof oiled-leather blacksmith apron draped from right side table peg
    Object.freeze({
      position: Object.freeze([toX(79.4), toY(23.0), toZ(22.0)]),
      size: Object.freeze([+(14 * VS).toFixed(4), +(24 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x4f2e1d,
      pin: 'top',
      amplitude: 0.025,
      phase: 0.4,
    }),
    // Secondary leather tool-rack dust & spark guard hanging on left frame
    Object.freeze({
      position: Object.freeze([toX(10.2), toY(27.0), toZ(22.0)]),
      size: Object.freeze([+(12 * VS).toFixed(4), +(18 * VS).toFixed(4)]),
      rotation: Object.freeze([0, +(Math.PI * 0.5).toFixed(6), 0]),
      tint: 0x3d2417,
      pin: 'top',
      amplitude: 0.025,
      phase: 1.8,
    }),
  ]);

  const h = finish(id, g, ctx, {
    spec,
    furnishingMeta,
    atomicSpec,
    clothParts,
    kineticParts: Object.freeze([]),
  });
  h.groundOffsetY = 0;
  return h;
}
