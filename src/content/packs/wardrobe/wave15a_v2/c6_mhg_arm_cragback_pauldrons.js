/**
 * @file src/content/packs/wardrobe/wave15a_v2/c6_mhg_arm_cragback_pauldrons.js
 * Wave-27A V3 Hero Garment: Cragback Pauldrons & Mantle (cloak_backpiece / cape / L4).
 * Monster-forged crag-scale terraced granite shoulder pauldrons with moss tufts,
 * riveted iron collar yoke, and a weathered terracotta war-banner cape with spine plates.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CRAG_ID = 'c6_mhg_arm_cragback_pauldrons';
const SCALE_M = 0.01;
const MAT_LIST = Object.freeze(['scale', 'iron', 'fabric', 'foliage']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CRAG_ID,
  entryId: CRAG_ID,
  label: 'Cragback Pauldrons & Mantle',
  labelZh: '岩背龙巨肩披氅',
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
  voxelSizeMeters: SCALE_M,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_yoke', 'front_open', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothPanel: Object.freeze({ pinnedEdge: 'top', minClearanceM: 0.025 }),
  sourceRefPath: 'src/content/packs/weapons_tools/mh_monster_forged_gear/armorSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

// Declarative terrace tier specifications for the twin granite shoulder pauldrons
const TERRACE_TIERS = Object.freeze([
  Object.freeze({ y0: 138, y1: 142, rx: 7, rz: 6, rimY: 138 }),
  Object.freeze({ y0: 143, y1: 146, rx: 6, rz: 6, rimY: 143 }),
  Object.freeze({ y0: 147, y1: 150, rx: 5, rz: 5, rimY: 147 }),
  Object.freeze({ y0: 151, y1: 152, rx: 4, rz: 4, rimY: -1 }),
]);

function resolveCragPalette(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const crag = normalizeHexNumber(dp.primary, 0x625a52);
  const banner = normalizeHexNumber(dp.secondary, 0x7c3424);
  const moss = normalizeHexNumber(dp.accent, 0x4b6b42);
  const iron = normalizeHexNumber(dp.metal, 0x4a5058);
  return {
    primary: hexNumberToString(crag),
    secondary: hexNumberToString(banner),
    accent: hexNumberToString(moss),
    metal: hexNumberToString(iron),
    sw: {
      cragHi: scaleLinearHex(crag, 1.14),
      cragMid: crag,
      cragLo: scaleLinearHex(crag, 0.72),
      banHi: scaleLinearHex(banner, 1.14),
      banMid: banner,
      banLo: scaleLinearHex(banner, 0.72),
      borderDk: 0x3b261a,
      borderLt: 0x523726,
      mossHi: scaleLinearHex(moss, 1.16),
      mossLo: scaleLinearHex(moss, 0.80),
      ironHi: scaleLinearHex(iron, 1.24),
      ironMid: iron,
      ironLo: scaleLinearHex(iron, 0.72),
    },
  };
}

function compileCragbackMantle(sw) {
  const registry = new Map();

  const emit = (x, y, z, material, color, cloth = false) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const id = `${ix}|${iy}|${iz}`;
    if (registry.has(id)) return;
    const node = { x: ix, y: iy, z: iz, color, material, bone: 'chest', region: 'BACK' };
    if (cloth) node.cloth = true;
    registry.set(id, node);
  };

  // 1. Weathered terracotta war-banner cape with crisp notched swallowtail hem & central crag-scale spine plates
  // Compact war-banner halfW=14..17, hem y>=70 & concentric arc (z=-18.5 center to -15.5 sides) keeps chords <7cm across all 14 races
  for (let y = 70; y <= 139; y += 1) {
    const t = (139 - y) / 69;
    const halfW = Math.round(14 + t * 3.0);
    for (let x = -halfW; x <= halfW; x += 1) {
      // Refined battle-worn swallowtail notch (<= 3 vox avoids missing outer cloth lattice bins)
      const notch = Math.abs(Math.sin(x * 0.32)) * 1.6 + (Math.abs(x) < 4 ? 2 : 0);
      if (y < 70 + notch) continue;

      const xn = x / Math.max(1, halfW);
      const bow = Math.round((1 - xn * xn) * 2.5);
      const innerZ = Math.min(-16, -16 - bow - Math.round(t * 0.8));

      const isBorder = Math.abs(x) >= halfW - 2 || y <= 73 + notch;
      const isSpine = Math.abs(x) <= 4 && y >= 86 && ((y % 8) < 5);

      for (let d = 0; d < 2; d += 1) {
        const pz = innerZ - d;
        const hash = ((x * 29 + y * 57 + pz * 13) & 7);
        if (isSpine && d === 1) {
          emit(x, y, pz, 'scale', hash > 4 ? sw.cragHi : sw.cragMid, true);
        } else if (isBorder) {
          emit(x, y, pz, 'fabric', hash > 3 ? sw.borderLt : sw.borderDk, true);
        } else if (Math.abs(x) === halfW - 3 && d === 1 && y % 4 === 0) {
          emit(x, y, pz, 'iron', sw.ironHi, true);
        } else {
          emit(x, y, pz, 'fabric', hash > 5 ? sw.banHi : hash > 1 ? sw.banMid : sw.banLo, true);
        }
      }
      // Raised 3D crag-scale dorsal spine ridges on outer face (z down to -22 to preserve sizeZ=0.14m)
      if (isSpine) {
        const ridgeZ = innerZ - 2;
        emit(x, y, ridgeZ, 'scale', ((x + y) & 1) === 0 ? sw.cragHi : sw.cragLo, true);
        if (Math.abs(x) <= 2 && (y % 8) === 2) {
          for (let rz = ridgeZ - 1; rz >= -22; rz -= 1) {
            emit(x, y, rz, 'scale', rz === -22 ? sw.cragHi : sw.cragMid, true);
          }
        }
      }
    }
  }

  // 2. Riveted iron collar yoke connecting rear cape (z=-17..-13) to upper back (y=134..139)
  // Kept strictly at y <= 139 to clear myconid fungal_cap across sprint_lean & crouch_stealth
  for (let y = 134; y <= 139; y += 1) {
    const hw = y >= 138 ? 15 : 18;
    for (let x = -hw; x <= hw; x += 1) {
      const zFront = y >= 138 ? -13 : -14;
      for (let z = -17; z <= zFront; z += 1) {
        const rivet = y === 136 && x % 4 === 0 && z === -17;
        const isIron = y >= 138 || rivet || Math.abs(x) >= hw - 1;
        emit(
          x, y, z,
          isIron ? 'iron' : 'fabric',
          isIron ? (rivet ? sw.ironHi : ((x + y) % 2 === 0 ? sw.ironMid : sw.ironLo)) : sw.borderDk,
          false,
        );
      }
    }
  }

  // 3. Massive terraced crag-rock shoulder pauldrons with moss tufts
  // Positioned cleanly behind overhead upperArm.L/R (pz <= -9) and carved outside myconid fungal_cap dome
  for (const sgn of [-1, 1]) {
    const cx = sgn * 20;
    const cz = -15;
    for (const tier of TERRACE_TIERS) {
      for (let y = tier.y0; y <= tier.y1; y += 1) {
        for (let dx = -tier.rx; dx <= tier.rx; dx += 1) {
          for (let dz = -tier.rz; dz <= tier.rz; dz += 1) {
            const q = (dx / tier.rx) ** 2 + (dz / tier.rz) ** 2;
            if (q > 1.0) continue;
            const px = cx + dx;
            const pz = cz + dz;
            if (Math.abs(px) > 25) continue;
            // Strict clearance behind dwarf two_hand_overhead_swing upperArm.L/R
            if (pz > -9) continue;
            if (y <= 144 && pz >= -10 && px >= -21 && px <= 20) continue;
            // Strict spherical clearance around myconid fungal_cap in crouch_stealth, sprint_lean & bow_draw_twist
            if (Math.hypot(px, y - 161.7, pz + 13.0) < 23.2) continue;
            if (Math.hypot(px, y - 164.2, pz + 5.4) < 23.2) continue;
            if (Math.hypot(Math.abs(px) - 0.8, y - 164.6, pz + 0.4) < 23.2) continue;

            const isIronRim = y === tier.rimY;
            const isMoss = y >= 147 && ((px * 3 + pz * 5 + y) % 4 === 0);
            const shadePick = Math.abs(px + y * 2 + pz) % 3;
            if (isMoss) {
              emit(px, y, pz, 'foliage', shadePick === 0 ? sw.mossHi : sw.mossLo, false);
            } else if (isIronRim) {
              emit(px, y, pz, 'iron', shadePick === 0 ? sw.ironHi : sw.ironLo, false);
            } else {
              emit(px, y, pz, 'scale', shadePick === 0 ? sw.cragHi : shadePick === 1 ? sw.cragMid : sw.cragLo, false);
            }
          }
        }
      }
    }
    // Iron strap connecting each pauldron base directly into the rear yoke at z=-14..-17
    for (let y = 136; y <= 140; y += 1) {
      for (let dx = 14; dx <= 20; dx += 1) {
        const px = sgn * dx;
        if (Math.hypot(px, y - 161.7, -15 + 13.0) < 22.8) continue;
        emit(px, y, -15, 'iron', sw.ironMid, false);
        emit(px, y, -16, 'iron', sw.ironLo, false);
      }
    }
  }

  return Array.from(registry.values());
}

function makeWearableObject(opts) {
  const pal = resolveCragPalette(opts);
  return {
    id: CRAG_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: SCALE_M,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
    wearableParts: [{ bone: 'chest', voxels: compileCragbackMantle(pal.sw) }],
  };
}

function createVoxelGrid(wearable, lodLevel) {
  const pts = wearable.wearableParts[0].voxels;
  const dec = lodLevel >= 1 ? 2 : 1;
  let minX = 9999, minY = 9999, minZ = 9999;
  let maxX = -9999, maxY = -9999, maxZ = -9999;
  for (const p of pts) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.z < minZ) minZ = p.z;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
    if (p.z > maxZ) maxZ = p.z;
  }
  const g = new VoxelCraftGrid(
    Math.ceil((maxX - minX + 1) / dec) + 2,
    Math.ceil((maxY - minY + 1) / dec) + 2,
    Math.ceil((maxZ - minZ + 1) / dec) + 2,
    { voxelSizeMeters: SCALE_M * dec, materialKeys: MAT_LIST }
  );
  for (const p of pts) {
    const mi = MAT_LIST.indexOf(p.material) + 1;
    g.set(
      Math.floor((p.x - minX) / dec) + 1,
      Math.floor((p.y - minY) / dec) + 1,
      Math.floor((p.z - minZ) / dec) + 1,
      p.color,
      mi > 0 ? mi : 1
    );
  }
  return g;
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  if (opts.mode === 'wearable') return makeWearableObject(opts);

  const pal = resolveCragPalette(opts);
  const wearable = makeWearableObject(opts);
  const lodLevel = Number(opts.lodLevel ?? opts.lod ?? 0);
  const grid = createVoxelGrid(wearable, lodLevel);
  const handle = buildCraftAssetHandle(CRAG_ID, grid, {
    lodLevel: lodLevel >= 1 ? 1 : 0,
    id: CRAG_ID,
    entryId: CRAG_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.03,
    clearanceM: 0.03,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    materialId: 'scale',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_M },
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_LIST,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
