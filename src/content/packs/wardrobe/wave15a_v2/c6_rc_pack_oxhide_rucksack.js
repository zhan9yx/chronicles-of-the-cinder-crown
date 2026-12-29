/**
 * @file src/content/packs/wardrobe/wave15a_v2/c6_rc_pack_oxhide_rucksack.js
 * Wave-27D Hero Wearable v3 Backpiece (G-OPT13, L4): Oxhide Expedition Rucksack.
 * Heavy oxhide expedition rucksack with olive rolled canvas bedroll, iron side hooks,
 * twin brass-buckled pouches, shoulder harness, and chevron oiled-canvas weather flap.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const RUCK_ID = 'c6_rc_pack_oxhide_rucksack';
const CELL_M = 0.01;
const OFFSET_M = 0.064;
const RUCK_MATS = Object.freeze(['timber', 'fabric', 'brass', 'iron']);
const PRESERVE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const RUCK_V7_META = Object.freeze({
  rigidBackpiece: true,
  bindBone: 'torso',
  trailingCloth: false,
  v7Tier3Polished: true,
});

const RUCK_CLOTH = Object.freeze([
  Object.freeze({
    id: 'oxhide_pack_trail_flap',
    socketId: 'back.low',
    anchorBones: Object.freeze(['spine', 'chest']),
    anchorOffset: Object.freeze([0, -0.06, -0.18]),
    widthM: 0.24,
    heightM: 0.28,
    pinnedEdge: 'top',
    gridSize: Object.freeze([6, 8]),
    thicknessM: 0.012,
    minClearanceM: 0.03,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['torso', 'pelvis']),
    stiffness: 0.72,
    damping: 0.28,
    windDrag: 0.32,
    materialId: 'fabric',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: RUCK_ID,
  entryId: RUCK_ID,
  label: 'Oxhide Expedition Rucksack',
  labelZh: '牛皮探险行囊',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  mountSlot: 'cape',
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: OFFSET_M,
  clearanceM: OFFSET_M,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: CELL_M,
  materialId: 'timber',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['back.low']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: PRESERVE,
  declaredOpenings: Object.freeze(['arm_loop.L', 'arm_loop.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: RUCK_CLOTH,
  v7Meta: RUCK_V7_META,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function mottleHex(base, x, y, z) {
  const b = (Math.floor(x / 3) * 19 + Math.floor(y / 2) * 23 + Math.floor(z / 2) * 29) & 3;
  return scaleLinearHex(base, 0.92 + b * 0.05);
}

function constructRucksack(cfg) {
  const p = cfg?.dyePalette && typeof cfg.dyePalette === 'object' ? cfg.dyePalette : {};
  const oxhide = normalizeHexNumber(p.primary, 0x6f4125);
  const oxShade = scaleLinearHex(oxhide, 0.70);
  const oliveRoll = normalizeHexNumber(p.secondary, 0x556c47);
  const oiledCanvas = normalizeHexNumber(p.accent, 0xcabca0);
  const brassTone = normalizeHexNumber(p.metal, 0xc89a3e);
  const ironTone = 0x5a6068;
  const strapDark = normalizeHexNumber(p.leather, 0x422616);

  const dyePalette = {
    primary: hexNumberToString(oxhide),
    secondary: hexNumberToString(oliveRoll),
    accent: hexNumberToString(oiledCanvas),
    metal: hexNumberToString(brassTone),
    leather: hexNumberToString(strapDark),
  };

  const store = new Map();
  const plot = (x, y, z, color, material, clothFlag) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 128 && iz > -6) return;
    if (clothFlag && iz > -14) return;
    const node = {
      x: ix,
      y: iy,
      z: iz,
      color: color >>> 0,
      material,
      bone: 'chest',
      region: 'BACK',
    };
    if (clothFlag) node.cloth = true;
    store.set(`${ix},${iy},${iz}`, node);
  };

  // Rounded tall oxhide expedition sack (y=98..141, x=-13..12, z=-26..-14)
  for (let y = 98; y <= 141; y += 1) {
    for (let z = -26; z <= -14; z += 1) {
      for (let x = -13; x <= 12; x += 1) {
        const dx = (x + 0.5) / 13.0;
        const dy = (y - 119.5) / 21.8;
        const dz = (z + 20.0) / 6.6;
        if (Math.abs(dx) ** 3 + Math.abs(dy) ** 3 + Math.abs(dz) ** 3 > 1.0) continue;

        const isTopFlap = y >= 127 && z <= -22;
        const isVertStrap = (Math.abs(x + 6) <= 1 || Math.abs(x - 5) <= 1) && z <= -24;
        const isBuckle = isVertStrap && y >= 122 && y <= 126;
        if (isBuckle) {
          plot(x, y, z, mottleHex(brassTone, x, y, z), 'brass', false);
        } else if (isVertStrap) {
          plot(x, y, z, mottleHex(strapDark, x, y, z), 'timber', false);
        } else if (isTopFlap) {
          plot(x, y, z, mottleHex(oxShade, x, y, z), 'timber', false);
        } else {
          plot(x, y, z, mottleHex(oxhide, x, y, z), 'timber', false);
        }
      }
    }
  }

  // Twin side external pouches with iron rivets & flaps (y=102..118, z=-28..-26)
  for (const side of [-1, 1]) {
    const cx = side * 6 - (side < 0 ? 0 : 1);
    for (let y = 102; y <= 118; y += 1) {
      for (let x = cx - 4; x <= cx + 4; x += 1) {
        for (let z = -28; z <= -26; z += 1) {
          const cap = y >= 114;
          const rivet = y === 115 && (x === cx - 2 || x === cx + 2) && z === -28;
          if (rivet) {
            plot(x, y, z, brassTone, 'brass', false);
          } else {
            plot(x, y, z, mottleHex(cap ? strapDark : oxShade, x, y, z), 'timber', false);
          }
        }
      }
    }
    // Iron side-frame mounting rings
    for (let y = 114; y <= 128; y += 1) {
      plot(side * 13 - (side > 0 ? 1 : 0), y, -20, mottleHex(ironTone, side, y, -20), 'iron', false);
      plot(side * 13 - (side > 0 ? 1 : 0), y, -21, mottleHex(ironTone, side, y, -21), 'iron', false);
    }
  }

  // Rolled olive canvas bedroll lashed horizontally atop sack (y=139..147, x=-15..14, z=-26..-16)
  // Tucked cleanly behind the dorsal crest to clear tilted head & myconid fungal_cap
  for (let x = -15; x <= 14; x += 1) {
    for (let y = 139; y <= 147; y += 1) {
      for (let z = -26; z <= -16; z += 1) {
        if (y >= 146 && z >= -19) continue;
        const rad = Math.hypot(y - 143, z + 21);
        if (rad > 4.4) continue;
        const lash = Math.abs(x + 7) <= 1 || Math.abs(x - 6) <= 1;
        const endCap = (x <= -14 || x >= 13) && rad < 3.0;
        if (lash) {
          const isBuckle = z <= -25 && y >= 142 && y <= 144;
          plot(x, y, z, mottleHex(isBuckle ? brassTone : strapDark, x, y, z), isBuckle ? 'brass' : 'timber', false);
        } else if (endCap) {
          plot(x, y, z, mottleHex(oiledCanvas, x, y, z), 'fabric', false);
        } else {
          plot(x, y, z, mottleHex(oliveRoll, x, y, z), 'fabric', false);
        }
      }
    }
  }

  // Chevron oiled-canvas trailing weather flap hanging beneath rucksack base (cloth: true, z <= -22)
  for (let y = 72; y <= 104; y += 1) {
    const drop = Math.max(0, (99 - y) / 27);
    const hw = Math.max(4, Math.round(11 - drop * 3.5));
    const pz = -24 - Math.round(Math.sin(drop * Math.PI) * 1.0);
    for (let x = -hw; x <= hw - 1; x += 1) {
      const bottomEdge = y <= 75;
      const sidePiping = x === -hw || x === hw - 1;
      plot(
        x,
        y,
        Math.min(-14, pz),
        mottleHex(bottomEdge || sidePiping ? strapDark : oiledCanvas, x, y, pz),
        bottomEdge ? 'timber' : 'fabric',
        true,
      );
      plot(
        x,
        y,
        Math.min(-14, pz + 1),
        mottleHex(bottomEdge ? strapDark : oiledCanvas, x, y, pz + 1),
        bottomEdge ? 'timber' : 'fabric',
        true,
      );
    }
  }

  // Rear-upper shoulder harness risers seated into pack lip (left & right dorsal straps)
  for (let y = 130; y <= 146; y += 1) {
    for (let z = -16; z <= -14; z += 1) {
      plot(8, y, z, mottleHex(strapDark, 8, y, z), 'timber', false);
      plot(7, y, z, mottleHex(oxShade, 7, y, z), 'timber', false);
      plot(-10, y, z, mottleHex(strapDark, -10, y, z), 'timber', false);
      plot(-9, y, z, mottleHex(oxShade, -9, y, z), 'timber', false);
    }
  }
  // Rear-left trapezius harness bolster & unbroken continuous over-shoulder oxhide bridge
  for (let z = -14; z <= -2; z += 1) {
    const yL = z <= -6 ? 145 : 146;
    plot(-10, yL, z, mottleHex(oxShade, -10, yL, z), 'timber', false);
    if (z === -6) plot(-10, 146, -6, mottleHex(oxShade, -10, 146, -6), 'timber', false);
    if (z <= -6) plot(-9, yL, z, mottleHex(strapDark, -9, yL, z), 'timber', false);
  }
  const leftBridge = [
    [-10, 146, -2], [-9, 146, -2], [-9, 147, -2], [-9, 147, -1], [-9, 147, 0],
    [-9, 147, 1], [-9, 147, 2], [-9, 146, 2], [-9, 146, 3], [-9, 146, 4],
    [-9, 146, 5], [-9, 145, 5], [-9, 145, 6], [-9, 145, 7], [-9, 145, 8], [-9, 145, 9],
  ];
  for (let i = 0; i < leftBridge.length; i += 1) {
    const [bx, by, bz] = leftBridge[i];
    const isIronKeep = bz === 5;
    plot(bx, by, bz, mottleHex(isIronKeep ? ironTone : (i % 2 === 0 ? oxShade : strapDark), bx, by, bz), isIronKeep ? 'iron' : 'timber', false);
  }

  // Continuous 6-connected right inner-collarbone harness strap clearing all 10 poses across all races
  const rightBridge = [
    [8, 146, -14], [7, 146, -14], [7, 145, -14],
    [7, 144, -14], [7, 144, -13], [7, 144, -12], [7, 144, -11], [7, 144, -10],
    [7, 144, -9], [7, 144, -8], [7, 144, -7], [7, 144, -6], [7, 144, -5], [7, 144, -4], [7, 144, -3],
    [7, 145, -3], [7, 146, -3], [7, 147, -3], [7, 147, -2], [7, 147, -1], [7, 147, 0], [7, 147, 1],
    [6, 147, 1], [6, 147, 2], [6, 146, 2], [6, 145, 2], [6, 145, 3], [5, 145, 3], [4, 145, 3],
    [4, 145, 4], [4, 144, 4], [3, 145, 4], [3, 144, 4], [3, 144, 5], [3, 143, 5],
    [2, 144, 5], [2, 143, 5], [2, 143, 6], [2, 142, 6], [1, 142, 6], [0, 142, 6],
    [2, 142, 7], [2, 141, 7], [2, 140, 7], [3, 140, 7], [3, 140, 8], [3, 139, 8],
    [3, 139, 9], [3, 138, 9], [3, 138, 10], [3, 138, 11], [3, 137, 9], [3, 137, 10],
  ];
  for (let i = 0; i < rightBridge.length; i += 1) {
    const [bx, by, bz] = rightBridge[i];
    plot(bx, by, bz, mottleHex(i % 2 === 0 ? oxShade : strapDark, bx, by, bz), 'timber', false);
  }

  // Right front vertical chest strap (y=128..137, x=3..5, z=11..12)
  for (let y = 128; y <= 137; y += 1) {
    for (let x = 3; x <= 5; x += 1) {
      if (y >= 129 || x >= 5) {
        plot(x, y, 11, mottleHex(strapDark, x, y, 11), 'timber', false);
      }
      plot(x, y, 12, mottleHex(oxhide, x, y, 12), 'timber', false);
    }
  }

  // Iron chest cross-strap & brass buckle seated cleanly below beard sweep (y=128..130, z=12..13)
  for (let x = -10; x <= 5; x += 1) {
    const ironBuckle = Math.abs(x + 1) <= 2;
    for (let y = 128; y <= 130; y += 1) {
      plot(
        x,
        y,
        13,
        mottleHex(ironBuckle ? ironTone : strapDark, x, y, 13),
        ironBuckle ? 'iron' : 'timber',
        false,
      );
      if (ironBuckle && y === 129 && Math.abs(x + 1) <= 1) {
        plot(x, y, 13, brassTone, 'brass', false);
      }
      if (x <= -4 || x >= 3) {
        plot(x, y, 12, mottleHex(oxShade, x, y, 12), 'timber', false);
      }
    }
  }

  // Left front oxhide chest strap & iron buckle ring (x=-10..-8, y=128..145, z=9..12)
  for (let y = 128; y <= 145; y += 1) {
    const zF = y >= 142 ? 9 : (y >= 138 ? 10 : 11);
    for (let x = -10; x <= -8; x += 1) {
      const isRing = y >= 143 && y <= 145 && x === -9;
      plot(x, y, zF, mottleHex(isRing ? ironTone : strapDark, x, y, zF), isRing ? 'iron' : 'timber', false);
      plot(x, y, zF + 1, mottleHex(isRing ? brassTone : oxhide, x, y, zF + 1), isRing ? 'brass' : 'timber', false);
    }
  }

  const voxels = [...store.values()];
  const wearable = {
    id: RUCK_ID,
    name: 'Oxhide Expedition Rucksack',
    voxelSizeMeters: CELL_M,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'chest', voxels }],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
    v7Meta: RUCK_V7_META,
  };
  return { wearable, voxels, dyePalette };
}

function voxelsToVoxelGrid(voxels, lodLevel) {
  const matIdByKey = { timber: 1, fabric: 2, brass: 3, iron: 4 };
  const scale = lodLevel >= 1 ? 2 : 1;
  const cells = new Map();
  let x0 = Infinity, y0 = Infinity, z0 = Infinity;
  let x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (const v of voxels) {
    const gx = Math.floor(v.x / scale);
    const gy = Math.floor(v.y / scale);
    const gz = Math.floor(v.z / scale);
    const k = `${gx}_${gy}_${gz}`;
    if (!cells.has(k)) {
      cells.set(k, { gx, gy, gz, color: v.color, id: matIdByKey[v.material] || 1 });
      if (gx < x0) x0 = gx;
      if (gy < y0) y0 = gy;
      if (gz < z0) z0 = gz;
      if (gx > x1) x1 = gx;
      if (gy > y1) y1 = gy;
      if (gz > z1) z1 = gz;
    }
  }
  const vg = new VoxelCraftGrid(
    Math.max(4, x1 - x0 + 3),
    Math.max(4, y1 - y0 + 3),
    Math.max(4, z1 - z0 + 3),
    { voxelSizeMeters: CELL_M * scale, materialKeys: RUCK_MATS },
  );
  for (const c of cells.values()) {
    vg.set(c.gx - x0 + 1, c.gy - y0 + 1, c.gz - z0 + 1, c.color, c.id);
  }
  vg.pruneFloatingVoxels?.({ policy: 'largest_component' });
  return vg;
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const { wearable, voxels, dyePalette } = constructRucksack(cfg);
  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = cfg.lodLevel >= 1 || cfg.lod === 1 ? 1 : 0;
  const vg = voxelsToVoxelGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(RUCK_ID, vg, {
    lodLevel,
    id: RUCK_ID,
    entryId: RUCK_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: OFFSET_M,
    clearanceM: OFFSET_M,
    optTier: 'G-OPT13',
    hasSplitSkirt: false,
    materialId: 'timber',
    clothParts: RUCK_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  });

  return {
    ...handle,
    stats: {
      ...handle.stats,
      drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? RUCK_MATS.length,
    },
    wearable,
    grid: vg,
    clothParts: RUCK_CLOTH,
    materialKeys: RUCK_MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
