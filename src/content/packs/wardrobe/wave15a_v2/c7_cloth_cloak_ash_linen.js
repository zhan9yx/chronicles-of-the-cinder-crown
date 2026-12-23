/**
 * @file src/content/packs/wardrobe/wave15a_v2/c7_cloth_cloak_ash_linen.js
 * Wave-27E Hero Wearable v3 Cape (G-OPT13, L4): Ash Linen Cloak.
 * Pilgrim coarse ash-linen cloak with folded rear cowl hood resting behind the shoulders,
 * carved timber throat toggle, hemp cord loop, vertical box-pleats, and charcoal woven border stripes.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString, scaleLinearHex } from '../../../../avatar/HumanoidBodyCage.js';

const LINEN_ID = 'c7_cloth_cloak_ash_linen';
const CELL_M = 0.01;
const OFF = 0.032;
const LINEN_MATS = Object.freeze(['fabric', 'timber', 'iron']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const ASH_CLOTH = Object.freeze([Object.freeze({
  id: 'ash_linen_back_panel',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, -0.01, -0.14]),
  widthM: 0.44,
  heightM: 0.88,
  pinnedEdge: 'top',
  gridSize: Object.freeze([8, 12]),
  thicknessM: 0.02,
  minClearanceM: 0.025,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.64,
  damping: 0.25,
  windDrag: 0.4,
  materialId: 'fabric',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: LINEN_ID,
  entryId: LINEN_ID,
  label: 'Ash Linen Cloak',
  labelZh: '灰麻行旅披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: CELL_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck_cowl', 'front_open', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: ASH_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function mixRgbHex(base, delta) {
  const r = Math.max(0, Math.min(255, ((base >> 16) & 255) + delta));
  const g = Math.max(0, Math.min(255, ((base >> 8) & 255) + delta));
  const b = Math.max(0, Math.min(255, (base & 255) + delta));
  return (r << 16) | (g << 8) | b;
}

function buildAshPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const ash = normalizeHexNumber(s.primary, 0x8e8b84);
  const soot = normalizeHexNumber(s.secondary, 0x4b4945);
  const hemp = normalizeHexNumber(s.accent, 0xbcb5a2);
  const timber = normalizeHexNumber(s.timber ?? s.leather, 0x5c3e26);
  const iron = normalizeHexNumber(s.metal, 0x6c727a);
  return {
    primary: hexNumberToString(ash),
    secondary: hexNumberToString(soot),
    accent: hexNumberToString(hemp),
    metal: hexNumberToString(iron),
    shades: {
      ashLight: mixRgbHex(ash, 16),
      ashMid: ash,
      ashShade: mixRgbHex(ash, -16),
      ashDeep: scaleLinearHex(ash, 0.72),
      sootMain: soot,
      sootDeep: mixRgbHex(soot, -14),
      hempLight: mixRgbHex(hemp, 14),
      hempMain: hemp,
      hempDark: mixRgbHex(hemp, -18),
      woodMain: timber,
      woodLit: mixRgbHex(timber, 22),
      woodDark: mixRgbHex(timber, -18),
      ironMain: iron,
      ironBright: mixRgbHex(iron, 26),
    },
  };
}

function createVoxelAccumulator() {
  const map = new Map();
  function put(x, y, z, color, material, bone, region, cloth) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 128 && iz > -6) return;
    if (cloth && iz > -14) return;
    const key = `${ix},${iy},${iz}`;
    const entry = cloth
      ? { x: ix, y: iy, z: iz, color, material, bone, region, cloth: true }
      : { x: ix, y: iy, z: iz, color, material, bone, region };
    map.set(key, entry);
  }
  function values() {
    return Array.from(map.values());
  }
  return { put, values };
}

function generateAshCloakWearable(opts) {
  const pal = buildAshPalette(opts);
  const sh = pal.shades;
  const acc = createVoxelAccumulator();

  // 1) Rigid shoulder yoke & neck collar (y=142..152, clear of neck/chest/head/arms)
  for (let y = 143; y <= 151; y += 1) {
    for (let x = -17; x <= 16; x += 1) {
      const absX = Math.abs(x + 0.5);
      // Skip inner neck hole
      if (absX < 7 && y >= 145) {
        // Rear arc behind neck stays filled
        for (let z = -16; z <= -12; z += 1) {
          const isTrim = y >= 150;
          const col = isTrim ? sh.hempMain : sh.ashMid;
          acc.put(x, y, z, col, 'fabric', 'chest', 'BACK', false);
        }
        continue;
      }
      // Shoulders drape above chest top (y>=150) and wrap gently back
      if (y >= 148 && absX <= 16.5) {
        for (let z = -16; z <= 4; z += 1) {
          const inChest = z >= -11 && z <= 10 && y <= 149;
          const inNeck = absX <= 6.5 && z >= -7 && z <= 2;
          if (inChest || inNeck) continue;
          const blk = (Math.floor((x + 20) / 3) + Math.floor(z / 3)) % 2;
          const col = y === 151 ? sh.hempLight : (blk ? sh.ashLight : sh.ashMid);
          acc.put(x, y, z, col, 'fabric', 'chest', 'BACK', false);
        }
      }
    }
  }

  // Front collar wrap & carved wood throat toggle bridge (y=138..146, z=11..13)
  for (let y = 140; y <= 146; y += 1) {
    for (let x = -11; x <= 10; x += 1) {
      const dist = Math.abs(x + 0.5);
      // Two front lapels descending from the shoulder yoke
      if (y >= 144 && dist >= 6 && dist <= 11) {
        for (let z = 3; z <= 11; z += 1) {
          if (z <= 10 && y <= 149) continue;
          acc.put(x, y, z, y === 146 ? sh.hempMain : sh.ashMid, 'fabric', 'chest', 'CHEST', false);
        }
      }
      // Front throat bridge band at z=11..12
      if (y >= 141 && y <= 144 && dist <= 9.5) {
        const isLapel = dist >= 5.5;
        const isCord = y === 142 || y === 143;
        const isToggle = dist <= 2.2 && y >= 141 && y <= 144;
        const isEyelet = (Math.abs(dist - 4.0) < 0.8) && (y === 142 || y === 143);
        if (isLapel) {
          acc.put(x, y, 11, y === 144 ? sh.hempLight : sh.ashShade, 'fabric', 'chest', 'CHEST', false);
        } else if (isToggle) {
          const wcol = y === 144 ? sh.woodLit : (y === 141 ? sh.woodDark : sh.woodMain);
          acc.put(x, y, 12, wcol, 'timber', 'chest', 'CHEST', false);
          acc.put(x, y, 11, sh.woodDark, 'timber', 'chest', 'CHEST', false);
        } else if (isEyelet) {
          acc.put(x, y, 12, y === 143 ? sh.ironBright : sh.ironMain, 'iron', 'chest', 'CHEST', false);
          acc.put(x, y, 11, sh.ironMain, 'iron', 'chest', 'CHEST', false);
        } else if (isCord) {
          acc.put(x, y, 11, sh.hempDark, 'fabric', 'chest', 'CHEST', false);
        }
      }
    }
  }

  // Connect front lapels smoothly up over the top of the chest to the rear yoke
  for (let x = -11; x <= 10; x += 1) {
    const dist = Math.abs(x + 0.5);
    if (dist < 6 || dist > 11) continue;
    for (let z = 3; z <= 11; z += 1) {
      acc.put(x, 150, z, z > 8 ? sh.hempMain : sh.ashMid, 'fabric', 'chest', 'CHEST', false);
      if (z >= 10) {
        for (let y = 144; y <= 149; y += 1) {
          acc.put(x, y, 11, dist > 9 ? sh.ashShade : sh.ashLight, 'fabric', 'chest', 'CHEST', false);
        }
      }
    }
  }

  // 2) Folded resting pilgrim cowl hood bunched behind neck (y=147..158, z=-15..-19)
  for (let y = 147; y <= 157; y += 1) {
    const f = (y - 147) / 10;
    const halfW = Math.round(13 - f * 2.5);
    const bulkZ = -16 - Math.round(Math.sin(f * Math.PI) * 3.0);
    for (let x = -halfW; x <= halfW - 1; x += 1) {
      for (let z = bulkZ; z <= -14; z += 1) {
        const foldBand = Math.floor((y - 147) / 2) % 2;
        const edge = Math.abs(x + 0.5) > halfW - 1.5 || y === 157;
        const col = edge ? sh.hempLight : (foldBand ? sh.ashShade : sh.ashLight);
        acc.put(x, y, z, col, 'fabric', 'chest', 'BACK', true);
      }
    }
  }

  // 3) Box-pleated rear flowing curtain (y=58..146, cloth: true, z <= -14)
  for (let y = 58; y <= 146; y += 1) {
    const t = (146 - y) / 88;
    const halfW = 16.5 + t * 7.0;
    const baseZ = -15.0 - t * 7.0;
    for (let x = -24; x <= 23; x += 1) {
      const fx = x + 0.5;
      if (Math.abs(fx) > halfW) continue;
      // Vertical box-pleats spaced every 5 cm
      const pleatPhase = Math.floor((x + 25) / 3) % 2;
      const pleatOff = pleatPhase === 0 ? 0 : -1;
      const archCurve = Math.round(((fx / halfW) ** 2) * 1.6);
      const zOut = Math.min(-14, Math.round(baseZ + archCurve) + pleatOff);
      const isBorder = Math.abs(fx) >= halfW - 1.8;
      const isHem = y <= 60;
      const isStripeA = y >= 64 && y <= 66;
      const isStripeB = y >= 71 && y <= 72;
      const isMidRune = y >= 106 && y <= 107 && (Math.abs(x) % 4 < 2);
      const blkShade = Math.floor((y + pleatPhase * 2) / 4) % 3;

      for (let d = 0; d < 2; d += 1) {
        const pz = zOut - d;
        if (pz > -14) continue;
        let col;
        if (isHem) col = d === 0 ? sh.hempMain : sh.hempDark;
        else if (isStripeA) col = d === 0 ? sh.sootMain : sh.sootDeep;
        else if (isStripeB) col = sh.sootDeep;
        else if (isBorder) col = sh.hempDark;
        else if (isMidRune) col = sh.sootMain;
        else if (pleatPhase === 1) col = blkShade === 0 ? sh.ashDeep : sh.ashShade;
        else col = blkShade === 2 ? sh.ashLight : sh.ashMid;
        acc.put(x, y, pz, col, 'fabric', 'chest', 'BACK', true);
      }
    }
  }

  // Connect upper rear drape cleanly into rigid yoke
  for (let y = 144; y <= 148; y += 1) {
    for (let x = -16; x <= 15; x += 1) {
      acc.put(x, y, -14, y === 148 ? sh.hempMain : sh.ashMid, 'fabric', 'chest', 'BACK', true);
      acc.put(x, y, -15, sh.ashShade, 'fabric', 'chest', 'BACK', true);
    }
  }

  const voxels = acc.values();
  const wearable = {
    id: LINEN_ID,
    name: 'Ash Linen Cloak',
    voxelSizeMeters: CELL_M,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
    wearableParts: [{ bone: 'chest', voxels }],
  };
  return { wearable, voxels, pal };
}

function voxelsToCraftGrid(voxels, lodLevel) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  const matIndex = new Map(LINEN_MATS.map((m, i) => [m, i + 1]));
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const stride = lodLevel >= 1 ? 2 : 1;
  const sx = Math.floor((maxX - minX) / stride) + 3;
  const sy = Math.floor((maxY - minY) / stride) + 3;
  const sz = Math.floor((maxZ - minZ) / stride) + 3;
  const vg = new VoxelCraftGrid(sx, sy, sz, {
    voxelSizeMeters: CELL_M * stride,
    materialKeys: LINEN_MATS,
  });
  for (const v of voxels) {
    const gx = Math.floor((v.x - minX) / stride) + 1;
    const gy = Math.floor((v.y - minY) / stride) + 1;
    const gz = Math.floor((v.z - minZ) / stride) + 1;
    vg.set(gx, gy, gz, v.color, matIndex.get(v.material) ?? 1);
  }
  return vg;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { wearable, voxels, pal } = generateAshCloakWearable(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = (o.lodLevel >= 1 || o.lod >= 1) ? 1 : 0;
  const vg = voxelsToCraftGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(LINEN_ID, vg, {
    lodLevel,
    id: LINEN_ID,
    entryId: LINEN_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT13',
    hasSplitSkirt: false,
    materialId: 'fabric',
    clothParts: ASH_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? LINEN_MATS.length },
    wearable,
    grid: vg,
    materialKeys: LINEN_MATS,
    dyePalette: { primary: pal.primary, secondary: pal.secondary, accent: pal.accent, metal: pal.metal },
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: CELL_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
