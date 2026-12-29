/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_mhg_sandray_wingmembrane_cape.js
 * Wave-27A V3 Hero Garment: Sandray Wing-Membrane Windcloak (cloak_backpiece / cape / L4).
 * Broad desert-gold wing-membrane cape flaring like a gliding sandray, paired with russet
 * scale shoulder fins, ribbed struts, and a brass-pinned rear yoke.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const ITEM_ID = 'c11_mhg_sandray_wingmembrane_cape';
const VOXEL_M = 0.01;
const MAT_KEYS = Object.freeze(['silk', 'scale', 'timber', 'brass']);
const SANDRAY_V7_META = Object.freeze({
  rigidUpperYoke: true,
  flarePreserveScale: 0.92,
  shoulderFlareClearanceM: 0.024,
  v7Tier3Polished: true,
});

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ITEM_ID,
  entryId: ITEM_ID,
  label: 'Sandray Wing-Membrane Windcloak',
  labelZh: '沙鳐翼膜风氅',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: 0.03,
  clearanceM: 0.03,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VOXEL_M,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_open', 'front_open', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothPanel: Object.freeze({ pinnedEdge: 'top', minClearanceM: 0.025 }),
  v7Meta: SANDRAY_V7_META,
  sourceRefPath: 'src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveSandrayPalette(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const duneGold = normalizeHexNumber(dp.primary, 0xc7a262);
  const russetScale = normalizeHexNumber(dp.secondary, 0x8f432b);
  const ribCream = normalizeHexNumber(dp.accent, 0xe3cca0);
  const brass = normalizeHexNumber(dp.metal, 0xb88b3d);
  const duskWood = normalizeHexNumber(dp.trim, 0x6f5134);
  return {
    primary: hexNumberToString(duneGold),
    secondary: hexNumberToString(russetScale),
    accent: hexNumberToString(ribCream),
    metal: hexNumberToString(brass),
    shades: {
      goldHi: scaleLinearHex(duneGold, 1.09),
      goldMid: duneGold,
      goldLo: scaleLinearHex(duneGold, 0.80),
      goldDeep: scaleLinearHex(duneGold, 0.62),
      russetHi: scaleLinearHex(russetScale, 1.12),
      russetMid: russetScale,
      russetLo: scaleLinearHex(russetScale, 0.72),
      ribHi: scaleLinearHex(ribCream, 1.05),
      ribMid: ribCream,
      ribLo: scaleLinearHex(ribCream, 0.82),
      brassHi: scaleLinearHex(brass, 1.15),
      brassMid: brass,
      brassLo: scaleLinearHex(brass, 0.70),
      duskHi: scaleLinearHex(duskWood, 1.10),
      duskLo: scaleLinearHex(duskWood, 0.72),
    },
  };
}

class SandrayMembraneLoom {
  constructor(palette) {
    this.pal = palette.shades;
    this.store = new Map();
  }

  static grain(x, y, z) {
    const h = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
    return h - Math.floor(h);
  }

