/**
 * @file src/content/packs/wardrobe/wave15b_v2/c6_rc_cloak_short_hunt_cape.js
 * Wave-27D Hero Wearable v3 Cloak Backpiece (L4): Short Hunt Cape.
 * Compact waist-length pine-wool ranger cape with split chevron swallowtail hem,
 * sculpted buckskin-toned timber-trim shoulder yoke, fur piping, and brass twin-prong clasp.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const SHORT_ID = 'c6_rc_cloak_short_hunt_cape';
const SZ_M = 0.01;
const GAP = 0.042;
const SHORT_MATS = Object.freeze(['fabric', 'fur', 'timber', 'brass']);
const MAT_IDX = Object.freeze({ fabric: 1, fur: 2, timber: 3, brass: 4 });

const SHORT_CLOTH = Object.freeze([
  Object.freeze({
    id: 'short_hunt_cape_panel',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([0, 0.02, -0.145]),
    widthM: 0.44,
    heightM: 0.54,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 8]),
    thicknessM: 0.02,
    minClearanceM: 0.025,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['torso']),
    stiffness: 0.70,
    damping: 0.24,
    windDrag: 0.42,
    materialId: 'fabric',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SHORT_ID,
  entryId: SHORT_ID,
  label: 'Short Hunt Cape',
  labelZh: '短款狩猎披肩',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: true,
  hasDynamicCloth: true,
  voxelSizeMeters: SZ_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: SHORT_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function rangerSwatches(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const pine = normalizeHexNumber(dp.primary, 0x35583c);
  const buck = normalizeHexNumber(dp.secondary, 0xa6895b);
  const brass = normalizeHexNumber(dp.metal, 0xcba14a);
  const fur = normalizeHexNumber(dp.accent, 0x8f7c66);
  return {
    primary: hexNumberToString(pine),
    secondary: hexNumberToString(buck),
    accent: hexNumberToString(fur),
    metal: hexNumberToString(brass),
    s: {
      pine,
      pineLo: scaleLinearHex(pine, 0.70),
      pineDeep: scaleLinearHex(pine, 0.48),
      pineHi: scaleLinearHex(pine, 1.24),
      buck,
      buckLo: scaleLinearHex(buck, 0.72),
      buckHi: scaleLinearHex(buck, 1.18),
      fur,
      furLo: scaleLinearHex(fur, 0.68),
      furHi: scaleLinearHex(fur, 1.22),
      brass,
      brassLo: scaleLinearHex(brass, 0.62),
      brassHi: scaleLinearHex(brass, 1.26),
    },
  };
}

function rangerShade(x, y, lo, mid, hi) {
  const bucket = (Math.floor((x + 32) / 3) * 13 + Math.floor(y / 3) * 7) % 10;
  if (bucket <= 2) return lo;
  if (bucket >= 8) return hi;
  return mid;
}

function buildHuntCapeVoxels(pal) {
  const s = pal.s;
  const grid = new Map();
  const put = (x, y, z, color, material, region, cloth) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    if (iy < 128 && iz > -6) return;
    if (cloth && iz > -14) return;
    const entry = { x: ix, y: iy, z: iz, color, material, bone: 'chest', region: region === 'FRONT' ? 'CHEST' : region };
    if (cloth) entry.cloth = true;
    grid.set(`${ix},${iy},${iz}`, entry);
  };

  // Compact waist-length pine cape with split chevron swallowtail hem (y=92..145, z <= -14)
  for (let y = 92; y <= 145; y += 1) {
    const t = (145 - y) / 53;
    const halfSpan = 12.5 + t * 9.5;
    for (let x = Math.round(-0.5 - halfSpan); x <= Math.round(-0.5 + halfSpan); x += 1) {
      const nx = (x + 0.5) / Math.max(1, halfSpan);
      const ax = Math.abs(nx);

      // Dramatic swallowtail V-notch in back center bottom + tapered outer points
      const centerNotch = y < 108 && ax < (108 - y) / 48;
      if (centerNotch) continue;
      const outerTaper = y < 98 && ax > 0.72 + (y - 92) * 0.04;
      if (outerTaper) continue;

      const curveZ = ax * ax * 1.9;
      const zOut = Math.min(-15, Math.round(-15.0 - t * 3.8 + curveZ));
      const zIn = Math.min(-14, zOut + 1);

      const isChevron = (Math.abs((y - 96) - ax * 14) <= 1.2) && y <= 116;
      const isSideTrim = ax > 0.89;
      const isUpperYoke = y >= 137;

      if (isUpperYoke) {
        put(x, y, zOut, rangerShade(x, y, s.buckLo, s.buck, s.buckHi), 'timber', 'BACK', true);
        put(x, y, zIn, s.buckLo, 'timber', 'BACK', true);
      } else if (isChevron || isSideTrim) {
        put(x, y, zOut, rangerShade(x, y, s.buckLo, s.buck, s.buckHi), 'timber', 'BACK', true);
        put(x, y, zIn, s.pineDeep, 'fabric', 'BACK', true);
      } else {
        put(x, y, zOut, rangerShade(x, y, s.pineLo, s.pine, s.pineHi), 'fabric', 'BACK', true);
        put(x, y, zIn, s.pineDeep, 'fabric', 'BACK', true);
      }
    }
  }

  // Sculpted shoulder mantle yoke with fur piping around neck & back (y=138..149)
  for (let y = 138; y <= 149; y += 1) {
    const f = (149 - y) / 11;
    const rx = 11.0 + f * 4.5;
    const rzBack = 10.5 + f * 5.0;
    const rzFront = 10.5 + f * 2.5;
    const n = 84;
    for (let i = 0; i < n; i += 1) {
      const th = (i / n) * Math.PI * 2;
      const ca = Math.cos(th);
      const sa = Math.sin(th);
      if (sa > 0.72 && Math.abs(ca) < 0.40) continue;
      const rz = sa < 0 ? rzBack : rzFront;
      for (let d = 0; d < 2; d += 1) {
        const px = Math.round(-0.5 + ca * (rx + d));
        const pz = Math.round(-2.5 + sa * (rz + d));
        if (y >= 144 && y <= 158 && px >= -7 && px <= 6 && pz >= -8 && pz <= 3) continue;
        if (y <= 145 && px >= -18 && px <= 17 && pz >= -12 && pz <= 10) continue;
        const isPiping = y === 149 || (y === 148 && d === 1);
        const col = isPiping
          ? rangerShade(px, y, s.furLo, s.fur, s.furHi)
          : rangerShade(px, y, s.buckLo, s.buck, s.buckHi);
        put(px, y, pz, col, isPiping ? 'fur' : 'timber', sa < 0 ? 'BACK' : 'FRONT', false);
      }
    }
  }

  // Rigid back bridge joining sculpted yoke to rear swallowtail drape
  for (let x = -13; x <= 12; x += 1) {
    for (let z = -16; z <= -10; z += 1) {
      for (let y = 142; y <= 147; y += 1) {
        if (y <= 145 && z > -13) continue;
        put(x, y, z, rangerShade(x, y, s.buckLo, s.buck, s.buckHi), 'timber', 'BACK', false);
      }
    }
  }

  // Front hunting yoke tabs + brass twin-prong hunting clasp (y=134..143, z=11..13)
  for (let x = -9; x <= 8; x += 1) {
    const ax = Math.abs(x + 0.5);
    const zTab = ax > 6 ? 11 : 12;
    for (let y = 135; y <= 141; y += 1) {
      const isBuckle = ax <= 3.0 && y >= 136 && y <= 140;
      const isProng = ax <= 0.6 && (y === 137 || y === 139);
      const isRivet = Math.abs(ax - 6.5) <= 0.6 && y === 138;
      if (isBuckle && !isProng) {
        put(x, y, zTab, s.brassLo, 'brass', 'FRONT', false);
        put(x, y, zTab + 1, y >= 139 ? s.brassHi : s.brass, 'brass', 'FRONT', false);
      } else if (isRivet) {
        put(x, y, zTab + 1, s.brassHi, 'brass', 'FRONT', false);
      } else if (y >= 136 && y <= 140) {
        put(x, y, zTab, rangerShade(x, y, s.buckLo, s.buck, s.buckHi), 'timber', 'FRONT', false);
      }
    }
  }
  // Connect front clasp tabs cleanly up to shoulder yoke ring (y=140..147, z=8..12)
  for (const side of [-1, 1]) {
    for (let dx = 6; dx <= 8; dx += 1) {
      const px = Math.round(-0.5 + side * dx);
      for (let y = 140; y <= 146; y += 1) {
        const pz = y >= 145 ? 10 : 11;
        put(px, y, pz, rangerShade(px, y, s.buckLo, s.buck, s.buckHi), 'timber', 'FRONT', false);
        put(px, y, pz + 1, rangerShade(px, y, s.buckLo, s.buck, s.buckHi), 'timber', 'FRONT', false);
      }
      for (let z = 8; z <= 10; z += 1) {
        put(px, 146, z, rangerShade(px, 146, s.buckLo, s.buck, s.buckHi), 'timber', 'FRONT', false);
        put(px, 147, z, rangerShade(px, 147, s.buckLo, s.buck, s.buckHi), 'timber', 'FRONT', false);
      }
    }
  }

  return Array.from(grid.values());
}

function voxelsToCraftGrid(voxels) {
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.z > maxZ) maxZ = v.z;
  }
  const pad = 2;
  const g = new VoxelCraftGrid(
    maxX - minX + 1 + pad * 2,
    maxY - minY + 1 + pad * 2,
    maxZ - minZ + 1 + pad * 2,
    { voxelSizeMeters: SZ_M, materialKeys: SHORT_MATS },
  );
  for (const v of voxels) {
    g.set(v.x - minX + pad, v.y - minY + pad, v.z - minZ + pad, v.color, MAT_IDX[v.material] || 1);
  }
  g.pruneFloatingVoxels?.({ policy: 'largest_component' });
  return g;
}

export function buildVisual(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = rangerSwatches(o);
  const voxels = buildHuntCapeVoxels(pal);

  const wearable = {
    id: SHORT_ID,
    name: 'Short Hunt Cape',
    voxelSizeMeters: SZ_M,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
    wearableParts: [{ bone: 'chest', voxels }],
  };

  if (o.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = typeof o.lodLevel === 'number' ? o.lodLevel : (o.lod === 1 ? 1 : 0);
  const g = voxelsToCraftGrid(voxels);
  const handle = buildCraftAssetHandle(SHORT_ID, g, {
    lodLevel,
    id: SHORT_ID,
    entryId: SHORT_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT13',
    materialId: 'fabric',
    clothParts: SHORT_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SZ_M },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats.drawCalls },
    wearable,
    grid: g,
    clothParts: SHORT_CLOTH,
    materialKeys: SHORT_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SZ_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: SZ_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
