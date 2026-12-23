/**
 * @file src/content/packs/wardrobe/wave15c_v2/c7_cloth_cape_furtrim_snowfield.js
 * Wave-27D Hero Wearable v3 Cloak (G-OPT13, L4): Snowfield Fur-Trimmed Cape.
 * Arctic glacier-blue expedition cloak with broad snow-fox fur shoulder cowl,
 * three forged-metal frog-clasp closures, frost chevron border, and plush fur hem.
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

const SNOW_ID = 'c7_cloth_cape_furtrim_snowfield';
const VOX = 0.01;
const GAP = 0.064;
const MATS = Object.freeze(['fabric', 'fur', 'forged_metal']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const SNOW_CLOTH = Object.freeze([
  Object.freeze({
    id: 'snowfield_furtrim_cape_panel',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([0, 0.01, -0.14]),
    widthM: 0.58,
    heightM: 1.04,
    pinnedEdge: 'top',
    gridSize: Object.freeze([9, 12]),
    thicknessM: 0.02,
    minClearanceM: 0.025,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['head', 'neck', 'chest', 'spine', 'pelvis']),
    stiffness: 0.74,
    damping: 0.25,
    windDrag: 0.34,
    materialId: 'fur',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SNOW_ID,
  entryId: SNOW_ID,
  label: 'Snowfield Fur-Trimmed Cape',
  labelZh: '雪原毛边御寒披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VOX,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: SNOW_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function arcticPalette(dp) {
  const s = dp && typeof dp === 'object' ? dp : {};
  const glacier = normalizeHexNumber(s.primary, 0x345b7c);
  const snowFur = normalizeHexNumber(s.secondary, 0xe8eef2);
  const frost = normalizeHexNumber(s.accent, 0x90c2dc);
  const iron = normalizeHexNumber(s.metal, 0xb8c6d2);
  return {
    primary: hexNumberToString(glacier),
    secondary: hexNumberToString(snowFur),
    accent: hexNumberToString(frost),
    metal: hexNumberToString(iron),
    woolShades: [
      scaleLinearHex(glacier, 0.56),
      scaleLinearHex(glacier, 0.74),
      glacier,
      scaleLinearHex(glacier, 1.18),
      frost,
    ],
    furShades: [
      scaleLinearHex(snowFur, 0.74),
      scaleLinearHex(snowFur, 0.86),
      scaleLinearHex(snowFur, 0.94),
      snowFur,
      0xf6f9fb,
    ],
    metalShades: [
      scaleLinearHex(iron, 0.65),
      scaleLinearHex(iron, 0.84),
      iron,
      scaleLinearHex(iron, 1.16),
    ],
  };
}

function sculptSnowfieldCape(pal) {
  const store = new Map();
  const add = (x, y, z, color, material, region, isCloth) => {
    const ix = Math.round(x), iy = Math.round(y), iz = Math.round(z);
    if (iy < 0) return;
    if (iy < 128 && iz > -6) return;
    if (isCloth && iz > -14) return;
    const node = {
      x: ix,
      y: iy,
      z: iz,
      color: color >>> 0,
      material,
      bone: 'chest',
      region,
    };
    if (isCloth) node.cloth = true;
    store.set(`${ix},${iy},${iz}`, node);
  };

  // Plush sculpted snow-fox fur shoulder cowl & hooded nape (y=145..158)
  for (let y = 145; y <= 158; y += 1) {
    const isUpperNape = y >= 151;
    const radX = isUpperNape ? 11.2 - (y - 151) * 0.45 : 21.0 - (y - 145) * 1.1;
    const radZ = isUpperNape ? 8.2 : 12.6 - (y - 145) * 0.35;
    for (let x = -Math.ceil(radX) - 1; x <= Math.ceil(radX) + 1; x += 1) {
      for (let z = -Math.ceil(radZ) - 4; z <= 12; z += 1) {
        // Keep neck & upper chest body completely clear
        if (y >= 149 && Math.abs(x + 0.5) <= 7.2 && z >= -7.8 && z <= 3.5) continue;
        if (y <= 148 && Math.abs(x + 0.5) <= 13.5 && z >= -9.2 && z <= 8.5) continue;
        if (y <= 148 && z > 6) continue;
        if (y <= 144 && z < 10) continue;

        const qOuter = ((x + 0.5) / radX) ** 2 + ((z + 2.5) / radZ) ** 2;
        if (qOuter > 1.05) continue;
        // Front fur collar slit
        if (z > 4 && Math.abs(x + 0.5) < (y >= 150 ? 6.5 : 5.5)) continue;
        if (y >= 152 && z > -2) continue;

        const qInner = ((x + 0.5) / Math.max(3, radX - 4.0)) ** 2 + ((z + 2.5) / Math.max(3, radZ - 4.2)) ** 2;
        if (qInner < 0.85 && z > -11) continue;

        const tuft = Math.abs((x * 7 + y * 5 + z * 3) % 5);
        const fIdx = tuft === 0 ? 0 : (tuft <= 2 ? 2 : (y >= 152 ? 4 : 3));
        add(x, y, z, pal.furShades[fIdx], 'fur', 'BACK', false);
      }
    }
  }

  // Broad rear shoulder bridge ensuring solid 26-connectivity to the cloth drape at z<=-14
  for (let x = -18; x <= 17; x += 1) {
    for (let y = 145; y <= 148; y += 1) {
      for (let z = -15; z <= -11; z += 1) {
        const edge = Math.abs(x) >= 15 || y >= 147;
        const idx = (Math.abs(x) + y + Math.abs(z)) % 3;
        add(
          x, y, z,
          edge ? pal.furShades[idx === 0 ? 2 : 3] : pal.woolShades[idx],
          edge ? 'fur' : 'fabric',
          'BACK',
          false
        );
      }
    }
  }

  // Front fur lapels + three horizontal forged-metal winter frog-clasp closures (y=134..147, z=11..13)
  for (let y = 134; y <= 147; y += 1) {
    for (const side of [-1, 1]) {
      const lapelCenter = side * 11.5;
      for (let dx = -3; dx <= 3; dx += 1) {
        const px = Math.round(lapelCenter + dx);
        const isTrim = Math.abs(dx) >= 2;
        const pz = 11 + (Math.abs(dx) <= 1 ? 1 : 0);
        const shade = ((Math.abs(px) + y) % 3 === 0) ? 1 : 3;
        add(
          px, y, pz,
          isTrim ? pal.furShades[shade] : pal.woolShades[2],
          isTrim ? 'fur' : 'fabric',
          'CHEST',
          false
        );
      }
    }
  }
  // Over-shoulder fur strap bridges connecting lapels solidly to the shoulder cowl (y=146..148)
  for (const side of [-1, 1]) {
    const xStart = side > 0 ? 11 : -12;
    for (let x = xStart; side > 0 ? x <= 17 : x >= -17; x += side) {
      for (let z = -12; z <= 11; z += 1) {
        const edge = Math.abs(x) >= 16 || Math.abs(x) <= 12;
        add(x, 146, z, pal.furShades[edge ? 2 : 3], 'fur', z > 0 ? 'CHEST' : 'BACK', false);
        add(x, 147, z, pal.furShades[edge ? 3 : 4], 'fur', z > 0 ? 'CHEST' : 'BACK', false);
      }
    }
  }

  for (const fy of [135, 139, 143]) {
    for (let x = -10; x <= 10; x += 1) {
      const isKnot = Math.abs(x) <= 1 || Math.abs(x) === 6 || Math.abs(x) === 7;
      const mIdx = Math.abs(x) === 0 ? 3 : (Math.abs(x) === 6 ? 2 : 1);
      add(
        x, fy, 12,
        isKnot ? pal.metalShades[mIdx] : pal.woolShades[4],
        isKnot ? 'forged_metal' : 'fabric',
        'CHEST',
        false
      );
      if (Math.abs(x) <= 1 || Math.abs(x) === 7) {
        add(x, fy, 13, pal.metalShades[mIdx], 'forged_metal', 'CHEST', false);
      }
    }
  }

  // Wide flared A-line arctic winter cloak rear drape (y=42..145, cloth: true, strictly z <= -14)
  for (let y = 42; y <= 145; y += 1) {
    const progress = (145 - y) / 103;
    const halfSpan = 18.5 + Math.pow(progress, 0.92) * 14.5;
    const zCurve = -15.5 - progress * 10.5;
    const isFurHem = y <= 52;
    const isFrostBand = y >= 56 && y <= 65;

    for (let x = -Math.ceil(halfSpan); x <= Math.ceil(halfSpan); x += 1) {
      const nx = x / halfSpan; // -1..1
      // Gentle arched wrap toward sides while keeping rear clearance z<=-15
      const arch = (nx * nx) * (1.2 + progress * 1.4);
      const wave = Math.sin(nx * Math.PI * 3.5) * (0.4 + progress * 1.1);
      const outerZ = Math.min(-15, Math.round(zCurve + arch + wave - 1));
      const innerZ = Math.min(-14, outerZ + 1);

      const isSideFur = Math.abs(x) >= halfSpan - 3.6;
      const tuftCut = isFurHem && y <= 44 && ((Math.abs(x) % 3) === 1);
      if (tuftCut) continue;

      const isFur = isFurHem || isSideFur;
      const blkX = Math.floor(x / 3);
      const blkY = Math.floor(y / 3);
      const cellHash = (Math.abs(blkX * 5 + blkY * 3)) % 4;

      // Crisp frost chevron band above the plush fur hem
      const chevPhase = (Math.abs(x) + (y - 56)) % 8;
      const isChev = isFrostBand && (chevPhase <= 1 || chevPhase === 7);

      let outColor;
      let mat;
      if (isFur) {
        mat = 'fur';
        outColor = pal.furShades[y <= 45 || cellHash === 0 ? 0 : (cellHash === 3 ? 4 : 2)];
      } else if (isChev) {
        mat = 'fabric';
        outColor = pal.woolShades[4];
      } else {
        mat = 'fabric';
        const wIdx = wave > 0.4 ? 3 : (wave < -0.4 ? 1 : 2);
        outColor = pal.woolShades[Math.min(3, Math.max(0, wIdx + (cellHash === 0 ? -1 : 0)))];
      }

      add(x, y, outerZ, outColor, mat, 'BACK', true);
      if (innerZ !== outerZ) {
        add(
          x, y, innerZ,
          isFur ? pal.furShades[1] : pal.woolShades[0],
          isFur ? 'fur' : 'fabric',
          'BACK',
          true
        );
      }
      // Extra plush thickness on fur trim border
      if (isFur && outerZ - 1 >= -26) {
        add(x, y, outerZ - 1, pal.furShades[cellHash === 3 ? 4 : 3], 'fur', 'BACK', true);
      }
    }
  }

  return Array.from(store.values());
}

function packCraftGrid(voxels, lodLevel) {
  const factor = lodLevel >= 1 ? 2 : 1;
  let loX = Infinity, loY = Infinity, loZ = Infinity;
  let hiX = -Infinity, hiY = -Infinity, hiZ = -Infinity;
  const lookup = { fabric: 1, fur: 2, forged_metal: 3 };

  for (let i = 0; i < voxels.length; i += 1) {
    const vx = Math.floor(voxels[i].x / factor);
    const vy = Math.floor(voxels[i].y / factor);
    const vz = Math.floor(voxels[i].z / factor);
    if (vx < loX) loX = vx;
    if (vy < loY) loY = vy;
    if (vz < loZ) loZ = vz;
    if (vx > hiX) hiX = vx;
    if (vy > hiY) hiY = vy;
    if (vz > hiZ) hiZ = vz;
  }

  const grid = new VoxelCraftGrid(
    Math.max(1, hiX - loX + 1),
    Math.max(1, hiY - loY + 1),
    Math.max(1, hiZ - loZ + 1),
    { voxelSizeMeters: VOX * factor, materialKeys: MATS }
  );

  for (let i = 0; i < voxels.length; i += 1) {
    const v = voxels[i];
    grid.set(
      Math.floor(v.x / factor) - loX,
      Math.floor(v.y / factor) - loY,
      Math.floor(v.z / factor) - loZ,
      v.color,
      lookup[v.material] || 1
    );
  }
  return grid;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = arcticPalette(o.dyePalette);
  const voxels = sculptSnowfieldCape(pal);

  const wearable = {
    id: SNOW_ID,
    name: SNOW_ID,
    voxelSizeMeters: VOX,
    hostSlot: 'cloak_backpiece',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'cape',
    layer: 4,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'chest', voxels }],
    clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
  };

  if (o.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = o.lodLevel ?? o.lod ?? 0;
  const g = packCraftGrid(voxels, lodLevel);

  const handle = buildCraftAssetHandle(SNOW_ID, g, {
    lodLevel,
    id: SNOW_ID,
    entryId: SNOW_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: SNOW_CLOTH,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MATS.length },
    wearable,
    grid: g,
    clothParts: SNOW_CLOTH,
    materialKeys: MATS,
    dyePalette: {
      primary: pal.primary,
      secondary: pal.secondary,
      accent: pal.accent,
      metal: pal.metal,
    },
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
