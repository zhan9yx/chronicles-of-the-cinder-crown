/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wda_horc_frontier_wolfpelt_cape.js
 * Wave-27E Hero Wearable v3 Cloak (L4): Half-Orc Frontier Wolfpelt Cape.
 * Broad rugged grey-wolf pelt cloak with high silver-mane ruff collar, chest strap, iron clasp,
 * dorsal spine stripe, and notched three-lobe wolf-tail hem.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const WPC_ID = 'c11_wda_horc_frontier_wolfpelt_cape';
const VOX_M = 0.01;
const PELT_MATS = Object.freeze(['fur', 'fabric', 'iron']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: WPC_ID,
  entryId: WPC_ID,
  label: 'Frontier Wolfpelt Cape',
  labelZh: '边荒狼皮毛领披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  voxelSizeMeters: VOX_M,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'fur',
  shellOffsetMeters: 0.03,
  clearanceM: 0.03,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothPanel: Object.freeze({ pinnedEdge: 'top', minClearanceM: 0.025 }),
  sourceRefPath: 'src/content/packs/wardrobe/wave11c_v2/c11_wda_horc_frontier_wolfpelt_cape.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function mixRgb(hex, gain) {
  const ch = (s) => Math.max(0, Math.min(255, Math.round(((hex >> s) & 0xff) * gain)));
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

class WolfPeltBuilder {
  constructor(peltHex, maneHex, strapHex, ironHex) {
    this.map = new Map();
    this.pelt = [mixRgb(peltHex, 1.12), peltHex, mixRgb(peltHex, 0.86), mixRgb(peltHex, 0.72)];
    this.spine = [mixRgb(peltHex, 0.62), 0x3b3733, 0x2f2b28];
    this.mane = [mixRgb(maneHex, 1.14), mixRgb(maneHex, 1.03), maneHex, mixRgb(maneHex, 0.86)];
    this.strap = [mixRgb(strapHex, 1.12), strapHex, mixRgb(strapHex, 0.76)];
    this.iron = [mixRgb(ironHex, 1.12), ironHex, mixRgb(ironHex, 0.74)];
  }

  stamp(x, y, z, color, material, region, clothFlag) {
    const item = { x, y, z, color, material, bone: 'chest', region };
    if (clothFlag) item.cloth = true;
    this.map.set(`${x},${y},${z}`, item);
  }

  sculptRuffCollar() {
    // High shaggy silver-grey wolf mane collar (y 150..155) clearing neck and head
    for (let y = 150; y <= 155; y += 1) {
      const zFront = y >= 153 ? -8 : 11;
      const rx = 17.5 - (y - 150) * 1.1;
      const rz = 12.6 - (y - 150) * 0.5;
      for (let x = -18; x <= 17; x += 1) {
        const ax = Math.abs(x + 0.5);
        for (let z = -15; z <= zFront; z += 1) {
          if (z > -8 && z < 4 && ax < 7.8) continue;
          if (y >= 154 && (ax > 13 || z > -10)) continue;
          if (y === 155 && (ax > 10 || (Math.abs(x * 3 + z) % 2 === 1))) continue;
          if (y >= 151 && z > -10 && z < 11 && ax < 14) continue;
          if (z > -3 && ((ax / rx) ** 2 + ((z + 1) / rz) ** 2) > 1.0) continue;
          const tuft = Math.abs(x * 5 + y * 3 + z * 7) % 4;
          const useDark = y === 150 && z < -11 && ax < 4;
          const col = useDark ? this.spine[tuft % this.spine.length] : this.mane[tuft];
          this.stamp(x, y, z, col, 'fur', z > 0 ? 'CHEST' : 'BACK', false);
        }
      }
    }
  }

  sculptChestHarness() {
    // Rugged woven cross-strap & iron wolf clasp across upper chest (y 142..150, z 11..12)
    for (let y = 142; y <= 150; y += 1) {
      for (let x = -11; x <= 10; x += 1) {
        const ax = Math.abs(x + 0.5);
        const isClasp = y >= 143 && y <= 147 && ax <= 3.0;
        const onBand = (y >= 147 && y <= 150) || (y >= 143 && y <= 146 && Math.abs(y - (145 + ax * 0.25)) <= 1.6);
        if (!isClasp && !onBand) continue;
        const h = Math.abs(x * 3 + y * 5) % 3;
        if (isClasp) {
          this.stamp(x, y, 11, this.iron[h], 'iron', 'CHEST', false);
          if (y >= 144 && y <= 146 && ax <= 1.8) {
            this.stamp(x, y, 12, this.iron[0], 'iron', 'CHEST', false);
          }
        } else {
          this.stamp(x, y, 11, this.strap[h], 'fabric', 'CHEST', false);
        }
      }
    }
  }

  sculptShoulderMantle() {
    // Thick overhanging back shoulder fur bridge (y 136..149, z -16..-12)
    for (let y = 136; y <= 149; y += 1) {
      const f = (149 - y) / 13;
      const halfW = 16.5 + Math.sin(f * Math.PI * 0.8) * 3.5;
      for (let x = -21; x <= 20; x += 1) {
        const ax = Math.abs(x + 0.5);
        if (ax > halfW) continue;
        const jag = Math.abs(x * 11 + y) % 3;
        if (y === 136 && jag === 0 && ax > 14) continue;
        for (let z = -15; z <= -12; z += 1) {
          const isCloth = z <= -14 && y <= 145;
          const idx = Math.abs(x * 5 + y * 7 + z) % 4;
          const isDorsal = ax <= 3.0 && y < 146;
          if (isDorsal) {
            this.stamp(x, y, z, this.spine[idx % this.spine.length], 'fur', 'BACK', isCloth);
          } else if (y >= 142) {
            this.stamp(x, y, z, this.mane[idx], 'fur', 'BACK', isCloth);
          } else {
            this.stamp(x, y, z, this.pelt[idx], 'fur', 'BACK', isCloth);
          }
        }
      }
    }
  }

  sculptTailPeltDrape() {
    // Heavy notched 3-lobe wolfpelt flowing drape (y 56..145, cloth: true, z <= -14)
    for (let y = 56; y <= 145; y += 1) {
      const t = (145 - y) / 89;
      const halfW = 15.5 + t * 7.5;
      const zMid = -15.5 - t * 6.0;
      for (let x = -24; x <= 23; x += 1) {
        const dx = x + 0.5;
        const ax = Math.abs(dx);
        if (ax > halfW) continue;
        // 3 broad pelt lobes: deep central wolf-tail + two side haunches
        const lobeWave = Math.cos((dx / halfW) * Math.PI * 2.0);
        const tuft = (Math.abs(x * 5) % 3);
        const bottomY = 66 - Math.round(lobeWave * 8.0) + tuft;
        if (y < bottomY) continue;
        // Keep side edges clear of swinging arms in step pose
        const armBack = ax > 16 && y > 108 ? -2 : 0;
        const zBack = Math.min(-14, Math.round(zMid + armBack + Math.cos(dx * 0.35) * 0.8));
        const depth = y >= 128 ? 3 : 2;
        for (let k = 0; k < depth; k += 1) {
          const z = zBack - k;
          const idx = Math.abs(x * 3 + y * 5 + k) % 4;
          const isDorsal = ax <= 3.2 + t * 1.4;
          const isHemDark = y <= bottomY + 3;
          const isUpperMane = y >= 131 + (Math.abs(x * 7) % 4);
          if (isUpperMane) {
            this.stamp(x, y, z, this.mane[idx], 'fur', 'BACK', true);
          } else if (isDorsal || isHemDark) {
            this.stamp(x, y, z, this.spine[idx % this.spine.length], 'fur', 'BACK', true);
          } else {
            this.stamp(x, y, z, this.pelt[idx], 'fur', 'BACK', true);
          }
        }
      }
    }
  }

  result() {
    return [...this.map.values()];
  }
}

function voxelsToGrid(voxels, matKeys, lodLevel) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const step = lodLevel >= 1 ? 2 : 1;
  const grid = new VoxelCraftGrid(
    Math.ceil((maxX - minX + 1) / step) + 2,
    Math.ceil((maxY - minY + 1) / step) + 2,
    Math.ceil((maxZ - minZ + 1) / step) + 2,
    { voxelSizeMeters: VOX_M * step, materialKeys: matKeys },
  );
  const idMap = new Map(matKeys.map((m, idx) => [m, idx + 1]));
  for (const v of voxels) {
    grid.set(
      Math.floor((v.x - minX) / step) + 1,
      Math.floor((v.y - minY) / step) + 1,
      Math.floor((v.z - minZ) / step) + 1,
      v.color,
      idMap.get(v.material) || 1,
    );
  }
  grid.pruneFloatingVoxels?.({ policy: 'largest_component' });
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const lod = opts.lodLevel ?? opts.lod ?? 0;
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const pelt = normalizeHexNumber(s.primary, 0x6b6762);
  const mane = normalizeHexNumber(s.secondary, 0x9c968d);
  const strap = normalizeHexNumber(s.accent, 0x3b2a1f);
  const iron = normalizeHexNumber(s.metal, 0x676d78);
  const dyePalette = {
    primary: hexNumberToString(pelt),
    secondary: hexNumberToString(mane),
    accent: hexNumberToString(strap),
    metal: hexNumberToString(iron),
  };

  const builder = new WolfPeltBuilder(pelt, mane, strap, iron);
  builder.sculptRuffCollar();
  builder.sculptChestHarness();
  builder.sculptShoulderMantle();
  builder.sculptTailPeltDrape();
  const voxels = builder.result();

  const wearable = {
    id: WPC_ID,
    name: WPC_ID,
    voxelSizeMeters: VOX_M,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
    wearableParts: [{ bone: 'chest', voxels }],
  };

  if (opts.mode === 'wearable') return wearable;

  const grid = voxelsToGrid(voxels, PELT_MATS, lod);
  const handle = buildCraftAssetHandle(WPC_ID, grid, {
    lodLevel: lod,
    id: WPC_ID,
    entryId: WPC_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlot: 'cape',
    mountSlots: ['cape'],
    layer: 4,
    materialId: 'fur',
    garmentMeta: { ...ASSET_ENTRY },
  });
  const stats = {
    ...handle.stats,
    drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? PELT_MATS.length,
  };
  return {
    ...handle,
    stats,
    wearable,
    grid,
    materialKeys: PELT_MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY },
    meta: { ...ASSET_ENTRY },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
