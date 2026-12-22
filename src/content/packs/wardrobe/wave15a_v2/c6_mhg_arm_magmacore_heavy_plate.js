/**
 * @file src/content/packs/wardrobe/wave15a_v2/c6_mhg_arm_magmacore_heavy_plate.js
 * Wave-15A V2 Handcrafted Upper Outfit (G-OPT1, L3): Magmacore Heavy Plate.
 * Monster-forged volcanic basalt heavy cuirass with glowing molten lava fissures,
 * jagged obsidian-plate shoulder bastions, armored high collar, and laminated upper arm plates.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const MAGMA_ID = 'c6_mhg_arm_magmacore_heavy_plate';
const U = 0.01;
const GAP = 0.032;
const MAGMA_MATS = Object.freeze(['forged_metal', 'emissive_rune', 'iron', 'leather']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: MAGMA_ID,
  entryId: MAGMA_ID,
  label: 'Magmacore Heavy Plate',
  labelZh: '熔核重型板甲',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: U,
  materialId: 'forged_metal',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R',
    'upperArm.L', 'upperArm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/weapons_tools/mh_monster_forged_gear/armorSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function magmaSwatches(opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const basalt = normalizeHexNumber(dp.primary, 0x2c282a);
  const slag = normalizeHexNumber(dp.secondary, 0x4b4244);
  const lava = normalizeHexNumber(dp.accent, 0xf25c16);
  const ember = normalizeHexNumber(dp.metal, 0xffaa28);
  const hide = normalizeHexNumber(dp.leather, 0x3b241c);
  return {
    primary: hexNumberToString(basalt),
    secondary: hexNumberToString(slag),
    accent: hexNumberToString(lava),
    metal: hexNumberToString(ember),
    leather: hexNumberToString(hide),
    v: { basalt, basaltDk: scaleLinearHex(basalt, 0.65), slag, lava, ember, hide },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const pal = magmaSwatches(o);
  const vg = new VoxelCraftGrid(78, 60, 50, { voxelSizeMeters: U, materialKeys: MAGMA_MATS });

  const cBas = makeScaledPaint('metal', pal.v.basalt, U, { blendBase: 0.36 });
  const cBasDk = makeScaledPaint('metal', pal.v.basaltDk, U, { blendBase: 0.40 });
  const cSlag = makeScaledPaint('metal', pal.v.slag, U, { blendBase: 0.32 });
  const cLava = makeScaledPaint('glaze', pal.v.lava, U, { blendBase: 0.22 });
  const cEmber = makeScaledPaint('glaze', pal.v.ember, U, { blendBase: 0.20 });
  const cHide = makeScaledPaint('timber', pal.v.hide, U, { blendBase: 0.44 });

  const cx = 39;
  const cz = 25;

  // Massive angular volcanic-basalt plate torso (y=6..52) with open vertical interior ray
  for (let y = 6; y <= 52; y += 1) {
    const band = y < 18 ? 0 : y < 28 ? 1 : y < 46 ? 2 : 3;
    const rx = [20.5 + (18 - y) * 0.15, 19.2, 20.4 + Math.sin(((y - 28) / 18) * Math.PI) * 2.4, 21.6 - (y - 46) * 1.4][band];
    const rz = [15.4 + (18 - y) * 0.10, 14.5, 15.6 + Math.sin(((y - 28) / 18) * Math.PI) * 2.2, 16.0 - (y - 46) * 0.85][band];
    const wall = 3.2;

    for (let z = 3; z <= 47; z += 1) {
      for (let x = 3; x <= 75; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        // Faceted octagonal armor bevel
        const qO = Math.pow(Math.abs(dx) / rx, 2.4) + Math.pow(Math.abs(dz) / rz, 2.4);
        const qI = ((dx / (rx - wall)) ** 2) + ((dz / (rz - wall)) ** 2);
        if (qO > 1.0 || qI < 1.0) continue;

        const isCore = dz > 9 && Math.hypot(dx, y - 36) <= 4.5;
        const isVein = (Math.abs(Math.abs(dx) - Math.abs(y - 36) * 0.85) <= 1.2 && y >= 22 && y <= 45)
          || (dz < -9 && Math.abs(dx) <= 1.6 && y >= 18 && y <= 46);
        const isWaist = y >= 18 && y <= 21;
        const isRim = y === 6 || y === 52 || y === 46;

        if (isCore) {
          vg.set(x, y, z, Math.hypot(dx, y - 36) <= 2.3 ? cEmber(x, y, z) : cLava(x, y, z), 2);
        } else if (isVein) {
          vg.set(x, y, z, cLava(x, y, z), 2);
        } else if (isWaist) {
          vg.set(x, y, z, cHide(x, y, z), 4);
        } else if (isRim) {
          vg.set(x, y, z, cSlag(x, y, z), 3);
        } else {
          vg.set(x, y, z, (x + y * 3) % 7 === 0 ? cBasDk(x, y, z) : cBas(x, y, z), 1);
        }
      }
    }
  }

  // Massive jagged basalt bastion pauldrons & laminated upper-arm plates
  for (const dir of [-1, 1]) {
    for (let step = 0; step <= 18; step += 1) {
      const f = step / 18;
      const sx = cx + dir * (19.0 + f * 13.0);
      const sy = 46.5 - f * 13.5;
      const rad = 7.2 - f * 1.8 + (step < 6 ? 1.4 : 0);
      const n = Math.ceil((2 * Math.PI * rad) / 0.35);
      for (let i = 0; i < n; i += 1) {
        const a = (i / n) * Math.PI * 2;
        for (let t = 0; t < 2; t += 1) {
          const px = Math.round(sx + dir * Math.cos(a) * (rad - t) * 0.65);
          const py = Math.round(sy + Math.cos(a) * (rad - t) * 0.80);
          const pz = Math.round(cz + Math.sin(a) * (rad - t));
          if (px < 2 || px >= 76 || py < 2 || py >= 58 || pz < 2 || pz >= 48) continue;
          const isMagmaSeam = step === 4 || step === 10;
          vg.set(px, py, pz, isMagmaSeam ? cLava(px, py, pz) : (step % 3 === 0 ? cSlag(px, py, pz) : cBas(px, py, pz)), isMagmaSeam ? 2 : 1);
        }
      }
    }
  }

  // Carve hollow armhole bores connecting torso interior directly into both arm-plate tubes (preserving shoulder arch)
  for (const dir of [-1, 1]) {
    for (let step = -6; step <= 4; step += 0.5) {
      const f = step / 18;
      const sx = cx + dir * (19.0 + f * 13.0);
      const sy = 43.5 - f * 13.5;
      const bore = 3.0;
      for (let dy = -3; dy <= 3; dy += 1) {
        for (let dz = -3; dz <= 3; dz += 1) {
          for (let dx = -2; dx <= 2; dx += 1) {
            if (Math.hypot(dy, dz) <= bore) {
              const ix = Math.round(sx + dx);
              const iy = Math.round(sy + dy);
              const iz = Math.round(cz + dz);
              if (ix >= 2 && ix < 76 && iy >= 2 && iy <= 45 && iz >= 2 && iz < 48) vg.clear(ix, iy, iz);
            }
          }
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(MAGMA_ID, vg, {
    lodLevel: o.lod === 1 ? 1 : 0,
    id: MAGMA_ID,
    entryId: MAGMA_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    hasSplitSkirt: false,
    materialId: 'forged_metal',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MAGMA_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: U },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: U },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
