/**
 * @file src/content/packs/wardrobe/wave15a_v2/c11_wdb_lizardfolk_fishskin_jerkin.js
 * Wave-27E Hero Wearable V3 (upper_outfit / outer_top, L2): Lizardfolk Fishskin Jerkin.
 * Sleeveless iridescent teal-emerald fishscale jerkin with glazed shell-bead laced V-neck,
 * woven reed sash, timber hem binding, and scalloped dorsal-fin shoulder guards.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const JERKIN_ID = 'c11_wdb_lizardfolk_fishskin_jerkin';
const UNIT = 0.01;
const FISH_MATS = Object.freeze(['scale', 'fabric', 'timber', 'glaze']);
const USED_BONES = Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: JERKIN_ID,
  entryId: JERKIN_ID,
  label: 'Lizardfolk Fishskin Jerkin',
  labelZh: '蜥蜴人鱼皮鳞甲背心',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.022,
  clearanceM: 0.022,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: UNIT,
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: USED_BONES,
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  occludesBodyRegions: Object.freeze([]),
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

const clampByte = (n) => (n < 0 ? 0 : n > 255 ? 255 : Math.round(n));
const scaleColor = (c, f) => (
  (clampByte(((c >> 16) & 255) * f) << 16)
  | (clampByte(((c >> 8) & 255) * f) << 8)
  | clampByte((c & 255) * f)
);

function scaleShadeAt(x, y, z) {
  const bx = Math.floor(x / 2);
  const by = Math.floor(y / 2);
  const bz = Math.floor(z / 2);
  const n = ((bx * 11 + by * 23 + bz * 7) & 3);
  return 0.86 + n * 0.09;
}

function fishskinColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const teal = normalizeHexNumber(s.primary, 0x266a64);
  const jade = normalizeHexNumber(s.secondary, 0x4ca488);
  const reed = normalizeHexNumber(s.accent, 0xb89f68);
  const bark = normalizeHexNumber(s.metal, 0x4b3828);
  return {
    primary: hexNumberToString(teal),
    secondary: hexNumberToString(jade),
    accent: hexNumberToString(reed),
    metal: hexNumberToString(0xe6dec6),
    raw: { teal, tealDark: scaleColor(teal, 0.7), jade, reed, bark, shell: 0xe6dec6 },
  };
}

function generateJerkinVoxels(pal) {
  const map = new Map();
  const plot = (x, y, z, col, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    map.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: scaleColor(col, scaleShadeAt(ix, iy, iz)),
      material,
      bone,
      region,
    });
  };

  const cx = -0.5;
  const cz = -1.0;

  // Polar angular scan for sleeveless fishskin jerkin (y=89..147)
  let y = 94;
  while (y <= 147) {
    let wR = 19.6;
    let dR = 11.8;
    if (y <= 98) {
      wR = 20.6 + (98 - y) * 0.14;
      dR = 12.8 + (98 - y) * 0.12;
    } else if (y <= 115) {
      wR = 19.6 + ((y - 98) / 17) * 1.8;
      dR = 12.4 + ((y - 98) / 17) * 1.4;
    } else if (y <= 139) {
      const u = (y - 115) / 24;
      wR = 21.8 + Math.sin(u * Math.PI) * 1.0;
      dR = 14.0 + Math.sin(u * Math.PI) * 0.8;
    } else {
      const u = (y - 139) / 8;
      wR = 21.0 - u * 5.8;
      dR = 13.2 - u * 2.8;
    }

    const bone = y <= 115 ? 'spine' : 'chest';
    const samples = 156;
    for (let k = 0; k < samples; k += 1) {
      const ang = (k / samples) * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);

      // Deep V-neck opening on front (+Z)
      if (sa > 0.55 && y > 128 && Math.abs(ca) < (y - 126) * 0.045) continue;
      // Clear upper shoulder/neck edge
      if (y >= 141 && y <= 147 && Math.abs(ca) * wR < 17.5 && sa * dR >= -8 && sa * dR <= 5) continue;
      // Wide sleeveless armholes
      if (y >= 115 && y <= 144 && Math.abs(ca) * wR > 15.8 && sa * dR >= -10 && sa * dR <= 7) continue;

      for (let layer = 0; layer < 2; layer += 1) {
        const px = cx + ca * (wR - layer * 0.9);
        const pz = cz + sa * (dR - layer * 0.9);
        if (y >= 130 && y <= 138 && px <= -18.5 && pz >= 5.5 && pz <= 6.5) continue;
        const reg = bone === 'chest' ? (pz < -1 ? 'BACK' : 'CHEST') : 'ABDOMEN';

        const isSash = Math.abs((y - 112) - (px - cx) * 0.52) <= 2.2;
        const isLace = sa > 0.65 && y >= 118 && y <= 130 && Math.abs(px - cx) <= 2.2 && y % 3 === 0;
        const isBeads = y === 142 || y === 143;
        const isHem = y <= 92;
        const shimmer = ((Math.round(px) + y * 2) & 3) === 0;

        if (isLace || (isBeads && k % 6 === 0)) {
          plot(px, y, pz, pal.raw.shell, 'glaze', bone, reg);
        } else if (isSash) {
          plot(px, y, pz, pal.raw.reed, 'fabric', bone, reg);
        } else if (isHem) {
          plot(px, y, pz, pal.raw.bark, 'timber', bone, reg);
        } else {
          const base = shimmer ? pal.raw.jade : (sa < -0.25 ? pal.raw.tealDark : pal.raw.teal);
          plot(px, y, pz, base, 'scale', bone, reg);
        }
      }
    }
    y += 1;
  }

  // Scalloped dorsal-fin scale shoulder caps crowning left & right deltoids
  for (const sgn of [-1, 1]) {
    const tag = sgn < 0 ? 'L' : 'R';
    for (let k = 0; k <= 7; k += 1) {
      const fx = Math.round(cx + sgn * (15 + k * 0.9));
      const fyBase = 146 + Math.round(Math.sin((k / 7) * Math.PI) * 2.2);
      for (let dz = -5; dz <= 4; dz += 1) {
        const fz = Math.round(cz + dz);
        const crest = Math.round((1 - (dz / 5.5) ** 2) * 2.2);
        for (let dy = -1; dy <= crest; dy += 1) {
          const py = fyBase + dy;
          const isBoneRidge = dy === crest && Math.abs(dz) <= 1;
          const col = isBoneRidge ? pal.raw.shell : (dy === crest ? pal.raw.jade : pal.raw.tealDark);
          const mat = isBoneRidge ? 'glaze' : 'scale';
          const bone = k <= 2 ? 'chest' : `shoulder.${tag}`;
          const reg = k <= 2 ? (fz < -1 ? 'BACK' : 'CHEST') : `UPPER_ARM_${tag}`;
          plot(fx, py, fz, col, mat, bone, reg);
        }
      }
    }
    // Anchor shoulder cap to front & back torso rim cleanly outside armhole
    for (let ay = 141; ay <= 145; ay += 1) {
      plot(cx + sgn * 15, ay, 6, pal.raw.tealDark, 'scale', 'chest', 'CHEST');
      plot(cx + sgn * 15, ay, -9, pal.raw.tealDark, 'scale', 'chest', 'BACK');
    }

    // Matching reed-and-fishskin hunter armlet (upperArm) and wrist bracer (forearm)
    const ucx = sgn < 0 ? -24.5 : 23.5;
    for (let ay = 123; ay <= 127; ay += 1) {
      const rim = ay === 123 || ay === 127;
      for (let s = 0; s < 36; s += 1) {
        const a = (s / 36) * Math.PI * 2;
        const px = Math.round(ucx + Math.cos(a) * 7.8);
        const pz = Math.round(-2.0 + Math.sin(a) * 7.6);
        if (sgn < 0 && px > -21) continue;
        if (sgn > 0 && px < 20) continue;
        plot(px, ay, pz, rim ? pal.raw.reed : pal.raw.teal, rim ? 'fabric' : 'scale', `upperArm.${tag}`, `UPPER_ARM_${tag}`);
      }
    }
    const fcx = sgn < 0 ? -28.5 : 27.5;
    for (let ay = 100; ay <= 107; ay += 1) {
      const rim = ay === 100 || ay === 107;
      for (let s = 0; s < 36; s += 1) {
        const a = (s / 36) * Math.PI * 2;
        const px = Math.round(fcx + Math.cos(a) * 6.8);
        const pz = Math.round(0.2 + Math.sin(a) * 7.2);
        plot(px, ay, pz, rim ? pal.raw.bark : pal.raw.jade, rim ? 'timber' : 'scale', `forearm.${tag}`, `FOREARM_${tag}`);
      }
    }
  }

  return Array.from(map.values());
}

function makeWearable(pal) {
  const all = generateJerkinVoxels(pal);
  const parts = [];
  for (const b of USED_BONES) {
    const vx = all.filter((v) => v.bone === b);
    if (vx.length > 0) parts.push({ bone: b, voxels: vx });
  }
  return {
    id: JERKIN_ID,
    name: JERKIN_ID,
    voxelSizeMeters: UNIT,
    hostSlot: 'upper_outfit',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'outer_top',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: parts,
  };
}

function fillGrid(voxels, lodLevel) {
  const lut = new Map(FISH_MATS.map((m, i) => [m, i + 1]));
  const div = lodLevel >= 1 ? 2 : 1;
  let xs = [Infinity, -Infinity];
  let ys = [Infinity, -Infinity];
  let zs = [Infinity, -Infinity];
  for (const v of voxels) {
    if (v.x < xs[0]) xs[0] = v.x; if (v.x > xs[1]) xs[1] = v.x;
    if (v.y < ys[0]) ys[0] = v.y; if (v.y > ys[1]) ys[1] = v.y;
    if (v.z < zs[0]) zs[0] = v.z; if (v.z > zs[1]) zs[1] = v.z;
  }
  const g = new VoxelCraftGrid(
    Math.max(2, Math.floor((xs[1] - xs[0]) / div) + 3),
    Math.max(2, Math.floor((ys[1] - ys[0]) / div) + 3),
    Math.max(2, Math.floor((zs[1] - zs[0]) / div) + 3),
    { voxelSizeMeters: UNIT * div, materialKeys: FISH_MATS },
  );
  for (const v of voxels) {
    g.set(
      Math.floor((v.x - xs[0]) / div) + 1,
      Math.floor((v.y - ys[0]) / div) + 1,
      Math.floor((v.z - zs[0]) / div) + 1,
      v.color,
      lut.get(v.material) || 1,
    );
  }
  return g;
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = fishskinColors(cfg);
  const wearable = makeWearable(pal);
  if (cfg.mode === 'wearable') return wearable;

  const lod = (cfg.lodLevel ?? cfg.lod ?? 0) >= 1 ? 1 : 0;
  const flat = wearable.wearableParts.flatMap((p) => p.voxels);
  const grid = fillGrid(flat, lod);
  const handle = buildCraftAssetHandle(JERKIN_ID, grid, {
    lodLevel: lod,
    id: JERKIN_ID,
    entryId: JERKIN_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: 0.022,
    clearanceM: 0.022,
    optTier: 'G-OPT1',
    hasSplitSkirt: false,
    materialId: 'scale',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  });

  return {
    ...handle,
    stats: {
      ...handle.stats,
      drawBatches: handle.stats?.drawBatches ?? handle.stats?.drawCalls ?? FISH_MATS.length,
    },
    wearable,
    grid,
    materialKeys: FISH_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
