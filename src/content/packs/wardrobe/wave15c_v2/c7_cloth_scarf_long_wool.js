/**
 * @file src/content/packs/wardrobe/wave15c_v2/c7_cloth_scarf_long_wool.js
 * Hero Wearable v3 (upper_outfit / outer_top, L3): Long Wool Scarf.
 * Chunky twisted crimson-and-ochre striped winter wool scarf with a cozy layered neck coil,
 * long fringed front-left chest tail, and shorter offset back-right tail.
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

const WOOL_ID = 'c7_cloth_scarf_long_wool';
const VOX_M = 0.01;
const WOOL_MATS = Object.freeze(['fabric', 'fur']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: WOOL_ID,
  entryId: WOOL_ID,
  label: 'Long Wool Scarf',
  labelZh: '长织羊毛围巾',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 3,
  voxelSizeMeters: VOX_M,
  materialId: 'fabric',
  materialKeys: WOOL_MATS,
  occludesBodyRegions: Object.freeze([]),
  requiredBones: Object.freeze(['chest', 'spine', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']),
  expectedConnectedComponents: 1,
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function woolColorSet(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const crimson = normalizeHexNumber(s.primary, 0x942628);
  const oatmeal = normalizeHexNumber(s.secondary, 0xdccfb4);
  const ochre = normalizeHexNumber(s.accent, 0xcf9238);
  const slate = normalizeHexNumber(s.leather, 0x4b4e57);

  return {
    dyePalette: {
      primary: hexNumberToString(crimson),
      secondary: hexNumberToString(oatmeal),
      accent: hexNumberToString(ochre),
    },
    c: {
      redBright: scaleLinearHex(crimson, 1.14),
      redMid: crimson,
      redDeep: scaleLinearHex(crimson, 0.66),
      oatBright: scaleLinearHex(oatmeal, 1.05),
      oatMid: oatmeal,
      oatShade: scaleLinearHex(oatmeal, 0.80),
      ochreBright: scaleLinearHex(ochre, 1.12),
      ochreMid: ochre,
      ochreDark: scaleLinearHex(ochre, 0.74),
      slateBright: scaleLinearHex(slate, 1.24),
      slateMid: slate,
      slateDark: scaleLinearHex(slate, 0.76),
    },
  };
}

function knitBlock(x, y, z, a, b, c) {
  const idx = Math.abs(Math.floor(x / 2) * 19 + Math.floor(y / 2) * 29 + Math.floor(z / 2) * 11) % 3;
  return idx === 0 ? a : (idx === 1 ? b : c);
}

function assembleLongWoolScarf(opts) {
  const { dyePalette, c } = woolColorSet(opts);
  const vox = new Map();

  const setP = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 94) return;
    let outBone = bone;
    let outRegion = region;
    if (bone === 'neck') {
      outBone = 'chest';
      outRegion = iz < -1 ? 'BACK' : 'CHEST';
    } else if (bone === 'pelvis') {
      outBone = 'spine';
      outRegion = 'ABDOMEN';
    }
    vox.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone: outBone, region: outRegion });
  };

  // Chunky twisted multi-wrap wool coil around neck (y=147..155) clearing neck and jaw
  for (let y = 147; y <= 155; y += 1) {
    const t = (y - 147) / 8;
    const bulge = Math.sin(t * Math.PI) * 2.0;
    const twist = Math.sin(t * Math.PI * 2) * 0.6;
    const rx = 11.4 + bulge + twist * 0.4;
    const rz = 9.2 + bulge * 0.8;
    const segs = 96;
    for (let i = 0; i < segs; i += 1) {
      const ang = (i / segs) * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      for (let w = 0; w < 3; w += 1) {
        const px = -0.5 + ca * (rx + w * 0.85);
        const pz = -2.0 + sa * (rz + w * 0.85);
        const isOchreBand = y === 149 || y === 153;
        const isOatStripe = y === 151 || y === 152;
        const isSlate = y === 147;
        const col = isSlate
          ? knitBlock(px, y, pz, c.slateBright, c.slateMid, c.slateDark)
          : (isOchreBand
            ? knitBlock(px, y, pz, c.ochreBright, c.ochreMid, c.ochreDark)
            : (isOatStripe
              ? knitBlock(px, y, pz, c.oatBright, c.oatMid, c.oatShade)
              : knitBlock(px, y, pz, c.redBright, c.redMid, c.redDeep)));
        setP(px, y, pz, col, isOatStripe || isSlate ? 'fabric' : 'fur', 'neck', 'NECK');
      }
    }
  }

  // Soft resting base yoke connecting neck coil smoothly down onto upper chest & back (y=142..147)
  for (let y = 142; y <= 147; y += 1) {
    const f = (147 - y) / 5;
    const rx = 12.2 + f * 7.0;
    const rz = 9.6 + f * 3.4;
    for (let i = 0; i < 120; i += 1) {
      const ang = (i / 120) * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      for (let w = 0; w < 2; w += 1) {
        const px = -0.5 + ca * (rx + w);
        const pz = -1.2 + sa * (rz + w);
        // Clear shoulders/arms cleanly at y <= 144
        if (y <= 144 && Math.abs(px) > 15.0 && Math.abs(pz + 1.2) < 9.5) continue;
        // Clear upper chest front/back slope at y <= 144
        if (y === 144 && Math.abs(px) <= 15.0 && pz > -10 && pz < 7) continue;
        if (y <= 143 && Math.abs(px) <= 16.0 && pz > -11 && pz < 8) continue;
        const isEdge = y === 142;
        const col = isEdge
          ? knitBlock(px, y, pz, c.ochreBright, c.ochreMid, c.ochreDark)
          : knitBlock(px, y, pz, c.redBright, c.redMid, c.redDeep);
        setP(px, y, pz, col, 'fur', 'chest', pz >= 0 ? 'CHEST' : 'BACK');
      }
    }
  }

  // Long dramatic front-left wool scarf tail draping down chest & abdomen to mid-hip (y=86..145)
  for (let y = 86; y <= 145; y += 1) {
    const f = (145 - y) / 59;
    const cxTail = -6.0 - Math.sin(f * Math.PI * 0.75) * 2.0;
    const czTail = y >= 116 ? 12.2 : (y >= 99 ? 11.2 : 11.6);
    const bone = y >= 116 ? 'chest' : (y >= 99 ? 'spine' : 'pelvis');
    const isFringe = y <= 91;
    const isStripe = (y >= 95 && y <= 97) || (y >= 110 && y <= 112) || (y >= 126 && y <= 128);
    const isOat = (y >= 102 && y <= 104) || (y >= 118 && y <= 120) || (y >= 134 && y <= 136);

    for (let dx = -3; dx <= 3; dx += 1) {
      if (isFringe && Math.abs(dx) % 2 === 1) continue;
      const isBorder = Math.abs(dx) === 3;
      for (let dz = 0; dz <= 1; dz += 1) {
        const px = cxTail + dx;
        const pz = czTail + dz;
        const col = isFringe || isStripe
          ? knitBlock(px, y, pz, c.ochreBright, c.ochreMid, c.ochreDark)
          : (isOat
            ? knitBlock(px, y, pz, c.oatBright, c.oatMid, c.oatShade)
            : (isBorder
              ? knitBlock(px, y, pz, c.slateBright, c.slateMid, c.slateDark)
              : knitBlock(px, y, pz, c.redBright, c.redMid, c.redDeep)));
        setP(px, y, pz, col, isOat ? 'fabric' : 'fur', bone, bone === 'pelvis' ? 'PELVIS' : (bone === 'spine' ? 'ABDOMEN' : 'CHEST'));
      }
    }
  }

  // Shorter offset back-right scarf tail draping down the upper back (y=112..145)
  for (let y = 112; y <= 145; y += 1) {
    const f = (145 - y) / 33;
    const cxTail = 5.5 + Math.sin(f * Math.PI * 0.8) * 1.6;
    const czTail = y >= 116 ? -13.6 : -12.6;
    const bone = y >= 116 ? 'chest' : 'spine';
    const isFringe = y <= 116;
    const isStripe = (y >= 120 && y <= 122) || (y >= 132 && y <= 134);
    for (let dx = -3; dx <= 3; dx += 1) {
      if (isFringe && Math.abs(dx) % 2 === 1) continue;
      for (let dz = 0; dz <= 1; dz += 1) {
        const px = cxTail + dx;
        const pz = czTail - dz;
        const col = isFringe || isStripe
          ? knitBlock(px, y, pz, c.ochreBright, c.ochreMid, c.ochreDark)
          : (Math.abs(dx) === 3
            ? knitBlock(px, y, pz, c.slateBright, c.slateMid, c.slateDark)
            : knitBlock(px, y, pz, c.redBright, c.redMid, c.redDeep));
        setP(px, y, pz, col, 'fur', bone, 'BACK');
      }
    }
  }

  // Matching knitted winter arm warmers (upperArm.L/R, forearm.L/R)
  for (const side of [-1, 1]) {
    const isL = side < 0;
    const uBone = isL ? 'upperArm.L' : 'upperArm.R';
    const fBone = isL ? 'forearm.L' : 'forearm.R';
    const uReg = isL ? 'UPPER_ARM_L' : 'UPPER_ARM_R';
    const fReg = isL ? 'FOREARM_L' : 'FOREARM_R';
    for (let y = 114; y <= 125; y += 1) {
      const t = (125 - y) / 11;
      const cxU = isL ? (-24.5 - t * 2.0) : (23.5 + t * 2.0);
      const isOchre = y === 115 || y === 124;
      const isOat = y === 119 || y === 120;
      for (let z = -10; z <= 7; z += 1) {
        for (let x = Math.floor(cxU - 9); x <= Math.ceil(cxU + 9); x += 1) {
          if (isL ? x > -23 : x < 22) continue;
          const dx = Math.abs(x - cxU);
          const dz = Math.abs(z + 2.0);
          const d = Math.max(dx / 6.8, dz / 6.8);
          if (d < 1.0 || d > 1.2) continue;
          const col = isOchre
            ? knitBlock(x, y, z, c.ochreBright, c.ochreMid, c.ochreDark)
            : (isOat ? knitBlock(x, y, z, c.oatBright, c.oatMid, c.oatShade) : knitBlock(x, y, z, c.redBright, c.redMid, c.redDeep));
          setP(x, y, z, col, isOat ? 'fabric' : 'fur', uBone, uReg);
        }
      }
    }
    const cxF = isL ? -29.0 : 28.0;
    for (let y = 102; y <= 109; y += 1) {
      const isOchre = y === 103 || y === 108;
      for (let z = -7; z <= 8; z += 1) {
        for (let x = Math.floor(cxF - 7); x <= Math.ceil(cxF + 7); x += 1) {
          const dx = Math.abs(x - cxF);
          const dz = Math.abs(z - 0.5);
          const d = Math.max(dx / 5.5, dz / 5.8);
          if (d < 1.0 || d > 1.22) continue;
          const col = isOchre
            ? knitBlock(x, y, z, c.ochreBright, c.ochreMid, c.ochreDark)
            : knitBlock(x, y, z, c.redBright, c.redMid, c.redDeep);
          setP(x, y, z, col, 'fur', fBone, fReg);
        }
      }
    }
  }

  const byBone = new Map();
  for (const item of vox.values()) {
    if (!byBone.has(item.bone)) byBone.set(item.bone, []);
    byBone.get(item.bone).push(item);
  }

  return {
    dyePalette,
    voxels: [...vox.values()],
    wearable: {
      id: WOOL_ID,
      name: WOOL_ID,
      voxelSizeMeters: VOX_M,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: 3,
      occludesBodyRegions: [],
      wearableParts: [...byBone.entries()].map(([bone, voxels]) => ({ bone, voxels })),
    },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { dyePalette, voxels, wearable } = assembleLongWoolScarf(o);
  if (o.mode === 'wearable') return wearable;

  const lodLevel = o.lodLevel ?? o.lod ?? 0;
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

  const vg = new VoxelCraftGrid(hiX - loX + 3, hiY - loY + 3, hiZ - loZ + 3, {
    voxelSizeMeters: VOX_M,
    materialKeys: WOOL_MATS,
  });
  const mLookup = { fabric: 1, fur: 2 };
  for (const v of voxels) {
    vg.set(v.x - loX + 1, v.y - loY + 1, v.z - loZ + 1, v.color, mLookup[v.material] || 1);
  }

  const handle = buildCraftAssetHandle(WOOL_ID, vg, {
    lodLevel,
    id: WOOL_ID,
    entryId: WOOL_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlot: 'outer_top',
    layer: 3,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  });

  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats.drawCalls },
    wearable,
    grid: vg,
    materialKeys: WOOL_MATS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
