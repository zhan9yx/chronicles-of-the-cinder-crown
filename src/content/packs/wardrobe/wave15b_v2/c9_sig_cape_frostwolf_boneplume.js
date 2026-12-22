/**
 * @file src/content/packs/wardrobe/wave15b_v2/c9_sig_cape_frostwolf_boneplume.js
 * Wave-15B V2 Handcrafted Cloak (G-OPT13, L4): Frostwolf Boneplume Cape.
 * Savage slate-grey winter wolf pelt cape crowned with curved ivory bone fangs, shoulder plume spikes, and jagged fur hem.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const WOLF_ID = 'c9_sig_cape_frostwolf_boneplume';
const U = 0.01;
const OFF = 0.064;
const MATS = Object.freeze(['fur', 'bone', 'feather', 'leather']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const WOLF_CLOTH = Object.freeze([
  Object.freeze({
    id: 'frostwolf_pelt_tail',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([0, -0.01, -0.095]),
    widthM: 0.50,
    heightM: 0.60,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 10]),
    thicknessM: 0.02,
    minClearanceM: 0.058,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['torso', 'pelvis']),
    stiffness: 0.76,
    damping: 0.26,
    windDrag: 0.36,
    materialId: 'fur',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: WOLF_ID,
  entryId: WOLF_ID,
  label: 'Frostwolf Boneplume Cape',
  labelZh: '霜狼骨羽披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: U,
  materialId: 'fur',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck_window', 'front_open', 'hem_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: WOLF_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const pelt = normalizeHexNumber(dp.primary, 0x56606e);
  const bone = normalizeHexNumber(dp.secondary, 0xd4cfc2);
  const frost = normalizeHexNumber(dp.accent, 0xa8bac9);
  const leather = normalizeHexNumber(dp.leather, 0x3b2c23);

  const pal = {
    primary: hexNumberToString(pelt),
    secondary: hexNumberToString(bone),
    accent: hexNumberToString(frost),
    metal: hexNumberToString(0x8894a2),
    leather: hexNumberToString(leather),
  };

  const vg = new VoxelCraftGrid(64, 70, 42, { voxelSizeMeters: U, materialKeys: MATS });
  const cPelt = makeScaledPaint('fur', pelt, U, { blendBase: 0.42 });
  const cPeltD = makeScaledPaint('fur', scaleLinearHex(pelt, 0.62), U, { blendBase: 0.46 });
  const cFrost = makeScaledPaint('fur', frost, U, { blendBase: 0.36 });
  const cBone = makeScaledPaint('timber', bone, U, { blendBase: 0.26 });
  const cHide = makeScaledPaint('timber', leather, U, { blendBase: 0.42 });

  const cx = 32;
  const cz = 22;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 62 && iy >= 2 && iy < 68 && iz >= 2 && iz < 40) vg.set(ix, iy, iz, col, m);
  };

  // Jagged wolf-pelt back cloak with central dorsal ridge (y=5..54)
  for (let y = 5; y <= 54; y += 1) {
    const f = (54 - y) / 49;
    const halfW = 19.5 + f * 6.5;
    const zBack = cz - 10.5 - f * 5.2;
    for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx += 1) {
      const nx = dx / Math.max(1, halfW);
      const toothFloor = 5 + Math.abs(Math.sin(nx * Math.PI * 5.5)) * 7.5;
      if (y < toothFloor) continue;

      const zArch = zBack + nx * nx * 9.0;
      const dorsal = Math.max(0, 1.8 - Math.abs(dx) * 0.4);
      for (let t = 0; t < 3; t += 1) {
        const px = cx + dx;
        const pz = zArch - dorsal - t * 0.9;
        const isManeStreak = Math.abs(dx) <= 4.0 && (y % 3 !== 0);
        const isEdgeFrost = Math.abs(nx) > 0.78 || y < toothFloor + 3;
        const col = isEdgeFrost ? cFrost(px, y, pz) : (isManeStreak ? cPeltD(px, y, pz) : cPelt(px, y, pz));
        put(px, y, pz, col, 1);
      }
    }
  }

  // Thick shaggy shoulder ruff collar wrapping forward to bone-clasp throat strap (y=48..59)
  for (let y = 48; y <= 59; y += 1) {
    const f = (y - 48) / 11;
    const rx = 23.0 - f * 6.5;
    const rz = 14.5 - f * 3.0;
    const steps = Math.ceil((Math.PI * 2) / (0.35 / rx));
    for (let i = 0; i < steps; i += 1) {
      const th = (i / steps) * Math.PI * 2;
      const ca = Math.cos(th);
      const sa = Math.sin(th);
      if (sa > 0.5 && y < 52 && Math.abs(ca) < 0.4) continue;
      for (let t = 0; t < 3; t += 1) {
        const px = cx + ca * (rx - t * 0.9);
        const pz = cz + sa * (rz - t * 0.9);
        const isStrap = sa > 0.65 && y >= 52 && y <= 55;
        const isClasp = isStrap && Math.abs(ca) < 0.18;
        put(px, y, pz, isClasp ? cBone(px, y, pz) : (isStrap ? cHide(px, y, pz) : cFrost(px, y, pz)), isClasp ? 2 : isStrap ? 4 : 1);
      }
    }
  }

  // Sculpted twin curved frostwolf bone trophies + ivory feather plumes anchored solidly on shoulder pads
  for (const sgn of [-1, 1]) {
    // Solid leather-and-fur shoulder trophy mount pad bridging collar to bone & feathers
    for (let dy = 50; dy <= 55; dy += 1) {
      for (let dx = 12; dx <= 21; dx += 1) {
        for (let dz = -10; dz <= -1; dz += 1) {
          if ((dx - 16) ** 2 + (dz + 5.5) ** 2 <= 24) {
            put(cx + sgn * dx, dy, cz + dz, dy === 55 ? cHide(cx + sgn * dx, dy, cz + dz) : cFrost(cx + sgn * dx, dy, cz + dz), dy === 55 ? 4 : 1);
          }
        }
      }
    }
    // Curved tusk/rib bone arching up & out from mount pad
    for (let t = 0; t <= 18; t += 1) {
      const f = t / 18;
      const bx = cx + sgn * (17.0 + f * 10.5);
      const by = 54.0 + Math.sin(f * Math.PI * 0.78) * 12.5;
      const bz = cz - 3.5 - f * 6.0;
      const rad = 2.1 - f * 1.1;
      const ir = Math.ceil(rad);
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          if (ox * ox + oy * oy <= rad * rad + 0.25) {
            put(bx + ox, by + oy, bz, cBone(bx + ox, by + oy, bz), 2);
          }
        }
      }
    }
    // Fan of 3 frost-plume feathers rooted directly into mount pad
    for (let p = 0; p < 3; p += 1) {
      for (let t = 0; t <= 14; t += 1) {
        const f = t / 14;
        const fx = cx + sgn * (13.0 + p * 2.5 + f * (5.5 + p * 1.2));
        const fy = 53.5 + f * (12.5 - p * 1.2);
        const fz = cz - 7.5 - p * 0.5 - f * 3.0;
        put(fx, fy, fz, f > 0.55 ? cBone(fx, fy, fz) : cFrost(fx, fy, fz), 3);
        put(fx, fy, fz - 1, cPelt(fx, fy, fz - 1), 3);
      }
    }
  }

  const handle = buildCraftAssetHandle(WOLF_ID, vg, {
    lodLevel: lod,
    id: WOLF_ID,
    entryId: WOLF_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT13',
    materialId: 'fur',
    clothParts: WOLF_CLOTH,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: WOLF_CLOTH,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
