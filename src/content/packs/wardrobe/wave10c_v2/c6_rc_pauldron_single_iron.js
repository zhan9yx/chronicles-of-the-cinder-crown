/**
 * @file src/content/packs/wardrobe/wave10c_v2/c6_rc_pauldron_single_iron.js
 * Wave-27D Hero Wearable v3 (outer_top, L3): Single Iron Pauldron & Cross-Harness.
 * Asymmetric forged-iron left shoulder pauldron with three overlapping articulated
 * lames, flanged neck guard, brass rivets, diagonal oiled-timber harness baldric,
 * and buckled waist anchor strap.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const SIP_ID = 'c6_rc_pauldron_single_iron';
const UNIT = 0.01;
const GAP = 0.038;
const MATERIALS = Object.freeze(['iron', 'forged_metal', 'timber', 'brass']);
const PRESERVE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SIP_ID,
  entryId: SIP_ID,
  label: 'Single Iron Pauldron',
  labelZh: '单肩锻铁护肩带',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT,
  materialId: 'iron',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK']),
  preserveMask: PRESERVE,
  declaredOpenings: Object.freeze(['neck_window', 'armhole.L', 'armhole.R', 'waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function makePauldronSwatches(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const steel = normalizeHexNumber(d.metal ?? d.primary, 0x6f7782);
  const darkForge = scaleLinearHex(steel, 0.56);
  const strap = normalizeHexNumber(d.secondary ?? d.leather, 0x4b3120);
  const brass = normalizeHexNumber(d.accent, 0xd4a442);

  return {
    primary: hexNumberToString(steel),
    secondary: hexNumberToString(strap),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(steel),
    ironRamp: [
      scaleLinearHex(steel, 1.32),
      scaleLinearHex(steel, 1.12),
      steel,
      scaleLinearHex(steel, 0.84),
    ],
    forgedRamp: [
      scaleLinearHex(darkForge, 1.20),
      darkForge,
      scaleLinearHex(darkForge, 0.72),
    ],
    strapRamp: [
      scaleLinearHex(strap, 1.22),
      strap,
      scaleLinearHex(strap, 0.70),
    ],
    brassRamp: [
      scaleLinearHex(brass, 1.24),
      brass,
      scaleLinearHex(brass, 0.76),
    ],
  };
}

function cellTone(x, y, z, mod) {
  const ix = Math.floor(x / 2);
  const iy = Math.floor(y / 2);
  const iz = Math.floor(z / 2);
  return Math.abs((ix * 7 + iy * 13 + iz * 19) % mod);
}

function buildIronPauldronVoxels(sw) {
  const store = new Map();
  const stamp = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    store.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone,
      region,
    });
  };

  const isInsideBody = (x, y, z) => {
    if (y >= 116 && y <= 149 && x >= -19 && x <= 18 && z >= -11 && z <= 10) return true;
    if (y >= 99 && y <= 115 && x >= -16 && x <= 15 && z >= -10 && z <= 8) return true;
    if (y >= 144 && y <= 158 && x >= -6 && x <= 5 && z >= -7 && z <= 2) return true;
    if (y >= 139 && y <= 144 && x >= -20 && x <= -16 && z >= -7 && z <= 4) return true;
    if (y >= 112 && y <= 143 && x >= -31 && x <= -18 && z >= -8 && z <= 4) return true;
    if (y >= 112 && y <= 143 && x >= 17 && x <= 30 && z >= -8 && z <= 4) return true;
    return false;
  };

  // A. Solid chamfered waist anchor belt around spine (y=105..110) with front brass buckle
  const cx = -0.5;
  const cz = -0.5;
  for (let y = 105; y <= 110; y += 1) {
    for (let z = -12; z <= 10; z += 1) {
      for (let x = -18; x <= 17; x += 1) {
        const outsideSpine = x <= -17 || x >= 16 || z <= -11 || z >= 9;
        if (!outsideSpine) continue;
        if ((x <= -18 || x >= 17) && (z <= -12 || z >= 10)) continue;
        if (isInsideBody(x, y, z)) continue;

        const isBuckle = z >= 9 && Math.abs(x - cx) <= 3.0 && y >= 105 && y <= 110;
        const isRivet = !isBuckle && y === 107 && Math.abs(x) % 6 === 0 && z >= 9;
        if (isBuckle) {
          const isTongue = Math.abs(x - cx) <= 0.8 && y === 107;
          stamp(x, y, z, sw.brassRamp[isTongue ? 0 : 1 + (cellTone(x, y, z, 2))], 'brass', 'spine', 'ABDOMEN');
        } else if (isRivet) {
          stamp(x, y, z, sw.brassRamp[0], 'brass', 'spine', 'ABDOMEN');
        } else {
          const isBorder = y === 105 || y === 110;
          stamp(x, y, z, sw.strapRamp[isBorder ? 2 : cellTone(x, y, z, 2)], 'timber', 'spine', 'ABDOMEN');
        }
      }
    }
  }

  // B. Unbroken diagonal chest & back baldric sweeping from right hip (+14, y=109) to left shoulder (-14, y=149)
  for (let y = 109; y <= 149; y += 1) {
    const f = (y - 109) / 40;
    const centerX = 14.0 - f * 28.0;
    const bone = y <= 115 ? 'spine' : 'chest';
    for (let dx = -3; dx <= 3; dx += 1) {
      const x = Math.round(centerX + dx);
      const isEdge = Math.abs(dx) === 3;
      const isCenterBuckle = y >= 126 && y <= 131;
      const isStud = !isCenterBuckle && !isEdge && y % 8 === 0;
      for (const zBase of [11, -12]) {
        for (let dz = 0; dz <= 1; dz += 1) {
          const z = zBase === 11 ? zBase + dz : zBase - dz;
          if (isInsideBody(x, y, z)) continue;
          const isFront = z > 0;
          const reg = bone === 'spine' ? 'ABDOMEN' : (isFront ? 'CHEST' : 'BACK');
          if (isFront && isCenterBuckle) {
            stamp(x, y, z, sw.brassRamp[(y === 128 || y === 129) ? 0 : 1], 'brass', bone, reg);
          } else if (isFront && isStud) {
            stamp(x, y, z, sw.brassRamp[0], 'brass', bone, reg);
          } else if (isEdge) {
            stamp(x, y, z, sw.forgedRamp[cellTone(x, y, z, 2)], 'forged_metal', bone, reg);
          } else {
            stamp(x, y, z, sw.strapRamp[cellTone(x, y, z, 3)], 'timber', bone, reg);
          }
        }
      }
    }
  }

  // C. Over-the-shoulder baldric bridge connecting front (z=11..12) & back (z=-13..-12) straps above left shoulder
  for (let x = -18; x <= -11; x += 1) {
    for (let z = -13; z <= 12; z += 1) {
      const archY = 150;
      const drop = Math.abs(z) >= 11 ? -2 : -1;
      for (let dy = drop; dy <= 0; dy += 1) {
        const y = archY + dy;
        if (isInsideBody(x, y, z)) continue;
        const rim = x === -18 || x === -11;
        const col = rim ? sw.forgedRamp[1] : sw.strapRamp[cellTone(x, y, z, 2)];
        stamp(x, y, z, col, rim ? 'forged_metal' : 'timber', 'chest', z < -1 ? 'BACK' : 'CHEST');
      }
    }
  }

  // D. Sculpted 3-tier forged iron left pauldron dome anchored to shoulder.L
  // Upper crown sits above y=144 so it clears both chest and upperArm.L sweep in all poses.
  const tiers = [
    { px: -17.5, py: 150, rx: 6.5, ry: 4.5, rz: 9.0, solidTop: true },
    { px: -21.5, py: 147, rx: 6.0, ry: 4.2, rz: 8.6, solidTop: false },
    { px: -24.5, py: 144.5, rx: 5.5, ry: 3.6, rz: 7.8, solidTop: false },
  ];
  for (let ti = 0; ti < tiers.length; ti += 1) {
    const t = tiers[ti];
    for (let y = Math.floor(t.py - t.ry); y <= Math.ceil(t.py + t.ry); y += 1) {
      if (y < 144) continue; // Keep clear of upperArm.L rotation zone
      for (let z = Math.floor(cz - t.rz - 1); z <= Math.ceil(cz + t.rz + 1); z += 1) {
        for (let x = Math.floor(t.px - t.rx - 1); x <= Math.ceil(t.px + t.rx + 1); x += 1) {
          const dx = (x - t.px) / t.rx;
          const dy = (y - t.py) / t.ry;
          const dz = (z - cz) / t.rz;
          const d = Math.hypot(dx, dy, dz);
          if (d > 1.0 || d < 0.62) continue;
          if (dx > 0.35 && dy < -0.2) continue;
          if (isInsideBody(x, y, z)) continue;

          const isRim = y === Math.ceil(t.py - t.ry) || y === Math.floor(t.py + t.ry) || d > 0.90;
          const isRivet = isRim && Math.abs(z - cz) % 4 === 0 && x <= t.px;
          if (isRivet) {
            stamp(x, y, z, sw.brassRamp[0], 'brass', 'shoulder.L', 'UPPER_ARM_L');
          } else if (isRim) {
            stamp(x, y, z, sw.forgedRamp[cellTone(x, y, z, 3)], 'forged_metal', 'shoulder.L', 'UPPER_ARM_L');
          } else {
            stamp(x, y, z, sw.ironRamp[cellTone(x, y, z, 4)], 'iron', 'shoulder.L', 'UPPER_ARM_L');
          }
        }
      }
    }
  }

  // E. High knightly neck-guard flange (haute-piece) rising inward on left shoulder
  for (let y = 149; y <= 156; y += 1) {
    for (let z = -7; z <= 5; z += 1) {
      const f = (y - 149) / 7;
      if (Math.abs(z + 1) > 6 - f * 2) continue;
      for (let x = -14; x <= -12; x += 1) {
        if (isInsideBody(x, y, z)) continue;
        const rim = y === 156 || Math.abs(z + 1) >= Math.floor(5 - f * 2);
        const col = rim ? sw.brassRamp[1] : sw.ironRamp[cellTone(x, y, z, 3)];
        stamp(x, y, z, col, rim ? 'brass' : 'iron', 'shoulder.L', 'UPPER_ARM_L');
      }
    }
  }

  return [...store.values()];
}

function packWearable(sw) {
  const voxels = buildIronPauldronVoxels(sw);
  const grouped = new Map();
  for (const v of voxels) {
    if (!grouped.has(v.bone)) grouped.set(v.bone, []);
    grouped.get(v.bone).push(v);
  }
  return {
    id: SIP_ID,
    name: 'Single Iron Pauldron',
    voxelSizeMeters: UNIT,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: [...grouped.entries()].map(([bone, list]) => ({ bone, voxels: list })),
  };
}

function voxelizeToGrid(voxels, step) {
  let loX = Infinity, loY = Infinity, loZ = Infinity;
  let hiX = -Infinity, hiY = -Infinity, hiZ = -Infinity;
  for (const v of voxels) {
    if (v.x < loX) loX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.x > hiX) hiX = v.x;
    if (v.y > hiY) hiY = v.y;
    if (v.z > hiZ) hiZ = v.z;
  }
  const margin = 2;
  const g = new VoxelCraftGrid(
    Math.max(4, Math.ceil((hiX - loX + 1) / step) + margin * 2),
    Math.max(4, Math.ceil((hiY - loY + 1) / step) + margin * 2),
    Math.max(4, Math.ceil((hiZ - loZ + 1) / step) + margin * 2),
    { voxelSizeMeters: UNIT * step, materialKeys: MATERIALS },
  );
  const mLookup = new Map(MATERIALS.map((k, idx) => [k, idx + 1]));
  for (const v of voxels) {
    g.set(
      Math.floor((v.x - loX) / step) + margin,
      Math.floor((v.y - loY) / step) + margin,
      Math.floor((v.z - loZ) / step) + margin,
      v.color,
      mLookup.get(v.material) || 1,
    );
  }
  g.pruneFloatingVoxels();
  return g;
}

export function buildVisual(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const sw = makePauldronSwatches(cfg);
  const wearable = packWearable(sw);
  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = (cfg.lodLevel ?? cfg.lod ?? 0) >= 1 ? 1 : 0;
  const voxels = wearable.wearableParts.flatMap((part) => part.voxels);
  const grid = voxelizeToGrid(voxels, lodLevel >= 1 ? 2 : 1);

  const handle = buildCraftAssetHandle(SIP_ID, grid, {
    lodLevel,
    id: SIP_ID,
    entryId: SIP_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlot: 'outer_top',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'iron',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MATERIALS.length },
    wearable,
    grid,
    materialKeys: MATERIALS,
    dyePalette: sw,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