  stamp(x, y, z, bone, region, material, color, cloth = false) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const key = `${ix},${iy},${iz}`;
    if (this.store.has(key)) return;
    const entry = { x: ix, y: iy, z: iz, color, material, bone, region };
    if (cloth) entry.cloth = true;
    this.store.set(key, entry);
  }

  goldTone(x, y, z, t) {
    const g = SandrayMembraneLoom.grain(x, y, z);
    if (t > 0.72) return g > 0.5 ? this.pal.goldLo : this.pal.goldDeep;
    if (t < 0.25) return g > 0.45 ? this.pal.goldHi : this.pal.goldMid;
    return g > 0.65 ? this.pal.goldHi : g > 0.25 ? this.pal.goldMid : this.pal.goldLo;
  }

  weaveRearMembrane() {
    const topY = 141;
    const botY = 60;
    const height = topY - botY;

    for (let y = botY; y <= topY; y += 1) {
      const t = (topY - y) / height;
      // Gliding sandray silhouette: flares wide mid-back, sweeps into central dorsal tail
      let halfSpan;
      if (t < 0.48) {
        halfSpan = 16 + Math.sin((t / 0.48) * Math.PI * 0.5) * 14;
      } else {
        const tailT = (t - 0.48) / 0.52;
        halfSpan = 30 * (1 - Math.pow(tailT, 1.35)) + 3;
      }
      const centerZ = -14 - Math.sin(t * Math.PI) * 3.2 - t * 2.5;
      const ribOffsets = [
        0,
        Math.round(halfSpan * 0.34),
        Math.round(halfSpan * 0.68),
      ];

      for (let x = -Math.ceil(halfSpan); x <= Math.ceil(halfSpan); x += 1) {
        const xn = Math.abs(x) / Math.max(1, halfSpan);
        // Scalloped wing trailing edge notch on lower wing margins
        const scallop = t > 0.42 && xn > 0.45 ? Math.sin(xn * 12) * 2.2 : 0;
        if (y < botY + scallop && xn > 0.25) continue;

        const wingCurve = xn * xn * -3.5;
        const ripple = Math.sin(xn * 6.5 + t * 5.2) * 0.9;
        const zOuter = Math.round(centerZ + wingCurve + ripple);
        const zClamped = Math.min(-14, zOuter);

        const isEdge = xn > 0.91 || y <= botY + 2 || (y >= topY - 1);
        const isRib = ribOffsets.some((ro) => Math.abs(Math.abs(x) - ro) <= 0.85);
        const isSpineRib = Math.abs(x) <= 1;
        const isEmblem = t > 0.14 && t < 0.36 && Math.abs(x) <= 4 && (Math.abs(x) + Math.abs(y - 120) <= 6);

        // Stepped 3D dorsal strut relief so wing-ribs never flatten into a plain sheet at 1.5625 cm
        const thick = (isSpineRib || isEmblem) ? 3 : (isRib ? 3 : (isEdge ? 2 : 1));
        for (let d = 0; d < thick; d += 1) {
          const pz = zClamped - d;
          if (isEmblem && d >= thick - 2) {
            this.stamp(x, y, pz, 'chest', 'BACK', 'brass', (x + y + d) % 2 === 0 ? this.pal.brassHi : this.pal.brassMid, true);
          } else if (isEdge) {
            const mat = xn > 0.94 ? 'timber' : 'scale';
            const col = mat === 'timber'
              ? (d === 0 ? this.pal.duskLo : this.pal.duskHi)
              : (y % 2 === 0 ? this.pal.russetMid : this.pal.russetLo);
            this.stamp(x, y, pz, 'chest', 'BACK', mat, col, true);
          } else if (isRib) {
            const isStrutPin = d === thick - 1 && (y % 9 === 0);
            const g = SandrayMembraneLoom.grain(x, y, pz);
            if (isStrutPin) {
              this.stamp(x, y, pz, 'chest', 'BACK', 'brass', this.pal.brassHi, true);
            } else if (d === thick - 1) {
              this.stamp(x, y, pz, 'chest', 'BACK', 'scale', g > 0.5 ? this.pal.russetHi : this.pal.russetMid, true);
            } else {
              this.stamp(x, y, pz, 'chest', 'BACK', 'silk', g > 0.55 ? this.pal.ribHi : g > 0.2 ? this.pal.ribMid : this.pal.ribLo, true);
            }
          } else {
            this.stamp(x, y, pz, 'chest', 'BACK', 'silk', this.goldTone(x, y, pz, t), true);
          }
        }
      }
    }
  }

  forgeCollarAndYoke() {
    // Rear rigid yoke bridge firmly anchoring chest back (z=-12..-14) to top of membrane
    for (let y = 140; y <= 145; y += 1) {
      const span = y >= 144 ? 13 : 16;
      for (let x = -span; x <= span; x += 1) {
        const zBack = y >= 144 ? -11 : -12;
        for (let z = zBack; z >= -14; z -= 1) {
          const isRim = y === 145 || Math.abs(x) === span;
          const isClasp = Math.abs(x) <= 2 && y >= 141 && y <= 144 && z === -14;
          const mat = isClasp || (isRim && x % 3 === 0) ? 'brass' : 'timber';
          const col = mat === 'brass'
            ? (isClasp ? this.pal.brassHi : this.pal.brassMid)
            : ((x + y) % 2 === 0 ? this.pal.duskHi : this.pal.duskLo);
          this.stamp(x, y, z, 'chest', 'BACK', mat, col, false);
        }
      }
    }

    // Raised dorsal collar crest behind neck (stays strictly behind z=-9)
    for (let y = 146; y <= 150; y += 1) {
      const hw = 10 - (y - 146);
      for (let x = -hw; x <= hw; x += 1) {
        const zBase = -10 - (Math.abs(x) > hw - 3 ? 1 : 0);
        this.stamp(x, y, zBase, 'chest', 'BACK', y === 150 ? 'brass' : 'scale', y === 150 ? this.pal.brassHi : this.pal.russetMid, false);
        this.stamp(x, y, zBase - 1, 'chest', 'BACK', 'scale', this.pal.russetLo, false);
      }
    }

    // Front-free swept collar straps wrapping only over upper rear shoulders (y >= 146)
    for (const side of [-1, 1]) {
      for (let s = 0; s <= 10; s += 1) {
        const f = s / 10;
        const x = Math.round(side * (9 + f * 7));
        const y = Math.round(146 + (1 - f) * 1);
        const z = Math.round(-11 + f * 2);
        this.stamp(x, y, z, 'chest', 'BACK', s % 3 === 0 ? 'brass' : 'timber', s % 3 === 0 ? this.pal.brassMid : this.pal.duskHi, false);
        this.stamp(x, y + 1, z, 'chest', 'BACK', 'scale', this.pal.russetHi, false);
      }
    }
  }

  mountShoulderFins() {
    // Swept russet sandray wing-fin pauldrons perched atop chest shoulder ridges (bound to chest to avoid raise clipping)
    for (const side of [-1, 1]) {
      for (let y = 141; y <= 147; y += 1) {
        const lift = (y - 141) / 6;
        const xStart = Math.round(12 + lift * 2);
        const xEnd = Math.round(21 - lift * 2);
        for (let dx = xStart; dx <= xEnd; dx += 1) {
          const x = side * dx;
          const xn = (dx - xStart) / Math.max(1, xEnd - xStart);
          const zStart = -15;
          const zEnd = dx >= 15 ? -9 : -8;
          for (let z = zStart; z <= zEnd; z += 1) {
            // Keep completely clear of body neck/shoulder/raised-arm envelope (shoulderFlareClearanceM: 0.024)
            if (y <= 144 && Math.abs(x) <= 22 && z >= -9) continue;
            if (y <= 145 && Math.abs(x) <= 14 && z >= -9) continue;
            const finCurve = (xn - 0.5) * (xn - 0.5) * 4;
            if (z < -15 + finCurve && lift > 0.55) continue;
            const isTrim = y === 147 || dx === xEnd || z === zStart;
            const g = SandrayMembraneLoom.grain(x, y, z);
            const mat = isTrim ? 'brass' : 'scale';
            const col = isTrim
              ? (g > 0.5 ? this.pal.brassHi : this.pal.brassLo)
              : (g > 0.6 ? this.pal.russetHi : g > 0.25 ? this.pal.russetMid : this.pal.russetLo);
            this.stamp(x, y, z, 'chest', 'BACK', mat, col, false);
          }
        }
      }
      // Small connecting brace down into upper membrane back corner
      for (let y = 140; y <= 143; y += 1) {
        for (let dx = 13; dx <= 16; dx += 1) {
          this.stamp(side * dx, y, -13, 'chest', 'BACK', 'scale', this.pal.russetLo, false);
        }
      }
    }
  }

  buildParts() {
    this.weaveRearMembrane();
    this.forgeCollarAndYoke();
    this.mountShoulderFins();
    const chestVoxels = Array.from(this.store.values());
    return [{ bone: 'chest', voxels: chestVoxels }];
  }
}

