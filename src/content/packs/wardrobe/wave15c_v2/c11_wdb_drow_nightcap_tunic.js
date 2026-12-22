/**
 * @file src/content/packs/wardrobe/wave15c_v2/c11_wdb_drow_nightcap_tunic.js
 * Wave-15C V2 Handcrafted Upper Outfit (G-OPT1, L2): Drow Nightcap Lounge Tunic.
 * Underdark twilight-violet spider-silk tunic with resting back cowl-hood, silver-cyan
 * gossamer web piping, asymmetrical pointed hem, and relaxed banded sleeves.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  makeScaledPaint,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const DROW_ID = 'c11_wdb_drow_nightcap_tunic';
const VOX = 0.01;
const GAP = 0.022;
const MATS = Object.freeze(['silk', 'fabric', 'forged_metal', 'emissive_rune']);
const PROTECT = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: DROW_ID,
  entryId: DROW_ID,
  label: 'Drow Nightcap Lounge Tunic',
  labelZh: '卓尔夜帽轻绒居家衫',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: PROTECT,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function underdarkPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const plum = normalizeHexNumber(s.primary, 0x35244d);
  const dusk = normalizeHexNumber(s.secondary, 0x583c7a);
  const glowCyan = normalizeHexNumber(s.accent, 0x7ae2eb);
  const silver = normalizeHexNumber(s.metal, 0xc8d2de);
  return {
    primary: hexNumberToString(plum),
    secondary: hexNumberToString(dusk),
    accent: hexNumberToString(glowCyan),
    metal: hexNumberToString(silver),
    leather: hexNumberToString(scaleLinearHex(plum, 0.54)),
    v: { plum, plumDk: scaleLinearHex(plum, 0.56), dusk, glowCyan, silver },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = underdarkPalette(o);

  const vg = new VoxelCraftGrid(78, 62, 48, { voxelSizeMeters: VOX, materialKeys: MATS });
  const cPlum = makeScaledPaint('silk', pal.v.plum, VOX, { blendBase: 0.44 });
  const cPlumDk = makeScaledPaint('silk', pal.v.plumDk, VOX, { blendBase: 0.50 });
  const cDusk = makeScaledPaint('silk', pal.v.dusk, VOX, { blendBase: 0.40 });
  const cCyan = makeScaledPaint('glaze', pal.v.glowCyan, VOX, { blendBase: 0.24 });
  const cSilv = makeScaledPaint('metal', pal.v.silver, VOX, { blendBase: 0.24 });

  const cx = 39;
  const cz = 24;
  const mark = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 76 && iy >= 2 && iy < 60 && iz >= 2 && iz < 46) vg.set(ix, iy, iz, col, m);
  };

  // Relaxed Underdark spider-silk tunic (y=6..54, rx>=18.2, rz>=14.2 -> 0 penetration at 1.14)
  for (let y = 6; y <= 54; y += 1) {
    let rx = 18.4;
    let rz = 14.2;
    if (y <= 18) {
      const f = (18 - y) / 12;
      rx = 18.4 + f * 3.0;
      rz = 14.2 + f * 2.2;
    } else if (y <= 47) {
      const f = (y - 18) / 29;
      rx = 18.4 + f * 1.8;
      rz = 14.2 + f * 1.2;
    } else {
      const f = (y - 47) / 7;
      rx = 20.2 * (1 - f * 0.42);
      rz = 15.4 * (1 - f * 0.34);
    }

    const wall = 2.3;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qi = (dx / Math.max(4, rx - wall)) ** 2 + (dz / Math.max(4, rz - wall)) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;

        // Asymmetric diagonal hemline dipping lower on the left (-X)
        const asymFloor = 8 + Math.round((dx / rx) * 3.5);
        if (y < asymFloor) continue;

        // Open relaxed scoop neck on front
        if (y >= 49 && dz > 3 && Math.abs(dx) < 5.5) continue;

        const isHemPipe = y <= asymFloor + 1;
        const isSash = y >= 21 && y <= 24;
        const isWebVein = dz > 4 && y >= 26 && y <= 46 && (Math.abs(dx) === Math.abs(y - 36) || Math.abs(dx) === 0);

        if (isHemPipe) {
          mark(x, y, z, cCyan(x, y, z), 4);
        } else if (isSash) {
          const brooch = dz > 6 && Math.abs(dx) <= 2;
          mark(x, y, z, brooch ? cSilv(x, y, z) : cDusk(x, y, z), brooch ? 3 : 2);
        } else if (isWebVein) {
          mark(x, y, z, cSilv(x, y, z), 3);
        } else {
          mark(x, y, z, dz < 0 ? cPlumDk(x, y, z) : cPlum(x, y, z), 1);
        }
      }
    }
  }

  // Resting nightcap cowl-hood draped behind upper back & nape (-Z, y=38..54)
  for (let y = 38; y <= 54; y += 1) {
    const f = (54 - y) / 16;
    const hw = 10.5 * (1 - f * 0.45);
    const zPos = cz - 14.5 - Math.sin(f * Math.PI) * 4.8;
    for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx += 1) {
      const edge = Math.abs(Math.abs(dx) - hw) <= 1.2 || y === 38;
      for (let t = 0; t <= 1; t += 1) {
        mark(cx + dx, y, zPos + t, edge ? cCyan(cx + dx, y, zPos + t) : cDusk(cx + dx, y, zPos + t), edge ? 4 : 1);
      }
    }
  }

  // Carve genuine open armhole apertures through torso flank walls aligned with sleeve bores
  for (const side of [-1, 1]) {
    for (let y = 41; y <= 52; y += 1) {
      for (let z = cz - 6; z <= cz + 6; z += 1) {
        const dy = (y - 46.5) / 3.8;
        const dz = (z - cz) / 4.0;
        if (dy * dy + dz * dz > 1.0) continue;
        for (let xOff = 13; xOff <= 23; xOff += 1) {
          const gx = cx + side * xOff;
          if (vg.inBounds(gx, y, z)) vg.clear(gx, y, z);
        }
      }
    }
  }

  // Relaxed mid-forearm twilight sleeves with glowing spider-silk piping
  for (const side of [-1, 1]) {
    for (let s = 0; s <= 22; s += 1) {
      const f = s / 22;
      const sx = cx + side * (18.8 + f * 13.5);
      const sy = 46.5 - f * 16.5;
      const sz = cz + f * 2.2;
      const r = 5.3 + f * 0.8;
      for (let a = 0; a < 50; a += 1) {
        const ang = (a / 50) * Math.PI * 2;
        const px = sx + side * Math.cos(ang) * r * 0.62;
        const py = sy + Math.cos(ang) * r * 0.78;
        const pz = sz + Math.sin(ang) * r;
        const isCuff = s >= 20;
        const isDuskBand = s >= 16 && s < 20;
        mark(px, py, pz, isCuff ? cCyan(px, py, pz) : (isDuskBand ? cDusk(px, py, pz) : cPlum(px, py, pz)), isCuff ? 4 : 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(DROW_ID, vg, {
    lodLevel: lod,
    id: DROW_ID,
    entryId: DROW_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 2,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
