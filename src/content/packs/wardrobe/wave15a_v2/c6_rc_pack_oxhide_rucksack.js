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

  // Rolled olive canvas bedroll lashed horizontally atop sack (y=141..149, x=-15..14, z=-25..-15)
  for (let x = -15; x <= 14; x += 1) {
    for (let y = 141; y <= 149; y += 1) {
      for (let z = -25; z <= -15; z += 1) {
        const rad = Math.hypot(y - 145, z + 20);
        if (rad > 4.4) continue;
        const lash = Math.abs(x + 7) <= 1 || Math.abs(x - 6) <= 1;
        const endCap = (x <= -14 || x >= 13) && rad < 3.0;
        if (lash) {
          plot(x, y, z, mottleHex(strapDark, x, y, z), 'timber', false);
        } else if (endCap) {
          plot(x, y, z, mottleHex(oiledCanvas, x, y, z), 'fabric', false);
        } else {
          plot(x, y, z, mottleHex(oliveRoll, x, y, z), 'fabric', false);
        }
      }
    }
  }

  // Chevron oiled-canvas trailing weather flap hanging beneath rucksack base (cloth: true, z <= -14)
  for (let y = 72; y <= 104; y += 1) {
    const drop = Math.max(0, (99 - y) / 27);
    const hw = Math.max(4, Math.round(11 - drop * 3.5));
    const pz = -21 - Math.round(Math.sin(drop * Math.PI) * 1.0);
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

  // Twin shoulder harness straps over shoulders to upper front chest (y=135..152)
  for (const sgn of [-1, 1]) {
    const sx = sgn * 10;
    for (let y = 130; y <= 150; y += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        plot(sx + dx, y, -14, mottleHex(strapDark, sx + dx, y, -14), 'timber', false);
        if (y <= 145) {
          plot(sx + dx, y, -15, mottleHex(strapDark, sx + dx, y, -15), 'timber', false);
          plot(sx + dx, y, -16, mottleHex(oxShade, sx + dx, y, -16), 'timber', false);
        }
      }
    }
    for (let z = -14; z <= 12; z += 1) {
      const sy = z >= -6 && z <= 4 ? 151 : (z > 4 ? Math.max(148, 151 - Math.floor((z - 4) * 0.35)) : 150);
      for (let dx = -1; dx <= 1; dx += 1) {
        plot(sx + dx, sy, z, mottleHex(strapDark, sx + dx, sy, z), 'timber', false);
        plot(sx + dx, sy + 1, z, mottleHex(oxShade, sx + dx, sy + 1, z), 'timber', false);
      }
    }
    for (let y = 135; y <= 149; y += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        plot(sx + dx, y, 11, mottleHex(strapDark, sx + dx, y, 11), 'timber', false);
        plot(sx + dx, y, 12, mottleHex(oxhide, sx + dx, y, 12), 'timber', false);
      }
    }
  }

  // Iron chest cross-strap & buckle connecting front straps (y=139..141, z=12..13)
  for (let x = -10; x <= 10; x += 1) {
    const ironBuckle = Math.abs(x) <= 2;
    for (let y = 139; y <= 141; y += 1) {
      plot(
        x,
        y,
        12,
        mottleHex(ironBuckle ? ironTone : strapDark, x, y, 12),
        ironBuckle ? 'iron' : 'timber',
        false,
      );
      if (ironBuckle) plot(x, y, 13, brassTone, 'brass', false);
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