function makeWearable(opts) {
  const pal = resolveSandrayPalette(opts);
  const loom = new SandrayMembraneLoom(pal);
  const wearableParts = loom.buildParts();
  return {
    id: ITEM_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: VOXEL_M,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
    v7Meta: SANDRAY_V7_META,
    wearableParts,
  };
}

function populateCraftGrid(wearable, lodLevel) {
  const voxels = wearable.wearableParts.flatMap((p) => p.voxels);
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
  const stride = lodLevel >= 1 ? 2 : 1;
  const sx = Math.ceil((maxX - minX + 1) / stride) + 2;
  const sy = Math.ceil((maxY - minY + 1) / stride) + 2;
  const sz = Math.ceil((maxZ - minZ + 1) / stride) + 2;
  const grid = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VOXEL_M * stride, materialKeys: MAT_KEYS });
  const matIndex = new Map(MAT_KEYS.map((k, i) => [k, i + 1]));
  for (const v of voxels) {
    const gx = Math.floor((v.x - minX) / stride) + 1;
    const gy = Math.floor((v.y - minY) / stride) + 1;
    const gz = Math.floor((v.z - minZ) / stride) + 1;
    grid.set(gx, gy, gz, v.color, matIndex.get(v.material) || 1);
  }
  return grid;
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  if (opts.mode === 'wearable') return makeWearable(opts);

  const pal = resolveSandrayPalette(opts);
  const wearable = makeWearable(opts);
  const lodLevel = Number(opts.lodLevel ?? opts.lod ?? 0);
  const grid = populateCraftGrid(wearable, lodLevel);
  const handle = buildCraftAssetHandle(ITEM_ID, grid, {
    lodLevel: lodLevel >= 1 ? 1 : 0,
    id: ITEM_ID,
    entryId: ITEM_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.03,
    clearanceM: 0.03,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOXEL_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
