/**
 * @file src/content/packs/wardrobe/wave11c_v2/c11_wdb_drow_spidersilk_mantle.js
 * Wave-27E Hero Wearable v3 Cloak (L4): Drow Spidersilk Mantle.
 * Razor-cut obsidian spidersilk mantle featuring a towering swept-back gothic high collar,
 * metallic web veins, amethyst rune nodes, and jagged three-spire hem.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const WEB_ID = 'c11_wdb_drow_spidersilk_mantle';
const SCALE_M = 0.01;
const MAT_SET = Object.freeze(['silk', 'forged_metal', 'emissive_rune']);
const DRAPE_PANEL = Object.freeze({ pinnedEdge: 'top', minClearanceM: 0.025 });

const CLOTH_DESC = Object.freeze([Object.freeze({
  id: 'spidersilk_cloak_panel',
  socketId: 'cape.root',
  anchorBones: Object.freeze(['spine', 'chest']),
  anchorOffset: Object.freeze([0, 0.0, -0.09]),
  widthM: 0.44,
  heightM: 0.88,
  pinnedEdge: 'top',
  gridSize: Object.freeze([8, 12]),
  thicknessM: 0.018,
  minClearanceM: 0.025,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['torso', 'pelvis']),
  stiffness: 0.48,
  damping: 0.18,
  windDrag: 0.62,
  materialId: 'silk',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: WEB_ID,
  entryId: WEB_ID,
  label: 'Drow Spidersilk High Mantle',
  labelZh: '卓尔蛛丝高领披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlot: 'cape',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: 0.03,
  clearanceM: 0.025,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: SCALE_M,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest', 'neck']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: CLOTH_DESC,
  clothPanel: DRAPE_PANEL,
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function modulateHex(baseHex, x, y, z, modStep) {
  const gx = Math.floor(x / modStep);
  const gy = Math.floor(y / modStep);
  const gz = Math.floor(z / modStep);
  const jitter = (((gx * 53) ^ (gy * 89) ^ (gz * 31)) & 7) - 3;
  const d = jitter * 5;
  const r = Math.min(255, Math.max(0, ((baseHex >> 16) & 255) + d));
  const g = Math.min(255, Math.max(0, ((baseHex >> 8) & 255) + d));
  const b = Math.min(255, Math.max(0, (baseHex & 255) + d));
  return ((r << 16) | (g << 8) | b) >>> 0;
}

function generateDrowMantle(tones) {
  const map = new Map();
  const add = (x, y, z, color, material, bone, region, cloth = false) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0 || (iy < 128 && iz > -6)) return;
    const node = { x: ix, y: iy, z: iz, color: color >>> 0, material, bone, region };
    if (cloth && iz <= -14) node.cloth = true;
    map.set(`${ix},${iy},${iz}`, node);
  };

  // Towering flared gothic high collar behind the head (y=147..168, strictly behind head z<=-14)
  for (let y = 147; y <= 168; y += 1) {
    const lift = (y - 147) / 21;
    const flareX = 11 + lift * 6.5;
    const backZ = -14 - Math.round(lift * 3.8);
    for (let x = -18; x <= 17; x += 1) {
      const rx = Math.abs(x + 0.5);
      if (rx > flareX) continue;
      const topArch = 168 - Math.round((rx < 5 ? (5 - rx) * 0.7 : 0));
      if (y > topArch) continue;

      const isSpoke = Math.abs(rx - lift * 12) <= 0.9 || Math.abs(rx - lift * 5) <= 0.9 || rx <= 0.9;
      const isUpperLip = y >= topArch - 1 || rx >= flareX - 1.3;
      const isRunePip = isUpperLip && (Math.abs(x) === 0 || Math.abs(x) === 8 || Math.abs(x) === 15);

      for (let z = backZ - 1; z <= backZ; z += 1) {
        let mat = 'silk';
        let base = (y % 6 < 2) ? tones.violet : tones.silk;
        if (isRunePip) {
          mat = 'emissive_rune';
          base = tones.rune;
        } else if (isSpoke || isUpperLip) {
          mat = 'forged_metal';
          base = tones.steel;
        }
        add(x, y, z, modulateHex(base, x, y, z, 2), mat, 'chest', 'BACK', z <= -14);
      }
    }
  }

  // Rigid shoulder yoke & front spider-brooch clasp connecting collar to upper torso (outside body)
  for (let y = 138; y <= 148; y += 1) {
    for (let x = -20; x <= 19; x += 1) {
      const rx = Math.abs(x + 0.5);
      for (let z = -15; z <= 12; z += 1) {
        const backBar = z >= -15 && z <= -12 && rx <= 19 && y >= 139 && y <= 147;
        const cap = (y >= 145 && rx >= 14 && rx <= 19 && z >= -12 && z <= 6)
          || (y >= 148 && rx >= 9 && rx <= 14 && z >= -12 && z <= 7)
          || (y >= 147 && rx >= 11 && rx <= 14 && z >= -12 && z <= 7);
        const frontBridge = z >= 6 && z <= 10 && rx >= 6 && rx <= 12 && y >= 144 && y <= 147
          && !(y <= 145 && z <= 8);
        const frontBrooch = z >= 10 && z <= 12 && rx <= 10 && y >= 138 && y <= 144;
        if (!backBar && !cap && !frontBridge && !frontBrooch) continue;
        if (z > 10 && rx > 6 && y < 141) continue;

        const isWebVein = (rx >= 17 || y === 148 || y === 138);
        const isBrooch = z >= 11 && rx <= 3.5 && y >= 139 && y <= 143;
        const isRuneCenter = z === 12 && Math.abs(x + 0.5) <= 1.2 && y === 141;

        let mat = 'silk';
        let base = tones.silk;
        if (isRuneCenter) {
          mat = 'emissive_rune';
          base = tones.rune;
        } else if (isBrooch || isWebVein) {
          mat = 'forged_metal';
          base = tones.steel;
        } else if ((x + y) % 5 === 0) {
          base = tones.violet;
        }
        add(x, y, z, modulateHex(base, x, y, z, 3), mat, 'chest', (frontBrooch || frontBridge) ? 'CHEST' : 'BACK', false);
      }
    }
  }

  // Long floor-skimming obsidian spidersilk cloak with radial web struts & 3-spire hem
  for (let y = 58; y <= 142; y += 1) {
    const drop = (142 - y) / 84;
    const waist = 16.5 - Math.sin(drop * Math.PI * 0.7) * 1.5 + drop * 5.0;
    const zBack = -14 - Math.round(drop * 6.2);

    for (let x = -23; x <= 22; x += 1) {
      const rx = Math.abs(x + 0.5);
      if (rx > waist) continue;

      // Three-spire bat-wing scalloped hem (deep center spire at y=58, flank spires at y=66)
      const spirePhase = Math.abs(Math.sin((x + 0.5) * 0.24));
      const minHemY = 58 + Math.round(spirePhase * 14 + (rx / waist) * 7);
      if (y < minHemY) continue;

      const webRay = Math.abs(rx - drop * 16) <= 0.85 || Math.abs(rx - drop * 8) <= 0.8 || rx <= 0.8;
      const webArc = (y % 18 === 0) || (y % 18 === 1 && rx > 6);
      const isBand = y % 12 < 3;
      const isNode = webRay && webArc && rx <= 14;
      const isRim = rx >= waist - 1.3 || y <= minHemY + 1;

      for (let z = zBack - 1; z <= Math.min(-14, zBack); z += 1) {
        let mat = 'silk';
        let base = isBand ? tones.violet : tones.silk;
        if (isNode) {
          mat = 'emissive_rune';
          base = tones.rune;
        } else if (webRay || webArc || isRim) {
          mat = 'forged_metal';
          base = tones.steel;
        }
        add(x, y, z, modulateHex(base, x, y, z, 3), mat, 'chest', 'BACK', true);
      }
    }
  }

  return Array.from(map.values());
}

function toCraftGrid(voxels, decimated) {
  let x0 = Infinity;
  let y0 = Infinity;
  let z0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  let z1 = -Infinity;
  for (const v of voxels) {
    if (v.x < x0) x0 = v.x;
    if (v.y < y0) y0 = v.y;
    if (v.z < z0) z0 = v.z;
    if (v.x > x1) x1 = v.x;
    if (v.y > y1) y1 = v.y;
    if (v.z > z1) z1 = v.z;
  }
  const stride = decimated ? 2 : 1;
  const grid = new VoxelCraftGrid(
    Math.max(4, Math.ceil((x1 - x0 + 1) / stride) + 2),
    Math.max(4, Math.ceil((y1 - y0 + 1) / stride) + 2),
    Math.max(4, Math.ceil((z1 - z0 + 1) / stride) + 2),
    { voxelSizeMeters: SCALE_M * stride, materialKeys: MAT_SET },
  );
  for (const v of voxels) {
    const idx = MAT_SET.indexOf(v.material);
    grid.set(
      Math.floor((v.x - x0) / stride) + 1,
      Math.floor((v.y - y0) / stride) + 1,
      Math.floor((v.z - z0) / stride) + 1,
      v.color,
      idx >= 0 ? idx + 1 : 1,
    );
  }
  return grid;
}

export function build(options = {}) {
  const args = options && typeof options === 'object' ? options : {};
  const dye = args.dyePalette && typeof args.dyePalette === 'object' ? args.dyePalette : {};
  const silk = normalizeHexNumber(dye.primary, 0x1b1525);
  const violet = normalizeHexNumber(dye.secondary, 0x523175);
  const rune = normalizeHexNumber(dye.accent, 0xa866f0);
  const steel = normalizeHexNumber(dye.metal, 0xbecbe0);

  const voxels = generateDrowMantle({ silk, violet, rune, steel });
  const wearable = {
    id: WEB_ID,
    name: 'Drow Spidersilk High Mantle',
    voxelSizeMeters: SCALE_M,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'chest', voxels }],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
  };
  if (args.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = args.lodLevel >= 1 || args.lod >= 1 ? 1 : 0;
  const grid = toCraftGrid(voxels, lodLevel >= 1);
  const dyePalette = {
    primary: hexNumberToString(silk),
    secondary: hexNumberToString(violet),
    accent: hexNumberToString(rune),
    metal: hexNumberToString(steel),
  };
  const handle = buildCraftAssetHandle(WEB_ID, grid, {
    lodLevel,
    id: WEB_ID,
    entryId: WEB_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.03,
    clearanceM: 0.025,
    optTier: 'G-OPT13',
    materialId: 'silk',
    clothParts: CLOTH_DESC,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_M },
  });

  const batchCount = handle?.stats?.drawBatches || handle?.stats?.drawCalls || MAT_SET.length;
  return {
    ...handle,
    stats: { ...(handle.stats || {}), drawBatches: batchCount },
    wearable,
    grid,
    materialKeys: MAT_SET,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
