/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_wda_hlf_checkered_overalls.js
 * Wave-27B Hero Wearable v3 (lower_outfit / outer_bottom, L2): Halfling Checkered Cotton Dungarees.
 * Short-legged green-and-brown gingham checkered cotton trousers with rolled cream cuffs,
 * walnut knee patches, compact front waist-bib pocket, and brass button clasps.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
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

const OVERALLS_ID = 'c11_wda_hlf_checkered_overalls';
const SCALE = 0.01;
const MAT_LIST = Object.freeze(['fabric', 'silk', 'brass']);
const KEEP_REGIONS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  id: OVERALLS_ID,
  entryId: OVERALLS_ID,
  label: 'Halfling Checkered Cotton Dungarees',
  labelZh: '半身人背带裤',
  hostSlot: 'lower_outfit',
  slot: 'lower_outfit',
  mountSlot: 'outer_bottom',
  mountSlots: Object.freeze(['outer_bottom']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.024,
  clearanceM: 0.024,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: SCALE,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'thigh.L', 'thigh.R', 'shin.L', 'shin.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R']),
  preserveMask: KEEP_REGIONS,
  occludesBodyRegions: Object.freeze([]),
  declaredOpenings: Object.freeze(['waist', 'hem.L', 'hem.R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveDungareeColors(opt) {
  const s = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const moss = normalizeHexNumber(s.primary, 0x456b46);
  const bark = normalizeHexNumber(s.secondary, 0x6b4c32);
  const cream = normalizeHexNumber(s.accent, 0xdcd4ba);
  const brass = normalizeHexNumber(s.metal, 0xcc9e42);
  const walnut = 0x4f3420;
  return {
    primary: hexNumberToString(moss),
    secondary: hexNumberToString(bark),
    accent: hexNumberToString(cream),
    metal: hexNumberToString(brass),
    moss,
    mossLit: scaleLinearHex(moss, 1.2),
    mossDark: scaleLinearHex(moss, 0.72),
    bark,
    barkLit: scaleLinearHex(bark, 1.18),
    barkDark: scaleLinearHex(bark, 0.74),
    cream,
    creamShade: scaleLinearHex(cream, 0.85),
    walnut,
    walnutDark: scaleLinearHex(walnut, 0.72),
    brass,
    brassLit: scaleLinearHex(brass, 1.2),
    brassDark: scaleLinearHex(brass, 0.74),
  };
}

function ginghamColor(pal, x, y) {
  const gx = Math.floor((x + 40) / 3) & 1;
  const gy = Math.floor(y / 3) & 1;
  if (gx && gy) return ((x ^ y) & 2) ? pal.moss : pal.mossLit;
  if (!gx && !gy) return ((x + y) & 2) ? pal.bark : pal.barkLit;
  return ((x >> 1) & 1) ? pal.mossDark : pal.cream;
}

function constructOveralls(pal) {
  const out = new Map();
  const cx = -0.5;
  const cz = -1.0;

  const setVox = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if ((bone === 'thigh.L' || bone === 'thigh.R') && iy >= 85 && iz >= 6 && Math.abs(ix) <= 2) return;
    if (bone === 'pelvis' && iy <= 92 && iz >= 7 && Math.abs(ix) >= 6 && Math.abs(ix) <= 15) return;
    out.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  // Bifurcated trouser legs (y=32..88) with rolled cream cuffs at mid-calf & walnut knee patches
  const legSpecs = [
    { side: -1, xBase: -11.5, thighBone: 'thigh.L', thighReg: 'THIGH_L', shinBone: 'shin.L', shinReg: 'SHIN_L' },
    { side: 1, xBase: 10.5, thighBone: 'thigh.R', thighReg: 'THIGH_R', shinBone: 'shin.R', shinReg: 'SHIN_R' },
  ];

  for (const leg of legSpecs) {
    for (let y = 32; y <= 88; y += 1) {
      const isShin = y <= 44;
      const bone = isShin ? leg.shinBone : leg.thighBone;
      const region = isShin ? leg.shinReg : leg.thighReg;
      const cuff = y <= 35;
      const kneePatch = y >= 43 && y <= 55;
      let rx, rz, legX, legZ;
      if (isShin) {
        const u = (y - 32) / 12;
        rx = 8.0;
        rz = 8.2;
        legX = leg.xBase;
        legZ = -3.4 + u * 4.4;
      } else {
        const t = (y - 45) / 43;
        const innerLim = Math.max(0.2, (leg.side < 0 ? 6.4 : 4.8) - t * 6.0);
        const outerLim = 19.2;
        legX = leg.side < 0 ? -(outerLim + innerLim) * 0.5 : (outerLim + innerLim) * 0.5;
        rx = (outerLim - innerLim) * 0.5 + 0.8;
        const zMin = -12.2 - t * 1.4;
        const zMax = 9.4 + t * 2.2;
        legZ = (zMin + zMax) * 0.5;
        rz = (zMax - zMin) * 0.5;
      }
      const steps = isShin ? 96 : 168;

      for (let i = 0; i < steps; i += 1) {
        const ang = (i / steps) * Math.PI * 2;
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        const sx = isShin ? ca : Math.sign(ca) * Math.pow(Math.abs(ca), 0.6);
        const sz = isShin ? sa : Math.sign(sa) * Math.pow(Math.abs(sa), 0.6);
        const px = legX + sx * rx;
        const pz = legZ + sz * rz;
        let ix = Math.round(px);

        // Keep strict left/right separation so thighs never touch across centerline below pelvis
        if (leg.side < 0 && ix >= -1) continue;
        if (leg.side > 0 && ix <= 0) continue;

        let col;
        let mat = 'fabric';
        if (cuff) {
          col = (y === 32 || y === 35) ? pal.creamShade : pal.cream;
          mat = 'silk';
        } else if (kneePatch && sa > 0.48 && Math.abs(ca) < 0.7) {
          const stitch = (y === 43 || y === 55 || Math.abs(ca) > 0.6);
          col = stitch ? pal.walnutDark : pal.walnut;
          mat = 'fabric';
        } else {
          col = ginghamColor(pal, ix, y);
          mat = 'fabric';
        }
        setVox(ix, y, pz, col, mat, bone, region);
        // Inner wall on upper thighs for clean join at pelvis
        if (y >= 84 && y < 87) {
          setVox(ix, y, legZ + sz * (rz - 0.8), pal.mossDark, 'fabric', bone, region);
        }
      }
    }
  }

  // Pelvis hip wrap / waistband joining both trouser legs cleanly (y=88..98)
  for (let y = 88; y <= 98; y += 1) {
    const isBand = y >= 94;
    const rx = 21.4;
    const rz = 13.8;
    const steps = 224;
    for (let i = 0; i < steps; i += 1) {
      const ang = (i / steps) * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const sx = Math.sign(ca) * Math.pow(Math.abs(ca), 0.78);
      const sz = Math.sign(sa) * Math.pow(Math.abs(sa), 0.78);
      const px = cx + sx * rx;
      const pz = cz + sz * rz;
      const ix = Math.round(px);
      const b = y >= 90 ? 'pelvis' : (ix < 0 ? 'thigh.L' : 'thigh.R');
      const r = y >= 90 ? 'PELVIS' : (ix < 0 ? 'THIGH_L' : 'THIGH_R');
      const beltLoop = isBand && (i % 22 === 0);
      const col = beltLoop ? pal.walnutDark : (isBand ? pal.walnut : ginghamColor(pal, ix, y));
      setVox(px, y, pz, col, 'fabric', b, r);
      setVox(cx + sx * (rx - 1.0), y, cz + sz * (rz - 1.0), pal.mossDark, 'fabric', b, r);
    }
    if (y >= 90) {
      const fz = Math.round(cz + rz);
      const bz = Math.round(cz - rz);
      const wCol = isBand ? pal.walnut : pal.moss;
      setVox(-1, y, fz, wCol, 'fabric', 'pelvis', 'PELVIS');
      setVox(0, y, fz, wCol, 'fabric', 'pelvis', 'PELVIS');
      setVox(-1, y, bz, wCol, 'fabric', 'pelvis', 'PELVIS');
      setVox(0, y, bz, wCol, 'fabric', 'pelvis', 'PELVIS');
    }
  }

  // Compact front waist-bib & gardening pouch pocket on lower spine (y=99..109)
  // Stays cleanly forward of spine Z<=8 so raise/step/stride remain 0-clip
  for (let y = 99; y <= 109; y += 1) {
    const hw = 8;
    const frontZ = 9.5;
    for (let dx = -hw; dx <= hw; dx += 1) {
      const ix = Math.round(cx + dx);
      const isClasp = y >= 106 && Math.abs(Math.abs(dx) - 5.5) <= 1.2;
      const isPocket = y >= 100 && y <= 105 && Math.abs(dx) <= 4;
      const isRim = y === 109 || Math.abs(dx) === hw;
      let col;
      let mat = 'fabric';
      if (isClasp) {
        col = (y === 108) ? pal.brassLit : (y === 106 ? pal.brassDark : pal.brass);
        mat = 'brass';
      } else if (isPocket) {
        col = (y === 105 || Math.abs(dx) === 4) ? pal.walnutDark : pal.walnut;
        mat = 'fabric';
      } else if (isRim) {
        col = pal.walnut;
        mat = 'fabric';
      } else {
        col = ginghamColor(pal, ix, y);
      }
      setVox(ix, y, frontZ + 1, col, mat, 'pelvis', 'PELVIS');
      setVox(ix, y, frontZ, pal.mossDark, 'fabric', 'pelvis', 'PELVIS');
    }
  }

  // Short rear suspender anchor patch (y=99..106) flush with rear waistband
  for (let y = 99; y <= 106; y += 1) {
    const hw = Math.round(7 - (y - 99) * 0.35);
    const backZ = -14.6;
    for (let dx = -hw; dx <= hw; dx += 1) {
      const ix = Math.round(cx + dx);
      const isTrim = y === 106 || Math.abs(dx) === hw;
      const col = isTrim ? pal.walnut : ginghamColor(pal, ix, y);
      setVox(ix, y, backZ, col, 'fabric', 'pelvis', 'PELVIS');
      setVox(ix, y, backZ + 1, pal.mossDark, 'fabric', 'pelvis', 'PELVIS');
    }
  }

  return [...out.values()];
}

function asWearable(opt) {
  const pal = resolveDungareeColors(opt);
  const vox = constructOveralls(pal);
  const map = new Map();
  for (const v of vox) {
    if (!map.has(v.bone)) map.set(v.bone, []);
    map.get(v.bone).push(v);
  }
  return {
    id: OVERALLS_ID,
    name: 'Halfling Checkered Cotton Dungarees',
    voxelSizeMeters: SCALE,
    hostSlot: 'lower_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_bottom',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [...map.entries()].map(([bone, voxels]) => ({ bone, voxels })),
  };
}

function toCraftGrid(vox, lod) {
  let ax = Infinity, ay = Infinity, az = Infinity;
  let bx = -Infinity, by = -Infinity, bz = -Infinity;
  for (const v of vox) {
    if (v.x < ax) ax = v.x;
    if (v.y < ay) ay = v.y;
    if (v.z < az) az = v.z;
    if (v.x > bx) bx = v.x;
    if (v.y > by) by = v.y;
    if (v.z > bz) bz = v.z;
  }
  const vg = new VoxelCraftGrid(bx - ax + 3, by - ay + 3, bz - az + 3, {
    voxelSizeMeters: SCALE,
    materialKeys: MAT_LIST,
  });
  for (const v of vox) {
    if (lod >= 1 && (v.y & 1)) continue;
    const mi = MAT_LIST.indexOf(v.material) + 1;
    vg.set(v.x - ax + 1, v.y - ay + 1, v.z - az + 1, v.color, mi > 0 ? mi : 1);
  }
  return vg;
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const wearable = asWearable(cfg);
  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = (cfg.lodLevel ?? cfg.lod ?? 0) >= 1 ? 1 : 0;
  const flat = wearable.wearableParts.flatMap((p) => p.voxels);
  const grid = toCraftGrid(flat, lodLevel);
  const pal = resolveDungareeColors(cfg);
  const garmentMeta = { ...ASSET_ENTRY, voxelSizeMeters: SCALE };
  const handle = buildCraftAssetHandle(OVERALLS_ID, grid, {
    lodLevel,
    id: OVERALLS_ID,
    entryId: OVERALLS_ID,
    slot: 'lower_outfit',
    hostSlot: 'lower_outfit',
    mountSlots: ['outer_bottom'],
    layer: 2,
    shellOffsetMeters: 0.024,
    clearanceM: 0.024,
    optTier: 'G-OPT1',
    materialId: 'fabric',
    garmentMeta,
  });
  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MAT_LIST,
    dyePalette: pal,
    garmentMeta,
    meta: garmentMeta,
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
